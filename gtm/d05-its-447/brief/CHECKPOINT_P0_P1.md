# D05 · It's 4:47 · P0 + P1 checkpoint (2026-12-03)

**Status:** APPROVED by owner 2026-12-03 with adjustments (see §9). Originally: **$0.00 spent.** Nothing generated, captured or published. Every paid call is dry-run only until you approve §7.
**Reads:** `brief/LAUNCH_PACKAGE.md` (branch `production/d05-launch-package`, 836b8e9) is the governing brief; this file reconciles it with product truth and the existing pipeline. Storyboard: `references/storyboard/storyboard_v01.png`. Thumbnail layout: `references/storyboard/thumbnail_layout_v01.png`. Capture plan: `ui/CAPTURE_PLAN.md`.

## 0. Reconciliation (local work vs. the brief)
| Item | State |
|---|---|
| `LAUNCH_PACKAGE.md` | Only on remote branch `production/d05-launch-package`. The local tracking branch is checked out, and the file is unchanged. |
| Earlier local D05 scaffold (this session) | `brief/budget.json` (PROPOSED). It carried over onto the branch with no conflict. Nothing else existed. |
| `gtm/scripts/generate.mjs` | One additive guard: optional `max_total_usd` per production (counts submitted keyframe/video/lip-sync calls plus completed TTS). Budgets without the field behave exactly as before; I verified this with a D04 dry run. |
| Local `main` | 1 unpushed commit (CYBER SCOTT, 8ad591d). **Not touched.** `personal/` shows as untracked on this branch only because of that. |
| Locked productions D01–D04 | **Untouched.** Approved D01 Alex/Jordan stills are *restored* byte-for-byte from history (2841cc0) into `references/casting/` with provenance. D01/D02 were deleted from `main` (bcc6719, 61b3d33); they were not restored. |
| Untracked `gtm/d03-leave-time/` | Pre-existing user stub. Not touched. |

## 1. Product truth (shipping 4.0.1 = actiqo `origin/main` 8b4a7a4f0, 2026-11-26)
Source: read-only audit of the production repo, spot-checked by hand, plus the public site and stores (fetched 2026-12-03).

| Claim in script / brief | Verdict | Evidence | What we do |
|---|---|---|---|
| "Today" screen | **Partial.** The screen is **Home** (`/dashboard`, nav label "Home"). Lanes "This morning / afternoon / evening", "Next · starts at", "Next 7 days". A "Today" list exists only in dev preview. | `navigation-contract.ts:51`, `HomeLanes.tsx:87`, `HomeWeek.tsx:103` | Show the real Home. Never label it "Today" on screen. |
| Game Plan: leave time | **Supported (Manual / Estimate).** Manual: "Leave by 4:30 PM · Fixed leave time". Estimate: saved drive time + 10 min buffer ("Leave by about…", "Based on N min travel time"). **Automatic = live HERE traffic, Family plan.** | `leave-time/views.tsx:245,407`, `leave-by.ts:48-65` | Use **Manual** (as D03/D04). Never show Automatic, traffic copy or "Open in Maps". Narration never says "calculates". |
| Who's driving / pickup assignments | **Supported.** Roles Lead / Drop-off / Pickup / Backup. **Only household members are assignable**; caregivers get updates only. | `AssignmentsEditor.tsx:77-86` | Jordan is a real second household member in the fixture. "Who's driving" is a fair paraphrase of Drop-off/Pickup. |
| What needs to come along | **Supported.** "What to bring", "N of M packed" / "All packed". "Snack Rotation" is a real Game Plan tool. | `v3views.tsx:269-271` | Prep list on camera. Snack Rotation is the payoff for the snacks joke if it reads cleanly in capture. |
| Check-ins | **Supported.** Parent-logged after the session: "How did Soccer go for {child}?", Attended/Missed, Enjoyment (Rough…Loved it), Energy (Wiped…Wired), "Save Check-In". SMS check-ins are env-gated (`BETA_SMS_ENABLED`, off by default). | `PostEventCheckin.tsx`, `rating-labels.ts:10-15`, `beta-gate.ts:16` | Show the in-app sheet only. No SMS. |
| Activity insights | **Supported, deterministic.** `/insights` reads from Check-In enjoyment and energy. A real read needs **≥3 rated Check-Ins across ≥2 weeks per activity**. With no real read, a labelled "Example" card shows ("Made-up family…"). No LLM in this path. | `claim-evidence.ts:29-34`, `example-fixture.ts:59` | Seed synthetic history so a **real computed read** shows, never the Example card. |
| Costs | **Supported** as its own screen **"Costs & Time"**: Add expense, activity fees, Budgets, Spending breakdown, Export CSV. | `costs/page.tsx:22`, `costs-time.tsx:61` | Show real Spend + Time from fixture fees and expenses entered through the real UI. |
| "What's really **worth** your family's time…" | **Not supported as worded.** No in-app "worth it" verdict: `WorthItCard` exists but has **zero imports**, and the product's AI prompts ban the phrase. (Only a separate linked weekly survey asks "Did the activities feel worth it this week?".) | `WorthItCard.tsx` unused | **Revise the line** (§2). Gallery #5 uses Check-In + Insights + Costs & Time, not "Worth-It screens". |
| Pricing: "Get started free" | **Supported now, with a validity note.** `LAUNCH_ACCESS_PHASE = 'open_launch'` (all features, no paywall). The site CTA is "Start free". The App Store shows "Free". The site's pricing page says "complimentary", "No payment required during Early Access", "not a promise of free forever". Billing code is dormant. | `launch-access.ts:54`, `presentation.ts:15` | End card "Get started free." Never "free forever". FINAL.md carries the pricing-validity note (as D03/D04). |
| iOS | **Live.** App Store "ACTIQO: Kids Activity Planner", **Version 4.0.1**, Free. | apps.apple.com/us/app/actiqo/id6761344455 | OK |
| Android | **⚠️ Needs your confirmation.** The site says "available on iPhone, Android and the web" and links a Play listing (the title loads). The repo's own docs still describe Play **closed testing**, and the listing's availability couldn't be confirmed by fetch. | `docs/dev/ANDROID_BUILD.md:4,205` | **Owner to confirm** that Android is publicly installable before final. |
| Web | **Live.** actiqo.app → `/signup`. | site | OK |
| "4.0" | The site says "ACTIQO 4.0 is live". **No in-app version branding** (no What's New screen). | — | Keep "4.0" **out of the film** (evergreen). Use it in YouTube/launch copy only. |
| Calendar | Google read-only import (env-gated; prod state not visible), iPhone calendars via EventKit, no write-back. | `calendar-review/copy.ts` | No calendar claim in the film. Gallery #1 headline needs a change unless you confirm and we capture calendar import (§6). |
| In-app chat/calls | **None.** | — | The opening phone call is an ordinary call; the phone screen is never visible. |

## 2. Script v01: lock candidate (16:9 hero, 35.0 s)
Your script, with **three truth edits** (marked ✎). Timing is provisional until the voices are recorded.

| t (s) | Picture | Audio |
|---|---|---|
| 0.0–2.2 | **S1** kitchen MCU, 4:47 PM super (Inter, lower-left). Alex stops typing and turns to the phone on the counter. | ALEX: "Wait. You're picking her up, right?" |
| 2.2–4.0 | S1 same take, hold on her face: a small frozen beat, a glance toward the clock. | JORDAN (speaker, phone-EQ): "I thought you were." |
| 4.0–5.4 | **S2** hands: keys off the hook, soccer duffel grabbed | ALEX (VO): "Practice starts at five." |
| 5.4–6.6 | **S3a** hands: slippers tucked, dance bag zipped | "Dance at five-fifteen." |
| 6.6–8.2 | **S3b** hands: lid on the orange wedges, container lifted out | "And apparently, we're bringing snacks." |
| 8.2–11.0 | Room tone drops → brand canvas → **real Home** ("This afternoon": Soccer 5:00 · Dance 5:15) | NARR: "This is why we built ACTIQO." |
| 11.0–20.0 | **Real Game Plan · Soccer:** Leave by 4:30 PM · Fixed leave time → Assign pickup → **Pickup · Jordan** → What to bring (… Orange slices) → N of M packed | NARR: "Everyone knows when to leave, who's driving, and what needs to come along." |
| 20.0–27.0 | **Real Check-In** ("How did Soccer go for Nora?" → Loved it → Save Check-In) → **real Insights read** → **Costs & Time** | ✎ NARR (APPROVED 2026-12-03): "And over time, see where your family's time, money and energy go, so you can decide what's worth it." |
| 27.0–32.0 | **S4** same Alex at the soccer sideline, early-evening light, phone away | NARR: "Less coordinating. More being there." |
| 32.0–35.0 | End card: official wordmark · **Get started free.** · getactiqo.com · iPhone, Android and the web | soft D01 "Saved" cue |

✎ **Edits and why**
1. **Insights line:** "what's really worth your family's time, money and energy" → "where your family's time, money and energy really go". The app shows spend, time, enjoyment and energy, but deliberately never issues a worth-it verdict. Keeping your wording would put a claim in the narrator's mouth that the product refuses to make. *Alternative if you want it closer:* "…see what your family's time, money and energy are really going into."
2. **"Today"** becomes the real **Home** screen (not spoken, so the narration is unchanged).
3. **End card** availability wording mirrors the site ("iPhone, Android and the web"), pending your Android confirmation.

**Story logic note:** the film's tension is that it's 4:47 and practice is at 5:00. The real UI then shows the world where the plan existed hours earlier ("Leave by 4:30 PM", pickup already on Jordan). No UI time ever claims to react to 4:47.

**Cutdowns (vertical 9:16, same assets):**
- **15 s conversion:** S1 hook (0–4.0) → S3b snacks (4.0–5.2) → real Game Plan assign-pickup and prep under "Everyone knows when to leave, who's driving, and what needs to come along." (5.2–12.0) → end card (12.0–15.0).
- **6 s hook:** S1 line + Jordan's reply + 4:47 super (0–4.2) → wordmark + "Get started free." + URL (4.2–6.0).

## 3. Visual direction and continuity bible
**Concept:** a quiet, real kitchen at 4:47 PM. The comedy is in stillness, not mugging: one frozen beat after "I thought you were." Then motivated, rhythmic hand inserts (no faces, which avoids drift and keeps the eye on the logistics). The product arrives as **relief**: the room tone falls away, the brand canvas breathes, and one real window carries the story. The close mirrors the open: same woman, same sweater, now still because she *can* be.

| Element | Locked spec (all keyframes reference the approved D01 Alex still) |
|---|---|
| Parent | **Alex** (D01, approved/locked): late 30s, light-brown hair loosely tied back, minimal makeup. |
| Wardrobe | Oatmeal knit crew-neck sweater, white tee, jeans. Sideline: + olive utility jacket, open (same day). |
| House | The D01 home: honey-oak cabinets and trim, warm beige walls, window on the left. |
| Light | Kitchen: late-afternoon daylight, about 4500K, from the left. Sideline: early-evening low golden backlight, season-neutral. |
| Props | Laptop **turned away**; phone **flat, screen dark**; navy soccer duffel, cleats and shin guards; lilac dance bag, pink slippers; clear container of orange wedges; plain key ring. **No logos or readable text anywhere.** |
| Kids | Nora (9, soccer) and Ellie (7, dance). Synthetic; on screen only as soft background players at the sideline. |
| Partner | Jordan (D01, approved): off-screen voice on speaker. He appears by name in the real UI ("Pickup · Jordan"). |
| Lens/camera | 35mm MCU kitchen, 50mm hand inserts, 85mm sideline. Near-locked-off, slow push or drift only. |
| Product presentation | Real capture in one clean window on `--acti-app-canvas` #FCFAF7, panned/scaled as a whole (D04 method), ≤1.06× punch-ins (D02 lesson). 16:9 also uses **desktop web** captures if the 4.0.1 desktop layout reads well (proves "web"). No device mockups, no element-by-element re-animation. |
| Type and marks | Inter (UI and supers), Fraunces (editorial, sparing), official raster wordmark, flat teal Q. Tokens from `brand/actiqo-motion-tokens.css`. |
| Motion | Production primitives: `--acti-ease-breath` (600 ms reveal), `--acti-ease-enter` (320 ms, 8 px rise), `--acti-ease-standard` (300 ms). |
| Subtitles | Burned in for captioned masters, inside platform safe areas (the HyperFrames safe-zone check, as D01–D04). Clean masters have no subtitles but keep UI and end card. A separate SRT is timed to the locked audio. |
| Sound | Original only. Room tone, keys jingle, zip, lid click, the D01 synthesized bed (enters with the narration, ducked about 18 dB under voice), the D01 "Saved" cue on the end card. Music-free master = everything but the bed. Target about −14 LUFS, ≤ −1 dBTP (−2.0 dBFS limiter, per the D04 AAC lesson). |

**Hook quality:** the first frame is already mid-problem (a face, a question). Under muted autoplay, burned subtitles plus the 4:47 super carry the premise inside 2 seconds. The frozen beat is the thumb-stop.

## 4. Reuse audit (minimise spend)
| Asset | Reuse? | How |
|---|---|---|
| D01 Alex still (approved) | **Yes:** identity reference for every D05 keyframe | `references/casting/…REUSED.png` (restored, provenance noted). The character is locked, so there's no casting spend. |
| D01 Jordan still / voice role | **Yes, as a character.** Off-screen, named in the UI. | No generation needed. |
| D01 Alex/Jordan Veo clips | **No** | 9:16-only, with different dialogue baked into the performances; would need a 1.78× upscale for 16:9. |
| D02 opener (bottles), D03 opener (cleats) | **No** | Different kitchen and white-trim entryway; would break the house continuity the brief requires. |
| D01–D04 UI captures | **No** | They're the 3.x build (dca1b87/c81c64e), and the brief requires current 4.0.1. Recapture. |
| D01 synthesized bed + Saved/tap SFX | **Yes** | Original, free, already the series sound. |
| Sarah narrator voice (ElevenLabs, "Act-eh-co" IPA) | **Yes** (default narrator) | New lines only, about $0.03. |
| HyperFrames 0.9.72 edit pattern, caption and safe-zone system, end-card system, `mix_final.mjs` two-stage mixer, `qa-capture` recorder and exposure scan | **Yes** | $0 |
| Thumbnail, six gallery images, 15 s and 6 s cuts | **Built from approved D05 frames + real captures** | $0 extra generation |

## 5. Budget proposal (fal list prices; every call shows a live dry-run first)
| Line | Calls | Est. |
|---|---|---|
| Keyframes (nano-banana-pro/edit, Alex ref): S1 16:9, S1v 9:16, S2, S3 (shared by S3a+S3b), S4 16:9, S4v 9:16 | 6 × $0.15 | $0.90 |
| Veo 3.1 Fast, **silent**, 1080p: S1 6 s, S1v 6 s, S2 4 s, S3a 4 s, S3b 4 s, S4 6 s, S4v 6 s (36 s × $0.10) | 7 | $3.60 |
| Lip-sync (sync-lipsync v2 pro, about 4 s each): S1, S1v | 2 | ≈$0.67 |
| TTS (ElevenLabs via fal): 3-voice audition for Alex, Alex 2 lines, Jordan 1, Sarah 4 | — | ≈$0.10 |
| **Planned** | | **≈$5.27** |
| Contingency (about one keyframe retry + one 6 s video retry) | | ≈$1.23 |
| **Proposed hard cap** (`max_total_usd`, enforced by the generator) | | **$6.50** |

Caps per shot: max 2 paid videos, max 3 keyframes. No Standard Veo, no 4K. **Lean option:** crop vertical from 16:9 instead of S1v/S4v (saves about $1.83 → ≈$3.44), but faces would be 1.78× upscaled. I don't recommend it for a flagship.
**Dialogue method (recommended):** silent Veo + one consistent TTS voice for Alex + lip-sync on S1 only. Line 2 plays as voice-over over the hand inserts, so it never needs lips. That gives the identical audio track across 16:9, 9:16, the 15 s and 6 s cuts, and the SRT. *Alternative:* Veo native audio on S1 (D01 method, +$0.30), but her voice would then differ between S1 and the VO lines.

## 6. Distribution package: plan and truth notes
| Deliverable | Plan |
|---|---|
| 1920×1080 hero, independently composed 1080×1920 | ✔ planned (separate S1v/S4v; inserts centre-cropped, regenerated only if QA finds them soft) |
| Full-sound / music-free × captioned / clean | ✔ 4 variants per aspect + variant manifest |
| 15 s + 6 s vertical | ✔ §2 |
| SRT | ✔ from locked audio (ASR-aligned, then hand-checked) |
| 1280×720 thumbnail, "WHO HAS PICKUP?" | ✔ layout v01 (stand-in photo). Final: S1 16:9 frame + real "Pickup · needs someone" crop. |
| 6 gallery images (1270×760 target; verify upload specs at P7) | ✔ real captures + headlines. **Headline flags:** #1 "Your calendar knows when…" implies calendar sync (Google import is env-gated; prod state unknown). Proposed: **"The schedule is the easy part. ACTIQO handles everything around it."** #5 has no Worth-It screen; use Check-In + Insights + Costs & Time under "Busy doesn't always mean better." |
| YouTube metadata | Draft OK with two edits: description "understand what activities are worth…" → "see where your family's time, money and energy really go"; title can match the store name "ACTIQO: Kids Activity Planner". |

## 7. Decisions I need from you
1. **Script:** approve v01 with the revised insights line (or pick the alternative).
2. **Parent = Alex (D01)** reused as the D05 protagonist, Jordan as the off-screen partner.
3. **Budget:** approve the $6.50 cap, then the **first paid step only**: S1 16:9 keyframe ($0.15). I stop after it for your review, as on D01–D04.
4. **Voices:** Sarah narrates (recommended), or Alec records the narration himself ("This is why we built ACTIQO" from the real founder is stronger, if he can record in a quiet room; $0). Plus approval for a 3-voice TTS audition for Alex (≈$0.03).
5. **Android:** confirm it's publicly installable on Google Play, so "iPhone, Android and the web" can stay.
6. **P2 capture approvals** (see `ui/CAPTURE_PLAN.md`): (a) a temporary isolated Vercel Preview of 8b4a7a4f0 with QA-only env, deleted after; (b) a new D05 QA fixture household (2 synthetic adults, 2 synthetic kids); (c) seeded **synthetic Check-In history** so the Insights read is real-computed, disclosed in FINAL.md as illustrative QA data.
7. **Gallery #1 headline:** keep it (and we must verify and capture calendar import) or use the proposed alternative.

## 8. Risks
- **Hands** (keys, zips, lid): inserts are hands-only by design. D03 showed Veo adds a body when a hand reaches low, so prompts keep hands mid-frame. Acceptance criteria are in each prompt file.
- **Identity drift** between kitchen and sideline: both are anchored to the same reference, and S4 is approved against S1 before motion.
- **Vertical inserts** are centre crops of 1080p (1.78× upscale). Acceptable for fast 1 s cuts; a 9:16 regen is the contingency.
- **4.0.1 web runtime** may need extra env for new startup checks (the native QA provenance guard is native-only, but re-check). Discovered in P2 setup, never with production values.
- **Lip-sync:** one pass per aspect; mild mouth smoothing accepted on D04.
- **`gtm/scripts/lipsync.mjs`** hard-codes shot `s2` in its ledger entry (a D04 artifact). It needs a shot argument before D05 uses it (code-only, no spend).

## 9. Owner decisions (2026-12-03)
1. **Script approved.** Insights narration is now **"And over time, see where your family's time, money and energy go, so you can decide what's worth it."** The *parent* decides; ACTIQO supplies the information. The film must never show or imply an in-app worth-it verdict.
2. **Alex** is the parent and **Jordan** the partner. Continuity, natural acting and believable dialogue are the priority; the opening must land instantly with busy parents.
3. **$6.50 cap approved** (`brief/budget.json` now APPROVED). **Authorised now:** S1 16:9 kitchen keyframe ($0.15) and Alex voice auditions (≈$0.03). **Stop for review before any other paid call.**
4. **Sarah narrates for now**: conversational, warm, natural, not corporate. Founder narration gets re-evaluated after the rough cut.
5. **Android:** verify public availability before the final end card. If it can't be confirmed, the card says **"iPhone and the web"**.
6. **P2 approved:** temporary private QA deployment, synthetic household, synthetic Check-In history. All notifications disabled; no production or customer data. **Delete the deployment AND clean up the fixtures after capture** (this supersedes the "keep fixture" default in the capture plan).
7. **Gallery #1 keeps** "Your calendar knows when. ACTIQO handles everything around it." (differentiation from calendars, not an integration claim). The image must not show calendar-import UI unless that UI is verified.
8. **No version number** in the commercial.
9. Commit planning files to `production/d05-launch-package`, excluding unrelated untracked files.
10. Priorities: the flagship commercial **and** six landscape gallery images (Product Hunt, Uneed, BetaList, AlternativeTo). Objective: customer acquisition.

## 10. Execution log (2026-12-03)
- **Android: VERIFIED public.** Google Play US listing (`com.actiqo.app`, fetched 2026-12-03 16:1x UTC) shows "ACTIQO: Kids Activity Planner", an **Install** button, version **4.0.1**, "Updated on Nov 27, 2026" and no early-access/beta/testing label. End card: **"iPhone, Android and the web."** Re-check before publishing.
- **S1 16:9 keyframe: BLOCKED, no charge.** fal returned `403 User is locked. Reason: Exhausted balance` at submit. The ledger records it as `rejected` at $0 (it doesn't count against caps). Production spend is still **$0.00**.
- **Voice auditions: not attempted.** They also route through fal. Per the standing rule, there are no further fal requests and no billing/key troubleshooting until the owner says the balance is funded. Both approved steps resume unchanged afterwards (prompt `s1_kitchen_hook.json`, sha 8379153f95e5).
