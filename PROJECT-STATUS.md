# RaiKiba | Shared project status

## One dish, and Looks in the menu, 28 December 2026 (Claude)

- Food opens on one dish (`dishPick` in `index.html`): Cook this, Something else, I cooked this. Changes daily, skips anything cooked in the last 7 days, breakfasts and avoided foods. Quiet on a trip or once a meal is logged. Nothing stored except the meal record. Without saved recipes it offers a starter meal.
- Trip weeks rest the Cook goal: any week holding a trip day that has arrived needs only Move and Kind to self for the 10 XP bonus; Cook still pays 10 if done. Ended trips move to `pastTrips` so XP is never taken back.
- Recipes are one shelf of picture tiles (`recipeShelf`), most cooked first, every saved recipe shown (no hidden variations) and today's pick last; the separate Cook it again row is gone. More (`moreHome`) shows level and next reward, then tiles with live facts, then settings.
- Bottom bar is Today, Food, Train. Looks is in the menu for the owner only and opens on look tiles (`looksHome`), routines below. Finish routine and Done for today are gone; old ticks stay in the save.
- Tests: `tests/dish-pick.cjs`, `tests/newcomer.cjs`. Rollback: `3f2383b`.

## Rewards v4, 27 December 2026 (Claude)

- Each reward type has one job. XP brings things: outfits, little friends and scenes (40 in all, last at 11,000 XP). Training days teach Moss tricks (10, one per milestone, `moss-tricks.js`). After ten tricks a milestone gives the next scene early, as before.
- New art by ChatGPT, drawn for the real Moss: velvet bow, big sunhat, firefly lantern, open storybook, hibiscus garland, cup of kopi, mushroom hat, blossom branch, moonlight crown, and friends Mochi, Puff and Sprig. Little book, straw hat, hair bow and bow tie retired. Nothing covers his face.
- A friend sits beside Moss and does not count toward the two item limit.
- Tricks are derived from earned milestones; nothing new is stored.
- Growth line (`Camp.growth`) shows the clearest gain in the gym log on the milestone card and milestone pages.
- Scenes have quiet life over the Today painting (`MossScenes.life`). Off with reduced motion.
- Moss tricks only slide, tilt and stretch. Flat spins looked like paper, and a round turning body (commit `c601884`, `moss-turn.js`) glitched badly on the owner's iPhone, so both were removed 27 Dec 2026.
- Each milestone has one name, the trick Moss learns. The finish page says so and plays it. The Today link stays until the milestone page is opened (`seen` on the award).
- Special days hang one painted branch in any scene (`holiday()` in `moss-scenes.js`, art in `assets/holidays`): Christmas 1 to 26 Dec, Australia Day 26 Jan, Good Friday to Easter Monday, AFL Grand Final and the day before. Grand Final 2027 is 2 October; add later years to `GRAND_FINAL` when announced.
- Moss style: same Moss, but calm. Slow weight shifts, breath and small warm lights (`moss-burst`), no z z, no squash and stretch, no emoji. Painted leaves and petals (`assets/companion/bits.webp`) only fall in scenes.
- Taps: one tap is always nod and heart, a second within 6 s is his newest trick, logging something is wink and spark, a finished workout is Little dance (`reply` in `moss-tricks.js`). Not random.
- New people: without an account or private plan, `openToAll` hides the knee plan, look guides and reference notes, and Today shows one welcome card (`welcomeSeen`). Their recipe book starts empty with six optional starter meals (`STARTER_KEYS`, `starterMealsV1`), never the owner's dishes. Test: `tests/newcomer.cjs`.
- Moss faces: `lids` (half closed: from 9 pm, when woken at night, and for an hour after a full workout) and `closed` (asleep, or enjoying something). Never swap Moss into separate pieces, use a canvas or put a filter on him while he moves: both attempts glitched on her iPhone. Move the whole picture. `layers/part_*` is unused and can be deleted in a later release.
- Scenes follow the clock: morning 5 to 10, night 20 to 5, fireworks 31 Dec 18:00 to 1 Jan 03:00 (`mood()` in `moss-scenes.js`). One switch in Rewards. Wide screens use `assets/prizes/<id>.webp`, upright ones `-tall`.
- Today picture fills the full width on phones and upright tablets, also after rotating. Page colour and bottom bar reach both edges on tablets.
- Fixed: finish and milestone pages showed Moss without his outfit; milestone dates read as raw codes; small Edit and recipe tag buttons; open sections could carry over by position between pages.

Checked on Chromium: `rewards`, `next-event`, `postcard`, `today-v2`, `landscape`, `trip-progress`, `training-camp-progression`, `training-camp-staging`, `smoke`, plus a crawl of 120 pages at 390, 600 and 760. Unverified: physical iPhone, live sync. Cache `bloom-zen-v1-today-v2-20261229d`. Rollback: `7d34e23`.

## Rewards review fixes, 27 December 2026 (Claude)

- One unlock card (`showUnlock` in `levelup-today.js`) replaces the big level up card and the scene pop-up. It shows the new item on Moss with Wear it or Use it. Outfits used to unlock with no message. A level with nothing new is a small toast. If the app closes too soon, the card waits for Today.
- `window.rkRewards` in `index.html` is the single source for what is owned, new and next. `raikiba-wardrobe-v1` gains an optional `seen` list; older saves stay valid.
- Weekly goals are Move, Cook and Kind to self. Cook from stock is removed (its stock list is not kept, so the clear bonus could not be earned). Total 55 XP a week. Goals open by default in Progress.
- Rewards page order: Moss, outfits, Next up, milestone, Today background, Coming up, postcard, Moss settings, How XP works, own treats. Locked outfits can be tried on for 7 seconds; nothing is saved.
- How XP works now states the real cardio rule (10, 20 from 30 min, 30 from 60 min) in one place.
- Scenes reordered so distinct places come sooner (Glowmoss hollow 2,200 XP, Tidewind meadow 2,700, Cotton cloud stairs 3,200). XP steps are the same and earned scenes stay earned.
- Moss no longer sits on the menu button after scrolling back to the top.

Checked on Chromium: `rewards` (320, 390, 844x390, 1280), `trip-progress`, `postcard`, `next-event`, `today-v2`, `landscape`, `training-camp-progression`, `smoke`. Unverified: physical iPhone, live sync. Cache `bloom-zen-v1-today-v2-20261227c`. Rollback: `94642ba`.

## Monthly postcard and Moss placement, 23 December 2026 (Claude)

- `postcard.js`: one picture per month in Rewards, drawn on the device from logged records (active days, new dishes, XP). `postcards {month:{scene,worn}}` is saved the first time a finished month is opened, so its look stays the same.
- Moss keeps his distance from the nearer side when the window changes size, and never rests on the logo.
- Next event is now a countdown only. The outfit photo and look picker were removed (the look guides already live in Looks); old `look`/`photo` values in a save stay valid. Hair and dress rehearsal pages are gone, and Light base is its own row in Looks.
- The journey page lists only the days that counted.
- All 20 scenes checked at laptop, monitor and sideways phone shapes. Cache `bloom-zen-v1-today-v2-20261223a`.

Checked on Chromium: `postcard`, `landscape`, `trip-progress`, `next-event`, `today-v2`, `smoke`. Unverified: physical iPhone share sheet, live sync. Rollback: `a886410`.

## Trip mode, one Progress page, Rewards first, 22 December 2026 (Claude)

- Trip mode: `trip {from,to}` in the saved record. While active, Today and Train suggest a walk or a floor-only session. It replaces the old date switch that would have put home training first for good from 1 January 2027.
- Progress has three tabs (Week, Exercises, History) and replaces Training progress, Foundation progress, Your development, Workout history and Weekly progress and care. Tabs do not add Back steps. Kind to self is only on Today. Bedtime plan is under Looks.
- Level up plays once when XP crosses a level, after any workout or dialog closes, never on opening.
- Workouts with only voided records are hidden from History. Old streak and staging wording removed.
- `landscape.css` fills desktop, iPad landscape and sideways phones: wide scene with cards on the right, three recipes per row, two columns elsewhere. Portrait is not affected.
- Six pictures are now WebP (9.6 MB to 0.7 MB). Week lookups are cached. Cache `bloom-zen-v1-today-v2-20261222c`.

Checked on Chromium: `trip-progress` (320, 390, 1280), `smoke`, `next-event`, `today-v2`, `training-camp-progression`. Unverified: physical iPhone, live sync. Rollback: `61a181f`.

## Personal notes removed from public code, 22 December 2026 (Claude)

Personal notes were removed from `index.html`. General exercise safety advice stays, worded for anyone. Personal details belong in private storage only. Cache `bloom-zen-v1-today-v2-20261222b`.

## Next event card and one Rewards page, 22 December 2026 (Claude)

Wedding Ready (chapters, 4 of 7 rule, career tasks, focus timer) is replaced by an optional Next event page: countdown, outfit photo and a chosen look. Events live in the saved record only (`events`, max 6), never in this public code. Finished events are cleared when a new one is saved. People who joined Wedding Ready keep that countdown until they edit it. Old `weddingQuest` data is kept and still validated.

Milestones need training days only, no session type rule. Lantern Studio is a Today background on Rewards; every later milestone gives the next scene early. The Level bar opens Rewards. Personal treats moved from Settings to Rewards. Bedtime plan is under Weekly progress and care. 

Checked on Chromium: `next-event` and `today-v2` (320, 390, 1280), `smoke`, `training-camp-progression`, `training-camp-staging`, and recipe-entry, food-focused, everyday-library. **Unverified:** physical iPhone, live sync. `wedding-quest.js` and other tests that drive the old Camp card on Today were already failing and are not updated. Rollback: `2c76089`.

## Readable header over bright scenes, 18 December 2026 (Claude)

In dark mode the Today picture now has a darker fade behind the header (title, Level bar, wedding chip), because the old fade started 130px above the screen and left the top hazy over pale skies. Light mode unchanged. Cache `bloom-zen-v1-today-v2-20261218e`. Checked in Chromium at 390 px on three scenes; unverified on a physical iPhone. Rollback: `ccde801`.

## Updates show on next open, 18 December 2026 (Claude)

The service worker now asks the server whether pages, scripts and styles changed every time the app opens (pictures excluded, so they stay fast). Before, GitHub Pages let phones keep the old page for up to 10 minutes after a deploy. Cache `bloom-zen-v1-today-v2-20261218d`. Checked in Chromium: worker registers, takes control and sends revalidation requests. Unverified on a physical iPhone. Rollback: `9de2dd5`.

## Scenes look different on Today, 18 December 2026 (Claude)

Every scene now shows its own painting on Today and in the Rewards preview, in light and dark mode. Removed the separate night and day portrait pictures for Firefly footbridge, Little herb terrace and Seashell inlet (they all looked alike in dark mode). Dark mode only dims the picture slightly. The fallback day and night picture remains for when no scene applies. Cache `bloom-zen-v1-today-v2-20261218c`. Unverified on a physical iPhone. Rollback: `6dea3bb`.

## Rewards in one list and new scarf, 18 December 2026 (Claude)

Companion page now has one Rewards section instead of Wardrobe and Scenes tabs: one Next up card (outfits and scenes together, by XP), Outfits (tap to wear, two at a time), Today background (live preview of what Today shows, Always newest, No background, scene tiles) and a Coming up list. Old Milestones card and blank Newest and None tiles removed. Scene picture choice comes from one shared function (`rkSceneSrc`) used by Today and the preview. New knitted scarf art from ChatGPT placed on the 560 x 600 layer canvas, wraps the whole neck, face clear; thumbnail regenerated. Cache `bloom-zen-v1-today-v2-20261218b`.

Checked: Chromium at 390 px with made-up 1,740 XP data: wearing, replacing the oldest item, scene picks, Today background matches the preview, no page errors, `today-v2` passes. **Unverified:** physical iPhone; the old prize pop-ups (still installed, not seen on screen).

Rollback: `d8f4619`.

## Prize art, rest screen fix and archive, 18 December 2026 (Claude)

Prize pictures converted from PNG to WebP (97.1 MB to 9.9 MB, same size and look, quality 82); catalog, service worker and prize notes updated, 32 files. Rest countdown screen: returning to the app no longer leaves it half height with the background showing below. It now uses the live screen height unless the keyboard is open or the page is pinch zoomed, and re-checks 0.1, 0.4 and 1 second after returning. Cache `bloom-zen-v1-today-v2-20261218a`. Older status entries moved to PROJECT-STATUS-ARCHIVE.md.

**Unverified:** the half screen fix on a physical iPhone (cannot reproduce backgrounding in a desktop browser). Stale Training Camp tests still fail at the old Today selector; not repaired.

Rollback: `117803c7ead2d2f79971592c3e438255cd6e7370`.

## Today rebuild and portrait scenes, 10 December 2026 (Claude)

Owner asked for the Today rebuild, testing, fixes, new art via ChatGPT and deployment without further input. Today is now one quest card (knee plan first when active, resume, done, paused states), one Level bar into Journey, one wedding chip and Kind to self open, over a full-page portrait scene. Bottom bar is Today, Food, Train, Looks; More moved to the header. New art `assets/today/` (footbridge default, s08 Little herb terrace, s09 Seashell inlet, day and night); other scenes still use their landscape files. Fixed: developer note showing on the edamame recipe, doubled tab rows on meal entry. Cache `bloom-zen-v1-today-v2-20261210c` (includes a wide-screen layout follow-up).

Checked: `tests/today-v2.cjs` (320, 390, 1280), `smoke.js`, and recipe-entry, food-focused, everyday-library run on Chromium (WebKit unavailable). **Not updated:** tests that drive the old Training Camp card on Today (guided-training, training-camp-integrated/journey, training-flex, workout-review, wedding-quest, ux-audit, personal-moments, living-story, iphone, mobile-walkthrough) now fail at that selector. iphone and mobile-walkthrough also failed before this change. With the new Today switched off, they matched the previous baseline apart from the moved More button. Physical iPhone, live sync and AI reads unverified.

Rollback: `d1acba9b85601592eb1ea15d3dbc6fd483226bda`. Restore application files in a forward commit with a new cache name; keep saved data.

## Production deployment authorised and verified, 9 December 2026

The owner explicitly requested Deploy after being told that final physical iPhone, live authenticated AI extraction and account-sync acceptance remained unverified. Production `main` advanced without force from `7a07354603224564e6bf16b0ff7b41d0451f370b` to the tested staging head `e47b57cb0a0707b5301020ae092c8daa359fed72` (application `e812b21`; the final commit changes documentation only). GitHub Pages [build and deployment](https://github.com/nightangle-hub/Level-up/actions/runs/48124298599) succeeded. The live app is [RaiKiba](https://nightangle-hub.github.io/Level-up/).

Post-deployment verification compared 31 public files byte for byte against Git objects, including the HTML, worker, training scripts, Food scripts, private/sync scripts, Lantern illustration and all 18 Everyday pictures. Fresh disposable WebKit contexts checked Today, the 13-card Everyday collection, recipe artwork and Back in both themes with no page errors or horizontal overflow. Actual public dark Today and light recipe renders were inspected. Evidence is retained locally under ignored `research_notes/production-e47b57c/`. External service requests and service workers were blocked in these browser checks; no personal account or saved records were used. Existing staging offline-upgrade and privacy regressions passed before deployment; live sync, authenticated AI and physical iPhone acceptance remain unverified.

Rollback reference: `7a07354603224564e6bf16b0ff7b41d0451f370b`. Restore its application files in a forward commit and assign a fresh service-worker cache name. Keep browser saves, account records and added progression fields; do not clear storage or rewrite branch history. The release already includes the new `everyday-library-20261209a` cache version. Earlier Production unchanged statements below describe the historical staging state, not the current release.

## Everyday meals in the main collection, 9 December 2026

The owner requested Everyday meals in the shared recipe list, matching pictures and fewer similar recipes. The 18 built-in Everyday dishes now use canonical saved recipes and the same native cooking/editing/shopping path. Five curated pairs share collection cards, giving 13 main Everyday cards; optional Variations retain distinct ingredients and methods. Edited versions stay independently visible. An Everyday filter and existing recipe search sit inside optional filters. Long groups reveal more recipes on demand. The separate Food tools entry is removed. One-time integration skips existing matches and respects subsequent deletion. All 18 new illustrations are additive; original artwork remains unchanged. [Implementation, evidence, art prompts and limitations](reports/Everyday%20recipe%20collection.md).

Verified and privately published: app `e812b21` passed all four [CI jobs](https://github.com/nightangle-hub/Level-up/actions/runs/48116353713), after an installer-only iPhone retry. Final artifact `16194966726` matched SHA-256 `1972d25215f0226d4bfaeea26e7da768b8a60ed8fc60b7e8ff3ae2040548a03e`; actual collection, narrow recipe and artwork renders were inspected. The [private iPhone preview](https://raikiba-iphone-staging-20261208.gameropzd.chatgpt.site/) serves hosted source `15a5aab`, deployment `appgdep_6b183d04969481918103df3c1d20b44f` succeeded. Local six-combination and exact-package checks passed, including existing data/photos, workout correction, Looks privacy and Lantern. Physical iPhone and live authenticated AI acceptance remain open. Production main remains `7a07354`. Rollback: revert `e812b21` and `2e4ea13` together on staging.

## Unified recipe entry and meal ideas, 9 December 2026

Verified and published: app `140416a` passed all four [CI jobs](https://github.com/nightangle-hub/Level-up/actions/runs/48082457443). All twelve integrated scripts also passed locally after the CI browser installation delay. Downloaded artifact `16175944158` matched SHA-256 `a17b27a4d00debf4e339ecd69db2b4c92bfae701bcfc7b100afb883a9e2b8d7f`; actual filter, Add a recipe and review renders were inspected. The [private iPhone preview](https://raikiba-iphone-staging-20261208.gameropzd.chatgpt.site) now serves hosted source `b942085`, deployment `appgdep_6b181640a0088191a4f34f13c0ecb0c0` succeeded. Exact-package entry, Food/sample preservation, workout correction, Looks privacy and Lantern checks passed. AI response tests are local mocks; live authenticated extraction/OCR and physical iPhone acceptance are not claimed. Production main remains `7a07354`. Rollback: revert `140416a` on staging.

The owner approved proceeding and testing after supplying actual ChatGPT search output showing pantry fixation, repetitive ideas and weak source attribution. Two entry choices now share one recipe review: Get meal ideas and Add a recipe. Copy uses current fields; pantry use is optional and includes quantities. Text, photo AI and manual input share the existing save path, with draft retention across navigation, optional artwork/tags, duplicate warnings and account-transition clearing. Filter spacing and stable action placement are corrected. A known identical sample twin is consolidated only in the synthetic browse presentation; records and references remain intact. [Implementation, evidence and limitations](reports/Recipe%20entry%20and%20meal%20ideas.md). Verification and private staging preview publication are complete. Production is unchanged.

## Archive
Entries older than 9 December 2026 moved to PROJECT-STATUS-ARCHIVE.md (nothing deleted).

## Scope and authority
- 18 Dec 2026: Journey clarified (Chapters from training days vs Level rewards from XP), visible counting rules, session type hint, 'Your last sessions' list with why each did or did not count, and a chapter progress panel on the workout summary. Today gets a taller scene window and a View scene button that hides the cards. Cache g.
- 18 Dec 2026: Tall portrait scene art (20 scenes, 1290x2796) replaces the stretched landscape paintings on Today and the Rewards preview; header scrim strengthened for light and dark mode (worst contrast 4.3:1 on r03, rest 4.5:1 or better). Cache bumped to 20261218f.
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
