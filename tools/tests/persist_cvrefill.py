# A corvette with a Payload Bay and a Mining Bay (no Hangar) refills both at a dock, for a guest on the galaxy server
# (Matt, 16 Dec 2026: "in flight my payload bay is still showing empty and my mining bay is showing 0/4 drones").
#   DG_PERSIST=1 python3 tools/tests/persist_cvrefill.py $PWD/test/index.html
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  async def GJ(js):return json.loads(await G(js))
  await Hh("runAs('clipid1',()=>devCvMe('varkesh',['payload','smuggling','mining']))");await K.wait(2500)
  await Hh("(()=>{S.pilots.clipid1.credits=50000;return 1})()")
  srv=lambda: HJ("(()=>{const P=S.pilots.clipid1;return JSON.stringify({cva:P.cva[0],bay:(P.bay||{}).drone,cap:runAs('clipid1',()=>cvMineCap(S.player)),dk:P.docked})})()")
  gst=lambda: GJ("(()=>{const P=S.player;return JSON.stringify({cva:(P.cva||[])[0],bay:(P.bay||{}).drone,dk:P.docked,con:(()=>{try{return cvMineHtml(P,W.player).replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ').slice(0,120)}catch(e){return String(e)}})()})})()")
  print('fitted',await srv())
  await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(4000)
  # spend everything and lose the drones, as a fight would
  await Hh("(()=>{const P=S.pilots.clipid1,a=cvBayLoad(P,0);a.torp=0;a.swarm=0;a.msl=0;P.bay=P.bay||{};devLedger(()=>{P.bay.drone=0});return 1})()")
  await K.wait(2000);print('spent',await srv(),await gst())
  # the station must have drones to sell (an empty freeport says so and the bay stays short)
  await Hh("(()=>{const R=S.stations[S.pilots.clipid1.sector];devLedger(()=>inv.add(mkStock(R),'drone',6));return 1})()")
  print('dock',await K.dock(4000));await K.wait(3000)
  print('diag',await Hh("(()=>{const P=S.pilots.clipid1;return JSON.stringify(runAs('clipid1',()=>{const X=S.player;let c=null,e=null;try{c=dockCtx()}catch(x){e=String(x)}const R=S.stations[X.sector];return{need:drnNeed(X),cap:drnCap(X),ctl:drnCtl(X),cd:CLASSES.corvette.drones,err:e,kind:c&&c.kind,owner:R&&R.owner,rdr:R&&mkStock(R).drone,next:X.cdbNext,now:performance.now(),cr:X.credits,price:drnPrice(),load:loadOn()}}))})()"))
  print('docked srv',await srv(),'guest',await gst())
  await K.wait(6000)
  print('after rearm srv',await srv(),'guest',await gst())
  await G("(()=>{dockTab='home';undock();return 1})()");await K.wait(6000)
  s=await srv();g=await gst();print('flight srv',s,'guest',g)
  check('in flight the server bay is full',s['cva']=={'torp':4,'swarm':6,'msl':10},s)
  check('in flight the guest bay is full',g['cva']=={'torp':4,'swarm':6,'msl':10},g)
  check('the Mining Bay drones refilled',(s['bay'] or 0)>=s['cap']>0,s)
run(body)
