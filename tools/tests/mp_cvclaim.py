# A guest's corvette claims an outpost with its Intel Suite (Matt, 9 Dec 2026: "hold 8 s to claim for Ostrova, nothing happens").
# The guest flies an Ostrova corvette with an Intel Suite to Kestrel Forge (unclaimed), holds the ring and sees the claim's
# progress; the host claims it for Ostrova, the suite starts its cooldown and the forge counts toward Ostrova's forges.
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run,HP
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  print('fit',await Hh("runAs('clipid1',()=>devCvMe('ostrova',['weapons','intel','payload']))"))
  await K.wait(1500)
  print('guest hull',await G("S.player.cls+' '+JSON.stringify(S.player.cvm)"))
  print('guest before undock',await G("S.player.docked+' walk='+!!(window.WK&&WK.on)"))
  await G("(()=>{undock();return S.player.docked})()");await K.wait(3000)
  print('guest after undock',await G("String(S.player.docked)"))
  print('after undock host sees',await Hh("S.pilots.clipid1.docked+' '+S.pilots.clipid1.sector+' '+!!MP.rp.clipid1"))
  ok=await K.goto('ke');check('guest reached Kestrel Drift',ok)
  await Hh("(()=>{const o=S.outposts.kestrel;o.owner=null;o.breached=0;o.cap={};const w=WORLDS.ke;if(w)for(const e of w.ents)if(e.type==='ship'&&!e.rp&&!e.isPlayer&&e.npc)e.alive=e.alive;return 1})()")
  f0=await Hh("forgesOwned('ostrova')")
  prog=[];prm=[]
  for i in range(60):
    await G("(()=>{const p=W.player,E=W.outpostEnt;if(!E)return 0;p.x=E.x+120;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;return 1})()")
    await K.wait(500)
    st=await Hh("(()=>{const o=S.outposts.kestrel;return JSON.stringify([o.owner,o.cap&&o.cap.side,o.cap&&Math.round((o.cap.p||0)*100)])})()")
    prog.append(st)
    pr=await G("(()=>{const E=W.outpostEnt;return E?opClaimPrompt(S.player,E.o):''})()");prm.append(pr)
    if '"ostrova",' in st[:12]:break
  print('host claim progress',prog[::4])
  print('guest prompts',prm[::6])
  own=await Hh("S.outposts.kestrel.owner")
  check('Kestrel Forge claimed for Ostrova',own=='ostrova',own)
  check('guest saw the claim progress',any('%' in x and 'claiming' in x for x in prm),'')
  check('the suite is recharging on the host',await Hh("(%s.cvCl||0)>S.T"%HP),'')
  f1=await Hh("forgesOwned('ostrova')")
  check('Ostrova owns one more forge (ship tiers)',f1==f0+1,'%s -> %s'%(f0,f1))
  await K.wait(1500)
  print('guest sees owner',await G("S.outposts.kestrel.owner"),'feed',await G("FEED.slice(-4).map(f=>f.msg).join(' | ')"))
run(body,gfac='ostrova',gport='mw')
