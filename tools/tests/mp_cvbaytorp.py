# A corvette's Payload Bay torpedoes on the missile-weapon cycle key (Matt, 11 Dec 2026; persistent test copy): the cycle offers
# "Bay torpedoes" with a Payload Bay fitted, the launch key fires one at a locked station (the test locks the dock it left) from the bay's load, ships are refused,
# and a guest's launch runs on the host from the guest's pilot record on the host. Run on test/index.html.
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
#MK="""(()=>{const t=W.ents.find(e=>e.type==='ship'&&e.alive&&!e.isPlayer&&!e.rp&&e.role!=='frigate'&&e.cls!=='corvette');if(!t)return 'none';t.role='frigate';t.side='pirate';t.fac='pirate';t.x=W.player.x+900;t.y=W.player.y;t.z=W.player.z;return t.id})()"""
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  # the host's own corvette
  print('host fit',await Hh("devCvMe('halcyon',['weapons','payload','payload'])"))
  await Hh("(()=>{undock();return 1})()");await K.wait(2500)
  opts=await Hh("mslOpts(S.player).join(',')");print('host cycle',opts)
  check('the cycle offers bay torpedoes',('cvtorp' in opts),opts)
  for i in range(4):
    if await Hh("mslSel(S.player)")=='cvtorp':break
    await Hh("(mslCycle(),1)")
  check('cycled to bay torpedoes',await Hh("mslSel(S.player)")=='cvtorp','')
  n0=await Hh("btLeft(S.player)")
  r=await Hh("(()=>{const T=W.stationEnt;W.lock={locked:true,ref:T,p:1};W.mslCd=0;const m=W.missiles.length;fireMissile();return (W.missiles.length-m)+' '+(W.missiles.slice(-1)[0]||{}).kind+' | '+(flashMsg&&flashMsg.m)+' docked='+S.player.docked+' T='+!!T})()")
  n1=await Hh("btLeft(S.player)");print('host fire',r,n0,'->',n1)
  check('host fired a bay torpedo',r.startswith('1 torpedo') and n1==n0-1,r)
  r=await Hh("(()=>{const T=W.ents.find(e=>e.type==='ship'&&e.alive&&!e.isPlayer&&e.role!=='frigate'&&!e.tok);if(!T)return'none';W.lock={locked:true,ref:T,p:1};W.mslCd=0;const m=W.missiles.length;fireMissile();return String(W.missiles.length-m)})()")
  check('a small ship is refused',r=='0',r)
  # the guest's corvette
  print('guest fit',await Hh("runAs('clipid1',()=>devCvMe('varkesh',['payload','weapons',null]))"));await K.wait(1500)
  await G("(()=>{undock();return 1})()");await K.wait(3000)
  print('rp bay',await Hh("(()=>{const e=MP.rp.clipid1;return e.cls+' cvm='+JSON.stringify(e.cvm)+' cva='+JSON.stringify(e.cva)+' P.cvm='+JSON.stringify(S.pilots.clipid1.cvm)+' P.cva='+JSON.stringify(S.pilots.clipid1.cva)})()"))
  print('guest cycle',await G("mslOpts(S.player).join(',')"))
  for i in range(4):
    if await G("mslSel(S.player)")=='cvtorp':break
    await G("(mslCycle(),1)")
  await Hh("(()=>{window.__btN=0;const o=launchMissile;launchMissile=function(e,T,t,k){if(e&&e.rp&&k==='torpedo')window.__btN++;return o.apply(this,arguments)};return 1})()")
  h0=await Hh("cvBayLoad(S.pilots.clipid1,0).torp")
  for i in range(8):
    for j in range(4):
      if await G("mslSel(S.player)")=='cvtorp':break
      await G("(mslCycle(),1)")
    r=await G("(()=>{const T=W.stationEnt;if(!T)return'no target';const n=btLeft(S.player);W.lock={locked:true,ref:T,p:1};W.mslCd=0;fireMissile();return (btLeft(S.player)<n?'sent ':'not sent ')+btLeft(S.player)+' | '+(flashMsg&&flashMsg.m)})()")
    if r.startswith('sent'):break
    await K.wait(1000)
  await K.wait(1200)
  h1=await Hh("cvBayLoad(S.pilots.clipid1,0).torp");tp=await Hh("window.__btN")
  print('guest fire',r,'host bay',h0,'->',h1,'torpedoes launched',tp)
  check('guest bay torpedo launched on the host',h1==h0-1 and tp>=1,'%s %s'%(h1,tp))
run(body,gfac='varkesh',gport='mw')
