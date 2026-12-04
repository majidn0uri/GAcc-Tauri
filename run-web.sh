#!/usr/bin/env bash
# GAcc 2 — اجرای نسخهٔ وب (React + Vite + PWA) روی لینوکس/مک
set -euo pipefail
cd "$(dirname "$0")"

command -v node >/dev/null || { echo "Node.js نصب نیست — از nodejs.org نسخهٔ LTS را نصب کنید."; exit 1; }
[ -d node_modules ] || npm install --no-audit --no-fund
npm run dev
