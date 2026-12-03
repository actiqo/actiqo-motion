# D05 · "It's 4:47" · ACTIQO flagship commercial — FINAL package (2026-12-03) · NOT published

Owner approvals: script, Alex/Jordan, $6.50 cap, gallery, keyframes, voices, rough cut → motion + lip-sync (2026-12-03). **Publishing and paid campaigns require separate owner approval.**
Spend, file checksums, specs and loudness for every file: **`MANIFEST.md` / `MANIFEST.json`**. Technical QA: **`qa/QA_TECH.md`**. Creative/product QA: **`qa/QA_REVIEW.md`**.

## Deliverables (`final/video/`, H.264 High · AAC-LC 320 kb/s 48 kHz · 30 fps)
| Version | 16:9 (1920×1080) | 9:16 (1080×1920) |
|---|---|---|
| **Flagship 45.7 s** · captioned · full sound | `ACTIQO_D05_Its447_46s_16x9_hookA.mp4` | `ACTIQO_D05_Its447_46s_9x16_hookA.mp4` |
| Flagship · captioned · music-free | `…_46s_16x9_hookA_musicfree.mp4` | `…_46s_9x16_hookA_musicfree.mp4` |
| Flagship · clean (no captions/headlines; UI, wordmark, end card kept) · full | `…_46s_16x9_hookA_clean.mp4` | `…_46s_9x16_hookA_clean.mp4` |
| Flagship · clean · music-free | `…_46s_16x9_hookA_clean_musicfree.mp4` | `…_46s_9x16_hookA_clean_musicfree.mp4` |
| **30 s ad** · captioned | `…_30s_16x9_hookA.mp4` | `…_30s_9x16_hookA.mp4` · `…_hookB.mp4` · `…_hookC.mp4` |
| **15 s conversion** · captioned | — | `…_15s_9x16_hookA.mp4` · `…_hookB.mp4` · `…_hookC.mp4` |
| **6 s awareness** · captioned | — | `…_6s_9x16_hookA.mp4` |

Also: `subtitles/ACTIQO_D05_Its447_{46s,30s,15s,6s}.en.srt` · `thumbnail/ACTIQO_D05_YouTube_thumbnail_1280x720.{jpg,png}` (+ 2560×1440 master) · `youtube/YOUTUBE_METADATA.md` · gallery package `../gallery/package/ACTIQO_Gallery_v01.zip`.

**Hooks** (identical footage, $0): **A** dialogue cold open "Wait. You're picking her up, right?" · **B** "Practice starts in 13 minutes." · **C** "Your calendar tells you when." → "Who's handling everything else?" (text card on the torso; face kept clear).

## Cut structures (source of truth: `edit/rough/timeline.mjs`, `CUT=full|30|15|6`)
| Cut | ACTIQO on screen | Beats |
|---|---|---|
| 46 s | 13.5 s (relief reveal) | hook → scramble (3 lines) → relief → Home → Game Plan (leave / driving / bring) → Costs → Check-In → Insights → sideline → spoken CTA |
| 30 s | **7.2 s** | hook → "Practice starts at five." → relief → Home (wordmark + "Your calendar knows when. ACTIQO handles everything around it.") → Game Plan + N2 → Costs/Check-In/Insights + N3 → sideline + N4 → spoken CTA |
| 15 s | **5.0 s** | hook (question + "I thought you were.") → Home identifier → assign pickup / prep + N2 → end card (tagline + Get started free) + spoken CTA |
| 6 s | 3.0 s | question → real "Pickup assigned · Jordan is picking up Nora." ("Everyone knows who's driving.") → end card |

Sound-off: every spoken line captioned; feature headlines carry the claims; ACTIQO wordmark visible through every product section; CTA end card in every version.

## Production truth
- **People/places:** AI (fal nano-banana-pro keyframes + Veo 3.1 Fast motion, Sync lipsync-2-pro on Alex's line). Disclose as AI-generated where platforms require.
- **Product:** every UI pixel is a real ACTIQO 4.0.1 capture (actiqo@8b4a7a4f0, isolated QA build, synthetic family, notifications off; fixture + runtime deleted). Dead loading time removed with straight cuts; the Check-In confirmation is held as its real captured still. Check-In filmed via the activity-detail route (Home "Check-Ins to log" 4.0.1 bug: `ui/CAPTURE_RECORD.md`).
- **Voices:** ElevenLabs v4 via fal — Alex = Matilda, Jordan = Liam (phone-band), narrator = Sarah; ACTIQO forced as "Act-eh-co" (IPA /ˈæktɛkoʊ/, series method).
- **Sound/music:** original, synthesized (`edit/sound/mix.mjs`, D01 instruments); no licensed or stock audio.
- **Claims:** "Get started free" and iPhone · Android · Web verified 2026-12-03 (open-launch pricing; App Store + Google Play 4.0.1; web). **Re-check before any campaign; re-cut end cards if pricing/availability changes.**

## Rebuild
`edit/rough/link-assets.sh` → `edit/rough/conform-live.sh` → `CUT=<cut> node edit/sound/mix.mjs` → `edit/rough/render.sh <cut> <aspect> <hook> [clean] [full|musicfree] ../../final/video` → `node final/qa/qa.mjs` → `node final/build_manifest.mjs`.
