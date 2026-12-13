# A guest through the real galaxy server (pkit.py): docks at its own rig, moves goods into the silo, packs the rig up (Matt, 13 Dec
# 2026: "dock at my rig triggers a 'rigs are run from the host' error"; src/persist/1448_rigdock.js).
#   python3 tools/tests/persist_rigdock.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.Hh(f"(()=>{{const P={H};P.cls='bulker';P.fit=null;fitOf(P);P.cargo.rigkit=1;P.cargo.plate=6;S.ledger0=ledger();return 1}})()");await K.wait(2500)
  await K.G("(()=>{S.player.cls='bulker';S.player.fit=null;fitOf(S.player);return 1})()")
  await K.undock();await K.wait(2500)
  sid=(await GJ("JSON.stringify({sec:S.player.sector})"))['sec']
  s=await HJ(f"(()=>{{try{{prInit()}}catch(e){{}}const s=prSites({json.dumps(sid)}).find(s=>!s.m&&!s.rig);s.rev=1;s.kn.player=1;return JSON.stringify({{i:s.i,x:s.x,z:s.z}})}})()")
  async def hold(x,z,agl):
    await K.G(f"""(()=>{{clearInterval(window.__hold);const p=W.player,sid=W.sid;window.__hold=setInterval(()=>{{p.x={x};p.y=PF.Y+pfH(sid,{x},{z})+{agl};p.z={z};p.vx=p.vy=p.vz=0}},30);return 1}})()""")
  await hold(s['x']+150,s['z'],100);await K.wait(3000)
  await K.G("(()=>{prKey();return 1})()");await K.wait(3500)
  r=await HJ("JSON.stringify({n:(S.rigs||[]).filter(R=>R.pid==='clipid1').length,id:((S.rigs||[]).find(R=>R.pid==='clipid1')||{}).id})")
  K.check('the guest\'s rig is down',r['n']==1,r)
  # empty the silo on the server so Pack up is allowed later, then dock: near the rig, slow, dock key
  await K.Hh(f"(()=>{{const R=prRig({r['id']});inv.addAll({H}.cargo,R.silo);R.silo={{}};return 1}})()");await K.wait(2500)
  await K.G(f"(()=>{{clearInterval(window.__hold);const R=prRig({r['id']}),q=prRigPos(R),p=W.player;p.x=q.x+120;p.y=q.y+60;p.z=q.z;p.vx=p.vy=p.vz=0;return 1}})()");await K.wait(1500)
  await K.G("(()=>{flashMsg=null;tryDock();return 1})()");await K.wait(3500)
  g=await GJ("JSON.stringify({d:S.player.docked,rig:S.player.rigId,m:flashMsg&&flashMsg.m,dock:!$('dock').hidden})");print('guest after dock:',g)
  h=await HJ(f"JSON.stringify({{d:{H}.docked,rig:{H}.rigId,rp:!!MP.rp.clipid1}})");print('server:',h)
  K.check('the guest docks at its rig (no "run from the host")',g['d']=='rig' and g['dock'] and not (g['m'] or '').startswith('Rigs are run'),g)
  K.check('the server holds the guest docked at the rig',h['d']=='rig' and h['rig']==r['id'] and not h['rp'],h)
  # into the silo: 2 Alloy Plate, through the dock action
  await K.G("(()=>{dockClick('mv','plate:in:1');return 1})()");await K.wait(1200)
  await K.G("(()=>{dockClick('mv','plate:in:1');return 1})()");await K.wait(3000)
  h=await HJ(f"JSON.stringify({{silo:prRig({r['id']}).silo.plate||0}})");K.check('the guest moves Alloy Plate into the silo',h['silo']==2,h)
  await K.Hh(f"(()=>{{const R=prRig({r['id']});inv.addAll({H}.cargo,R.silo);R.silo={{}};return 1}})()");await K.wait(2500)
  # pack up: the rig goes, the kit is in the hold, the guest lifts off
  await K.G("(()=>{dockClick('prig','pack');return 1})()");await K.wait(6000)
  h=await HJ(f"JSON.stringify({{n:(S.rigs||[]).filter(R=>R.pid==='clipid1').length,kit:{H}.cargo.rigkit||0,d:{H}.docked,rp:!!MP.rp.clipid1}})")
  g=await GJ("JSON.stringify({d:S.player.docked})");print('after pack:',h,g)
  K.check('Pack up: the rig is gone and its kit is in the guest\'s hold',h['n']==0 and h['kit']==1,h)
  K.check('Pack up: the guest lifts off and flies again on the server',g['d'] is None and h['d'] is None and h['rp'],{**h,**g})
  await K.Hh(f"(()=>{{{H}.cargo.rigkit=0;S.ledger0=ledger();return 1}})()")
pkit_run(body,gport='hp',gfac='halcyon')
