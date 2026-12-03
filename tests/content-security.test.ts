import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { isHttpUrl } from "../src/utils/http-url";
import { sanitizeInlineHtml } from "../src/utils/sanitize-html";
import { trendsSchema } from "../src/utils/trends-schema";

const trendsFixture = JSON.parse(
  readFileSync(new URL("../src/content/tendances.json", import.meta.url), "utf8"),
);

test("sanitizes inline HTML to the strict formatting allowlist", () => {
  const html =
    '<strong onclick="run()">Keep</strong><em>this</em><code>code</code><a href="javascript:run()">link</a><script>run()</script><img src=x onerror="run()">';

  assert.equal(
    sanitizeInlineHtml(html),
    "<strong>Keep</strong><em>this</em><code>code</code>link",
  );
});

test("accepts only HTTP(S) URLs", () => {
  assert.equal(isHttpUrl("https://example.com/article"), true);
  assert.equal(isHttpUrl("http://example.com/article"), true);
  assert.equal(isHttpUrl("javascript:alert(1)"), false);
  assert.equal(isHttpUrl("data:text/html,hi"), false);
  assert.equal(isHttpUrl("not a URL"), false);
});

test("validates the current trends document at runtime", () => {
  assert.doesNotThrow(() => trendsSchema.parse(trendsFixture));

  const invalid = structuredClone(trendsFixture);
  invalid.themes[0].category = "unknown";
  assert.throws(() => trendsSchema.parse(invalid));
});
