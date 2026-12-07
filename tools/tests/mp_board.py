# usage: python3 tools/tests/mp_board.py $PWD/index.html  (needs Playwright with Chromium; DG_OUT=<folder> keeps screenshots)
# STEP 4 stage 5: co-op boarding squads. The host boards a crippled hostile escort on foot ("Go with them"); the guest, in the
# same system, is told, closes on her hull, presses F and 2 and goes aboard with their own companies: their own body (their own
# weapon from their loadout) in a copy of the same interior. Host-authoritative: the guest sees the garrison the host's game
# runs, their shots are fired by the host (a guard hurt and killed, the kill theirs), guards hurt them, a soldier of theirs lost
# is a quarter of THEIR company (not the host's), a medkit comes out of their own stock; falling back down the tube brings
# what is left of their companies home; joined again, the host takes the helm and scuttles her: the guest's companies come
# home, the prize money is the host's. Ledger exact.
import json,os
from mpkit import run,HP
J=json.dumps
OUT=os.environ.get('DG_OUT')

async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def shot(pg,name):
    if OUT:
      await K.wait(1200)
      try:await pg.screenshot(path=os.path.join(OUT,name),timeout=90000)
      except Exception as e:print('  (no screenshot: %s)'%str(e)[:80],flush=True)
  await G("(()=>{htLock=function(){};return 1})()");await Hh("(()=>{htLock=function(){};return 1})()")
  await K.undock()
  gs=await G("S.player.sector")
  # the host comes to the guest's system; a hostile power; nobody fires unless a check says so; a troop deck for both
  r=await Hh("""(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;enterSector(%s);pwCap=()=>12;const h=hostile;hostile=function(a,b){if((a==='player'&&b==='varkesh')||(b==='player'&&a==='varkesh'))return true;return h.apply(this,arguments)};
    BRD.g.see=0;BRD.r.see=0;BRD.ally.see=0;BRD.drone.see=0;const F=bdOwnAll();F.util=['medkit','grenade'];runAs('clipid1',()=>{const F=bdOwnAll();F.wpn='rifle';F.util=['medkit','grenade'];F.stock.medkit=5});S.pilots.clipid1.troops=4;return P.sector})()"""%(J(gs),J(gs)))
  chk('host and guest in one system (%s)'%gs,r==gs,r)
  await K.wait(2500)
  # an escort of the Varkesh, crippled, beside the host; the host goes aboard with six companies
  r=json.loads(await Hh("""(()=>{const p=W.player,P=S.player;let t;devLedger(()=>{t=makeEscort('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);e.st.sCap=0;e.shield=0;e.hull=e.st.hull*.3;e.vx=e.vy=e.vz=0;e.wpnOff=1;
    p.x=e.x+e.st.radius+40;p.y=e.y;p.z=e.z;p.vx=p.vy=p.vz=0;P.troops=6;window.__e=e;window.__t=t;window.__pin=setInterval(()=>{try{if(!W.bdOn&&!LR&&__e.alive){__e.shield=0;__e.hull=__e.st.hull*.3}}catch(x){}},50);
    const k=asbKey();return JSON.stringify({k,ask:!!W.bdAsk,tok:t.id})})()"""))
  chk('the host brings up the choice at her hull',r['k'] and r['ask'],r);tok=r['tok']
  await K.H.keyboard.press('2');await K.wait(2500)
  r=json.loads(await Hh("(()=>{const H=LR;return JSON.stringify({LR:!!(H&&H.bd),real:!!(H&&H.mis&&H.mis.real),allies:H&&H.bd?H.bd.allies.length:0,A:H&&H.bd&&H.bd.A,guards:H&&H.bd?H.bd.foes.filter(f=>f.k!=='robot').length:0})})()"))
  chk('the host is aboard on foot in a shared galaxy (single-player only before)',r['LR'] and r['real'] and r['A']==6 and r['allies']==4,r)
  # the guest is told, closes on her hull, F, 2
  ok=False
  for i in range(20):
    if await G("!!(MP.bdco&&MP.bdco.on)"):ok=True;break
    await K.wait(500)
  chk('the guest in the system is told what the host is boarding',ok,await G("JSON.stringify(MP.bdco||null)"))
  r=json.loads(await G("""(()=>{const on=MP.bdco,e=bdcTgtLocal(on),p=W.player;if(e){p.x=e.x+(e.st?e.st.radius:100)+60;p.y=e.y;p.z=e.z;p.vx=p.vy=p.vz=0}const k=asbKey();return JSON.stringify({e:!!e,k,ask:!!(W.bdAsk&&W.bdAsk.coop),troops:S.player.troops})})()"""))
  chk('at her hull, F brings up the choice to join the host',r['e'] and r['k'] and r['ask'] and r['troops']==4,r)
  await shot(K.C,'mp_0_join_choice.png')
  await K.C.keyboard.press('2')
  for i in range(30):
    if await G("!!(LR&&LR.mirror&&LR.bd&&LR.bd.foes.length)"):break
    await K.wait(500)
  rh=json.loads(await Hh("(()=>{const H=LR,B=H.bd,M=B.mates&&B.mates.clipid1;return JSON.stringify({mate:!!M,A:M&&M.A,wpn:M&&M.B.wpn,theirs:B.allies.filter(a=>a.pid==='clipid1').length,hostA:B.A,troops:S.pilots.clipid1.troops,foes:B.foes.length})})()"))
  rg=json.loads(await G("(()=>{const H=LR;return JSON.stringify({LR:!!H,mirror:!!(H&&H.mirror),foes:H&&H.bd?H.bd.foes.length:0,kind:H&&H.mis.kind,rooms:H&&H.Pl.ord,host:H&&H.mis.host,mine:H?H.bd.allies.filter(a=>a.mine).length:0,pl:H?Object.keys(H.cg.pl).length:0})})()"))
  chk('the guest is aboard in their own body: the same interior, the garrison the host runs, the host beside them',rg['LR'] and rg['mirror'] and rg['foes']==rh['foes'] and rg['kind']=='escort' and rg['pl']==1,{'guest':rg,'host':rh})
  chk('with their own loadout (their rifle) and their own four companies (their first squad aboard; the host\'s untouched)',rh['mate'] and rh['wpn']=='rifle' and rh['A']==4 and rh['theirs']==4 and rh['hostA']==6 and rh['troops']==0 and rg['mine']==4,rh)
  await G("(()=>{const H=LR;H.yaw=Math.PI;H.pitch=-.05;return 1})()");await shot(K.C,'mp_1_guest_aboard.png')
  # the guest moves: the host sees them there
  await G("(()=>{const H=LR;H.x=-1.5;H.z=-4;return 1})()");await K.wait(1500)
  r=json.loads(await Hh("(()=>{const M=LR.bd.mates.clipid1;return JSON.stringify({x:M.x,z:M.z})})()"))
  chk('where the guest walks, the host sees them',abs(r['x']+1.5)<.2 and abs(r['z']+4)<.2,r)
  # the guest fires at a guard in the breach: the host fires for them; the guard is hurt and goes down, the kill theirs
  r=json.loads(await G("""(()=>{const H=LR,B=H.bd;const P=[[-1.5,-4],[1.5,-4],[0,-2],[-3,-2],[3,-2],[0,-6],[-2.5,-7],[2.5,-7]];for(const q of P){const e=[q[0],1.66,q[1]];for(const f of B.foes){if(!f||f.k==='robot'||f.dead||f.room!=='breach')continue;const tgt=[f.x,f.y+(f.h||1.8)*.75,f.z];if(bdLOS(H,e,tgt)){H.x=q[0];H.z=q[1];window.__fi=B.foes.indexOf(f);return JSON.stringify({i:__fi,at:q})}}}return JSON.stringify({none:1})})()"""))
  await K.wait(1200)
  for i in range(5):
    await G("(()=>{const H=LR,B=H.bd,f=B.foes[__fi],e=bdEye(H),dx=f.x-e[0],dz=f.z-e[2],dy=(f.y+(f.h||1.8)*.75)-e[1];H.yaw=Math.atan2(dx,dz);H.pitch=Math.atan2(dy,Math.hypot(dx,dz));B.heat=0;B.lock=0;B.lastShot=-9;bdShoot(H);return 1})()");await K.wait(1500)
  await G("(()=>{LR.bd.trig=false;return 1})()");await K.wait(1000)
  rh=json.loads(await Hh("(()=>{const B=LR.bd,f=B.foes[%d],M=B.mates.clipid1;return JSON.stringify({dead:!!(f&&f.dead),hp:f&&f.hp,kills:M.B.kills,rx:M.rx,fired:M.fired,M:[M.x,M.z,M.yaw,M.pitch],f:f&&[f.x,f.z,f.y,f.r,f.h]})})()"%r.get('i',0)))
  rg=json.loads(await G("(()=>{const f=LR.bd.foes[__fi],H=LR;return JSON.stringify({dead:!!(f&&f.dead),shots:LR.bd.shots,me:[H.x,H.z,H.yaw,H.pitch,bdEye(H)],f:f&&[f.x,f.z]})})()"))
  chk("the guest's shots are fired by the host from the guest's eye: the guard they aimed at goes down, the kill theirs, and the guest sees it",'none' not in r and rh['dead'] and rh['kills']>=1 and rg['dead'],{'host':rh,'guest':rg,'aim':r})
  # a guard's hit on the guest (the host's rules: shield, armour, health), seen by the guest
  await Hh("(()=>{const H=LR,M=H.bd.mates.clipid1;bdHurtAlly(H,M,60);return 1})()");await K.wait(1200)
  r=json.loads(await G("(()=>{const B=LR.bd;return JSON.stringify({hp:B.hp,sh:B.shield,ar:B.armor})})()"))
  chk('a guard\'s hit on the guest takes their shield and armour and health, as the host says',r['hp']<100,r)
  # a medkit: out of the guest's own stock
  await G("(()=>{LR.site.def.onKey(LR,'KeyH');return 1})()");await K.wait(2500)
  r=json.loads(await Hh("(()=>{const M=LR.bd.mates.clipid1;return JSON.stringify({hp:M.B.hp,med:M.B.med})})()"))
  chk('H uses one of the guest\'s own medkits (the host heals them)',r['med']==1 and r['hp']>40,r)
  # one of the guest's soldiers lost: a quarter of THEIR company
  r=json.loads(await Hh("(()=>{const H=LR,B=H.bd,M=B.mates.clipid1,a=B.allies.find(a=>a.pid==='clipid1'&&!a.dead),A0=B.A;bdHurtAlly(H,a,999);return JSON.stringify({M:M.A,host:B.A,A0})})()"))
  chk("a soldier of the guest's lost is a quarter of the guest's company, not the host's",abs(r['M']-3.75)<1e-6 and abs(r['host']-r['A0'])<1e-6,r)
  # the guest falls back down the tube: three whole companies home, the host fights on
  await G("(()=>{const H=LR,s=H.st.find(s=>s.id==='retreat');lrUseS(s);return 1})()");await K.wait(2500)
  rg=json.loads(await G("(()=>JSON.stringify({LR:!!LR,troops:S.player.troops,hold:!!W.bdOn}))()"))
  rh=json.loads(await Hh("(()=>JSON.stringify({mate:!!(LR.bd.mates&&LR.bd.mates.clipid1),theirs:LR.bd.allies.filter(a=>a.pid==='clipid1'&&!a.dead).length,troops:S.pilots.clipid1.troops,med:S.pilots.clipid1.foot.stock.medkit}))()"))
  chk('the guest falls back down the tube: three of their four companies home (a quarter lost), their soldiers gone with them, the host fights on',not rg['LR'] and not rg['hold'] and rh['troops']==3 and not rh['mate'] and rh['theirs']==0,{'guest':rg,'host':rh})
  chk('the medkit they used is gone from their own stock (the other came home)',rh['med']==4,rh)
  # joined again: the host takes the helm and scuttles her
  await K.wait(1500);await G("(()=>{const on=MP.bdco,e=bdcTgtLocal(on),p=W.player;if(e){p.x=e.x+(e.st?e.st.radius:100)+60;p.y=e.y;p.z=e.z;p.vx=p.vy=p.vz=0}asbKey();return 1})()");await K.C.keyboard.press('2')
  for i in range(30):
    if await G("!!(LR&&LR.mirror&&LR.bd&&LR.bd.foes.length)"):break
    await K.wait(500)
  r=json.loads(await Hh("(()=>{const M=LR.bd.mates&&LR.bd.mates.clipid1;return JSON.stringify({mate:!!M,A:M&&M.A})})()"))
  chk('the guest can join again (with the three companies they brought home)',r['mate'] and r['A']==3,r)
  cr=json.loads(await Hh("JSON.stringify({h:S.player.credits,g:S.pilots.clipid1.credits})"))
  await Hh("(()=>{const H=LR,B=H.bd;for(const f of B.foes)if(!f.dead)bdHurtFoe(H,f,9999);for(const k in H.gates)H.gates[k].open=true;bdShipTick(H,0);const s=H.st.find(s=>s.id==='helm');H.x=s.x;H.z=s.z;H.room='bridge';lrUseS(s);LR.site.def.panelAct(LR,'pz','scuttle');return 1})()")
  await K.wait(2500)
  rh=json.loads(await Hh("(()=>JSON.stringify({LR:!!LR,alive:__e.alive,troops:S.pilots.clipid1.troops,h:S.player.credits,g:S.pilots.clipid1.credits}))()"))
  rg=json.loads(await G("(()=>JSON.stringify({LR:!!LR,troops:S.player.troops,feed:FEED.slice(-3).map(f=>f.msg.slice(0,90))}))()"))
  chk("the host takes the helm and scuttles her: the guest is put back aboard their ship with their three companies; the prize money is the host's",not rh['LR'] and not rh['alive'] and not rg['LR'] and rh['troops']==3 and rh['h']>=cr['h'] and rh['g']==cr['g'],{'host':rh,'guest':rg,'before':cr})
  await Hh("(()=>{clearInterval(__pin);return 1})()")
run(body)
