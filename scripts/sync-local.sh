#!/usr/bin/env bash
# Bring the local checkout in sync with origin/main before publishing.
#
# The local working copy can fall behind origin/main when the hourly sync
# workflow pushes new sermons. Publishing from a stale checkout produces a
# rejected push, so refresh first and fail loudly on local edits.

set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if ! git diff --quiet || ! git diff --cached --quiet || [[ -n "$(git ls-files --others --exclude-standard)" ]]; then
  echo "error: the local checkout has uncommitted changes; commit or stash them first." >&2
  git status --short >&2
  exit 1
fi

git fetch origin main

local_head="$(git rev-parse HEAD)"
remote_head="$(git rev-parse origin/main)"
if [[ "$local_head" != "$remote_head" ]]; then
  echo "updating local main: ${local_head:0:8} -> ${remote_head:0:8}"
  git merge --ff-only origin/main
fi

echo "local main is at $(git rev-parse --short HEAD)"
echo "run 'npm run build' to refresh dist/ for the local preview server"
