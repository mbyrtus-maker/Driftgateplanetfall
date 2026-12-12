# A guest flips a beacon as a contractor doing intel work (Matt, 12 Dec 2026: "I have a
# beacon rig, a scout ship, and selected intel for Ostrova and was unable to flip a beacon"). The guest flies an Advanced Scout
# with its beacon rig, has Ostrova under "Intel work for", holds by the system's open beacon and the server flips it.
# The server's hold reaches the guest's screen (src/persist/1100_bcnhold.js), and the chip says why a beacon won't flip.
#   python3 tools/tests/persist_beaconflip.py $PWD/test/index.html     (faked link; DG_PERSIST=1 for the real galaxy server)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.undock();await K.wait(2000)
  # the rig and Ostrova's intel work, as Matt had them (standing Neutral); an open beacon in the guest's system
  r=await HJ("""(()=>{const P=S.pilots.clipid1;const sid=P.sector;const B=S.beacons[sid];B.owner=null;B.by=null;B.sec=null;
    if(P.cls!=='scout2'){P.cls='scout2';P.fit={cls:'scout2',w:[],u:[],g:[],ug:[]};try{refreshPlayerStats&&runAs('clipid1',()=>refreshPlayerStats())}catch(e){}}const F=fitOf(P);let i=F.u.indexOf('bdev');if(i<0){i=F.u.findIndex(x=>!x);if(i<0){i=F.u.length}F.u[i]='bdev';F.ug[i]=1}
    P.intelFor='ostrova';S.ledger0=ledger();return JSON.stringify({sid,cls:P.cls,docked:P.docked,B:[B.x,B.y,B.z],intel:intelFor(P),bdev:smxN(P,'bdev'),u:F.u})})()""")
  print('host start',r,flush=True)
  K.check('guest set up: scout, rig, intel for Ostrova',r['cls']=='scout2' and r['bdev']>0 and r['intel']=='ostrova' and not r['docked'],r)
  await K.wait(2500)
  g=await GJ("(()=>JSON.stringify({cls:S.player.cls,intel:S.player.intelFor,bdev:smxN(S.player,'bdev'),sector:S.player.sector}))()")
  print('guest sees',g,flush=True)
  sid=r['sid'];B=r['B'];SJ=json.dumps(sid)
  async def park():await K.G(f"(()=>{{const p=W.player;p.x={B[0]}+40;p.y={B[1]};p.z={B[2]};p.vx=p.vy=p.vz=0;return 1}})()")
  # with no power picked, the chip says what to do and nothing moves
  await K.Hh("(()=>{S.pilots.clipid1.intelFor=null;return 1})()");await K.wait(1500)
  for i in range(4):await park();await K.wait(1000)
  g=await GJ("(()=>JSON.stringify({chip:beaconChip(),F:W.bcnF}))()")
  K.check('no intel power: the chip says to pick one under "Intel work for"','Intel work for' in str(g['chip']),g)
  h=await HJ(f"(()=>JSON.stringify({{owner:S.beacons[{SJ}].owner,t:(WORLDS[{SJ}].bcnF||{{}}).t||0}}))()")
  K.check('no intel power: the server makes no progress',not h['owner'] and not h['t'],h)
  # Ostrova picked: the guest's screen follows the server's hold, and the server flips it
  await K.Hh("(()=>{S.pilots.clipid1.intelFor='ostrova';return 1})()");await K.wait(1500)
  seen=0;chips=[]
  for i in range(90):
    await park();await K.wait(1000)
    g=await GJ("(()=>JSON.stringify({chip:beaconChip(),t:(W.bcnF||{}).t||0}))()")
    h=await HJ(f"(()=>JSON.stringify({{owner:S.beacons[{SJ}].owner,by:S.beacons[{SJ}].by,t:(WORLDS[{SJ}].bcnF||{{}}).t||0}}))()")
    if i%5==0:print('t',i,'guest',g,'host',h,flush=True)
    if g['t']>0 and h['t']>0:seen=max(seen,g['t']);chips.append(g['chip'][0] if g['chip'] else '')
    if h['owner']:break
  K.check('the guest\'s screen shows the hold climbing while the server holds it',seen>=2,{'seen':seen,'chips':chips[-3:]})
  K.check('the chip names the side: "Flipping beacon for Ostrova"',any('for Ostrova' in c for c in chips),chips[-2:])
  K.check('the server flips the beacon for Ostrova, credited to the guest',h['owner']=='ostrova' and h['by']=='clipid1',h)
  await K.wait(1500);await park()
  g=await GJ("(()=>JSON.stringify({chip:beaconChip(),owner:S.beacons[S.player.sector].owner}))()")
  K.check('after the flip the guest sees it held by Ostrova, nothing to flip',g['owner']=='ostrova' and 'held by Ostrova' in str(g['chip']),g)
run(body,gcls='interceptor',gfac='varkesh',gport='ew')
