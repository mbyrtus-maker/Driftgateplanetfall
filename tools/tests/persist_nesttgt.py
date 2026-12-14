# Brood nests can be targeted and locked (Matt, 14 Dec 2026: "Brood nests, need to be able to target and lock them";
# src/persist/1559_nesttgt.js). A guest through the real galaxy server, low over a planet with creep: T cycles to a nest, the hostile
# keys take it, the HUD names it with its health, the missile lock takes it, and a missile fired by the guest burns it on the server
# (creep falls back, the guest's standing rises).
#   python3 tools/tests/persist_nesttgt.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.undock();await K.wait(2000)
  here=await K.G("S.player.sector")
  sid=await K.G("(()=>{const ok=s=>PLANETS[s]&&!pfGas(s);if(ok(S.player.sector))return S.player.sector;return Object.keys(PLANETS).filter(ok).sort((a,b)=>HOP[S.player.sector][a]-HOP[S.player.sector][b])[0]})()")
  print('planet',sid,'from',here,flush=True)
  K.check('the guest reaches a system with a planet',await K.goto(sid),sid)
  # creep with nests on that planet, on the server
  r=await HJ(f"""(()=>{{const sid={json.dumps(sid)},w=pwOf(sid);w.creep=.3;w.cs=crpSeed(sid);w.nk={{}};w.nh={{}};const L=crpNests(sid,w);
    return JSON.stringify({{n:L.length,i:L[0].i,x:L[0].x,z:L[0].z,creep:w.creep,st:standOf('neutral',S.pilots.clipid1)}})}})()""")
  K.check('the server has nests on the planet',r['n']>0,r)
  ni=r['i'];c0=r['creep'];st0=r['st']
  await K.wait(4000)
  # the guest drops low over the planet, 700 m from the first nest, facing it
  await K.G(f"""(()=>{{window._ntPut=function(){{const sid={json.dumps(sid)},w=S.pw&&S.pw[sid];if(!w||!(w.creep>0))return JSON.stringify({{nocreep:1}});const n=crpNests(sid,w).find(x=>x.i=={ni});if(!n)return JSON.stringify({{nonest:1}});
    const p=W.player,g=coGround(sid,n.x,n.z),y=PF.Y+g+260;p.x=n.x-700;p.y=y;p.z=n.z;p.vx=p.vy=p.vz=0;
    const ty=PF.Y+g+20;qLook(700,ty-y,0,0,1,0,p.q);return JSON.stringify({{ok:1,pfIn:pfIn(p)}})}};return 1}})()""")
  put="window._ntPut()"
  g=await GJ(put)
  K.check('the guest sees the creep and is low over the planet',g.get('ok') and g.get('pfIn'),g)
  await K.wait(1500);await GJ(put)
  # T cycles to the nest; the hostile list and nearest hostile take it
  g=await GJ(f"""(()=>{{const nk=targetables().filter(t=>t.kind==='nest');W.tgt=null;let hit=null;for(let k=0;k<40&&!hit;k++){{cycleTarget(1);if(W.tgt&&W.tgt.kind==='nest')hit=W.tgt}}
    const hl=hostileTargets().filter(t=>t.kind==='nest').length;W.tgt=null;targetNearest('hostile');const near=W.tgt&&W.tgt.kind;
    W.tgt=null;cycleHostile();const cyc=W.tgt&&W.tgt.kind;
    W.tgt=nk.find(t=>t.ref.i=={ni})||hit;return JSON.stringify({{n:nk.length,t:!!hit,hl,near,cyc,lock:!!lockable(W.tgt),id:W.tgt&&W.tgt.ref.id}})}})()""")
  K.check('T cycles to a Brood nest',g['n']>0 and g['t'],g)
  K.check('the hostile keys take nests (cycle and nearest)',g['hl']>0 and g['near']=='nest' and g['cyc']=='nest',g)
  K.check('a nest is lockable',g['lock'],g)
  # HUD panel with health, after the server marks damage
  await HJ(f"(()=>{{const w=S.pw[{json.dumps(sid)}];w.nh[{ni}]=CRP.nestHp/2;return JSON.stringify(1)}})()")
  await K.wait(4000);await GJ(put)
  h=await GJ("(()=>{hudUpdate();const t=document.getElementById('hTgt').textContent;return JSON.stringify({t,hp:W.tgt&&W.tgt.kind==='nest'?ntHp(W.tgt.ref):null})})()")
  K.check('the HUD names the nest and shows its health from the server',('Brood nest' in h['t']) and ('Health50%' in h['t'].replace(' ','')),h)
  # the lock builds while the nest is held in the ring
  await HJ(f"(()=>{{S.pilots.clipid1.rack=Math.max(S.pilots.clipid1.rack||0,4);return JSON.stringify(1)}})()")
  g=await GJ("(()=>{S.player.rack=Math.max(S.player.rack||0,4);_ntPut();const T=W.tgt;for(let k=0;k<400&&!W.lock.locked;k++)updateLock(.05);return JSON.stringify({locked:W.lock.locked,ref:W.lock.ref===T.ref,kind:T.kind})})()")
  K.check('the missile lock takes the nest',g['locked'] and g['ref'],g)
  # fire: the server launches at the nest and the burst burns it
  await HJ(f"(()=>{{const w=S.pw[{json.dumps(sid)}];w.nh[{ni}]=5;return JSON.stringify(1)}})()")
  f=await GJ("(()=>{W.mslCd=0;fireMissile();return JSON.stringify({rack:S.player.rack})})()")
  burned=None
  for k in range(16):
    await K.wait(1000)
    b=await HJ(f"(()=>{{const w=S.pw[{json.dumps(sid)}];return JSON.stringify({{nk:(w.nk[{ni}]||0)>S.T,creep:w.creep,st:standOf('neutral',S.pilots.clipid1),m:WORLDS[{json.dumps(sid)}]?WORLDS[{json.dumps(sid)}].missiles.length:-1}})}})()")
    if b['nk']:burned=b;break
    await GJ(put)
  K.check('the guest\'s missile burns the nest on the server',burned is not None,b)
  if burned:
    K.check('the creep falls back and the guest\'s standing rises',abs(c0-burned['creep']-.05)<1e-6 and burned['st']>st0,{**burned,'c0':c0,'st0':st0})
  await K.wait(3000)
  g=await GJ("(()=>JSON.stringify({tgt:W.tgt?W.tgt.kind:null,valid:!!(W.tgt&&validTgt(W.tgt))}))()")
  K.check('the burned nest drops out of the target',not g['valid'],g)
  await K.ledger('after the nest')
pkit_run(body)
