#!/data/data/com.termux/files/usr/bin/env bash
# Game Night server control: start (default), stop, restart, status or log.
# PORT selects the port; output goes to data/server.log.
set -u
cd "$(dirname "$(readlink -f "$0")")" || exit 1
PIDFILE=data/server.pid
LOG=data/server.log
PORT=${PORT:-8000}
export PORT
mkdir -p data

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
