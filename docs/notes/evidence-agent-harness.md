# Evidence brief: the agent harness (and the iterations that led to it)

Distilled 2026-10-18 from the sources below. Public-safe. Every claim on the case-study page must trace here or to a
source file. Deeper reading (read-only): `/home/mh550/projects/agent-harness/` — `README.md`,
`docs/architecture.md`, `journal/README.md`, `journal/decisions.md` (D-H1…D-H24), `journal/evidence/timeline.md`,
`journal/iterations/`, `journal/runs/2026-10-17-evaluation.md`, `ledger/runs.jsonl`. The journal says it was written
for exactly this purpose (the level-up interview and a portfolio case study) and has a case-study outline in
`journal/README.md`: read it first. **Never read or quote `journal/raw/`.** Repo: github.com/mh550/agent-harness
(public).

## Problem

Michael has ~10 hours a week and several personal projects. He wanted coding agents to build overnight while he
slept and to steer them from his phone. Every single-session approach hit one of three walls: the model's context
limit, the plan's usage limit, or the auto-mode permission classifier. The thesis of the journal: "how I learned to
drive long-running agents".

## Evolution (the heart of the case study)

| # | When | What | Why it changed |
|---|---|---|---|
| 0 | Sep 2026 | Long interactive sessions + spec / research / decisions files per idea | Worked, but needed Michael at the keyboard |
| 1 | Oct 13–15 | A written runbook (`OVERNIGHT.md`) as the agent's memory + an overnight `/loop` | Night 2 ran three loops in parallel on one plan; every repo went silent 00:12→07:19 on usage limits |
| 1b | Oct 15 | One fresh thread per milestone, each ending with a handoff file | "Context usage too high" |
| 2 | Oct 15–16 | Orchestrator + subagents by role: Sonnet writes failing tests, Opus implements, Opus reviews | hit_list +154 tests in ~2.5 h; dj suite 256 → ~1,100 in a day. New wall: the permission classifier blocked a rebuild ("production deploy") and merges |
| 3 | Oct 16 eve | Harness v1, after Anthropic's "Effective harnesses for long-running agents": an initializer turns the spec into a feature list, then one fresh `claude -p` session per feature (~60-line script) | It lived inside one project, ran in place, and one guard trip stopped the whole night |
| 4 | Oct 16 night | v2: its own repo. "Agents do judgment; the driver does bookkeeping." Worktree per run, repair-and-continue, independent verify session per milestone, tag + PR, phone steering via INBOX.md, metrics | Merges still needed a human; limits handled per run |
| 5 | Oct 17 | v3: merges verified milestones itself, waits out usage limits box-wide, queues runs, writes a retro and ledger entry per run, a read-only debrief when the queue ends | — (current; the run that built this site update is a v3 run) |

## Architecture (for a diagram)

`bin/harness` CLI → deterministic bash driver (in tmux) → per run: git worktree `~/worktrees/<project>/<run>` on
branch `harness/<run>`.
1. Initializer session (Fable) reads spec + brief → `feature_list.json` (milestones, `after` dependencies).
2. Loop per feature: project init script → fresh coding session (Opus or Sonnet, chosen per feature) → suite gate
   (cached by tree hash; a red suite un-passes the feature) → next feature.
3. Milestone done → independent verify session (Sonnet, escalates to Opus) re-runs every step and must write one
   evidence row per step.
4. Verified → tag `run/<run>/<milestone>` → PR → merged by the driver only if the tree that lands is byte-for-byte
   the verified tree (or left as a PR for Michael: this run uses that mode).
5. Around it: INBOX.md on the run branch (pause / stop / answers, editable from the GitHub phone app), push
   notifications, a box-wide usage-limit marker every run waits on, a queue with `--until`, `ledger/runs.jsonl`
   and `harness trends` feeding calibration back into the next initializer, a retro per run, a debrief per queue.
Dependencies: bash, git, node, jq, tmux, flock, claude, gh. Tests: 83 end-to-end checks with stub `claude`/`gh` on a
throwaway repo (~2 min).

## Key decisions (journal/decisions.md)

- **D-H1** A fresh session per feature: subagents only delay the context limit; fresh sessions force state onto
  disk where it can be inspected.
- **D-H2** Models by role: the most capable model only where leverage is highest (the initializer, ~18% of cost),
  Opus builds and reviews, Sonnet verifies.
- **D-H3** Repair and continue instead of stopping the night; stop only after 3 bad edits in a row.
- **D-H4** Guard against false passes: a red suite un-passes; an independent verifier, capped at 2 rounds (the stub
  test exposed coder/verifier ping-pong).
- **D-H5** The driver does all git bookkeeping: "a script does that; a prompt might not."
- **D-H6 → D-H17** From "PR per milestone, human merges" (forced by the classifier) to "the harness merges", under
  one invariant: the tree that lands on main is byte-for-byte a tree that was verified.
- **D-H8** Allow broadly, deny only history-destroying commands; deny rules are "a speed bump", the real guarantees
  are branch protection and scoped tokens.
- **D-H11** Detect usage limits from structured error fields, never count a $0 session, and test against a
  captured real message.
- **D-H12 / D-H18** One usage limit for the whole box; runs go one at a time by default.
- **D-H10 → D-H16, D-H21** Live systems get a staged protocol (dry run → 5 → 50 → all, snapshots, a lock) and live
  writes never overlap the nightly backup.

## Numbers (ledger/runs.jsonl, Oct 17: two runs started overnight on v2 and finished on v3 that day)

- 2 projects, 71 features attempted, **55 passing, 52 verified and merged through 12 PRs**.
- **+374 tests** (1,242 → 1,616). **$139.34 total, ≈ $2.53 per passing feature.** 13.9 h wall, 127 sessions.
- Pathways run: 38/38 features, tests 122 → 257, $87.01. dj run: 17/33 (blocked on a human-gated feature), tests
  1,120 → 1,359, $52.33.
- First v2 night: 27 consecutive real coding sessions with 0 repairs, 0 red un-passes, 0 permission denials,
  0 human interventions.
- Harness repo: built Oct 16–17, 83 end-to-end checks.

## What broke, and the rule it became

- **The harness broke its own rule.** The usage-limit detector was tested against a message Michael had made up.
  The real message said "You've hit your session limit", so 45 sessions were "spent" in 6 minutes with 5 hours of
  budget left. It was the exact failure night 1 had already taught ("fakes must mirror the live API"). Fix: D-H11,
  a fixture captured from real CLI output.
- **Parallel runs burned the shared limit**: two runs used the 5-hour window in 2 h 49 min → one box-wide limit,
  serial by default.
- **Verification was too thin**: verify sessions took 29–40 s and real defects were found later by review → one
  evidence row per step, escalation to Opus when rows are missing.
- **Review before first use paid off**: an independent review of v3 found 2 critical + 8 important bugs, including
  a limit-refused verify that counted as "holds" and would have merged code with zero evidence.
- **A blocked feature stopped whole runs** (14 independent features never ran behind one human-gated feature) →
  proposed: block only on declared dependencies (three retros proposed it; the debrief surfaced the pattern).
- **The classifier** refused "merge without review", "git destructive" and "self-modification". Michael designed
  around it (PRs, a deterministic driver, a never-list) rather than fighting it.

## Demo material

- Repo link (public). Code excerpts worth showing (short): the usage-limit detection with its captured fixture;
  the "verified tree == merged tree" check in `lib/record.sh` (`merge_one`, in `lib/driver.sh` until P1-03); a `feature_list.json` entry.
- Terminal renders (as styled text blocks, not screenshots): `harness status`, `harness report`.
- This very site update: the run's PRs on github.com/mh550/portfolio_site are public proof ("this page was built
  by the harness it describes"; link the repo's pull requests filtered by `harness`).
- Screenshots to capture later (asset checklist): `harness attach` in tmux; a phone INBOX.md edit; an ntfy
  notification.

## Corrections

- 2026-11-17: the `merge_one` excerpt was re-copied again: the function moved to `lib/record.sh` (P1-03) and grew to 70 lines. Its contract changed too: the invariant now excludes paths the suite's cache key ignores (`ignored_only`), a 3 means main moved and the lane re-bases (not "held for the next milestone"), and conflicts can be resolved by the lane before Michael hears of them.
- 2026-10-21 (P0-01): the `merge_one` excerpt on the agent-harness page was re-copied because `lib/driver.sh` changed (the conflict branch now writes `$STATE/conflict-$m` and calls `needs_you`).
- 2026-10-18 (M4-01): the Numbers heading said "the first v3 night". `journal/runs/2026-10-17-evaluation.md` calls it
  "the first harness v2 night"; v3 was built that afternoon and the runs' continuations ran on it. The 13.9 h is the
  run time of two overlapping runs, not elapsed time.
- 2026-10-18 (M4-05): "71 features attempted" is the size of the two feature lists. `ledger/debrief.md` line 15:
  "N2–N5 (14 features) were never attempted". Read it as 71 features planned. Also: the 29–40 s verifies were
  Pathways' only (dj's took 10 min, `journal/runs/2026-10-17-evaluation.md` line 37), and the 45 sessions were
  "spent" in quotes: $0 sessions counted as failed attempts.

## November 2026 update (N2, distilled 2026-11-30; the checkout at `04a0a39`)

Sources, read-only: `journal/decisions/` (one file per decision since 2026-10-21), `findings-and-research/`,
`docs/plans/2026-11-03-test-suite-redesign-dispatch.md` (Status table and Log), `docs/architecture.md`, `README.md`,
`lib/record.sh` (`merge_one`, `ignored_only`). Never `journal/raw/`.

### The merge invariant has a caveat now

`lib/record.sh` lines 1289-1291: "the tree that lands on main is the tree that was verified, outside the paths the
suite's cache key ignores (ignored_only)". `ignored_only` (lines 1168-1180) lets a merge through when main moved only
in `.harness/runs` plus the `CHECK_KEY_IGNORE` prefixes (default `.harness/runs docs/plans`, `lib/config.sh` line 30),
paths a check proves the suite never reads (`journal/decisions/2026-10-29-lanes-leftovers.md` lines 19-33;
`docs/architecture.md` lines 803-807). Introduced 2026-10-29 (R3-03, commit 46b6513). So the page says "the tree that
was verified, outside the paths the suite never reads", never "byte-for-byte" (the test enforces it).

### Timeline rows 7 and 8

| When | What | Source |
|---|---|---|
| 2026-10-19 | v3.1: "milestone dependencies, parking, honest end reasons, weekly budget, debrief page" | commit 921c886, 2026-10-19 01:52 |
| 2026-10-26 | Lanes: the record lives only on `harness/<run>`; code on `harness-lane/<run>/<m>` in a slot worktree; a lane merges the tag of each dependency main doesn't have yet | `journal/decisions/2026-10-26-lanes.md` lines 12-20 |
| 2026-10-26 | Why lanes: "usage limits weren't the bottleneck. The bottleneck was the serial driver plus an 8-minute single-file suite" | `journal/decisions/2026-10-26-lanes-first-rollout.md` lines 8-9 |
| 2026-10-26 | Main merged into a verified tree: files disjoint → the suite in full, re-tagged; overlapping → a verify round | `README.md` § Lanes; `journal/decisions/2026-10-26-lane-rebase-disjoint.md` |
| 2026-10-29 | A conflict with main goes to a resolve session, then a verify round | `journal/decisions/2026-10-29-conflict-resolution.md`; `README.md` § Lanes |
| 2026-11-03 | Suite redesign: unit tier, fast and slow tiers, `check.sh --fast`, one resident helper, one full run per coding session | `journal/decisions/2026-11-03-*.md`; the dispatch plan |
| 2026-11-04 | Origin retries (GitHub refused pushes and fetches 06:07-06:18 on 2026-11-04; six tries, 230 s of waits, 120 s per try) | `journal/decisions/2026-11-04-origin-retries.md` lines 9-20, 29-41 |
| 2026-11-04 | Fix rounds: a red verify opens a fix round, up to `MAX_FIX_ROUNDS` (2), instead of a card | `journal/decisions/2026-11-04-fix-rounds.md` lines 18-24 |
| 2026-11-04 | No default end time: "runs go regardless of the time of day; the night is not the unit" | `journal/decisions/2026-11-04-no-default-end-time.md` lines 8-16 |
| 2026-11-07 | Memory curator: one read-only Opus session at a run's end emits itemized operations on `CLAUDE.md`; tier 1 (`## Gotchas`) committed to a `memory: <run>` PR, tier 2 its own `memory rules` PR, tier 3 proposed only | `journal/decisions/2026-11-07-memory-tiers.md` lines 8-24; `README.md` § Memory curator |
| 2026-11-07 | One writer: a coding session's `CLAUDE.md` edit is reverted; a fact goes in its entry | `journal/decisions/2026-11-07-memory-one-writer.md` |
| 2026-11-09 | Memory reviewer: one read-only session between the dry apply and the landing, four questions per operation, `MAX_TURNS=40`, $3 | `journal/decisions/2026-11-09-memory-reviewer.md` lines 15-24 |
| 2026-11-07 (built) | The n8n event contract: `park`, `needs_michael`, `blocked`, `debrief` POSTed as event JSON v1 (13 keys) with `EVENT_TIMEOUT` 5 s; a 2xx means n8n owns telling Michael; anything else falls back to the push notification "byte for byte" | `journal/decisions/2026-10-22-event-hook-ntfy-fallback.md` lines 3, 19-33 |
| 2026-11-17 | The first real event through the contract: a desk report, "$0.0784 (Sonnet 5.5, 18,314 in / 4,176 out)" | dispatch plan lines 21, 204, 434 |

### Numbers on the page from this update (verbatim)

| On the page | Source |
|---|---|
| "58 % of lane time" (the sessions' own suite runs), "the model 20 %" | `findings-and-research/2026-10-29-run-time-budget.md` lines 11-16: "model 20 %, **the sessions' own suite runs 58 %**", over four runs and 71 sessions |
| "8-minute single-file suite" | `journal/decisions/2026-10-26-lanes-first-rollout.md` line 9 |
| "974 to 608 s" (solo suite wall) | `findings-and-research/2026-11-03-resident-helper.md` line 17: "974.2 s → **608.1 s**"; dispatch plan line 215: "measured −37.6 %, 974.2 → 608.1 s" |
| "41 %" (the suite's share of lane time, every caller, after the redesign) | dispatch plan line 721: "41 %, from 58 %" (D5) |
| "Nov 17" | dispatch plan line 204 (F10, 2026-11-17 18:50 EST) |
| "v3.1" | commit 921c886 |
| "Oct 19 – 30", "Nov 3 – 17" | the timeline rows above |
| "one resident helper" | `journal/decisions/2026-11-03-resident-helper.md` |
| "MAX_FIX_ROUNDS (2)" is not on the page; "fix rounds" is | `journal/decisions/2026-11-04-fix-rounds.md` |

### The since-October sums (N4; on the page since 2026-12-01, one sentence in the outcome)

Sums over `ledger/runs.jsonl` rows with `started` ≥ 2026-10-21 (rows 11-12 and 14-41, computed 2026-11-17 with jq and
recomputed 2026-12-01, the file unchanged since 2026-11-11): **29 runs across 7 projects, 520 of 521 features
passing**, 520 verified, 328 merged (features, not PRs), $2,355.84, 244.2 wall-hours; first `started` 2026-10-21, last
2026-11-11 (so the page says "between Oct 21 and Nov 11"); agent-harness alone 20 runs, 260 of 261, $1,162.93. PR
merges on the harness's main since 2026-10-21: 180 (from the commit log, not a file). Michael's call (2026-12-01): the
Oct 17 strip (55 / 52 / +374 / $2.53) stays as the one-day proof; the outcome gains the run and feature counts.
Not on the page: the dollar and hour sums, the merged count, the PR count.

### Corrections

- 2026-11-30 (N2): the method's verify step and D-H17 said "byte-for-byte". Since 2026-10-29 the harness's own words
  carry the ignored-paths caveat (above); the page now says "outside the paths the suite never reads".
- 2026-11-30 (N2): lesson 5 said blocking only on declared dependencies was "the next proposed change". v3.1
  (2026-10-19) added milestone dependencies and every feature carries an `after` list (`docs/architecture.md` § 6, the
  feature-list contract; § 1 "Milestones are the unit of merge … each once the milestones it depends on have"); lanes
  (2026-10-26) run independent milestones side by side.
