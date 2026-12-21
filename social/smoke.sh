#!/usr/bin/env bash
# Capture every subject (reel and still) against the local demo stack and say
# which ones the app has broken. Frames only: no music, no encoding.
#
#   social/smoke.sh                 all subjects, both types (~6 min)
#   social/smoke.sh map night-out   just these subjects
#
# Exits 1 if any capture fails; its log's last lines are printed. Run it after
# changing the app's screens: a subject's script can stop matching the app (a
# label renamed, a field moved), and the daily post is where that would
# otherwise show up. CI runs it on pull requests that touch the app.
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT=${SMOKE_OUT:-/tmp/suds-smoke}
rm -rf "$OUT"; mkdir -p "$OUT"
subjects=("$@")
[ ${#subjects[@]} -gt 0 ] || subjects=($(ls "$ROOT/social/capture/subjects" | sed 's/\.js$//'))

curl -fs -o /dev/null http://localhost:8081 && curl -fs -o /dev/null http://127.0.0.1:3000/ \
  || "$ROOT/social/setup.sh" || { echo "stack failed to start" >&2; exit 2; }

failed=0
for s in "${subjects[@]}"; do
  for t in reel still; do
    "$ROOT/social/backend/setup-db.sh" >/dev/null 2>&1
    start=$(date +%s)
    if timeout 600 node "$ROOT/social/capture/run.js" "$s" "$t" "$OUT/$s-$t" >"$OUT/$s-$t.log" 2>&1; then
      echo "ok    $s $t ($(( $(date +%s) - start ))s)"
    else
      failed=1
      echo "FAIL  $s $t ($(( $(date +%s) - start ))s)"
      grep -v '^\s*at ' "$OUT/$s-$t.log" | tail -4 | sed 's/^/        /'
    fi
  done
done
[ $failed = 0 ] && echo "all captures ok" || { echo "some captures failed; logs in $OUT" >&2; exit 1; }
