# Recipe entry and meal ideas — 9 December 2026

## Experience

Get meal ideas builds a current request for ChatGPT. Add a recipe accepts a complete pasted recipe, optional AI reading from text/photo, or manual entry. All lead to the same editable review and existing Save recipe operation. There is no second recipe ledger. Name, servings, ingredients and method come first; picture, tags, notes and update destination are optional details. The native picture upload/prompt, source revision and existing artwork remain available.

The Food action row remains in place while filters expand underneath. Chips have 12 px clearance from the divider, without the previous stacked bottom margins. Food tools no longer repeats New recipe. The familiar palette, photography, Moss and type are preserved.

## Search and extraction review

The owner's pasted real ChatGPT conversation showed repeated tofu/broccoli/rice variations despite requests for broader ideas. The old stock-first/two-purchases rule was too restrictive, and broad platform demands did not establish verified recipe links. The new prompt explores different main ingredients and formats, requests direct accessible recipe URLs, distinguishes adaptations, and requires honest total prep/cooking time. Use what I have is opt-in and includes known quantities. Additional instructions are separate from the generated text; changing a style cannot erase them. Copy reads the current form, without Update prompt.

Local contract probes found and corrected a lost leading Time line, nonnumeric servings such as 1–2, and discarded AI metadata when provided. The adapter retains original spoon/optional ingredient wording, useful notes, source, duration, storage and uncertainty. A response may populate review only while its original source form and pasted text still match. Navigation/account changes cancel or reject stale results. Nothing is saved by extraction alone.

Live AI limitations: browser and desktop control tools repeatedly returned Transport closed. The supplied ChatGPT output is real evidence; fresh ChatGPT searches and authenticated in-app text/photo extraction were not executed. The private preview deliberately blocks external account/service calls. Automated AI success, photo transport, rate-limit and late-result tests use explicitly local mocked responses. They verify client behaviour, not model accuracy, OCR quality, backend retention policy, source validity or taste. Do not describe these as live AI acceptance.

## Drafts and duplicates

Pasted text and manual drafts survive mode/tab/Back navigation in memory during the visit. Drafts and image state clear on sign-in/sign-out. Reload persistence is not promised. An exact recipe-content match produces an inline choice to open the existing record or deliberately save a separate version. No existing personal record is deleted or merged. Prepared recipes also compare content before automatic initial addition.

The complete synthetic sample carries its original draft key. For already seeded samples only, the known identical garlic-bowl twin is displayed once in Food; both saved IDs and references remain intact. Different recipes sharing a picture are not merged. This is not an automatic account deduplication migration.

## Evidence and critique

`tests/recipe-entry.cjs` covers six WebKit viewport/theme combinations (375 × 667, 390 × 844, 430 × 932), current copied requests, quantities, extra-instruction retention, pasted/manual drafts, parse/review/save, duplicate warning/explicit separate save, mocked AI text and photo transport, metadata, rate limiting, in-flight navigation and account clearing. Screenshots and evidence are in `recipe-entry-review/`. Existing Food, smoke, privacy/backup/offline and integrated iPhone suites remain required.

What works: one source field, one review/save path, calmer field order and optional supporting controls. There is less duplicated navigation and no stale Update prompt step. Remaining limits: a full recipe editor still scrolls; live AI/OCR accuracy and real-source quality remain acceptance work. Reading a photo requires sign-in in the real app and explicit AI use. The isolated private preview cannot exercise that account path. Do not add automatic AI submission or silently merge old records to hide this distinction.

## Release state

Staging verification/publication pending. Production main remains `7a07354603224564e6bf16b0ff7b41d0451f370b`. Previous app `ad26100`; previous hosted source `37610fb04aa29a19dcd332be233624fa27d2951f`. Roll back the unified entry change on staging to restore the preceding presentation; records remain compatible.
