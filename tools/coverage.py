#!/usr/bin/env python3
# Coverage of the off-screen model by live runs (user, 2 Dec 2026: "make sure it has live results not modeled results").
# Lists every question the game can put to the fitted model (tools/fit_live.py, src/js/04b_livefit.js) and fails on each one
# with no live run behind it in tools/live_combat_data.json. A station level, faction pair, class or capital pairing the game
# can meet must be measured; nothing is filled in by assumption.
#   python3 tools/coverage.py            exit 1 if anything is unmeasured
import json,os,sys,itertools
HERE=os.path.dirname(os.path.abspath(__file__));D=json.load(open(os.path.join(HERE,'live_combat_data.json')))
POW=['halcyon','varkesh','ostrova'];FCLS=['striker','interceptor','heavy','gunboat','bomber']
LV={'depot':4,'bdepot':3,'outpost':5,'boutpost':5}
def ckey(u):return ('brood' if u['cap']=='carrier' else 'b'+u['cap']) if u['side']=='brood' else u['cap']
def skey(r):
  u=r['D'][0] if r.get('D') else {'st':r['kind'],'lvl':((r['lvl'] or [1])[0] or 1)}
  return u['st']+str(u.get('lvl') or 1) if u['st'] in LV else u['st']
ST=[k+str(l) for k,t in LV.items() for l in range(1,t+1)]+['fwd','core','hive','free']
PST=[s for s in ST if s!='free'];BST=[k+str(l) for k in ('depot','outpost') for l in range(1,LV[k]+1)]+['fwd','core','free']
miss=[];thin=[]
def need(cond,what):
  if not cond:miss.append(what)
# dogfights
F=D['fights'];seen=lambda f:any(f(u) for r in F for u in r['A']+r['B'])
for c in FCLS:need(seen(lambda u:u['cls']==c),'dogfight: class %s'%c)
for t in range(1,6):need(seen(lambda u:u['tier']==t),'dogfight: tier %d'%t)
H={tuple(sorted((r['A'][0]['side'],r['B'][0]['side']))) for r in F if 'plain' not in (r['A'][0]['side'],r['B'][0]['side'])}
for a,b in itertools.combinations(POW+['pirate','brood'],2):need(tuple(sorted((a,b))) in H,'dogfight: %s against %s, head to head'%(a,b))
# fighters against stations
SG=[r for r in D['sieges'] if r.get('n')];FS=[r for r in SG if not any('cap' in u for u in r['A'])]
for s in ST:
  W=[r['live_win'] for r in FS if skey(r)==s]
  need(W,'fighters against %s'%s)
  if W and not(min(W)<=.3 and max(W)>=.7):thin.append('fighters against %s: only %s measured (no win-and-loss bracket)'%(s,sorted(round(w,2) for w in W)))
for c in FCLS:need(any(u.get('cls')==c for r in FS for u in r['A']),'fighters against stations: class %s'%c)
for sd in POW+['brood','pirate']:need(any(u.get('side')==sd for r in FS for u in r['A']),'fighters against stations: side %s'%sd)
# capital ships against fighters
CF=[r for r in D['caps'] if any('cap' in u for u in r['A']) and not any('cap' in u for u in r['B']) and not r['merA']]
for k in ('escort','frigate','carrier','brood','bescort'):need(any(ckey(u)==k for r in CF for u in r['A'] if 'cap' in u),'capital against fighters: %s'%k)
for c in FCLS:need(any(u.get('cls')==c for r in CF for u in r['B']),'capital against fighters: class %s attacking'%c)
# capital duels
DU=[r for r in D['caps'] if any('cap' in u for u in r['A']) and any('cap' in u for u in r['B']) and not r['merA']]
P={tuple(sorted((ckey([u for u in r['A'] if 'cap' in u][0]),ckey([u for u in r['B'] if 'cap' in u][0])))) for r in DU}
pc=['escort','frigate','carrier']
for a,b in itertools.combinations_with_replacement(pc,2):need(tuple(sorted((a,b))) in P,'capital duel: %s v %s'%(a,b))
for a in ('brood','bescort'):
  for b in pc:need(tuple(sorted((a,b))) in P,'capital duel: %s v %s'%(a,b))
for k in ('carrier','brood'):need(any(r.get(sd+'_wingLeft') is not None and any(ckey(u)==k for u in r[sd] if 'cap' in u) for r in DU for sd in 'AB'),'carrier wing lost in a duel: %s'%k)
# capital ships against stations (one capital type alone, for the rate tables)
CS=[r for r in SG if r['A'] and all('cap' in u for u in r['A']) and len({ckey(u) for u in r['A']})==1]
have={(ckey(r['A'][0]),skey(r)) for r in CS}
for k in pc:
  for s in PST:need((k,s) in have,'capital against station: %s v %s'%(k,s))
for k in ('brood','bescort'):
  for s in BST:need((k,s) in have,'capital against station: %s v %s'%(k,s))
for k in ('carrier','brood'):
  for s in (PST if k=='carrier' else BST):need(any(ckey(r['A'][0])==k and skey(r)==s and r.get('wingLeft') is not None for r in CS),'carrier wing lost at a station: %s at %s'%(k,s))
# fighters with capitals against stations (strikes bring capitals)
MX=[r for r in SG if any('cap' in u for u in r['A']) and any('cap' not in u for u in r['A'])]
for s in ('depot3','depot4','bdepot3','core'):need(any(skey(r)==s for r in MX),'fighters with capitals against %s'%s)
# convoys
CV=[r for r in D['caps'] if r['merA']]
for sd in POW+['pirate','brood']:need(any(r['B'] and r['B'][0]['side']==sd for r in CV),'convoy raided by %s'%sd)
out=['%d questions unmeasured'%len(miss)]+['  MISSING '+m for m in miss]+['%d measured on one side only'%len(thin)]+['  THIN '+m for m in thin]
sys.stdout.write('\n'.join(out)+'\n')
sys.exit(1 if miss else 0)
