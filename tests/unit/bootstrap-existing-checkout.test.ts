import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const bootstrap = join(repoRoot, "scripts", "bootstrap.sh");
const pinnedMedusaRef = /^MEDUSA_REF="([0-9a-f]{40})"$/m.exec(readFileSync(bootstrap, "utf8"))?.[1];
const folder = "medusa-dtc-starter";

const roots: string[] = [];
after(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true });
});

function git(dir: string, ...args: string[]) {
  const result = spawnSync(
    "git",
    ["-c", "user.name=test", "-c", "user.email=test@example.invalid", "-C", dir, ...args],
    { encoding: "utf8" },
  );
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}

/** A throwaway product checkout under tmpdir with two commits, checked out at the first. */
function checkout() {
  const root = mkdtempSync(join(tmpdir(), "bootstrap-ref-"));
  roots.push(root);
  const productsRoot = join(root, "products");
  const dest = join(productsRoot, folder);
  mkdirSync(dest, { recursive: true });
  git(dest, "init", "-q", ".");
  git(dest, "commit", "-q", "--allow-empty", "-m", "first");
  const first = git(dest, "rev-parse", "HEAD");
  git(dest, "commit", "-q", "--allow-empty", "-m", "second");
  git(dest, "-c", "advice.detachedHead=false", "checkout", "-q", first);
  return { root, productsRoot, dest, first };
}

function runBootstrap(script: string, productsRoot: string) {
  return spawnSync("bash", [script, "medusa"], {
    encoding: "utf8",
    env: { ...process.env, PRODUCTS_ROOT: productsRoot, BOOTSTRAP_SKIP_INSTALL: "1" },
  });
}

describe("bootstrap with an existing product checkout", () => {
  it("a checkout at the pinned ref is left as is and exits 0", () => {
    const { root, productsRoot, dest, first } = checkout();
    // A probe SHA can never equal the real pin, so run a copy of the script pinned to the checkout.
    const copyDir = join(root, "copy", "scripts");
    mkdirSync(copyDir, { recursive: true });
    const copy = join(copyDir, "bootstrap.sh");
    const text = readFileSync(bootstrap, "utf8").replace(
      /^MEDUSA_REF=".*"$/m,
      `MEDUSA_REF="${first}"`,
    );
    writeFileSync(copy, text);
    const before = {
      head: git(dest, "rev-parse", "HEAD"),
      status: git(dest, "status", "--porcelain"),
    };

    const result = runBootstrap(copy, productsRoot);

    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /already cloned .* Left as is\./);
    assert.doesNotMatch(result.stdout, /ERROR|WARN/);
    assert.equal(git(dest, "rev-parse", "HEAD"), before.head);
    assert.equal(git(dest, "status", "--porcelain"), before.status);
  });

  it("a checkout at another commit fails with an ERROR naming both SHAs and leaves it unchanged", () => {
    assert.ok(pinnedMedusaRef, "MEDUSA_REF not found in scripts/bootstrap.sh");
    const { productsRoot, dest, first } = checkout();
    const before = {
      head: git(dest, "rev-parse", "HEAD"),
      status: git(dest, "status", "--porcelain"),
    };

    const result = runBootstrap(bootstrap, productsRoot);

    assert.notEqual(result.status, 0, result.stdout + result.stderr);
    assert.match(
      result.stdout,
      new RegExp(
        `\\[bootstrap\\] ERROR .*${folder} is at ${first}, pinned ref is ${pinnedMedusaRef}\\. Fix:`,
      ),
    );
    assert.doesNotMatch(result.stdout, /WARN|Left as is|skipping Medusa pnpm install/);
    assert.equal(git(dest, "rev-parse", "HEAD"), before.head);
    assert.equal(git(dest, "status", "--porcelain"), before.status);
  });
});
