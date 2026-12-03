# D05 · Alex voice selection (2026-12-03)

**Chosen: Matilda** (ElevenLabs v4 via fal, stability 0.4) · runner-up: Laura · not chosen: Jessica.
Owner brief: naturalism, warmth, relatability, clarity, least "voice-actor" feel; prefer the most conversational and understated read.

## How it was chosen
I can't listen, so the choice uses objective proxies measured on the raw audio by `analyze_auditions.mjs` (pure Node; metrics in `auditions_metrics.json`) plus the TTS's own word timings. Same text, same settings for all three.

| Metric (what it stands for) | Jessica | Laura | Matilda |
|---|---|---|---|
| Pitch spread p10–p90, semitones (sing-song / "performed" melody: lower = more conversational) | 16.9 | 14.0 | **13.1** |
| Pitch SD, semitones | 6.34 | 5.74 | **5.54** |
| Pitch jumpiness per 10 ms (wobble/emphasis swings: lower = steadier, less acted) | 0.81 | 0.76 | **0.44** |
| Median F0 (lower here = fuller, closer to a late-30s parent than a bright young read) | 211 Hz | 207 Hz | **198 Hz** |
| Line 2 pace, words/s (lower = unhurried, natural afternoon tiredness) | 2.01 | 2.04 | **1.93** |
| Beat "apparently… we're" (dry humour lands in the gap) | 0.44 s | 0.44 s | **0.52 s** |
| Gap after "right?" (room for Jordan's reply) | 0.59 s | 0.75 s | 0.75 s |
| Loudness spread of voiced frames, dB | 11.7 | 11.3 | 12.6 |

Matilda is the most understated on every melody measure (narrowest pitch range, by far the steadiest contour), the fullest/warmest register, and the driest timing on the joke. Jessica reads brightest and most "announced". Laura sits between.

**Clarity:** not machine-verified. A local Whisper check was blocked (the sandbox refused fetching a CMake binary to build whisper.cpp), so no ASR word-accuracy score. All three are clean studio TTS with no artifacts in the meters. **Please ear-check Matilda once**; swapping to Laura changes one parameter, and the final reads aren't generated yet.

## Next (needs approval, ~$0.02)
Final Alex reads in Matilda as separate files so the edit can place them: "Wait. You're picking her up, right?" / "Practice starts at five. Dance at five-fifteen. And apparently, we're bringing snacks." Jordan's single line ("I thought you were.") needs a male voice pick (1–2 short reads, ≈$0.003). Sarah narration (4 lines, ≈$0.02). All inside the $6.50 cap.

## Final reads (2026-12-03, owner-approved round, $0.0372) — `audio/vo/`
| Line | Voice | File |
|---|---|---|
| "Wait. You're picking her up, right?" | Alex · Matilda (stab 0.4) | `d05_alex_L1_matilda.wav` |
| "Practice starts at five. Dance at five-fifteen. And apparently... we're bringing snacks." | Alex · Matilda | `d05_alex_L2_matilda.wav` |
| "I thought you were." | **Jordan · Liam** (chosen) | `jordan_audition/d05_jordan_Liam.wav` |
| "This is why we built /ˈæktɛkoʊ/." | Sarah (stab 0.5, series) | `d05_narr_N1_sarah.wav` |
| "Everyone knows when to leave, who's driving, and what needs to come along." | Sarah | `d05_narr_N2_sarah.wav` |
| "And over time, see where your family's time, money and energy go, so you can decide what's worth it." | Sarah | `d05_narr_N3_sarah.wav` |
| "Less coordinating. More being there." | Sarah | `d05_narr_N4_sarah.wav` |
| "Get started free at get /ˈæktɛkoʊ/ dot com." | Sarah | `d05_narr_N5_cta_sarah.wav` |

**Jordan pick (`vo/jordan_audition/metrics.json`):** Liam — steadiest, most understated read (pitch jumpiness 0.41 vs Chris 2.58 / Eric 1.64; narrowest range 12.3 st; smallest loudness swing 8.8 dB); 153 Hz sits clearly under Matilda's 198 Hz, so the two separate on a phone speaker. On the phone-band EQ it reads as a real speakerphone reply, deadpan.
