#!/bin/sh
# Re-run every live combat measurement on the current build, fill the model's gaps, refit, and check coverage.
#   sh tools/run_live_all.sh [workers]        (from the planetfall folder; needs node, python3 with numpy and scipy)
# Each step is skipped if its output already exists, so it can be stopped and started again.
set -e
cd "$(dirname "$0")/.."
W=${1:-$( (nproc || sysctl -n hw.ncpu) 2>/dev/null || echo 2)}
OUT=live_out; mkdir -p $OUT
python3 tools/build.py
run(){ kind=$1; jobs=$2; out=$3; shift 3
  if [ -s $OUT/$out ]; then echo "skip $out (done)"; return; fi
  echo "== $kind $jobs -> $out  ($(date +%H:%M))"
  node tools/simfast.js $kind tools/calib_jobs/$jobs $OUT/$out.tmp --workers $W "$@" > $OUT/$out.log 2>&1
  mv $OUT/$out.tmp $OUT/$out; tail -1 $OUT/$out.log; }
S="--n 50 --min 30 --eps .08 --gals 6"; C="--n 60 --min 30 --eps .08"; F="--n 400 --min 150 --eps .04"
# 1. the whole existing suite, on this build
run siege  full_s.json  s_out.json  $S
run caps   full_c.json  c_out.json  $C
run caps   subab.json   subab_out.json $C
run fights full_f.json  f_out.json  $F
run danger dg1.json     d_out.json  --n 30 --min 30
# 2. gaps: capitals by station level, Brood capitals, escort v hive, gunboats and heavies
run siege  gap2_s.json  s2_out.json $S
run caps   gap2_c.json  c2_out.json $C
# 3. gaps: faction pairs head to head, convoy raiders, Unbound and freeport sieges, destroyer v carrier
run fights gap3_f.json  f3_out.json $F
run caps   gap3_c.json  c3_out.json $C
run siege  gap3_s.json  s3_out.json $S
# assemble (one build), refit, check
cp tools/live_combat_data.json $OUT/live_combat_data.before.json 2>/dev/null || true
python3 tools/fit_live.py assemble2 $OUT
python3 tools/fit_live.py fit | tee $OUT/fit.log
node tools/drift_check.js > $OUT/drift.log 2>&1 || true; tail -1 $OUT/drift.log
python3 tools/coverage.py | tee $OUT/coverage.log
