# Co-op walks on the galaxy server, per pilot (1415_coopwalk.js; Matt, 13 Dec 2026): two guests in one system beside one wreck.
# The first goes in with F (a real key press); the follow notice names F; the second presses F and follows. The follower works a
# door (the server's lock puzzle on the follower's screen, the code keyed in there opens it), lights the torch at a lock (the cut
# shows on the follower's screen), takes from a cache into their own bag, and their ship outside takes no harm. The leader walks
# out: the run goes on with the follower leading it (their steps move the run's body). The follower walks out: the run is gone.
# Ledger exact.
#   python3 tools/tests/persist_srvcoop.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
WRECK="""(pid=>{let w=null;runAs(pid,()=>{let t;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);w=makeWreck(e);e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)});S.ledger0=ledger();return JSON.stringify(w?{id:w.id,x:w.x,y:w.y,z:w.z,R:w.R,sid:S.pilots[pid].sector}:null)})"""
def PUT(pid,x,y,z):return f"(()=>{{runAs('{pid}',()=>{{const e=W.ents.find(e=>e.rp==='{pid}'&&e.alive);if(e){{e.x={x};e.y={y};e.z={z};e.vx=e.vy=e.vz=0;e.ap=null}}}});const P=S.pilots['{pid}'];if(P){{P.ap=null;P.route=null}}return 1}})()"
FKEY="(()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF',key:'f',bubbles:true}));setTimeout(()=>dispatchEvent(new KeyboardEvent('keyup',{code:'KeyF',key:'f',bubbles:true})),60);return 1})()"
async def body(K):
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  GS={'clipid1':K.G,'clipid2':G2}
  for _ in range(60):
    if await G2("!!(typeof S==='object'&&S&&S.player&&NET.cl)"):break
    await K.wait(1000)
  for pid in GS:
    await GS[pid]("(()=>{if(S.player.docked){dockTab='home';undock()}return 1})()")
  await K.wait(5000)
  # the test's ships wait in a live system: nothing may kill them before the walk (lifted before the ship check below)
  await K.Hh("(()=>{window.__GOD={clipid1:1,clipid2:1};{const o=damageShip;damageShip=function(e){if(e&&e.rp&&window.__GOD[e.rp])return;return o.apply(this,arguments)}}return 1})()")
  w=json.loads(await K.Hh(WRECK+"('clipid1')"))
  sec=json.loads(await K.Hh("JSON.stringify([S.pilots.clipid1.sector,S.pilots.clipid2.sector])"))
  K.check('both guests are in the same system, beside one wreck',w and sec[0]==sec[1]==w['sid'],[w,sec])
  await K.wait(3000)
  for i,(pid,g) in enumerate(GS.items()):
    await g(f"(()=>{{const p=W.player;p.x={w['x']}+{w['R']}+60;p.y={w['y']};p.z={w['z']}+{i*40};p.vx=p.vy=p.vz=0;return 1}})()")
  await K.wait(2500)

  await K.Hh(PUT('clipid1',w['x']+w['R']+60,w['y'],w['z']))
  for _ in range(5):
    if await K.G(f"(()=>{{const p=W.player;p.x={w['x']}+{w['R']}+60;p.y={w['y']};p.z={w['z']};p.vx=p.vy=p.vz=0;return !!wkNearWreck()}})()"):break
    await K.wait(1000)
  await K.G(FKEY);await K.wait(5000)
  srv=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN)})"))
  g=json.loads(await K.G("JSON.stringify({in:!!LR,lead:!!(LR&&LR.mis&&LR.mis.lead)})"))
  K.check('F beside the wreck: the first guest goes in and leads',srv['runs']==['clipid1'] and g['in'] and g['lead'],[srv,g])
  # the follow notice names F
  await K.wait(4000)
  f=json.loads(await G2("JSON.stringify({on:!!MP.wkco,feed:FEED.slice(-8).map(f=>f.msg).filter(m=>/gone into/.test(m)),can:!!wkcCanJoin()})"))
  K.check('the second guest is told, with F',f['on'] and any('press F to follow' in m for m in f['feed']),f)
  await K.Hh(PUT('clipid2',w['x']+w['R']+60,w['y'],w['z']+40))
  for _ in range(5):
    if await G2(f"(()=>{{const p=W.player;p.x={w['x']}+{w['R']}+60;p.y={w['y']};p.z={w['z']}+40;p.vx=p.vy=p.vz=0;return !!wkcCanJoin()}})()"):break
    await K.wait(1000)


  await G2(FKEY);await K.wait(5000)

  h=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN),mates:Object.keys((SRUN.clipid1&&SRUN.clipid1.H.bd.mates)||{}),drone:!!(SRUN.clipid1&&SRUN.clipid1.H.bd.mates&&SRUN.clipid1.H.bd.mates.clipid2&&SRUN.clipid1.H.bd.mates.clipid2.B.drone)})"))
  g=json.loads(await G2("JSON.stringify({in:!!LR,mirror:!!(LR&&LR.mirror),lead:!!(LR&&LR.mis&&LR.mis.lead),dr:!!(LR&&LR.bd&&LR.bd.drone)})"))
  K.check('F: the second guest follows into the same run, with their own drone (on their screen too), and works it',h['runs']==['clipid1'] and h['mates']==['clipid2'] and h['drone'] and g['in'] and g['lead'] and g['dr'],[h,g])
  await K.Hh("(()=>{const R=SRUN.clipid1;srvIn(R,()=>{for(const f of LR.bd.foes)if(!f.dead)bdHurtFoe(LR,f,9999)});return 1})()")
  await K.wait(1500)
  # the follower's ship outside takes no harm
  await K.Hh("(()=>{window.__GOD={};return 1})()")
  r=json.loads(await K.Hh("(()=>{let o={none:1};runAs('clipid2',()=>{const e=W.ents.find(e=>e.rp==='clipid2'&&e.alive);if(!e)return;const h0=e.hull,s0=e.shield;damageShip(e,500,'pirate',null,'kinetic');o={h0,h:e.hull,s0,s:e.shield}});return JSON.stringify(o)})()"))
  K.check('the follower\'s ship waits unhurt outside',not r.get('none') and r['h']==r['h0'] and r['s']==r['s0'],r)
  # the follower at a door: the server works it for them
  r=json.loads(await G2("(()=>{const H=LR,s=H.st.find(x=>x.gate&&H.gates[x.gate]&&!H.gates[x.gate].open);if(!s)return JSON.stringify({none:1});H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;window.__ds=s;return JSON.stringify({name:s.name,gate:s.gate})})()"))
  if not r.get('none'):
    gid=r['gate']
    await K.wait(1200);await G2("(()=>{LR.site.use(LR,window.__ds);return 1})()");await K.wait(2000)
    g=json.loads(await G2("JSON.stringify({p:LR.panel,k:LR.srvP&&LR.srvP.k,msg:String(LR.bd.msg||'')})"))
    if g.get('k')=='hack':
      K.check('the follower\'s F at a lock: the server\'s puzzle opens on the follower\'s screen',g['p']=='hack',g)
      code=json.loads(await K.Hh("JSON.stringify(SRUN.clipid1.H.bd.mates.clipid2.hs.hack.code)"))
      for d in code:await G2(f"(()=>{{LR.site.panelKey(LR,{d});return 1}})()");await K.wait(700)
      await K.wait(1500)
      h=json.loads(await K.Hh(f"JSON.stringify({{open:!!SRUN.clipid1.H.gates['{gid}'].open}})"))
      g=json.loads(await G2(f"JSON.stringify({{open:!!(LR.gates['{gid}']||{{}}).open,p:LR.panel}})"))
      K.check('the follower keys the code in: the server opens the door for everyone',h['open'] and g['open'] and not g['p'],[h,g])
    else:K.check('the follower\'s F at a door is worked by the server (an answer comes back)',g['msg']!='',[r,g])
  else:print('no lock in this wreck',flush=True)
  # the torch: a follower lights it at a shut lock; the cut is theirs on the server and shows on their screen
  r=json.loads(await K.Hh("(()=>{const H=SRUN.clipid1.H;const s=H.st.find(x=>x.gate&&H.gates[x.gate]&&!H.gates[x.gate].open);if(!s)return JSON.stringify({none:1});H.gates[s.gate].sealed=true;return JSON.stringify({gate:s.gate,x:s.x,z:s.z})})()"))
  if not r.get('none'):
    await G2(f"(()=>{{const H=LR;H.x={r['x']};H.z={r['z']};H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1}})()");await K.wait(1200)
    await G2("(()=>{LR.site.def.onKey(LR,'KeyT');return 1})()");await K.wait(1500)
    await G2(f"(()=>{{const H=LR,D=H.Pl.doors.find(d=>d.gate==='{r['gate']}'),e=bdEye(H);H.yaw=Math.atan2(D.x-e[0],D.z-e[2]);H.pitch=Math.atan2((D.y||0)+1.3-e[1],Math.hypot(D.x-e[0],D.z-e[2]));return 1}})()");await K.wait(1200);await G2("(()=>{LR.site.def.onMouse(LR,2,1);return 1})()");await K.wait(2000)
    h=json.loads(await K.Hh("JSON.stringify({mate:!!SRUN.clipid1.H.bd.mates.clipid2.B.cut,lead:!!SRUN.clipid1.H.bd.cut})"))
    g=json.loads(await G2("JSON.stringify({cut:!!(LR.bd&&LR.bd.cut)})"))
    K.check('the follower\'s T at a lock: their own torch is lit (not the leader\'s) and the line shows on their screen',h['mate'] and not h['lead'] and g['cut'],[h,g])
    await G2("(()=>{LR.site.def.onKey(LR,'KeyT');return 1})()");await K.wait(800)
  # the follower takes from a cache into their own bag
  await G2("(()=>{const H=LR,s=H.st.find(x=>x.helm)||H.st.find(x=>x.wkCache!==undefined);H.x=s.x+.3;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()")
  await K.wait(1500)
  await G2("(()=>{const H=LR,s=H.st.find(x=>x.helm)||H.st.find(x=>x.wkCache!==undefined);H.site.use(H,s);return 1})()");await K.wait(800)
  await G2("(()=>{const b=document.querySelector('[data-lr=\"wkt\"]:not([disabled])');window.__wa=b&&b.dataset.arg;if(b)LR.site.panelAct(LR,'wkt',b.dataset.arg);return 1})()")
  await K.wait(2500)

  bag=json.loads(await K.Hh("(()=>{const n=P=>{const B=pgOf(P);return B.me.length+B.dr.length+Object.keys(P.wkBag||{}).length};return JSON.stringify({b2:n(S.pilots.clipid2),b1:n(S.pilots.clipid1)})})()"))
  K.check('the follower takes into their own bag, not the leader\'s',bag['b2']>0 and not bag['b1'],{**bag,'arg':await G2("window.__wa||''")})
  await G2("(()=>{lrPanel(null);return 1})()")
  # the leader walks out: the run goes on, the follower leads it now
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(4000)
  h=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN),pid:SRUN.clipid2&&SRUN.clipid2.H.srv.pid,mates:Object.keys((SRUN.clipid2&&SRUN.clipid2.H.bd.mates)||{})})"))
  g1=json.loads(await K.G("JSON.stringify({LR:!!LR})"))
  g2=json.loads(await G2("JSON.stringify({LR:!!LR})"))
  K.check('the leader walks out alone: the run goes on with the follower leading it',h['runs']==['clipid2'] and h['pid']=='clipid2' and h['mates']==[] and not g1['LR'] and g2['LR'],[h,g1,g2])
  r=json.loads(await G2("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x+.4;H.z=s.z+.4;return JSON.stringify({x:H.x,z:H.z})})()"))
  await K.wait(1500)
  h=json.loads(await K.Hh("JSON.stringify({x:SRUN.clipid2.H.x,z:SRUN.clipid2.H.z})"))
  K.check('the new leader\'s steps move the run\'s body',abs(h['x']-r['x'])<.05 and abs(h['z']-r['z'])<.05,[r,h])
  await G2("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()")
  await K.wait(4000)
  h=json.loads(await K.Hh("(()=>{const B=pgOf(S.pilots.clipid2);return JSON.stringify({runs:Object.keys(SRUN),b2:B.me.length+B.dr.length+Object.keys(S.pilots.clipid2.wkBag||{}).length})})()"))
  g2=json.loads(await G2("JSON.stringify({LR:!!LR})"))
  K.check('the last pilot walks out: the run is gone, their finds left with them',h['runs']==[] and not h['b2'] and not g2['LR'],[h,g2])
  await K.ledger('after the co-op walk')
pkit_run(body,gfac='halcyon',gport='mw',two={'fac':'halcyon','cls':'interceptor','port':'mw'})
