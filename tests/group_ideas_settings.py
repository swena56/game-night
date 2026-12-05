"""Every lobby group idea (static/shell/lobby.js GROUP_IDEAS) applies settings the server accepts."""
import json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from games import GAMES  # noqa: E402

src = open("static/shell/lobby.js", encoding="utf-8").read()
block = re.search(r"const GROUP_IDEAS = (\[.*?\n\]);", src, re.S).group(1)
ideas = json.loads(subprocess.check_output(["node", "-e", f"console.log(JSON.stringify({block}))"]))
assert ideas, "no group ideas found"
for idea in ideas:
    cls = GAMES[idea["id"]]
    for key, value in (idea.get("settings") or {}).items():
        assert key in cls.settings_schema, f"{idea['id']}: unknown setting {key}"
        allowed = [o for o, _ in cls.settings_schema[key][1]]
        assert value in allowed, f"{idea['id']}.{key}={value!r} not in {allowed}"
print(f"Group ideas: {len(ideas)} ideas, all settings valid")
