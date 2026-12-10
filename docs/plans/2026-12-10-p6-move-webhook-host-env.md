# P6 refactor: move `webhookHostFromEnv` to the receivers env helper

## 1. Header

- Repo: `Jayami123/k6-load-concurrency-suite` (P6).
- Branch: `refactor/2026-12-10-p6-move-webhook-host-env`, created from `origin/main` (`git checkout -b ... origin/main`).
- Base: `main @ cac5e3d9ef779092666a41330acd7e207870ad41`. Verified 2026-12-10: `git fetch origin` then `git rev-parse origin/main` printed `cac5e3d9ef779092666a41330acd7e207870ad41`.
- Kind: pure refactor. Behaviour must not change: every return value, default, error text and assertion stays byte-identical.
- Plan file: `docs/plans/2026-12-10-p6-move-webhook-host-env.md`.

## 2. Probe findings (real output, run before any change)

Command 1: `rg -n "webhookHostFromEnv" src tests`

```
tests/cal/races/cal-race-009-double-confirm.spec.ts:15:import { webhookHostFromEnv } from "../../../src/documenso/env.ts";
tests/cal/races/cal-race-009-double-confirm.spec.ts:49:    publicHost: webhookHostFromEnv(),
tests/cal/races/cal-race-007-confirm-vs-cancel.spec.ts:15:import { webhookHostFromEnv } from "../../../src/documenso/env.ts";
tests/cal/races/cal-race-007-confirm-vs-cancel.spec.ts:49:    publicHost: webhookHostFromEnv(),
src/documenso/env.ts:22:export function webhookHostFromEnv(env: NodeJS.ProcessEnv = process.env): string {
tests/documenso/races/doc-race-002-double-submit.spec.ts:7:  webhookHostFromEnv,
tests/documenso/races/doc-race-002-double-submit.spec.ts:29:        webhookHost: webhookHostFromEnv(),
tests/documenso/races/doc-race-001-last-recipients.spec.ts:7:  webhookHostFromEnv,
tests/documenso/races/doc-race-001-last-recipients.spec.ts:28:    webhookHost: webhookHostFromEnv(),
tests/documenso/races/documenso-self-test.spec.ts:22:  webhookHostFromEnv,
tests/documenso/races/documenso-self-test.spec.ts:53:  const host = webhookHostFromEnv();
tests/documenso/races/documenso-self-test.spec.ts:87:  const webhookHost = webhookHostFromEnv();
src/load/products/documenso.ts:8:  webhookHostFromEnv,
src/load/products/documenso.ts:78:      webhookHost: webhookHostFromEnv(),
tests/unit/documenso-env.test.ts:7:  webhookHostFromEnv,
tests/unit/documenso-env.test.ts:17:    assert.equal(webhookHostFromEnv({}), "p6-webhook.test");
tests/unit/documenso-env.test.ts:34:    assert.equal(webhookHostFromEnv({ P6_WEBHOOK_HOST: " " }), "p6-webhook.test");
tests/unit/documenso-env.test.ts:52:    assert.equal(webhookHostFromEnv({ P6_WEBHOOK_HOST: "P6-Webhook.TEST" }), "p6-webhook.test");
tests/unit/documenso-env.test.ts:58:        () => webhookHostFromEnv({ P6_WEBHOOK_HOST: host }),
```

Result: the caller list matches the brief. There are seven importing files (two Cal specs, three Documenso race specs, `src/load/products/documenso.ts`, and the unit test). No other caller exists.

Command 2: `rg -n "documenso/env" tests/cal src tests`

```
tests/cal/races/cal-race-009-double-confirm.spec.ts:15:import { webhookHostFromEnv } from "../../../src/documenso/env.ts";
tests/cal/races/cal-race-007-confirm-vs-cancel.spec.ts:15:import { webhookHostFromEnv } from "../../../src/documenso/env.ts";
src/load/reconcile/index.ts:5:import { documensoDatabaseUrlFromEnv } from "../../documenso/env.ts";
src/load/products/documenso.ts:9:} from "../../documenso/env.ts";
src/load/cases.ts:57:import { documensoDatabaseUrlFromEnv } from "../documenso/env.ts";
src/load/pipeline-stage.ts:7:import { documensoDatabaseUrlFromEnv } from "../documenso/env.ts";
tests/unit/documenso-env.test.ts:8:} from "../../src/documenso/env.ts";
src/load/doc/exactly-once-stage.ts:7:import { documensoDatabaseUrlFromEnv } from "../../documenso/env.ts";
tests/documenso/races/doc-race-002-double-submit.spec.ts:8:} from "../../../src/documenso/env.ts";
tests/documenso/races/doc-race-001-last-recipients.spec.ts:8:} from "../../../src/documenso/env.ts";
tests/documenso/races/documenso-self-test.spec.ts:23:} from "../../../src/documenso/env.ts";
tests/documenso/api/doc-obs-001-signin-errors.spec.ts:7:import { documensoBaseUrlFromEnv, inbucketBaseUrlFromEnv } from "../../../src/documenso/env.ts";
src/load/telemetry/stages.ts:4:import { documensoDatabaseUrlFromEnv } from "../../documenso/env.ts";
```

Result: the two Cal specs are the only `tests/cal` files that import from `src/documenso/env.ts`, and both do it only for `webhookHostFromEnv`. Other importers use `documensoDatabaseUrlFromEnv`, `documensoBaseUrlFromEnv` or `inbucketBaseUrlFromEnv`, and those stay in `src/documenso/env.ts`.

Command 3: `node --test tests/unit/documenso-env.test.ts` (same flag form as `test:unit` in `package.json:31`, `node --test tests/unit/*.test.ts`)

```
# tests 6
# suites 1
# pass 6
# fail 0
```

Command 4 (baseline): `npm run test:unit` on the base commit, exit 0.

```
# tests 1573
# suites 346
# pass 1573
# fail 0
```

Current `src/documenso/env.ts` helpers: `strip` (line 1) and `val` (line 2). After the move, `strip` is still used by `documensoBaseUrlFromEnv` and `inbucketBaseUrlFromEnv`, and `val` is still used by all three other exports. So neither helper is removed from `src/documenso/env.ts`.

## 3. Decisions

- **D1. Destination:** `src/receivers/env.ts` (NEW). `src/receivers/webhook-receiver.ts` is the shared receiver. `src/races/env.ts` is the race-trial parser and is not the destination.
- **D2. Helper copy:** copy the one-line `val` helper into `src/receivers/env.ts` verbatim. Reason: the helper is one line. Importing it from `src/documenso/env.ts` would keep the receiver depending on the Documenso module, which is the coupling this refactor removes.
- **D3. No re-export:** `src/documenso/env.ts` does not re-export `webhookHostFromEnv`. All seven importers are switched in the same change, so a re-export would only hide the old location.
- **D4. Test split:** the four `webhookHostFromEnv` assertions move to a new `tests/unit/receivers-env.test.ts`. Assertions that test Documenso URLs stay in `tests/unit/documenso-env.test.ts`, with their values unchanged.
- **D5. Commit split keeps every commit green:** the unit test's import is switched in the same commit as the move (commit 2). Otherwise `test:unit` would fail between commits 2 and 3.

## 4. Goal and scope

Goal: `webhookHostFromEnv` lives in `src/receivers/env.ts`. Its body, comment and error text are identical to the source. Every caller imports it from the new module. The Cal specs no longer import from `src/documenso/`.

In scope:

- `src/receivers/env.ts` (NEW)
- `src/documenso/env.ts` (function removed)
- 7 importers (see section 5)
- `tests/unit/documenso-env.test.ts` (import switch, then the four assertions removed)
- `tests/unit/receivers-env.test.ts` (NEW, the four assertions moved)

Out of scope: `src/races/env.ts`, `.github/workflows/*`, product forks, the harness, `node_modules/qa-portfolio-harness`, dependencies, and any new env variable.

## 5. Files touched

| File                                                         | Change                                                         | Reason                                                        |
| ------------------------------------------------------------ | -------------------------------------------------------------- | ------------------------------------------------------------- |
| `src/receivers/env.ts`                                       | NEW                                                            | Holds `webhookHostFromEnv` (verbatim) and a copy of `val`     |
| `src/documenso/env.ts`                                       | remove `webhookHostFromEnv` (lines 21-34)                      | Moved out; `strip` and `val` stay because they are still used |
| `src/load/products/documenso.ts`                             | import at lines 8-9 switched                                   | Caller (line 78)                                              |
| `tests/documenso/races/documenso-self-test.spec.ts`          | import at lines 22-23 switched                                 | Callers at lines 53, 87                                       |
| `tests/documenso/races/doc-race-001-last-recipients.spec.ts` | import at lines 7-8 switched                                   | Caller at line 28                                             |
| `tests/documenso/races/doc-race-002-double-submit.spec.ts`   | import at lines 7-8 switched                                   | Caller at line 29                                             |
| `tests/cal/races/cal-race-007-confirm-vs-cancel.spec.ts`     | import at line 15 switched                                     | Caller at line 49; no `src/documenso` import remains          |
| `tests/cal/races/cal-race-009-double-confirm.spec.ts`        | import at line 15 switched                                     | Caller at line 49; no `src/documenso` import remains          |
| `tests/unit/documenso-env.test.ts`                           | import switched (commit 2); four assertions removed (commit 3) | Lines 7, 17, 34, 52, 58                                       |
| `tests/unit/receivers-env.test.ts`                           | NEW (commit 3)                                                 | The four moved assertions, same values                        |
| `docs/plans/2026-12-10-p6-move-webhook-host-env.md`          | NEW (commit 1)                                                 | This plan                                                     |

Only the new module is a new file. No other file is created.

## 6. Oracle

1. The moved function is byte-identical. Compare the source text from the base with the new file: `git show origin/main:src/documenso/env.ts | sed -n '21,34p'` against `sed -n '1,200p' src/receivers/env.ts` (the function lines). The diff must be empty.
2. The four assertions keep the same input, expected value and matcher. The only difference is the file they live in.
3. The unit count changes only by the new test cases. Expected: 1573 plus the cases in the new file, minus none. The real number is taken from the output, not from this plan.

## 7. Verification plan (paste real output)

1. `rg -n "documenso/env" tests/cal` prints nothing.
2. `rg -n "webhookHostFromEnv" src/documenso` prints nothing.
3. `rg -n "webhookHostFromEnv" src tests` shows only `src/receivers/env.ts`, the seven callers, and the two test files.
4. `npm run check` exits 0. Record `# tests`, `# pass`, `# fail` from `test:unit`.
5. `node --test tests/unit/receivers-env.test.ts` and `node --test tests/unit/documenso-env.test.ts` each show `# fail 0`.
6. `git diff origin/main --stat` and `git diff origin/main -- src/receivers/env.ts`.
7. Identity and trailer check before push:
   - `git log --format='%an <%ae> | %cn <%ce> | %s' origin/main..HEAD`
   - `git log --format=%B origin/main..HEAD | grep -iE 'co-authored|signed-off|claude|generated' || echo clean`

## 8. Commit plan (Conventional, lowercase, no trailer, explicit paths)

1. `docs(p6): plan for moving the webhook host env helper`. Stage: `docs/plans/2026-12-10-p6-move-webhook-host-env.md`.
2. `refactor(p6): move webhook host env helper to receivers`. Stage: `src/receivers/env.ts`, `src/documenso/env.ts`, the seven importers, and `tests/unit/documenso-env.test.ts` (import line only).
3. `test(p6): move webhook host env assertions to receivers env tests`. Stage: `tests/unit/receivers-env.test.ts`, `tests/unit/documenso-env.test.ts`.

Each commit runs `npm run check` before it is made. Commit 1 changes only docs, so `check` is run once before the push.

## 9. Will NOT do

- No re-export of `webhookHostFromEnv` from `src/documenso/env.ts`.
- No change to `src/races/env.ts` or any other env helper.
- No change to any `.github/workflows/*` file.
- No change to expected values, assertion matchers, or the error text.
- No `test.skip`, `test.fixme`, `test.only`, or `console.log`.
- No new dependency, env variable, report format or backlog file.
- No run of any product, the harness, k6 or Playwright.
- No push to `main` or to any `claude/` or `plan/` branch, no PR, no merge, no tag, no workflow dispatch.

## 10. Open questions for the maintainer

1. **Branch type.** `docs/agent-rules.md` rule A.1 lists `feat`, `fix`, `docs`, `chore`, `ci` and `test` as branch types. `refactor` is not in that list. The task names `refactor/2026-12-10-p6-move-webhook-host-env` explicitly, so the branch keeps that name. The maintainer should confirm.
2. **Plan location.** Rule B.10 says plans go on a `plan/...` branch with no PR. The task asks for the plan as commit 1 on this branch. This plan follows the task. The maintainer should confirm.
