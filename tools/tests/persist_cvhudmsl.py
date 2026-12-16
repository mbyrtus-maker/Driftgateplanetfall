# The flight HUD's launcher row for a corvette pilot on the galaxy server (Matt, 16 Dec 2026: "Swarm pods 0/4" in flight).
#   DG_PERSIST=1 python3 tools/tests/persist_cvhudmsl.py $PWD/test/index.html
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  async def GJ(js):return json.loads(await G(js))
  await Hh("runAs('clipid1',()=>devCvMe('freehold',['payload','smuggling','mining']))");await K.wait(2500)
  await Hh("(()=>{S.pilots.clipid1.credits=50000;return 1})()")
  srv=lambda: HJ("(()=>{const P=S.pilots.clipid1;return JSON.stringify(runAs('clipid1',()=>({rack:P.rack,cap:pRack(S.player),sw:P.swarm,swc:swarmCap(S.player),swT:P.swT,tp:P.cvTp,msel:P.msel,dk:P.docked})))})()")
  gst=lambda: GJ("(()=>{const P=S.player;return JSON.stringify({rack:P.rack,cap:pRack(P),sw:P.swarm,swc:swarmCap(P),msel:P.msel,L:($('hMslL')||{}).textContent,M:($('hMsl')||{}).textContent,cd:(typeof cdsHtml==='function'?cdsHtml().replace(/<[^>]+>/g,' ').replace(/\\s+/g,' '):'')})})()")
  await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(4000)
  print('flight start srv',await srv());print('guest',await gst())
  await G("(()=>{S.player.msel='swarm';return 1})()");await K.wait(1500)
  await Hh("(()=>{const P=S.pilots.clipid1;P.rack=0;P.swarm=0;P.swT=0;P.cvTp=0;return 1})()");await K.wait(3000)
  print('spent srv',await srv());print('guest',await gst())
  await K.wait(40000)
  print('40s later srv',await srv());print('guest',await gst())
  await Hh("(()=>{const R=S.stations[S.pilots.clipid1.sector];devLedger(()=>inv.add(mkStock(R),'drone',6));return 1})()")
  print('dock',await K.dock(4000));await K.wait(4000)
  print('docked srv',await srv());print('guest',await gst())
  await G("(()=>{dockTab='home';undock();return 1})()");await K.wait(5000)
  print('relaunched srv',await srv());g=await gst();print('guest',g)
  check('the flight row is labelled Drones, not the launcher pick',g['L']=='Drones',g)
  check('the flight row counts the drone bay',g['M'].endswith('4/4 in the bay'),g)
  check('the cooldown row still marks the pick and shows the launchers',('▸ Swarm 2/2' in g['cd']) and ('Missiles 32/32' in g['cd']),g)
run(body)
