# Everything for 3 Dec 2026 in one go, live fights only:
#   1. tune how hard depot guns hit capital ships (one escort: 100/80/60% without a Defence platform, 70/50/30/10% with one)
#   2. tune how hard depot guns hit craft (8 craft: 100/75/50/25%; then 4 and 16 checked)
#   3. write the tuned values into the game and rebuild
#   4. rerun every capital-ship station fight, the corrected Brood depots and the Ravager's fights on the tuned build
#   python tools/run_today.py          (from the planetfall folder; resumes where it stopped if run again)
import json, math, os, re, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
W = str(max(1, (os.cpu_count() or 2) - 1))
TD = os.path.abspath('live_out'); os.makedirs(TD, exist_ok=True)
env = dict(os.environ, TUNE_DIR=TD)
def step(msg): print(msg, flush=True)
subprocess.run([sys.executable, 'tools/build.py'], check=True)
step('1/4 escort v depot tuning (6 rounds); progress in live_out/tune/hist.json')
subprocess.run([sys.executable, 'tools/tune_depot.py', '6', '30', W], env=env, check=True)
if not os.path.exists(TD + '/tunef/result.json'):
  step('2/4 craft v depot tuning (6 rounds + check)')
  subprocess.run([sys.executable, 'tools/tune_fighters.py', '6', '30', W], env=env, check=True)
H = json.load(open(TD + '/tune/hist.json')); FR = json.load(open(TD + '/tunef/result.json'))
TG = {'L1 bare': 1, 'L2 bare': .8, 'L3 bare': .6, 'L1 platform': .7, 'L2 platform': .5, 'L3 platform': .3, 'L4 platform': .1}
def best(nm):
  h = H[nm]; tg = TG[nm]
  if tg >= 1:
    ok = [k for k, w, *_ in h if w >= .97]; return max(ok) if ok else min(k for k, *_ in h)
  return min(h, key=lambda x: abs(x[1] - tg))[0]
capK = [best('L1 bare'), best('L2 bare'), best('L3 bare')]; capK.append(capK[2])
platK = [best(f'L{L} platform') for L in range(1, 5)]
fK = FR['fK']
step(f'3/4 tuned: capK {capK}  platK {platK}  fK {fK}')
p = 'src/js/100_expansion.js'; s = open(p, encoding='utf-8').read()
fmt = lambda v: '[' + ','.join(f'{x:.4g}' for x in v) + ']'
s = re.sub(r'capK:\[[^\]]*\],platK:\[[^\]]*\]', f'capK:{fmt(capK)},platK:{fmt(platK)}', s, count=1)
s = re.sub(r'(?<![a-zA-Z])fK:\[[^\]]*\]', f'fK:{fmt(fK)}', s, count=1)
open(p, 'w', encoding='utf-8', newline='').write(s)
json.dump({'capK': capK, 'platK': platK, 'fK': fK, 'check': FR.get('check')}, open(TD + '/tuned.json', 'w'), indent=1)
step('4/4 the long rerun')
subprocess.run([sys.executable, 'tools/run_nocut.py'], check=True)
step('ALL DONE')
