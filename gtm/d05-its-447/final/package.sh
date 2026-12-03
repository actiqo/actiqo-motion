#!/bin/bash
# Assemble the consolidated D05 advertising package (zip) from final/$VER (default V4). Usage: [VER=V4] final/package.sh <outdir>
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"; OUT=${1:-/tmp/claude-1000/s/282810106962/scratchpad/adpkg}; VER=${VER:-V4}; v=$(echo $VER | tr A-Z a-z); N=ACTIQO_D05_Its447_AdPackage_$v; P=$OUT/$N
rm -rf "$P"; mkdir -p "$P"; cp -r $VER/. "$P/"
cp ${VER}_DISTRIBUTION.md FINAL.md MANIFEST.md qa/QA_TECH_${VER}.md qa/QA_REVIEW.md "$P/" 2>/dev/null || true
cat > "$P/README.txt" <<TXT
ACTIQO · D05 "It's 4:47" · advertising package $VER (2026-12-03) — NOT published; publishing and paid campaigns need owner approval.
01 Flagship commercials (45.7 s): 16:9 + 9:16 · captioned/clean · full sound/music-free.
02 Paid advertising: 30 s 16:9 (hook A) + 30 s 9:16 (hooks A/B/C), 15 s 9:16 (A/B/C), 6 s 9:16.
03 Organic social (9:16, platform-safe captions): 45.7 s (+ music-free), 30 s, 15 s, 6 s.   04 YouTube: 16:9 flagship (+ clean), thumbnail, metadata, SRT.
05 Gallery for Product Hunt / BetaList / Uneed / AlternativeTo: six 1270x760 images (JPG + PNG) + contact sheet.   06 Subtitles (SRT per cut).
Which file goes where: ${VER}_DISTRIBUTION.md. Product footage = real ACTIQO 4.0.1 screens (sample family); people/places AI-generated — label where required.
"Get started free" and iPhone · Android · Web verified 2026-12-03 — re-check before launch.
TXT
(cd "$OUT" && rm -f $N.zip && zip -qr -X $N.zip $N); ls -la "$OUT/$N.zip"; unzip -l "$OUT/$N.zip" | tail -1
