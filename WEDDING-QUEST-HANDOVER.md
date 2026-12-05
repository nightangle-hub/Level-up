# RaiKiba seasonal quest handover

## Goal and scope
Integrate an optional 27-day Wedding Ready quest (6 December 2026 through 1 January 2027 inclusive; local calendar dates). After the event, retain useful habits seamlessly in the existing Today experience, archive seasonal objectives and preserve progress. Reduce decision fatigue, support sustainable habits and keep the game motivating. No separate app, AI coach, Apple Health integration, Body OS rebuild, new subscription or unrelated refactor.

Work on wedding-quest-preview only. Never merge into main, deploy to production, alter production data, or change hosting or permissions without explicit owner approval. This is a public repository: do not embed private health information, personal schedules, photographs, credentials or private user records. Use generic configurable goals and recovery settings; personal settings belong only in verified private runtime storage. Do not access or export private user data for testing.

## Stage 1: complete audit
A preliminary source inspection (not runtime testing) identified index.html, levelup-today.js, levelup-missions.js, bloom-core.js, levelup-plan.js, levelup-food.js, raikiba-sync.js, raikiba-private.js, service-worker.js, prize and companion modules, and tests/smoke.js. Inspect actual branch state and existing tests/CI first. Review training guides, appearance, recipe selection, shopping/pantry and reward flows end to end. Report meaningful findings with file references, keep/improve/consolidate/add decisions, risks and an implementation plan. Avoid redundant checks and unrelated improvements.
- Existing mission XP is derived from logged activity; BloomCore.trainingXP is wrapped by mission code. Daily looks/care currently do not earn XP. Do not change existing XP semantics casually. Reuse canonical activity records and avoid double awards; if seasonal rewards need separate milestones, define bounded, idempotent rules and demonstrate compatibility before implementing.
- Existing Today panel and daily essentials overlap proposed habits; unify presentation and completion rather than requiring duplicate logging.
- Foundation workouts include machine-based exercises; inspect existing bodyweight alternatives, instructional artwork and recovery options before adding anything.
- Weekly dinner planning, recipe artwork, stock-aware shopping review, historical prices and protected shopping lines already exist. Reuse them. Assess meal suitability using available ingredients, balanced meals, convenience, preferences and budget; no unsupported nutrient claims or blanket food bans.
- Private content loader fetches signed-in content; sync tracks an explicit list of localStorage keys. Verify auth, access controls, backup/restore, conflict handling and cross-device persistence for any added state. Do not assume private loader means all local data is secure.
- Existing light/dark CSS variables, botanical palette, typography, illustrations, private appearance photos, companion animations and rewards are protected. Reuse assets and components; new art only if clearly needed. Existing service worker caches assets; verify upgrade behavior.

## Stage 2: mock-ups and focused implementation
Present actual-style mobile mock-ups for Today (seasonal countdown, actionable quests, progress and recovery option) and chapter/achievement view, including light/dark modes and post-event Today state. Use actual app styling and existing assets rather than redesigning navigation. Use dummy data. Identify material trade-offs and give a scoped effort estimate after audit, not an unsupported deadline.
Implement on the preview branch after the audit and mock-ups are available; keep changes minimal, reversible and integrated. Do not make irreversible consolidation decisions without owner review. Prefer existing functionality when it meets the need; improve overlapping features when demonstrably better, preserve records and avoid duplicate controls.

Daily quest requirements (configurable, generic defaults):
- Wake-time anchored morning routine, gentle skincare/SPF and prescribed care where applicable; evening routine and no skin picking.
- Substantial balanced meals with protein, carbohydrates and vegetables; fruit, adequate hydration and snacks as needed. Flexible meal timing; no forced breakfast, fasting, detox, calorie restriction or weight-based rewards.
- Accessible movement or clinician-prescribed rehabilitation; home alternatives with clear instructions and existing visuals. Recovery/rest is valid; never incentivise pushing through pain.
- Gradual sleep schedule adjustment, adequate sleep, gaming cutoff before bed; complete essential tasks before recreational gaming without policing device access.
- 30 minutes focused personal development and one concrete event-preparation task per day; editable private task details.
- In-app daily completion and weekly review, progress feedback and existing companion/reward presentation. No extra external tracker, manual double entry, punitive restart or XP loss for medically necessary rest.
- Four chapters: foundation (6–12 Dec), momentum (13–19), refinement (20–26), final preparation (27 Dec–1 Jan). Achievement based on consistency, not appearance. Define transparent completion and recovery rules. Retain core habits after expiry, remove seasonal clutter, retain historical achievement and earned progress.

## Stage 3: targeted release checks
Run existing smoke/CI tests and add focused tests for changed behavior. Test duplicate clicks, repeated renders, edits/undo, reload, cross-device sync/conflict, backup/restore, existing reward thresholds and companion unlocks, local date rollover including year change and travel, recovery days, seasonal expiry, offline/PWA cache upgrades, private data handling, and mobile light/dark usability. Use synthetic data and isolated preview storage; do not overwrite live data. Check that existing recipe/shopping/training/appearance flows still work. Report actual test commands and outcomes; distinguish untested behavior from confirmed passes. No claim of full coverage without evidence.

## Stage 4: owner review
Deliver concise summary: findings, exact changes, visual previews, tests, remaining risks/blockers and rollback plan. Provide preview branch/PR for review, no merge or production deployment. Escalate only material decisions. No unrelated scope expansion.

## Stage 5: release
Only after explicit owner approval and passing release gates, merge/deploy via existing release process. Preserve backups and rollback path. This stage is NOT authorized by this handover.

Current state: preview branch created; preliminary source audit only. No feature implementation, runtime tests or deployment completed at handover.
