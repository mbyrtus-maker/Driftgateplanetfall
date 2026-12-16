# A teleporter kiosk where you step off your ship (1787_spawnkiosk.js; Matt, 16 Dec 2026), through the real galaxy server: a
# guest docks at a power's station, presses Walk around, and finds a kiosk a few steps from where they appear (same room, a
# walk away), whose teleporter takes them to another area. DG_OUT=<folder> keeps a screenshot.
#   python3 tools/tests/persist_spawnkiosk.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
from ktp_common import OPEN
from skk_common import NEAR
OUT=os.environ.get('DG_OUT')
async def body(K):
  sid=await K.Hh("(()=>{const P=S.pilots.clipid1;const L=Object.values(S.stations).filter(R=>R&&R.hull>0&&['halcyon','ostrova','varkesh'].includes(R.owner)&&R.kind!=='depot'&&!R.pst);L.sort((a,b)=>HOP[P.sector][a.sid]-HOP[P.sector][b.sid]);return L[0].sid})()")
  await K.undock(2500)
  ok=await K.goto(sid);K.check('the guest flies to a power\'s station ('+sid+')',ok)
  d=await K.dock(3500);K.check('and docks there (on the server)',d=='station',d)
  await K.G("(()=>{htLock=function(){};if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await K.wait(3000)
  n=json.loads(await K.G(NEAR))
  if OUT:
    await K.G("(()=>{const H=LR,k=H.st.filter(s=>s.kiosk).sort((a,b)=>hyp(a.x-H.x,a.z-H.z)-hyp(b.x-H.x,b.z-H.z))[0];if(k){H.yaw=Math.atan2(k.a[0]-H.x,k.a[1]-H.z);H.pitch=-.12}return 1})()")
    await K.wait(1200);await K.C.screenshot(path=os.path.join(OUT,'server_spawnkiosk.png'))
  K.check(f'a kiosk {n.get("d")} m from where Walk around puts the guest, in the same room ({n.get("room")}), a walk away',not n.get('err') and n['d']<=4.5 and n['room']==n['kroom'] and n['walk'] and n['free'],n)
  o=json.loads(await K.G(OPEN))
  K.check(f'its teleporter lists {len(o.get("L",[]))} areas',o.get('panel')=='fast' and o.get('html') and len(o.get('L',[]))>=3,o.get('names',o))
  r=json.loads(await K.G("(()=>{const H=LR,o=(H.ktpL||[])[0];if(!o)return JSON.stringify({err:'empty'});lrPanelAct('ktp','0');return JSON.stringify({want:o.id,room:H.room,panel:H.panel})})()"))
  K.check('and the teleporter takes them there',r.get('room')==r.get('want') and r.get('panel') is None,r)
  await K.ledger('after the teleport')
pkit_run(body)
