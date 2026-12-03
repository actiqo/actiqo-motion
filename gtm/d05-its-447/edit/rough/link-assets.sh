#!/bin/bash
# Hard-link (fallback: copy) the locked D05 sources into the git-ignored assets/ folder for HyperFrames. Keyframes are re-encoded to
# high-quality JPG (q2) only to keep render memory sane; the PNG masters in references/keyframes stay the source of truth.
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"; D=../..; B=../../../../brand; mkdir -p assets
lnk() { ln -f "$1" "$2" 2>/dev/null || cp -f "$1" "$2"; }
for f in $D/ui/film_selects/*.mp4; do lnk "$f" assets/$(basename "$f"); done
for f in $D/ui/film_selects_tall/*; do lnk "$f" assets/$(basename "$f"); done
lnk $D/ui/capture/mobile/d05_m_checkin_saved.png assets/d05_m_checkin_saved.png
lnk $D/ui/capture/desktop/d05_d_home.png assets/d05_d_home.png
lnk "$B/fonts/Inter[opsz,wght].ttf" assets/Inter.ttf; lnk "$B/fonts/Fraunces[SOFT,WONK,opsz,wght].ttf" assets/Fraunces.ttf
lnk $B/logo/current/actiqo-wordmark-navy-teal_trimmed.png assets/actiqo-wordmark.png
for k in s1_kitchen_16x9_v03 s1v_kitchen_9x16_v01 s2_keys_16x9_v01 s3_counter_16x9_v01 s4_sideline_16x9_v01 s4v_sideline_9x16_v01; do
  ffmpeg -nostdin -v error -y -i $D/references/keyframes/d05_$k.png -q:v 2 assets/$k.jpg; done
ls assets | wc -l
# v2 product treatment inputs (approved phone-in-hand keyframes; blurred kitchen plates; white wordmark)
ffmpeg -nostdin -v error -y -i $D/references/keyframes/d05_s5_phonehand_16x9_v02.png -q:v 2 assets/phonehand_16x9.jpg
ffmpeg -nostdin -v error -y -i $D/references/keyframes/d05_s5v_phonehand_9x16_v01.png -q:v 2 assets/phonehand_9x16.jpg
ffmpeg -nostdin -v error -y -i $D/references/keyframes/d05_s1_kitchen_16x9_v03.png -vf "scale=2112:-1,gblur=sigma=26,eq=brightness=-0.03:saturation=0.92,colorbalance=rs=0.03:bs=-0.03" -q:v 2 assets/bg_kitchen_16x9.jpg
ffmpeg -nostdin -v error -y -i $D/references/keyframes/d05_s1v_kitchen_9x16_v01.png -vf "scale=1188:-1,gblur=sigma=24,eq=brightness=-0.03:saturation=0.92,colorbalance=rs=0.03:bs=-0.03" -q:v 2 assets/bg_kitchen_9x16.jpg
lnk $B/logo/current/actiqo-wordmark-white-teal_480w.png assets/actiqo-wordmark-white.png
