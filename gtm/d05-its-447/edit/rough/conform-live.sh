#!/bin/bash
# Conform approved Veo clips (24 fps) into 30 fps edit assets (assets/live_*.mp4, git-ignored). S1/S1v = lip-synced first 3.2 s
# joined to the untouched remainder of the same clip (2-frame crossfade at the seam). Sources stay in generations/.
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"; G=../../generations; mkdir -p assets
enc() { ffmpeg -nostdin -v error -y "$@" -vf "fps=30,format=yuv420p" -c:v libx264 -crf 12 -preset slow -an; }
pick() { ls $G/raw/$1/*_draft.mp4 | sort | tail -1; }   # newest accepted take per shot (see generations/ACCEPTED.md)
for s in s2 s3a s3b s4 s4v; do [ -n "$(ls $G/raw/$s/*_draft.mp4 2>/dev/null)" ] && enc -i "$(pick $s)" assets/live_$s.mp4; done
join() { # $1 shot, $2 lip-sync output, $3 in-point of the 3.2 s window in the raw clip
  local raw; raw=$(pick $1); [ -s "$2" ] || { echo "no lipsync for $1"; return; }
  ffmpeg -nostdin -v error -y -i "$2" -ss $(awk "BEGIN{print $3 + 3.125}") -i "$raw" -filter_complex \
    "[0:v]settb=AVTB,setpts=PTS-STARTPTS,setsar=1,format=yuv420p,fps=24[a];[1:v]settb=AVTB,setpts=PTS-STARTPTS,setsar=1,format=yuv420p,fps=24[b];[a][b]xfade=transition=fade:duration=0.0833:offset=3.125,fps=30[v]" \
    -map "[v]" -c:v libx264 -crf 12 -preset slow -an assets/live_$4.mp4
}
join s1 $G/lipsync/d05_s1_lipsync_v01.mp4 0 s1
join s1v $G/lipsync/d05_s1v_lipsync_v01.mp4 0.5 s1v
for f in assets/live_*.mp4; do printf "%s %s\n" $f $(ffprobe -v error -show_entries format=duration -of csv=p=0 $f); done
