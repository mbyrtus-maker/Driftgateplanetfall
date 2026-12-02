#!/usr/bin/env python3
# Summary of a galaxy run with tools/track_galaxy.js: winners, Unbound toll, and per power by hour copper, wire, treasury,
# systems and capitals; capitals built and lost; shortages.   python3 tools/galaxy_report.py galaxy_out/galaxies.json
import json,sys,collections,statistics as st
G=json.load(open(sys.argv[1]));n=len(G);out=[]
p=lambda *a:out.append(' '.join(str(x) for x in a))
W=collections.Counter(g['won'][1] for g in G)
p('GALAXIES',n);p('WINNERS',', '.join('%s %d%%'%(k,round(100*v/n)) for k,v in W.most_common()))
pw=[W.get(f,0)*100/n for f in ('halcyon','varkesh','ostrova')]
p('  powers: Halcyon %.0f%%  Varkesh %.0f%%  Ostrova %.0f%%  (spread %.0f points)'%(*pw,max(pw)-min(pw)))
hr=[g['won'][0]/60 for g in G if g['won'][1]!='none'];p('  finished games end at hour %.1f on average'%(st.mean(hr) if hr else 0))
cv=sum(g.get('convoys',0) for g in G);lo=collections.Counter()
for g in G:lo.update(g.get('lost') or {})
p('CONVOYS %d; lost to: %s; Unbound toll %.1f%% (target 2%%)'%(cv,dict(lo),100*lo.get('pirate',0)/max(1,cv)))
S=[[x for x in g.get('bd') or [] if x.get('k')=='snap'] for g in G];errs=[x for g in G for x in g.get('bd') or [] if 'err' in x]
if errs:p('TRACKER ERRORS',errs[:3])
F=['halcyon','varkesh','ostrova']
p('\nPER POWER BY HOUR (mean over galaxies still running at that hour)')
by=collections.defaultdict(list)
for s in S:
  for x in s:by[round(x['T']/1800)/2].append(x)
p('%5s %5s | %s'%('hour','games',' | '.join('%-38s'%f for f in F))+' | Brood sys caps')
p('%5s %5s | %s'%('','',' | '.join('%-38s'%'cu   wire   treasury  sys caps' for f in F)))
for h in sorted(by):
  X=by[h];m=lambda f,k:st.mean(x['P'][f][k] for x in X)
  p('%5.1f %5d | %s | %5.1f %4.1f'%(h,len(X),' | '.join('%4.0f %6.0f %9.0f %5.1f %4.1f      '%(m(f,'cu'),m(f,'wire'),m(f,'cr'),m(f,'sys'),m(f,'caps')) for f in F),st.mean(x['brood'] for x in X),st.mean(x['bcaps'] for x in X)))
last=[s[-1] for s in S if s]
def tot(k):
  c=collections.Counter()
  for x in last:c.update(x[k])
  return c
p('\nCAPITALS per galaxy (side:type)');b=tot('built');l=tot('lost')
for k in sorted(set(b)|set(l)):p('  %-22s built %5.1f   lost %5.1f'%(k,b[k]/n,l[k]/n))
p('  capitals sent with strikes: %.1f per galaxy'%(sum(x.get('joined',0) for x in last)/n))
for k,t in (('craft','WORKSHOP SHORTAGES (stopped below stock target for lack of an input; times per galaxy)'),('proj','PROJECT SHORTAGES (half-hours a funded project was short of this; per galaxy)'),('strike','STRIKES NOT SENT (per galaxy)')):
  p('\n'+t);c=tot(k)
  for kk,v in c.most_common(25):p('  %-40s %8.1f'%(kk,v/n))
p('\nOFFENSIVES (attacker>owner:kind  launched / won, per galaxy)');o=collections.defaultdict(lambda:[0,0])
for g in G:
  for k,v in (g.get('off') or {}).items():o[k][0]+=v[0];o[k][1]+=v[1]
for k,v in sorted(o.items(),key=lambda x:-x[1][0])[:20]:p('  %-28s %7.1f / %6.1f  (%d%%)'%(k,v[0]/n,v[1]/n,round(100*v[1]/max(1,v[0]))))
txt='\n'.join(out);print(txt)
if len(sys.argv)>2:open(sys.argv[2],'w').write(txt+'\n')
