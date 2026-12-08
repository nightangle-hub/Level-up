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

Verified and privately published: app `e812b21a814c8b074058d018ec6a055d962da158` passed all four [CI jobs](https://github.com/nightangle-hub/Level-up/actions/runs/48116353713), including the final personalised-art preservation guard. The iPhone job needed an installer-only retry before its tests ran successfully. The preceding integration also passed all four jobs in run `48114981725`. Local six-combination Food, entry and Everyday checks and existing smoke/privacy/offline regressions passed.

Downloaded final iPhone artifact `16194966726` matched SHA-256 `1972d25215f0226d4bfaeea26e7da768b8a60ed8fc60b7e8ff3ae2040548a03e`. Its actual dark collection, narrow light recipe and full artwork contact sheet were inspected. The collection retains the original typography, Moss and colours; filters remain optional. On the short phone the recipe continues below the fold, so this is a focused recipe page rather than a claim of zero scrolling.

The [existing private iPhone preview](https://raikiba-iphone-staging-20261208.gameropzd.chatgpt.site/) now serves source `15a5aab609c43c7de0791d27b63ba8d7b73d965f`; deployment `appgdep_6b183d04969481918103df3c1d20b44f` succeeded. Exact-package Everyday, recipe-entry, old sample/history preservation, workout correction, Looks privacy and Lantern checks passed with synthetic records. Live authenticated AI extraction and physical iPhone acceptance of this update remain unverified. The preview remains owner-only and account-isolated.

Production main remains `7a07354603224564e6bf16b0ff7b41d0451f370b`. Rollback: revert `e812b21` and `2e4ea13` together on staging; previous app `140416a`, previous private preview source `b942085099cfe75eeb1d7a4593ae019dac15ed6b`. Newly saved recipes remain ordinary compatible records.
