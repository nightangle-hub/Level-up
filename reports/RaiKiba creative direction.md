# RaiKiba creative direction — Living story

8 December 2026. Staging design decision and self-audit. Production remains unchanged.

## Decision

Develop **Living story**, the hybrid direction: the original RaiKiba's warm, practical interaction language, with a stronger illustrated world, visible chapter continuity and dedicated milestone celebrations. Keep the five native navigation destinations. Make the game layer respond to real activity rather than demand another log.

This is a substantial change to composition and information architecture. It is not a new exercise prescription, an XP rebalance or a claim of proven long-term engagement.

## Recovering the original

Recovered and ran `c2c2375` from repository history, before Training Camp and Wedding Ready were layered over Today. This is a defensible mature original benchmark, rather than the earliest incomplete prototype. Also ran the immediately preceding staging revision `51ba9cb` for comparison. Both run on disposable localhost origins with synthetic records and external connections blocked. Historical source snapshots stay outside tracked files and outside the evidence artifact.

Actual interactions inspected: native four-exercise Foundation workout, all three sets per exercise, original ring rest timer and extension/skip, set XP, finish feedback, recipe and food images, private Looks guide, care toggle, offline controls and Moss's controls/rewards. The original artwork, public/private boundaries and navigation were inspected rather than inferred from a screenshot alone.

The original Today used a single visual rhythm: small Level strip, rounded This week summary, generous separation before the care grid. Train placed the exercise illustration next to its name and target, with the rep controls directly above Done. The timer replaced attention briefly instead of creating another permanent panel. Food photographs occupied a useful proportion of the screen; mood filters and tools had distinct weights. Looks offered independently accessible routines and guides. Moss supplied emotional character without requiring a conversation or task sequence.

The preceding staging lost that hierarchy: the dark Camp rectangle, welcome line, Wedding Ready heading, second level indicator, recommendation card, chapter tally, day plan and care disclosure occupied one vertical stack. Its vector studio was visually weak beside the original painted assets. Preserving all requirements as simultaneous UI had produced the wrong result.

Evidence: `creative-review/original-*.png`, `creative-review/prior-creative-*.png`, and `creative-review/current-*.png`. The original timer, workout XP and completion captures come from interactions with historical code. Private Looks photographs are deliberately absent; the owner previously signed in personally and confirmed **“Pictures appear.”** That observation is separate from synthetic loader tests.

## Research and transferable lessons

Apple's 2024 Design Awards recognise Bears Gratitude for its welcoming characters and Gentler Streak for supporting fitness through a compassionate approach. These are useful precedents for warmth and appropriate feedback, not evidence that adding a mascot will improve retention. Preserve Moss and make achievement feel personal. [Apple's award announcement](https://www.apple.com/newsroom/2024/06/apple-announces-winners-of-the-2024-apple-design-awards/).

Samsung's Korean design work separates viewing from touching and advocates concise, focused content. Transfer the hierarchy and comfortable reach, rather than interpreting “Korean-inspired” as decorative Korean text or neon borders. [One Thought, One UI](https://design.samsung.com/global/contents/one-ui/).

Devsisters describes CookieRun: Kingdom through expanding a home, exploring a world and growing together. The relevant lesson is that a reward can change one's relationship with a place, not merely increment a counter. RaiKiba already owns painted places and a wardrobe worth revealing. [Constructing the Kingdom](https://www.devsisters.com/en/stories/story/highlights-behind-crk-1).

Netmarble's October 2026 Solo Leveling: ARISE update links new story chapters with growth, collection and new challenges. Borrow visible continuity, earned identity and anticipation. A health companion should not borrow combat power claims, mandatory daily gates, monetised scarcity or escalating physical demands. [BEYOND update](https://ch.netmarble.com/Eng/Games/Detail?bbs_code=1018&post_seq=7100&post_tag=Solo+Leveling%3A+ARISE).

These are primary design/product references, not controlled studies or a claim that RaiKiba matches an award winner. No third-party artwork was copied into the application.

## Three distinct explorations

Open `design-directions.html` on the sample preview. These are explicitly labelled composition studies with synthetic progress, not three completed applications. Actual native journeys are demonstrated in the implemented direction.

| Direction | Composition and interaction approach | Strength | Cost |
|---|---|---|---|
| Original evolution | Paper editorial layout, text-led action, intimate Moss vignette, direct native entry | Familiar, quiet and efficient | Weak sense of a growing world |
| Hunter world | Edge-to-edge dark environment, system typography, large quest command and numbered route | Strong RPG identity and anticipation | Atmosphere competes with care; major stylistic break from food/Looks |
| Living story | Framed painted environment, original type and controls, one main action; separate path and celebration screens | Art-led immersion with familiar behaviour | Weekly care takes one intentional tap; less dramatic than the Hunter study |

The implemented hybrid shortens the study's artwork region so the real action remains visible on a 320 × 650 screen. It uses actual XP-selected artwork where available. Before the first scene unlock, the first place is clearly labelled as a **preview at its existing XP threshold**. A preview never grants ownership or changes the scene catalog. Choosing None still removes scene artwork. Moss remains interactive in the header, rather than being duplicated as another large mascot on Today.

## Critical comparison

Scores are professional judgments from these renders and interactions, **not user-study results**. Five is best; cognitive load scores mean ease of understanding.

| Experience | Visual appeal | Cognitive load | Efficiency | Motivation | Flexibility | Consistency |
|---|---:|---:|---:|---:|---:|---:|
| Original benchmark | 4 | 5 | 5 | 3 | 5 | 5 |
| Original evolution | 4 | 5 | 5 | 3 | 5 | 5 |
| Hunter world | 4 | 3 | 3 | 5 | 3 | 2 |
| Living story | 5 | 4 | 4 | 4 | 5 | 5 |

The hybrid wins on the owner's combined brief, rather than on every dimension. The original remains the efficiency benchmark. The RPG direction wins theatrical immersion. The hybrid accepts an extra tap for care to keep Today purposeful while retaining independent access to all native features. Its motivational advantage is a design hypothesis; the observable improvements are hierarchy, artwork use, clearer chapter relationships and working feedback.

## Design system and blueprint reconciliation

The spacing pass uses a shared 4/8/12/16/24/32 px rhythm for the new chapter surfaces. Artwork, XP, title, primary action, progress, support and utility rows share one column. Journey's heading and path share the same column as well. Rendered bounding-box checks enforce these relationships at all eight size/theme combinations. The desktop audit caught auto margins shrinking different sections to different widths; the final layout uses one explicit reading width instead. Original exercise and recipe controls retain their established proportions.

1. **One screen, one purpose.** Today is the current invitation. Train is the familiar exercise workspace. Food and Looks retain their native flows. Journey is the chapter path. A milestone gets its own celebration screen. Weekly care and seasonal guidance are independent optional destinations.
2. **Artwork earns space.** Use the existing painted worlds, exercise illustrations and food photography. Keep text off detailed artwork. Use original warm paper/forest theme tokens, Lora display type, comfortable native controls, fine separators and intentional whitespace. Avoid adding a card around every section.
3. **Game depth lives in consequences.** Real logs advance chapters; Dawn opens Control & balance. Later milestones earn titles, seals and selectable chapter atmospheres. Original XP continues to unlock painted places and Moss wardrobe. The two systems retain their existing eligibility and XP boundaries.
4. **Continuity without punishment.** Chapters continue beyond Dawn, Lantern and Starlight into six-day practice arcs with rotating themes and two session types. Your development compares actual first sets on separate days at the same recorded load. Breaks and corrections preserve earned receipts. No automatic harder prescription, fake strength score or duplicate logging.
5. **Progressive disclosure preserves freedom.** The latest owner instruction supersedes the earlier demand that weekly care be visible below Today by default. Preserve those controls and styling on their own screen. Seasonal XP, sleep, focus and guidance remain functional, but no longer compete on Today. Do not convert “preserve” into “display everything.”

Chapter atmosphere is an optional device preference. It changes lighting treatment, not scene ownership, training records or XP. Existing earned seals and titles remain available after correction and absence. Original photos, media, prize files and canonical save schemas are unchanged.

## Functional and visual evidence

`tests/living-story.cjs` captures Today, care, Food, recipe, Looks, private guide, routine, Train, exercise, reward, Journey and development at 320, 390, 430 and 1440 px in both themes. It requires one primary Today action, a reachable action on narrow phones, no competing care/seasonal dashboard, native meal and routine completion, preserved privacy gates, accessible reward continuation, reduced motion, working atmosphere selection, unchanged earned receipts/XP and respect for the None scene preference.

The original-workout suite still checks the ring timer's actual expiry, +15 seconds, Skip, rep steppers, double-submit protection, undo, reload/resume, actual XP and happy completion. The fifteen-day native journey checks four milestones across six width/theme combinations, plus corrections, backup, seasonal rollover, recovery and further practice. Existing seasonal, encrypted-note, sync isolation, sign-out and offline-upgrade regressions follow the new real navigation routes; their eligibility assertions remain intact.

`living-story-review/` contains current mobile evidence; `creative-review/` contains the original/staging comparison and the three studies; `camp-progression-review/` contains continuation; `clean-training-review/restored-workout-demo.webm` shows the original timer and XP in real time. The staging CI publishes these together. Account-capable personal staging is separate from these isolated sample origins.

## Self-audit and critique

**Found and corrected during review:** oversized celebration competing with Journey; time-based seasonal refresh skipping the new screen; guided routines returning to the wrong destination; missing seasonal rollover while viewing details; lost weekly-card styling; duplicate mascot when scene artwork is disabled. The smoke server also needed the correct stylesheet MIME type and the test needed to wait for the asynchronously injected XP strip. Those harness corrections do not substitute for inspecting real screenshots.

**What is still limited:** Lantern/Starlight atmospheres are subtle presentation rewards, not elaborate newly illustrated rooms. Later crests are intentionally small and repeat their visual vocabulary. Their themes and recorded-development links provide continuity, but do not constitute a deep training curriculum or prove that the owner will want to return for months. Food and Looks remain recognisably the original app; the cohesive decision is to preserve their successful compositions rather than reskin every control. This is a warm game-world interpretation, not a literal Solo Leveling clone.

**Recommendation:** retain in staging for owner visual review and real-device interaction acceptance. Technical success supports data/function preservation; it does not establish visual acceptance, comfortable touch use on a physical iPhone, or long-term motivation. Real receipt recognition and live backend behaviour are not newly certified by synthetic tests. Keep production unchanged. If the owner finds the hybrid too gentle, the Hunter study is a concrete alternative to assess, not an assumption that this design must be accepted.

Rollback: restore presentation files from `51ba9cb` in a forward staging change, with a fresh worker cache name. Do not roll back records, earned progression or the existing private-media safeguards.
