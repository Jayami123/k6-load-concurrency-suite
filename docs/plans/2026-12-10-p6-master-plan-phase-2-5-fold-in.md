# P6 master plan: revised build order (Phase 2 to 5 fold-in)

- Repo: `Jayami123/k6-load-concurrency-suite`
- Branch: `docs/2026-12-10-p6-master-plan-phase-2-5-fold-in`
- Base: `origin/main` at `cac5e3d9ef779092666a41330acd7e207870ad41`
- Date: 2026-12-10
- Type: docs only. No code, workflow, test or product change. No product, harness, k6 or Playwright run.

## 1. Probe findings

Checks run before writing this plan (all read-only):

- Base: `git rev-parse origin/main` = `cac5e3d9ef779092666a41330acd7e207870ad41`. `git log --oneline origin/main..HEAD` is empty.
- `ls docs/plans docs/releases`: roadmaps and closeouts for Phase 2, 3, 4 and 5 exist. Release notes `p6-phase1`, `p6-phase2`, `p6-phase3`, `p6-phase4`, `p6-phase4a`, `p6-phase4c`, `p6-phase5` exist.
- `git ls-remote --tags origin` (read-only): `p6-phase1`, `p6-phase2`, `p6-phase3`, `p6-phase4`, `p6-phase4a`, `p6-phase4c`, `p6-phase5` all exist on origin.
- `docs/master-plan.html` is 196 lines. The whole tail of the file, including the §9 table and the footer, is on line 196. §9 "Phased build order" has rows for Phase 1 to Phase 4 only. Footer: `P6 · Load, Concurrency &amp; Performance · Oct 6, 2026`.
- The file has no `<a>` anchors. It uses `<h3 class="prim">` (20 uses) and `<table class="tc">` (20 uses). The §9 table is `<table class="">` with a `colgroup`.
- `.prettierignore` lists `docs/master-plan.html`. `npm run check` runs `prettier --check .`, so the HTML is NOT checked by prettier. The brief assumed it was. This is reported, not changed (out of scope).
- `docs/agent-rules.md` read.
- Corrected line references (the brief's numbers differ where marked):
  - Phase 2 Task table: heading line 133, rows 137 to 146 (brief: about 135 to 146).
  - Phase 2 closeout: goal met line 16; MED-RACE-006 to Later line 102; multi-instance to Phase 3 line 103 (matches).
  - Phase 3 "What it replaces": line 20 (brief: 21 to 22). Phase 3 theme: line 18. Task table rows 143 to 153.
  - Phase 3 closeout: line 3 (exit condition).
  - Phase 4 "What it replaces": line 23 (lines 23 to 26 as the brief says). Phase 4 theme line 21. 4a line 168, 4b line 172. Task table rows 183 to 196 (brief: 181 to 196). D11 line 829 (matches).
  - Phase 4 closeout: line 113 (release `p6-phase4` dispatched and published). Line 126 is the stale "pending" line (matches the brief).
  - Plans index: line 16 (`p6-phase4a` on origin, released 2026-10-26) (matches).
  - Phase 5 roadmap: theme line 20 to 21; Exit D5 lines 22 to 23 (matches); Task table rows 153 to 160 (brief: 151 to 160). D9 line 565 to 567 (matches).
  - Phase 5 closeout: section 1 summary line 11; "gated P6-TW-LOAD-008 and -010 NOT RUN" line 17; "closed, trend pending ... 0 of 3 weekly points" line 18; Deviations line 63 to 64 (matches).
  - EVIDENCE.md headings: Phase 2 results 694; Phase 3 results 748; Phase 4a results 821; Phase 4 results 850; Phase 5 results 896; soak trend 1005; D9 change log 1011 (all match).
- `EVIDENCE.md` has no Phase 4c section. No roadmap or closeout mentions Phase 4c (`rg` over `docs/plans` for `phase4c` / `Phase 4c` returned nothing).

## 2. Decisions

The five owner rulings are fixed and not re-opened:

1. Phase 5 status: "closed, trend pending", with "0 of 3 weekly VALID points, per the Phase 5 closeout". The soak tags are NOT counted as valid points.
2. Phase 4 release: stated as published (tag `p6-phase4`, release note `docs/releases/p6-phase4.md`). The Phase 4 closeout is not edited; its line 126 is a stale backlog item.
3. Results source: cite `EVIDENCE.md`, linked as `../EVIDENCE.md` from `docs/`. README sections are not cited.
4. Phase 4c: one row stating "defined in no roadmap or closeout; release note `docs/releases/p6-phase4c.md` and tag `p6-phase4c` exist", linking the release note. No theme is invented.
5. Item 3 layout: ignored here.

Additional decisions (routine, with reasons):

- Table columns: Phase, Theme, Tasks and case IDs, Status, Changed from the Oct 6 plan, Sources. Six columns fit `table.tc`, the compact table class the file already uses 20 times.
- The new section heading uses `<h3 class="prim">`, which the file already uses. No new class or colour.
- Case IDs are copied from the roadmap task tables only. Gated cases keep their "(gated)" marker. Where a source says "if cheap", that is kept.
- Private finding `P6-TW-RACE-004` appears as an ID only, marked "details withheld".
- No footer change and no dated footer line. The file has no dated-line pattern besides the meta line and the footer, and the Oct 6 date stays.
- The "changed" column carries only drift a source states: Phase 2 gift-card case moved to Later; multi-instance Medusa moved from Phase 4 to Phase 3; Phase 3 and Phase 4 scopes replaced; Phase 4 split into 4a and 4b; Phase 5 not in the Oct 6 table; Phase 5 exit D5 changed by owner decision.

## 3. Goal and scope

Add one revised build-order section directly below the §9 table in `docs/master-plan.html`. It folds in the Phase 2 to Phase 5 roadmap content, the Phase 4a and 4b split, and Phase 4c, with status as each source states it.

In scope: one new section between `</table>` and the footer; the new section's heading, intro line, table and links.

## 4. Files touched

Exactly two files:

| File                                                        | Change                                               | Commit |
| ----------------------------------------------------------- | ---------------------------------------------------- | ------ |
| `docs/plans/2026-12-10-p6-master-plan-phase-2-5-fold-in.md` | NEW, this plan                                       | 1      |
| `docs/master-plan.html`                                     | Insert the new section between `</table>` and footer | 2      |

No other file. No README, roadmap, closeout, release note, workflow or test file is touched.

## 5. Oracle

The change passes when all of these hold:

1. `git diff origin/main --stat` lists only the two files above.
2. The original file, with the inserted block removed, equals `git show origin/main:docs/master-plan.html` byte for byte. This is the real test that existing rows and the footer are untouched. The brief's `grep '^-[^-]'` check cannot prove this alone, because the whole tail of the file (the table, the footer and `</html>`) is on physical line 196. Any insertion rewrites that line in git's view.
3. Every existing Oct 6 table row and the footer string appear unchanged in the new file.
4. Every relative link in the new section points to an existing path (checked with `ls` and a link extractor).
5. Every case ID in the new section appears in the source roadmap task tables (`rg -c` per ID).
6. No soak tag appears in the new section.
7. `npm run check` exits 0. Baseline: 1573 unit tests, 0 failing.

## 6. Verification plan

Commands, each with real output pasted into the report:

- `git diff origin/main --stat`
- `git diff origin/main -- docs/master-plan.html`
- `git diff origin/main -- docs/master-plan.html | grep -E '^-[^-]' || echo no-removed-lines` (expected to report the rewritten physical line 196; the byte-containment check in oracle item 2 is the real proof)
- byte-containment check: `git show origin/main:docs/master-plan.html` against the new file with the block removed (via a temp file under `/tmp`, deleted afterwards)
- link check: for each target in the new section, `ls` it
- `npm run check`; paste the `# tests`, `# pass`, `# fail` lines
- `rg -n "P6-TW-RACE-004" docs/master-plan.html`: must show the ID with "details withheld" only
- `rg -n "w44|w46|w47|w48|w49" docs/master-plan.html`: must show nothing

## 7. Commit plan

Conventional, lowercase, no trailers (no Co-Authored-By, Signed-off-by, Claude-Session or "Generated with/by" lines). Identity: the environment's `GIT_AUTHOR_*` and `GIT_COMMITTER_*`. Explicit paths only.

- Commit 1: `git add docs/plans/2026-12-10-p6-master-plan-phase-2-5-fold-in.md`; `docs(p6): plan master-plan phase 2-5 fold-in`
- Commit 2: `git add docs/master-plan.html`; `docs(p6): fold phase 2-5 revised build order into master plan`

Before each commit: `git status --porcelain` must show only the named file.

## 8. Will NOT do

- No edit to any phase roadmap, closeout, release note, README or workflow file. The Phase 4 closeout line 126 is not edited.
- No rewrite of the Oct 6 table or its footer.
- No new case IDs, and no number that a source does not state.
- No soak tag counted as a valid point.
- No PR, merge, tag, release, workflow dispatch or re-run, and no GitHub comment.
- No push to `main`, a `claude/` branch or a `plan/` branch.
- No product, harness, k6 or Playwright run. No `.env` file.

## 9. Non-applicable sections

- Code skeletons and per-step unit-test counts: n/a. Docs-only change; `npm run check` runs the same unit test set before and after.
- Locator, oracle design and CI job design sections from the Phase 1 reference: n/a. No test or CI change.

## 10. Open questions

- The Phase 4 closeout line 126 still says the release is "pending". The release is published (closeout line 113; tag `p6-phase4`). Recorded here as a backlog item for the owner. Not edited (ruling 2).
- `docs/master-plan.html` is listed in `.prettierignore`, so the prettier gate does not check it. Recorded for the owner; not changed, because the brief limits this change to two files.
- The Phase 4b row lists the "dashboard and three showcases" without a case ID, because the roadmap task table gives none. Kept as written.

## 11. Fact table

Each new sentence or cell in the section and its source. Line numbers are verified against the files named.

| #   | New text (section)                                                                                                                                                                                                                                                                 | Source file                                           | Line                    |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------- |
| 1   | Oct 6 table unchanged                                                                                                                                                                                                                                                              | `docs/master-plan.html`                               | 196                     |
| 2   | Results link `../EVIDENCE.md`                                                                                                                                                                                                                                                      | `EVIDENCE.md` (exists at repo root)                   | file                    |
| 3   | Phase 2 theme: task titles from the roadmap table                                                                                                                                                                                                                                  | `docs/plans/2026-10-22-p6-phase2-roadmap.md`          | 137-146                 |
| 4   | Phase 2 case IDs: `P6-MED-RACE-005`, `-006` (gated), `-007`, `-008`, `-009`, `-010` (gated), `-011`, `-012` (if cheap), `-013`, `-014`; `P6-CAL-RACE-006` to `-009`; `P6-TW-RACE-001`, `-004`, `-005`, `-006` (`-002`, `-003` if cheap; `-004` details withheld); `P6-OBS-DOC-001` | same                                                  | 137-146                 |
| 5   | Phase 2 status: goal met                                                                                                                                                                                                                                                           | `docs/plans/2026-10-23-p6-phase2-closeout.md`         | 16                      |
| 6   | Phase 2 change: `P6-MED-RACE-006` moved to Later                                                                                                                                                                                                                                   | same                                                  | 102                     |
| 7   | Phase 2 change: multi-instance Medusa moved to Phase 3                                                                                                                                                                                                                             | same                                                  | 103                     |
| 8   | Phase 2 tag `p6-phase2` on origin                                                                                                                                                                                                                                                  | `git ls-remote --tags origin`                         | n/a                     |
| 9   | Phase 3 theme: foundations and correctness under load                                                                                                                                                                                                                              | `docs/plans/2026-10-22-p6-phase3-roadmap.md`          | 18                      |
| 10  | Phase 3 case IDs (Tasks 1 to 11)                                                                                                                                                                                                                                                   | same                                                  | 143-153                 |
| 11  | Phase 3 change: Oct 6 content replaced by the proposal                                                                                                                                                                                                                             | same                                                  | 20-22                   |
| 12  | Phase 3 change: multi-instance Medusa moved from Phase 4                                                                                                                                                                                                                           | `docs/plans/2026-10-22-p6-phase4-roadmap.md`          | 23-26                   |
| 13  | Phase 3 status: closeout dated 2026-10-25; exit condition                                                                                                                                                                                                                          | `docs/plans/2026-10-25-p6-phase3-closeout.md`         | 3                       |
| 14  | Phase 3 tag `p6-phase3` on origin                                                                                                                                                                                                                                                  | `git ls-remote --tags origin`                         | n/a                     |
| 15  | Phase 4 theme: limits, soak and regression gates                                                                                                                                                                                                                                   | `docs/plans/2026-10-22-p6-phase4-roadmap.md`          | 21                      |
| 16  | Phase 4a = Tasks 1 to 6; 4b = Tasks 7 to 14                                                                                                                                                                                                                                        | same                                                  | 168, 172                |
| 17  | Phase 4 split D11                                                                                                                                                                                                                                                                  | same                                                  | 829                     |
| 18  | Phase 4a case IDs                                                                                                                                                                                                                                                                  | same                                                  | 183-188                 |
| 19  | Phase 4a status: interim release `p6-phase4a` released 2026-10-26                                                                                                                                                                                                                  | `docs/plans/2026-10-26-p6-phase4b-plans-index.md`     | 16                      |
| 20  | Phase 4b case IDs                                                                                                                                                                                                                                                                  | `docs/plans/2026-10-22-p6-phase4-roadmap.md`          | 189-196                 |
| 21  | Phase 4b status: release `p6-phase4` published                                                                                                                                                                                                                                     | `docs/plans/2026-10-26-p6-phase4-closeout.md`         | 113                     |
| 22  | Phase 4b change: Oct 6 content replaced; multi-instance moved to Phase 3                                                                                                                                                                                                           | `docs/plans/2026-10-22-p6-phase4-roadmap.md`          | 21, 23-26               |
| 23  | Phase 4 tags `p6-phase4`, `p6-phase4a` on origin                                                                                                                                                                                                                                   | `git ls-remote --tags origin`                         | n/a                     |
| 24  | Phase 4c: defined in no roadmap or closeout; release note and tag exist                                                                                                                                                                                                            | `docs/releases/p6-phase4c.md`; `rg` over `docs/plans` | 1-5                     |
| 25  | Phase 5 theme: Twenty under load, telemetry tier, long-term trend                                                                                                                                                                                                                  | `docs/plans/2026-10-22-p6-phase5-roadmap.md`          | 20-21                   |
| 26  | Phase 5 case IDs (Tasks 1 to 8)                                                                                                                                                                                                                                                    | same                                                  | 153-160                 |
| 27  | Phase 5 status: "closed, trend pending"                                                                                                                                                                                                                                            | `docs/plans/2026-10-29-p6-phase5-closeout.md`         | 18                      |
| 28  | Phase 5 "0 of 3 weekly VALID points, per the Phase 5 closeout"                                                                                                                                                                                                                     | same                                                  | 18                      |
| 29  | Phase 5 gated cases not run                                                                                                                                                                                                                                                        | same                                                  | 17                      |
| 30  | Phase 5 change: exit D5 changed by owner decision                                                                                                                                                                                                                                  | same                                                  | 63-64                   |
| 31  | Phase 5 exit D5 (original wording)                                                                                                                                                                                                                                                 | `docs/plans/2026-10-22-p6-phase5-roadmap.md`          | 22-23                   |
| 32  | Phase 5 tag `p6-phase5` on origin                                                                                                                                                                                                                                                  | `git ls-remote --tags origin`                         | n/a                     |
| 33  | Results links: Phase 2 / 3 / 4a / 4 / 5 sections                                                                                                                                                                                                                                   | `EVIDENCE.md`                                         | 694, 748, 821, 850, 896 |

Known gaps: the owner's phrase "0 of 3 weekly VALID points" is the owner's wording (ruling 1). The closeout says "0 of 3 weekly points" at line 18; the word VALID is not in that line. It is used because the owner's ruling requires it.

## 12. Dated line and footer

Footer unchanged. No dated line added. Heading contains the revision date `2026-12-10`, which the brief requires.
