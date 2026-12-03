#!/bin/bash
# Build + render one D05 rough variant, then mux the mix. Usage: ./render.sh <16x9|9x16> <A|B|C> [clean] [musicfree]
# Picture renders to the scratch dir; the muxed review MP4 lands in review/ (committed via LFS).
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
A=$1; H=$2; CLEAN=$([ "${3:-}" = clean ] && echo 1 || echo 0); MIX=$([ "${4:-}" = musicfree ] && echo musicfree || echo full)
SCR=${D05_SCRATCH:-/tmp/claude-1000/s/282810106962/scratchpad/d05render}; mkdir -p "$SCR" review
export HYPERFRAMES_BROWSER_PATH=${HYPERFRAMES_BROWSER_PATH:-/home/node/.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell}
ASPECT=$A HOOK=$H CLEAN=$CLEAN node build.mjs
SUF=""; [ $CLEAN = 1 ] && SUF="_clean"; [ $MIX = musicfree ] && SUF="${SUF}_musicfree"; NAME=d05_rough_v01_${A}_hook${H}${SUF}
npx --yes hyperframes@0.9.72 render . -f 30 --video-frame-format png -q looks -o "$SCR/$NAME.picture.mp4" --quiet
ffmpeg -nostdin -v error -y -i "$SCR/$NAME.picture.mp4" -i ../sound/out/d05_$MIX.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart "review/$NAME.mp4"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration -of compact=p=0 "review/$NAME.mp4"
