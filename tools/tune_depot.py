# Live tuning (user, 3 Dec 2026): how hard a depot's guns hit capital ships, set so that one escort takes a depot
#   without a Defence platform: L1 100%, L2 80%, L3 60%     (BAL2.capK)
#   with a Defence platform:    L1 70%,  L2 50%, L3 30%, L4 10%   (BAL2.platK; an L4 depot always has a platform)
# The hangar's bays are left empty (user: "that hangar can make that smaller, that's fine"): its fighters lower these further.
# Each knob is found by bisection on live fights (tools/simfast.js siege); nothing is modelled.
#   python3 tools/tune_depot.py [rounds] [trials] [workers]
TD = __import__('os').environ.get('TUNE_DIR', '/tmp')
import json, math, os, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
R = int(sys.argv[1]) if len(sys.argv) > 1 else 6
N = sys.argv[2] if len(sys.argv) > 2 else '30'
WK = sys.argv[3] if len(sys.argv) > 3 else '2'
C = [  # name, knob, level index, modules, target escort win
  ('L1 bare', 'capK', 0, {'def': 0, 'armor': 0, 'hangar': 0}, 1.00),
  ('L2 bare', 'capK', 1, {'def': 0, 'armor': 2, 'hangar': 1}, .80),
  ('L3 bare', 'capK', 2, {'def': 0, 'armor': 3, 'hangar': 3}, .60),
  ('L1 platform', 'platK', 0, {'def': 1, 'armor': 0, 'hangar': 0}, .70),
  ('L2 platform', 'platK', 1, {'def': 1, 'armor': 1, 'hangar': 1}, .50),
  ('L3 platform', 'platK', 2, {'def': 2, 'armor': 2, 'hangar': 2}, .30),
  ('L4 platform', 'platK', 3, {'def': 3, 'armor': 3, 'hangar': 3}, .10)]
lo = {c[0]: math.log(.01) for c in C}; hi = {c[0]: math.log(1.5) for c in C}
hist = {c[0]: [] for c in C}
os.makedirs(TD + '/tune', exist_ok=True)
if os.path.exists(TD + '/tune/hist.json'):   # resume: replay the rounds already run
  hist = json.load(open(TD + '/tune/hist.json'))
  for nm, knob, i, dev, tg in C:
    for k, w, *_ in hist[nm]:
      if (w > tg) if tg < 1 else (w >= .97): lo[nm] = math.log(k)
      else: hi[nm] = math.log(k)
for rd in range(len(hist[C[0][0]]), R):
  jobs = []
  for nm, knob, i, dev, tg in C:
    k = math.exp((lo[nm] + hi[nm]) / 2); v = [1, 1, 1, 1]; v[i] = round(k, 4)
    jobs.append([f'{nm} k={v[i]}', 'varkesh', 'depot', '*', ['escort'], 2, {'dev': dev, 'gar': 'full', 'hg': 0, 'fwd': False, 'doc': 'N', 'bal': {knob: v}}])
  jf = TD + f'/tune/r{rd}.json'; of = TD + f'/tune/r{rd}_out.json'
  json.dump(jobs, open(jf, 'w'))
  subprocess.run(['node', 'tools/simfast.js', 'siege', jf, of, '--workers', WK, '--n', N, '--min', N, '--gals', '3'], stdout=open(TD + f'/tune/r{rd}.log', 'w'), stderr=subprocess.STDOUT, check=True)
  out = {r['name']: r for r in json.load(open(of)) if 'live_win' in r}
  miss = [j for j in jobs if j[0] not in out]
  if miss:   # a galaxy with no fitting depot gives no trials: run those again once
    json.dump(miss, open(jf + '.x', 'w')); subprocess.run(['node', 'tools/simfast.js', 'siege', jf + '.x', of + '.x', '--workers', WK, '--n', N, '--min', N, '--gals', '3'], stdout=open(TD + f'/tune/r{rd}x.log', 'w'), stderr=subprocess.STDOUT, check=True)
    out.update({r['name']: r for r in json.load(open(of + '.x')) if 'live_win' in r})
  for (nm, knob, i, dev, tg), j in zip(C, jobs):
    r = out[j[0]]; w = r['live_win']; k = j[6]['bal'][knob][i]
    hist[nm].append((k, w, r.get('capHull'), r.get('n')))
    # more gun -> fewer escort wins; L1 bare wants 100%: keep the strongest gun that still loses nothing
    if (w > tg) if tg < 1 else (w >= .97): lo[nm] = math.log(k)
    else: hi[nm] = math.log(k)
  print(f'round {rd + 1}:', '  '.join(f'{c[0]} k={hist[c[0]][-1][0]} win={hist[c[0]][-1][1]}' for c in C), flush=True)
  json.dump(hist, open(TD + '/tune/hist.json', 'w'), indent=1)
print('DONE', flush=True)
