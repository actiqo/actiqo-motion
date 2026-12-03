#!/bin/bash
# Lay out the V4 delivery folders from the rendered V4 masters (arg: dir with *_v4.mp4). V1 masters stay in final/video/ (archive).
# V4 = owner-approved app-presentation refinement (2026-12-03): tall real-app recapture, phone-in-hand for every product beat, flagship captions ≈80 %.
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"; SRC=${1:?v4 render dir}; V=V4
rm -rf $V; mkdir -p $V/{01_Flagship_Commercials,02_Paid_Advertising,03_Organic_Social,04_YouTube,05_Gallery_ProductHunt_BetaList_Uneed_AlternativeTo,06_Subtitles}
for f in 46s_16x9_hookA 46s_16x9_hookA_musicfree 46s_16x9_hookA_clean 46s_16x9_hookA_clean_musicfree 46s_9x16_hookA 46s_9x16_hookA_musicfree 46s_9x16_hookA_clean 46s_9x16_hookA_clean_musicfree; do cp $SRC/ACTIQO_D05_Its447_${f}_v4.mp4 $V/01_Flagship_Commercials/; done
for f in 30s_16x9_hookA 30s_9x16_hookA 30s_9x16_hookB 30s_9x16_hookC 15s_9x16_hookA 15s_9x16_hookB 15s_9x16_hookC 6s_9x16_hookA; do cp $SRC/ACTIQO_D05_Its447_${f}_v4.mp4 $V/02_Paid_Advertising/; done
# organic TikTok / Reels / Shorts: platform-safe captions (46 s "social" copy + the 30/15/6 cuts)
for f in 46s_9x16_hookA_social 46s_9x16_hookA_social_musicfree 30s_9x16_hookA 15s_9x16_hookA 6s_9x16_hookA; do cp $SRC/ACTIQO_D05_Its447_${f}_v4.mp4 $V/03_Organic_Social/; done
cp $SRC/ACTIQO_D05_Its447_46s_16x9_hookA_v4.mp4 $SRC/ACTIQO_D05_Its447_46s_16x9_hookA_clean_v4.mp4 $V/04_YouTube/
cp thumbnail/ACTIQO_D05_YouTube_thumbnail_1280x720.jpg thumbnail/ACTIQO_D05_YouTube_thumbnail_1280x720.png thumbnail/ACTIQO_D05_YouTube_thumbnail_2560x1440_master.png youtube/YOUTUBE_METADATA.md subtitles/ACTIQO_D05_Its447_46s.en.srt $V/04_YouTube/
cp ../gallery/export/*.jpg ../gallery/export/*.png ../gallery/actiqo_gallery_contact_sheet.png $V/05_Gallery_ProductHunt_BetaList_Uneed_AlternativeTo/
cp subtitles/*.srt $V/06_Subtitles/
find $V -type f | wc -l
