# D05 · Rough cut v01 (2026-12-03) — for owner review · NOT published

| File (`edit/rough/review/`) | What |
|---|---|
| `d05_rough_v01_16x9_hookA.mp4` | **Landscape hero** 1920×1080, 30 fps, 45.66 s, full sound (−14.1 LUFS, −1.9 dBTP) |
| `d05_rough_v01_9x16_hookA.mp4` | **Vertical** 1080×1920, same cut, independently laid out |
| `d05_rough_v01_9x16_hookB.mp4` | Alt hook B: "Practice starts in 13 minutes." (text, $0) |
| `d05_rough_v01_9x16_hookC.mp4` | Alt hook C: "Your calendar tells you when." → "Who's handling everything else?" (text, $0) |
| `*_contact.jpg` | 18-frame sheets of the 16:9 and 9:16 cuts |

**What "rough" means here:** live action is the approved keyframe **stills** with gentle push-ins (no Veo motion, no lip-sync yet — that is the next, paid gate). Product footage, voices, captions, sound design, music bed and end card are final-quality.

## Structure (both aspects share every time; `timeline.mjs` is the source of truth)
| t (s) | Picture | Sound |
|---|---|---|
| 0.0–5.5 | S1 kitchen · "4:47 PM" super | Alex (Matilda): "Wait. You're picking her up, right?" · line click · Jordan (Liam, phone-band): "I thought you were." · 0.85 s frozen beat · room tone |
| 5.5–13.0 | S2 keys/duffel → S3 dance bag → S3 orange slices | Alex VO: "Practice starts at five." · "Dance at five-fifteen." · "And apparently… we're bringing snacks." · keys, zip, lid |
| 13.0–13.5 | still dissolves into the brand canvas | **room tone falls away; bed swells on D-major (the relief)** |
| 13.5–17.0 | Real Home (phone) + real desktop web Home · headline "Your calendar knows when." → "ACTIQO handles everything around it." | Sarah: "This is why we built ACTIQO." |
| 17.0–26.1 | Real Game Plan → Assign pickup → Jordan → "Pickup assigned" → prep packed · headlines "When to leave." / "Who's driving." / "What to bring." | "Everyone knows when to leave, / who's driving, / and what needs to come along." (split on the commas so each phrase lands on its screen) · real taps + soft saved |
| 26.1–36.4 | Real Costs & Time → Check-In (Loved it / energy High → saved) → Insights read · "Where the time and money go." / "How it went." / "You decide what's worth it." | "And over time, see where your family's time, money" (Costs) "and energy go," (energy rating) "so you can decide what's worth it." (real read) |
| 36.4–41.0 | S4 sideline | "Less coordinating. More being there." · open air · bed released |
| 41.0–45.7 | End card: wordmark · **Get started free** · getactiqo.com · iPhone · Android · Web | Sarah: "Get started free at getactiqo dot com." · D01 Saved cue |

**Editing honesty:** dead "Saving…"/loading time in the real UI is removed with straight cuts; the Check-In confirmation (0.3 s in the take) is held as its **real captured still**. Nothing is redrawn or re-animated. Check-In route = activity detail (Home "Check-Ins to log" bug documented in `../../ui/CAPTURE_RECORD.md`).

**Runtime 45.7 s** (draft 35 s): longer by owner allowance so dialogue breathes and product beats read; 15 s / 6 s cutdowns follow after approval.

## Sound
Original only: voices = final TTS reads; sound design + bed synthesized in `../sound/mix.mjs` (D01 instruments, D major 104 BPM, deterministic). Bed silent through the kitchen, enters at the settle, ducked ≈ 10 dB under every line, releases at the sideline, lands on the end card. Music-free mix rendered alongside (`../sound/out/d05_musicfree.wav`, −14.1 LUFS).

## Pronunciation (ACTIQO = "Act-eh-co")
Forced with the locked series method: Sarah, ElevenLabs v4, inline IPA `/ˈæktɛkoʊ/` (as D01/D02, owner-approved). Spoken at **≈14.0 s** ("…built ACTIQO") and **≈43.0 s** ("…getactiqo dot com"). Not machine-verified (local ASR build blocked in this sandbox) — **ear-check these two moments.**

## Known rough-cut limits (resolved in the motion pass)
Stills instead of performance; Alex's lips don't move on line 1 (lip-sync planned); hand inserts are static; no Veo ambience.

Rebuild: `./link-assets.sh` → `node ../sound/mix.mjs` → `./render.sh <16x9|9x16> <A|B|C> [clean] [musicfree]`.
