# D05 · Real-UI capture plan (P2): APPROVED 2026-12-03, not yet executed

**Source:** `actiqo/actiqo@origin/main` **8b4a7a4f0** ("release: integrate approved ACTIQO 4.0.1 stack", 2026-11-26) = App Store 4.0.1. Re-check `origin/main` at capture time; if it has moved, record the new SHA and re-verify every copy string below.
**Rule:** every ACTIQO pixel in D05 (film, thumbnail, gallery) comes from this capture. Nothing is drawn, generated, retouched or re-animated element by element.

## Approvals needed before P2 (owner)
1. Temporary isolated, Git-less Vercel project + protected **Preview** deployment of 8b4a7a4f0 with **QA-only** env (proven D01–D04 path). Deleted after capture (verify 404).
2. New D05 fixture in QA `actiqo-b1-qa` (`oqoqmzjldpefchegfqry`): 2 synthetic auth users (`email_confirm: true` → no email), 1 household, 2 synthetic children. D01–D04 fixtures untouched.
3. Seeded **synthetic history** (past sessions + rated Check-Ins + fees/expenses) so Insights and Costs & Time show **real computed** reads. Disclosed in FINAL.md as illustrative QA data.

## Runtime (unchanged method, `gtm/scripts/qa-capture/`)
- `git -C /workspaces/actiqo archive 8b4a7a4f0` into scratch (prod repo stays read-only); Vercel project with Next.js preset; first deploy = static placeholder (Production), app → Preview only.
- Preview env: QA `NEXT_PUBLIC_SUPABASE_URL` + anon key, QA service-role (piped, never printed), random `LEGAL_RECEIPT_SECRET`, inert random `TWILIO_AUTH_TOKEN`/`CRON_SECRET`/`DEBUG_SESSION_KEY`, `NEXT_TELEMETRY_DISABLED=1`. **Never** production values, Twilio SID, Resend, Stripe, RevenueCat, Firebase/APNs, HERE.
- Pre-check: QA DB migrations match 8b4a7a4f0 (Supabase `list_migrations`, read-only). 4.0.1 startup checks may require new env names → add inert values only, document each.
- Network allow-list: preview host + QA Supabase only (block vercel.live, clarity).
- Exposure scan (`exposure.mjs`) on setup + record: 0 secret hits, 0 prod-ref hits. Side-effect audit: 0 rows in `notifications`, `email_log`, `sms_log`, `notification_deliveries`; 0 devices.

## Fixture (IDs `d05de000-…`, metadata `{"fixture":"gtm-d05-its-447"}`)
| Entity | Values |
|---|---|
| Alex (signed in, shows as "You") | `d05-demo-parent@example.com`; every email/SMS/push/marketing flag off, phone null, leave-time reminders off |
| Jordan (household member → assignable) | `d05-demo-partner@example.com`; same notification flags off; never signs in except if needed for membership acceptance |
| Children | **Nora** (soccer), **Ellie** (dance) — child palette colours from production |
| Soccer Practice (Nora) | Tue/Thu **5:00 PM**, 75 min, saved drive 20 min, **no coordinates** (no maps/traffic surface) |
| Dance Class (Ellie) | Tue/Thu **5:15 PM**, 60 min, saved drive 15 min, no coordinates |
| Leave times | **Manual**, saved through the real Leave time sheet: Soccer leave at 4:30 → "Leave by 4:30 PM · Fixed leave time"; Dance leave at 4:55 |
| Assignments | Soccer: Drop-off = Alex (fixture), **Pickup unassigned** at take start → assigned to **Jordan on camera** via the real Assign pickup flow. Dance: Drop-off + Pickup = Jordan |
| What to bring | Real Prep list editor. Soccer: Water bottle, Shin guards, Orange slices. Dance: Ballet slippers, Water bottle |
| Snack Rotation | Explore first (read-only); use only if the real tool reads cleanly at film scale |
| History (seeded) | ≥6 past Soccer sessions over 3 weeks with rated Check-Ins (mostly Great / Loved it, energy High) and ≥4 Dance sessions over 2+ weeks (mixed Okay/Good, energy Steady). Whatever read the engine computes is what we show — no steering copy, no edits |
| Costs (real UI) | Activity fees via "Add or update each activity's fee" (e.g. Soccer season fee, Dance monthly); 1–2 expenses via "Add expense" (e.g. cleats). Synthetic amounts |
| Clock | Household timezone chosen so local capture time ≈ 3:30–3:45 PM on a Tue/Thu → Home reads "This afternoon", sessions upcoming, no "Leave now"/countdown urgency |

## Takes
| # | Viewport | Flow | Film use |
|---|---|---|---|
| T1 | Mobile 432×768 @2.5 → 1080×1920, 30 fps lossless (x11grab) | Home settled ("This afternoon", Soccer 5:00 / Dance 5:15, leave-by, assignments, "Next 7 days" below) | 8.2–11.0 reveal; gallery #1/#4 |
| T2 | Mobile | Home → Soccer → Game Plan (Leave by 4:30 PM · Fixed leave time) → Assign pickup → Jordan → Saved → What to bring → check items | 11.0–20.0; thumbnail crop "Pickup · needs someone" (pre-assign frame); gallery #2/#3 |
| T3 | Mobile | Past Soccer session → Check-In sheet → Attended, Loved it, High → Save Check-In | 20.0–23.0 |
| T4 | Mobile | Insights (real read) → Costs & Time (Spend + Time, Spending breakdown) | 23.0–27.0; gallery #5 |
| T5 | **Desktop web** 1440×900 @2 → 2880×1800 | Home desktop layout, Game Plan, Insights, Costs & Time (stills + short pans) | 16:9 alt shots proving "web"; all six gallery images at 1270×760 |
| T6 | Mobile + desktop | Clean stills of every settled state (PNG) | thumbnail, gallery, contact sheets |

Record `beats.json` per take (as D04). Keep lossless MKV in scratch, commit H.264 CRF 16 + PNGs via LFS.

## Verify on capture (P2 acceptance)
- Every on-screen string matches source at the recorded SHA; no Example card, no "Family plan" chip, no Automatic/traffic/maps, no SMS, no plan badge/paywall.
- No dev badge, no QA banner (or it's documented and cropped), no real personal data, no production refs.
- Snapshot record → `ui/CAPTURE_RECORD.md` (SHA, deployment id, fixture ids, takes, scan results, cleanup proof).
- **Teardown is REQUIRED after capture (owner, 2026-12-03):** delete by the fixed `d05de000-…` ids, then the two auth users. Verify zero remaining rows, and delete the Vercel project (verify 404). Re-takes would mean re-seeding.
