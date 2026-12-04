#!/usr/bin/env bash
# Emergency workflow: the gates every PR must pass. Run from your worktree (or the main checkout).
#   bash scripts/lme-check.sh            typecheck + lint + unit tests
#   bash scripts/lme-check.sh --build    ...and the static export
# Prints one PASS/FAIL line per gate and only the tail of what failed.
set -uo pipefail
case "$(pwd)" in */wt/*) export LME_WT=1 ;; esac
log="$(mktemp)"
status=0

gate() {
  local name="$1"
  shift
  if "$@" > "$log" 2>&1; then
    echo "PASS $name"
  else
    echo "FAIL $name"
    grep -v '^\s*at ' "$log" | tail -40
    status=1
  fi
}

gate "typegen" npx next typegen
gate "typecheck" npx tsc --noEmit
gate "lint" npx eslint src scripts --max-warnings=0
gate "unit" npx vitest run
if [ "${1:-}" = "--build" ]; then
  gate "build" npm run build
fi
rm -f "$log"
exit $status
