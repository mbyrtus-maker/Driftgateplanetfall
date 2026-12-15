# Spelunking on the galaxy server (1721_spelunk.js; Matt, 15 Dec 2026: "You can now make vents crawl spaces extra doors with
# treasure etc also torchable without being a security door"). A guest walks a battle wreck on the server (stowage and a
# crawlspace forced into its layout on both screens): F at the welded stowage door does nothing but say so; from metres off the
# seam cutter scans and cuts it open on the server; its cache shows the guest 2 or 3 personal goods. Then the bolted vent
# grille: its own small seam, cut open on the server, and the crawlspace is open on the guest's screen. Ledger exact.
#   python3 tools/tests/persist_spelunk_srv.py     (build the persistent copy first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
WRECK="""(pid=>{let w=null;runAs(pid,()=>{let t;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);w=makeWreck(e);e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)});S.ledger0=ledger();return JSON.stringify(w?{id:w.id,x:w.x,y:w.y,z:w.z,R:w.R,sid:S.pilots[pid].sector}:null)})"""
FORCE="(()=>{SPK.stow.L=[1,1];WT.crawl.L=1;return 1})()"
TRACE="""(()=>{const H=LR,B=H.bd;window.__tr=setInterval(()=>{try{const c=B.cut;if(!c||!LR)return;const p=bdCutAt(c,c.d+.1),D=c.D,wx=c.ns?D.x+p[0]:D.x+c.sd*.12,wz=c.ns?D.z+c.sd*.12:D.z+p[0],wy=D.y+p[1],e=bdEye(H),dx=wx-e[0],dy=wy-e[1],dz=wz-e[2];H.yaw=Math.atan2(dx,dz);H.pitch=Math.asin(dy/Math.hypot(dx,dy,dz));B.trig=true}catch(x){}},16);return 1})()"""
# on the guest: stand back from the first shut door of a kind with a clear sight of both its sides, facing it
GO="""(k=>{const H=LR,D=H.Pl.doors.find(d=>d.L&&d.L.spk===k&&H.gates[d.gate]&&!H.gates[d.gate].open);if(!D)return JSON.stringify(null);const A=D.A,ns=D.ax==='n'||D.ax==='s',sd=ns?(D.z<(A.z0+A.z1)/2?1:-1):(D.x<(A.x0+A.x1)/2?1:-1),y=A.y||0,hw=(D.w||2)/2-.25,cy=y+(k==='vent'?.5:1.3);let best=0;const row=[];
  for(let u=1.5;u<=(k==='vent'?4:8);u+=.25){const x=ns?D.x:D.x+sd*u,z=ns?D.z+sd*u:D.z;const e=[x,y+1.6,z],f=s0=>ns?[D.x+s0*hw,cy,D.z+sd*.5]:[D.x+sd*.5,cy,D.z+s0*hw];row.push((lrFloorAt(H.Pl,x,z,y)?'F':'-')+(bdBlocked(H,x,y+1.2,z)?'B':'.')+(bdLOS(H,e,f(-1))?'L':'-')+(bdLOS(H,e,f(1))?'L':'-'));if(!lrFloorAt(H.Pl,x,z,y)||bdBlocked(H,x,y+1.2,z))break;if(!bdLOS(H,e,f(-1))||!bdLOS(H,e,f(1)))continue;best=u}
  H.x=ns?D.x:D.x+sd*best;H.z=ns?D.z+sd*best:D.z;H.y=y;H.room=bdRoomAt(H,H.x,H.z)||A.id;const e=bdEye(H);H.yaw=Math.atan2(D.x-e[0],D.z-e[2]);H.pitch=Math.atan2(cy-e[1],Math.hypot(D.x-e[0],D.z-e[2]));
  const s=H.st.find(q=>q.gate===D.gate);return JSON.stringify({gate:D.gate,k:best,room:D.L.b,i:H.st.indexOf(s),row:row.join(' '),A:A.id,D:[D.x,D.z,D.ax],y,zg:!!(H.zg&&H.zg.f)})})"""
async def cut(K,g,shot,n=60):
  await K.G("(()=>{LR.site.def.onMouse(LR,2,1);return 1})()");await K.wait(2500)
  h=json.loads(await K.Hh("(()=>{const c=SRUN.clipid1.H.bd.cut;return JSON.stringify(c?{id:c.id,len:c.len,top:Math.max(...c.P.map(p=>p[1])),msg:SRUN.clipid1.H.bd.msg}:null)})()"))
  if OUT:await K.C.screenshot(path=os.path.join(OUT,shot+'_seams.png'))
  await K.G(TRACE)
  for _ in range(10):
    await K.wait(500)
    if await K.G("!!(LR.bd.cut&&LR.bd.cut.on)"):break
  if OUT:await K.wait(1200);await K.C.screenshot(path=os.path.join(OUT,shot+'_cutting.png'))
  done=False
  for _ in range(n):
    await K.wait(2000)
    if await K.Hh(f"!!SRUN.clipid1.H.gates['{g}'].open"):done=True;break
  await K.G("(()=>{clearInterval(window.__tr);LR.bd.trig=false;return 1})()");await K.wait(1500)
  m=await K.G(f"!!(LR.gates['{g}']||{{}}).open")
  if OUT:await K.C.screenshot(path=os.path.join(OUT,shot+'_open.png'))
  return h,done,m
async def body(K):
  await K.Hh(FORCE);await K.G(FORCE)
  await K.G("(()=>{if(S.player.docked){dockTab='home';undock()}return 1})()");await K.wait(4000)
  w=json.loads(await K.Hh(WRECK+"('clipid1')"));await K.wait(3000)
  await K.G(f"(()=>{{const p=W.player;p.x={w['x']}+{w['R']}+60;p.y={w['y']};p.z={w['z']};p.vx=p.vy=p.vz=0;return 1}})()");await K.wait(1500)
  await K.G("(()=>{asbKey();return 1})()");await K.wait(5000)
  r=json.loads(await K.G("(()=>{const H=LR;return JSON.stringify({in:!!H,lead:!!(H&&H.mis&&H.mis.lead),stow:!!(H&&H.Pl.lay.rooms.some(r=>r.stow)),vent:!!(H&&H.Pl.doors.some(d=>d.L&&d.L.spk==='vent'))})})()"))
  K.check('inside the wreck on the server, leading; it has sealed stowage and a vent',r['in'] and r['lead'] and r['stow'] and r['vent'],r)
  if not r['stow']:return
  # the guards cleared, every ordinary door open for the test
  await K.Hh("(()=>{const R=SRUN.clipid1,H=R.H;srvIn(R,()=>{for(const f of LR.bd.foes)if(!f.dead)bdHurtFoe(LR,f,9999)});for(const g in H.gates){const D=H.Pl.doors.find(d=>d.gate===g);if(!(D&&D.L&&D.L.spk))H.gates[g].open=true}H.Pl._nav=null;return 1})()");await K.wait(2000)
  g=json.loads(await K.G(GO+"('weld')"));K.check('a welded stowage door',bool(g) and g['k']>=3,g)
  if not g:return
  # F at its door: words only
  await K.G(f"(()=>{{const H=LR,s=H.st[{g['i']}];const x=H.x,z=H.z;H.x=s.x;H.z=s.z;H.site.use(H,s);window.__back=[x,z];return 1}})()");await K.wait(500)
  h=json.loads(await K.Hh(f"JSON.stringify({{hack:!!SRUN.clipid1.H.hack,open:!!SRUN.clipid1.H.gates['{g['gate']}'].open,msg:SRUN.clipid1.H.bd.msg}})"))
  K.check('F at the welded door: no hack, nothing opens',not h['hack'] and not h['open'],h)
  g=json.loads(await K.G(GO+"('weld')"));await K.wait(1200)
  await K.G("(()=>{LR.site.def.onKey(LR,'KeyT');return 1})()");await K.wait(2000)
  h,done,m=await cut(K,g['gate'],'1_weld')
  K.check(f"from {g['k']} m the scan marks the welded door's whole frame (a sealed space behind it), and cutting it opens it on the server and the guest's screen",h and h['top']>2 and 'sealed space' in h['msg'] and done and m,[h,done,m])
  c=json.loads(await K.G(f"(()=>{{const H=LR,M=H.mis,C=M.lay.caches.find(c=>c.room==='{g['room']}');const X=(H.cg&&H.cg.wk)||{{}};return JSON.stringify(C?{{i:C.i,stow:!!C.stow,pg:(X.pc||[])[C.i]||null}}:null)}})()"))
  K.check('its cache shows the guest 2 or 3 personal goods',c and c['stow'] and c['pg'] is not None and 2<=len(c['pg'])<=3,c)
  v=json.loads(await K.G(GO+"('vent')"));K.check('a bolted vent grille',bool(v) and v['k']>=1.5,v)
  if v:
    await K.wait(1200)
    h,done,m=await cut(K,v['gate'],'2_vent')
    K.check('the scan marks the grille\'s own small frame, and cutting it opens the crawlspace on the server and the guest\'s screen',h and h['top']<1 and done and m,[h,done,m])
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(4000)
pkit_run(body)
