# D05 · Real-UI capture record (P2, 2026-12-03)

**Result:** real ACTIQO **4.0.1** captured end to end on mobile (4 lossless takes, 19 stills) and desktop web (8 stills). Covers Home, the week view (Home "Next 7 days"), Game Plan, family coordination (assign pickup → Jordan, Assignments), prep (packing), Check-In (saved on camera), Insights (real computed reads) and Costs & Time. **Nothing was drawn, generated or composited inside the UI.**

## Source and runtime
| | |
|---|---|
| Source | `actiqo/actiqo@origin/main` **`8b4a7a4f05430bad1e729268217f8bf23d4b9e26`** ("release: integrate approved ACTIQO 4.0.1 stack", = App Store 4.0.1). Exported with `git archive` into a mode-700 scratch runtime; `/workspaces/actiqo` untouched. |
| Runtime | **Local production build** (`next build` + `next start -H 127.0.0.1`), not a Vercel Preview: this machine now has 62 GB RAM, so the localhost path parked for D01 (8 GB watchdog) works. It is more contained than a Preview: no external project, no public URL, bound to loopback. Server stopped and **runtime deleted** after capture (app copy, `.env.local`, creds, env file, logs). |
| Env (QA only) | QA `NEXT_PUBLIC_SUPABASE_URL` + anon key (Supabase connector), QA service-role (from `~/.actiqo-db-env`, never printed), random `LEGAL_RECEIPT_SECRET`, inert random `TWILIO_AUTH_TOKEN` / `CRON_SECRET` / `DEBUG_SESSION_KEY`, telemetry off. **No** production values, Twilio SID, Resend, Stripe, RevenueCat, Firebase/APNs, HERE. Production ref string absent from env (checked). |
| DB access | `qasql.sh` guard: sources only QA vars and refuses any URL that isn't QA ref `oqoqmzjldpefchegfqry` or that contains the prod ref. |
| Schema parity | QA migrations ⊇ repo migrations at 8b4a7a4f0 (latest repo: `4_1_acquisition_activation_report`, applied in QA). |
| Recorder | `gtm/scripts/qa-capture/d05lib.mjs` + `d05-record.mjs` / `d05-record.sh`: headed Chrome on private Xvfb, emulated 432×768 @2.5 → 1080×1920, ffmpeg x11grab 30 fps **lossless**; desktop 1440×900 @2 → 2880×1800 headless stills. Only the app host + QA Supabase reachable (www.clarity.ms blocked). |

## Fixture (created, used, then **fully deleted**)
| Entity | Values |
|---|---|
| Users | Alex `d05-demo-parent@example.com` (owner, "You"); Jordan `d05-demo-partner@example.com` (admin = assignable household member). `email_confirm: true` → no email. All email/SMS/push/marketing flags off, phones null; activity + family-sync reminders off. |
| Household | `d05de000-…f1` "D05 Demo", metadata `{"fixture":"gtm-d05-its-447"}`; children **Nora** (#0EA5E9) and **Ellie** (#7C3AED) from the production child palette |
| Activities | Soccer Practice (Nora) Tue/Thu/Sat 5:00 PM 75 min, drive 20, "Riverside Park"; Dance Class (Ellie) Tue/Thu/Sat 5:15 PM 60 min, drive 15, "Main Street Dance". No coordinates (no maps/traffic surfaces). Rows cloned from the D04 fixture shape. |
| Through the REAL UI | Manual leave times via the Leave time sheet (Soccer → "Leave by 4:30 PM · Fixed leave time", Dance → 4:50 PM); prep lists via the Prep list editor; monthly dues via the Costs dues sheet (`rpc/change_activity_fee`: Soccer $75, Dance $110); expenses via Add expense (New cleats $48, Leotard $36); Check-Ins Tue Dec 1 (Soccer) and Thu Dec 3 (Soccer, **on camera**); pickup → Jordan (**on camera**); prep packed (**on camera**). |
| Seeded synthetic history (owner-approved) | 8 past sessions Nov 17/19/24/26 per activity: `events` occurrences + linked `checkins`, **cloned byte-for-shape from the rows the real Check-In sheet wrote** (source `quick`, attended). Soccer enjoyment 4–5 / energy 4–5; Dance 3–4 / 2–3. Needed because the app only opens sessions inside its 8-day window. |
| Reads shown | Computed by the real engine, unedited: "Nora's last 3 rated Soccer Practice sessions were positive." → after the on-camera Check-In: "Nora's been on a run with Soccer Practice — 6 of the last 7 felt good."; "Dance Class was rated in the middle for Ellie across the last 3 rated sessions — neither high nor low." No Example card. |
| Household clock | Stored timezone set to `America/Noronha` (UTC−2) for the afternoon takes (Home "This afternoon · Now 2:44 PM", leave by 4:30 PM ahead) and `Europe/Athens` for the evening Check-In/Insights takes (today's session ended). Timezone is not visible on any captured screen. |

## Takes (`capture/takes/`, H.264 CRF 16; lossless MKV kept in scratch, not committed)
| Take | Dur | Beats (`capture/takes/beats.json`) |
|---|---|---|
| `d05_ui_home_9x16.mp4` | 13.5 s | home 0.60 · scroll to Next 7 days 5.78 · week 6.90 · top 12.02 |
| `d05_ui_gameplan_9x16.mp4` | 33.0 s | before 0.60 · Assign pickup 4.71 · Jordan 6.70 · save 8.05 · "Pickup assigned" 14.36 · prep 18.57 · packed ×3 20.91/21.90/22.88 · Assignments 26.16 · Game Plan 29.49 |
| `d05_ui_checkin_9x16.mp4` | 13.0 s | activity 0.60 · sheet 3.28 · Attended 5.24 · Loved it 6.38 · High 7.32 · Save 8.90 → "Check-In saved" |
| `d05_ui_insights_9x16.mp4` | 23.5 s | read 0.60 · More things we're noticing 6.81 · Costs & Time 13.98 · By activity 19.70 |

Stills: `capture/mobile/` (19 × 1080×1920), `capture/desktop/` (8 × 2880×1800). Film selects: `film_selects/` (see `FOOTAGE_MAP.md`).

## Security, side effects, cleanup
- **Exposure scan** on every session: **0** service-role/secret hits, **0** production-ref hits.
- **Writes:** only fixture data + app housekeeping (app sessions, analytics, household timezone, legal acceptance via the real consent gate). No notification sends (all channels off; no devices registered).
- **Teardown (required by owner):** every public base-table row referencing the fixture deleted (77 rows, FK-ordered passes, cascades from `families`); both auth users deleted via the GoTrue admin API (200); legal-acceptance rows (append-only, `RESTRICT`) cleared through that account-deletion path. **Verified: 0 rows reference D05 in any public base table; 0 auth users.** D04 fixture untouched.
- Runtime deleted; no credentials in the repo.

## ⚠️ Product bug found (4.0.1) — for the product team, not filmed
Saving a Check-In from **Home → "Check-Ins to log"** for a session that hasn't been materialized yet fails: the client posts `event_id: "recurring-<activity_id>-<date>"` to `/rest/v1/checkins` → **400 `22P02 invalid input syntax for type uuid`**, and the sheet shows **Retry**. The Insights and activity-detail paths work (they materialize the occurrence first). Reproduced twice (Dance Class, Thu Dec 3, household tz Europe/Athens); `client_errors` scope `dashboard.addCheckin`. The tz switch may be what left the occurrence unmaterialized, but any unmaterialized past session should hit the same path. The film uses the working activity-detail path.

---

## Recapture 2 — tall phone viewport (2026-12-03, owner-authorized "recapture the actual app at the correct viewport dimensions")
**Why:** the P2 takes were recorded at 432×768 (9:16). The phones in the hand plates have ~9:19.5 screens, so the 9:16 capture left a blank band at the top of the phone. Recapture 2 records the same four takes at **432×936 CSS @ DPR 2.5 → 1080×2340** (≈ iPhone Pro Max 430×932 proportions). Full interface on every frame: app header at top, tab bar at bottom, nothing stretched or cropped.

| | |
|---|---|
| Source | Same commit: `actiqo/actiqo@8b4a7a4f05430bad1e729268217f8bf23d4b9e26` (4.0.1), `git archive` → mode-700 scratch runtime, `npm ci --ignore-scripts`, `next build` + `next start -H 127.0.0.1` (loopback only). Not App Store marketing images: every frame is the real app UI. No OS status bar is drawn. |
| Env / DB | Same QA-only env and `qasql.sh` guard as P2 (QA ref only; no production values). |
| Recorder | `d05lib.mjs` viewport `'mobile-tall'`; `d05-record.mjs` with `D05_VP=mobile-tall` (Xvfb 1280×2400, x11grab 1080×2340 30 fps lossless → H.264 CRF 16). The insights take adds a hold on the Costs & Time card (`costsTime`). |
| Fixture | Same shape as P2 (new synthetic auth users and passwords). Through the real UI: Dec 1 Soccer Check-In (Loved it / High), leave times 4:30 / 4:50 PM (fixed), prep lists, dues $75 / $110 (`change_activity_fee`), expenses New cleats $48 / Leotard $36. Seeded Nov 17–26 history cloned from the real Dec 1 rows (as P2). |
| Household clock | Afternoon takes: `America/Los_Angeles` (≈ 2:37 PM Thu Dec 3; same afternoon state as P2's Noronha). Evening takes: `America/Noronha` (≈ 8:40 PM Thu Dec 3, after the session; same state as P2's Athens). Not visible on screen beyond "Now 2:37 PM". |
| Reads shown | Real engine output, unedited: "Nora's been on a run with Soccer Practice — 6 of the last 7 felt good." Costs $269 (Dues $185 · Expenses $84), Time ≈ 31.5 h · 28 sessions. |

### Takes (`capture/takes_tall/`, 1080×2340, 30 fps, H.264 CRF 16; beats in `beats.json`)
| Take | Dur | Beats (s) |
|---|---|---|
| `d05_ui_home_tall.mp4` | 13.53 | home 0.60 · scrollWeek 5.79 · week 6.90 · top 12.03 |
| `d05_ui_gameplan_tall.mp4` | 34.53 | gpBefore 0.60 · assignTap 4.72 · picker 4.78 · jordan 6.73 · saveTap 8.10 · gpAfter 15.42 · prep 19.77 · packed 22.12 / 23.10 / 24.08 · assignments 27.36 · gpFinal 30.69 |
| `d05_ui_checkin_tall.mp4` | 13.53 | activity 0.60 · sheet 3.37 · attended 5.34 · lovedIt 6.48 · high 7.42 · saveTap 9.02 → "Check-In saved" |
| `d05_ui_insights_tall.mp4` | 28.03 | read 0.60 · more 6.86 · costs 14.05 · costsTime 19.28 · byActivity 24.01 |

Stills: `capture/mobile_tall/` (19 × 1080×2340). P2 files (`capture/takes`, `capture/mobile`) are unchanged.

**Deviations from P2:**
- The Assignments-tab tap didn't switch tabs in the tall run, so `d05_m_assignments.png` is the same frame as `d05_m_prep_done.png`, and the 27.36 s beat shows Prep list. This is spare footage only (`sel06_assignments_return`), not in the cut.
- The app assigned child colours the other way round from P2 (Nora = purple, Ellie = teal). It is consistent across all four tall takes and is real app output.
- The evening Home still was not re-taken; it was a spare.

**Security / teardown:**
- Exposure scan: every session (check-in log, setup, dues, expenses, 4 takes) had **0** service-role/secret hits and **0** production-ref hits. Only `www.clarity.ms` was blocked.
- Fixture deleted: 32 rows (FK-ordered passes). The `legal_acceptances` / `legal_receipt_redemptions` rows (RESTRICT) were cleared through the GoTrue account-deletion path. Both auth users deleted (200).
- **Verified: 0 auth users, 0 public users, 0 rows referencing D05 in any public base table.** D04 fixture unchanged (activities / families / children / user = 1/1/1/1 before and after).
- Server stopped. Runtime deleted (app copy, `.env.local`, creds, logs).
