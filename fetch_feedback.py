#!/usr/bin/env python3
"""Read, resolve, reopen, or merge into the local inbox Game Night feedback over SSH."""

import argparse
import ipaddress
import json
import os
from pathlib import Path
import shlex
import subprocess
import sys
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from droplet import DigitalOcean, DropletError, find_droplet, ssh_command, ssh_environment


# Run inside the app container to reach its loopback-only administrative API.
INBOX_SCRIPT = """
import json
import sys
from urllib.request import Request, urlopen

inbox = "http://127.0.0.1:8000/api/feedback"
status, *ids = sys.argv[1:]
ids = set(map(int, ids))

def read():
    with urlopen(inbox, timeout=10) as response:
        return json.load(response)

data = read()
if ids:
    known = {item["id"]: item["status"] for item in data["items"]}
    missing = ids - known.keys()
    if missing:
        sys.exit("Unknown report IDs: " + ", ".join(map(str, sorted(missing))))
    changed = sorted(report_id for report_id in ids if known[report_id] != status)
    if changed:
        request = Request("http://127.0.0.1:8000/api/admin/feedback/update",
                          data=json.dumps({"ids": changed, "status": status}).encode(),
                          headers={"Content-Type": "application/json"})
        with urlopen(request, timeout=30) as response:
            if not json.load(response).get("ok"):
                sys.exit("Status update failed")
    data = read()
    data["items"] = [item for item in data["items"] if item["id"] in ids]
    if {item["id"] for item in data["items"] if item["status"] == status} != ids:
        sys.exit("Read-back verification failed")
elif status:
    data["items"] = [item for item in data["items"] if item["status"] == status]
print(json.dumps(data, indent=2))
"""


def merge_local(items, source, url):
    """Import in bounded batches; retrying after an interrupted batch is safe."""
    added = []
    batch = []
    batch_bytes = 0

    def send():
        request = Request(url.rstrip("/") + "/api/feedback/import",
                          data=json.dumps({"source": source, "items": batch}).encode(),
                          headers={"Content-Type": "application/json"})
        with urlopen(request, timeout=30) as response:
            added.extend(json.load(response)["added"])

    try:
        for item in items:
            size = len(json.dumps(item).encode()) + 2
            if batch and (len(batch) >= 1000 or batch_bytes + size > 1_000_000):
                send()
                batch, batch_bytes = [], 0
            batch.append(item)
            batch_bytes += size
        if batch:
            send()
    except (URLError, OSError, ValueError, KeyError) as error:
        detail = str(error)
        if isinstance(error, HTTPError):
            try:
                payload = json.load(error)
                if isinstance(payload, dict) and isinstance(payload.get("error"), str):
                    detail = payload["error"]
            except (ValueError, OSError):
                pass
        raise RuntimeError(f"Merge stopped after {len(added)} confirmed additions. "
                           "The last batch may have been applied; retry --merge to continue. "
                           f"Local server error: {detail}") from error
    return added


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("id", nargs="?", type=int, help="DigitalOcean Droplet ID")
    parser.add_argument("--name", default="game-night", help="Droplet name (default: game-night)")
    parser.add_argument("--ssh-key", type=Path, help="path to an SSH private key")
    action = parser.add_mutually_exclusive_group()
    action.add_argument("--status", choices=("open", "done", "wontfix"), help="filter the inbox by status")
    action.add_argument("--resolve", nargs="+", type=int, metavar="REPORT_ID",
                        help="mark verified reports done and read back their status")
    action.add_argument("--wontfix", nargs="+", type=int, metavar="REPORT_ID",
                        help="close reports without a fix (declined, out of scope) and read back their status")
    action.add_argument("--merge", action="store_true",
                        help="copy the Droplet's reports into the local inbox (new ones only)")
    parser.add_argument("--local", default="http://127.0.0.1:8000", help="local server for --merge (default: %(default)s)")
    action.add_argument("--reopen", nargs="+", type=int, metavar="REPORT_ID",
                        help="reopen reports and read back their status")
    args = parser.parse_args()
    report_ids = args.resolve or args.wontfix or args.reopen or []
    if any(report_id <= 0 for report_id in report_ids):
        parser.error("Report IDs must be positive.")
    status = ("done" if args.resolve else "wontfix" if args.wontfix else "open" if args.reopen
              else args.status or "")
    if args.id is not None and args.id <= 0:
        parser.error("Droplet ID must be positive.")

    token = os.environ.get("DIGITALOCEAN_TOKEN", "").strip()
    try:
        if not token:
            raise DropletError("Set DIGITALOCEAN_TOKEN in your environment.")
        api = DigitalOcean(token)
        droplet = (api.request(f"/droplets/{args.id}")["droplet"] if args.id is not None
                   else find_droplet(api, args.name))
        if not droplet:
            raise DropletError(f"No Droplet named {args.name}.")
        if droplet["status"] != "active":
            raise DropletError("The Droplet must be running to read its feedback.")
        address = next((str(ipaddress.IPv4Address(net["ip_address"]))
                        for net in droplet.get("networks", {}).get("v4", [])
                        if net["type"] == "public"), None)
        if address is None:
            raise DropletError("The Droplet has no public IPv4 address.")
        key = args.ssh_key.expanduser() if args.ssh_key else None
        if key and not key.is_file():
            raise DropletError(f"SSH private key file does not exist: {key}")

        if report_ids:
            print(f"Updating feedback on {droplet['name']} (Droplet {droplet['id']}) to {status}.",
                  file=sys.stderr, flush=True)
        container = os.environ.get("GAME_NIGHT_CONTAINER", "game-night-game-night-1")
        remote = shlex.join([
            "docker", "exec", container, "python", "-c",
            INBOX_SCRIPT, status, *map(str, sorted(set(report_ids))),
        ])
        response = subprocess.run(
            ssh_command(key) + ["-T", "-o", "BatchMode=yes", f"root@{address}", remote],
            stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True,
            timeout=120, env=ssh_environment(),
        )
        data = json.loads(response.stdout)
        if args.merge:
            try:
                added = merge_local(data["items"], droplet["name"][:60], args.local)
            except RuntimeError as error:
                print(str(error), file=sys.stderr)
                return 1
            print(f"Merged {len(added)} new report(s) of {len(data['items'])} from {droplet['name']}"
                  + (f" (local IDs {min(added)}–{max(added)})." if added else "; nothing new."))
            return 0
        print(json.dumps(data, indent=2))
        return 0
    except (DropletError, OSError, KeyError, ValueError) as error:
        message = str(error).replace(token, "[redacted]") if token else str(error)
        print(f"Feedback operation failed: {message}", file=sys.stderr)
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired) as error:
        print(f"Feedback operation failed over SSH ({error.__class__.__name__}).", file=sys.stderr)
        if getattr(error, "stderr", None):
            err_text = error.stderr.decode("utf-8", errors="replace").strip()
            if err_text:
                print(err_text, file=sys.stderr)
        if report_ids:
            print("Fetch the inbox again to check whether any status updates took effect.", file=sys.stderr)
    return 1


if __name__ == "__main__":
    sys.exit(main())
