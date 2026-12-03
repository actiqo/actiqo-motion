# D05 · checkpoint V2 — product presentation (2026-12-03) · awaiting owner review · NOT published

**Spend:** $5.90 of $6.50 (Option B: two phone-in-hand keyframes $0.30 + one approved retry $0.15 for a material defect; v01 16:9 had a second, blurred person in the frame). No other paid calls. **V1 masters untouched** (16/16 SHA-256 match `final/MANIFEST.json`).

## Review files
| | |
|---|---|
| V2 flagship 16:9 | `edit/rough/review/v2/ACTIQO_D05_Its447_46s_16x9_hookA_v2.mp4` · [GitHub](https://github.com/actiqo/actiqo-motion/blob/production/d05-launch-package/gtm/d05-its-447/edit/rough/review/v2/ACTIQO_D05_Its447_46s_16x9_hookA_v2.mp4) |
| V2 flagship 9:16 | `edit/rough/review/v2/ACTIQO_D05_Its447_46s_9x16_hookA_v2.mp4` · [GitHub](https://github.com/actiqo/actiqo-motion/blob/production/d05-launch-package/gtm/d05-its-447/edit/rough/review/v2/ACTIQO_D05_Its447_46s_9x16_hookA_v2.mp4) |
| V1 for comparison | `final/video/ACTIQO_D05_Its447_46s_{16x9,9x16}_hookA.mp4` |
| Side-by-side frames | `references/product_treatment/v1_vs_v2_product_section.jpg` · [GitHub](https://github.com/actiqo/actiqo-motion/blob/production/d05-launch-package/gtm/d05-its-447/references/product_treatment/v1_vs_v2_product_section.jpg) |

## What changed (product section only; hook, scramble, sideline, end card, audio identical)
| Beat | V2 treatment |
|---|---|
| Kitchen → app (seamless) | The last kitchen shot dissolves straight into **Alex's hands holding her phone in the same kitchen** (approved keyframe; same lilac dance bag on the stool) — no cut to a flat background. |
| App reveal + **When to leave** | The **real Home**, then the **real Game Plan**, perspective-mapped (homography) into her phone's screen with a subtle glass sheen; a slow push carries us from context into the screen until "Leave by 4:30 PM" reads. |
| **Who's driving** | Thin-bezel phone, right side, turned in (≈9°), over the warm, softly blurred kitchen; real assign-pickup take. |
| **What to bring** | Composition mirrors: phone left, turned the other way, headline right; real "Pickup assigned" → prep-packing takes. |
| **Costs / time** | Tight clean crop of the real Costs & Time card (69 · dues/expenses · 31.5 h). |
| **Check-In** | Phone straight-on, slightly larger, headline left; real Check-In → saved. |
| **Insights** | Tight clean crop of the real read: "Nora's been on a run with Soccer Practice — 6 of the last 7 felt good." |

## Integrity + QA
- Every UI pixel is the real ACTIQO 4.0.1 capture (scaled, perspective-mapped or cropped; never stretched or redrawn). Taller phone screens keep the capture at its true 9:16 (no distortion): bottom-aligned in the hand shot, top-aligned in the floating phone, extra height = the app's own canvas colour. No fabricated status bar.
- Phones: generic thin bezel, punch-hole camera, no brand marks. Hand-shot hair difference (loose vs bun) kept off-frame by the push.
- HyperFrames check: **0 errors** (wrappers made untimed after the first pass flagged nested timed videos; re-render SSIM ≥ 0.99 vs the first pass — timing unchanged). 9:16 safe zones: **0 warnings** TikTok/Reels/Shorts. Text WCAG AA. Audio −14.1 LUFS / −1.9 dBTP, 45.66 s.

## Next (on approval, $0)
Re-render the remaining 14 deliverables (46 s clean/music-free, 30 s A/B/C, 15 s A/B/C, 6 s) with `TREAT=v2`, re-run QA, update manifest and package. V1 stays in place for comparison.
