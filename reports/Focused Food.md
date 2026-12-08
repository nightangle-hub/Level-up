# Focused Food — 8 December 2026

## Result and design decision

Food has one primary purpose at a time: choose a meal, read/cook its recipe, or manage food. The original photography, parchment/forest colours, serif headings, Moss and native navigation remain the visual base. Complete instructions may scroll; compressing eleven ingredients and four steps onto a phone would defeat readability.

The browse screen has three quiet entry points: optional Filter, New recipe and Food tools. Meal cards have one Open recipe action. Food tools retains native creation, shopping, stock, receipt, history, preferences, pantry and everyday-meal access. Recipe servings and explicit duration are visible. Ingredients and Method use plain sections, with shopping secondary beside Ingredients. Tags, feedback, edits, revisions and deletion remain under More.

Cooking commits once through the existing ledger, then stays on the recipe. The saved state appears near the top on return, exactly once, with View cooking record. Optional record review offers existing removal and ingredient review. Log another meal is a deliberate More action; genuine repeated meals remain possible. Ingredient review is optional and skippable, can be reopened during the current visit, and changes stock only on confirmation. Shopping Cancel preserves records and returns to the originating recipe. Confirming shopping removes the transient review screen from Back history.

## Correctness and preservation

Readiness and future `fromStock` qualification share the existing quantity-aware plan: every essential ingredient needs known, compatible and sufficient quantities. Fifty grams cannot satisfy a two-hundred-gram requirement. Unknown quantities stay unknown; this change adds no mass/volume conversions. Historical meal flags and earned progression are preserved. Automatic Quick tagging needs an explicit duration at most ten minutes; user-selected tags remain authoritative. Existing caps and reward amounts are unchanged.

The complete synthetic example reuses the existing eleven-ingredient, four-step garlic bowl with matching artwork, one-person servings and twenty-minute duration. The private hosted package may upgrade only its untouched, precisely matched old sample recipe, preserving that earlier version in recipe history. It preserves training, rewards, stock and personal edits. No personal recipe migration, schema change, real-account test, receipt upload or automatic stock deduction is included.

## Evidence and self-critique

`tests/food-focused.cjs` exercises six WebKit size/theme combinations: 375 × 667, 390 × 844 and 430 × 932. It covers actual touch journeys, sufficient/short/unknown/absent stock, historical-record preservation, optional tag editing, saved/repeat logs, shopping Cancel/Confirm/Back and optional ingredient review Skip/reopen/Confirm. Captures and machine-readable evidence are in the `food-focused-review/` artifact. Existing smoke and eight-combination iPhone checks also cover native features, keyboard/safe-area contracts and workout correction. These are emulated checks, not physical Safari or VoiceOver acceptance.

What works: the recipe is calm, artwork remains prominent, the next action follows the instructions, and recording a meal no longer forces administration. Browsing and management no longer compete. Known shortages cannot earn a stock bonus.

Remaining limits: complete recipes still require scrolling, and Food tools is another optional navigation step. Pantry coverage is conservative when spoon quantities cannot be compared with stored millilitres; quantity conversion needs a separately specified, tested change. Optional ingredient-review drafts are memory-only and do not survive reload; the saved meal survives, and normal stock editing remains available. Recipe-image correctness for user-selected art is not inferred. Physical-phone reading/cooking and real receipt accuracy remain acceptance checks.

Do not add a second cooking checklist or timer dashboard. A future optional step-at-a-time cooking view could be worthwhile if real use shows hands-free guidance is needed; it should reuse the same recipe and logging action rather than create a second meal ledger. It is not implemented here.

## Release state

Staging verification/publication pending. Production main remains `7a07354603224564e6bf16b0ff7b41d0451f370b`. Roll back the focused Food staging commit to restore the preceding Food presentation without altering records.
