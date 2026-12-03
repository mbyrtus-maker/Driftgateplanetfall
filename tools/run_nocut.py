# Rerun every capital-ship station fight with depot guns at full strength on capitals (user, 3 Dec 2026: "Remove the cut"),
# plus the corrected Brood-depot batch and the Ravager's station fights, then the Ravager's capital-ship fights.
# Live fights only; writes live_out/s6_out.json and live_out/c6_out.json (with .log files for progress).
#   python tools/run_nocut.py            (from the planetfall folder)
import os, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
W = str(max(1, (os.cpu_count() or 2) - 1))
os.makedirs('live_out', exist_ok=True)
subprocess.run([sys.executable, 'tools/build.py'], check=True)
out = 'live_out/s6_out.json'
print('running 2,130 live station fights on', W, 'workers; progress in', out + '.log')
with open(out + '.log', 'w') as log:
    subprocess.run(['node', 'tools/simfast.js', 'siege', 'tools/calib_jobs/nocut_s.json', out + '.tmp', '--workers', W,
                    '--n', '50', '--min', '30', '--eps', '.08', '--gals', '6'], stdout=log, stderr=subprocess.STDOUT, check=True)
os.replace(out + '.tmp', out)
co = 'live_out/c6_out.json'
print('running the Ravager capital-ship fights; progress in', co + '.log')
with open(co + '.log', 'w') as log:
    subprocess.run(['node', 'tools/simfast.js', 'caps', 'tools/calib_jobs/rav_c.json', co + '.tmp', '--workers', W,
                    '--n', '60', '--min', '30', '--eps', '.08'], stdout=log, stderr=subprocess.STDOUT, check=True)
os.replace(co + '.tmp', co)
print('DONE')
