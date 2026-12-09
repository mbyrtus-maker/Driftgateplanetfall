#!/usr/bin/env python3
# The overnight live run (2 Dec 2026): every capital-ship and station fight measured on the current build, by doctrine and
# with aces, then the live tables and the model rebuilt and checked.
#   python run_overnight.py           (uses every CPU core)
#   python run_overnight.py 4         (uses 4)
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
STEPS = [  # overnight, 2 Dec 2026: main batteries, the Annihilator, three carrier wings, retreat by doctrine, aces
    ('caps', 'night_c.json', 'c5_out.json', C),     # every capital-ship job again (batteries change them all)
    ('fights', 'night_f.json', 'f5_out.json', F),   # an ace against 1..8 strikers, each side: an ace's live value
    ('siege', 'night_s.json', 's5_out.json', S)]    # every station fight: 3 doctrines, ace-led assaults, capital groups, sorties (18 too)]
for i, (kind, jobs, out, opt) in enumerate(STEPS, 1):
    dst = os.path.join(OUT, out)
    if os.path.exists(dst) and os.path.getsize(dst) > 2: print(f'[{i}/{len(STEPS)}] {out} already done'); continue
    print(f'[{i}/{len(STEPS)}] {kind} {jobs}  started {time.strftime("%H:%M")}  (the siege step is about 3 hours)', flush=True)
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
