#!/usr/bin/env bash
# Shared studio: type errors in YOUR files, read from the one `tsc --watch` the lead keeps running.
#   bash scripts/lme-types.sh <path-fragment>     e.g. rooms/exhibits/planet
# Costs no CPU: it only reads the watcher's latest report. Never run tsc yourself in the studio.
set -uo pipefail
fragment="${1:?usage: bash scripts/lme-types.sh <path-fragment>}"
log="$(git rev-parse --show-toplevel)/../studio-tsc.log"
# Give the watcher time to notice your last save and finish its pass.
sleep 8
for _ in 1 2 3 4 5 6 7 8 9 10; do
  if tail -n 3 "$log" | grep -q "Watching for file changes"; then break; fi
  sleep 3
done
report="$(tac "$log" | awk '/Starting (incremental )?compilation|Starting compilation in watch mode/{exit} {print}' | tac)"
mine="$(printf '%s\n' "$report" | grep -F "$fragment" || true)"
if [ -n "$mine" ]; then
  printf '%s\n' "$mine" | head -40
else
  echo "no type errors in files matching '$fragment'"
fi
