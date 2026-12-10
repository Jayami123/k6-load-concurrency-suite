# Bootstrap: fail clearly when an existing product checkout is not at the pinned ref

## 1. Header

- Repo: [Jayami123/k6-load-concurrency-suite](https://github.com/Jayami123/k6-load-concurrency-suite) · P6.
- Branch: `fix/2026-12-10-p6-bootstrap-existing-checkout-ref` (created from `origin/main`).
- Base: **main @ `cac5e3d9ef779092666a41330acd7e207870ad41`**. Verified 2026-12-10 with `git fetch origin` and `git rev-parse origin/main`.
- Plan commit: this file, committed alone as commit 1 on the fix branch.
- Owner decision (fixed, not re-opened): **fail clearly**. Do not fetch, reset, check out, pull or overwrite anything in an existing product folder.

## 2. Probe findings (run before any change)

Probe folder: `/tmp/p6probe.OGbkvC` (throwaway, outside the repo, to be removed after the tests are written).

How the script builds the product path (`scripts/bootstrap.sh`, `product_dir`, line 24): medusa maps to the folder `medusa-dtc-starter` under `PRODUCTS_ROOT`. `clone_pinned` only clones when `$dest/.git` is missing. The probe created `products/medusa-dtc-starter` with `git init` first, so the `.git` branch was taken and no network was used.

Two commits in the probe repo: `A = 03abe6ce90816fb23ed709b95086a1909750b622` (checked out), `B = 3744fc076385a9740cddd797f67fa1cc7c83135d` (other). The pinned `MEDUSA_REF` is `f677db438f27294fc50e4c7c6612e71ff38eeff5`, so the real script is in the different-ref case with this checkout.

**(b) Different-ref case, current script, unchanged (real output):**

```
[bootstrap] PRODUCTS_ROOT=/tmp/p6probe.OGbkvC/products
[bootstrap] WARN /tmp/p6probe.OGbkvC/products/medusa-dtc-starter is at 03abe6ce90816fb23ed709b95086a1909750b622, pinned ref is f677db438f27294fc50e4c7c6612e71ff38eeff5. Left as is.
[bootstrap] BOOTSTRAP_SKIP_INSTALL=1; skipping Medusa pnpm install.
[bootstrap] done
exit=0
```

The checkout afterwards: HEAD unchanged (`03abe6c…`), `git status --porcelain` empty.

**(a) Matching case, current script (a copy in the probe folder with `MEDUSA_REF` replaced by `A`; the real pin cannot equal a probe SHA):**

```
[bootstrap] PRODUCTS_ROOT=/tmp/p6probe.OGbkvC/products
[bootstrap] /tmp/p6probe.OGbkvC/products/medusa-dtc-starter already cloned (03abe6ce90816fb23ed709b95086a1909750b622). Left as is.
[bootstrap] BOOTSTRAP_SKIP_INSTALL=1; skipping Medusa pnpm install.
[bootstrap] done
exit=0
```

**(c) Fresh clone:** not attempted. The folder existed with `.git`, so the clone branch (which needs the network) was never reached.

Read-only check: `PRODUCTS_ROOT` is unset in this session, so no real product folder was compared. Nothing was run against a real folder.

## 3. Decisions

1. **Fail clearly.** When an existing checkout's HEAD is not the pinned ref (40-hex pins only), print one `ERROR` line through the existing `log` helper and `exit 1`. This happens before any dependency install for that product. The same rule applies to every product (one code path in `clone_pinned`).
2. **Uncommitted changes with the pinned ref:** keep the current "Left as is." behaviour. Untracked files are not inspected. The check compares HEAD only, as today.
3. **Matching ref:** unchanged. Same log line, same return.
4. **Why not fetch and check out:** the owner decided against it. A fetch or checkout in an existing folder can discard or hide local work, and it changes a folder the owner may be using. The fetch-and-checkout alternative from the backlog is not implemented here.
5. **Non-SHA refs:** the existing `[[ "$ref" =~ ^[0-9a-f]{40}$ ]]` guard stays. Every current pin is a 40-hex SHA, so this changes nothing today. Open question 2.

## 4. Goal and scope

- Goal: an existing product checkout at a commit other than its pinned ref stops `bootstrap.sh` with a non-zero exit and a message that names the folder, both SHAs and the fix.
- In scope: `clone_pinned()` and the header comment on line 4 of `scripts/bootstrap.sh`; one new unit test file.
- Out of scope: any `*_REF` value, any `.github/workflows/*` file, any timeout, any product fork, the harness, `node_modules/qa-portfolio-harness`, `.cursor/environment.json`, README/docs other than this plan.

## 5. Files touched

| File                                                          | Action | Reason                                                                                                       |
| ------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------ |
| `docs/plans/2026-12-10-p6-bootstrap-existing-checkout-ref.md` | NEW    | This plan (commit 1).                                                                                        |
| `scripts/bootstrap.sh`                                        | edit   | `clone_pinned()` mismatch branch becomes `ERROR` + `exit 1`; header line 4 says a mismatch fails (commit 2). |
| `tests/unit/bootstrap-existing-checkout.test.ts`              | NEW    | Proves the matching, different-ref and unchanged-checkout cases (commit 3).                                  |

## 6. Oracle

- Matching ref: exit 0, output contains `Left as is.`, no `ERROR`.
- Different ref: exit non-zero (1), output contains one `ERROR` line that names the folder, the checkout HEAD and the pinned ref, and says how to fix it. No `WARN`. No `pnpm install` line (`BOOTSTRAP_SKIP_INSTALL=1` is set anyway, so the install line is not the proof; the exit before it is).
- Different ref: the checkout's `git rev-parse HEAD` and `git status --porcelain` are identical before and after.

## 6a. Code skeleton (commit 2)

The `clone_pinned` function after the change (the matching branch and the clone branch are unchanged):

```bash
clone_pinned() {
  local url="$1" ref="$2" dest="$3"
  if [ -d "$dest/.git" ]; then
    local head
    head="$(git -C "$dest" rev-parse HEAD 2>/dev/null || echo unknown)"
    if [[ "$ref" =~ ^[0-9a-f]{40}$ ]] && [ "$head" != "$ref" ]; then
      log "ERROR $dest is at $head, pinned ref is $ref. Fix: check the product fork out at $ref yourself, or remove the folder so bootstrap can clone it."
      exit 1
    fi
    log "$dest already cloned ($head). Left as is."
    return
  fi
  # ... clone branch unchanged ...
```

Line 4 becomes: `# Idempotent: an existing checkout is never reset, pulled or overwritten. An existing checkout at another ref fails.`

## 7. Verification plan (hard gate before push; real output)

1. `shellcheck scripts/bootstrap.sh` exit 0, no output (before and after).
2. The three probe cases (a), (b), (c) before and after the change, real output.
3. `npm run test:unit` count: baseline on main 1573 with 0 failing. After commit 2: 1573. After commit 3: 1573 + the new tests (expected 2 `it` blocks, so 1575; the real number is reported).
4. `git diff origin/main -- .github` is empty.
5. `npm run check` exit 0.
6. Temp folders from the probe and the tests are removed.

## 8. Commit plan

| #   | Subject                                                                      | Files                                                         |
| --- | ---------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | `docs(p6): plan bootstrap existing checkout ref check`                       | `docs/plans/2026-12-10-p6-bootstrap-existing-checkout-ref.md` |
| 2   | `fix(p6): fail bootstrap when an existing checkout is not at the pinned ref` | `scripts/bootstrap.sh`                                        |
| 3   | `test(p6): cover bootstrap existing checkout ref cases`                      | `tests/unit/bootstrap-existing-checkout.test.ts`              |

Each `git add` names its paths. No `git add -A`. No trailers. Identity from the environment.

## 9. Will NOT do

- No fetch, reset, checkout or pull in an existing product folder.
- No automatic repair of a wrong checkout.
- The fetch-and-checkout alternative from the backlog is not implemented. The owner can choose it at review.
- No change to pinned refs, workflows, timeouts or `.cursor/environment.json`.
- No new dependency, env variable or report format.

## 10. Open questions for the owner

1. **Multi-product runs.** `bootstrap.sh medusa cal` processes products in order. If `medusa` installs and `cal` mismatches, `medusa` is already installed when the script exits. Pre-checking every product before any install would fix that, but it changes `main()`, which this decision keeps out of scope. Left as is; the owner decides.
2. **Non-SHA refs.** The guard keeps non-SHA refs on the old "Left as is." path. Every current pin is a SHA. Should a non-SHA ref also fail? Not changed here.
3. **Existing scripted setups.** Some plans use `PRODUCTS_ROOT=... bash scripts/bootstrap.sh documenso` on shared VMs. A stale checkout there will now stop the script. That is the intended change, but the owner should know it can stop a session that used to continue.
