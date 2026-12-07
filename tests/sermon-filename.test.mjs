import test from "node:test";
import assert from "node:assert/strict";
import { fileName, fileSlug } from "../scripts/sermon-filename.mjs";

test("published filenames use the sermon date, id and a slug", () => {
  assert.equal(
    fileName({ id: 170, sermonDate: "2026-12-06", title: "God’s Invitation to the Banquet" }),
    "2026-12-06-170-god-s-invitation-to-the-banquet.md",
  );
});

test("filenames fall back to the video date and then to undated", () => {
  assert.equal(
    fileName({ id: 12, sourceVideo: { date: "2024-03-31" }, title: "Eve" }),
    "2024-03-31-12-eve.md",
  );
  assert.equal(fileName({ id: 13, title: "" }), "undated-13-sermon.md");
});

test("slug drops accents and punctuation but keeps readable words", () => {
  assert.equal(fileSlug("Là哪儿"), "la");
  assert.equal(fileSlug("Serbian — The Lord’s Table"), "serbian-the-lord-s-table");
  assert.equal(fileSlug("..."), "sermon");
});
