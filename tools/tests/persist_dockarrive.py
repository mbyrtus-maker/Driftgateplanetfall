# A guest through the real galaxy server (pkit.py): docking does the guest's arrival work (src/persist/1499_dockarrive.js; Matt,
# 13 Dec 2026, the host-only sweep). Freight and a black-market run are handed over and paid on docking at their destination, the
# station becomes a black-market contact, and the guest's own screen no longer pretends to deliver freight.
#   python3 tools/tests/persist_dockarrive.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  if not await K.G("S.player.docked"):await K.dock()
  home=await K.G("S.player.sector")
  await K.wait(12000)
  r=await HJ(f"JSON.stringify({{met:Object.keys({H}.bmMet||{{}})}})")
  K.check('docking at a power\'s station makes it a black-market contact on the server',home in r['met'],r)
  # a neighbouring power's or freeport station to deliver to
  to=await K.G("(()=>{const L=Object.keys(S.stations).filter(s=>s!==S.player.sector&&(FAC_IDS.includes(S.stations[s].owner)||S.stations[s].owner==='neutral')&&tradeOK(S.player,S.stations[s].owner)).sort((a,b)=>HOP[S.player.sector][a]-HOP[S.player.sector][b]);return L[0]})()")
  # freight and a black-market run, set up on the server as taking them from the boards would
  r=await HJ(f"""(()=>{{const P={H},to={json.dumps(to)},R=S.stations[P.sector];let ok=0;devLedger(()=>{{const st=mkStock(R);
      const tk=(k,n)=>{{const g=inv.take(st,k,n);inv.add(P.cargo,k,g);return g}};
      const a=tk('fe',4)||tk('cu',4),ka=a?(P.cargo.fe>=4?'fe':'cu'):null;
      const b=tk('plate',2)||tk('wire',2),kb=b?(P.cargo.plate>=2?'plate':'wire'):null;
      if(ka){{frs(P).push({{id:'t:1:1',f:R.owner,from:P.sector,to,k:ka,n:a,t:a*mass(ka),h:1,risky:false,pay:300,T0:S.T}});ok++}}
      if(kb){{P.run={{id:99001,item:kb,n:b,f:'varkesh',to,rating:'Light',pay:500}};ok++}}}});
    return JSON.stringify({{ok,cr:P.credits,frts:frs(P).length,run:!!P.run,cargo:P.cargo}})}})()""")
  K.check('the guest carries freight and a black-market run for '+str(to),r['ok']==2,r)
  cr0=r['cr']
  await K.undock()
  ok=await K.goto(to)
  K.check('the guest reaches '+str(to),ok)
  await K.wait(2000)
  print('dock:',await K.dock(5000))
  g=await GJ("JSON.stringify({d:S.player.docked,frts:(S.player.frts||[]).length,run:!!S.player.run,cr:S.player.credits,feed:FEED.slice(-8).map(f=>f.msg)})")
  h=await HJ(f"JSON.stringify({{d:{H}.docked,frts:frs({H}).length,run:!!{H}.run,cr:{H}.credits,met:Object.keys({H}.bmMet||{{}})}})")
  print('guest:',g);print('server:',h)
  K.check('docked at the destination on the server',h['d']=='station',h)
  K.check('the freight is delivered on the server',h['frts']==0,h)
  K.check('the black-market run is delivered on the server',not h['run'],h)
  K.check('the guest is paid for both',h['cr']>cr0+300,{'before':cr0,'after':h['cr']})
  K.check('the guest\'s screen agrees',g['frts']==0 and not g['run'],g)
  K.check('the guest is told about the freight once',sum(1 for m in g['feed'] if 'Freight delivered' in m)==1,g['feed'])
  K.check('the destination is a black-market contact too',to in h['met'],h)
pkit_run(body,gport='hp',gfac='halcyon')
