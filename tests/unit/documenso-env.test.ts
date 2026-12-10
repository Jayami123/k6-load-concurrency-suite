import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  documensoBaseUrlFromEnv,
  documensoDatabaseUrlFromEnv,
  inbucketBaseUrlFromEnv,
} from "../../src/documenso/env.ts";

const PLACEHOLDER_DB = "postgres://documenso:password@127.0.0.1:5451/documenso";

describe("documenso env", () => {
  it("defaults to the harness addresses when unset", () => {
    assert.equal(documensoBaseUrlFromEnv({}), "http://127.0.0.1:3001");
    assert.equal(documensoDatabaseUrlFromEnv({}), PLACEHOLDER_DB);
    assert.equal(inbucketBaseUrlFromEnv({}), "http://127.0.0.1:9003");
  });

  it("strips a trailing slash from URLs", () => {
    assert.equal(
      documensoBaseUrlFromEnv({ DOCUMENSO_BASE_URL: "http://127.0.0.1:4000/" }),
      "http://127.0.0.1:4000",
    );
    assert.equal(
      inbucketBaseUrlFromEnv({ INBUCKET_BASE_URL: "http://127.0.0.1:9100/" }),
      "http://127.0.0.1:9100",
    );
  });

  it("treats blank values as unset", () => {
    assert.equal(documensoBaseUrlFromEnv({ DOCUMENSO_BASE_URL: "   " }), "http://127.0.0.1:3001");
    assert.equal(documensoDatabaseUrlFromEnv({ DOCUMENSO_DB_URL: "" }), PLACEHOLDER_DB);
  });

  it("prefers P6_DOCUMENSO_DATABASE_URL over DOCUMENSO_DB_URL", () => {
    assert.equal(
      documensoDatabaseUrlFromEnv({
        P6_DOCUMENSO_DATABASE_URL: "postgres://a/p6",
        DOCUMENSO_DB_URL: "postgres://a/shared",
      }),
      "postgres://a/p6",
    );
    assert.equal(
      documensoDatabaseUrlFromEnv({ DOCUMENSO_DB_URL: "postgres://a/shared" }),
      "postgres://a/shared",
    );
  });
});
