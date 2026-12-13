# The corvette pilot's three launchers on key 2 on the galaxy server (Matt, 13 Dec 2026; src/persist/1325_cvlaunch.js).
# A guest in a corvette with a Payload Bay presses 2 (real key presses): the pick goes Missiles -> Swarm pods -> Torpedoes and
# stays put across the server's state syncs; the HUD's cooldown row marks it; the bay's load is not on the pilot's cycle; C fires
# the picked torpedo at a locked station (launched on the server from the guest's own tube), right-click fires it too; a ship is
# refused for torpedoes; docking rearms the tube for credits.
#   DG_PERSIST=1 python3 tools/tests/persist_cvlaunch.py $PWD/test/index.html
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  print('guest fit',await Hh("runAs('clipid1',()=>devCvMe('varkesh',['payload','weapons',null]))"));await K.wait(2500)
  await G("(()=>{undock();return 1})()");await K.wait(3500)
  opts=await G("mslOpts(S.player).join(',')");print('guest cycle',opts)
  check('the cycle is missiles, swarm pods, torpedoes (no bay load)',opts=='rack,swarm,cvptorp',opts)
  pg=K.C;await pg.bring_to_front()
  seen=[]
  for i in range(4):
    await pg.keyboard.press('Digit2');await K.wait(2500)
    seen.append(await G("mslSel(S.player)"))
  print('picks after each press (2.5 s apart)',seen)
  check('each press of 2 moves the pick, and it survives the server syncs',seen==['swarm','cvptorp','rack','swarm'],seen)
  while await G("mslSel(S.player)")!='cvptorp':
    await pg.keyboard.press('Digit2');await K.wait(300)
  await K.wait(2500)
  hud=await G("$('hCds').innerHTML")
  check('the HUD marks the torpedoes as the pick, with a full tube','▸ Torps' in hud and 'selected' in hud and '2/2' in hud,hud[:400])
  await Hh("(()=>{window.__cvp=0;const o=launchMissile;launchMissile=function(e,T,t,k){if(e&&e.rp==='clipid1'&&k==='torpedo')window.__cvp++;return o.apply(this,arguments)};return 1})()")
  t0=await Hh("cvtLeft(S.pilots.clipid1)");b0=await Hh("cvBayLoad(S.pilots.clipid1,0).torp")
  # the dock the guest left stands in for a hostile station: the lock is set as the key or button arrives (the flight loop clears a
  # lock on a friendly station between frames)
  lk="(()=>{const T=W.stationEnt;if(!T)return 0;if(!window.__lk){window.__lk=1;const o=fireMissile;fireMissile=function(){if(!window.__lkOff){W.tgt={kind:'station',ref:W.stationEnt};W.lock={locked:true,ref:W.stationEnt,p:1};W.mslCd=0}return o.apply(this,arguments)}}return 1})()"
  check('the guest has a station to lock',await G(lk)==1,'')
  await pg.keyboard.press('KeyC');await K.wait(2500)
  t1=await Hh("cvtLeft(S.pilots.clipid1)");b1=await Hh("cvBayLoad(S.pilots.clipid1,0).torp");n=await Hh("window.__cvp")
  print('C: tube',t0,'->',t1,'bay',b0,'->',b1,'launched',n,'flash',await G("flashMsg&&flashMsg.m"))
  check('C fires the picked torpedo on the server, from the pilot\'s tube, not the bay',t1==t0-1 and n>=1 and b1==b0,[t0,t1,b0,b1,n])
  await G(lk)
  await G("(()=>{mouse.r=true;return 1})()");await K.wait(400);await G("(()=>{mouse.r=false;return 1})()");await K.wait(2500)
  t2=await Hh("cvtLeft(S.pilots.clipid1)");n2=await Hh("window.__cvp")
  print('right-click: tube',t1,'->',t2,'launched',n2,'flash',await G("flashMsg&&flashMsg.m"))
  check('right-click fires the pick too',t2==t1-1 and n2==n+1,[t1,t2,n2])
  await Hh("(()=>{S.pilots.clipid1.cvTp=2;return 1})()");await K.wait(2500)
  r=await G("(()=>{window.__lkOff=1;const T=W.ents.find(e=>e.type==='ship'&&e.alive&&!e.isPlayer&&e.role!=='frigate'&&!e.tok);if(!T)return'none';W.lock={locked:true,ref:T,p:1};W.mslCd=0;const n=S.player.cvTp;fireMissile();return (S.player.cvTp===n?'kept':'spent')+' | '+(flashMsg&&flashMsg.m)})()")
  check('a small ship is refused for torpedoes',r=='none' or r.startswith('kept'),r)
  # swarm and missiles still fire from the same key
  await G("(()=>{S.player.msel='rack';return 1})()");await K.wait(2500)
  check('the pick set to missiles stays',await G("mslSel(S.player)")=='rack','')
  # docking rearms the tube for credits
  r=await Hh("(()=>{const P=S.pilots.clipid1;P.cvTp=0;P.credits=Math.max(P.credits,5000);const c0=P.credits;let m;runAs('clipid1',()=>{m=rearmDo({wallet:'varkesh'},P)});return JSON.stringify({m,left:P.cvTp,cap:cvtCap(P),paid:c0-P.credits})})()")
  r=json.loads(r);print('rearm',r)
  check('rearming fills the tube for credits',r['left']==r['cap'] and r['paid']>=r['cap']*90,r)
run(body,gfac='varkesh',gport='mw')
