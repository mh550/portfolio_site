# Evidence brief: n8n-home (the harness reporter)

Distilled 2026-11-30 for the n8n-home case study (plan `docs/plans/2026-11-30-N1-n8n-home.md`). Public-safe. Deeper
reading (read-only): `/home/mh550/projects/n8n-home/` at `2059125` (`README.md`, `CLAUDE.md`, `docs/workflows.md`,
`docs/decisions.md`, `docs/specs/2026-10-22-harness-reporter.md`, `docs/plans/2026-10-22-B6-review.md`,
`docs/plans/2026-10-22-live-checklist.md`, `.harness/runs/n8n-home-2026-10-22/harness-log.md`, `lib/`, `tests/`,
`scripts/deploy.sh`). The repo `github.com/mh550/n8n-home` is **private** (checked 2026-11-17 with `gh repo view`):
the page links no repo until Michael makes it public. **Never copy the tailnet hostname, the served ports, the
notification topic, credential names or paths under `/srv` from those files onto the site.** The notification
service is "a push notification" or "a notification" on the page, never its name (the agent-harness test bans it;
this project's test does the same).

## Problem (spec § 1, Michael's words condensed)

His biggest pain point: knowing where the agent harness stands after a night of runs (spec line 73). Existing
reports read "as if he had been sitting there during implementation" and drop IDs in passing (lines 77-80). He
reads them as a product owner who wants to understand the systems deeply (line 80). He wants reports that remember
what they already told him (lines 81-82) and giving direction on open questions to be very easy (line 83). n8n's
value is "at the edges, where a system meets Michael or an outside service" (lines 93-98); the links inside each
system are owned code with tests and must not be replaced (line 93).

## What it is

Michael's self-hosted n8n, kept as code: the compose project, the seven workflows as exported JSON, their test rig
(README lines 3-5, 8). The first job is a reporter for the agent harness: a desk report, a phone card, memory.

The seven workflows (`docs/workflows.md`): 10 event intake, 20 desk report, 21 report serve, 30 memory, 40 phone
card, 41 card serve, 90 error handler (README line 16).

## The contract with the harness (spec § 4.3, lines 176-181; agent-harness decision `event-hook-ntfy-fallback`)

- Only `park`, `needs_michael`, `blocked` and `debrief` are routed to n8n; everything else goes to the push
  notification as before.
- The harness POSTs the event JSON with a timeout of about 5 s (line 179). **2xx means "received and stored; n8n now
  owns telling Michael"** (line 180). Non-2xx, timeout or error: the harness sends its own notification exactly as
  today (line 181). "A dead n8n degrades to today's ntfy, not to silence" (spec line 287).
- n8n answers on receipt, after writing the event to disk, before any LLM step (line 182).
- The request inbox is n8n's only writable mount on the harness side; a `systemd --user` path unit consumes the
  request files and runs `harness answer` or `harness queue add --continue` (lines 192-204).
- Event JSON v1 has 13 keys (lines 206-212).

## The rig (`tests/run.sh`, `tests/fakes/server.mjs`, README lines 24-30)

- `.harness/check.sh`: one PASS/FAIL line per check, "about 2.5 min" (README line 24).
- A throwaway container `n8n-test-<id>` on the pinned image, plain `docker run` (decision D16), a random port from
  20000 up; a one-shot container imports dummy credentials and the workflows, then publishes each by id, then n8n
  starts and must answer within 120 s (`tests/run.sh` lines 128-201). Teardown always runs, even on Ctrl-C
  (`tests/run.sh` lines 86-116); `KEEP=1` leaves it up.
- Fake Claude: `POST /v1/messages` answers from canned responses chosen by JSON-schema title, 401 without a key,
  400 on the parameters the real API refuses (`tests/fakes/server.mjs` lines 23-72). Fake notification server:
  records each POST, answers 200; `GET /_calls` lets checks assert on what was sent (lines 117-125).
- Canvas lint (`tests/checks/canvas.sh`, `docs/workflows.md` lines 35-41): fixed ids, no default node names, sticky
  notes, no overlap, left-to-right flow, "no token, topic URL or tailnet host anywhere", HTTP URLs only from `$env`.
- "Nothing touches `/srv/n8n` or the live container" (README lines 28-30).

## The deploy (`scripts/deploy.sh`, README lines 32-37, `CLAUDE.md` § Live system)

- Only from a clean, pushed commit, `--dry-run` first, under `flock -n` on a lock file (README lines 34-35).
- Before writing: every workflow JSON parses and has a fixed unique id (lines 75-92), no dirty or untracked files
  (152-154), the commit is pushed (156-157), refuses the backup window and a running backup (159-168), every
  bind-mount source exists (171-178).
- Writes: copies the workflows, keeps the previous library beside the new one, swaps the compose file in, brings
  the stack up and waits for health (215-240), unpublishes, imports, publishes only what the JSON marks active
  (243-267, D12), restarts and checks health again (269-270).
- After: `check_instance` (104-139) confirms every repo workflow is on the instance with the right publish state,
  the library is byte-identical to the instance's copy, and every Code node's lib list loads in the container; only
  then it records the deployed commit (277-278). On failure it prints what to undo (39-44).
- Snapshots are the session protocol before the first live write: a consistent SQLite copy with an integrity check,
  the compose file and the files directory (`CLAUDE.md` lines 72-78); a nightly snapshot keeps the newest 7 (D14).

## Numbers (every digit on the page is here, verbatim)

| Value on the page | What it is | Source |
|---|---|---|
| 7 | workflows kept as code | README line 16; `workflows/` has seven JSON files |
| 85 | checks the suite passed from a fresh clone | `docs/plans/2026-10-22-B6-review.md` line 50: "exit 0, wall time 147 s, `85 passed, 0 failed`" |
| 147 s | that run's wall time | same line |
| 219 | unit tests on the node library | B6-review.md line 11: "Unit tests 217 → 219" (`node --test tests/unit/`) |
| 3 lines | every Code node's `jsCode` | decisions.md D23 (line 301): "every Code node's `jsCode` is the three lines of D6's require glue"; README line 14 |
| 150 | the line cap a Code node must stay under | D23, line 301: "No Code node over 150 lines" |
| 1,464 | lines of library the first B4 attempt embedded in each node | D23, lines 306-307: "nodes embedded the whole lib at 1464 lines" |
| 13 | keys in event JSON v1 | spec lines 206-212; `fixtures/README.md` line 38 |
| 5 s | the harness's POST timeout | spec line 179 ("~5 s"); agent-harness `journal/decisions/2026-10-22-event-hook-ntfy-fallback.md` lines 30-31 (`EVENT_TIMEOUT` 5 s) |
| 34 | features in the harness run that built it | `.harness/runs/n8n-home-2026-10-22/harness-log.md` lines 116, 122: "34/34 passing" |
| two | blocking questions Michael answered during the run | `.harness/runs/n8n-home-2026-10-22/INBOX.md` lines 5-34 (Q1, Q2) |
| one day | the build after the unblock: resumed 2026-10-27 00:19, B6 live at 20:18 | harness-log.md line 6; live-checklist.md line 140 |
| five days | the block before it: given up 2026-10-22 19:27, resumed 2026-10-27 00:19 | harness-log.md lines 4-6; `retro.md` line 16: "That cost 5 days of wall-clock time" |
| Oct 27, 2026 | the day it went live (B1 at 10:17, B6 at 20:18) | live-checklist.md lines 69, 140 |
| Nov 17 | the first real event through the live contract | agent-harness `docs/plans/2026-11-03-test-suite-redesign-dispatch.md` lines 21, 204, 434 (F10, 2026-11-17 18:50 EST) |
| 8 cents | that desk report's model cost: "$0.0784 (Sonnet 5.5, 18,314 in / 4,176 out)" | same, line 21 |
| three | JSONL files the memory keeps | decisions.md D3 (line 75); `docs/workflows.md` § 30 memory |
| 2–4 | options on a phone card, one recommended | decisions.md D24 (line 308); `docs/workflows.md` lines 173-208 |
| two | stateless webhooks that serve the card and take the answer | decisions.md D5 (lines 90-102) |
| 14 s | how long the answer page polls for the harness's result | D25 (line 325); D5 |
| 2.42.5 | the n8n version whose import leaves workflows unpublished | decisions.md D1 (lines 55-64) |

Deliberately **not** on the page: the run's dollar total and per-model split (only a sum over `metrics.jsonl`
supports it, and `summary.json` is a stale snapshot from a pause); uptime, events handled, real traffic (nothing
records them); the per-report cost target (spec line 281, "measure in the first real run and record it": the live
checklist still says "Measured: _(not yet)_", line 272); node counts per workflow (172 nodes and 31 notes are a hand
count of the JSON, B6-what-michael-sees.md lines 34-40).

## Decisions quoted on the page (ids on the page are `D-N<n>` for the repo's `D<n>`)

- **D7** (lines 126-143): the intake accepts only v1 and the four routed kinds, stores the event, answers 200
  before any LLM step, 422 to anything else so the harness sends its own notification; 503 while no topic is
  configured (a 2xx would make n8n own a message it cannot send).
- **D6** (lines 103-125): logic in `lib/<name>.js` as plain functions, unit-tested; nodes require the lib as the
  read-only module `n8n-home-lib`; the suite fails when a node and the lib drift. Trust note: whoever can write the
  lib runs code in n8n's task runner after the next restart, outside n8n's history; the mount is read-only and
  `load` takes only `lib/` file names.
- **D2** (lines 65-74): non-secret config as environment variables read with `$env`; secrets as n8n credentials
  referenced by name; the rig imports dummies with the same names; n8n re-links by type and name. Rejected:
  secrets in env vars ("they would appear in execution data; credentials are redacted").
- **D5** (lines 90-102): the card is two stateless webhooks, not a Wait-on-form node ("ties each card to an
  execution that waits for days"); the POST needs the card's token because the event id travels on the public
  topic; polls the result for up to 14 s.
- **D28** (lines 355-372): the error handler is every other workflow's error workflow; n8n hands it no data of the
  failed execution, so the card and the report first write `files/executions/<id>.json` naming their event; it sends
  the event's plain notification; on a public topic the failure line is the whole body, never the question (R1).
- **D3** (line 75) with **D17** (lines 236-253): memory is three JSONL files (concepts, questions, reports), not
  Data Tables; merge rules, a later line wins, unreadable lines are kept, no lock; **D21** (line 283): `apply`
  calls are not serialised.
- **D9** (lines 148-161): on a public topic the message carries only the run name and the link.
- **D1** (lines 55-64): in n8n 2.42.5 `import:workflow` leaves workflows unpublished and the bulk activate flag is
  deprecated and does nothing; publish each id after the import. **D12** (line 184): `"active": true` in the JSON is
  the publish list.

## What broke (the lessons' sources)

- The first live deploy of B6 (2026-10-27 20:03, `111d42b`) failed its own post-check: the lib check loaded each
  file alone and `card.js` needs `report.js`; the instance itself was fine. The session rolled compose and the
  database back to the B1 state, fixed the check, deployed again at 20:18 (live-checklist.md lines 140-148).
- B4's first attempt embedded the whole 1,464-line lib in each Code node; the B4 verify failed it against "no Code
  node over 150 lines" (D23, lines 306-307).
- A failed card or report re-sent the stored event's whole body and its GitHub actions to the public topic whatever
  the privacy flag said (B6-review.md R1, lines 20-22; D28 "Updated in place 2026-10-27 (B6-04 review R1)").
- The run's first attempt ended blocked on B1-01 after 0.6 h (harness-log.md lines 2-5): a permission rule denied the
  compose command the feature's check needed, and only Michael could change it (INBOX.md Q1, asked 2026-10-22 19:40,
  answered 2026-10-27 00:19). The retro (line 16): the driver treated the block as one chain and "never tried
  independent B2 work while B1-05 waited. That cost 5 days of wall-clock time." Q2 (the requests directory) was
  answered the same morning (10:16).
- In n8n 2.42.5 an imported workflow comes in unpublished and the documented bulk activate does nothing (D1).

## Who did what (D10 credit line)

Michael installed n8n, the owner account and the private network serving by hand before the run, brainstormed and
approved the design (spec line 3: "Written 2026-10-22 from a brainstorming session with Michael; he approved the
design"), answered the run's two blocking questions and created the credentials (live-checklist.md step 6, git
`859b25a` 2026-11-07). A harness run (`POLICY=live-staged`, "Michael is not watching", spec lines 12-19) of Claude
Code agents built B1–B6, reviewed and verified them, and made both live deploys (live-checklist.md lines 4-5).
Models: builds on Opus, the initializer on Fable, verifies on Sonnet, reviews by an Opus reviewer subagent
(harness-log.md; B6-review.md line 6).

## Demo material

- `docs/plans/screenshots/B6-10-event-intake.png` (1600 × 900, 88 KB), the editor canvas of workflow 10, taken by
  `tests/screenshots.sh` against a kept rig; B6-what-michael-sees.md lines 25-30 and 44-46: no user name, e-mail,
  credential name, token, topic URL or tailnet hostname in any B6 shot; "It tells the whole story in one readable
  picture". Michael approved it for the site on 2026-11-30. Copied to `public/projects/n8n-home/10-event-intake.png`.
  One sticky note on it names the notification service in passing; the alt text and caption do not.
- Code excerpt: `lib/intake.js` lines 17-36, `eventProblems` (21 lines): the 13-key check, the version, the id
  guard, the routed kinds, the timestamp, and the lone-surrogate refusal.

## Corrections

- (none yet)
