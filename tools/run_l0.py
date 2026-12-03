# L0: a brand-new depot with no modules, no garrison and an empty hangar (user, 3 Dec 2026). Live fights only.
#   python tools/run_l0.py          (from the planetfall folder; after run_today.py)
import os, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
W = str(max(1, (os.cpu_count() or 2) - 1)); out = 'live_out/s7_out.json'
subprocess.run([sys.executable, 'tools/build.py'], check=True)
print('running 17 live fights against a brand-new depot; progress in', out + '.log', flush=True)
with open(out + '.log', 'w') as log:
    subprocess.run(['node', 'tools/simfast.js', 'siege', 'tools/calib_jobs/l0_s.json', out + '.tmp', '--workers', W, '--n', '50', '--min', '30', '--eps', '.08', '--gals', '6'], stdout=log, stderr=subprocess.STDOUT, check=True)
os.replace(out + '.tmp', out); print('DONE', flush=True)
