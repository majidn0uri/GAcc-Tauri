#!/usr/bin/env bash
# ============================================================================
#  GAcc 2 | run-shop.sh  v2026-12-06.15
#  Runs the SHOP website (React + Vite) on Linux/macOS — a separate app on a separate port.
#  Requirements: Node.js 20+
#
#  usage:  ./run-web.sh [--check] [--install] [--build] [--port=N] [--no-open]
#  every step is also written to run-web.log next to this file.
# ============================================================================
set -euo pipefail
BATVER="2026-12-06.15"
cd "$(dirname "$0")"
ROOT="$(pwd)"
LOG="$ROOT/run-shop.log"

args="$*"
echo "==== $(date '+%Y-%m-%d %H:%M:%S')  start  bat=v$BATVER  args=[$args]" >>"$LOG"

CHECK=0; FORCE_INSTALL=0; PROD=0; NOOPEN=0; PORT=""
for a in "$@"; do
  case "$a" in
    --check)   CHECK=1 ;;
    --install) FORCE_INSTALL=1 ;;
    --build)   PROD=1 ;;
    --no-open) NOOPEN=1 ;;
    --port=*)  PORT="${a#--port=}" ;;
    *) echo "[warn] unknown switch: $a" ;;
  esac
done
if [ -z "$PORT" ]; then [ "$PROD" = 1 ] && PORT=4174 || PORT=5174; fi

echo "[0/5] run-shop.sh v$BATVER"
echo "      log: $LOG"
echo "[0/5] bat=v$BATVER mode=prod:$PROD" >>"$LOG"

# ---------- 1) project root ----------
[ -f "$ROOT/package.json" ] || { echo "[X] package.json پیدا نشد در \"$ROOT\""; echo "ERROR package.json not found" >>"$LOG"; exit 1; }
[ -f "$ROOT/shop-web/package.json" ] || { echo "[X] shop-web/package.json پیدا نشد"; echo "ERROR shop-web workspace missing" >>"$LOG"; exit 1; }
echo "[1/5] Project root: $ROOT"
echo "[1/5] root=$ROOT" >>"$LOG"

# ---------- 2) Node.js ----------
command -v node >/dev/null || { echo "[X] Node.js نصب نیست — از nodejs.org نسخهٔ LTS را نصب کنید."; echo "ERROR node missing" >>"$LOG"; exit 1; }
NODEVER="$(node --version)"
NODEMAJOR="${NODEVER#v}"; NODEMAJOR="${NODEMAJOR%%.*}"
[ "$NODEMAJOR" -ge 20 ] || { echo "[X] Node.js $NODEVER قدیمی است؛ نسخهٔ ۲۰+ لازم است."; echo "ERROR node too old: $NODEVER" >>"$LOG"; exit 1; }
NPMVER="$(npm --version)"
echo "[2/5] Node.js $NODEVER · npm $NPMVER"
echo "[2/5] node=$NODEVER npm=$NPMVER" >>"$LOG"

if [ "$CHECK" = 1 ]; then
  [ -d "$ROOT/node_modules" ] && echo "[check] node_modules present." || echo "[check] node_modules missing — first run will install."
  echo "[check] All prerequisites OK. Nothing was built."
  echo "[check] ok — no build" >>"$LOG"
  exit 0
fi

# ---------- 3) dependencies ----------
if [ "$FORCE_INSTALL" = 1 ] || [ ! -d "$ROOT/node_modules" ]; then
  echo "[3/5] npm install …"
  echo "[3/5] npm install" >>"$LOG"
  npm install --no-audit --no-fund
else
  echo "[3/5] Dependencies present (use --install to refresh)"
  echo "[3/5] node_modules present" >>"$LOG"
fi

# ---------- 4) optional production build ----------
if [ "$PROD" = 1 ]; then
  echo "[4/5] Production build: lint + typecheck + vite build …"
  echo "[4/5] build start" >>"$LOG"
  npm run build --workspace shop-web
  echo "[4/5] build OK" >>"$LOG"
else
  echo "[4/5] Dev mode — skipped production build"
  echo "[4/5] dev mode" >>"$LOG"
fi

# ---------- 5) server ----------
open_url() {
  [ "$NOOPEN" = 1 ] && return 0
  if command -v xdg-open >/dev/null; then xdg-open "$1" >/dev/null 2>&1 || true
  elif command -v open >/dev/null; then open "$1" >/dev/null 2>&1 || true; fi
}

if [ "$PROD" = 1 ]; then
  echo "[5/5] Preview server on http://localhost:$PORT/  (build output)"
  echo "[5/5] preview start on http://localhost:$PORT" >>"$LOG"
  open_url "http://localhost:$PORT/"
  npm run preview --workspace shop-web -- --port "$PORT" --host
else
  echo "[5/5] Dev server on http://localhost:$PORT/  (shop home)"
  echo "[5/5] dev server start on http://localhost:$PORT" >>"$LOG"
  open_url "http://localhost:$PORT/"
  npm run dev --workspace shop-web -- --port "$PORT" --host
fi
echo "server stopped" >>"$LOG"
