#!/usr/bin/env bash
# Emergency workflow: create an isolated worktree for one issue.
#   bash scripts/lme-worktree.sh <issue-number> <slug>
# Creates ../wt/<slug> on branch lme/<issue>-<slug> from origin/last_minute_emergency and
# junctions node_modules to the main checkout (no install). Prints the worktree path.
# NEVER delete node_modules in a worktree, run `git clean` there, or remove the worktree:
# the junction points at the shared install. The lead cleans up.
set -euo pipefail
issue="$1"
slug="$2"
main="$(cd "$(git rev-parse --git-common-dir)/.." && pwd)"
wt="$main/../wt/$slug"
branch="lme/$issue-$slug"
mkdir -p "$main/../wt"
git -C "$main" fetch -q origin last_minute_emergency
if [ -d "$wt" ]; then
  echo "worktree exists: $wt" >&2
else
  git -C "$main" worktree add -q "$wt" -b "$branch" origin/last_minute_emergency
  (cd "$wt" && cmd //c "mklink /J node_modules ..\\..\\la-nuit-de-linfo\\node_modules" > /dev/null)
fi
cd "$wt" && pwd
