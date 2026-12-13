# A guest through the real galaxy server (pkit.py): a Heavy Hauler deploys a Rig Kit beside a core-sampled deposit (Matt, 13 Dec
# 2026: "Trying to deploy a rig kit within 340m of a sample but it just tells me I can't").
#   python3 tools/tests/persist_rigdeploy.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.Hh(f"(()=>{{const P={H};P.cls='bulker';P.fit=null;fitOf(P);P.cargo.rigkit=1;P.cargo.plate=4;S.ledger0=ledger();return 1}})()");await K.wait(2500)
  await K.G("(()=>{S.player.cls='bulker';S.player.fit=null;fitOf(S.player);return 1})()")
  await K.undock();await K.wait(2500)
  g=await GJ("JSON.stringify({sec:S.player.sector,cls:S.player.cls,kit:S.player.cargo.rigkit,pf:pfSolid(S.player.sector)})");print('guest:',g)
  K.check('the guest flies a Heavy Hauler with a Rig Kit at a solid world',g['pf'] and g['cls']=='bulker' and g['kit']==1,g)
  sid=g['sec']
  # surveyed by a Scout, never core-sampled (Matt: "A scout just needs to discover it, not core sample it")
  s=await HJ(f"(()=>{{try{{prInit()}}catch(e){{}}const s=prSites({json.dumps(sid)}).find(s=>!s.m&&!s.rig);if(!s)return JSON.stringify({{none:1}});s.rev=1;s.smp=0;s.kn.player=1;return JSON.stringify({{i:s.i,x:s.x,z:s.z}})}})()")
  K.check('a deposit, surveyed (not sampled) on the server',s.get('i') is not None,s)
  async def hold(x,z,agl):
    await K.G(f"""(()=>{{clearInterval(window.__hold);const p=W.player,sid=W.sid;window.__hold=setInterval(()=>{{p.x={x};p.y=PF.Y+pfH(sid,{x},{z})+{agl};p.z={z};p.vx=p.vy=p.vz=0}},30);return 1}})()""")
  # 1. far up (horizontally close, 900 m above the ground): refused, with the distance
  await hold(s['x']+150,s['z'],900);await K.wait(3500)
  gs=await GJ(f"(()=>{{const s=prSites({json.dumps(sid)})[{s['i']}];return JSON.stringify({{rev:!!(s&&s.rev)}})}})()")
  K.check('the guest\'s screen learns the deposit was found (HUD markers)',gs['rev'],gs)
  await K.G("(()=>{flashMsg=null;prKey();return 1})()");await K.wait(3000)
  f=await GJ("JSON.stringify({m:flashMsg&&flashMsg.m})");print('high up:',f)
  K.check('too far up: the refusal gives the distance and 340 m',f['m'] and 'come within 340 m' in f['m'],f)
  # 2. close, 120 m over the ground, not landed: deploys
  await hold(s['x']+200,s['z'],120);await K.wait(3500)
  await K.G("(()=>{flashMsg=null;prKey();return 1})()");await K.wait(3000)
  f=await GJ("JSON.stringify({m:flashMsg&&flashMsg.m,landed:!!W.player.landed})");print('close:',f)
  r=await HJ(f"(()=>{{const s=prSites({json.dumps(sid)})[{s['i']}];return JSON.stringify({{rig:!!s.rig,kit:{H}.cargo.rigkit||0,mine:(S.rigs||[]).filter(R=>R.pid==='clipid1').length}})}})()")
  K.check('the server deploys the guest\'s rig from the air, on a surveyed deposit',r['rig'] and r['mine']==1 and r['kit']==0 and not f['landed'],{**r,**f})
  # 3. a second kit at the same deposit: it has a rig now
  await K.Hh(f"(()=>{{{H}.cargo.rigkit=1;return 1}})()");await K.wait(2500)
  await K.G("(()=>{flashMsg=null;prKey();return 1})()");await K.wait(3000)
  f=await GJ("JSON.stringify({m:flashMsg&&flashMsg.m})");print('taken:',f)
  K.check('a deposit with a rig: the refusal says so',f['m'] and 'already has a rig' in f['m'],f)
  await K.Hh(f"(()=>{{{H}.cargo.rigkit=0;return 1}})()")
  await K.G("(()=>{clearInterval(window.__hold);return 1})()")
pkit_run(body,gport='hp',gfac='halcyon')
