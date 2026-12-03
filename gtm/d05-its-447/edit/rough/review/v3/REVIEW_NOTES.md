# D05 · V3 review (2026-12-03) — owner refinement pass · NOT final, NOT published

Review files: `ACTIQO_D05_Its447_46s_9x16_hookA_v3.mp4`, `ACTIQO_D05_Its447_46s_16x9_hookA_v3.mp4`.
Listening excerpts (10.5–18.0 s of the final mix): `audio/N1_in_context_{t1,t4,splice}_{full,musicfree}.wav`.
Previous versions kept: `final/video/` (V1, 16 masters) · `review/v2` (V2) · `review/v2b` (V2 + splice + bottom captions).

## A. "This is why we built ACTIQO." — clean pickup read (replaces the splice)
- 5 new Sarah reads (ElevenLabs v4 via fal, same voice/settings family): `audio/vo/pickup/d05_N1_pickup_t1…t5.wav`. Cost $0.0128 total.
- Selection by measurement against the CTA's correct "ACTIQO" (pitch + energy contour and MFCC/DTW, `ACTIQO` segment only):
  | Take | Text / stability | Pitch over the 3 syllables (Hz) | Stress | MFCC dist. |
  |---|---|---|---|---|
  | CTA reference | "get /ˈæktɛkoʊ/" | 241 / 188 / 193 | **1st** (ACT-eh-co) | — |
  | N1 original (V1) | IPA · 0.5 | 209 / 271 / 179 | 2nd ✗ | 16.7 |
  | **t1 (used)** | IPA · 0.4 | 246 / 180 / 151 | **1st** | **15.4** (closest) |
  | t2 | IPA · 0.5 | 186 / 262 / 204 | 2nd ✗ | 17.9 |
  | t3 | IPA · 0.6 | 226 / 251 / 207 | 2nd ✗ | 20.4 |
  | t4 (alternate) | "Act-eh-co" · 0.5 | 282 / 201 / 213 | 1st | 17.2 |
  | t5 | "Acteko" · 0.5 | 194 / 193 / 174 | flat | 19.7 |
- t1 is gain-matched to the original line (−19.1 LUFS) and padded to the original 2.32 s slot → picture timing unchanged (45.66 s).
- One continuous read: no edit inside the line. Switch: `N1_VER=t4|splice|orig` (timeline.mjs). **Ear-check needed** (no speech recogniser in this sandbox).

## B. Product presentation (`TREAT=v3`, `edit/rough/product_v3.mjs`; v2 code untouched)
Two modes only — no floating panels over blur:
1. **Phone in hand / in context** — reveal → when to leave → who's driving → what to bring = one continuous handheld shot on the approved kitchen plate; check-in returns to it. Real take perspective-mapped into the screen; slow eased reframes per beat + subtle handheld drift.
2. **Clean full-screen UI** — costs/time and insights. Full frame = the app's own background (#F4F0EA, sampled from the capture); real screen region edge-to-edge at near-native scale (0.80–0.87); no card, no shadow, no blur. Costs = a slow pan from Money to Time, with soft edges where the screen continues (no clipped panels). Headline, caption and wordmark switch to brand ink on these beats.
- Checks (HyperFrames 0.9.72): 0 errors (both); 9:16 TikTok / Reels / Shorts safe zones 0 warnings; 16:9 captions title-safe.

Spend: D05 $5.9143 of $6.50 (37 paid calls; +$0.0128 this pass).
