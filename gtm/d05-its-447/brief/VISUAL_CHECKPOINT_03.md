# D05 · Checkpoint 03 — complete rough cuts (2026-12-03) · awaiting owner review

**Spend: $1.1179 of $6.50** (ledger, 20 completed paid calls): keyframes $1.05 (S1 v01 + v02 cleanup + 5 new) · TTS $0.068. Paid motion and lip-sync NOT started.

## Deliverables
| Item | Path |
|---|---|
| 16:9 rough cut (hero) | `edit/rough/review/d05_rough_v01_16x9_hookA.mp4` · [GitHub](https://github.com/actiqo/actiqo-motion/blob/production/d05-launch-package/gtm/d05-its-447/edit/rough/review/d05_rough_v01_16x9_hookA.mp4) |
| 9:16 rough cut | `edit/rough/review/d05_rough_v01_9x16_hookA.mp4` · [GitHub](https://github.com/actiqo/actiqo-motion/blob/production/d05-launch-package/gtm/d05-its-447/edit/rough/review/d05_rough_v01_9x16_hookA.mp4) |
| Alt hooks B / C (9:16, $0) | `…_9x16_hookB.mp4`, `…_9x16_hookC.mp4` |
| Frame sheets | `edit/rough/review/d05_rough_v01_{16x9,9x16}_contact.jpg` |
| Keyframe contact sheet | `references/keyframes/d05_keyframes_contact.png` · [GitHub](https://github.com/actiqo/actiqo-motion/blob/production/d05-launch-package/gtm/d05-its-447/references/keyframes/d05_keyframes_contact.png) |
| Final voice recordings | `audio/vo/` (see `audio/VOICE_SELECTION.md`) |
| Gallery package (6 JPG + 6 PNG + contact sheet) | `gallery/package/ACTIQO_Gallery_v01.zip` · [GitHub](https://github.com/actiqo/actiqo-motion/blob/production/d05-launch-package/gtm/d05-its-447/gallery/package/ACTIQO_Gallery_v01.zip) |
| Rough-cut notes | `edit/rough/ROUGH_V01.md` |

## Against the ad brief
| Goal | How v01 answers it |
|---|---|
| Thumb-stop in 1–3 s | Opens mid-problem on a face + spoken question + "4:47 PM"; captions make it work muted; hooks B/C test a text-first angle on the same frame |
| Recognisable problem | Who has pickup, two activities, snacks: one run-on sentence every parent has said |
| Chaos → relief | Room tone, keys, zip, lid … then silence, the canvas breathes, the bed resolves on D major as the real product appears |
| What ACTIQO does / not a calendar | Opening headline "Your calendar knows when. ACTIQO handles everything around it."; feature headlines (when to leave / who's driving / what to bring / where the time and money go / how it went / you decide what's worth it) |
| Real product, not a walkthrough | ≈19 s of real 4.0.1 capture, cut to 6 beats; latency removed; every narration phrase on its matching screen |
| Sound on / off | Full captions for dialogue + narration; headlines carry the claims |
| Unmistakable free CTA | End card: big teal "Get started free", getactiqo.com, iPhone · Android · Web, + spoken CTA |

## Open notes for you
1. **Runtime 45.7 s** (vs 35 s plan). Recommend keeping it for YouTube/website and using 30 s / 15 s / 6 s cutdowns for paid placements.
2. **Ear-checks:** ACTIQO pronunciation at ≈14.0 s and ≈43.0 s (IPA method, not machine-verified); Matilda/Liam naturalism.
3. Live action is stills by design until you approve motion.

## Estimated remaining production cost (inside the $6.50 cap)
| Step | Est. |
|---|---|
| Veo 3.1 Fast silent: S1 6 s, S1v 6 s, S2 4 s, S3a 4 s, S3b **6 s** (the snacks shot runs 4.25 s), S4 6 s, S4v 6 s | $3.80 |
| Lip-sync S1 + S1v (≈3 s each, sync v2 pro) | ≈ $0.50–0.67 |
| Re-render, cutdowns (15 s, 6 s, 30 s), music-free/clean masters, SRT, thumbnail | $0 |
| **Remaining** | **≈ $4.30–4.47** |
| **Projected total** | **≈ $5.42–5.59** (≈ $0.91–1.08 contingency, enough for one re-roll) |

## Review commands
```bash
cd /workspaces/actiqo-motion   # or a fresh clone of actiqo/actiqo-motion
git fetch origin production/d05-launch-package
git switch production/d05-launch-package && git pull --ff-only
git lfs pull --include="gtm/d05-its-447/**"
open gtm/d05-its-447/edit/rough/review/d05_rough_v01_16x9_hookA.mp4      # Linux: xdg-open
open gtm/d05-its-447/edit/rough/review/d05_rough_v01_9x16_hookA.mp4
open gtm/d05-its-447/gallery/package/ACTIQO_Gallery_v01.zip
```
