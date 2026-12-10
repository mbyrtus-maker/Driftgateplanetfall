# A guest's corvette with an Intel Suite flies to an unknown signal on autopilot, holds within scan range and scans it
# (Matt, 9 Dec 2026: "An unknown signal pushes me away from it in my corvette").
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run,HP
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  print('fit',await Hh("runAs('clipid1',()=>devCvMe('ostrova',['weapons','intel','payload']))"))
  await K.wait(1500)
  await G("(()=>{undock();return 1})()");await K.wait(3000)
  v=await Hh("anomSects().sort((a,b)=>HOP.mw[a]-HOP.mw[b])[0]")
  ok=await K.goto(v);check('guest reached the void',ok,v)
  await Hh(f"(()=>{{S.anoms=S.anoms||{{}};S.anoms[{json.dumps(v)}]=[];anomSpawn({json.dumps(v)});return 1}})()")
  for i in range(30):
    await K.wait(1000)
    if await G("anomsIn(W.sid).length>0"):break
  print('guest sees',await G("anomsIn(W.sid).length+' scout='+scoutSees(S.player)"))
  # move 1.5 km out (until the host agrees where the guest is), then let the autopilot fly in
  for i in range(10):
    await G("(()=>{const A=anomsIn(W.sid)[0],p=W.player;p.x=A.x+1500;p.y=A.y;p.z=A.z;p.vx=p.vy=p.vz=0;return 1})()");await K.wait(1200)
    if await Hh(f"(()=>{{const A=anomsIn({json.dumps(v)})[0],e=MP.rp.clipid1;return !!(A&&e&&Math.abs(d3(A,e)-1500)<60)}})()"):break
  await G("(()=>{const A=anomsIn(W.sid)[0];W.tgt={kind:'anom',ref:A};toggleAutopilot();return apOn})()")
  tr=[];done=False
  for i in range(100):
    await K.wait(600)
    g=await G("(()=>{const A=anomsIn(W.sid)[0],p=W.player;return A?Math.round(d3(A,p))+(apOn?'a':''):'gone'})()")
    h=await Hh(f"(()=>{{const A=anomsIn({json.dumps(v)})[0],e=MP.rp.clipid1;return A&&e?Math.round(d3(A,e))+(e.anS?'s'+e.anS.t.toFixed(1):''):'gone'}})()")
    tr.append(g+'/'+h)
    if h=='gone':done=True;break
  print('guest/host distance',tr)
  check('scanned',done,'')
run(body,gfac='ostrova',gport='mw')
