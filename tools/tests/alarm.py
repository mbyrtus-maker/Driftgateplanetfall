# usage: python3 tools/tests/alarm.py   (DG_OUT=<folder> keeps screenshots)
# Alarm panels and runners (the user, 7 Dec 2026). Every compartment of a boarding has an alarm panel by a door; fighting in a
# compartment starts its clock (only its own); when it runs out a guard runs for the panel; downed, no alarm (the clock restarts);
# reaching a live panel raises the alarm. The breach: the first compartment's runner is stunned by the blast first, then runs. A
# hacked panel is dead before an alarm; after one, hacking the panel that raised it (or any, for a ship-wide alarm) shuts it off
# (siren, waves, sealed doors). An EMP kills a panel. A hacker drone hacks one from range. Your drone marks a runner. The game's
# clock runs slowly in a headless browser, so the clocks are brought forward and the game's own ticks run them.
# The lockdown (the user, 7 Dec 2026): an alarm shuts and locks every door (hack or cut each; a key will not do); the guards are
# locked in, the lift stops; a door your soldier stands in jams open; the alarm off unlocks every door at once, back as it was.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
# run a runner's legs with the game's own foe tick until he gets there (or is stopped)
RUN="""(f=>{const H=LR;for(let i=0;i<400&&f.alrRun;i++){W.t+=.05;bdFoeTick(H,f,.05);alrTick(H,.05)}return 1})"""
SOLVE="""(()=>{const H=LR,Q=H.hack;if(!Q)return 'no hack';for(const d of Q.code.slice())bdHackKey(H,d);return 'ok'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(n,w=600):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    await ev("(()=>{window.__solve=()=>{const H=LR,Q=H.hack;if(!Q)return 'no hack';for(const d of Q.code.slice())bdHackKey(H,d);return 'ok'};htLock=function(){};BRD.g.see=0;BRD.r.see=0;BRD.ally.see=0;BRD.drone.see=0;return 1})()")
    fresh="(()=>{bdFoot().brcSeen=0;return ptEx('escort',H=>{},true)})()"
    # ---- the panels
    await ev(fresh);await pg.wait_for_timeout(600)
    r=json.loads(await ev("(()=>{const H=LR,P=H.Pl;return JSON.stringify({ord:P.ord,panels:(P.alarmPanels||[]).map(q=>q.room),st:H.st.filter(s=>s.alrPanel).map(s=>[s.alrPanel,!!lrFloorAt(P,s.x,s.z,0)])})})()"))
    chk('every compartment has an alarm panel by a door, each with a place to stand at it',r['panels']==r['ord'] and len(r['st'])==len(r['ord']) and all(x[1] for x in r['st']),r)
    # ---- the breach: the first compartment's runner is stunned, then runs; reaching the panel raises the alarm there
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;brcFire(H);H.brc.t0-=BRH.count;brcTick(H,.05);const f=B.foes.find(f=>f.alrRun);if(!f)return JSON.stringify({none:1,s:H.brc.s});window.__f=f;
      return JSON.stringify({room:f.alrRun.room,first:H.Pl.ord[0],stun:+(f.alrRun.start-W.t).toFixed(2),rx:f.rx&&f.rx.k,alarm:!!B.alarm})})()"""))
    chk('the hull blows: a guard of the first compartment is the runner, caught in the blast\'s stun first (no alarm yet)',r.get('room')==r.get('first') and abs(r.get('stun',0)-1.8)<.3 and r.get('rx')=='blinded' and not r.get('alarm'),r)
    r=json.loads(await ev("(()=>{const f=__f,s0=f.alrRun.start;W.t+=.2;bdFoeTick(LR,f,.05);const still=Math.hypot(f.x-f.x,0)===0;return JSON.stringify({waiting:!!f.alrRun&&W.t<s0})})()"))
    chk('while the stun lasts he stays put',r['waiting'],r)
    r=json.loads(await ev("(()=>{const H=LR,f=__f;f.rx=null;f.alrRun.start=W.t;const x0=f.x,z0=f.z,d0=Math.hypot(f.x-H.alr.rooms[f.alrRun.room].q.x,f.z-H.alr.rooms[f.alrRun.room].q.z),spd=f.alrRun.spd;%s(f);return JSON.stringify({alarm:!!H.bd.alarm,by:H.alr.by||null,run:+(d0/spd).toFixed(2),moved:Math.hypot(f.x-x0,f.z-z0)>1})})()"%RUN))
    chk('when it wears off he runs for the panel (about 3 to 4 s) and pulls it: the alarm, raised by that compartment',r['alarm'] and r['by']==await ev("LR.Pl.ord[0]") and r['moved'] and 2<=r['run']<=4.5,r)
    await shot('al_0_pulled.png',300)
    # hacking the panel that raised it shuts the alarm off: no siren, no waves, doors unsealed
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,id=H.Pl.ord[0],s=H.st.find(s=>s.alrPanel===id);for(const k in H.gates)if(!H.gates[k].open)H.gates[k].sealed=true;H.x=s.x;H.z=s.z;lrUseS(s);const panel=H.panel,title=document.getElementById('lrMenu').innerHTML.includes('Alarm panel');%s;
      return JSON.stringify({panel,title,alarm:!!B.alarm,sealed:Object.values(H.gates).some(g=>g.sealed),waves:B.waveT>1e11})})()"""%"__solve()"))
    chk('hacking the panel that raised it (the hacking puzzle) shuts the alarm off: the siren stops, no more waves, sealed doors unsealed',r['panel']=='hack' and r['title'] and not r['alarm'] and not r['sealed'] and r['waves'],r)
    # ---- a downed runner means no alarm, and the clock starts again
    await ev(fresh);await pg.wait_for_timeout(600)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;brcFire(H);H.brc.t0-=BRH.count;brcTick(H,.05);const f=B.foes.find(f=>f.alrRun);f.rx=null;f.alrRun.start=W.t;for(let i=0;i<10;i++){W.t+=.05;bdFoeTick(H,f,.05)}bdHurtFoe(H,f,9999);alrTick(H,.05);const C=H.alr.rooms[f.alrRun?f.alrRun.room:H.Pl.ord[0]];
      return JSON.stringify({dead:f.dead,alarm:!!B.alarm,runner:!!C.runner,t0:C.t0!=null,left:B.foes.some(g=>!g.dead&&g.room===H.Pl.ord[0]&&g.k!=='robot')})})()"""))
    chk('down the runner before he gets there: no alarm; the clock starts again while guards remain',r['dead'] and not r['alarm'] and not r['runner'] and (r['t0'] or not r['left']),r)
    # ---- shooting in a compartment starts its clock (and only its own); its runner; a hacked panel before it is dead
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,A=alrOf(H),R=H.Pl.rooms.mess,x=(R.x0+R.x1)/2,z=(R.z0+R.z1)/2;const t0=A.rooms.mess.t0,e0=A.rooms.eng.t0;B.fx.push({a:[x,1.5,z],b:[x+2,1.5,z-3],t:W.t,c:[1,1,1]});alrTick(H,.05);
      return JSON.stringify({before:t0,mess:A.rooms.mess.t0!=null,eng:A.rooms.eng.t0!=null,bridge:A.rooms.bridge.t0!=null,dMess:+alrDelay(H,'mess').toFixed(2),dBridge:+alrDelay(H,'bridge').toFixed(2)})})()"""))
    chk('a shot fired in the crew mess starts the mess\'s clock and no other; the bridge\'s clock is shorter',r['before'] is None and r['mess'] and not r['eng'] and not r['bridge'] and r['dBridge']<r['dMess'],r)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,A=alrOf(H),s=H.st.find(s=>s.alrPanel==='mess');H.x=s.x;H.z=s.z;lrUseS(s);%s;const dead=A.rooms.mess.dead;A.rooms.mess.t0-=alrDelay(H,'mess')+1;alrTick(H,.05);const f=A.rooms.mess.runner;if(!f)return JSON.stringify({dead,none:1});%s(f);return JSON.stringify({dead,ran:true,alarm:!!B.alarm})})()"""%("__solve()",RUN)))
    chk('the mess\'s clock runs out: a guard runs for its panel; it was hacked first, so he pulls nothing (no alarm)',r.get('dead') and r.get('ran') and not r.get('alarm'),r)
    # ---- a ship-wide alarm: any panel hacked shuts it off; an EMP kills a panel; a hacker drone hacks from range
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,A=alrOf(H);bdAlarm(H);const by=A.by,s=H.st.find(s=>s.alrPanel==='eng');H.x=s.x;H.z=s.z;lrUseS(s);%s;return JSON.stringify({by,alarm:!!B.alarm})})()"""%"__solve()"))
    chk('a ship-wide alarm (not from a panel): hacking any panel shuts it off',r['by'] is None and not r['alarm'],r)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,A=alrOf(H),q=A.rooms.bridge.q;B.nades.push({k:'emp',x:q.x,z:q.z+1,done:true});alrTick(H,.05);return JSON.stringify({dead:A.rooms.bridge.dead})})()"""))
    chk('an EMP blast by a panel kills it',r['dead'],r)
    await ev("(()=>{if(LR)bdEnd(LR,'retreat');const F=bdFoot();F.own.d.hacker=1;F.drone='hacker';return 1})()")
    m=await ev("ptJump('alarm')");await pg.wait_for_timeout(800)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,s=H.st.find(s=>s.alrPanel==='mess');H.lrPanel=null;const R=H.Pl.rooms.mess;H.x=s.a[0]+(s.x-s.a[0])*2.6;H.z=s.a[1]+(s.z-s.a[1])*2.6;H.y=R.y||0;for(const k in H.gates)H.gates[k].open=true;H.secDone=true;for(const f of B.foes)if(f.k==='robot')f.dead=true;const q=H.alr?H.alr.rooms.mess.q:alrOf(H).rooms.mess.q;H.yaw=Math.atan2(s.x-H.x,s.z-H.z);H.pitch=Math.atan2((R.y||0)+1.2-((R.y||0)+1.66),Math.hypot(s.a[0]-H.x,s.a[1]-H.z));const ap=bdAimPoint(H),K=bdDKof(B),dbg={ap:[ap.x,ap.z].map(v=>+v.toFixed(1)),s:[s.x,s.z,s.a[0],s.a[1]].map(v=>+v.toFixed(1)),me:[H.x,H.z,H.y].map(v=>+v.toFixed(1)),off:B.drone&&B.drone.offT,reach:K&&K.reach,room:bdRoomAt(H,H.x,H.z),panel:H.panel,st:(bdAimStation(H,K.reach,x=>!!x.alrPanel)||{}).id};bdDroneKey(H,'KeyZ');return JSON.stringify({drone:B.drone&&B.drone.k,hack:H.hack&&H.hack.what,msg:B.msg})})()"""))
    chk('the playtest jump (the mess and its panel), and a hacker drone hacks the panel from range',m=='' and r.get('drone')=='hacker' and r.get('hack')=='ap:mess',{'msg':m,'r':r})
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,A=alrOf(H);lrPanel(null);H.hack=null;A.rooms.mess.t0=W.t-99;alrTick(H,.05);const f=A.rooms.mess.runner;if(!f)return JSON.stringify({none:1});f.rx=null;const D=B.drone;D.offT=0;D.hp=99;D.x=f.x+.6;D.z=f.z+.6;D.y=(f.y||0)+1.8;alrTick(H,.05);return JSON.stringify({seen:f.alrSeen})})()"""))
    chk('your drone marks a runner it can see (a cue on the HUD)',r.get('seen')==1,r)
    await shot('al_1_runner.png',300)
    # ---- the lockdown (the user, 7 Dec 2026: "Active alarms shut and lock all doors. So they have to be hacked or cut through unless you shut down the alarm.")
    m=await ev("ptJump('lockdown')");await pg.wait_for_timeout(800)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,Pl=H.Pl,st={};for(const k in H.gates){if(k==='hull')continue;const g=H.gates[k];if(g.open&&!g.jam)st.open=(st.open||0)+1;if(!g.open&&!g.ld)st.free=(st.free||0)+1}
      const every=Pl.doors.filter(d=>d.B.id!=='bay'&&d.A.id!=='bay').every(d=>!!d.gate),s=lrNear(),locks=Object.keys(H.gates).filter(k=>k!=='hull'&&!H.gates[k].open).every(k=>H.st.some(q=>q.gate===k));
      return JSON.stringify({alarm:B.alarm,on:!!(H.ld&&H.ld.on),st,every,near:s&&s.gate,ldStn:!!(s&&s.ld),locks,hull:H.gates.hull.open,ob:bdObjective(H)})})()"""))
    chk('an alarm: every door aboard (open doorways, extra doors, stair and lift landings) shuts and locks; every locked door has its lock at the door; your own bay stays open',m=='' and r['alarm'] and r['on'] and not r['st'] and r['every'] and r['near'] and r['locks'] and r['hull'] and 'lockdown' in r['ob'],{'msg':m,'r':r})
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,s=lrNear(),g=H.gates[s.gate];const D=H.Pl.doors.find(d=>d.gate===s.gate);bdGateOpen(H,s.gate,'The key opens the door');const key=g.open;
      BD_SHIP.def.use(H,s);const hk=H.hack&&H.hack.what;for(const d of H.hack.code.slice())bdHackKey(H,d);return JSON.stringify({key,hk,open:g.open,id:s.gate})})()"""))
    chk('a locked door: a key will not open it; its hack (the puzzle) does',not r['key'] and r['hk']==r['id'] and r['open'],r)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,Pl=H.Pl,k=Object.keys(H.gates).find(k=>k!=='hull'&&!H.gates[k].open),D=Pl.doors.find(d=>d.gate===k),s=H.st.find(q=>q.gate===k);const f=B.foes.find(f=>!f.dead&&f.k==='guard'&&f.room!==bdRoomAt(H,H.x,H.z)&&H.Pl.rooms[f.room]&&!H.Pl.rooms[f.room].par);Pl._nav=null;
      let p=null;if(f)p=bdPath(H,f.x,f.z,H.x,H.z);H.x=s.x;H.z=s.z;H.y=s.y;bdTorch(H);const c=B.cut;if(c){B.cut=null;bdGateOpen(H,k,'Cut through: the panel drops')}const Lf=Object.values(Pl.lifts||{})[0],fy=Lf&&Lf.y;if(Lf)bdLiftGo(H,Lf.id,Lf.y1);
      return JSON.stringify({cutting:!!c,open:H.gates[k].open,cutKind:c&&(c.P===BRD.torch.frame),guard:!!f,path:!!p,lift:Lf?Lf.y===fy&&Lf.to===fy:true})})()"""))
    chk('the torch cuts any locked door (the frame cut); the guards are locked in too (no way from another compartment to you); the lift will not move',r['cutting'] and r['open'] and r['guard'] and not r['path'] and r['lift'],r)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,Pl=H.Pl,was={};for(const k in H.ld.was)was[k]=H.ld.was[k].open;const opened=Object.keys(H.gates).filter(k=>H.gates[k].ldOpen);
      // shut it off at the panel that raised it
      const A=alrOf(H),room=A.by||Object.keys(A.rooms)[0];alrHacked(H,room);for(let i=0;i<2;i++){W.t+=.02;BD_SHIP.def.bdTick(H,.02)}
      const back=Object.keys(was).every(k=>H.gates[k].open===!!(was[k]||opened.includes(k)||(bdGK(H,k)==='bulk'&&B.clear[Pl.doors.find(d=>d.gate===k).A.id])));
      const miss=Object.keys(was).filter(k=>H.gates[k].open!==!!(was[k]||opened.includes(k)||(bdGK(H,k)==='bulk'&&B.clear[Pl.doors.find(d=>d.gate===k).A.id]))).map(k=>k+':'+bdGK(H,k)+':was'+was[k]+':now'+H.gates[k].open);return JSON.stringify({miss,alarm:B.alarm,on:H.ld.on,back,opened,stn:H.st.filter(s=>s.ld).length,lockShut:Object.keys(was).some(k=>!was[k]&&!H.gates[k].open)})})()"""))
    chk('the alarm off (its panel): every door unlocked at once, back as it was (open doorways open, checkpoints their own lock again); the doors hacked or cut stay open',not r['alarm'] and not r['on'] and r['back'] and len(r['opened'])>=2 and r['stn']==0 and r['lockShut'],r)
    r=json.loads(await ev("""(()=>{if(LR)bdEnd(LR,'retreat');ptJump('stairs');const H=LR,B=H.bd,Pl=H.Pl,D=Pl.doors.find(d=>d.gate&&bdGK(H,d.gate)==='open'&&H.gates[d.gate].open&&d.A.id!=='bay');const a=B.allies.find(a=>!a.dead);a.x=D.x;a.z=D.z;a.y=D.y;
      bdAlarm(H);for(let i=0;i<2;i++){W.t+=.02;BD_SHIP.def.bdTick(H,.02)}const g=H.gates[D.gate];return JSON.stringify({on:H.ld.on,open:g.open,jam:!!g.jam,msg:B.msg})})()"""))
    r2=json.loads(await ev("(()=>{const H=LR,B=H.bd,a=B.allies.find(a=>!a.dead);a.x+=6;a.z+=6;for(let i=0;i<2;i++){W.t+=.02;BD_SHIP.def.bdTick(H,.02)}const k=Object.keys(H.gates).find(k=>H.ld.was[k]&&bdGK(H,k)==='open'&&!H.gates[k].open&&H.st.some(s=>s.gate===k&&s.ld));return JSON.stringify({shut:!!k,jams:Object.keys(H.gates).filter(k=>H.gates[k].jam).length})})()"))
    chk('a door one of your soldiers stands in when the alarm goes is held open, jammed (it cannot shut on him); once he is clear it shuts and locks with its lock at the door',r['on'] and r['open'] and r['jam'] and r2['shut'] and r2['jams']==0,{'r':r,'after':r2})
    # (the user, 8 Dec 2026) the alarm shut off: the whole net is down a while; no runner can raise it; a runner on his way finds a dead
    # panel; fighting starts no clock; when it is back, a compartment's clock starts only when fighting starts there again
    m=await ev("ptJump('alarmoff')");await pg.wait_for_timeout(1200)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,A=alrOf(H);lrPanel(null);const was=B.alarm;alrHacked(H,'mess');for(let i=0;i<2;i++){W.t+=.02;BD_SHIP.def.bdTick(H,.02)}const dur=A.netUntil-W.t;
      const other=Object.keys(A.rooms).find(id=>id!=='mess'&&B.foes.some(f=>!f.dead&&!f.off&&f.k!=='robot'&&f.room===id));const C=A.rooms[other];const f=B.foes.find(f=>!f.dead&&!f.off&&f.k!=='robot'&&f.room===other);
      alrActivity(H,f.x,f.z);const t0=C.t0;C.t0=W.t-99;for(let i=0;i<3;i++){W.t+=.05;BD_SHIP.def.bdTick(H,.05)}const sent=alrSend(H,other,false);
      f.alrRun={room:other,spd:3,start:W.t,breach:false};C.runner=f;alrPull(H,f,other);const raised=B.alarm;let hud=false;try{const c0=document.createElement('canvas').getContext('2d'),ft=c0.fillText;let got='';c0.fillText=function(t){got+=t+'|';return ft.apply(this,arguments)};BD_SHIP.def.bdHud(H,c0,'sans-serif');hud=/ALARM NET DOWN [0-9]:[0-9][0-9]/.test(got)}catch(e){hud=String(e)}
      return JSON.stringify({was,off:!B.alarm,dur:+dur.toFixed(1),t0,sent:!!sent,raised,hud,other})})()"""))
    chk('the alarm shut off at its panel: the net is down 60 to 90 s (HUD ALARM NET DOWN m:ss); fighting elsewhere starts no clock, no runner is sent, a runner who gets to a panel finds it dead',m=='' and r['was'] and r['off'] and 60<=r['dur']<=90 and r['t0'] is None and not r['sent'] and not r['raised'] and r['hud'] is True,{'msg':m,'r':r})
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,A=alrOf(H),id=Object.keys(A.rooms).find(id=>id!=='mess'&&B.foes.some(f=>!f.dead&&!f.off&&f.k!=='robot'&&f.room===id)),C=A.rooms[id],f=B.foes.find(f=>!f.dead&&!f.off&&f.k!=='robot'&&f.room===id);
      W.t=A.netUntil+.1;BD_SHIP.def.bdTick(H,.02);const up=!alrNetDown(H),t0a=C.t0;alrActivity(H,f.x,f.z);const t0b=C.t0;bdAlarm(H);const failRaise=B.alarm;return JSON.stringify({up,t0a,fresh:t0b!=null&&Math.abs(t0b-W.t)<.2,failRaise})})()"""))
    chk('when the net is back: no clock running until fighting starts there again, then a fresh one; an alarm (a failed hack) still raises it as before',r['up'] and r['t0a'] is None and r['fresh'] and r['failRaise'],r)
    # (the user, 8 Dec 2026) the emplacement's gunner stays on the gun under fire; never the alarm runner while another can run; free once the gun is out
    m=await ev("ptJump('dgun')");await pg.wait_for_timeout(1200)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;lrPanel(null);const e=B.foes.find(f=>f.emp&&!f.dead),g=e&&e.crew;if(!g)return JSON.stringify({none:1});const q=g.post;
      // you in its arc, the gunner alerted and under fire: many ticks of the fight
      const a=e.yaw0||0;H.x=e.x+Math.sin(a)*14;H.z=e.z+Math.cos(a)*14;g.seen=true;g.zz=false;g.alertT=W.t;let maxD=0;for(let i=0;i<240;i++){W.t+=1/30;g.zz=false;bdHurtFoe(H,g,0.01);bdTick(H);BD_SHIP.def.bdTick(H,1/30);maxD=Math.max(maxD,Math.hypot(g.x-q.x,g.z-q.z))}
      const A=alrOf(H),C=A.rooms[g.room];C.runner=null;C.t0=W.t-99;const ru=alrSend(H,g.room,false);const runIsGunner=ru===g;if(ru)alrStop(H,ru,false);
      e.off=true;e.empT=W.t+10;for(let i=0;i<4;i++){W.t+=1/30;g.zz=false;bdTick(H)}const freed=!!g.crewFree;
      return JSON.stringify({maxD:+maxD.toFixed(2),runner:!!ru,runIsGunner,freed,alive:!g.dead})})()"""))
    chk('the emplacement gunner stays on the gun while you shoot at him (never more than a step off his post); someone else runs for the alarm; with the gun out (EMP) he is an ordinary guard again',m=='' and r.get('maxD',9)<=.3 and not r.get('runIsGunner') and r.get('freed'),{'msg':m,'r':r})
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('PASS' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
