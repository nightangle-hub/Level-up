# Workout review composition — 8 December 2026

## Owner photographs: retain and improve

Keep the original forest green/parchment palette, serif heading, rounded exercise rows, clear set counts, direct return to an exercise, original instructional illustrations, native rep controls and ring rest timer. The review remains an overview of the workout; the canonical record editor remains the place for correcting performed sets.

The photographs expose a very tall inline exercise form, an unnecessary custom-name field for a known exercise, repeated explanatory copy and a save panel covering the controls. They also show a plan title competing with Moss in the header. These are composition and interaction problems, not reasons to replace the original artwork.

## Implemented in staging

- One compact overview: honest active-set counts, readable amounts/loads, existing XP line and a primary Finish action when sets exist. Additional sets beyond the prescribed three are counted as actual sets. Finish is in normal document flow, before optional tools; no covering save panel.
- One dedicated Add screen: native exercise library, original uncropped artwork, a conditional custom-name/time field and one action. Selecting a planned movement opens its existing guide. Selecting a new movement adds a plan item; only recording a performed set earns applicable XP. The original allowance and cap are unchanged.
- Edit recorded sets opens the existing canonical editor, preserving IDs, dates, undo/restore and XP correction behavior. Optional cardio is collapsed. Continue later remains available once. The plan context sits beneath the title, away from Moss.
- Fixed a disclosure-restoration defect: exercise and review share a route, so the old generic restoration could transfer open Tips/Options state into unrelated review panels. Distinct workout surfaces now prevent that transfer while retaining position restoration within the same surface.

## Visual and functional evidence

`node tests/review-composition.cjs` renders before/after from baseline `7010dbad58f83489f95dfa07605b7af943031f38`, in the same synthetic fixture, at 320 × 650, 390 × 844 and 1440 × 1000 in both themes. Output: `review-composition-evidence/`.

| Entry through exercise Options → Review | Before: extra page height | After: extra page height |
| --- | ---: | ---: |
| 320 × 650 | 904 px | 164 px |
| 390 × 844 | 777 px | 0 px |
| 1440 × 1000 | 721 px | 0 px |

These measurements describe this entry path, including the preceding disclosure-restoration defect, rather than every possible old review state. The illustration chooser needs 113 px extra height at 320 × 650 and none at the two larger sizes. A partially recorded workout with extra movements can need scrolling; text and tap targets are not compressed to force an arbitrary one-screen fit.

Checks cover open Tips → Review without expanded cardio, back/cancel with preserved cardio draft, existing movement selection without duplication, new movement selection without XP, original guided recording, custom timed movement, horizontal overflow and unobscured primary actions. The existing workout-review suite covers extra sets, canonical edits/removal/restoration, date corrections, reload, legacy records and capped XP. The smoke suite covers native features and workout completion. Screenshots of overview, chooser and partial completion were inspected at phone sizes; automated checks alone are not visual acceptance.

## Remaining critique

The native exercise selector is efficient and familiar but less discoverable than a searchable library; retain it until real library use demonstrates friction. Long custom sessions naturally scroll. A future compact performed/planned filter could help, but hiding unfinished exercises by default would make this review less trustworthy. Physical iPhone, keyboard and VoiceOver acceptance remain open. No new reward or XP policy is introduced by this refinement. Production is unchanged.


## Published verification and rollback

Staging app revision `fe8979b665a38396515291ddaf9cd7aa65817c39` passed all three [GitHub Actions jobs](https://github.com/nightangle-hub/Level-up/actions/runs/48003196739): integrated walkthrough, smoke and privacy/offline regression. Artifact `16141658183` was downloaded and verified against SHA-256 `220ba3d65da0bb6b9fec043c1750164cb1f5ac09fb84aed71543f49e6c11da8e`. Its actual 390 px light partial overview, dark exercise chooser and 320 px dark overview were inspected. The short-phone overview retains normal scrolling; the finish action and chooser controls remain unobscured. A supplementary local six-combination check explicitly verified open exercise Tips → Review does not expand cardio.

A fresh synthetic-only preview is available at `http://127.0.0.1:49489/?scene=focus` while its local process is running. Open Train → Start workout → Options → Review and finish. It cannot connect to the owner's account. Production main was verified unchanged at `7a07354603224564e6bf16b0ff7b41d0451f370b`. To roll back this refinement on staging, revert `fe8979b`; the preceding app is `7010dba`. Production release and physical-phone acceptance remain unapproved/unverified.
