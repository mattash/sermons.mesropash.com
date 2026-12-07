#!/usr/bin/env node
// Fail the sync run when the published content did not reach origin/main.
//
// The publish step commits Markdown to a checkout that can start behind
// origin/main, so a stale push is rejected. This check reads origin/main
// directly and confirms every sermon the archive API exposes is present.

import { execFileSync } from "node:child_process";

import { fileName } from "./sermon-filename.mjs";

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8" }).trim();

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

let originMain;
try {
  originMain = git("rev-parse", "origin/main");
} catch {
  fail("origin/main could not be resolved; fetch the repository first.");
}

const published = new Set(
  git("ls-tree", "-r", "--name-only", originMain)
    .split("\n")
    .filter((path) => path.startsWith("src/content/sermons/"))
    .map((path) => path.slice("src/content/sermons/".length)),
);

const apiUrl =
  process.env.SERMON_ARCHIVE_API_URL ??
  "https://sermons.mesropash.com/api/v1/sermons";

const headers = { Accept: "application/json", "User-Agent": "sermons-mesropash-verify/1.0" };

const response = await fetch(apiUrl, { headers });
if (!response.ok) {
  fail(`Sermon API request failed (${response.status}) for ${apiUrl}`);
}
const index = await response.json();
if (index.schemaVersion !== "1.0" || !Array.isArray(index.sermons)) {
  fail("The sermon API returned an unsupported index schema.");
}

const origin = new URL(apiUrl).origin;
const missing = [];
for (const summary of index.sermons) {
  const id = Number(summary.id);
  if (!Number.isInteger(id) || id <= 0) {
    fail(`Invalid sermon id in index: ${summary.id}`);
  }
  const detailUrl = new URL(summary.href ?? `/api/v1/sermons/${id}`, origin);
  const detailResponse = await fetch(detailUrl, { headers });
  if (!detailResponse.ok) {
    fail(`Sermon ${id} detail request failed (${detailResponse.status}).`);
  }
  const detail = await detailResponse.json();
  const sermon = detail.sermon;
  if (!sermon || Number(sermon.id) !== id) {
    fail(`The sermon detail response for ${id} does not match the index.`);
  }
  const expected = fileName(sermon);
  if (!published.has(expected)) {
    missing.push(expected);
  }
}

if (missing.length > 0) {
  fail(
    `${missing.length} sermon(s) are missing from origin/main:` +
      `\n${missing.join("\n")}`,
  );
}

console.log(
  JSON.stringify(
    { ok: true, originMain, published: published.size, verified: index.sermons.length },
    null,
    2,
  ),
);
