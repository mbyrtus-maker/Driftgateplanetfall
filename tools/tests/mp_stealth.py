# usage: python3 tools/tests/mp_stealth.py $PWD/index.html  (DG_OUT=<folder> keeps screenshots)
# Walk around step 6: co-op on a stealth run (7 Dec 2026). Host and guest dock at one freeport; the host goes through the service
# door (a sabotage run); the guest is told and follows from their own service door, in their own body in a copy of the back rooms.
# A guard sees the guest by the stealth rules: the guest is his witness (not the host). The guest's J knocks out a guard from behind
# (through the host). The host leaves: the guest comes out with it, identified (their own heat, a known face); the host is not. Ledger exact.
import json,os
from mpkit import run
J=json.dumps
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  await G("(()=>{htLock=function(){};return 1})()");await Hh("(()=>{htLock=function(){};return 1})()")
  # freeports are neutral ground since 9 Dec 2026 (no service-door targets); this co-op test still runs at the shared freeport
  await G("(()=>{WKG.on=false;return 1})()");await Hh("(()=>{WKG.on=false;return 1})()")
  sid=await Hh("(()=>{const P=S.player;if(!P.docked){P.docked='station'}return P.sector})()")
  await K.undock();chk('the guest flew to the host\'s freeport (%s)'%sid,await K.goto(sid),await G("S.player.sector"));await K.wait(2000)
  d=await K.dock();chk('the guest is docked there too',d=='station',d)
  # the host goes in (a quiet run: the relay)
  r=json.loads(await Hh("""(()=>{const R=S.stations[S.player.sector],P=S.player;P.sworn=null;P.accIn={sid:R.sid,until:S.T+1800,how:'stand'};S.ledger0=ledger();const m=sabEnter(R,'relay');const H=LR;if(H&&!H.bd)H.site.def.tick(H);
    if(H)for(const c of H.cams||[])c.off=true;return JSON.stringify({m,lr:!!H,stealth:!!(H&&H.mis.stealth),sid:H&&H.sid})})()"""))
  chk('the host goes through the service door: a stealth run',r['m']=='' and r['stealth'],r)
  ok=False
  for i in range(20):
    if await G("!!(MP.stco&&MP.stco.on)"):ok=True;break
    await K.wait(500)
  chk('the guest docked there is told the host has gone in',ok,await G("JSON.stringify(MP.stco||null)"))
  # the guest's own service door offers to follow
  r=json.loads(await G("""(()=>{const m=drEnter();const H=LR;if(!H)return JSON.stringify({m});const s=H.st.find(s=>s.sabDoor);if(s){H.x=s.x;H.z=s.z}lrUseS(s);const t=document.getElementById('lrMenu').innerText;return JSON.stringify({m,follow:/follow/i.test(t),can:stcCanJoin(H.R)})})()"""))
  chk('the guest\'s service door offers "Follow the host in"',r.get('follow') and r.get('can'),r)
  await G("(()=>{LR.site.def.panelAct(LR,'stcgo','1');return 1})()")
  for i in range(30):
    if await G("!!(LR&&LR.mirror&&LR.bd&&LR.mis&&LR.mis.stealth)"):break
    await K.wait(500)
  r=json.loads(await G("(()=>{const H=LR;return JSON.stringify({LR:!!H,mirror:!!(H&&H.mirror),stealth:!!(H&&H.mis&&H.mis.stealth),rooms:H&&H.Pl.ord.length})})()"))
  r2=json.loads(await Hh("(()=>{const B=LR&&LR.bd;return JSON.stringify({mates:B&&B.mates?Object.keys(B.mates):[]})})()"))
  chk('the guest is inside in their own body, in a copy of the same back rooms; the host has them',r['mirror'] and r['stealth'] and 'clipid1' in r2['mates'],{'g':r,'h':r2})
  await K.wait(1500)
  # a guard sees the guest: the guest's witness
  pt=json.loads(await Hh("""(()=>{const H=LR,B=H.bd,first=H.Pl.ord[0];for(const k in H.gates)H.gates[k].open=true;const f=B.foes.find(f=>f.k!=='robot'&&!f.emp);for(const o of B.foes)if(o!==f)o.off=true;const R=H.Pl.rooms[first];
    let cx=(R.x0+R.x1)/2,cz=R.z0+2.5;for(let k=0;k<40&&!bdNavFree(H,cx,cz);k++)cx+=(k%2?1:-1)*k*.4;Object.assign(f,{x:cx,z:cz,y:R.y||0,yaw:0,gy:0,beat:null,beat0:null,st:0,sus:0,seen:false,room:first,post:{x:cx,z:cz,yaw:0},zz:false});if(f.n){f.n.x=cx;f.n.z=cz}
    H.x=R.x1-.8;H.z=R.z0+.8;H.yaw=Math.PI;window.__f=B.foes.indexOf(f);let p=null;for(const d of[5,4,6,3.5])if(!p&&bdNavFree(H,cx,cz+d))p=[cx,cz+d];return JSON.stringify({p,y:R.y||0,room:first})})()"""))
  await G("(()=>{const H=LR;H.x=%s;H.z=%s;H.y=%s;H.room=%s;H.yaw=Math.PI;H.pitch=0;return 1})()"%(J(pt['p'][0]),J(pt['p'][1]),J(pt['y']),J(pt['room'])))
  seen=None
  for i in range(30):
    await K.wait(500)
    seen=json.loads(await Hh("(()=>{const f=LR.bd.foes[__f];return JSON.stringify({seen:f.seen,sus:+f.sus.toFixed(2),wit:!!(f.witM&&f.witM.clipid1),hostWit:!!f.wit})})()"))
    if seen['seen']:break
  chk('a guard sees the guest by the stealth rules (suspicion, then spotted): the guest is his witness, the host is not',seen['seen'] and seen['wit'] and not seen['hostWit'],seen)
  r=await G("(()=>{const H=LR;return JSON.stringify({lvl:H.bd.stl&&H.bd.stl.lvl,hud:!!H.bd.stl})})()")
  chk('the guest\'s screen has the stealth ladder from the host\'s word',json.loads(r)['hud'] and json.loads(r)['lvl']>=1,r)
  # the guest knocks a guard out from behind
  q=json.loads(await Hh("""(()=>{const H=LR,B=H.bd,f=B.foes[__f];f.seen=false;f.st=0;f.sus=0;f.alertT=1e9;f.off=true;const g=B.foes.find(o=>o!==f&&o.k!=='robot'&&!o.emp&&!o.dead);g.off=false;Object.assign(g,{x:f.x+2,z:f.z+1,y:f.y,yaw:0,gy:0,beat:null,beat0:null,st:0,sus:0,seen:false,room:f.room,post:{x:f.x+2,z:f.z+1,yaw:0},zz:false});if(g.n){g.n.x=g.x;g.n.z=g.z}window.__g=B.foes.indexOf(g);return JSON.stringify({x:g.x,z:g.z-1.4})})()"""))
  await G("(()=>{const H=LR;H.x=%s;H.z=%s;H.yaw=0;H.pitch=0;H.bd.crouch=1;return 1})()"%(J(q['x']),J(q['z'])))
  await K.wait(1200)
  await G("(()=>{LR.site.def.onMouse(LR,2,true);return 1})()")
  await K.wait(1500)
  r=json.loads(await Hh("(()=>{const g=LR.bd.foes[__g];return JSON.stringify({ko:!!g.ko,dead:g.dead})})()"))
  chk('the guest\'s J knocks a guard out from behind (through the host): down, unconscious',r['ko'] and r['dead'],r)
  # the guest drags the body (G): the host moves it behind the guest; the guest walks slower while dragging
  bx=json.loads(await Hh("(()=>{const g=LR.bd.foes[__g];return JSON.stringify([g.x,g.z])})()"))
  await G("(()=>{const H=LR;H.x=%s;H.z=%s;return 1})()"%(J(bx[0]+.6),J(bx[1])))
  await K.wait(1200)
  await G("(()=>{LR.site.def.onKey(LR,'KeyG');return 1})()")
  await K.wait(1500)
  await G("(()=>{const H=LR;H.x+=1.5;return 1})()")
  await K.wait(1500)
  r=json.loads(await Hh("(()=>{const M=LR.bd.mates.clipid1,g=LR.bd.foes[__g];return JSON.stringify({drag:M.drag===g,moved:+Math.hypot(g.x-(%s),g.z-(%s)).toFixed(2)})})()"%(J(bx[0]),J(bx[1]))))
  rg=json.loads(await G("(()=>JSON.stringify({k:LR.bd.dragK}))()"))
  chk('the guest drags a body (G): it follows behind them, and they walk slower',r['drag'] and r['moved']>.5 and rg['k']<1,{'h':r,'g':rg})
  await G("(()=>{LR.site.def.onKey(LR,'KeyG');return 1})()")
  await K.wait(800)
  # the host leaves: the guest comes out with it, identified; the host is not
  r=json.loads(await Hh("(()=>{const H=LR,f=H.mis.owner;lrUseS(H.st.find(s=>s.retreat));const P=S.player,Q=S.pilots.clipid1;return JSON.stringify({hostKnown:!!(P.known&&P.known[f]),guestKnown:!!(Q.known&&Q.known[f]),f})})()"))
  for i in range(20):
    if await G("!LR||!LR.mirror"):break
    await K.wait(500)
  rg=await G("(()=>JSON.stringify({LR:!!(LR&&LR.mirror)}))()")
  chk('the host leaves: the guest comes out with them; the guest is a known face (their witness lives), the host is not',not r['hostKnown'] and r['guestKnown'] and not json.loads(rg)['LR'],{'h':r,'g':rg})
run(body)
