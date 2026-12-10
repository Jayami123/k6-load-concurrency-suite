# Medusa: shared unreturned-orders helper for ghost and orphan checks

## 1. Header

- Repo: Jayami123/k6-load-concurrency-suite (P6 load-testing suite)
- Branch: `refactor/2026-12-10-p6-medusa-unreturned-orders-helper`
- Base SHA: `cac5e3d9ef779092666a41330acd7e207870ad41` (origin/main)
- Type: pure refactor, no behaviour change
- Model: Haiku 5.5 (claude-haiku-5-5)
- CI status: not applicable; no push-triggered workflow was run by this task (see section 11)

## 2. Probe findings (real output, before the change)

Probe script: `/tmp/p6-probe/probe.mts` (outside the repo, deleted before commit). It imports
`src/medusa/invariants.ts` directly with Node v22.23.3 type stripping. Recorded output: `/tmp/p6-probe/before.txt`.

Commands and output:

```
$ rg -n "checkGhostOrders|checkOrphanOrders" src tests
src/medusa/invariants.ts:244:export function checkGhostOrders(input: {
src/medusa/invariants.ts:258:export function checkOrphanOrders(input: {
src/medusa/run-promo-case.ts:22:  checkGhostOrders,
src/medusa/run-promo-case.ts:189:          ...checkGhostOrders({ liveOrderIds: live.map((o) => o.id), httpOrderIds }),
src/medusa/run-case.ts:18:  checkOrphanOrders,
src/medusa/run-case.ts:351:            ...checkOrphanOrders({
tests/unit/medusa-invariants.test.ts:5:  checkGhostOrders,
tests/unit/medusa-invariants.test.ts:6:  checkOrphanOrders,
tests/unit/medusa-invariants.test.ts:294:  it("checkGhostOrders passes when every live order came back from a checkout", () => {
tests/unit/medusa-invariants.test.ts:296:      checkGhostOrders({ liveOrderIds: ["o1", "o2"], httpOrderIds: ["o2", "o1"] }),
tests/unit/medusa-invariants.test.ts:301:  it("checkGhostOrders names a live order no checkout returned", () => {
tests/unit/medusa-invariants.test.ts:302:    const out = checkGhostOrders({ liveOrderIds: ["o1", "o9"], httpOrderIds: ["o1"] });
tests/unit/medusa-invariants.test.ts:456:describe("checkOrphanOrders (F-M5)", () => {
tests/unit/medusa-invariants.test.ts:459:      checkOrphanOrders({ liveOrderIds: ["o1"], returnedOrderIds: ["o1", "o2"], attempt: "t0a1" }),
tests/unit/medusa-invariants.test.ts:465:    const lines = checkOrphanOrders({
tests/unit/medusa-invariants.test.ts:474:    const [line] = checkOrphanOrders({

$ node --test tests/unit/medusa-invariants.test.ts
# tests 55
# suites 6
# pass 55
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 167.85273
```

Probe output (before the change):

```
ghost dup live [a,a,b] ret [a]: ["SUSPECTED PRODUCT BUG: order b exists but no checkout returned it (F-M2)"]
ghost empty live: []
ghost empty both: []
ghost live not in set: ["SUSPECTED PRODUCT BUG: order o9 exists but no checkout returned it (F-M2)"]
ghost dup returned [a,a] live [b]: ["SUSPECTED PRODUCT BUG: order b exists but no checkout returned it (F-M2)"]
ghost order kept [c,a,b] ret []: ["SUSPECTED PRODUCT BUG: order c exists but no checkout returned it (F-M2)","SUSPECTED PRODUCT BUG: order a exists but no checkout returned it (F-M2)","SUSPECTED PRODUCT BUG: order b exists but no checkout returned it (F-M2)"]
orphan dup live [a,a,b] ret [a]: ["SUSPECTED: orphan order (F-M5): order b in attempt t1"]
orphan empty live: []
orphan empty both: []
orphan live not in set: ["SUSPECTED: orphan order (F-M5): order o9 in attempt t0a1"]
orphan order kept [c,a,b] ret []: ["SUSPECTED: orphan order (F-M5): order c in attempt t2","SUSPECTED: orphan order (F-M5): order a in attempt t2","SUSPECTED: orphan order (F-M5): order b in attempt t2"]
ghost dup unreturned [b,b] ret []: ["SUSPECTED PRODUCT BUG: order b exists but no checkout returned it (F-M2)","SUSPECTED PRODUCT BUG: order b exists but no checkout returned it (F-M2)"]
orphan dup unreturned [b,b] ret []: ["SUSPECTED: orphan order (F-M5): order b in attempt t3","SUSPECTED: orphan order (F-M5): order b in attempt t3"]
```

Findings: duplicates in `liveOrderIds` are not removed. Each unreturned occurrence produces its own line, in input order.

## 3. Resolved decisions

1. One private helper in `src/medusa/invariants.ts`:
   `function unreturnedLiveOrderIds(liveOrderIds: readonly string[], returnedOrderIds: readonly string[]): string[]`.
   It returns the live ids not in the returned set, in original order, duplicates kept (same as today).
2. `checkGhostOrders` and `checkOrphanOrders` keep their names, their input field names
   (`httpOrderIds` for ghost, `returnedOrderIds` and `attempt` for orphan) and their message texts, byte-identical.
3. The F-M2 and F-M5 labels stay different on purpose. The ghost check is a product-bug suspicion; the orphan check is an
   annotation that the runner records and then cancels. Only the filter is shared.
4. Callers (`run-promo-case.ts`, `run-case.ts`) are not changed.
5. Existing tests are not changed. New tests only add coverage of the shared behaviour.

## 4. Goal and scope

Goal: remove the duplicated filter logic (`new Set(...)`, `.filter(!has)`) from the two functions. No behaviour change.

In scope: `src/medusa/invariants.ts` (helper and two call sites), `tests/unit/medusa-invariants.test.ts` (new `it`
blocks only), this plan file.

## 5. Files touched

| Path                                                          | Change               | Reason                                                                                   |
| ------------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------- |
| `docs/plans/2026-12-10-p6-medusa-unreturned-orders-helper.md` | NEW                  | This plan (commit 1).                                                                    |
| `src/medusa/invariants.ts`                                    | EDIT                 | Add private helper `unreturnedLiveOrderIds`; both exported functions call it (commit 2). |
| `tests/unit/medusa-invariants.test.ts`                        | EDIT, additions only | New `it` blocks for order, duplicates and empty input (commit 3).                        |

Not touched: `src/medusa/run-case.ts`, `src/medusa/run-promo-case.ts`, `.github/workflows/*`, `package.json`, anything under
`node_modules/qa-portfolio-harness` or a product fork.

## 6. Code skeletons

Helper (NEW, private, not exported):

```ts
/** Live order ids that no checkout returned. Input order and duplicates are kept. Shared by -005/-012 and -001. */
function unreturnedLiveOrderIds(
  liveOrderIds: readonly string[],
  returnedOrderIds: readonly string[],
): string[] {
  const returned = new Set(returnedOrderIds);
  return liveOrderIds.filter((id) => !returned.has(id));
}
```

Ghost check (EDIT body only; signature and message unchanged):

```ts
export function checkGhostOrders(input: {
  liveOrderIds: readonly string[];
  httpOrderIds: readonly string[];
}): string[] {
  return unreturnedLiveOrderIds(input.liveOrderIds, input.httpOrderIds).map(
    (id) => `SUSPECTED PRODUCT BUG: order ${id} exists but no checkout returned it (F-M2)`,
  );
}
```

Orphan check (EDIT body only; signature and message unchanged):

```ts
export function checkOrphanOrders(input: {
  liveOrderIds: readonly string[];
  returnedOrderIds: readonly string[];
  attempt: string;
}): string[] {
  return unreturnedLiveOrderIds(input.liveOrderIds, input.returnedOrderIds).map(
    (id) => `SUSPECTED: orphan order (F-M5): order ${id} in attempt ${input.attempt}`,
  );
}
```

Keep the existing JSDoc comments above both functions (the orphan comment says it is never a violation).

Tests (NEW `it` blocks, appended in a new `describe` at the end of the file; no existing line changed):

```ts
describe("unreturned live orders (shared by ghost and orphan checks)", () => {
  it("keeps the input order of unreturned live orders (ghost and orphan)", () => {
    // expected values come from the probe in section 2
    assert.deepEqual(checkGhostOrders({ liveOrderIds: ["c", "a", "b"], httpOrderIds: [] }).map((l) => l.split(" ")[3]), ["c", "a", "b"]);
    assert.deepEqual(checkOrphanOrders({ liveOrderIds: ["c", "a", "b"], returnedOrderIds: [], attempt: "t2" }).map((l) => l.split(" ")[6]), ["c", "a", "b"]);
  });
  it("keeps duplicate unreturned live ids as one line each (ghost and orphan)", () => { ... expects 2 lines for [b,b] ... });
  it("empty live input gives [] (ghost and orphan)", () => { ... });
});
```

The exact assertions are written in step 4, using the probe values verbatim.

## 7. Oracle

- Behaviour oracle: the probe output in section 2 (`/tmp/p6-probe/before.txt`) must be byte-identical after the change.
- Message oracle: the existing unit assertions at `tests/unit/medusa-invariants.test.ts:294-306` and `:456-482` pass unchanged.
- Diff oracle: `git diff origin/main` shows no removed assertion line in the test file, and no diff in `run-case.ts` or `run-promo-case.ts`.

## 8. Verification plan

1. Before change: probe (section 2) and `node --test tests/unit/medusa-invariants.test.ts` (55 pass) recorded.
2. After commit 2: re-run the probe to `/tmp/p6-probe/after-2.txt`; `diff before.txt after-2.txt` must be empty.
3. After commit 3: re-run the probe to `/tmp/p6-probe/after.txt`; diff must be empty. Unit file must show 55 + new tests, 0 failing.
4. `git diff origin/main -- src/medusa/run-case.ts src/medusa/run-promo-case.ts` must be empty.
5. `git diff origin/main -- tests/unit/medusa-invariants.test.ts` must contain only `+` lines (plus the trailing-newline context).
6. `npm run check` must exit 0. Totals are reported as real numbers. Expected: baseline 1573 unit tests, 0 failing on main, plus the new tests.
7. No product, harness, k6 or Playwright run. Medusa is not started. Verification is unit-level and the probe only.

## 9. Commit plan

| #   | Subject                                                            | Files                                  |
| --- | ------------------------------------------------------------------ | -------------------------------------- |
| 1   | `docs(p6): plan shared unreturned-orders helper`                   | the plan file only                     |
| 2   | `refactor(p6): share unreturned-order filter in medusa invariants` | `src/medusa/invariants.ts`             |
| 3   | `test(p6): cover shared unreturned-order behaviour`                | `tests/unit/medusa-invariants.test.ts` |

Each commit: `git status --porcelain` shows only its files; `git add <explicit path>`; no trailers; identity from the
environment (`GIT_AUTHOR_*` / `GIT_COMMITTER_*` are set, not rewritten).

## 10. Will NOT do

- No change to message strings, field names or exported signatures.
- No change to F-M2 / F-M5 labels or to the "never a violation" rule for orphans.
- No de-duplication of `liveOrderIds` (that would change behaviour).
- No change to callers, workflows, `package.json`, CI, or any product code.
- No new dependency, environment variable, report format or backlog file.
- No Medusa run, no k6, no Playwright, no harness run.
- No PR, merge, tag, release, workflow dispatch or GitHub comment.

## 11. Open questions and notes

- Branch rule: `docs/agent-rules.md` rule 10 asks for the plan to go on a `plan/...` branch. The owner's instructions for this task
  say to commit the plan on the refactor branch and never push a `plan/` branch. The owner's instructions are followed; the
  plan therefore lives in this branch's commit 1. Not verified whether the owner wants it split out later.
- No CI run is part of this task. The push triggers whatever workflow the repo already has; no workflow is dispatched or re-run.
- Rule 19 (phase closeout) is not applicable: this is a refactor, not a phase end.
- Rule 9 contradictions with the roadmap: none found; this change is not in any phase roadmap.
