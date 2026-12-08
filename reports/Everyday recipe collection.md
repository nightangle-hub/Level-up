# Everyday recipe collection — 9 December 2026

## Result

Everyday meals now belong to the main Food collection. The existing 18 dishes use the same saved-recipe IDs, review, cooking ledger, stock review, shopping and editing features as other recipes. There is no separate required Save and cook step. The optional Everyday filter and existing search make them easy to find. Food tools no longer repeats a separate collection entry. Older catalogue links remain compatible, while visible collection links select the shared filter.

Five intentionally curated pairs share cards: apple/banana oats, the chicken rice variants, salmon rice variants, tomato/legume pasta variants and lemon/white-bean bowl variants. This produces 13 Everyday cards, with related recipes under More → Variations. Cooking one variation records that actual recipe. A saved version whose name, ingredients or method has been personalised remains independently visible. Only three cards per large group show by default; More recipes reveals the remainder. Distinct dishes are not grouped just because both use rice or share a picture.

## Data and duplicate protection

`everydayLibraryV1` marks the completed one-time integration. Existing draft keys and matching content are reused; saved edits, photos, history, cooked records and stock are retained. Unmodified Everyday records without a picture receive their matching catalogue artwork. Personalised dishes are not assigned a potentially mismatched illustration; uploaded pictures and custom art stay authoritative. Once integrated, deleting a recipe does not cause it to return on the next load. This uses the existing JSON save/backup/sync payload and introduces no database migration or second ledger.

The existing duplicate-save notice now also detects close matches using ingredient identity and method overlap, with conservative thresholds and an explicit separate-version choice. This is a warning, not proof of identity. It never deletes or merges personal records. Catalogue integration reuses close matches instead of adding a second copy. Curated presentation families apply to unmodified built-in recipes; they are not a general automatic classifier for a personal collection.

## Pictures

Eighteen new square food illustrations were created with built-in image generation in the original sage/ivory editorial watercolour style. Each depicts its named dish and actual ingredient palette. All 18 were inspected together; mobile card and recipe renders were inspected separately. Original artwork was not replaced. Uploaded pictures retain priority.

Project assets: `assets/recipes/everyday-*-v1.jpg` (18 files, 512 × 512, about 1.36 MB combined). Original generated PNGs and the contact sheet remain in ignored local research files. The final prompt set and asset mapping are in [everyday-art-prompts.json](everyday-art-prompts.json). Illustrations communicate the dish; they are not photographs of a tested cooking result.

## Checks and self-critique

`tests/everyday-library.cjs` covers six WebKit viewport/theme combinations: 375 × 667, 390 × 844 and 430 × 932. It checks 18 browser-decodable pictures, 13 curated cards, the shared filter/search, optional variations and Back, one-time integration/repeat load, existing IDs and cooking records, uploaded picture/edit/history preservation, and deletion without resurrection. Existing Food, recipe-entry, smoke and privacy/offline regressions remain required. The iPhone artifact includes `everyday-library-review/`.

What works: one collection and one cooking workflow; pictures on cards and recipe pages; deliberate similarity handling without losing variants. Main limits: similarity matching is conservative, edited versions remain separate, and a larger recipe collection still needs searching or scrolling. The one-time addition can approach the existing 500-recipe limit; a failed guarded save must not partially integrate the catalogue. No claim of physical iPhone, real-account sync or kitchen testing is made from emulation.

## Release state

Staging verification/private preview publication pending. Production main remains `7a07354603224564e6bf16b0ff7b41d0451f370b`. Previous app `140416a`; previous private preview source `b942085099cfe75eeb1d7a4593ae019dac15ed6b`. Staging rollback restores the previous UI; newly saved recipes remain ordinary compatible records.
