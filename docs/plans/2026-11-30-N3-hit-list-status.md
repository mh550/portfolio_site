# N3 plan: the stale status lines (2026-11-30)

The third change for the n8n application (N1 `docs/plans/2026-11-30-N1-n8n-home.md`, N2
`docs/plans/2026-11-30-N2-agent-harness-november.md`). Part 2 of the brief asked for "stale claims, broken links, a
page that reads unfinished". Checked on 2026-11-17 and again on 2026-11-30:

| Candidate | Finding | Action |
|---|---|---|
| Every public URL in `src/lib/data/*.ts` | all answer 200 (LinkedIn answers 999 to any script, as always) | none |
| Every live route | 200 | none |
| Site URL on the old Vercel host (sitemap, Open Graph, vCard) | fixed by PR #34 (merged 2026-11-30) | none |
| `/projects/voice-concierge`: "No latency numbers are measured yet" | still true: no measurement file exists in `mh550/voice-concierge`; `docs/notes/voice-concierge-todo.md` says how they would go on | none |
| `/projects/hit-list`: "specified, not yet built" (six places) | stale since 2026-10-21: a harness run built the simplification (39/39 features), a second run built accounts and sharing on 2026-10-23 (76/76), tested against a local Supabase stack only, nothing deployed | this PR |
| `/experience`: the Builder Clarity n8n bullet | follows the resume v4 text word for word (v3 spec § 3); a link to a personal project from an employer bullet would mislead | none; the resume is Michael's |

Sources: `docs/notes/evidence-hit-list.md` § Status update (file:line into `/home/mh550/projects/hit_list/`).

## What changes on `/projects/hit-list`

- Metric 2 label: "specified Oct 16 after using it, built Oct 21".
- Simplify step: ends "A harness run built it from that spec on Oct 21, 39 features; a second run added accounts and sharing on Oct 23."
- D21 and D22 cost lines: "Built Oct 21. …".
- Iteration 6's why: "The spec became the next harness run's brief." A seventh row, `Oct 21–23 · Built by the harness`: the two runs, 39 features in 3.9 hours, then 76 features against a local Supabase stack; "nothing is deployed yet".
- Outcome: the "As of Oct 18 … not yet built" sentence becomes the two runs and "nothing is deployed".
- The form-simplification diagram's caption and label: "built on Oct 21".
- Numbers added: 39, 3.9, 76, Oct 21, Oct 23. Not added: the runs' costs and session counts, the current test count (no document states it).

## Tests

`case-study-hit-list.test.ts`: 7 iterations, the last naming 39 features, 76 features and "nothing is deployed"; no
"not yet built" anywhere in the entry; every digit run in iteration 7, the outcome and the Simplify step is in the
brief; the two M6 pins on "specified, not yet built" flipped to the built wording. `ProjectDiagram.test.tsx`: the
form-simplification label and caption say "built on Oct 21" and not "not yet built".

## What Michael will see

`docs/screenshots/v3/N3-projects_hit-list-390.png` and `-1280.png`: the metric strip (second label ends "built Oct
21"), the timeline's seventh row, the form diagram's caption. Nothing else on the page moved.
