# D05 · V4 review (2026-12-03): app-presentation refinement of V3 · NOT final, NOT published

Review files: `ACTIQO_D05_Its447_46s_9x16_hookA_v4.mp4` and `ACTIQO_D05_Its447_46s_16x9_hookA_v4.mp4`. Key-beat frames are in `frames/`.

**Unchanged from V3:** narration (t1 pickup read), opening story, sideline footage, CTA/end card, typography, brand, timing (45.66 s).

**Previous versions kept:** `final/video/` (V1), `review/v2`, `review/v2b`, `review/v3`. The v2/v3 code paths are untouched; this pass is `TREAT=v4` → `edit/rough/product_v4.mjs`.

## 1. Actual app screens
**Source of every product screen:**
- Real screen recordings of the ACTIQO **4.0.1 production build** (`actiqo/actiqo@8b4a7a4f`), run locally against the QA project with a synthetic fixture.
- No App Store marketing images, mockups or redrawn UI. All reads are the engine's real output.

**Tall recapture:**
- **Why:** V3's takes were 1080×1920 (9:16), but the phone in the hand plate has a ~9:19.5 screen. That mismatch caused the blank band at the top.
- **What:** all four takes recaptured at **432×936 CSS @2.5 → 1080×2340** (≈ iPhone Pro Max), stored in `ui/capture/takes_tall`.
- **Result:** every frame shows the full interface, from the app header to the tab bar. The UI is scaled uniformly (no stretch) and fills the screen.
- Details and the teardown/security record are in `ui/CAPTURE_RECORD.md` ("Recapture 2").

**Selects:** `ui/film_selects_tall/`, 7 clips + the check-in "saved" still.

**Visible deviation:** in the new run the app gave the children the opposite colours (Nora purple, Ellie teal). This is real app output and consistent within the film. The thumbnail and gallery stills from V1 still use the old colours; they will be refreshed from the tall stills when the package is re-rendered.

## 2. Phone presentation
- **One mode for every product beat:** Alex's hands holding the phone in the kitchen (the approved plate), with the real recording perspective-mapped onto the screen. Beats: reveal → when to leave → who's driving → what to bring → costs & time → check-in → insights.
- **Closer camera:**
  - Vertical: the phone fills the band between the headline and the captions, about 1.65× V3's on-screen size (camera scale ≈ 2.1 vs 1.27).
  - Landscape: the phone sits left of the headline, at ≈1.17× V3 (camera scale ≈ 1.6 vs 1.37), centred in the left half.
- **Framing variation:** each beat eases to its own framing (scale, position, ±0.4° tilt). The read-heavy beats push in slowly over the whole beat. A slight handheld drift runs throughout.
- No floating cards, blur plates or full-screen UI swaps remain.

## 3. Costs and insights
- **Costs:** the real Insights tab scrolls naturally from Money ($269) to Time (31.5 h) to By activity, header and tab bar included. The scroll is the app's own, recorded live.
- **Insights:** the real Insights screen, with the "Nora's been on a run…" read in full app context.
- No clipped cards, artificial fades or empty margins.

## 4. Captions
| Version | Caption bottom edge | Position |
|---|---|---|
| Flagship 46 s, vertical | 326 px from the bottom | baseline at ≈ 80 % of frame height (the owner's spec) |
| Flagship 46 s, landscape | 184 px from the bottom | ≈ 80 % of frame height; title-safe |
| Paid vertical cutdowns (30/15/6) | 700 px, as in V3 | clear of the TikTok / Reels / Shorts UI overlays |

- The vertical flagship at 80 % sits under the TikTok/Reels caption-and-button zone. That is intended for the flagship (YouTube, site, organic).
- If the 46 s vertical will also run in TikTok/Reels feeds, a platform-safe copy (captions at 700) can be rendered at $0.

## Checks (HyperFrames 0.9.72)
- 0 errors: both flagships and the v4 30/15/6 s vertical cutdowns.
- Cutdowns: 0 TikTok / Reels / Shorts safe-zone warnings (captions at 700).
- Vertical flagship: 7 `outside_safe_zone` warnings (TikTok bottom edge), all captions at 80 %. Expected for the flagship.
- Landscape: captions title-safe. The only flag is the V1 opening `#clock`, unchanged.
- Info-level overflow notes on `#plw` / `.scr` come from the camera zoom on the plate and the ≈3 px cover trim. Both are intentional.
- 45.66 s · 30 fps · −14.2 LUFS integrated · −1.9 dBTP, both.

Review page (private): https://claude.ai/artifact/95BUc9xgCSp5owCvB3s6uQ

Spend: D05 **$5.9143 of $6.50** (unchanged this pass; no paid generations).
