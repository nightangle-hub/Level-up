# Lantern Studio and workout review

8 December 2026. Staging only. Production remains unchanged.

## Owner's creative choice

Two mobile mockups were generated with the built-in image-generation tool: **Woodland Atelier**, a warm wooden studio, and **Moonlit Sanctuary**, an immersive lakeside pavilion. The owner preferred Woodland Atelier for its cosy Korean aesthetic and clean wording. The T-like emblem had no intended meaning: the generator had interpreted the old abstract lantern seal as a letter. The selected mockup and the new room illustration use a small sprout-and-flame motif instead. The in-app lantern seal was also redrawn as leaves and a flame.

The two mockups are saved locally in `../RaiKiba Lantern mockups/` relative to this checkout. The selected new illustration is `assets/chapters/lantern-studio-v1.png`. It is an addition; existing artwork, photos, prizes and Looks assets remain unchanged.

Final prompt briefs, using the existing screen and original Moss as references:

- **Woodland Atelier:** a complete portrait RaiKiba reward screen; warm parchment, forest-green text, readable serif headings, generous space; a hand-painted Korean-inspired wooden woodland studio, amber paper lanterns, open lattice window, plants, a clean practice floor and original happy Moss. Sparse copy: Lantern Studio / A warm place to return. / CHAPTER REWARD · EARNED / Use this atmosphere. No XP widgets, checklists, currencies, device frame or franchise characters.
- **Moonlit Sanctuary:** a meaningfully different composition, with an immersive open-air tree pavilion above a still lake at blue hour; warm floating lanterns, soft magical light, original Moss and a pale parchment lower shore for the same sparse controls. Painterly cosy fantasy, not combat imagery or a busy game HUD.
- **Selected emblem correction:** change only the angular/T-like lantern emblem to a delicate two-leaf sprout over a small flame; retain the mockup composition, exact copy, colours, spacing and Moss identity.
- **Shipped illustration:** generate the studio illustration alone in landscape 4:3, with no UI or text; Korean-inspired rounded timber beams, wooden lattice/hanji details, an open forest window, warm afternoon light, three amber paper lanterns, one small plant and teacup, a clean practice floor, and original Moss on a linen cushion. The central lantern has a botanical sprout/flame mark with no letters or enclosing polygon.

## Integrated Lantern Studio

The six-day home-training chapter still earns the same canonical `lantern` receipt. Its new reward screen presents the studio art, one short line and one atmosphere action. Replay and unlock details are optional. Selecting the atmosphere uses the earned studio art on Today; opening or equipping it adds no XP. The original XP scene collection and accessories remain separate. Selecting an original XP scene leaves the studio backdrop and restores the original scene choice; the studio remains earned and available to select again. The existing None preference is honoured. Existing earned receipts and unlock requirements are unchanged.

The original wordmark, typography, navigation, Moss header, workout illustrations, rep controls and ring timer remain the base. The studio uses a shorter composition on small phones rather than compressing the text or overlapping navigation.

## Canonical training review

Home completion and workout options link to **Review exercises / Review & edit** and **Add exercise**. Gym review also links to this same record editor. Train and the existing records route open **Workout history**, which exposes all recorded dates rather than the former twenty-entry limit.

Review groups sets under one exercise heading, with exercise XP shown once. Each set retains its actual amount, unit, optional load and its own Edit action. Add can record another movement or another set, including an extra set beyond the guided gym's three prescribed positions. Edits retain the original ID and timestamp instead of appending a second activity. Active gym values and replacement links are updated with the canonical record. Removing a linked active set frees its native position; restoring checks that position is still available. Removed records remain recoverable. Restoring a set undone in the original workout can reconnect its native draft position.

Date correction moves a home/gym workout as a group, and moves an independent custom record on its own. An occupied target workout date is rejected rather than silently merged. Old home records acquire their original slot link when a correction renames their movement. Actual matching prescribed movements count wherever they were recorded, including an additional set that remains after an earlier mistaken entry is removed. Unrelated extras do not automatically fill missing prescribed movements; different replacement movements retain explicit slot links. This avoids duplicated logging to preserve legitimate completion.

When the Add form finds the movement in another session on the same day, it offers the existing record first and requires an explicit confirmation that another set was performed before adding one. This protects the new review flow from accidental cross-session duplicate entry; it does not merge genuinely separate workouts.

## XP policy and preservation

The existing formula is retained: 10 exercise XP per distinct movement, up to three per gym workout; home and independent custom sets share a daily allowance of three. Additional sets remain in history without extra exercise XP. Existing mission, care and seasonal bonuses remain separate. This iteration does not introduce a global daily cap or retroactively reprice saved workouts.

The review breakdown matches those existing buckets and attributes credit to active canonical records. Removing one of four different movements lets the fourth retain available credit; removing another reduces the total. Correcting reps/load usually changes the record without changing XP. Moving dates or correcting an exercise name can change credit, and the editor reports the actual total delta after saving. Already earned chapter receipts remain preserved.

## Verification and limits

`tests/workout-review.cjs` covers pure domain rules and six width/theme combinations: four home movements, canonical edit, remove/restore, cap reassignment, active gym draft editing, extras, reload, all recorded dates, a correction older than twenty records, date-dependent XP recalculation, the warm studio, atmosphere selection, None and unchanged reward XP. The existing flexible workout, living-story, fifteen-day journey, privacy, backup and offline suites remain required. Published revision `15a636d` passed all three [CI jobs](https://github.com/nightangle-hub/Level-up/actions/runs/47978133678): integrated walkthrough, smoke and regression. Downloaded artifact `16130838359` matches SHA-256 `dafd8b0eed2627691509d1858649cfe5731c1412fb4da25613dd65163de6de32`. Actual 320/390 px studio renders, grouped gym review and home review were inspected; the fresh synthetic Train → Workout history → Review path was also rendered and inspected.

The generated mockups are visual concepts; the staging screens are actual HTML/CSS with the selected illustration. Physical iPhone keyboard/swipe behaviour and long-term motivation are not certified by Chromium checks. Original XP allowances remain distinct for legitimate gym workouts and home/custom activity; the new flow prevents accidental re-entry but is not an anti-cheat system. Training amounts are records, not a strength or medical assessment.
