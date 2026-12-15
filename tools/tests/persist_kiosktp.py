# Kiosks are teleporters (1709_kiosktp.js, 1712_kioskpad.js; Matt, 15 Dec 2026), through the real galaxy server: a guest docks
# at a power's station and walks its deck as a visitor; a kiosk lists the areas they can walk to (no back room, no private
# office, quarters or command centre, no stairs or passages); each teleport lands in its room on clear floor, away from people
# and stations. DG_OUT=<folder> keeps a screenshot of the kiosk's panel.
#   python3 tools/tests/persist_kiosktp.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
from ktp_common import OPEN,CHECK,judge
OUT=os.environ.get('DG_OUT')
async def body(K):
  sid=await K.Hh("(()=>{const P=S.pilots.clipid1;const L=Object.values(S.stations).filter(R=>R&&R.hull>0&&['halcyon','ostrova','varkesh'].includes(R.owner)&&R.kind!=='depot'&&!R.pst);L.sort((a,b)=>HOP[P.sector][a.sid]-HOP[P.sector][b.sid]);return L[0].sid})()")
  await K.undock(2500)
  ok=await K.goto(sid);K.check('the guest flies to a power\'s station ('+sid+')',ok)
  d=await K.dock(3500);K.check('and docks there (on the server)',d=='station',d)
  await K.G("(()=>{htLock=function(){};if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await K.wait(3000)
  o=json.loads(await K.G(OPEN))
  if OUT:
    await K.wait(800);await K.C.screenshot(path=os.path.join(OUT,'kiosk_panel_station.png'))
  c=json.loads(await K.G(CHECK))
  judge(K,'a power\'s station, as a visitor',o,c,True)
  if OUT:
    await K.wait(1500);await K.C.screenshot(path=os.path.join(OUT,'kiosk_arrival_station.png'))
  await K.ledger('after the teleports')
pkit_run(body)
