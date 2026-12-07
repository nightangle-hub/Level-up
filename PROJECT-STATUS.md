# RaiKiba | Shared project status

## Creative redirection — Living story, 8 December 2026

Implemented the hybrid of the original RaiKiba and a more visible game world on Training Camp staging, continuing from `51ba9cb`. [Creative comparison, design system and self-audit](reports/RaiKiba%20creative%20direction.md) records the decision and its limits. Production remains at `7a07354603224564e6bf16b0ff7b41d0451f370b` and is unchanged.

- **Recovered and compared.** Ran mature pre-Camp `c2c2375` and prior staging `51ba9cb` on isolated synthetic origins. Exercised the original four-exercise workout, ring timer, set XP, finish feedback, food/recipe artwork, private Looks guide, care/offline controls and Moss rewards. Rendered three distinct composition studies: Original evolution, Hunter world and Living story. The studies are labelled prototypes; complete native journeys are demonstrated by the implemented hybrid.
- **Integrated hierarchy.** Today now has a painted focal area, original Level/XP language, one primary activity and quiet support. Weekly progress/care and seasonal guidance have their own optional screens. Food, Looks and gym/home workouts retain their original native flows and art. The existing scene selection is respected; a clearly labelled preview at the original XP threshold is shown before the first place unlock. None removes scene art. Journey shows an unboxed chapter path; a reward has a separate celebration with replay, title, benefit and optional atmosphere. Original XP scenes and wardrobe remain separate and unchanged.
- **Progression and preservation.** Native records still drive all Camp eligibility, original XP and Wedding Ready awards. Dawn opens Control & balance. Lantern/Starlight atmospheres can be selected as local presentation preferences; ongoing six-day practice arcs have rotating themes, seals, titles and links to actual baseline comparisons. No new exercise prescription, save schema or XP source. All assets, photos and prize files remain byte-for-byte unchanged. The owner-confirmed actual Looks pictures remain private; sample captures and mock loader checks are clearly separate.
- **Audit findings fixed.** Separated celebration from path after inspecting renders. Fixed seasonal time refresh on its dedicated screen, guided routine return context, seasonal rollover from detail views, care-card styling and scene-None mascot duplication. Preserved full seasonal/privacy/backup/sync/offline assertions while updating their navigation to the actual new routes. A separate normal-motion recording checks automatic reward arrival and replay; reduced-motion checks require animation to be disabled.
- **Spacing and placement.** Owner explicitly reinforced consistent aesthetic spacing. Standardised the new chapter surfaces on a 4/8/12/16/24/32 px rhythm. Fixed desktop auto-margin shrinkage that misaligned support rows and separated Journey's title from its path. Rendered checks compare actual column edges and widths for artwork, XP, action, progress and support, plus Journey heading/path, at all eight size/theme combinations. Native workout/recipe proportions remain intact.
- **Evidence and limits.** Current isolated evidence is in `living-story-review`, original/staging/studies in `creative-review`, canonical fifteen-day journeys in `camp-progression-review`, and original workout/timer/XP in `clean-training-review`. CI confirmation for this revision is pending. This is suitable for owner review in staging, not a production recommendation. Physical iPhone comfort, representative receipt recognition, and long-term motivation remain unverified. Atmospheres are subtle cosmetic treatments; later crests are modest rewards, not an extensive new training curriculum.

Preview: `node tests/journey-preview.cjs` opens an isolated sample origin; `design-directions.html` on that origin opens the studies. The existing personal staging origin remains account-capable and can sync recorded activity; use samples for testing. Rollback: forward-revert presentation files to `51ba9cb` with a fresh service-worker cache, keeping records, receipts and private-media safeguards intact.

## Restored original workout experience, 8 December 2026

Owner said the added session layout was cluttered and uncomfortable and explicitly confirmed the original exercise-picture / rep-stepper / ring-timer / XP screen as the intended reference. Owner clarified the governing rule as **one feature, one screen**. Continued from clean `798139c6b18f787d606ec41ac0a0ee5410f5ae5f` on Training Camp staging.

- **Restored UI.** Home training now uses the existing WX3 visual components and the original `wx3RestShow` ring timer with its +15 s, Skip rest and saved on/off preference. One exercise, its original artwork, editable rep steppers and one Done action occupy the screen. Tips, date/load, recovery and session switching sit under the existing compact disclosures. The narrowest layout keeps Done above navigation. Removed the added warm-up/progress/rest panels and their second timer implementation. The session finishes with happy Moss and recorded XP on a single completion card. Gym workout drafts and the original gym workspace are unchanged.
- **Real XP and Camp behind the screen.** Done continues through the existing native set handler. The familiar recorded tick, +10 XP label and existing glow/toast feedback reflect the native first-three-distinct-free-exercises-per-day rule. Additional sets do not create duplicate exercise XP. The final card reports XP recorded by that session; it is not another award. Camp still derives its days, variety and receipts from canonical sets. No exercise prescription, chapter requirement or XP formula changed. Reload resumes at the next unrecorded movement. Undo/correction continues through native records; earned Camp receipts stay preserved.
- **Preserved.** The owner-preferred Weekly progress and care group and Go offline controls, actual private Looks-picture access, canonical data, assets, privacy fixes and ongoing Camp chapters remain. No live backend or production application change is made. This iteration changes presentation and handoff, not the owner’s personal records.
- **Evidence.** The restored-workout browser suite captures both themes at 320, 390 and 1440 px, requiring Done to fit the initial phone screen, a single current movement, collapsed optional detail, the original timer, real XP, undo/reload, happy completion and native Camp progress. Private Looks sign-in/retry/cleanup remains exercised with synthetic references. The recorded `clean-training-review/restored-workout-demo.webm` shows the original screen, countdown, XP and completion in real time. Integration, continuing-chapter and seasonal/privacy/offline checks are run against the restored UI. [All three final GitHub jobs](https://github.com/nightangle-hub/Level-up/actions/runs/47847355483) passed on application revision `ae2cfc14024f64075a3f04be729a7a6c5cc38e7b`: walkthrough, smoke and regression. [Artifact 16070878300](https://github.com/nightangle-hub/Level-up/actions/runs/47847355483#artifacts) includes `clean-training-review/restored-workout-demo.webm` and both-theme phone/desktop screenshots. The downloaded archive SHA-256 `189d6ce2144755b82161572135ca81e24a279c662b608db1cb9f251421abda61` matches GitHub. Inspected the final runner-generated original workout, ring timer, earned XP and happy completion screens. The local and remote application trees match byte for byte. The existing prescribed-recovery cue and rehab entry are retained under the restored layout and have a targeted browser check. The main restoration commit is `1afa0f1`; `ae2cfc1` preserves that recovery guidance.
- **Rollback.** Forward-revert this UI iteration to app files at `798139c` and issue a fresh worker cache name. Keep native training sets, Camp receipts, Wedding Ready awards, private assets and privacy fixes. The abandoned per-tab timer state is not imported into the original timer or progress.


## Guided session and Looks access, 8 December 2026

Owner approved completing an actual guided session, meaningful workout names, private Looks-picture access, rest timing and visible animation. During implementation the owner explicitly reaffirmed the preferred Weekly progress and care and Go offline cards. Continued from clean staging `53ea3ed1e7aaa27326afbd71126b9c993fdce97c`; production app code, live policies and personal records are not changed by this implementation.

- **Guided training.** Existing native session IDs and exercise prescriptions remain; user-visible names are Strength & core, Back & posture and Control & balance. Purpose and equipment are stated plainly. The guide shows movement position, recorded-movement progress and the existing artwork/instructions. An optional two-minute warm-up and a 45-second rest after each nonfinal recorded set support pause/resume, +15 seconds and skip. Rest survives reload and is resumed via Continue session. Completion of a clock never records exercise. While resting, accidental repeated submissions cannot record the next movement. The next movement opens after continuing. Timers are per-tab session storage, excluded from sync/backups, and do not introduce a new training log or reward source.
- **Preferred cards and animation.** Weekly progress and care starts open, retaining the Level/XP strip, This week summary and all eight existing Kind to self controls in their familiar layout. Go offline retains its reason, optional return date, Start break and Resume actions. The active Camp stays first. Existing Moss, XP and level-up effects remain. New rest-ring breathing motion and earned medal/sun reveals are visible, nonblocking and respect reduced motion. Reveal animation plays once per earned receipt per tab, with no additional award.
- **Private Looks access.** Replaced silent empty-reference states with a direct sign-in route, loading/error messages and explicit retry. Retry invalidates only cached signed picture URLs. The existing generation guard and sign-out cleanup remain; private pictures are not moved to public assets. A separate local personal-staging origin can use the normal account sign-in, while the sample-training origin remains isolated from live services and personal data. The owner independently signed in through personal staging and reported **Pictures appear**. No personal pictures or credentials were copied into screenshots, tests, repository files or logs. The automated authenticated-loader evidence uses visibly labelled synthetic references and verifies no private requests before sign-in, failed load/retry, successful display and cleanup on sign-out.
- **Verification.** Local guided-session checks passed at 320, 390 and 1440 px in light/dark themes, including warm-up, native reps, rest, pause, extension, expiry without activity credit, reload, session completion and reduced motion. The preferred care group and break/resume controls are exercised in the same walkthrough. Native fifteen-day continuation passed at all six combinations with normal acknowledgement of existing level-up celebrations. Domain progression, dinner rules, full smoke, seasonal, privacy, export/restore and offline upgrade from the previous Camp worker passed. All shipped assets and prize files remain unchanged. `guided-training-review` contains step screenshots, synthetic private-picture states and the recorded session/reveal video. [All three final GitHub jobs](https://github.com/nightangle-hub/Level-up/actions/runs/47837896276) passed on application revision `74729afcb1f9114254d26bbf8109671d2197b095`: walkthrough, smoke and regression. [Artifact 16068786158](https://github.com/nightangle-hub/Level-up/actions/runs/47837896276#artifacts) includes the existing progression evidence, 57 guided-session/Looks screenshots and `guided-training-review/training-session-demo.webm`, a short real-time illustrated-movement/rest/reveal recording. Downloaded archive SHA-256 `bb14e57fe99811bbd27a744cf4a0d5df01edab56a18a6257a0c44af0dfc01a3b` matches GitHub. Inspected runner-generated preferred-care, movement and rest screens. The local and remote application trees match byte for byte. The owner-confirmed real-picture check remains separate from the synthetic screenshots.
- **Owner preview.** Run `node tests/start-training-review.cjs` to print separate sample and personal staging URLs. The personal preview states that sign-in connects saved pictures/progress and that activities recorded there can sync. Use the sample origin for workout testing. Nothing is deployed to the production site. Browser automation was unavailable for the owner's actual signed-in window; the real-picture observation is the owner's report, distinct from automated synthetic evidence.
- **Rollback.** Revert this iteration in a forward staging commit to application files at `53ea3ed`, issuing a fresh worker cache name. Leave canonical training records, Camp receipts, Wedding Ready XP, private assets and account records intact. The temporary session timer key can be ignored by the previous app. Previous production privacy fixes remain required.


## Continuing Training Camp iteration, 8 December 2026

Owner authorised consolidating both reviews into a sustainable progression experience, with training variety, meaningful continuity, observable development and rewarding milestones. Implemented on `training-camp-staging` from clean `66f553e175f78a768aade41bcad07b15e0a5960e`. This iteration changes no production branch, account, backend policy or personal record.

- **Continuity and structure.** A small data-driven chapter model shares qualification, receipts, progress and rendering. First light retains the three-day Dawn Mark. Find your balance takes three new complete training days across Home A, Home B and Control and opens Lantern Studio / Wayfinder. Three further days open Starlit Studio / Steady Flame. Continuing six-day practice arcs require two session types and award numbered crests and Pathkeeper titles. There is always another visible milestone. Each chapter counts separate days after the previous award, even when variety delayed that award. There is no timer, punitive reset or extra Camp XP. Future content can supply new chapter definitions without another parallel activity log; this is not a generic multi-domain quest framework.
- **Training and development.** Dawn Mark opens Home C / Control, recombining existing Side kicks, Glute bridge and Dead bug instructions and starter ranges. A/B retain their exercises and gym access remains. Native set records supply every chapter and comparison. Development compares the first set on distinct days for the same exercise, home session and recorded load, displaying actual reps and dates. Equipment, technique, range and unrecorded load remain unknown; no strength, appearance or clinical outcome is inferred. Reps are editable and higher reps are never a reward requirement. Native corrections are linked directly from development. Earned receipts survive corrections, missed days, reload, backup/restore and seasonal rollover.
- **Visual resolution.** Today keeps Camp first, with a studio window, lantern and starlit room states as earned changes. Supporting guidance is visually secondary. Home workout artwork is compact with full instructions retained. Existing XP scene artwork remains available; header and progress text gain reading surfaces where needed. The food blanks in the prior artifact were not evidence of deleted art: the image-ready walkthrough successfully decodes the native recipe and Food images. Screenshot capture now waits for decoding. Asset inventory was taken before edits and `git diff --exit-code 7a07354603224564e6bf16b0ff7b41d0451f370b -- assets photos prizes raikiba-private.js raikiba-sync.js` confirms these shipped assets and privacy/sync scripts are unchanged. Individual Looks references remain behind the existing private sign-in gate; real private images were not fetched or bundled in the evidence.
- **Evidence.** Local domain tests cover partials, duplicate dates, future records, late variety, ongoing arcs, legacy Dawn receipts, corrections, comparable baselines, validation and backup. The six light/dark browser journeys at 320, 390 and 1440 px each log fifteen actual synthetic home sessions (45 native sets), earn Dawn / Lantern / Starlight / crest 1 and reach practice arc 2. Assertions include no Camp XP source, native undo/restore without duplicate awards, loaded Food artwork, private Looks sign-in gating, recovery and missed days. Integrated first-chapter walkthrough and dinner rules passed. Seasonal, privacy, save export/restore and offline upgrade from the exact production worker passed. Full app smoke passed locally. All three jobs in the [final staging verification](https://github.com/nightangle-hub/Level-up/actions/runs/47828110997) passed for application revision `fd4b2f9912336fd3aacdf8167f3205efa0d74468`: walkthrough, smoke and regression. [Artifact 16063926674](https://github.com/nightangle-hub/Level-up/actions/runs/47828110997#artifacts) contains both evidence folders and the six-journey evidence JSON. Downloaded artifact SHA-256 `099603e36db098586a275d537fd401f737241626a64f2076dda07801945a6dc6` matches GitHub. Inspected the final runner-generated mobile room reveals, continuing arc, Journey and loaded Food render. Main implementation revision is `6ab2481`; `fd4b2f9` polishes the Journey action styling. Generated test assets and dependencies are not committed. Screenshots and machine-readable evidence are generated in `camp-progression-review`; existing matched renders remain in `camp-integrated-review`. CI runs both walkthroughs and uploads both evidence folders.
- **Staging access and limits.** `node tests/journey-preview.cjs` serves the actual application on a disposable loopback origin with synthetic records. Alongside the existing scenes, `?scene=camp-dawn`, `camp-lantern`, `camp-starlight` and `camp-ongoing` let the owner inspect successive milestones without waiting for real training dates. These are previews, never personal progress. Physical iPhone, representative receipts and sustained engagement remain acceptance work; this iteration neither repeats nor expands backend access. Production stays unchanged.
- **Rollback.** Roll back the chapter/visual changes with a forward staging commit and a fresh worker cache name. Keep `trainingCamp` receipt fields and support for native `homeRoutine: c` records in validation and home-session routing so new saves remain readable. Do not drop logs, earned receipts, Wedding Ready awards or existing privacy fixes. Base reference: `66f553e175f78a768aade41bcad07b15e0a5960e`.


Last reconciled: 2026-12-07 (Australia/Melbourne). This is the cross-session coordination record for ChatGPT, Codex and other development agents. Read it at the start of each task, check the current branch HEAD and working tree, and update it at the end of each meaningful milestone. Never overwrite uncommitted work or assume a chat-only decision was approved. Record new owner-approved decisions here in privacy-safe terms.

## Scope and authority
- Repository: nightangle-hub/Level-up. `wedding-quest-preview` is the regular preview branch. The owner approved `training-camp-staging` for the challenge-led Today work.
- Requirements: [WEDDING-QUEST-HANDOVER.md](WEDDING-QUEST-HANDOVER.md). Implementation rationale and technical gates: [WEDDING-QUEST-REVIEW.md](WEDDING-QUEST-REVIEW.md).
- Preserve existing artwork, navigation, reward semantics, saved progress and private content. Reuse canonical records, avoid duplicate logging and rewards, improve overlapping functionality only when it demonstrably reduces friction. No unrelated rebuild or integrations.
- No merge, production deployment or live data changes without explicit owner approval. Public repository: no personal medical details, private images, credentials, or private records in this file, commits or test fixtures.

## Current status

Production remains at the controlled release `7a07354`. The owner-approved Training Camp integration is review-only on `training-camp-staging`. The latest evidence and rollback are at the end of this file.

## Decisions to preserve or reconcile
- Seasonal dates: 6 Dec 2026 through 1 Jan 2027 inclusive, device-local dates. Preserve earned progress and archive event-only tasks afterward.
- Current implementation uses four of seven actions to qualify a day and chapter targets 4/4/4/3. This is a proposed implementation decision, not separately confirmed owner approval. Compare against the intended motivating challenge.
- Existing XP is unchanged; seasonal achievement does not award additional XP. Check whether this meets the original motivation objective without introducing double rewards.
- Home movement guide and meal confirmation are implemented; broader personalized meal recommendation improvements and integration quality are not established by the commit alone. Evaluate only material gaps against the handover.
- Optional private notes require a passphrase, are local to device/origin, and excluded from sync and export. Review friction and loss risk; do not weaken privacy to simplify.

## Release gates

Verify real iPhone PWA behaviour, Supabase row and bucket isolation across dedicated nonproduction accounts, and signed-in private media. Compare OCR on representative real receipts in a private session. Chromium and mocked sync evidence cover preview behaviour. Use the existing approval process before release.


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

## Motivation and follow-through acceptance criteria (2026-12-05)
Owner wants the excitement and commitment of a 75 Hard-style leveling challenge, not literal rigid 75 Hard rules or a checklist. Design for days when the owner does not open the app or feels unmotivated. Surface an appealing next action with the actual solution ready (illustrated workout, meal/recipe with ingredients, appropriate appearance routine with product/order instructions, or a practical sleep wind-down plan). Use existing visual assets, companion progression and canonical rewards; make milestones visible and celebrate meaningful progress. Provide a low-effort fallback on difficult days and a welcoming return after missed days; preserve earned progress, avoid shame, punitive resets, unsafe exercise, restrictive diets or sleep deprivation. Evaluate opt-in reminders at useful times, with quiet hours, frequency controls and a clear off switch; verify actual iOS PWA support and permission before claiming out-of-app reminders work. Avoid mandatory notifications or another tracker. Recommendations should be actionable, explain their purpose briefly, respect existing preferences and safe care guidance, and not promise to cure skin or other health concerns. Demonstrate a normal day, low-motivation day, and return after missed days in the preview. These criteria refine the existing implementation scope, not a separate feature project.

## Final owner-approved direction (2026-12-05)
Owner approved proceeding with implementation. Use the private personal progression experience of Solo Leveling as inspiration: the system prepares actionable solutions, the player performs meaningful real-world actions, and existing progression and rewards reflect those actions. Keep quests, challenges, levels, achievements and unlockables; remove redundant administration, not gamification. Wedding Ready is the first seasonal storyline, integrated into existing functionality, not a standalone checklist. No punitive resets, duplicate XP, unnecessary logging or unrelated redesign. The owner wants less discussion and more execution. Begin implementation now on the preview branch, reconcile concurrent changes first, demonstrate the integrated journeys and run targeted regression tests. Present actual preview and material remaining limitations for owner review. Do not merge or deploy without separate explicit approval. This is approval to implement, not release. No further brief refinement required unless a material blocker arises.

## Functional integration milestone (2026-12-05)

- Codex worked on `wedding-quest-preview` from clean base `0e070e9bd001cef2e897e2f9c2ae5385f7b2a0d2`. The remote was still at that revision during review. No prior local work or separately approved mock-ups were available in this Cloud workspace.
- Today now offers one next action tied to time of day, an existing workout or meal plan, and recorded progress. It shows the current chapter count and keeps manual check-ins behind a disclosure. Morning and evening care use the existing dated routine record and undo. Wind-down guidance uses the existing gaming cutoff setting. Seasonal dates, thresholds, archives, recovery credit and XP rules remain as before.
- Train opens a short home session with exercise instructions, reused art where available, a one-movement fallback, and canonical set logging. Receipt import offers on-device scanning first. The existing online option is explicitly selectable and discloses the upload. Confirmed groceries lead to illustrated saved recipes ranked by ingredient gaps and preferences, with portion-aware shortages and a link to the existing shopping review. Approximate stock is flagged for review.
- Both `node tests/smoke.js` and `node tests/wedding-quest.js` passed with system Chromium. The seasonal suite used the preview base service worker for the upgrade check. Passed routine completion and undo, home set logging, XP, archive and expiry, encrypted notes and backup privacy, mocked account conflict and restore, and offline worker upgrade. A separate Chromium check read a synthetic receipt photo with the bundled on-device OCR, preserved the purchase price, updated the pantry and opened meal suggestions. Mobile screenshots used a synthetic returning-player save at 390 px, including a daytime pantry action and an evening wind-down action in dark mode.
- Owner review remains pending. The Cloud preview blocks cross-origin network requests. Roll back by reverting this local implementation commit and issuing a fresh service-worker cache version. Review representative receipts, live Supabase account and bucket isolation, signed-in private media and real iOS PWA behavior before release. Out-of-app reminders were not added. The meal prompts use ingredient-name matches, so they suggest pairings without assessing nutrition or logging meal balance automatically.


## Final delivery acceptance

| Owner criterion | Result | Evidence |
| --- | --- | --- |
| 1. Receipt to pantry to an illustrated meal | Satisfied in preview | Bundled OCR read an actual synthetic PNG in Chromium. Confirming saved the price and stock, then opened an illustrated recipe with quantities and method. Curated produce swaps show an amount and cooking instruction where available. |
| 2. Missing ingredients into existing shopping | Satisfied | The existing quantity-aware review received the meal. Repeating the review saved one rice line. Protected manual edits and purchase records still use the existing shopping and purchase code. |
| 3. Illustrated workout into training and rewards | Satisfied in preview | The home session starts with an illustrated Dead bug, offers a one-movement fallback and uses earlier unloaded sets as a starting point. Browser tests logged a set, showed its completion and exercised existing XP and reward rules. |
| 4. Skincare and appearance guidance | Partially satisfied | Chromium exercised fast skincare, routine completion and undo, and the event rehearsal path into existing timed product and application steps. Missing private photos and hair guides no longer leave broken visual placeholders. Live signed-in private images still need verification. |
| 5. Sleep and recovery | Satisfied in preview | Wake-up time, time for sleep and the existing cutoff produce a same-evening schedule. Tested crossing midnight and same-day changes in Today. A training pause routes to existing rehab or rest guidance. |
| 6. One clear next action | Satisfied | Captured the primary action at the top of Today in light and dark. Verified a live transition from daytime to evening without changing date. |
| 7. Quests, progress and rewards | Satisfied in preview | The existing chapter counts, achievement, companion and rewards remain visible. Manual check-ins are collapsed. Training and skincare reuse canonical records and no new XP source was introduced. |
| 8. Low-energy days and returning | Satisfied in preview | A returning synthetic player retained chapter credit after missed days. One set, short skincare and rest remain available. The home view shows sets already logged today. |
| 9. Light and dark usability | Satisfied in mobile Chromium | Inspected rendered 390 px screens for Today, receipt, pantry, recipe, shopping, home training, Looks, wind-down and archive. The same navigation and interactions passed without horizontal overflow at 320 px. Real iPhone verification is a separate release gate. |
| 10. Post-wedding transition | Satisfied | Simulated the Jan 1–2 local rollover. Event preparation disappeared, earned chapter progress remained in the archive and the regular action stayed available. |

The final preview uses the existing typography, companion, recipe art and exercise art. Meal swaps are intentionally limited to well-understood ingredient groups and remain optional in shopping review. Wind-down inputs last for the visit. Out-of-app reminders remain deferred until delivery and quiet hours can be verified on the target iPhone without adding a service.

Verification uses `node tests/smoke.js` and `node tests/wedding-quest.js` with system Chromium and the prior preview worker for the offline upgrade. Browser checks block real backend calls. The Cloud preview uses separate browser storage and blocks cross-origin fetches. No production data was used.

Rollback on the preview branch by reverting the final delivery commit with a new commit, then issuing a fresh service-worker cache name so installed previews receive the rolled-back shell. Keep existing saves, archive and training records.

## Owner feedback follow-up

Today leads with one action and names a meal when pantry data supports it. Removed the Wedding Ready check-in list and generic event task picker. Existing optional care tools and encrypted notes remain accessible under their own disclosures. Chapter progress uses existing routine, movement, recovery and cooked-meal records, and earlier progress stays readable.

Morning and evening now start in gentle mode. The healing-spot guidance sits above the routine and the longer product rotation is optional. Wind-down leads with the calculated time and puts controls under Adjust your times. Bundled meals were reviewed for repeatable, satisfying options. Recipe and purchase records were left intact.

The Cloud preview is available for owner review. Personal skin details and private pantry data were excluded from this update.

## Quest content follow-up

Today now shows the chosen recipe’s quantities and first cooking step, a supported pantry swap where available, and a direct route to its full method. Morning and evening quests give instructions in place, with an optional light-base guide. The wind-down time appears on Today. A lighter quest offers existing recovery credit without storing a sleep or energy preference. The preset guidance is reusable and contains no private chat content. Targeted Chromium checks covered meal and makeup rendering, recovery, wind-down, sync and offline upgrade.

## Measurable daily commitments

Wedding Ready now assigns a dated career exercise and a concrete event task. The focus timer runs for 30 minutes with a screen-break cue at 20. The bedtime plan uses a device-local starting time and a seven-to-nine-hour sleep window. An after-midnight bedtime moves 30 minutes earlier every three days, stops at midnight, and shows a gaming cutoff one hour before bed. The previous night has a separate self-report. Today gives meal quantities and fruit guidance, connects morning and evening care to the existing routine, and keeps prescribed care and low-impact recovery in their existing flows. Recommendations and reminders provide guidance. They cannot verify activities outside the app.

Targeted Chromium checks exercised rotating tasks, timer completion, three-day bedtime changes, prior-night recording, privacy, sync, archive, and offline upgrade. Existing chapter thresholds and XP are preserved. The bedtime setup stays outside sync and exports.

## Compact quest screen

Today now leads with one quest card. Level and chapter progress are visible at a glance. The chapter row opens the archive and supporting controls. Start cooking opens a focused view with full recipe quantities, method, pantry swap and shopping review. Logging uses the existing cooking record and advances Today. Skin and makeup details sit inside the routine.

Verified the cooking journey and layout in light and dark at 320 and 390 px. The seasonal regression suite covers the existing chapter, timer, recovery, backup, mock sync and offline paths.

## Morning-to-bedtime quest order

Today now uses time windows. Morning starts with skincare and its eye-care guidance, then hands off to movement or recovery and the day’s assignments. The afternoon favours career and wedding tasks. The dinner slot runs from 5 to 7 pm, followed by evening care and wind-down. A configured earlier gaming cutoff can take priority, and the quiet window shows rest instead of morning tasks. A missed window leaves earned progress intact and does not push overdue tasks into the evening.

The Chromium walkthrough advances the same save through morning skincare, midday movement, afternoon focus, dinner, evening skincare and wind-down, then checks canonical meal logging and offline upgrade. Unit coverage checks the night window and early and after-midnight cutoffs.

Today greets the player with “Good morning, Boss.” in the local morning window, following the owner’s JARVIS tone reference. The greeting sits above the quest and leaves the overnight rest view clear.

The morning greeting now appears once per local date on each browser, then fades. Reduced-motion settings keep it static. Day ahead is a read-only disclosure with five dayparts, rotating assignments and any set gaming cutoff. Brushing is the first instruction in the existing morning guide. The guide still has one routine completion and no individual checkboxes.

## Everyday health content

Added five optional breakfast, lunch, dinner and pantry recipes under Food. The ideas respect saved avoid preferences, use the existing pantry ranking, and save a single editable copy only when selected. Dinner suggestions vary among similarly suitable meals and retain explicit meal plans. The movement quest favours an easy walk after strength work, keeps prescribed rehab first, and uses the existing walk record. Wind-down includes a simple screen-free transition after the gaming cutoff.

Chronic conditions and prescriptions are outside the scope of these reusable habit guides. References are the [Australian Guide to Healthy Eating](https://www.eatforhealth.gov.au/guidelines/australian-guide-healthy-eating), the [Australian adult movement guidelines](https://www.health.gov.au/topics/physical-activity/24-hour-movement-guidelines-for-all-australians/recommendations-for-adults-18-to-64-years), and [healthdirect sleep guidance](https://www.healthdirect.gov.au/healthy-living/physical-wellbeing/sleep). Chromium checks verified the new recipe paths, one saved recipe per choice, walk logging and seasonal regressions.

## On-device preferences and first entry

Today records the first daytime opening locally and gives one greeting, including a late start. Day ahead shows the entry time. The optional device plan applies food exclusions to suggestions, adapts the first quest for a noon opening, offers a lower-impact movement default, and continues rotating career tasks beyond the seasonal archive. Looks now has light-base, hair and outfit rehearsal guides, with the device plan using that order for preparation. The plan and entry time stay outside sync and backups. No personal plan file or private photo content is in the repository.

Checked a Sydney noon opening at 390 px, local plan import, meal exclusions, lower-impact recommendations, January career continuity and seasonal/offline regressions in Chromium. Photo-specific review still depends on access to the original references.

## Phone and desktop design review

Today keeps one primary quest. On desktop the quest and its supporting progress and Day ahead sit side by side. Phone layouts stack them in that order. Care tools and pause controls have lower emphasis. Makeup uses the same short technique guide in Looks and the morning routine, with separate advice for irritated skin. Device plan and wind-down use narrower reading widths and make settings secondary. Moss and the theme control have separate hit areas.

Chromium checks covered 320, 390, 1000 and 1440 px in both themes, including keyboard access, theme switching, Day ahead and the Looks guide. Reused the existing acceptance and rollback record above. Physical iPhone and Safari verification remains open.

## Quest results and a shorter day

Today now distinguishes Level XP from chapter progress and briefly shows what a completed action earned. Guided routines and career focus return to Today after saving. Foundation and later chapter clears get a one-time Moss celebration with the next reward milestone. After two or more missed days, the next daytime opening offers a one-time welcome back. Celebration markers and first-entry times stay in the browser.

Late starts begin with the morning routine when there is time, then favour one afternoon commitment and the planned bedtime. Today shows the gaming cutoff as it approaches. The dinner card gives the first three ingredients, the first cooking step and a verified-quantity pantry swap when available. Existing XP, chapter thresholds and completion records drive the experience.

Verified with synthetic Chromium journeys for action credit, XP, chapter clearing, return after a gap, cooking and the bedtime cutoff. Captured iPhone-sized light mode and desktop dark mode. Revert this preview commit and issue a fresh service-worker cache version to roll back. Physical iPhone, live backend and personal activity data were outside verification.

The next-morning quest can now offer the existing sleep report after morning care when both targets were available the night before. Skipping keeps it out of the way for the day and does not create a record. The chapter details still provide the manual report and undo. Today suppresses the separate XP overlay while an inline quest result is visible.

## Daily sleep continuity and UX audit

- **Product and behavioural design**. Daily habits carries the same bedtime plan, optional morning report and quiet window past 1 January. The report uses the existing record and Day ahead gives access to settings and undo. No extra chapter goal or XP applies to post-wedding reports.
- **UX and visual design**. A completed guided routine returns to the top of Today and puts keyboard focus on its result. The sleep actions wrap at narrow widths. Rendered Chromium checks covered 320 and 390 px phone layouts and 1440 px desktop, including keyboard navigation and 44 px controls in light and dark views.
- **Engineering, QA and privacy**. A sleep report for the final wedding night updates only that chapter’s archived count. Reports after the wedding leave the archive intact. Tested rollover, undo, late wake times, local schedule and skip privacy, and offline upgrade. Physical iPhone and live signed-in sync remain separate checks.

Rollback by reverting this preview commit and issuing a fresh service-worker cache name. Existing sleep reports and chapter records remain readable.

## Wedding Ready first-open correction

Reproduced the unjoined evening screen in Sydney time. Today previews the first quest with one prominent Join Wedding Ready button. Joining reveals and focuses the activity action. The old weekly status and care tools remain behind one disclosure before joining, and returning players keep the existing guided screen.

The floating companion uses the existing Moss portrait if its body layer fails. If both images cannot load, the companion button shows its compact symbol. Missing accessory layers are hidden individually. Tested a fresh evening, joined and returning states, and simulated image failures in Chromium. The cause of the reported device’s image failure remains unverified.

## Pantry meals and the January home transition

Added twelve Everyday meals for eighteen total. The library and pantry suggestions rank options against existing grocery quantities and preferences. New ideas can be previewed before saving. Saved recipes keep their edits, and the existing shopping review and cooking log handle selected meals.

Home A and B use the existing illustrated home workout flow and log sets through existing XP rules. From 1 January, Train recommends a home session and places Foundation A and B under Gym workouts. Home sessions alternate after recorded activity. Gym history, in-progress workouts and progress views remain available.

Reviewed the private product inventory separately from grocery stock. Gentle care uses the existing cleanser, moisturiser and saved sunscreen. Optional oil cleansing appears only when confirmed on-device. The source sheet, its stock rows and production data were not changed.

Verified stock ranking, saved edits, recipe saving, January session rotation, gym access and care copy in Chromium. Preview rollback uses a revert and a fresh service-worker cache name. Older workout records continue to validate without a home-session marker.

## Fewer steps for meals and home training

The review found that eighteen meals in one list still required scanning and that home set logging buried an empty form under a second disclosure. Everyday meals now filters by meal time or confirmed stock, retaining pantry order and saved edits. The stock filter requires recorded quantities and leaves uncertain quantities for review.

The home guide opens the next unlogged move on regular training days, prefills editable reps and shows Save set in the exercise. Saving focuses the next move. Recovery and rehab options remain available, and date and load sit under one disclosure. The existing training log, XP and gym flows handle the records.

Checked the filters and home handoff at 320, 390 and 1440 px in Chromium. Preview rollback uses a revert and a new service-worker cache name.

## Pantry swaps through shopping and cooking

One confirmed produce swap follows a saved recipe through this meal’s ingredient list, shopping review and cooking record. The choice survives reload on this device. Shopping refresh replaces the recipe-linked unchecked line and respects checked or manually edited items. The stock review shows the substitute and only deducts it on confirmation.

Verified that a changed recipe or an insufficient, approximate or ambiguous stock quantity cannot silently reuse a swap. The saved recipe and its revisions retain the original ingredient. Meal history shows the quantity and substitute used. Roll back with a revert and a new service-worker cache name.

## Release readiness audit, 7 December 2026

- Audited application revision `74f17ce` on the preview branch. GitHub Pages serves `/Level-up/` from `main`. Its live build is `c2c2375`, an ancestor of the audited revision. Publishing to `main` is a production action.
- Both Chromium regression suites passed. Rendered checks at 320, 390 and 1440 px covered first-open, keyboard navigation, recipe swaps through shopping and stock review, the sleep check and home training. The desktop recipe cards use a generous reading width. The tested journeys completed without horizontal overflow or failed same-origin assets.
- A synthetic phone-sized receipt scan preserved purchase prices and updated the pantry. A simulated upgrade from the exact live revision at `/Level-up/` activated the new worker and retained sample recipe, stock and training records on an offline reload.
- **Production hold**. Verify the Home Screen app on a physical iPhone, signed-in sync and private media isolation with dedicated test accounts, and OCR against representative real receipts. The preview blocks backend connections, so browser mocks are the available sync evidence. Release still requires owner approval.

## Production release, 7 December 2026

The owner explicitly approved publishing after the audit. GitHub Pages built `998775a` from `main` at the existing `/Level-up/` URL. Public HTTPS returned the release HTML, service worker and key assets byte for byte. The matching build rendered Wedding Ready and Moss at phone width in Chromium.

The physical iPhone, signed-in isolation and real-receipt checks remain unverified. The previous production revision was `c2c2375`. Rollback would restore its app files in a new commit with a fresh service-worker cache name to preserve branch history and browser saves.

## Section navigation and spacing, 7 December 2026

Checked Today and the paths into a routine, recipe, home training and settings at 320, 390 and 1440 px in light and dark Chromium views. Section buttons open at the destination heading, the originating tab stays selected, and the named Back button restores the previous scroll position and control focus. Switching tabs starts a new navigation path. Routine steps sit closer together, desktop recipe instructions have a bounded reading width, and mobile focus scrolling accounts for the bottom bar.

After explicit owner approval, `main` advanced from `998775a` to the tested navigation commit `3d4a525`. GitHub Pages marked the build successful, and the public `/Level-up/` app root, HTML, stylesheet and service worker matched that revision. Both browser regression suites passed on the preview. The public build passed the same Chromium tab, Back, scroll and focus checks at all three widths with sample records and backend calls blocked. Physical iPhone behavior remains unverified.

For a rollback, restore the prior app files from `998775a` in a new commit and set a fresh service-worker cache name. Preserve browser saves and branch history.

## Wedding Ready chapter XP, 7 December 2026

The owner approved +25 XP per chapter clear. Wedding Ready uses the existing qualifying days and level total. Each chapter has one saved award, preserved if a later correction changes the chapter count. Previously cleared chapters qualify when the updated app opens. Awards are included in the existing backup and sync snapshot. Four chapter clears add 100 XP.

After explicit owner approval, `main` advanced from `3d4a525` to `61c0b79`. GitHub Pages built that commit and the public app root, chapter XP scripts and service worker matched it. Both preview regression suites passed. A phone-width Chromium check on the public site used sample records, confirmed +25 XP on chapter clear, and verified that undo, re-clearing and reloading left one award. No signed-in activity was used for verification.

To roll back, restore the app files from `3d4a525` in a new commit and issue a fresh service-worker cache name. Keep the saved award records so restoring the update preserves earned XP.

## Navigation purpose audit, 7 December 2026

Audited the five live tabs with sample records, then checked the changes in phone-width Chromium. Day ahead shows the day’s guidance. The optional plan-file import is under More → Settings & backups → Advanced. Food has one set of receipt, stock and shopping shortcuts and houses the optional reflection with food history. Train identifies its Foundation workout plans, and the training-break labels explain the effect on training and streaks. Removed an expired fixed appointment from the Knee plan display.

Preview only. Roll back with a revert and a new service-worker cache name. Existing notes, logs and XP continue to use their current records.

## Simpler Today and Train

Kept Go offline and spaced the Today cards. Removed the read-only Foundation overview and meal shortcut from Train. The guided workouts, Home A/B and training history remain available. Removed the plan-file importer and new wedding-note forms. Already imported preferences continue to personalise guidance. Settings shows their controls only when applicable, and existing encrypted wedding notes can still be unlocked on their original device.

Verified card separation at 320, 390 and 1440 px. Preview rollback uses a revert and a fresh service-worker cache name. The existing local preference and note records remain compatible.

## Everyday recipe flavour pass

Replaced the two toast meals with smoky tomato eggs and crispy potatoes, and lemon-garlic white bean couscous. Removed toast serving suggestions and made the 18 recipes more flavourful through brief browning, seasoning and finishing steps. Rice instructions offer separate dry and cooked quantities where applicable. Saved recipe records and cooking history are preserved. Toast recipes are skipped by automatic pantry and Today suggestions.

Checked every curated recipe with the recipe validator and rendered the two replacements at phone width. Preview rollback uses a revert and a fresh service-worker cache name.

## Live recipe and layout release

After owner approval, `main` advanced from `61c0b79` to `7f36e3a`. GitHub Pages built that revision and the public app files matched it. Both preview regression suites passed. On the public site, fresh Chromium sessions verified both toast replacements, 16 px card spacing at 320, 390 and 1440 px, Go offline and Resume, and entry into the guided workout. Verification used sample records.

To roll back, restore the app files from `61c0b79` in a new commit and use a fresh service-worker cache name. Preserve saved recipes, training records and other browser data.

## Product audit and dinner readiness, 7 December 2026

Compared production `7f36e3a` with preview starting at `9993315`. The preview differed only in documentation at audit start. The blueprint’s chapter reward decision applies: +25 XP per cleared chapter, once per chapter. This change leaves award logic, saved progress, routines, training, sleep, career tasks, receipts and privacy boundaries in their existing flows.

| Area | What works in the implementation | Material gap or decision |
| --- | --- | --- |
| Intelligence | Today uses time, completion records and sleep settings. Training considers pauses, rehab and recent work. Food considers planned dinners, stock and preferences. | Dinner could imply readiness before checking the pantry. Today now distinguishes recorded coverage, known shortages and quantities to check. An eligible planned meal stays first. Automatic choices prefer verified quantities when shopping burden ties. |
| Motivation | Moss, level progression, chapter awards and inline completion feedback give real actions a visible consequence. Existing art carries into the saved-recipe cooking view when available. | Code and prior render checks establish the reward mechanics. Sustained engagement remains unmeasured. Keep the approved awards and assess whether the native action and its result motivate repeat use before adding rewards. |
| Personalisation | Receipt review feeds existing stock. Meal quantities, supported swaps and shopping review share the same records. Existing routines, bedtime and training settings supply relevant guidance. | Stock and product data depend on what the player has recorded. The revised dinner prompt names up to two known shortages and shows a count for any others. Ingredients and pairings do not establish nutritional suitability. |
| Retention | Recovery, small workouts, quick care, Go offline, a returning greeting and post-season archive support uneven days. | The optional sleep report can briefly take the primary action slot. Keep its existing behavior pending observation of whether it delays a useful action. Out-of-app re-engagement and actual retention remain unverified. |

- **Product and behavioural design.** Prioritised one concrete dinner decision before the first tap. Keep the recipe and shopping handoff and canonical cooking record. Measure the task by whether a player can tell if they can cook from Today and reach ingredients or shopping without first opening other tabs.
- **Visual design and engineering.** Reused the quest card and existing recipe illustration component. Dinner cues fit in the existing supporting line. Ranking uses current local records and introduces no new data or services. The worker cache name advances with the shell.
- **Evidence.** `node tests/today-dinner.cjs` passed actual Today decision tests for exact, missing and approximate stock, plan precedence, variety and avoid preferences. `node tests/smoke.js` passed its six Node checks and skipped browser checks because Playwright was unavailable. Updated the existing browser cooking regression for the review label. The managed browser timed out reaching loopback. Rendered layout, end-to-end clicks, offline upgrade and the updated Playwright suite remain unverified in this session.
- **Working preview fixtures.** Run `node tests/journey-preview.cjs` from the preview checkout. It prints local URLs for a stocked dinner, a planned dinner with gaps, a low-energy return after missed days, and the archived season. These use the actual app with synthetic saves on a dedicated loopback origin. The fixture server blocks external connections and omits the service worker. The physical iPhone, live account/media isolation and representative real-receipt checks remain open.
- **Release and rollback.** Preview branch only. Revert the dinner-readiness commit and issue a fresh worker cache name if rolling back an installed preview.

## Returning-player mobile review, 7 December 2026

Reviewed app revision `9fb04f0` against the master blueprint on a 390 px mobile Chromium profile, in light and dark themes, with a synthetic returning save and a device-local clock. [Phone walkthrough and regression run](https://github.com/nightangle-hub/Level-up/actions/runs/47744330191). The archive contains screenshots of morning care, training, focus, recovery, cooking, quantity-aware shopping, evening care, bedtime and post-wedding habits.

| Area | Returning-player findings |
| --- | --- |
| Intelligence | A late return surfaced a useful routine, with a two-tap recovery alternative. Completing morning care immediately advanced Today to a single home set. The evening slot offered care followed by the existing wind-down plan. |
| Motivation | Moss and the chapter/level readout sat alongside the action. Routine completion reported chapter credit inline. The regression suite confirmed +25 XP for a chapter clear exactly once through undo, redo and reload. A short simulated review cannot establish repeat use. |
| Personalisation | The planned dinner stayed eligible. With exact quantities it gave a start instruction, while a short pantry named the missing quantities and led into existing shopping review. Time and energy costs were clearest in the one-set option and 30-minute focus plan. Total prep time for a saved recipe depends on what the recipe records. |
| Retention | A missed stretch kept earned days and let the player start again from today's task. Recovery preserved the same chapter rules. After the wedding, the saved chapter count moved into the archive and everyday guidance continued. |

- **Changes.** Saved players now enter Today without the full-screen first-use animation. First-use and manual replay retain the existing welcome. Dinner keeps the stock, ingredient and swap cues. The first cooking instruction appears when the card offers Start cooking. The focus button opens the plan, which has its own timer start. Existing recipes, logs, artwork, privacy and awards use their existing records.
- **Verification.** The 390 px walkthrough, focused dinner tests and both Chromium regression suites passed on a supported Ubuntu runner. The seasonal suite exercised backup and restore, mocked sync and offline upgrades from the prior production worker. The preview fixture used synthetic data and blocked external requests. Physical iPhone, representative receipt OCR and live account/private-media isolation remain open.
- **Rollback.** Revert the splash and copy changes on the preview branch and issue a fresh worker cache name so installed copies can replace the shell. Keep saved data. Release still requires explicit approval.

## Visual design review, 7 December 2026

Compared `f7dd14a` against app revision `e3534cc` with the same synthetic records and app navigation. [Before and after screenshots and CI evidence](https://github.com/nightangle-hub/Level-up/actions/runs/47747776016#artifacts).

| Area | Review and decision |
| --- | --- |
| Today and progression | At 390 px the gap from the shared header to the content fell from 26 to 16 px. The dinner card began at y=157 instead of y=169 in the matched fixture. The level chip aligns with the chapter heading, and the 320 px layout gives the lighter-quest control its own line. The dedicated quest card remains the focal point. |
| Food and stock | Retained the mood chips, recipe photography and shopping handoff that read well in the phone renders. The quest thumbnail aligns with the meal heading. Stock and receipt forms use a narrower desktop column. |
| Train | Cap the desktop training column and keep Start or Resume aligned with the workout details. The desktop action is capped at 288 px. Phone workout actions remain full width. |
| Looks and routines | Tighter numbered steps and one filled Finish routine action immediately after the list. Existing safety guidance stays visible. In the 390 × 844 fixture the 44 px finish button ends at y=735, with the bottom bar beginning at y=771. |
| More and settings | Desktop settings use a 43 rem reading width and group the two shortcuts. Existing data and sync controls retain their order. Settings and quick-stock inputs use at least 16 px type. |
| Themes, artwork and navigation | Checked light and dark at each width. The existing Moss dock, illustration, palette, XP feedback and mobile tab and desktop rail patterns remain in use. Sampled text contrast for Finish routine is 5.30:1 in light and 8.70:1 in dark. Mobile safe-area insets and focus restoration remain in the existing layout. Physical iPhone safe areas and keyboard behavior were not verified in this session. |

The visual job passed at 320, 390, 768 and 1440 px. It generated 240 captures including both revisions and 56 side-by-side comparisons. Full mobile and desktop review covered Today, Food, Train, Looks and More, plus recipe, shopping and shopping review, stock, receipt, workout guide and progress, morning and evening routines, hair, look picker, focus, bedtime, rewards, new recipe, preferences and settings. Mid-width and narrow checks focused on the five tabs and key actions. Assertions covered both themes, horizontal overflow, CSS and font loads, completion-action order and size, and desktop workout-button width.

The mobile walkthrough, dinner rules and Chromium smoke and seasonal regression suites passed. The seasonal suite exercised offline upgrade and saved data. These changes affect layout and presentation only. Roll back the visual commit on the preview branch and issue a fresh cache name if needed. Release still requires explicit approval.

## Privacy fix and controlled production release, 7 December 2026

Published tested revision `7a07354` from the preview branch after the owner-approved checks passed. Verified the deployed [service worker](https://nightangle-hub.github.io/Level-up/service-worker.js) serves cache revision `20261207h` and that the [live private-content script](https://nightangle-hub.github.io/Level-up/raikiba-private.js) includes sign-out cleanup.

- Sign-out clears private notes, cached media links and private-image sources from the active tab immediately. The late-response guard prevents outstanding private requests from restoring the signed-out state. The regression confirmed that local progress remains intact and old-worker upgrade and offline saving still work.
- Inspected production policy and schema definitions read-only. In GitHub Actions, a disposable Supabase stack with the same relevant save tables, grants, save RPC and private-media policies passed tests with two synthetic accounts and anonymous access. The private-bucket policy used the synthetic owner's ID. The CI job removed the temporary stack on exit. Production records, media and credentials were outside the fixture.
- [Preview checks](https://github.com/nightangle-hub/Level-up/actions/runs/47797949565) and [production deployment](https://github.com/nightangle-hub/Level-up/actions/runs/47798736850) passed. Physical iPhone and representative receipt scans remain part of personal acceptance testing.
- Rollback reference: `7f36e3a0f122160e85a0ba63c60d6728d949d443`. Restore the earlier application files in a forward commit with a fresh cache identifier so the rollback worker activates. Keep saved browser data and Supabase records in place.

## Integrated Training Camp, 7 December 2026

Implemented the owner-approved blueprint on `training-camp-staging`, application revision `4cd4af2`. The branch started from production `7a07354` and includes the production sign-out cleanup. Reconciled the preview branch’s later privacy and release record above.

- **Today.** The practice room stays first. It opens the existing Home A/B guide during the training window, offers recovery when appropriate, and keeps progress visible during dinner, late arrivals and breaks. Food, looks, focus and wind-down retain their contextual entry points. Hunger has no direct signal in this build. The Food tab stays available at any hour. The roughly ten-minute duration is a planning estimate for one set per exercise.
- **Progress.** Training Camp begins on the first new home set recorded for the current day. Foundation requires one set of every exercise in a single native Home A or Home B routine on three different days. The routine's lighter starter reps count. Partial sessions, mixed routines, individual free-log sets and recovery do not mint a mark. The third qualifying day awards Dawn Mark once. Earned marks survive corrections, missed days and the wedding rollover. Usual training returns after the reveal. Camp adds no XP and uses the main save, backup and sync record. Wedding Ready still awards its approved +25 XP once per chapter.
- **Design.** The practice-room landscape and collectible complement the existing palette. The interactive Moss, accessories, prize, workout, food and Looks artwork are preserved. The first mobile pass exposed two Moss images above the fold and a competing Wedding Ready action tally. Kept the interactive Moss and moved the tally into the existing chapter details. The compact action row remains reachable on phones.
- **Evidence.** [Integrated walkthrough, matched renders and seasonal regressions](https://github.com/nightangle-hub/Level-up/actions/runs/47815412973#artifacts) passed. [Dinner rules and full app smoke](https://github.com/nightangle-hub/Level-up/actions/runs/47815184575) passed on the same application files before the test-only follow-up. Seasonal tests verified save backup and restore, once-only chapter XP, mocked sign-out cleanup and offline upgrade from the production worker. Browser fixtures use synthetic data. The matched renders pair production with staging at phone and desktop widths in both themes, including Today, Train, Food and Looks. Existing backend isolation evidence applies to the unchanged production policies. This feature did not access live accounts or personal data. Physical iPhone, representative receipts and long-term engagement remain for acceptance.
- **Rollback.** Revert the Camp application changes to the app files at `7a07354` and increment the worker cache name in a forward staging commit. Preserve the save and keep any existing Camp fields during rollback. This feature requires separate approval before merging or deploying.
