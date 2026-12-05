# RaiKiba | Shared project status

Last reconciled: 2026-12-05 (Australia/Melbourne). This is the cross-session coordination record for ChatGPT, Codex and other development agents. Read it at the start of each task, check the current branch HEAD and working tree, and update it at the end of each meaningful milestone. Never overwrite uncommitted work or assume a chat-only decision was approved. Record new owner-approved decisions here in privacy-safe terms.

## Scope and authority
- Repository: nightangle-hub/Level-up. Work only on `wedding-quest-preview`.
- Requirements: [WEDDING-QUEST-HANDOVER.md](WEDDING-QUEST-HANDOVER.md). Implementation rationale and technical gates: [WEDDING-QUEST-REVIEW.md](WEDDING-QUEST-REVIEW.md).
- Preserve existing artwork, navigation, reward semantics, saved progress and private content. Reuse canonical records, avoid duplicate logging and rewards, improve overlapping functionality only when it demonstrably reduces friction. No unrelated rebuild or integrations.
- No merge, production deployment or live data changes without explicit owner approval. Public repository: no personal medical details, private images, credentials, or private records in this file, commits or test fixtures.

## Current status
| Stage | Status | Evidence / next action |
| --- | --- | --- |
| Audit | Documented | Review document describes Today, training, Looks, meals, shopping, XP, persistence and PWA. Runtime coverage not independently confirmed. |
| Mock-ups | Unverified | Owner has referenced a separate Codex mock-up comparison session. Its transcript and visual decisions are not available to ChatGPT. Reconcile with actual preview before changing design; do not assume approval. |
| Implementation | Committed preview | Feature commit `64d5f6aec24239475ede9ebb5a4cda0d80569d12` (Integrate Wedding Ready into Today). Seven seasonal actions, four chapters, six ongoing habits after expiry, existing movement and care evidence, home guide, optional local encrypted notes, backup validator correction and service worker changes. |
| Tests | Written; results unverified here | `tests/smoke.js`, `tests/wedding-quest.js`. Obtain actual command output and tested commit from Codex; do not rerun solely for duplication if trustworthy evidence applies to unchanged code. |
| Owner review | Pending / not evidenced | Obtain actual mobile preview and reconcile with approved mock-ups. |
| Release | Not authorized | Main last observed at `c2c23759839e849a2657d26c45ada9dc587eccb0`; feature not merged. |

## Decisions to preserve or reconcile
- Seasonal dates: 6 Dec 2026 through 1 Jan 2027 inclusive, device-local dates. Preserve earned progress and archive event-only tasks afterward.
- Current implementation uses four of seven actions to qualify a day and chapter targets 4/4/4/3. This is a proposed implementation decision, not separately confirmed owner approval. Compare against the intended motivating challenge.
- Existing XP is unchanged; seasonal achievement does not award additional XP. Check whether this meets the original motivation objective without introducing double rewards.
- Home movement guide and meal confirmation are implemented; broader personalized meal recommendation improvements and integration quality are not established by the commit alone. Evaluate only material gaps against the handover.
- Optional private notes require a passphrase, are local to device/origin, and excluded from sync and export. Review friction and loss risk; do not weaken privacy to simplify.

## Next actions (in order)
1. Recover Codex's latest task outcomes and design decisions if available, and reconcile any local unpushed work before editing. Use this file rather than asking the owner to repeat the project brief.
2. Compare actual preview against the agreed visual direction (existing artwork, light/dark styling, clear hierarchy and minimal Today clutter); record screenshots or links containing synthetic data only. Identify real duplication and usability gaps, including existing care chips versus seasonal actions. Do not redesign unrelated screens.
3. Record actual test results and remaining blockers. Live Supabase row/bucket isolation, signed-in private media and real iOS PWA behavior are not verified by simulated Chromium tests. Verify safely using nonproduction accounts; do not use production personal data for testing. Existing source may contain historical personal context; review privacy separately without copying sensitive text into the status log.
4. Present a concise owner review with actual screenshots, exact changes, material risks, and rollback plan. Do not release until approved.

## Handoff protocol
For every meaningful milestone append a dated entry with agent, commit/branch, completed changes, evidence (test command and outcome or preview link), new decisions (approved vs proposed), blockers, and next action. Keep this summary current; avoid duplicate work, conflicting parallel edits and unnecessary status messages. If a Codex session has uncommitted changes, it must preserve them and coordinate before another agent edits the same files. ChatGPT cannot read Codex transcripts directly; only committed artifacts and separately supplied evidence can be reconciled. Do not treat missing evidence as failure or completion.

## Log
- 2026-12-05 | ChatGPT | Created shared status from committed feature and review document; no app code changed, no release approved. Codex conversation contents and test output remain unverified.

## Owner clarification and execution priority (2026-12-05)
RaiKiba is not a checklist. The owner explicitly requires Wedding Ready to be integrated into actual functionality, with less discussion and more execution. Supersede the checklist-first interpretation and the previous review-first sequence where it delays functional improvements. Retain existing seasonal dates, progress, artwork, privacy and XP safeguards. Do not add duplicate tracking or make the Today card the primary mechanism for completing habits.
- Training: make accessible, goal-aligned home sessions actionable inside the existing training flow, with illustrated guidance, appropriate alternatives and canonical activity logging; recovery remains valid.
- Meals: improve existing recipe selection and meal planning to surface practical balanced options, using existing preferences and ingredients; do not substitute a generic balanced-meal checkbox for actual guidance or classify foods categorically as unhealthy.
- Shopping: connect recommended meals to existing pantry and shopping functionality, retaining quantities, prices and manual edits.
- Appearance: improve existing skincare and makeup guidance and scheduling where relevant, reuse existing routines, artwork and records; do not create a parallel routine tracker.
- Today: surface a concise, visually integrated recommendation/next action and progress derived from existing records wherever possible. Retain manual confirmation only where there is a genuine evidence gap, not as a substitute for functionality. Seasonal objectives should be temporary; beneficial underlying improvements persist.
- Execute on the preview branch after checking for concurrent/uncommitted work. Resolve straightforward decisions autonomously; reuse existing tests and add targeted checks for changed flows, no duplication, privacy and expiry. Produce an actual mobile preview and concise owner review; recover prior mockups if accessible, but missing mockups should not block functional integration. No merge or deployment without explicit owner approval. Live backend and iOS release gates remain.
- Next action for Codex: implement the above functional integration rather than repeat the initial audit. Update this status with concrete changes and evidence. ChatGPT cannot initiate or control the existing Codex session directly.

## Owner acceptance criteria: practical, low-friction experience (2026-12-05)
Owner clarified: simple, practical, efficient; visually appealing and motivating through existing rewards; no unnecessary tasks or checklist-first experience. Apply earlier agreed content, not generic new habits. Concrete example: photograph/import a grocery receipt once, review extracted items only as necessary, reuse existing pantry/receipt functionality where available, and surface visually illustrated meal suggestions based on those ingredients and wedding goals, with quantities and missing ingredients linked to existing shopping flow. Inspect actual receipt capabilities first; if extraction is absent, implement a feasible privacy-safe approach or clearly disclose the limitation rather than pretending it works. Avoid unnecessary external AI costs or uploading private receipts without consent. Prioritize end-to-end workflows over adding controls. Training should similarly offer a ready-to-follow illustrated session suited to available equipment and recovery; appearance should surface relevant existing routines at useful times. Reuse existing rewards for meaningful actions without duplicate XP; preserve artwork and game identity. Today should offer a small number of useful next actions, not a list of obligations. Test acceptance through realistic receipt-to-meal, exercise-to-log, routine-to-progress and seasonal-expiry journeys. No unnecessary confirmations, duplicate entry, or new tabs. Owner review should demonstrate these actual workflows, not merely list features. Keep all release safeguards. No implementation or deployment claimed by this documentation update.
