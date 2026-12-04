#!/usr/bin/env python3
# Summary of a galaxy run with tools/track_galaxy.js: winners, Unbound toll, and per power by hour copper, wire, treasury,
# systems and capitals; capitals built and lost; shortages.   python3 tools/galaxy_report.py galaxy_out/galaxies.json
import re,json,sys,collections,statistics as st
G=json.load(open(sys.argv[1]));n=len(G);out=[]
p=lambda *a:out.append(' '.join(str(x) for x in a))
W=collections.Counter(g['won'][1] for g in G)
p('GALAXIES',n);p('WINNERS',', '.join('%s %d%%'%(k,round(100*v/n)) for k,v in W.most_common()))
pw=[W.get(f,0)*100/n for f in ('halcyon','varkesh','ostrova')]
p('  powers: Halcyon %.0f%%  Varkesh %.0f%%  Ostrova %.0f%%  (spread %.0f points)'%(*pw,max(pw)-min(pw)))
hr=[g['won'][0]/60 for g in G if g['won'][1]!='none'];p('  finished games end at hour %.1f on average'%(st.mean(hr) if hr else 0))
cv=sum(g.get('convoys',0) for g in G);lo=collections.Counter()
for g in G:lo.update(g.get('lost') or {})
rb=sum(((g.get('bd') or [{}])[-1] or {}).get('robbed',0) for g in G)
p('CONVOYS %d; destroyed by: %s; robbed by the Unbound %d; Unbound toll %.1f%% of convoys robbed (target 2%%)'%(cv,dict(lo),rb,100*rb/max(1,cv)))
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
  for x in last:c.update(x.get(k) or {})
  return c
p('\nCAPITALS per galaxy (side:type)');b=tot('built');l=tot('lost')
for k in sorted(set(b)|set(l)):p('  %-22s built %5.1f   lost %5.1f'%(k,b[k]/n,l[k]/n))
p('  capitals sent with strikes: %.1f per galaxy'%(sum(x.get('joined',0) for x in last)/n))
c=tot('cl')
for k in sorted({x.rsplit(':',1)[0] for x in c}):
  m=c[k+':n']
  if m:p('  %-22s killed %5.1f per galaxy: lived %.1f min on average, %.0f%% died with another capital of its side beside it'%(k,m/n,c[k+':age']/m/60,100*c[k+':mates']/m))
for k,t in (('craft','WORKSHOP SHORTAGES (stopped below stock target for lack of an input; times per galaxy)'),('proj','PROJECT SHORTAGES (half-hours a funded project was short of this; per galaxy)'),('strike','STRIKES NOT SENT (per galaxy)')):
  p('\n'+t);c=tot(k)
  for kk,v in c.most_common(25):p('  %-40s %8.1f'%(kk,v/n))
p('\nJOBS per galaxy (kind: posted, filled, part-filled, expired, reward posted)');c=tot('jobs')
for k in sorted({x.split(':')[0] for x in c}):p('  %-20s posted %6.1f  filled %6.1f  part %5.1f  expired %6.1f  reward %9.0f cr'%(k,c[k+':posted']/n,c[k+':filled']/n,c[k+':part']/n,c[k+':expired']/n,c[k+':reward']/n))
p('  open on the board by hour (all kinds, mean):  '+'  '.join('%gh %.1f'%(h,st.mean(sum(x.get('open',{}).values()) for x in by[h])) for h in sorted(by)))
p('\nCOLONIES (per galaxy: tax to the owner, and what the colonies made)');c=tot('col')
for f in sorted({x.split(':')[0] for x in c}):p('  %-9s tax %8.0f cr   made: %s'%(f,c[f+':tax']/n,', '.join('%s %.0f t'%(x.split(':made ')[1],c[x]/n) for x in sorted(c) if x.startswith(f+':made '))))
p('  by hour, per power: colonies / thousand people / short / blockaded')
for h in sorted(by):
  X=by[h];p('  %4.1fh  '%h+'  '.join('%s %.1f/%.0fk/%.1f/%.1f'%(f[:3],st.mean(x.get('CL',{}).get(f,{}).get('n',0) for x in X),st.mean(x.get('CL',{}).get(f,{}).get('pop',0) for x in X),st.mean(x.get('CL',{}).get(f,{}).get('short',0) for x in X),st.mean(x.get('CL',{}).get(f,{}).get('block',0) for x in X)) for f in F))
# ---- makers' failures by cause, and who pays them (4 Dec 2026)
c=tot('mks')
if c:
  p('\nMAKERS: failures by cause, and income by buyer (cr per galaxy)')
  for m in sorted({x.split('|')[0] for x in c}):
    fl=', '.join('%s %d'%(x.split('|')[2],c[x]) for x in sorted(c) if x.startswith(m+'|fail|'))
    sl=sorted(((x.split('|')[2],c[x]) for x in c if x.startswith(m+'|sale|')),key=lambda y:-y[1])
    p('  %-4s failed: %-22s income: %s'%(m,fl or 'none',', '.join('%s %.0f'%(k,v/n) for k,v in sl[:6])))
# ---- gas (4 Dec 2026)
c=tot('gas')
if c:
  p('\nGAS (per galaxy, per power)')
  p('  jobs (kind:band  posted / taken by a pilot / done by the power after the wait / gone untaken):')
  for k in sorted({'|'.join(x.split('|')[2:3]) for x in c if x.split('|')[1]=='job'}):
    p('    %-16s '%k+'   '.join('%s %.1f/%.1f/%.1f/%.1f'%(f[:3],*[c['%s|job|%s|%s'%(f,k,o)]/n for o in ('posted','pilot','ai','gone')]) for f in F))
  p('  convoys (sent / arrived / gas units home):')
  for k in sorted({x.split('|')[2] for x in c if x.split('|')[1]=='cv'}):
    p('    %-22s '%k+'   '.join('%s %.1f/%.1f/%.0f'%(f[:3],*[c['%s|cv|%s|%s'%(f,k,o)]/n for o in ('sent','arrived','gas')]) for f in F))
  p('  warehouse gas in / out, by gas:')
  for f in F:p('    %-9s '%f+'  '.join('%s %.0f/%.0f'%(g,c['%s|wh|%s|in'%(f,g)]/n,c['%s|wh|%s|out'%(f,g)]/n) for g in ('hy','nt','kr','sv','hl')))
  p('  by hour, per power: bands known (U M D) / rigs by band (U M D) / gas in the warehouse, loose + built into parts / fleet tier')
  for h in sorted(by):
    X=[x for x in by[h] if all('gas' in x['P'][f] for f in F)]
    if not X:continue
    def gm(f,k,i=None):return st.mean((x['P'][f]['gas'][k][i] if i is not None else x['P'][f]['gas'][k]) for x in X)
    p('  %4.1fh  '%h+'  '.join('%s %s / %s / %.0f+%.0f / %.1f'%(f[:3],' '.join('%.1f'%gm(f,'kb',i) for i in range(3)),' '.join('%.1f'%gm(f,'rb',i) for i in range(3)),gm(f,'loose'),gm(f,'inParts'),gm(f,'tier')) for f in F))
p('\nMAKERS (corporations; mean over galaxies at each hour: wallet cr, units sold so far, parts on the home shelf; how many galaxies have the maker failed or lost its home)')
for m in sorted({k for X in by.values() for x in X for k in (x.get('MK') or {})}):
  row=[]
  for h in sorted(by):
    X=[x['MK'][m] for x in by[h] if x.get('MK') and m in x['MK']]
    if X:row.append('%gh %.0fk/%.0f/%.0f'%(h,st.mean(v['cr'] for v in X)/1000,st.mean(v['sold'] for v in X),st.mean(v['shelf'] for v in X)))
  L=[x['MK'][m] for x in last if x.get('MK') and m in x['MK']]
  p('  %-4s %s'%(m,'  '.join(row[::4]+([row[-1]] if row and (len(row)-1)%4 else []))))
  if L:p('       at the end: income %.0f cr, costs %.0f cr, margin %.0f cr, sold %.0f units; failed in %d, home lost in %d of %d'%(st.mean(v['inc'] for v in L),st.mean(v['cost'] for v in L),st.mean(v['mar'] for v in L),st.mean(v['sold'] for v in L),sum(v['dead'] for v in L),sum(not v['home'] for v in L),len(L)))
p('\nOFFENSIVES (attacker>owner:kind  launched / won, per galaxy)');o=collections.defaultdict(lambda:[0,0])
for g in G:
  for k,v in (g.get('off') or {}).items():o[k][0]+=v[0];o[k][1]+=v[1]
for k,v in sorted(o.items(),key=lambda x:-x[1][0])[:20]:p('  %-28s %7.1f / %6.1f  (%d%%)'%(k,v[0]/n,v[1]/n,round(100*v[1]/max(1,v[0]))))
# (4 Dec 2026) an unnamed function is recorded by its line in the game's scripts (as tools/nodegame.js joins them): name it
# after the nearest named function above it, marked ~
_SRC=None
def lname(lab):
  global _SRC
  m=re.match(r'^L(\d+)(.*)$',lab)
  if not m:return lab
  if _SRC is None:
    try:
      h=open('index.html',encoding='utf8').read();_SRC='\n'.join(t for a,t in re.findall(r'<script([^>]*)>([\s\S]*?)</script>',h) if 'type=' not in a).split('\n')
    except Exception:_SRC=[]
  L=int(m.group(1))-1
  for i in range(min(L,len(_SRC)-1),max(-1,L-400),-1):
    x=_SRC[i];c=x[:x.find('inv.')] if i==L and 'inv.' in x else x
    f=re.findall(r'function (\w+)\(|(\w+)=function\(',c)
    if f:return(f[-1][0] or f[-1][1])+'~'+m.group(2)
  return lab
p('\nLEDGER at each galaxy\'s end: %d exact, %d drifted'%(sum(1 for r in G if r.get('led')=='exact'),sum(1 for r in G if r.get('led') and r.get('led')!='exact')))
for i,r in enumerate(G):
  if r.get('led') and r.get('led')!='exact':p('  galaxy %d (%s): %s'%(i+1,r['won'][1],r['led']))
p('\nCOMPONENT LEDGER (per galaxy, per power: every made good into and out of its stores, by what moved it; @fleet/@depot/@project = those stores, otherwise the warehouse)')
c=tot('comp');items=sorted({k.split('|')[1] for k in c})
for it in items:
  tin=sum(v for k,v in c.items() if k.split('|')[1]==it and k.split('|')[2]=='in');tout=sum(v for k,v in c.items() if k.split('|')[1]==it and k.split('|')[2]=='out')
  if tin+tout<n:continue
  p('  %s: in %.0f, out %.0f per galaxy (all powers)'%(it,tin/n,tout/n))
  for d in ('in','out'):
    ag=collections.Counter()
    for k,v in c.items():
      f,i,dd,lab=k.split('|',3)
      if i==it and dd==d:ag[lname(lab)]+=v
    p('    %-4s '%d+', '.join('%s %.0f'%(l,v/n) for l,v in ag.most_common(10)))
  per={f:(sum(v for k,v in c.items() if k.startswith(f+'|'+it+'|in|'))/n,sum(v for k,v in c.items() if k.startswith(f+'|'+it+'|out|'))/n) for f in ('halcyon','varkesh','ostrova')}
  p('    by power (in/out): '+'  '.join('%s %.0f/%.0f'%(f[:3],a,b) for f,(a,b) in per.items()))
txt='\n'.join(out);print(txt)
if len(sys.argv)>2:open(sys.argv[2],'w').write(txt+'\n')
