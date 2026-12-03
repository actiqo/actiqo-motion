#!/bin/bash
# Run d05-record.mjs on a private 1280×1920 virtual display (the phone viewport is the top-left 1080×1920).
# Env: D05_RUNTIME, D05_SCAN_SECRETS, D05_TZ, TAKES.
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
Xvfb :99 -screen 0 1280x${D05_XVFB_H:-2400}x24 -nolisten tcp >/dev/null 2>&1 &
XPID=$!; trap 'kill $XPID 2>/dev/null || true' EXIT
for i in $(seq 1 20); do [ -e /tmp/.X11-unix/X99 ] && break; sleep 0.25; done
DISPLAY=:99 node d05-record.mjs
