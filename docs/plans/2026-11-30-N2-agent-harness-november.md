# N2 plan: the agent-harness case study to November (2026-11-30)

The second of three changes for the n8n application (N1 `docs/plans/2026-11-30-N1-n8n-home.md`, N3 the stale status
lines). The page stopped at "Harness v3, Oct 17, the current version". Since then the harness built its own next
versions, and two of its sentences had gone stale. Sources: `docs/notes/evidence-agent-harness.md` § November 2026
update (every number and date, with file:line) and, read-only, `/home/mh550/projects/agent-harness/` at `04a0a39`.

## What changes on `/projects/agent-harness`

| Where | Before | After | Why |
|---|---|---|---|
| `timeframe` | Sep – Oct 2026 | Sep – Nov 2026 | |
| method `build` | ends at v3 | one more sentence: lanes, the fast-tier suite, the memory curator, events to n8n | |
| method `verify`, D-H17 `because` | "byte-for-byte the tree that was verified" | "the tree that was verified, outside the paths the suite never reads" | the harness's own words since 2026-10-29 (`ignored_only`); the test now bans "byte-for-byte" |
| method `simplify` | "one serial queue" | "one queue"; parallel work came back as lanes once the measurements said the suite, not the limit, was the bottleneck | lanes-first-rollout |
| iterations | 6, ending "Current: it built this update" | 8: v3's why reads past tense; row 7 `Oct 19 – 30` v3.1 + lanes; row 8 `Nov 3 – 17` Suite, memory, events, "the current version" | the evolution diagram reads the same rows |
| lessons | 5, the fifth ending "the next proposed change" | 6: lesson 5's rule says after lists since v3.1 and lanes since Oct 26; lesson 6 is the measurement (suite 58 % of lane time, the model 20 %; 974 → 608 s; 58 → 41 %) | the test checks the new wording and every digit against the brief |
| links | repo, this site's PRs | plus `/projects/n8n-home` ("The n8n reporter its events go to") | ties the two pages |
| diagram `agent-harness`, "Around it" | 4 nodes | 6: Memory curator; Events → n8n (with the fallback) | the words test gains `n8n` and `curator` |
| diagram `harness-evolution` | `md:grid-cols-6`, one row | `md:grid-cols-4`, two rows of four from md | eight 100 px columns would not hold the labels |

**The metric strip, Michael's call (made 2026-12-01, N4):** the strip keeps the Oct 17 numbers (55 / 52 / +374 /
≈ $2.53) as the one-day proof; the outcome gains one sentence with the since-October sums from the brief (29 runs,
7 projects, 520 of 521 features, between Oct 21 and Nov 11), and its last sentence says the site updates are harness
runs, not "a v3 run". Test: `case-study-agent-harness.test.ts` pins the sentence, the unchanged strip and every
digit against the brief.

## Copy (final)

Row 7: `when` `'Oct 19 – 30'` · `label` `'v3.1 + lanes'` · `what` `'v3.1 added milestone dependencies, parking and honest end reasons. Then lanes: the run record on its own branch, each milestone on a lane branch in its own worktree, verified and merged on its own; main merged into a verified tree is re-verified, and a conflict goes to a resolve session.'` · `why` `'Four measured runs showed usage limits were not the bottleneck: the serial driver and an 8-minute single-file suite were.'` · `short` `'Milestones in parallel lanes'`

Row 8: `when` `'Nov 3 – 17'` · `label` `'Suite, memory, events'` · `what` `'The suite rebuilt around a fast tier and one resident helper; a memory curator that proposes project-rule changes as PRs and a reviewer that reads them first; retries through origin outages and fix rounds after a red verify; routed events to the n8n reporter, with the old push alert as the fallback.'` · `why` `'The current version. The suite had been 58 % of lane time and is 41 % now; the solo suite fell from 974 to 608 s. The first real event reached n8n on Nov 17.'` · `short` `'Current: suite, memory, events'`

Lesson 5 rule: `'Independent work has to be declared. Since v3.1 every feature carries an after list and a milestone merges once the milestones it depends on have; since lanes, independent milestones run side by side instead of waiting in one line.'`

Lesson 6: `broke` `'Over four runs the sessions\' own suite runs were 58 % of lane time and the model 20 %. The usage limit I had built around was never the bottleneck; an 8-minute single-file suite was.'` · `rule` `'Measure before redesigning. The suite got a fast tier, a resident helper and one full run per session: the solo suite went from 974 to 608 s and its share of lane time from 58 % to 41 %.'`

## Tests

`case-study-agent-harness.test.ts`: 8 iterations dated Sep, Oct or Nov; 6 lessons; lesson 5 names after lists and
lanes and not "proposed"; the n8n-home link; no "byte-for-byte" anywhere in the entry and the caveat in the verify
step; every digit run in rows 7–8 and lesson 6 is in the brief. `ProjectDiagram.test.tsx`: eight stages in order with
the two new labels, `md:grid-cols-4`, and `n8n` and `curator` among the architecture diagram's words.

## What Michael will see

`docs/screenshots/v3/N2-projects_agent-harness-390.png` (390 × 13348) and `-1280.png` (1280 × 8264), taken against
`next dev` after the suite was green (lint, 1902 tests, build) and `node .harness/smoke.mjs` passed every route.

- 390: the architecture diagram stacked, its "Around it" panel now six nodes ending with Memory curator and Events →
  n8n; the Method with the longer Build and the reworded Verify and Simplify; D-H17 without "byte-for-byte"; How It
  Evolved as eight timeline rows, then the evolution diagram as eight cards in one column joined by arrows, the last
  (Suite, memory, events) highlighted; What Broke with six cards; Links with three buttons, the third to the n8n page.
- 1280: the evolution diagram as two rows of four cards, every label on one or two lines; the timeline rows 7 and 8
  under Oct 17; the six lessons two-up. Nothing to fix.
