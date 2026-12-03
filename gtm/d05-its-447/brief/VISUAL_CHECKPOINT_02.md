# D05 · Visual checkpoint 02 (2026-12-03) — rough-cut readiness · awaiting owner review

**Spend: $0.3307 of $6.50** (ledger): S1 keyframe v01 $0.15 · S1 v02 cleanup edit $0.15 · 3 Alex auditions $0.0307. No other paid call has run.

## 1. Cleaned kitchen keyframe — `references/keyframes/d05_s1_kitchen_16x9_v03.png` (2752×1536)
| Issue (v01) | v02 (approved fal edit, req 01a23d0f…) | v03 (local, $0) |
|---|---|---|
| Nike swoosh on cleats | **removed** (plain black, lime sole kept) | — |
| Text on shin guards | **removed** (plain white, vents + straps kept) | — |
| Microwave digits | **removed** (blank dark display) | — |
| Apple logo on laptop | still present | **removed** with a box-limited delogo: 8,609 px changed inside an 88×100 box, **0 px elsewhere** (pixel-diff verified); provenance in `…_v03.json` |
Alex, room, lighting, framing, props and mood are preserved (v02 is a reference edit of v01; v03 differs from v02 only in that box). **v03 is the motion source** for S1 (motion still unapproved).

## 2. Chosen Alex voice — **Matilda** (`audio/VOICE_SELECTION.md`)
Most conversational and understated of the three on every measured melody proxy: narrowest pitch range (13.1 st vs 14.0 / 16.9), steadiest contour (jumpiness 0.44 vs 0.76 / 0.81), fullest register (198 Hz), unhurried line 2 (1.93 w/s) and the driest "apparently… we're" beat (0.52 s). Runner-up Laura. Clarity not machine-checked (local Whisper build blocked by the sandbox); one ear-check by you is recommended before the final reads.

## 3. Gallery — APPROVED, final QA done (`gallery/actiqo_gallery_contact_sheet.png`, `gallery/README.md`)
Readability pass: headlines 54 px, sublines 23 px, image 6 CTA block enlarged, notation 13 px at 5.6:1 (was 3.5:1). All 12 exports exactly 1270×760, ≤ 260 KB. Ready to upload once you approve publishing.

## 4. What is ready for the first rough cut
| Element | State |
|---|---|
| Script / timing | Approved (35 s), incl. "…so you can decide what's worth it." |
| Real product footage | **Ready:** 9 film selects (9:16, CRF 14) mapped to every product beat in `ui/FOOTAGE_MAP.md`; 4 full takes; 19 mobile + 8 desktop stills (desktop for 16:9 pairings). Check-In filmed via the working activity-detail path; Home "Check-Ins to log" bug documented in `ui/CAPTURE_RECORD.md` for separate logging. |
| Opening (S1, 16:9) | Keyframe **v03 ready**; motion + lip-sync not generated. |
| Inserts S2 / S3a / S3b, sideline S4, verticals S1v / S4v | Prompts written (dry-run clean); keyframes + motion not generated. |
| Voices | Alex = Matilda (chosen); Jordan voice not picked; Sarah = narrator (no D05 lines yet). |
| Brand / end card | Ready: official wordmark, tokens, fonts; end card copy "Get started free. · getactiqo.com · iPhone, Android and the web". |
| Sound | Ready: original D01 synth bed + Saved/tap SFX; music-free variant = no bed. |
| Edit pipeline | HyperFrames 0.9.72 + D01–D04 caption/safe-zone/mixer tooling. |

## 5. Proposed next approvals (all inside the cap)
| Step | Est. | Running total |
|---|---|---|
| A. Final voice reads: Alex ×2 (Matilda), Jordan ×1 (audition 2 male voices, pick by the same proxies), Sarah ×4 | ≈ $0.06 | ≈ $0.39 |
| B. Remaining keyframes: S1v, S2, S3 (shared by S3a+S3b), S4, S4v — reviewed as a set before any motion | $0.75 | ≈ $1.14 |
| C. **$0 animatic rough cut** (16:9 + 9:16): keyframe stills with gentle moves + real UI selects + final voices + bed, to lock timing before motion | $0 | ≈ $1.14 |
| D. Motion: 7 Veo 3.1 Fast silent clips + 2 lip-sync passes | ≈ $4.27 | ≈ $5.41 (≈ $1.09 contingency) |
Recommendation: approve A + B now; I'll deliver the keyframe set and the animatic (C) for review, then ask for D.
