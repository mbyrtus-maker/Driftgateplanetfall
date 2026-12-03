# Live tuning (user, 3 Dec 2026): how hard a depot's guns hit craft (BAL2.fK by level), set on 8 craft (half bombers) against
# a depot as it is normally built (full garrison and hangar): L1 100%, L2 75%, L3 50%, L4 25%. Then 4 and 16 craft are measured
# at the result against the user's other targets (4: 100/50/25/0, 16: 100/100/100/50). Bisection on live fights; nothing modelled.
#   python3 tools/tune_fighters.py [rounds] [trials] [workers]
TD = __import__('os').environ.get('TUNE_DIR', '/tmp')
import json, math, os, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
R = int(sys.argv[1]) if len(sys.argv) > 1 else 6
N = sys.argv[2] if len(sys.argv) > 2 else '30'
WK = sys.argv[3] if len(sys.argv) > 3 else '2'
F = {4: ['striker', 'interceptor', 'bomber', 'bomber'], 8: ['striker', 'interceptor', 'striker', 'interceptor', 'bomber', 'bomber', 'bomber', 'bomber']}
F[16] = F[8] * 2
T = {4: [1, .5, .25, 0], 8: [1, .75, .5, .25], 16: [1, 1, 1, .5]}
def job(n, L, k):
  v = [1, 1, 1, 1]; v[L - 1] = round(k, 4)
  return [f'{n} craft v depot L{L} k={v[L - 1]}', 'varkesh', 'depot', '*', F[n], 2, {'lvl': L, 'gar': 'full', 'hg': 'full', 'fwd': False, 'doc': 'N', 'bal': {'fK': v}}]
def run(jobs, tag):
  jf = TD + f'/tunef/{tag}.json'; of = TD + f'/tunef/{tag}_out.json'; json.dump(jobs, open(jf, 'w'))
  subprocess.run(['node', 'tools/simfast.js', 'siege', jf, of, '--workers', WK, '--n', N, '--min', N, '--gals', '3'], stdout=open(TD + f'/tunef/{tag}.log', 'w'), stderr=subprocess.STDOUT, check=True)
  w = {r['name']: r['live_win'] for r in json.load(open(of)) if 'live_win' in r}
  miss = [j for j in jobs if j[0] not in w]
  if miss and tag[-1] != 'x': w.update(run(miss, tag + 'x'))   # a galaxy with no fitting depot gives no trials: run those again once
  return w
os.makedirs(TD + '/tunef', exist_ok=True)
lo = {L: math.log(.02) for L in range(1, 5)}; hi = {L: math.log(4) for L in range(1, 5)}; hist = {L: [] for L in range(1, 5)}
for rd in range(R):
  J = [job(8, L, math.exp((lo[L] + hi[L]) / 2)) for L in range(1, 5)]; w = run(J, f'r{rd}')
  for L, j in zip(range(1, 5), J):
    k = j[6]['bal']['fK'][L - 1]; x = w[j[0]]; hist[L].append((k, x)); tg = T[8][L - 1]
    if (x >= .97) if tg >= 1 else (x > tg): lo[L] = math.log(k)
    else: hi[L] = math.log(k)
  print(f'round {rd + 1}:', '  '.join(f'L{L} k={hist[L][-1][0]} win={hist[L][-1][1]}' for L in range(1, 5)), flush=True)
best = {L: min(hist[L], key=lambda h: abs(h[1] - T[8][L - 1]) if T[8][L - 1] < 1 else (0 if h[1] >= .97 else 1) - h[0] * 1e-3)[0] for L in range(1, 5)}
J = [job(n, L, best[L]) for n in (4, 8, 16) for L in range(1, 5)]; w = run(J, 'check')
res = {f'{n}@L{L}': (w[job(n, L, best[L])[0]], T[n][L - 1]) for n in (4, 8, 16) for L in range(1, 5)}
json.dump({'fK': [best[L] for L in range(1, 5)], 'hist': hist, 'check': res}, open(TD + '/tunef/result.json', 'w'), indent=1)
print('fK', [best[L] for L in range(1, 5)]); print('check (win, target):', res); print('DONE', flush=True)
