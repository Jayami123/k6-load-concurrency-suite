import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { webhookHostFromEnv } from "../../src/receivers/env.ts";

describe("receivers env", () => {
  it("defaults the webhook host to p6-webhook.test when unset", () => {
    assert.equal(webhookHostFromEnv({}), "p6-webhook.test");
  });

  it("treats a blank webhook host as unset", () => {
    assert.equal(webhookHostFromEnv({ P6_WEBHOOK_HOST: " " }), "p6-webhook.test");
  });

  it("accepts a dotted webhook hostname and lowercases it", () => {
    assert.equal(webhookHostFromEnv({ P6_WEBHOOK_HOST: "P6-Webhook.TEST" }), "p6-webhook.test");
  });

  it("refuses an IP, localhost or a single-label webhook host as TEST BUG", () => {
    for (const host of ["127.0.0.1", "localhost", "nodots"]) {
      assert.throws(
        () => webhookHostFromEnv({ P6_WEBHOOK_HOST: host }),
        /TEST BUG: P6_WEBHOOK_HOST/,
      );
    }
  });
});
