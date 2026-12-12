# The overseer and stand-in fabricate from the base's store before posting jobs (Matt, 12 Dec 2026: "the AI of the company /
# faction are not fabricating things from stores to meet queues. They are just posting jobs."), through the real galaxy server
# (pkit.py). src/persist/1262_ovfab.js.
#  1. A guest's Depot queues Life support 2 (20 Plate, 20 Conduit, 8 Flux Coil, 1 Crystal Lattice) with the plate and conduit in
#     its store but no coil or lattice, only ore: the coil (and the conduit for it, from Cuprite) and the lattice are made from
#     the store, the project is funded and built, no supply order goes up, and the conduit the project needs as it is is not used.
#  2. A project the store can only partly make: orders go up only for what's left.
#  3. Laid-up crews: the overseer on duty makes Alloy Plate from Ferrite in the store.
# Ledger exact throughout.
#   python3 tools/tests/persist_ovfab.py     (build the persistent copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
LED0="(()=>{const l=ledger();window._L0={};for(const e of RAWS)_L0[e]=l.tot[e];return 1})()"
LED="(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-_L0[e])>1e-6)b.push(e+':'+(l.tot[e]-_L0[e]).toFixed(2));return b.length?'DRIFT '+b.join(' '):'exact'})()"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  sid=await K.Hh("Object.keys(DEF).find(s=>depCan(s))")
  r=await HJ("""(()=>{const P=%s,sid=%s;let R;runAs('clipid1',()=>{if(!coReady(P))coDefault(P);R=depMake(P,sid,{x:0,y:0,z:0},{},{})});
    devLedger(()=>{Object.assign(devOf(R),{life:1});applyDev(R);R.stock={};inv.addAll(R.stock,{plate:22,wire:20,ir:16,cu:60,xc:4})});
    return JSON.stringify({pid:R.pid,co:coReady(P),ovcan:ovCan(P),cost:devNext(R,'life')})})()"""%(H,json.dumps(sid)))
  print('setup',r)
  K.check('the guest owns a Depot and a company with an overseer',r.get('pid')=='clipid1' and r.get('ovcan'),r)
  await K.Hh(LED0)
  for i in range(30):
    if await K.G("!!S.stations[%s]"%json.dumps(sid)):break
    await K.wait(1000)
  # the guest queues Life support 2 from its Company screen (it is short of coil and lattice)
  await K.G("(()=>{toggleCompany&&$('company').hidden&&toggleCompany();coClick('pqdev',%s+':life');return 1})()"%json.dumps(sid));await K.wait(2500)
  q=await HJ("JSON.stringify((%s.pq||[]).map(x=>[x.kind,x.arg,x.by]))"%H)
  K.check('host: Life support 2 is queued on the guest\'s record',q==[['dev','life','clipid1']],q)
  # the store is set just before the minute's tick (life support burns ore from it in the meantime)
  await K.Hh("(()=>{const R=S.stations[%s];devLedger(()=>{R.stock={};inv.addAll(R.stock,{plate:22,wire:20,ir:16,cu:60,xc:4})});%s;resPlayerTick();return 1})()"%(json.dumps(sid),LED0))
  a=await HJ("""(()=>{const R=S.stations[%s];return JSON.stringify({life:devOf(R).life,stock:R.stock,pq:(%s.pq||[]).length,orders:S.contracts.filter(c=>c.pq&&c.dest===R.sid).map(c=>c.item+':'+c.n)})})()"""%(json.dumps(sid),H))
  print('after',a)
  K.check('the coil and lattice are fabricated from the store and Life support 2 is built',a['life']==2 and a['pq']==0,a)
  K.check('no supply orders went up for it',a['orders']==[],a['orders'])
  # 16 Conduit for the coil came from 48 Cuprite (the 20 the project needed as they were were not touched); 2 Plate made the lattice
  K.check('the leftovers are what the recipes leave',a['stock'].get('cu',0)==12 and not a['stock'].get('wire') and not a['stock'].get('plate') and a['stock'].get('xc',0)==2 and not a['stock'].get('ir'),a['stock'])
  led=await K.Hh(LED);K.check('ledger exact after fabricating',led=='exact',led)
  # 2. Storage 1 (20 Plate, 10 Conduit) from only 15 Cuprite: 5 Conduit made, orders for 20 Plate and 5 Conduit
  await K.G("(()=>{coClick('pqdev',%s+':store');return 1})()"%json.dumps(sid));await K.wait(2500)
  await K.Hh("(()=>{const R=S.stations[%s];devLedger(()=>{R.stock={};inv.add(R.stock,'cu',15)});%s;resPlayerTick();return 1})()"%(json.dumps(sid),LED0))
  b=await HJ("""(()=>{const R=S.stations[%s],x=(%s.pq||[])[0];return JSON.stringify({q:x&&x.arg,fund:x&&x.fund,orders:S.contracts.filter(c=>c.pq&&c.dest===R.sid).map(c=>c.item+':'+c.n).sort(),stock:R.stock})})()"""%(json.dumps(sid),H))
  print('partial',b)
  K.check('what the store can make is made and funded',b['q']=='store' and (b['fund'] or {}).get('wire')==5,b)
  K.check('orders go up only for what is left',b['orders']==['plate:20','wire:5'],b['orders'])
  led=await K.Hh(LED);K.check('ledger exact',led=='exact',led)
  await K.Hh("(()=>{const P=%s;for(const x of (P.pq||[]).slice())runAs('clipid1',()=>pqCancel(P,x.id));return 1})()"%H)
  # 3. laid-up crews: the overseer (on duty) makes Alloy Plate from Ferrite before ordering it
  c=await HJ("""(()=>{const P=%s,R=S.stations[%s];P.ovs=P.ovs||ovOf(P);P.ovs.mode='always';devLedger(()=>{R.stock={};inv.add(R.stock,'fe',90);P.credits+=20000;if(P.co&&P.co.w)S.econ.treasury[P.co.w]=(S.econ.treasury[P.co.w]||0)+40000});
    R.recr=4;runAs('clipid1',()=>crewHire(R,P,'skiff'));for(const c of R.crew)c.laid=true;return JSON.stringify({crew:R.crew.length})})()"""%(H,json.dumps(sid)))
  await K.Hh(LED0)
  await K.Hh("(()=>{for(let i=0;i<4;i++){S.T+=40;strategicTick()}return 1})()")
  d=await HJ("""(()=>{const P=%s,R=S.stations[%s];return JSON.stringify({on:P.ov&&P.ov.by,plate:R.stock.plate||0,fe:R.stock.fe||0,buy:(R.buy||{}).plate||0,log:(P.ov?P.ov.log:[]).map(x=>x.msg).filter(m=>/fabricated|laid up/.test(m))})})()"""%(H,json.dumps(sid)))
  print('plate',d)
  K.check('the overseer is on duty for the guest',d['on']=='always',d['on'])
  K.check('laid-up crews: Alloy Plate is made from Ferrite in the store, and logged',d['plate']>=1 and d['fe']<90 and any('Alloy Plate' in l for l in d['log']),d)
  K.check('and no buy order for plate goes up while the store has it',d['buy']==0 and not any('buy order' in l for l in d['log']),d)
  led=await K.Hh(LED);K.check('ledger exact',led=='exact',led)
pkit_run(body,gcls='interceptor',gfac='halcyon',gport='ew')
