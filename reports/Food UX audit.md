# Food audit — 8 December 2026

## Recommendation

Hold Food for a focused correction before go-live. Keep the existing photography, green/parchment palette, serif headings, editable personal recipes and guarded shopping/stock operations. Prioritise truthful pantry qualification and clear meal-record state alongside the recipe composition. This audit changes no application files, hosted preview, account records or production deployment.

## Scope and evidence

Audited the exact static package published in the private iPhone Site, source `ed6a26f013be29c03105a2ca9b672a3f63d439f2`, app `be42d5fcdc090a69934070da9cf379714af7e9df`. The owner's screenshot is physical-device evidence of the current recipe presentation. Reproductions used disposable WebKit touch contexts at 375 × 667, 390 × 844 and 430 × 932 in both themes. Safe-area dimensions were simulated. No live account or personal saved recipes were read or changed.

Evidence is in `food-audit-review/`: six Food/recipe viewport and full-page pairs, shopping review, cooking/stock review, new-recipe flow, a complete existing-library recipe comparison, and `evidence.json`. The audit exercised browsing, the recipe, shopping cancel/update/repeat, cooked logging, return/re-entry, stock-review skip and recipe creation entry. The complete-library renderer comparison used a disposable copy of the existing prepared recipe, not a claim that the user's personal recipe was rewritten. Receipt OCR accuracy and real account sync were not re-tested.

## Findings, ranked

| Priority | Finding | Evidence | Recommended correction |
| --- | --- | --- | --- |
| P1 | Pantry readiness and stock reward qualification disagree with known quantities. | With 50 g tofu available for a 200 g requirement, shopping correctly requests 150 g. Food still groups the dish under “You can make now”, with “Check quantity” beneath it. Logging the dish sets `fromStock: true`. The same issue is reproduced for broccoli and rice. `levelup-missions.js` uses that flag to count stock meals toward its existing bonus. | Use the existing quantity-aware plan consistently. Confirmed readiness requires sufficient, compatible, known quantities for every essential ingredient; separate shortages from unknown amounts. Assess stock qualification at logging time. Do not infer historical pantry availability from today's stock or silently rewrite old earned progression. |
| P1 | Logging is ambiguous on return. | “I cooked this” saves one meal before optional stock review; the review correctly states that it is saved. Browser Back returns to the recipe with the unchanged button. Tapping it again adds a second meal record. Immediate double-tap protection exists through route checks, but re-entry is not communicated. | Show an honest saved state and an obvious route to the existing cooking record/correction. Keep a deliberate “Log another meal” path for genuine repeats; do not impose one recipe per day. Do not duplicate the cooking ledger. |
| P1 | The preview dish is not a credible cooking example. | The screenshot fixture has three ingredient lines and one step. It names garlic, but lists no garlic; its image shows mushrooms and a glossy sauce, while its ingredients specify broccoli. The existing prepared garlic bowl has eleven ingredient lines and four steps, matching the picture much better. | Seed the preview with the complete existing recipe and matching stock/servings. Preserve the artwork. Do not bulk-rewrite personal recipes or mistake the fixture's single step for renderer truncation. |
| P2 | Editing and completion compete with reading the recipe. | Six editable tag controls consume 124 CSS px above Ingredients in all six captures. “Add to shopping list” and “I cooked this” appear before Ingredients and Method; at narrow width their heights differ because the shopping label wraps. The recipe's stored “2 servings” is absent from the visible page. | Recipe order: title, useful servings/time when known, photo, Ingredients, Method, one clear cooked action. Place shopping near Ingredients as a secondary action. Move tag editing alongside Edit under More. Keep useful selected tags only if they contribute to choosing the dish. |
| P2 | Navigation and entry hierarchy need simplification. | Shopping Cancel preserves data but returns to Shopping list, not the originating recipe. Food places four management tools and six mood controls before the first dish; the first Open recipe action reaches the bottom-navigation boundary on the tested phone. New recipe then presents another set of style controls and prompt-copy/update actions. | Cancel should return to its source with filters/position intact. Food's first purpose is choosing a meal; keep tools accessible but subordinate. Retain existing creation choices, with one active creation mode at a time. Do not add a dashboard or compulsory recipe sequence. |

Source touchpoints: `detailView('dinner')` readiness grouping; `recipe-cooked` classification; `levelup-missions.js` stock-meal gathering; `recipeTagsBlock`; the recipe-meta removal in the food wrapper; `shopping-cancel`; `tests/journey-preview.cjs` sample recipe; and `recipe-drafts.js` complete garlic bowl.

## What works

- The photo, colours and typography remain a strong original RaiKiba base. Existing full prepared recipes retain their ingredients and method; the renderer does not truncate them to one step.
- Shopping checks quantities accurately in the audited case. Cancel leaves the list and stock untouched. Confirming a repeated list refresh does not duplicate its lines.
- Logging a cooked meal does not silently deduct stock. Optional review is explicit; skipping preserves the original stock. Existing cooking history has Remove record, and stock review has an undo path; the weakness is their discoverability and relationship to the recipe, not complete absence of correction tools.
- More starts collapsed in fresh recipe renders. The minus symbol in the owner's screenshot is not sufficient evidence of an incorrect default. No horizontal overflow was observed in the six captures.

## Content and filter caution

Automatic Quick can be inferred solely from an ingredient count of five or fewer when no duration is known. Automatic high-protein is a keyword heuristic, not a nutrient calculation. The complete garlic bowl has a roughly twenty-minute method and is correctly excluded from the strict Quick filter by its explicit duration, although its cooking-tip text still calls it quick. Use one consistent definition and avoid presenting inferred nutrition or duration as verified facts. Preserve user-selected tags.

## Next iteration and acceptance

1. Fix new-log pantry qualification and meal saved/re-entry state; retain canonical records and earned chapter receipts.
2. Recompose the recipe using existing ingredients, steps, artwork and metadata. Move administration to optional depth, with consistent actions and no covering footer.
3. Replace the inadequate preview fixture with the complete existing dish and matching stock. Verify shopping cancel returns to the recipe.
4. Re-run iPhone/WebKit and existing privacy/offline regressions. Specifically test sufficient/short/unknown stock, genuine repeat cooking versus accidental re-entry, correction, list refresh, and return paths. Inspect actual renders and ask for physical-phone acceptance of the changed Food flow.

Optional larger cooking text can be explored after these corrections. A new meal-planning framework, nutritional scoring, serving-scaling system or extra Food currency is not needed to resolve the observed problems.
