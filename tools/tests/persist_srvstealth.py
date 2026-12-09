# Server-run on-foot runs, stage 3 (936_srvruns.js), through the real galaxy server: a guest docked at a power's station walks the
# deck on its own screen, picks a way through the service door (the lock), and goes in to blow the reactor with no host pilot:
# the server runs the back rooms (its own pilot not in them), the leader's body is the run's, the charges are planted at the
# console through the server, and out the way in: the reactor is down on the server (the station dark), the run gone, the guest
# back at the dock. Ledger exact.
#   python3 tools/tests/persist_srvstealth.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  # the nearest power station the guest may hit (an unsworn contractor: any of the powers)
  sid=await K.Hh("(()=>{const P=S.pilots.clipid1;const L=Object.values(S.stations).filter(R=>R&&R.hull>0&&['halcyon','ostrova','varkesh'].includes(R.owner)&&R.kind!=='depot'&&!sabMay(R,P)&&!R.pst);L.sort((a,b)=>HOP[P.sector][a.sid]-HOP[P.sector][b.sid]);return L[0].sid})()")
  await K.undock(2500)
  ok=await K.goto(sid);K.check('the guest flies to a power\'s station ('+sid+')',ok)
  d=await K.dock(3500);K.check('and docks there (on the server)',d=='station',d)
  await K.G("(()=>{if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await K.wait(3000)
  r=json.loads(await K.G("(()=>{const H=LR;const s=H&&H.st.find(x=>x.sabDoor);return JSON.stringify({in:!!H,door:!!s})})()"))
  K.check('on foot on the deck, a service door here',r['in'] and r['door'],r)
  html=await K.G("(()=>{const H=LR,s=H.st.find(x=>x.sabDoor);H.x=s.x;H.z=s.z;lrUseS(s);return (document.getElementById('lrMenu')||{}).innerText||''})()")
  K.check('the door offers the ways through on the guest\'s own (no "the host goes in first")','host goes in first' not in html and ('through' in html.lower() or 'reactor' in html.lower()),html[:200])
  await K.G("(()=>{LR.site.panelAct(LR,'accway','hack');return 1})()");await K.wait(2500)
  acc=await K.Hh("JSON.stringify(S.pilots.clipid1.accIn||null)")
  K.check('the way through (the lock) is set on the server',acc!='null',acc)
  html=await K.G("(()=>{const H=LR;lrPanelDraw();return (document.getElementById('lrMenu')||{}).innerText||''})()")
  K.check('the door now lists the targets',('Reactor' in html) or ('reactor' in html),html[:300])
  await K.G("(()=>{LR.site.panelAct(LR,'sabgo','reactor');return 1})()");await K.wait(5000)
  srv=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN),st:!!(SRUN.clipid1&&SRUN.clipid1.H.mis.stealth),LR:!!LR})"))
  g=json.loads(await K.G("(()=>{const H=LR;return JSON.stringify({in:!!H,mirror:!!(H&&H.mirror),lead:!!(H&&H.mis&&H.mis.lead),st:!!(H&&H.mis&&H.mis.stealth),err:dockErr})})()"))
  K.check('through the door: the server runs the back rooms for the guest, its own pilot not in them',srv['runs']==['clipid1'] and srv['st'] and not srv['LR'],srv)
  K.check('the guest is inside, leading, in the stealth copy',g['in'] and g['mirror'] and g['lead'] and g['st'],g)
  await K.wait(1500)
  hud=json.loads(await K.G("JSON.stringify({stl:!!(LR.bd&&LR.bd.stl),lvl:LR.bd&&LR.bd.stl&&LR.bd.stl.lvl,foes:LR.bd.foes.length,cams:(LR.cams||[]).length})"))
  K.check('the stealth picture reaches the leader (the ladder, guards, cameras)',hud['stl'] and hud['foes']>0,hud)
  # the leader's J knocks a guard out from behind (on the server), and G drags the body
  q=json.loads(await K.Hh("""(()=>{let out=null;const R=SRUN.clipid1;srvIn(R,()=>{const H=LR,B=H.bd;for(const f of B.foes){f.off=true;f.seen=false;f.st=0;f.sus=0;f.alertT=1e9}const g=B.foes.find(o=>o.k!=='robot'&&!o.emp&&!o.dead);const x=H.x,z=H.z+1.4;g.off=false;Object.assign(g,{x,z,y:H.y,yaw:0,gy:0,beat:null,beat0:null,st:0,sus:0,seen:false,room:H.room,post:{x,z,yaw:0},zz:false});if(g.n){g.n.x=g.x;g.n.z=g.z}R.ko=B.foes.indexOf(g);out={x:H.x,z:H.z}});return JSON.stringify(out)})()"""))
  await K.G("(()=>{const H=LR;H.x=%s;H.z=%s;H.yaw=0;H.pitch=0;H.bd.crouch=1;return 1})()"%(json.dumps(q['x']),json.dumps(q['z'])));await K.wait(1200)
  await K.G("(()=>{LR.site.def.onMouse(LR,2,true);return 1})()");await K.wait(1500)
  r=json.loads(await K.Hh("(()=>{const R=SRUN.clipid1,g=R.H.bd.foes[R.ko];return JSON.stringify({ko:!!g.ko,dead:!!g.dead})})()"))
  K.check("the leader's J knocks a guard out from behind (worked by the server)",r['ko'] and r['dead'],r)
  await K.G("(()=>{LR.site.def.onKey(LR,'KeyG');return 1})()");await K.wait(1500)
  r=json.loads(await K.Hh("(()=>{const R=SRUN.clipid1,g=R.H.bd.foes[R.ko];return JSON.stringify({drag:R.H.bd.drag===g})})()"))
  K.check("the leader's G picks up the body (on the server)",r['drag'],r)
  await K.G("(()=>{LR.site.def.onKey(LR,'KeyG');return 1})()");await K.wait(800)
  # the guards put down on the server (stunned), so the test walks; the leader goes to the reactor console
  await K.Hh("(()=>{const R=SRUN.clipid1;srvIn(R,()=>{for(const f of LR.bd.foes)if(!f.dead){f.ko=true;f.koT=1e9;f.dead=true}});return 1})()")
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.helm);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1500)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.helm);H.site.use(H,s);return 1})()");await K.wait(2500)
  st=json.loads(await K.Hh("(()=>{const H=SRUN.clipid1.H;return JSON.stringify({set:!!(H.bd.sab&&(H.bd.sab.set||H.bd.sab.done)),sab:H.bd.sab||null,hx:H.x,panel:SRUN.clipid1.panel||null})})()"))
  print('at the console:',st,flush=True)
  for i in range(12):
    if st['set']:break
    if st.get('panel')=='hack':
      code=json.loads(await K.Hh("JSON.stringify(SRUN.clipid1.H.hack.code)"))
      for dd in code:await K.G(f"(()=>{{LR.site.panelKey(LR,{dd});return 1}})()");await K.wait(600)
    await K.wait(1500);await K.G("(()=>{const H=LR,s=H.st.find(x=>x.helm);H.site.use(H,s);return 1})()");await K.wait(1500)
    st=json.loads(await K.Hh("(()=>{const H=SRUN.clipid1.H;return JSON.stringify({set:!!(H.bd.sab&&(H.bd.sab.set||H.bd.sab.done)),sab:H.bd.sab||null,panel:SRUN.clipid1.panel||null})})()"))
  K.check('the charges are set at the reactor (worked by the server)',st['set'],st)
  # out by the door
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(5000)
  r=json.loads(await K.Hh(f"JSON.stringify({{runs:Object.keys(SRUN),dark:!!(S.coreDark&&S.coreDark['{sid}']>S.T),docked:S.pilots.clipid1.docked,heat:S.pilots.clipid1.heat||null}})"))
  g=json.loads(await K.G("JSON.stringify({LR:!!LR,feed:FEED.slice(-3).map(f=>f.msg)})"))
  K.check('out the way in: the reactor blows on the server, the run is gone, the guest back at the dock',r['runs']==[] and r['dark'] and r['docked']=='station' and not g['LR'],{**r,**g})
pkit_run(body)
