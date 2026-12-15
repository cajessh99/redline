# 15: Eval suite over the gold set

**What to build:** `npm run eval`, which runs every document in the instructor's gold set through the same pipeline `npm run smoke` uses and reports recall, groundedness and flags on clean documents, as PRD section 4 "How we measure it" defines them. The spec left the eval harness as "its own effort" (spec, Out of Scope). This is that effort, against a model-written gold set rather than the twenty real contracts T2 asks for, so its numbers are an upper bound, not the T2 result. Decisions and the clause type mapping are in `eval/README.md`.

**Blocked by:** none. No new dependency.

**Status:** done (2026-12-15, on branch `add-eval-suite`, not merged)

- [x] The gold set is copied byte for byte from github.com/ankitvirmani/redline (`tests/corpus` to `eval/gold-set/corpus`, `tests/fixtures` to `eval/gold-set/fixtures`), and `.gitattributes` keeps git from converting its line endings
- [x] `npm run eval` runs every document in `manifest.json` through `normaliseText`, `defaultEnabledRedLines` and `analyse` with an `OpenRouterClient` built from `.env.local`, exactly as smoke does. No app code, prompt or model setting changes
- [x] This product's red lines are mapped onto the gold set's seven clause types. Types that map only to red lines switched off by default are out of scope and never counted as misses
- [x] A planted clause counts as found when a shown flag's quote overlaps it, and whether that flag named the right type is reported separately
- [x] Groundedness counts every quote the model returned, including those the pipeline drops, by recording raw responses in a wrapper around the model client
- [x] A document whose model call fails is left out of every denominator, and the run says how many
- [x] Recall is split by whether the planted sentence carries a curly quote or apostrophe, a non-breaking space, an fi or fl ligature, an em dash, or two spaces in a row
- [x] Every rate prints as count/count and as a percentage. Each run is saved to `eval-runs/` as a `.txt` and a `.json` named for its start time, with every flag's document, clause type, severity, quote and match
- [x] A network-free test in the normal suite checks that every gold-set sentence appears exactly once in its document (`tests/eval/gold-set.test.ts`), and the scoring rules are tested (`tests/eval/score.test.ts`)
- [x] `npm run typecheck` and `npm test` pass; `npm run eval` was run once against the real model
