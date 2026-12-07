#!/usr/bin/env bash
# Game Night server control: start (default), stop, restart, status or log.
# PORT selects the port; output goes to data/server.log.
set -u
cd "$(dirname "$(readlink -f "$0")")" || exit 1
PIDFILE=data/server.pid
LOG=data/server.log
COOP_PIDFILE=data/coop.pid
COOP_LOG=data/coop.log
PORT=${PORT:-8000}
COOP_PORT=${COOP_PORT:-8001}
export PORT COOP_PORT
mkdir -p data

start_coop() {
  [ -d shattered-dungeon/node_modules ] || return 0
  if [ -f "$COOP_PIDFILE" ] && kill -0 "$(cat "$COOP_PIDFILE")" 2>/dev/null; then return 0; fi
  COOP_PORT=$COOP_PORT $(command -v setsid) nohup npm --prefix shattered-dungeon run server >> "$COOP_LOG" 2>&1 < /dev/null &
  echo "$!" > "$COOP_PIDFILE"
}

stop_coop() {
  if [ -f "$COOP_PIDFILE" ]; then
    local cpid
    cpid=$(cat "$COOP_PIDFILE")
    if [ -n "$cpid" ] && kill -0 "$cpid" 2>/dev/null; then
      kill -- -"$cpid" 2>/dev/null || kill "$cpid" 2>/dev/null || true
    fi
    rm -f "$COOP_PIDFILE"
  fi
}

server_pids() { python3 tools/dev_server_processes.py list; }
clear_stale_pidfile() {
  local pid
  [ -f "$PIDFILE" ] || return 0
  pid=$(cat "$PIDFILE")
  case "$pid" in ''|*[!0-9]*) rm -f "$PIDFILE" ;; *) kill -0 "$pid" 2>/dev/null || rm -f "$PIDFILE" ;; esac
}

start() {
  local pids pid
  pids=$(server_pids) || return 1
  start_coop
  if [ -n "$pids" ]; then echo "Already running (pid $pids) → http://localhost:$PORT"; return 0; fi
  command -v termux-wake-lock >/dev/null && termux-wake-lock
  PORT=$PORT $(command -v setsid) nohup python3 -u server.py >> "$LOG" 2>&1 < /dev/null &
  pid=$!
  echo "$pid" > "$PIDFILE"
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    # Check the new process before accepting an HTTP response from the port.
    if ! kill -0 "$pid" 2>/dev/null; then break; fi
    if python3 tools/dev_server_processes.py ready "$pid" && curl -s -o /dev/null "http://localhost:$PORT/" && kill -0 "$pid" 2>/dev/null; then
      echo "Game Night is running (pid $pid). Log: $LOG"
      grep "friends:" "$LOG" | tail -1
      return 0
    fi
    sleep 0.5
  done
  if ! kill -0 "$pid" 2>/dev/null; then rm -f "$PIDFILE"; fi
  echo "The server didn't come up. Last lines of $LOG:"; tail -15 "$LOG"; return 1
}

stop() {
  stop_coop
  local pids
  pids=$(server_pids) || return 1
  if [ -z "$pids" ]; then echo "Not running on port $PORT."; clear_stale_pidfile; return 0; fi
  python3 tools/dev_server_processes.py stop || return 1
  if [ -f "$PIDFILE" ] && [[ " $pids " == *" $(cat "$PIDFILE") "* ]]; then
    rm -f "$PIDFILE"
  else
    clear_stale_pidfile
  fi
  echo "Stopped (pid $pids). Rooms are saved and come back on the next start."
  command -v termux-wake-unlock >/dev/null && termux-wake-unlock
  return 0
}

case "${1:-start}" in
  start) start ;;
  stop) stop ;;
  restart) stop && start ;;
  status) pids=$(server_pids) || exit 1; if [ -n "$pids" ]; then echo "Running (pid $pids) → http://localhost:$PORT"; else echo "Not running on port $PORT."; fi ;;
  log) tail -n 40 -f "$LOG" ;;
  *) echo "Usage: $0 [start|stop|restart|status|log]"; exit 2 ;;
esac
