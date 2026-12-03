# D05 · Gallery set v01 — six landscape marketing images (APPROVED 2026-12-03, final QA done)

For Product Hunt, Uneed, BetaList, AlternativeTo (and website/social). Independent deliverable — no lifestyle footage needed. **Not published.**

**Truth rules:** every UI pixel is a real ACTIQO 4.0.1 capture (actiqo@8b4a7a4f0, isolated QA, synthetic family; see `../ui/CAPTURE_RECORD.md`), only scaled/cropped into rounded windows. No device mockups, no redrawn or generated UI. Each image carries "Real ACTIQO screens · sample family". Brand only from `brand/` (Fraunces headlines, Inter, `#FCFAF7` canvas, navy `#0B1F3B`, official raster wordmarks, flat teal Q).

| # | File stem | Headline | Real screens |
|---|---|---|---|
| 01 | `actiqo_gallery_01_hero` | Your calendar knows when. ACTIQO handles everything around it. (owner-kept; no integration claim, no calendar-import UI shown) | Desktop Home + mobile Game Plan (after) |
| 02 | `…_02_game_plan` | Practice starts at five. The planning starts long before. | Game Plan "Pickup assigned · Leave by 4:30 PM" + Prep complete |
| 03 | `…_03_family` | Share the workload. Not just the calendar. | Assign pickup "Who will pick up Nora?" → Jordan + Assignments |
| 04 | `…_04_week` | See the whole week. Not just the next practice. | Desktop Home "Next 7 days" + real overlap notice (there is no separate Week route) |
| 05 | `…_05_insights` | Busy doesn't always mean better. | Insights (real computed read) + Costs & Time — no in-app "worth it" verdict; subline: "…so you can decide what's worth it." |
| 06 | `…_06_cta` | Less coordinating. More being there. · Get started free · getactiqo.com · iPhone · Android · Web | Game Plan (after) + Insights |

## Files
- `export/` — **1270×760** PNG + JPG (q2) per image; all ≤ 260 KB (AlternativeTo limit 3 MB). Verify each platform's current spec at upload.
- `masters/` — 2540×1520 PNG (2×) high-res sources for other platforms/crops.
- `actiqo_gallery_contact_sheet.png` — review sheet.
- `src/build.mjs` (+ generated HTML) — reproducible build: `node gtm/d05-its-447/gallery/src/build.mjs`.

| Export | SHA-256 (16) | Size |
|---|---|---|
| actiqo_gallery_01_hero_1270x760.png / .jpg | a07ed4c881e03349 / a26f8c093bb585d8 | 242 / 169 KB |
| actiqo_gallery_02_game_plan_1270x760.png / .jpg | 4db7c58b512f7587 / 9531369c1e0e8725 | 210 / 143 KB |
| actiqo_gallery_03_family_1270x760.png / .jpg | 8c8b997ee953ebe5 / ba36664768d09670 | 199 / 143 KB |
| actiqo_gallery_04_week_1270x760.png / .jpg | cd06678de1ab5a89 / daa80b2e29704127 | 160 / 130 KB |
| actiqo_gallery_05_insights_1270x760.png / .jpg | d57fca059e8e852f / 98607cb63f846146 | 259 / 178 KB |
| actiqo_gallery_06_cta_1270x760.png / .jpg | 02e5bdcab6224b3a / 271d9eb7071ad07c | 228 / 163 KB |

**Pricing/availability validity:** "Get started free" reflects current public state (open_launch, site "Start free", App Store "Free"); iPhone + Android (Play listing public, 4.0.1) + web verified 2026-12-03. Re-check before each listing goes live; re-export 06 if either changes.

## Final QA (2026-12-03, after owner approval)
| Check | Result |
|---|---|
| Mobile readability (image shown ~390 px wide) | Headlines raised 50→54 px (≈16.6 px on a 390-px phone render); sublines 20→23 px. Headlines carry each message on their own; sublines are secondary. |
| Thumbnail readability (~254 px) | Headline + "Get started free" pill remain legible; UI reads as real product texture. |
| CTA consistency | "Get started free" everywhere (gallery 06 = film end card "Get started free."); getactiqo.com; "iPhone · Android · Web" (Android verified public 2026-12-03). Site header CTA says "Start free" — same offer, compatible wording. |
| Image 6 end card | URL 22→26 px, platforms 16→19 px at 85% white (9:1+), pill 22 px navy-on-teal (6.6:1), wordmark 240 px. |
| "Real ACTIQO screens · sample family" | 11 px #7A869A (3.5:1, below AA) → **13 px #5B6578 (5.6:1)** on light; 72% white (≈7.8:1) on navy. Still small, bottom-right, unobtrusive. |
| Spec | Every export exactly 1270×760; max 260 KB (AlternativeTo limit 3 MB). |
