# D05 · creative, product and platform QA (2026-12-03)

Technical measurements (length, fps, loudness, true peak, A/V sync) for every file: `QA_TECH.md`. This file covers what meters can't.

## Footage (human review of every paid clip at 100 % — see `../../generations/ACCEPTED.md`)
| Check | Result |
|---|---|
| Natural movement / expression / eyes / body | ✅ S1/S1v: question → still listening → natural "oh" realisation (S1v adds a glance to the clock). S4/S4v: genuine, relaxed smile. No mugging. |
| Lip-sync | ✅ Alex line 1 only (silence under Jordan, so her mouth never mouths his line). Mouth shapes/teeth natural at 100 %, no smear; seam to the untouched remainder invisible (2-frame crossfade). |
| Identity / wardrobe / light / set continuity | ✅ Same Alex (D01 reference), oatmeal sweater (+ olive jacket outside), D01 oak house, late-afternoon → golden-hour light. |
| Hands / objects | ✅ with two documented edits: **S2** — the hand touches the keys but they stay on the hook → that portion is **not used**; only the clean duffel grab/lift is cut in. **S3b** — the lid is brought in from off-frame while a spare lid stays on the counter (two lids): reads as an ordinary kitchen, accepted (not a material defect). |
| Third-party marks / generated text | ✅ None visible (cleats, laptop, shin guards, microwave cleaned at keyframe stage; clips re-checked). |
| Camera | ✅ Locked-off / barely-perceptible drift. S1v's opening 0.5 s AI push-in trimmed off. |
| Vertical inserts | ⚠️ S2/S3 are 16:9 1080p sources centre-cropped for 9:16 (≈1.78× scale): slightly softer than the rest, on 1.8–4.3 s motion shots. Acceptable for social; a dedicated 9:16 generation would fix it (≈$1.40 for three 9:16 inserts — not spent; contingency rule = material defects only). |
| Frame rate | Veo 24 fps conformed to the 30 fps master (frame repetition); no visible judder on the slow, locked-off shots. |

## Product accuracy (ACTIQO 4.0.1, actiqo@8b4a7a4f0)
| Check | Result |
|---|---|
| Every UI pixel real | ✅ Real QA capture, scaled/cropped only; loading latency removed with straight cuts; Check-In confirmation held as its real captured still. |
| Claims | ✅ Leave time = parent-set ("Fixed leave time"); no traffic/automatic/integration claims; pickup assigned to a household member; insights shown as the app's own read — narration says *you* decide what's worth it. |
| Week view | ✅ Home "Next 7 days" (no separate Week route exists). |
| Known app bug | Home "Check-Ins to log" save fails on unmaterialized sessions (22P02) — documented in `../../ui/CAPTURE_RECORD.md`; film uses the working activity-detail route. |

## Sound
| Check | Result |
|---|---|
| Dialogue authenticity | Matilda (Alex) chosen as the most understated of three by measured prosody; Liam (Jordan) the steadiest, on a phone-band speaker treatment; small-kitchen early reflections on Alex. **Human ear-check still recommended.** |
| Brand pronunciation | Sarah, IPA /ˈæktɛkoʊ/ ("Act-eh-co", the owner-approved series method) at ≈14.0 s ("…built ACTIQO") and in the spoken CTA ("getactiqo dot com"). **Not machine-verified** (local speech recognition could not be built in this sandbox) → ear-check. |
| Design / music | Original synthesized: room tone, bag lift, zip, lid, phone click, UI taps, soft saved cues; bed silent through the scramble, resolves on the relief reveal, ducked ≈10 dB under every line, lands on the end card. Music-free masters = same minus bed. |
| Loudness | All masters ≈ −14 LUFS, true peak ≈ −1.9 dBTP (see `QA_TECH.md`). |

## Platform / mobile
| Check | Result |
|---|---|
| Sound-off | ✅ Every spoken line captioned (navy pill, Inter 44 px on 9:16 / 38 px on 16:9); feature headlines carry the claims; ACTIQO wordmark through the product section; CTA end card in every version. |
| Early product identifier | ✅ ACTIQO on screen at 13.5 s (46 s) · 7.2 s (30 s) · 5.0 s (15 s) · 3.0 s (6 s). |
| Safe areas (9:16) | ✅ HyperFrames `check --safe-zone` = **0 warnings on TikTok, Reels and Shorts** for every captioned 9:16 cut (46 s A; 30 s A/B/C; 15 s A/B/C; 6 s A). First pass found real issues (captions in TikTok's bottom band, clock at the left edge / Shorts top, hook cards and long captions under the right rail) → captions raised to the chest line (face clear), TikTok-safe side margins, clock lowered, sideline caption set on two lines; all affected 9:16 files re-rendered. |
| Hooks | ✅ B/C text cards sit on the torso (y ≈ 700/1920): face kept clear, above captions, inside safe areas. |

## Readability (9:16, on a phone)
Captions Inter 600 42 px on a navy pill (≈ 15 pt on a 390-pt phone), feature headlines Fraunces 58 px, CTA pill Inter 700 62 px, URL 54 px; all text WCAG AA (HyperFrames contrast check). 16:9 captions 38 px, headlines 84 px.
