# Fit the off-screen combat model (src/js/04b_livefit.js) to the live measurements (30 Nov 2026).
#   python3 tools/fit_live.py assemble <dir>   gather the calib_* job files and outputs in <dir> into tools/live_combat_data.json
#   python3 tools/fit_live.py fit              fit LF from tools/live_combat_data.json and write it into 04b_livefit.js
# The model here is a line-for-line mirror of lfVal / lfMul / lfE / lfN / lfP / lfLw; tools/drift_check.js runs the game's
# own copy against the same data, so a mirror that drifts from the game is caught there.
import json,math,os,sys,re
import numpy as np
def ex(v):return math.exp(max(-8.,min(8.,v)))
from scipy.optimize import minimize
HERE=os.path.dirname(os.path.abspath(__file__));DATA=os.path.join(HERE,'live_combat_data.json');JS=os.path.join(HERE,'..','src','js','04b_livefit.js')
FCLS=['striker','interceptor','heavy','gunboat','bomber']
def unit_f(side,cls,tier,plain=''):return {'side':'plain' if 't' in (plain or '') else side,'cls':cls,'tier':tier}
def parse_cap_units(side,units):
  U=[];mer=None
  for u in units:
    if u in ('escort','carrier','destroyer'):U.append({'cap':'frigate' if u=='destroyer' else u,'side':side})
    elif u in ('freighter','bulker'):mer=u
    else:
      k,c,t=u.split(':');U.append({'side':side,'cls':c,'tier':int(t),'raid':k=='r'})
  return U,mer
def bd(D):
  # a depot whose docked garrison is the Brood's is a Brood depot (bdepot)
  if D and D[0].get('st')=='depot' and any(u.get('side')=='brood' for u in D[1:]):D=[dict(D[0],st='bdepot')]+D[1:]
  if D and D[0].get('st')=='outpost' and any(u.get('side')=='brood' for u in D[1:]):D=[dict(D[0],st='boutpost')]+D[1:]
  return D
def assemble(d):
  out={'fights':[],'caps':[],'sieges':[],'danger':[],'note':'means of live fights (worldUpdate), 30 Nov 2026; see the combat design doc'}
  def load(p):
    p=os.path.join(d,p);return json.load(open(p)) if os.path.exists(p) else []
  for jf,of in [('cal_shape.json','shape_now.json'),('cal_sides_now.json','sides_now.json'),('cal_sides_now.json','sides_rest_out.json')]:
    J={j[0]:j for j in load(jf)}
    for r in load(of):
      if any(x['name']==r['name'] for x in out['fights']):continue
      j=J[r['name']];o=j[7] if len(j)>7 else {}
      A=[unit_f(j[1],c,j[3],o.get('plainA','')) for c in j[2]];B=[unit_f(j[4],c,j[6],o.get('plainB','')) for c in j[5]]
      n=400 if 'sides' in jf else 150
      out['fights'].append({'name':r['name'],'A':A,'B':B,'n':n,'pA':r['live_pA'],'lossA':r['lossA'],'lossB':r['lossB'],'secs':r['secs']})
  for jf,of in [('cap1.json','cap1_out.json'),('cap2.json','cap2_out.json'),('subab.json','subab_on.json')]:
    J={j[0]:j for j in load(jf)}
    for r in load(of):
      j=J[r['name']];A,ma=parse_cap_units(j[1],j[2]);B,mb=parse_cap_units(j[3],j[4])
      nm=r['name']+(' (A/B run)' if jf=='subab.json' else '')
      out['caps'].append({'name':nm,'A':A,'merA':ma,'B':B,'n':r.get('n',30),**{k:r.get(k) for k in ['A_wins','B_wins','A_capsUp','A_capHull','B_capsUp','B_capHull','A_fLeft','B_fLeft','A_merSafe','secs']}})
  for jf,of in [('sg4.json','sg4_out.json'),('sg5.json','sg5_out.json'),('dep_lv.json','dep_lv_out.json')]:
    J={j[0]:j for j in load(jf)}
    for r in load(of):
      j=J[r['name']];att,kind,dfn,cls,tier=j[1:6]
      A=[];
      for c in cls:
        if c in ('escort','carrier','destroyer'):A.append({'cap':'frigate' if c=='destroyer' else c,'side':att})
        else:A.append({'side':att,'cls':c,'tier':tier})
      out['sieges'].append({'name':r['name'],'A':A,'kind':kind,'lvl':r.get('lvl'),'gar':r.get('gar',0),**({'D':bd([u for u in r['D'] if 'cap' not in u])} if r.get('D') else {}),**{k:r.get(k) for k in ['live_win','live_alive','secs','n','sHull','capHull','wingLeft']}})
  for r in load('dg1_out.json'):out['danger'].append(r)
  json.dump(out,open(DATA,'w'),indent=1);print('assembled',{k:len(v) for k,v in out.items() if isinstance(v,list)})
# ---------------------------------------------------------------- the model (mirror of 04b_livefit.js)
def val(LF,u):
  if 'st' in u:
    v=LF['st'].get(u['st'],0)
    if isinstance(v,list):return v[max(1,min(len(v)-1,u.get('lvl') or 1))]
    return v
  if 'cap' in u:return LF['cap'][capkey(u)]
  t=LF['t'][max(1,min(len(LF['t'])-1,round(u.get('tier') or 1)))]
  return LF['q'].get(u['cls'],1)*t*LF['s'].get(u['side'],1)
def kind(u):return 's' if 'st' in u else 'c' if 'cap' in u else 'f'
def mul(LF,u,Y):
  if 'st' in u:return 1
  if 'cap' in u:
    c=LF['ch'].get('brood' if u['side']=='brood' and u['cap']=='carrier' else u['cap'])
    return c if (c is not None and any('st' in y for y in Y)) else 1
  w=m=0
  for y in Y:
    v=math.sqrt(val(LF,y));k=kind(y);w+=v;m+=v*(LF['h'].get(u['cls'],1)*LF.get('hs',{}).get(u['side'],1) if k=='s' else LF['cf'].get(u['cls'],1) if k=='c' else LF['vs'].get(u['side']+'>'+y['side'],1))
  return m/w if w else 1
def E(LF,X,Y):return sum(math.sqrt(max(0,val(LF,u)*mul(LF,u,Y))) for u in X)
def N(LF,X):return sum(math.sqrt(val(LF,u)) if ('st' in u or 'cap' in u) else 1 for u in X)
def P(LF,EA,EB,n,k=1):
  if EA<=0 and EB<=0:return .5
  if EB<=0:return 1.
  if EA<=0:return 0.
  z=k*LF['b0']*max(1,n)**LF['g']*math.log(EA/EB);z=max(-30,min(30,z));return 1/(1+math.exp(-z))
def Lw(LF,Ew,El,Nw):r=min(.999,El/max(1e-9,Ew));return min(.95,LF['a']*(1-math.sqrt(1-r*r))+LF['c']/max(1,Nw))
def odds(LF,A,B):
  EA=E(LF,A,B);EB=E(LF,B,A);n=N(LF,A)+N(LF,B);cp=any('cap' in u for u in A+B)
  if cp:
    def lv(u):
      if 'st' in u and u['st'] in LF['stc']:
        v=LF['stc'][u['st']]
        return v[max(1,min(len(v)-1,u.get('lvl') or 1))] if isinstance(v,list) else v
      return val(LF,u)
    a=sum(lv(u)*mul(LF,u,B) for u in A);b=sum(lv(u)*mul(LF,u,A) for u in B)
    p=1. if b<=0 else 0. if a<=0 else 1/(1+math.exp(-max(-30,min(30,LF.get('bc',1)*math.log(a/b)))))
  else:p=P(LF,EA,EB,n,LF.get('ss',1) if any('st' in u for u in A+B) else 1)
  return p,p*Lw(LF,EA,EB,N(LF,A))+(1-p)*LF['ll'],(1-p)*Lw(LF,EB,EA,N(LF,B))+p*LF['ll']
def kl(obs,pred,n):   # binomial deviance (half): n x KL(observed share || model share), 0 log 0 = 0
  o=min(max(obs,0.),1.);p=min(max(pred,1e-9),1-1e-9);return n*((o*math.log(o/p) if o>0 else 0)+((1-o)*math.log((1-o)/(1-p)) if o<1 else 0))
DEF_LF={'b0':3.2,'g':.3,'a':.7,'c':.2,'ll':.95,'q':{'striker':1,'interceptor':.4,'heavy':1.4,'gunboat':.5,'bomber':.9},'t':[0,.5,1,1.5,1.9,2.2],
  's':{'plain':1,'halcyon':1,'varkesh':1,'ostrova':1,'brood':1,'pirate':1},'h':{c:1 for c in FCLS},'cf':{c:1 for c in FCLS},
  'st':{'outpost':[0,4,5,6,7,8],'depot':[0,4,6,8,10],'fwd':3,'core':16,'hive':16,'free':8},'cap':{'escort':20,'carrier':16,'frigate':20,'brood':16},
  'duel':{},'hit':{},'gun':{},'wing':{},'vs':{},'bc':1,'stc':{},'ch':{},'cat':{'k':.5,'m':1,'bulker':1,'freighter':1,'side':{}},'dz':{'scout':{},'scout2':{},'build':{},'ind':{}}}
def fit_fighters(D,LF):
  D=dict(D,fights=[r for r in D['fights'] if not any(u.get('ace') for u in r['A']+r['B'])])   # ace dogfights: an ace's value is read off them directly (build_siege_table.js)
  rows=D['fights']+[c for c in D['caps'] if not any('cap' in u for u in c['A']+c['B']) and not c['merA']]
  sides=['halcyon','varkesh','ostrova','brood','pirate'];cl=['interceptor','heavy','gunboat','bomber'];ti=[1,3,4,5]
  def put(x):
    L=json.loads(json.dumps(LF));L['b0'],L['g'],L['a'],L['c'],L['ll']=x[0],x[1],x[2],x[3],min(.99,max(.5,x[4]))
    for i,k in enumerate(cl):L['q'][k]=ex(x[5+i])
    for i,k in enumerate(ti):L['t'][k]=ex(x[9+i])
    for i,k in enumerate(sides):L['s'][k]=ex(x[13+i])
    return L
  def obj(x):
    L=put(x);s=0
    for r in rows:
      if 'pA' in r:p,la,lb=odds(L,r['A'],r['B']);s+=kl(r['pA'],p,r['n'])+r['n']*.25*((la-r['lossA'])**2+(lb-r['lossB'])**2)
      else:
        p,la,lb=odds(L,r['A'],r['B']);w=r['A_wins']+.5*(1-r['A_wins']-r['B_wins']);s+=kl(w,p,r['n'])
    return s
  x0=np.array([LF['b0'],LF['g'],LF['a'],LF['c'],LF['ll']]+[math.log(LF['q'][k]) for k in cl]+[math.log(LF['t'][k]) for k in ti]+[math.log(LF['s'][k]) for k in sides])
  best=None
  for it in range(3):
    r=minimize(obj,x0 if best is None else best.x,method='Nelder-Mead',options={'maxiter':60000,'maxfev':60000,'xatol':1e-6,'fatol':1e-7,'adaptive':True})
    if best is None or r.fun<best.fun:best=r
  L=put(best.x);print('fighters: objective %.1f over %d rows'%(best.fun,len(rows)));return L
def fit_pairs(D,LF):
  rows=[r for r in D['fights'] if not any(u.get('ace') for u in r['A']+r['B']) and len({u['side'] for u in r['A']})==1 and len({u['side'] for u in r['B']})==1 and r['A'][0]['side']!='plain' and r['B'][0]['side']!='plain' and r['A'][0]['side']!=r['B'][0]['side']]
  pairs=sorted({tuple(sorted((r['A'][0]['side'],r['B'][0]['side']))) for r in rows})
  if not pairs:return LF
  def put(x):
    L=json.loads(json.dumps(LF))
    for i,(a,b) in enumerate(pairs):L['vs'][a+'>'+b]=ex(x[i]);L['vs'][b+'>'+a]=1/ex(x[i])
    return L
  def obj(x):
    L=put(x);s=sum(kl(r['pA'],odds(L,r['A'],r['B'])[0],r['n']) for r in rows);return s+20*sum(v*v for v in x)
  r=minimize(obj,np.zeros(len(pairs)),method='Nelder-Mead',options={'maxiter':20000,'adaptive':True})
  L=put(r.x);print('head-to-head: objective %.1f over %d rows'%(r.fun,len(rows)),{k:round(v,3) for k,v in L['vs'].items()});return L
def fit_stations(D,LF):
  rows=[r for r in D['sieges'] if not any('cap' in u for u in r['A']) and r.get('n')]
  if not rows:return LF
  # a row measured with its defenders recorded (D: the station as the model sees it, its docked garrison and hangar
  # fighters, 1 Dec 2026) fits the station's own level; older rows go by the level the harness reported
  keys=[]
  for r in rows:
    if r.get('D'):u=r['D'][0];keys.append((u['st'],(u.get('lvl') or 1) if u['st'] in ('outpost','depot','bdepot','boutpost') else None));continue
    k=r['kind']
    if k in ('outpost','depot'):
      for lv in (r['lvl'] or [1]):keys.append((k,lv or 1))
    else:keys.append((k,None))
  keys=sorted(set(keys),key=str);hc=['bomber']
  HX=[c for c in ('heavy','gunboat') if any(u.get('cls')==c for r in rows for u in r['A'])]
  SX=[sd for sd in ('halcyon','ostrova') if any(u.get('side')==sd for r in rows for u in r['A'])]
  def put(x):
    L=json.loads(json.dumps(LF));L['st'].setdefault('bdepot',[0,16,16,16,16]);L['st'].setdefault('boutpost',[0,1,1,1,1,1])
    for i,(k,lv) in enumerate(keys):
      v=ex(x[i])
      if lv is None:L['st'][k]=v
      else:
        arr=L['st'][k];arr[lv]=v
    L['h']['bomber']=ex(x[len(keys)])
    for c in ('striker','interceptor'):L['h'][c]=ex(x[len(keys)+1])   # always flown together, in equal numbers: one factor
    for i,c in enumerate(HX):L['h'][c]=ex(x[len(keys)+5+i])
    # a side's worth against stations, apart from its worth in a dogfight (live, 1 Dec 2026: shieldless Brood fighters with
    # regrowing hulls hold up under station guns far better than their dogfight value says)
    L['hs']={'brood':ex(x[len(keys)+2]),'pirate':ex(x[len(keys)+3])}
    for i,sd in enumerate(SX):L['hs'][sd]=ex(x[len(keys)+5+len(HX)+i])
    L['ss']=ex(x[len(keys)+4])
    return L
  def dfn(r):
    if r.get('D'):return r['D']
    lv=(r['lvl'] or [1]);lv=lv[0] if lv else 1
    st={'st':r['kind'],'lvl':lv or 1};g=int(round(r.get('gar') or 0))
    return [st]+[{'side':'plain','cls':'striker','tier':2}]*g
  def obj(x):
    L=put(x);s=0
    for r in rows:
      p,la,lb=odds(L,r['A'],dfn(r));s+=kl(r['live_win'],p,r['n'])+r['n']*.25*(la-(1-r['live_alive']))**2
    return s
  x0=[]
  for k,lv in keys:
    v=LF['st'].get(k,[0,16,16,16,16,16]);x0.append(math.log(v[lv] if lv is not None else v))
  r=None
  for s0 in (0.,.7,1.4):   # the siege steepness from several starts (Nelder-Mead stalls near 1)
    q=minimize(obj,np.array(x0+[0.,0.,0.,0.,s0]+[0.]*(len(HX)+len(SX))),method='Nelder-Mead',options={'maxiter':60000,'maxfev':60000,'adaptive':True})
    q=minimize(obj,q.x,method='Nelder-Mead',options={'maxiter':60000,'maxfev':60000,'adaptive':True})
    if r is None or q.fun<r.fun:r=q
  L=put(r.x)
  # levels never measured live take the nearest measured level's value (no evidence that they differ); a forward depot
  # was never measured: it takes a level-1 depot's
  meas={(k,lv) for k,lv in keys}
  L['st'].setdefault('bdepot',[0,16,16,16,16]);L['st'].setdefault('boutpost',[0,1,1,1,1,1])
  for k,top in (('outpost',5),('depot',4),('bdepot',3),('boutpost',5)):
    got=[lv for kk,lv in meas if kk==k]
    miss=[lv for lv in range(1,top+1) if lv not in got]
    if miss:print('WARNING: no live fighter data for %s levels %s (must be measured, not guessed)'%(k,miss))
    for lv in range(1,len(L['st'][k])):
      if lv not in got:L['st'][k][lv]=None   # not measured live: left empty (tools/coverage.js fails on it), never guessed
  if ('fwd',None) not in meas:print('WARNING: no live fighter data for a forward depot');L['st'].pop('fwd',None)
  print('stations: objective %.1f over %d rows, keys %s'%(r.fun,len(rows),keys));return L
def fit_caps(D,LF):
  rows=[c for c in D['caps'] if any('cap' in u for u in c['A']) and not any('cap' in u for u in c['B']) and not c['merA']]
  if not rows:return LF
  ck=[k for k in ('escort','carrier','frigate','brood','bescort','ravager') if any('cap' in u and capkey(u)==k for r in rows for u in r['A'])]
  CX=[c for c in ('heavy','gunboat') if any(u.get('cls')==c for r in rows for u in r['B'])]
  n0=len(ck)
  def put(x):
    L=json.loads(json.dumps(LF))
    for i,k in enumerate(ck):L['cap'][k]=ex(x[i])
    L['cf']['bomber']=1   # the reference: every other class's factor against capitals is measured relative to the bomber
    for c in ('striker','interceptor'):L['cf'][c]=ex(x[n0])
    for i,c in enumerate(CX):L['cf'][c]=ex(x[n0+2+i])
    L['bc']=ex(x[n0+1])
    return L
  def obj(x):
    L=put(x);s=0
    for r in rows:
      p,la,lb=odds(L,r['A'],r['B']);w=r['A_wins']+.5*(1-r['A_wins']-r['B_wins']);s+=kl(w,p,r['n'])
    return s
  r=None
  for c0,b0_ in [(-1.,1.4),(-3.,2.2),(-5.,2.2),(-2.,1.8)]:
    x0=np.array([math.log(14) for k in ck]+[c0,b0_]+[c0]*len(CX));q=minimize(obj,x0,method='Nelder-Mead',options={'maxiter':40000,'maxfev':40000,'adaptive':True})
    if r is None or q.fun<r.fun:r=q
  L=put(r.x);print('capitals v fighters: objective %.1f over %d rows'%(r.fun,len(rows)));return L
def fit_stc(D,LF):
  rows=[r for r in D['sieges'] if any('cap' in u for u in r['A']) and r.get('n')]
  # a station's value against capital ships, by level where it has levels (depots, Brood depots, outposts: each level
  # measured live, 1 Dec 2026)
  def skey(r):
    u=r['D'][0] if r.get('D') else {'st':r['kind'],'lvl':((r['lvl'] or [1])[0] or 1)}
    return (u['st'],(u.get('lvl') or 1)) if u['st'] in ('depot','bdepot','outpost','boutpost') else (u['st'],None)
  kinds=sorted({skey(r) for r in rows},key=str)
  if not kinds:return LF
  def dfn(r):
    if r.get('D'):return r['D']
    return [{'st':r['kind'],'lvl':((r['lvl'] or [1])[0] or 1)}]+[{'side':'plain','cls':'striker','tier':2}]*int(round(r.get('gar') or 0))
  ck=sorted({capkey(u) for r in rows for u in r['A'] if 'cap' in u})
  def put(x):
    L=json.loads(json.dumps(LF))
    for i,(k,lv) in enumerate(kinds):
      if lv is None:L['stc'][k]=ex(x[i])
      else:
        if not isinstance(L['stc'].get(k),list):L['stc'][k]=[0]*6
        L['stc'][k][lv]=ex(x[i])
    for i,k in enumerate(ck):L['ch'][k]=ex(x[len(kinds)+i])
    return L
  def obj(x):
    L=put(x);return sum(kl(r['live_win'],odds(L,r['A'],dfn(r))[0],r['n']) for r in rows)+.5*sum(v*v for v in x[len(kinds):])
  r=None
  for s0 in (2.,3.,4.):
    q=minimize(obj,np.array([s0]*len(kinds)+[0.]*len(ck)),method='Nelder-Mead',options={'maxiter':40000,'maxfev':40000,'adaptive':True})
    if r is None or q.fun<r.fun:r=q
  L=put(r.x)
  # a level that can't exist (a Brood depot tops out at 3, a depot at 4) keeps a zero; any level that can exist and was not
  # measured is reported, not guessed
  for k,top in (('depot',4),('bdepot',3),('outpost',5),('boutpost',5)):
    v=L['stc'].get(k)
    if isinstance(v,list):
      miss=[lv for lv in range(1,top+1) if not v[lv]]
      if miss:print('WARNING: no live capital-ship data for %s levels %s'%(k,miss))
  print('stations v capitals: objective %.1f over %d rows'%(r.fun,len(rows)),{k:([round(x,2) for x in v] if isinstance(v,list) else round(v,2)) for k,v in L['stc'].items()},{k:round(v,2) for k,v in L['ch'].items()});return L
def capkey(u):return ('brood' if u['cap']=='carrier' else 'b'+u['cap']) if u['side']=='brood' else 'ravager' if u['side']=='pirate' and u['cap']=='carrier' else u['cap']   # the Ravager: its own key (3 Dec 2026)
def rkey(r):
  # a station's key in the capital-ship rate tables: its kind and level, as the game asks (lfStRateKey)
  u=r['D'][0] if r.get('D') else {'st':r['kind'],'lvl':((r['lvl'] or [1])[0] or 1)}
  return u['st']+str(u.get('lvl') or 1) if u['st'] in ('depot','bdepot','outpost','boutpost') else u['st']
def fit_rates(D,LF):
  L=json.loads(json.dumps(LF));acc={}
  def add(tab,k,v):acc.setdefault((tab,k),[]).append(v)
  for r in D['caps']:
    A=[u for u in r['A'] if 'cap' in u];B=[u for u in r['B'] if 'cap' in u]
    if not A or not B or [u for u in r['A']+r['B'] if 'cap' not in u] or r['merA']:continue
    secs=max(1,r['secs']);a=capkey(A[0]);b=capkey(B[0])
    if r.get('B_capHull') is not None and len(set(capkey(u) for u in A))==1:add('duel',a+'>'+b,(1-r['B_capHull'])/secs/len(A))
    if r.get('A_capHull') is not None and len(set(capkey(u) for u in B))==1:add('duel',b+'>'+a,(1-r['A_capHull'])/secs/len(B)*1.0)
    for sd,X in (('A',A),('B',B)):
      if r.get(sd+'_wingLeft') is not None and any(capkey(u) in ('carrier','brood','ravager') for u in X):add('wing',capkey([u for u in X if capkey(u) in ('carrier','brood','ravager')][0])+'>duel',(1-r[sd+'_wingLeft'])/secs)   # a carrier's wing lost per second in a capital duel (live)
  for r in D['sieges']:
    A=[u for u in r['A'] if 'cap' in u]
    if not A or len(A)!=len(r['A']) or len(set(capkey(u) for u in A))!=1 or not r.get('n'):continue
    a=capkey(A[0]);k=rkey(r);secs=max(1,r['secs'])
    lost=1-(r.get('sHull') if r.get('sHull') is not None else (0 if r['live_win']>.5 else 1))
    if r['live_win']>=.999:lost=1
    add('hit',a+'>'+k,lost/secs/len(A))
    if r.get('capHull') is not None:add('gun',k+'>'+a,(1-r['capHull'])/secs)
    if a in ('carrier','brood','ravager') and r.get('wingLeft') is not None:add('wing',a+'>'+k,(1-r['wingLeft'])/secs)   # by carrier and station
  for (tab,k),v in acc.items():L[tab][k]=round(sum(v)/len(v),6)
  print('rates:',{t:L[t] for t in ['duel','hit','gun','wing']});return L
def fit_catch(D,LF):
  rows=[c for c in D['caps'] if c['merA'] and len(c['A'])==0 and c.get('A_merSafe') is not None]
  erows=[c for c in D['caps'] if c['merA'] and len(c['A'])>0 and c.get('A_merSafe') is not None]
  if not rows:return LF
  sides=sorted(set(u['side'] for r in rows for u in r['B']))
  def put(x):
    L=json.loads(json.dumps(LF));L['cat']['k']=ex(x[0]);L['cat']['m']=ex(x[1]);L['cat']['bulker']=ex(x[2]);L['cat']['freighter']=1
    for i,s in enumerate(sides):L['cat']['side'][s]=1 if i==0 else ex(x[3+i-1])
    return L
  def pc(L,r):
    e=E(L,r['B'],[]);c=L['cat'];k=c['k']*c.get(r['merA'],1)*c['side'].get(r['B'][0]['side'],1);return 1-math.exp(-k*e**c['m'])
  def pce(L,r):
    p,la,lb=odds(L,r['B'],r['A']);keep=1-Lw(L,E(L,r['B'],r['A']),E(L,r['A'],r['B']),N(L,r['B']))
    e=E(L,r['B'],[])*keep;c=L['cat'];k=c['k']*c.get(r['merA'],1)*c['side'].get(r['B'][0]['side'],1)*c.get('esc',{}).get(r['B'][0]['side'],1);return p*(1-math.exp(-k*e**c['m']))
  def obj(x):
    L=put(x);return sum(kl(1-r['A_merSafe'],pc(L,r),r['n']) for r in rows)
  r=minimize(obj,np.zeros(2+len(sides)),method='Nelder-Mead',options={'maxiter':20000,'adaptive':True})
  L=put(r.x)
  L['cat']['esc']={}
  for sd in sorted({q['B'][0]['side'] for q in erows}):
    er=[q for q in erows if q['B'][0]['side']==sd]
    def oe(x):
      L2=json.loads(json.dumps(L));L2['cat']['esc'][sd]=ex(x[0]);return sum(kl(1-q['A_merSafe'],pce(L2,q),q['n']) for q in er)
    re_=minimize(oe,np.zeros(1),method='Nelder-Mead');L['cat']['esc'][sd]=ex(re_.x[0])
  print('convoy catch: objective %.1f over %d rows'%(r.fun,len(rows)),L['cat']);return L
def fit_danger(D,LF):
  L=json.loads(json.dumps(LF))
  for r in D['danger']:
    u=r['unit'];sel=r['sel'];lost=min(.999,r['lost'])
    if u in ('scout','scout2'):L['dz'][u][sel]=round(-math.log(1-lost)/max(1,r['secs']),6)
    elif u=='build':L['dz']['build'][sel]=round(lost,4)
    elif u=='indhauler':L['dz']['ind'][sel]=round(lost,4)
  print('danger:',L['dz']);return L
def rnd(o):
  if isinstance(o,float):return float('%.4g'%o)
  if isinstance(o,list):return [rnd(x) for x in o]
  if isinstance(o,dict):return {k:rnd(v) for k,v in o.items()}
  return o
def js(o):
  if isinstance(o,dict):return '{'+','.join((k if re.match(r'^[A-Za-z_]\w*$',k) else json.dumps(k))+':'+js(v) for k,v in o.items())+'}'
  if isinstance(o,list):return '['+','.join(js(x) for x in o)+']'
  if isinstance(o,float):s=('%.4g'%o);return s.replace('0.','.',1) if s.startswith('0.') else s
  return json.dumps(o)
def fit():
  D=json.load(open(DATA));LF=json.loads(json.dumps(DEF_LF))
  # station fights are decided by the live tables now (tools/build_siege_table.js); the fitted station parts are only a fallback
  # and are kept as they are unless FIT_SIEGE=1 (they take an hour and more)
  quick=os.environ.get('FIT_SIEGE')!='1'
  LF=fit_fighters(D,LF);LF=fit_pairs(D,LF);LF=LF if quick else fit_stations(D,LF);LF=fit_caps(D,LF);LF=LF if quick else fit_stc(D,LF);LF=fit_rates(D,LF);LF=fit_catch(D,LF);LF=fit_danger(D,LF);LF=rnd(LF)
  s=open(JS).read();a=s.index('// <LF-FIT>');b=s.index('// </LF-FIT>')
  body='// <LF-FIT> generated by tools/fit_live.py from tools/live_combat_data.json; do not edit by hand\nconst LF='+js(LF)+';\n'
  open(JS,'w').write(s[:a]+body+s[b:]);print('wrote LF into',JS)

def assemble2(d):
  # every live run on one build (2 Dec 2026, user: "make sure it has live results not modeled results"): the full suite re-run
  # on the current build plus the gap runs, each output paired with its job file
  out={'fights':[],'caps':[],'sieges':[],'danger':[],'note':'means of live fights (worldUpdate), all on one build, 2 Dec 2026'}
  J=lambda f:json.load(open(os.path.join(os.path.dirname(DATA),'calib_jobs',f)))
  def load(p):
    p=os.path.join(d,p);return json.load(open(p)) if os.path.exists(p) else []
  for jf,of in [('full_f.json','f_out.json'),('gap3_f.json','f3_out.json'),('night_f.json','f5_out.json')]:
    JJ={j[0]:j for j in J(jf)}
    for r in load(of):
      j=JJ[r['name']];o=j[7] if len(j)>7 else {}
      A=[unit_f(j[1],c,j[3],o.get('plainA','')) for c in j[2]];B=[unit_f(j[4],c,j[6],o.get('plainB','')) for c in j[5]]
      if o.get('aceA') and A:A[0]=dict(A[0],ace=1,tier=4)
      out['fights'].append({'name':r['name'],'A':A,'B':B,'n':r['n'],'pA':r['live_pA'],'lossA':r['lossA'],'lossB':r['lossB'],'secs':r['secs'],'build':r.get('build')})
  CP=[('night_c.json','c5_out.json',''),('subab.json','subab_out.json',' (A/B run)'),('rav_c.json','c6_out.json','')] if load('c5_out.json') else [('full_c.json','c_out.json',''),('subab.json','subab_out.json',' (A/B run)'),('gap2_c.json','c2_out.json',''),('gap3_c.json','c3_out.json','')]
  for jf,of,sfx in CP:
    JJ={j[0]:j for j in J(jf)}
    for r in load(of):
      j=JJ[r['name']];A,ma=parse_cap_units(j[1],j[2]);B,mb=parse_cap_units(j[3],j[4])
      out['caps'].append({'name':r['name']+sfx,'A':A,'merA':ma,'B':B,'n':r.get('n',30),**{k:r.get(k) for k in ['A_wins','B_wins','A_capsUp','A_capHull','B_capsUp','B_capHull','A_fLeft','B_fLeft','A_merSafe','A_wingLeft','B_wingLeft','secs']}})
  # redo_s: every outpost job and every thin job again, after the harness learned to open an outpost (2 Dec 2026); it replaces
  # the earlier rows of the same name
  redo={r['name'] for r in load('r_out.json')}
  # all2_s (2 Dec 2026, evening): every siege job again, with losses by outcome, capital groups and carrier sorties; when its
  # output is there it is the only siege source
  # nocut_s (3 Dec 2026, user: "Remove the cut"): every capital-ship station job again with depot guns at full strength on
  # capitals, plus the corrected Brood-depot batch; its rows replace night_s rows of the same name
  nocut={r['name'] for r in load('s6_out.json')}
  bdn={j[0] for j in J('bdepot_fix.json')}
  unb={r['name'] for r in load('s8_out.json')}
  ftr={r['name'] for r in load('s9_out.json')}
  SG=([('night_s.json','s5_out.json')]+([('nocut_s.json','s6_out.json')] if nocut else [])+([('l0_s.json','s7_out.json')] if load('s7_out.json') else [])+([('unb_s.json','s8_out.json')] if load('s8_out.json') else [])+([('ftr_s.json','s9_out.json')] if load('s9_out.json') else [])) if load('s5_out.json') else [('all2_s.json','s4_out.json')] if load('s4_out.json') else [('full_s.json','s_out.json'),('gap2_s.json','s2_out.json'),('gap3_s.json','s3_out.json'),('redo_s.json','r_out.json')]
  for jf,of in SG:
    JJ={j[0]:j for j in J(jf)}
    for r in load(of):
      if of not in ('r_out.json','s4_out.json','s5_out.json') and r['name'] in redo:continue
      # (3 Dec 2026) nocut_s held each corrected Brood-depot job twice under one name (with its old forward-depot twin): simfast
      # pooled the two, so those s6 rows are mixed; keep the s5 forward-depot rows, drop the pooled ones (the Brood depots are
      # measured again under their own names in ftr_s)
      if of=='s6_out.json' and r['name'] in bdn:continue
      if of=='s5_out.json' and r['name'] in nocut and r['name'] not in bdn:continue
      if of in ('s5_out.json','s6_out.json','s7_out.json') and r['name'] in unb:continue
      if of=='s5_out.json' and r['name'] in ftr:continue   # craft v depots again with the tuned depot guns (3 Dec 2026)   # the Unbound raid on a dropped shield (3 Dec 2026) replaces these
      j=JJ[r['name']];att,kind,dfn,cls,tier=j[1:6];A=[]
      for c in cls:
        if c in ('escort','carrier','destroyer'):A.append({'cap':'frigate' if c=='destroyer' else c,'side':att})
        else:A.append({'side':att,'cls':c,'tier':tier})
      if ((j[6] if len(j)>6 else None) or {}).get('ace'):
        for u in A:
          if 'cap' not in u:u.update(ace=1,tier=4);break
      out['sieges'].append({'name':r['name'],'A':A,'kind':kind,'lvl':r.get('lvl'),'gar':r.get('gar',0),**({'D':bd([u for u in r['D'] if 'cap' not in u])} if r.get('D') else {}),**{k:r.get(k) for k in ['live_win','live_alive','secs','n','sHull','capHull','wingLeft','n_won','alive_won','alive_lost','garLeft_won','garLeft_lost','capHull_won','capHull_lost']},'sortie':((j[6] if len(j)>6 else None) or {}).get('sortie'),'doc':((j[6] if len(j)>6 else None) or {}).get('doc'),'ace':((j[6] if len(j)>6 else None) or {}).get('ace')})
  for r in load('d_out.json'):out['danger'].append(r)
  json.dump(out,open(DATA,'w'),indent=1);print('assembled',{k:len(v) for k,v in out.items() if isinstance(v,list)})
if __name__=='__main__':
  if sys.argv[1]=='assemble':assemble(sys.argv[2])
  elif sys.argv[1]=='assemble2':assemble2(sys.argv[2])
  else:fit()
