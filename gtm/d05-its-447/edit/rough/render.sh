#!/bin/bash
# Build + render one D05 variant, then mux its mix. Usage: ./render.sh <cut: full|30|15|6> <16x9|9x16> <A|B|C> [clean|captioned] [full|musicfree] [outdir]
# Picture renders to the scratch dir (cached per picture variant); the muxed MP4 lands in <outdir> (default review/).
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
C=$1; A=$2; H=$3; CLEAN=$([ "${4:-captioned}" = clean ] && echo 1 || echo 0); MIX=${5:-full}; OUTDIR=${6:-review}
SCR=${D05_SCRATCH:-/tmp/claude-1000/s/282810106962/scratchpad/d05render}; mkdir -p "$SCR" "$OUTDIR"
export HYPERFRAMES_BROWSER_PATH=${HYPERFRAMES_BROWSER_PATH:-/home/node/.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell}
LEN=$C; [ $C = full ] && LEN=46s || LEN=${C}s
# XSUF: extra variant tag, e.g. XSUF=_social CAPB=700 (platform-safe 46 s vertical)
SUF="${XSUF:-}"; [ $CLEAN = 1 ] && SUF="${SUF}_clean"; [ $MIX = musicfree ] && SUF="${SUF}_musicfree"
TR=${TREAT:-v1}; export TREAT=$TR
PIC="$SCR/pic_${TR}_${C}_${A}_${H}_$CLEAN${XSUF:-}.mp4"; [ $TR = v1 ] && [ -s "$SCR/pic_${C}_${A}_${H}_$CLEAN.mp4" ] && [ ! -s "$PIC" ] && cp "$SCR/pic_${C}_${A}_${H}_$CLEAN.mp4" "$PIC"
if [ ! -s "$PIC" ] || [ "${FORCE:-0}" = 1 ]; then
  CUT=$C ASPECT=$A HOOK=$H CLEAN=$CLEAN node build.mjs >/dev/null
  npx --yes hyperframes@0.9.72 render . -f 30 --video-frame-format png -q looks -o "$PIC" --quiet >/dev/null
fi
[ -s ../sound/out/d05_${C}_${MIX}.wav ] || (cd ../sound && CUT=$C node mix.mjs >/dev/null)
NAME=ACTIQO_D05_Its447_${LEN}_${A}_hook${H}${SUF}$([ $TR != v1 ] && echo _$TR || true)
ffmpeg -nostdin -v error -y -i "$PIC" -i ../sound/out/d05_${C}_${MIX}.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart "$OUTDIR/$NAME.mp4"
echo "$OUTDIR/$NAME.mp4 $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUTDIR/$NAME.mp4")"
