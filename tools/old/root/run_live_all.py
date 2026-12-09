#!/usr/bin/env python3
# Re-runs every live combat measurement on the current build, the gap batches, then refits the off-screen model and
# checks that every question it can be asked has a live run behind it.
#   python run_live_all.py            (uses every CPU core)
#   python run_live_all.py 4          (uses 4)
# Stop it any time; run it again and it picks up where it left off. Results land in the live_out folder.
import os, sys, subprocess, shutil, time
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
W = sys.argv[1] if len(sys.argv) > 1 else str(os.cpu_count() or 2)
OUT = 'live_out'; os.makedirs(OUT, exist_ok=True)
PY = sys.executable
def sh(args, log=None):
    print('   ', ' '.join(args), flush=True)
    with (open(log, 'w') if log else open(os.devnull, 'w')) as f:
        r = subprocess.run(args, stdout=f if log else None, stderr=subprocess.STDOUT if log else None)
    return r.returncode
for mod in ('numpy', 'scipy'):
    try: __import__(mod)
    except ImportError: subprocess.run([PY, '-m', 'pip', 'install', mod])
if not shutil.which('node'): sys.exit('Node.js is not installed (or not on the PATH). Install it from nodejs.org and run this again.')
sh([PY, 'tools/build.py'])
S = ['--n', '50', '--min', '30', '--eps', '.08', '--gals', '6']; C = ['--n', '60', '--min', '30', '--eps', '.08']
F = ['--n', '400', '--min', '150', '--eps', '.04']; DG = ['--n', '30', '--min', '30']
STEPS = [  # 1. the whole existing suite, on this build
    ('siege', 'full_s.json', 's_out.json', S), ('caps', 'full_c.json', 'c_out.json', C), ('caps', 'subab.json', 'subab_out.json', C),
    ('fights', 'full_f.json', 'f_out.json', F), ('danger', 'dg1.json', 'd_out.json', DG),
    # 2. gaps: capitals by station level, Brood capitals, escort v hive, gunboats and heavies
    ('siege', 'gap2_s.json', 's2_out.json', S), ('caps', 'gap2_c.json', 'c2_out.json', C),
    # 3. gaps: faction pairs head to head, convoy raiders, Unbound and freeport sieges, destroyer v carrier
    ('fights', 'gap3_f.json', 'f3_out.json', F), ('caps', 'gap3_c.json', 'c3_out.json', C), ('siege', 'gap3_s.json', 's3_out.json', S),
    # 4. every outpost job and every thin job again: the harness now opens an outpost the way the game does (2 Dec 2026)
    ('siege', 'redo_s.json', 'r_out.json', S),
    # 5. every station fight again with losses by outcome, plus capital groups, carrier sorties, Unbound at every level, depot L4
    #    and freeports (2 Dec 2026, evening): station fights are now looked up from these live results
    ('siege', 'all2_s.json', 's4_out.json', S)]
for i, (kind, jobs, out, opt) in enumerate(STEPS, 1):
    dst = os.path.join(OUT, out)
    if os.path.exists(dst) and os.path.getsize(dst) > 2: print(f'[{i}/{len(STEPS)}] {out} already done'); continue
    print(f'[{i}/{len(STEPS)}] {kind} {jobs}  started {time.strftime("%H:%M")}', flush=True)
    tmp = dst + '.tmp'
    rc = sh(['node', 'tools/simfast.js', kind, 'tools/calib_jobs/' + jobs, tmp, '--workers', W] + opt, dst + '.log')
    if rc != 0 or not os.path.exists(tmp): sys.exit(f'step failed: see {dst}.log')
    os.replace(tmp, dst); print('    ' + open(dst + '.log').read().strip().splitlines()[-1], flush=True)
print('assembling, building the live station tables, fitting the dogfight part (a few minutes), checking', flush=True)
if os.path.exists('tools/live_combat_data.json'): shutil.copy('tools/live_combat_data.json', os.path.join(OUT, 'live_combat_data.before.json'))
sh([PY, 'tools/fit_live.py', 'assemble2', OUT])
print('    (the refit prints nothing until it finishes)',flush=True)
sh([PY, '-u', 'tools/fit_live.py', 'fit'], os.path.join(OUT, 'fit.log'))
sh(['node', 'tools/build_siege_table.js'], os.path.join(OUT, 'tables.log'))
sh([PY, 'tools/build.py'])
sh(['node', 'tools/drift_check.js'], os.path.join(OUT, 'drift.log'))
sh([PY, 'tools/coverage.py'], os.path.join(OUT, 'coverage.log'))
print(open(os.path.join(OUT, 'drift.log')).read().strip().splitlines()[-1])
print(open(os.path.join(OUT, 'coverage.log')).read())
print('Done. Tell me; I can read the live_out folder and the model file from here.')
