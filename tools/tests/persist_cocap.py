# An undeclared company holds at most 6 systems (Matt, 21 Dec 2026: "We should probably put a limit on what a company can own,
# otherwise they could buy 24 systems and then declare as a faction"; he chose "Cap at 6 until declared"), through the real galaxy
# server (pkit.py). src/persist/1955_cocap.js.
#  1. The guest's company holds 6 systems (5 of the guest's own, 1 of a company member's): building a Depot from a Depot Kit is
#     refused by the server with the cap, and no Depot stands.
#  2. A Depot flipped (dlGive) or stormed to keep (bdKeepBase) at the cap goes to the Freeport Compact as a rebel base.
#  3. That rebel base's deed is refused with the cap.
#  4. Declared: the cap is gone; the Depot Kit builds a Depot and the deed has no cap reason. Ledger exact throughout.
#   python3 tools/tests/persist_cocap.py     (build the persistent copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  async def HJ(js):return json.loads(await K.Hh(js))
  l0=await K.ledger('before')
  await K.G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
  j=await K.G("(()=>{const nb=(NEIGH[S.player.sector]||[]).find(s=>!S.stations[s]&&DEF[s]&&!(S.sectors[s]&&S.sectors[s].brood)&&depCan(s));if(!nb)return 'none';doJump(nb);return nb})()")
  await K.wait(6000)
  K.check('the guest jumps to a system with no station',j!='none',j)
  r=await HJ("""(()=>{const P=S.pilots.clipid1,here=P.sector;if(!coReady(P))coDefault(P);
    const free=SECTOR_DEFS.map(d=>d.id).filter(s=>s!==here&&depCan(s)&&!(S.sectors[s]&&S.sectors[s].brood)).slice(0,6);
    const D=cmData();D.clipid1=D.clipid1||{m:{}};D.clipid1.m=D.clipid1.m||{};D.clipid1.m.fakemem={r:1,t:Math.round(S.T),wd:[]};
    runAs('clipid1',()=>{free.forEach((s,i)=>{const R=depMake(P,s,stationSite(s),{},{});if(i===5)R.pid='fakemem'})});
    devLedger(()=>inv.addAll(P.cargo,DEP.cost));
    const out={free,n:ccapCount(P),why:ccapWhy(P)};S.stations[free[5]].pid='clipid1';delete D.clipid1.m.fakemem;return JSON.stringify(out)})()""")
  K.check('the guest\'s company counts 6 systems (a member\'s included)',r['n']==6 and 'at most 6' in r['why'],r)
  e=await K.act('depotbuild','',3000)
  here=await K.G("S.player.sector")
  st=await K.Hh("!!S.stations[%s]"%json.dumps(here))
  K.check('1. the server refuses a 7th Depot with the cap','at most 6' in str(e) and not st,[e,st])
  g=await HJ("""(()=>{const P=S.pilots.clipid1,free=SECTOR_DEFS.map(d=>d.id).filter(s=>s!==P.sector&&depCan(s)&&!(S.sectors[s]&&S.sectors[s].brood)),L=[makeStation(free[0],'halcyon','depot',stationSite(free[0]),{}),makeStation(free[1],'varkesh','depot',stationSite(free[1]),{})];const out={};
    devLedger(()=>runAs('clipid1',()=>{const A=L[0],B=L[1];dlGive(A,P,true);bdKeepBase(B,P);out.a=[A.owner,!!A.rebel,A.pid||''];out.b=[B.owner,!!B.rebel,B.pid||''];}));
    out.n=ccapCount(P);return JSON.stringify(out)})()""")
  K.check('2. a flip and a storm at the cap go to the Freeport Compact',g['a'][0]=='neutral' and g['a'][1] and g['b'][0]=='neutral' and g['b'][1] and g['n']==6,g)
  d=await HJ("""(()=>{const P=S.pilots.clipid1,L=dlList('rebel');let why='';runAs('clipid1',()=>{why=L.length?dlWhy(P,L[0]):'none'});return JSON.stringify({why,n:L.length})})()""")
  K.check('2. a rebel base\'s deed is refused with the cap','at most 6' in d['why'],d)
  await K.Hh("(()=>{const P=S.pilots.clipid1;myDepots(P)[0].pst=1;P.decl={name:'Test Free Company',T:S.T};return 1})()");await K.wait(2500)
  e=await K.act('depotbuild','',3000)
  st=await K.Hh("(()=>{const R=S.stations[%s];return R?R.owner+':'+R.pid:''})()"%json.dumps(here))
  d=await HJ("""(()=>{const P=S.pilots.clipid1,L=dlList('rebel');let why='';runAs('clipid1',()=>{why=L.length?dlWhy(P,L[0]):'none'});return JSON.stringify({why,n:ccapCount(P)})})()""")
  K.check('4. declared: the Depot Kit builds a 7th Depot and the deed has no cap reason',st=='player:clipid1' and 'at most' not in d['why'] and d['n']==7,[e,st,d])
  l1=await K.ledger('after')
  K.check('ledger exact',l1=='exact',l1)
pkit_run(body)
