import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function workflow() {
  return readFile(
    path.join(projectRoot, ".github", "workflows", "sync-sermons.yml"),
    "utf8",
  );
}

test("the publish step rebases onto origin/main before pushing", async () => {
  const text = await workflow();
  const rebase = text.indexOf("git pull --rebase");
  const push = text.indexOf("git push origin HEAD:main");
  assert.ok(rebase !== -1, "the publish step must rebase onto origin/main");
  assert.ok(push !== -1, "the publish step must push to origin/main");
  assert.ok(rebase < push, "the rebase must happen before the push");
});

test("the workflow checks out full history so a rebase has the commits it needs", async () => {
  const text = await workflow();
  assert.match(text, /fetch-depth:\s*0/);
});

test("the workflow verifies published sermons after pushing", async () => {
  const text = await workflow();
  const push = text.indexOf("git push origin HEAD:main");
  const verify = text.indexOf("verify-published.mjs");
  assert.ok(verify !== -1, "the workflow must verify the published sermons");
  assert.ok(verify > push, "verification must run after the push");
});
