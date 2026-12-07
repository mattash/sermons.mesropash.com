// Canonical published filename for a sermon.
//
// The sync script writes these files and the verify script reads them back,
// so both must derive the name the same way.

export function optionalString(value) {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}

export function optionalNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function fileSlug(value) {
  const normalized = String(value)
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 88);
  return normalized || "sermon";
}

export function fileName(sermon) {
  const date =
    optionalString(sermon.sermonDate) ??
    optionalString(sermon.sourceVideo?.date) ??
    "undated";
  return `${date}-${sermon.id}-${fileSlug(sermon.title)}.md`;
}
