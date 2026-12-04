# Tonight's reruns, one after the other, live fights only (3 Dec 2026):
#   1. every Unbound station fight (torpedo boats now fly bombing runs; raids need shield and hull broken; Ravager range 1,150 m)
#   2. craft-only depot fights with the tuned depot guns, and the Brood-depot fights under their own names
#   python tools/run_rest.py          (from the planetfall folder)
import os, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
for s in ('tools/run_unb.py', 'tools/run_ftr.py'):
    print('==', s, flush=True); subprocess.run([sys.executable, s], check=True)
print('ALL DONE', flush=True)
