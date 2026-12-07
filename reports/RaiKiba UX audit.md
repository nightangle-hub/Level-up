# RaiKiba UX audit — original-first, end to end

8 December 2026. Baseline: preceding staging `cf56c91`, plus the recovered original `c2c2375`. Synthetic browser evidence only. Production remains unchanged.

## What works

The original exercise picture, large rep controls, single Done action and ring rest timer remain the strongest part of RaiKiba. They keep the decision and action together. Original paper/forest colours, Lora headings, food photography and interactive Moss still provide a consistent visual base. Native Food and Looks remain independently accessible. Their on-screen Back controls preserve food filters and restore the originating Looks control. Native records, XP limits, undo, backup, earned chapter receipts and privacy boundaries remain authoritative.

The previous iteration's artwork-led Today is a clearer invitation than the stacked Camp/Wedding/care dashboard. It needs no additional introduction or compulsory storyline navigation. The primary action remains available on the tested narrow phone. The original weekly care controls remain together on their own optional screen.

## What did not work, and what changed

| Finding | Fix |
|---|---|
| Journey repeated the current chapter twice and the latest reward three times | One current chapter, one upcoming chapter; earned chapters live in one optional collection |
| Development repeated its heading and presented five comparison blocks at once | One title and one comparison; other movements and methodology expand on demand |
| Earlier chapter rewards could not be opened individually | Every earned collection entry opens its actual milestone; unearned IDs cannot fabricate a reward |
| A single last-seen animation key caused automatic celebrations to repeat after switching surfaces | A per-tab set remembers each receipt/surface; explicit Replay still works and awards nothing |
| Home workouts lacked a clear skip action or previous-movement action; the final gym exercise could not be skipped | Skip/Replace sit beside the set label; Previous uses the familiar top-left Back position after the first movement |
| Replacements would earn ordinary XP but fail Home's exact-name Camp qualification | Canonical home set records now identify the slot they fill while retaining the actual exercise name; completed substitutions count toward the session |
| Returning from a partial home session could look like restarting | Today offers Review session and shows the actual recorded count; the summary makes skipped exercises visible and revisitable |

Skip does not create a training log or XP. Replace opens a focused chooser using the existing exercise library or a custom name. Logging the replacement creates one normal set. A hold uses seconds, and its development comparison also displays seconds. Changing an already recorded exercise requires undo first; the app does not rewrite history by relabelling it. Duplicate exercise names within a session are rejected. One repeated exercise cannot fill all three home slots to manufacture a Camp day.

Gym replacements stay in the existing workout draft and use its original completion and XP rules. A partial gym workout retains the sets actually recorded. Home skip/replacement choices are tab-local drafts, survive reload in that tab and clear on account sign-in/sign-out. Performed sets and earned progress continue through normal save, sync and backup. No second activity ledger or replacement XP bonus was introduced.

## Measured scrolling

Measured on the same synthetic nine-training-day record, default text size, with optional sections closed. Values are vertical pixels beyond the viewport, not a guarantee for every user's text size or data.

| Screen | 320 × 650 before → after | 390 × 844 before → after | 430 × 932 before → after |
|---|---:|---:|---:|
| Journey | 982 → 361 | 718 → 97 | 630 → 0 |
| Development | 761 → 69 | 510 → 0 | 422 → 0 |

At 390 px, Journey's default scrolling falls by about 86%; development fits without scrolling. The 320 px layout deliberately retains some scrolling rather than shrink text or crowd controls. A small amount of excess Today bottom padding was removed while retaining clearance above fixed navigation.

Skip and Replace were initially placed below the set card during development. Visual inspection found that position too close to the fixed navigation on the shortest phone. The final layout puts them within the set header, grouping secondary set actions together. Previous occupies the existing top-left location. There is still one large primary action. Tests require Skip to be at least 44 px high, above navigation and unobscured at its centre. The original exercise artwork is preserved; custom movements without artwork do not receive a fabricated or empty illustration frame.

## End-to-end verification

1. Today → original home exercise → Skip → Previous → open/cancel Replace → choose alternatives → record actual seconds/reps → finish → real XP and Camp progress. Three substituted sessions can earn Dawn Mark once.
2. Skip one movement → reload → resume the correct movement → finish a partial session → Review session → revisit the skipped movement. Partial completion reports only actual XP; recording the remaining movement completes the same session without duplicate logs.
3. Train → original gym workspace → replace an exercise → record sets → reload/resume → skip remaining exercises, including the last → review → finish a truthful partial workout. Recorded names and XP remain correct.
4. Today → Journey → an earlier earned milestone → Back → development → Back. Reopening a milestone does not duplicate its automatic reveal or earned receipt. Explicit Replay remains available.
5. Food → filter → recipe → Back retains the filter. Looks → morning routine → Back restores focus to Morning. Existing broader regressions cover receipts, shopping, routine completion, recovery, sleep, seasonal rollover, privacy, sync conflicts, backup and offline saving.

`tests/ux-audit.cjs` runs eight width/theme combinations and captures matched before/after screens. `tests/training-flex.cjs` runs six combinations and verifies actual home/gym interactions, substitution identity, skip honesty, previous/Back and reload. Existing illustrated workout/timer, integrated, fifteen-day progression, smoke and seasonal/privacy/offline checks remain required. All shipped asset and prize files remain unchanged.

## What remains limited

Later crests and chapter atmospheres remain modest cosmetic rewards. They demonstrate continuity, not a deep training curriculum or proven long-term motivation. Substitution credit is a product rule, not a claim that two different exercises are physiologically equivalent or appropriate for a medical condition. Users choose a movement they know; existing rehab guidance remains available.

Optional home slot metadata and gym replacement mappings preserve actual records and the existing schema version. Old completed records remain valid. An older client can display actual logged exercise names but does not understand the new draft/qualification behaviour; do not use an older renderer to resume a substituted gym draft. This remains staging work, with no owner account records used for testing.

The audit verifies the application's on-screen Back controls and Previous actions. The original router does not integrate browser/OS Back with its view stack; the on-screen arrow is the supported within-app path. Browser-history integration remains a separate improvement. Physical iPhone gestures, keyboard/OS overlays, live backend acceptance and representative receipt recognition are not newly certified by these browser checks. Long names and enlarged text are allowed to reflow and scroll; forcing every possible case into one fixed screen would undermine the owner's brief.

## Final render inspection and published evidence

App commit `2a36353` passed the integrated walkthrough, regression and smoke jobs in [run 47878567169](https://github.com/nightangle-hub/Level-up/actions/runs/47878567169). Downloaded artifact `16084569392` matches SHA-256 `32126b7bd62e9efec7be67872b14b385cd15ba44f4989c884802002661aae88a`. Inspected the actual 320 px original workout controls and 390 px replacement, partial summary, Journey and development renders. The short workout has one dominant Done action, legible secondary controls and clearance above navigation. Development is substantially calmer. Journey still contains fairly long chapter names and explanatory text; its later chapter rewards remain visually modest. This is an improvement in composition and flexibility, not proof of a fully realised RPG experience. A substituted hold deliberately starts without a prescribed duration; entering one's own value is required, and that empty field could benefit from a small contextual prompt in a future usability pass.

## New ideas worth keeping small

- **Favourite replacement:** an explicit optional choice to reuse a familiar swap in future sessions. Do not silently turn a one-day replacement into a permanent programme change.
- **A quiet personal milestone:** celebrate an existing, legitimately recorded personal best once, using original Moss/XP feedback. Do not add another XP source or a new dashboard counter.
- **Richer chapter moments:** use a short earned story vignette or existing unlocked artwork at major milestones, on its own screen. A well-composed moment is more valuable than additional permanent boxes.

These are ideas, not features claimed as implemented. The recommendation is to keep the original aesthetic and interaction model, retain the tested functional improvements, and gather physical-device and owner visual acceptance in staging before any production decision.
