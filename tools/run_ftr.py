# Craft-only depot and station fights again, with the tuned depot guns against craft (3 Dec 2026). Live fights only.
#   python tools/run_ftr.py          (from the planetfall folder; after run_today.py)
import os, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
W = str(max(1, (os.cpu_count() or 2) - 1)); out = 'live_out/s9_out.json'
subprocess.run([sys.executable, 'tools/build.py'], check=True)
print('running 602 craft-only depot fights again with the tuned depot guns, plus the 294 Brood-depot fights under their own names; progress in', out + '.log', flush=True)
with open(out + '.log', 'w') as log:
    subprocess.run(['node', 'tools/simfast.js', 'siege', 'tools/calib_jobs/ftr_s.json', out + '.tmp', '--workers', W, '--n', '50', '--min', '30', '--eps', '.08', '--gals', '6'], stdout=log, stderr=subprocess.STDOUT, check=True)
os.replace(out + '.tmp', out); print('DONE', flush=True)
