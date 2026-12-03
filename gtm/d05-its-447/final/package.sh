#!/bin/bash
# Assemble the consolidated D05 advertising package (zip) in the scratch dir. Usage: final/package.sh <outdir>
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"; OUT=${1:-/tmp/claude-1000/s/282810106962/scratchpad/adpkg}; P=$OUT/ACTIQO_D05_Its447_AdPackage_v1
rm -rf "$P"; mkdir -p "$P"/{01_Flagship_46s,02_30s,03_15s_vertical,04_6s_vertical,05_Subtitles,06_YouTube,07_Gallery}
cp video/*_46s_*.mp4 "$P/01_Flagship_46s/"; cp video/*_30s_*.mp4 "$P/02_30s/"; cp video/*_15s_*.mp4 "$P/03_15s_vertical/"; cp video/*_6s_*.mp4 "$P/04_6s_vertical/"
cp subtitles/*.srt "$P/05_Subtitles/"; cp thumbnail/ACTIQO_D05_YouTube_thumbnail_1280x720.* thumbnail/*master.png youtube/YOUTUBE_METADATA.md "$P/06_YouTube/"
cp ../gallery/export/*.jpg ../gallery/export/*.png ../gallery/actiqo_gallery_contact_sheet.png "$P/07_Gallery/"
cp FINAL.md MANIFEST.md qa/QA_TECH.md qa/QA_REVIEW.md "$P/" 2>/dev/null || true
cat > "$P/README.txt" <<'TXT'
ACTIQO · D05 "It's 4:47" · advertising package v1 (2026-12-03) — NOT published; publishing and paid campaigns need owner approval.
01 Flagship 45.7 s: 16:9 + 9:16 · captioned/clean · full sound/music-free.   02 30 s: 16:9 (hook A) + 9:16 (hooks A/B/C).
03 15 s vertical conversion: hooks A/B/C.   04 6 s vertical awareness.   05 SRT subtitles per cut.   06 YouTube thumbnail + title/description.
07 Gallery: six 1270x760 images (JPG + PNG) + contact sheet.
Product footage = real ACTIQO 4.0.1 screens (sample family). People/places = AI-generated: label as AI where platforms require.
"Get started free" and iPhone · Android · Web verified 2026-12-03 — re-check before launch. Details: FINAL.md, MANIFEST.md, QA_TECH.md, QA_REVIEW.md.
TXT
(cd "$OUT" && rm -f ACTIQO_D05_Its447_AdPackage_v1.zip && zip -qr -X ACTIQO_D05_Its447_AdPackage_v1.zip ACTIQO_D05_Its447_AdPackage_v1)
ls -la "$OUT/ACTIQO_D05_Its447_AdPackage_v1.zip"; unzip -l "$OUT/ACTIQO_D05_Its447_AdPackage_v1.zip" | tail -1
