# Other pilots' ships move smoothly on the galaxy server (1817_pilotsmooth.js; Matt, 20 Dec 2026). Two guests undock at the same
# station; A flies a 300 m circle at 150 m/s, and B's drawn copy of A's ship is compared with where A really is at the same moment.
# Both guests step without drawing (as the server does) so the check measures the network path, not a starved renderer.
# Before: median 9.4 m off (0.06 s), max 11.6. After: median 2.8 m, max 5.2.
#   python3 tools/tests/persist_pilotsmooth.py     (build the test copy first: python3 tools/build.py --persist)
import json,os,sys,asyncio,statistics
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  for g in (K.G,G2):await g("(()=>{if(S.player.docked){dockTab='home';undock()}return 1})()")
  await K.wait(6000)
  for pg in (K.C,K.C2):await pg.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});window.requestAnimationFrame=()=>0}")
  # A flies a circle at 150 m/s, driven in its own page every frame (true position known by Date.now)
  await K.G("(()=>{const p=W.player;window._c={x:p.x,z:p.z,t0:Date.now()};const f=()=>{const t=(Date.now()-_c.t0)/1000,a=t*.5,R=300;p.x=_c.x+Math.cos(a)*R;p.z=_c.z+Math.sin(a)*R;p.vx=-Math.sin(a)*R*.5;p.vz=Math.cos(a)*R*.5;p.vy=0;p.y=0;setTimeout(f,10)};f();return 1})()")
  await K.wait(5000)
  import os
  await K.wait(2000)
  errs=[];jumps=[]
  last=None
  for i in range(60):
    r=json.loads(await G2("JSON.stringify((()=>{const e=LW.pup['p_clipid1'];return{x:e.x,z:e.z,tx:e.tx,tz:e.tz,age:LW.t-e.snapAt,t:Date.now()}})())"))
    a=json.loads(await K.G("JSON.stringify({c:_c})"))['c']
    t=(r['t']-a['t0'])/1000;ang=t*.5;tx=a['x']+__import__('math').cos(ang)*300;tz=a['z']+__import__('math').sin(ang)*300
    import math;dx=r['x']-tx;dz=r['z']-tz;errs.append((dx*dx+dz*dz)**.5);sx=r['tx']-tx;sz=r['tz']-tz;K.__dict__.setdefault('tl',[]).append(((sx*-math.sin(ang)+sz*math.cos(ang))/150,r['age']));jumps.append((dx*-math.sin(ang)+dz*math.cos(ang))/150)
    await K.wait(150)
  K.check('another pilot\'s ship is drawn within 6 m of where it really is (median, at 150 m/s)',statistics.median(errs)<6,'%.1f'%statistics.median(errs))
  print('ERR median %.1f m  p90 %.1f m  max %.1f'%(statistics.median(errs),sorted(errs)[int(len(errs)*.9)],max(errs)),flush=True)
  print('LAG s median %.3f'%statistics.median(jumps),flush=True)
  print('TX lag (s, negative=behind) and age',sorted(K.tl)[len(K.tl)//2],flush=True)


  print('rtt',await G2("MP.rtt||0"),flush=True)
pkit_run(body,gfac='halcyon',gport='mw',two={'fac':'halcyon','cls':'interceptor','port':'mw'})
