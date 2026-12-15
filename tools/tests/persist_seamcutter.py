# The seam cutter on a server-run walk (1713_seamcutter.js; Matt, 15 Dec 2026: "In replacement of the torch make a weapon that can
# be cycled to with T and you can cut seams from a distance [...] First you right click to scan the door then the seams show and
# you can cut along them"). Replaces persist_srvtorch.py. A guest walks a battle wreck on the galaxy server, fails a door's hack
# (the alarm seals the doors), draws the seam cutter (T, worked by the server; the guest's screen shows it out), finds that its
# gun does not fire, backs off several metres, right-clicks the door (the scan runs on the server and shows on the guest's
# screen), sees the seams (the sealed door's whole frame), and holding fire on them from where it stands cuts the door open on
# the server. Out of range the seams fade and the cut so far stays. U at a lock sets a breaching charge. Ledger exact.
#   python3 tools/tests/persist_seamcutter.py     (build the persistent copy first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
WRECK="""(pid=>{let w=null;runAs(pid,()=>{let t;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);w=makeWreck(e);e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)});S.ledger0=ledger();return JSON.stringify(w?{id:w.id,x:w.x,y:w.y,z:w.z,R:w.R,sid:S.pilots[pid].sector}:null)})"""
# the guest's hands: aim at the next bit of the line its own screen shows, and hold fire
TRACE="""(()=>{const H=LR,B=H.bd;window.__tr=setInterval(()=>{try{const c=B.cut;if(!c||!LR)return;const p=bdCutAt(c,c.d+.1),D=c.D,wx=c.ns?D.x+p[0]:D.x+c.sd*.12,wz=c.ns?D.z+c.sd*.12:D.z+p[0],wy=D.y+p[1],e=bdEye(H),dx=wx-e[0],dy=wy-e[1],dz=wz-e[2];H.yaw=Math.atan2(dx,dz);H.pitch=Math.asin(dy/Math.hypot(dx,dy,dz));B.trig=true}catch(x){}},16);return 1})()"""
async def body(K):
  await K.G("(()=>{if(S.player.docked){dockTab='home';undock()}return 1})()");await K.wait(4000)
  w=json.loads(await K.Hh(WRECK+"('clipid1')"));await K.wait(3000)
  await K.G(f"(()=>{{const p=W.player;p.x={w['x']}+{w['R']}+60;p.y={w['y']};p.z={w['z']};p.vx=p.vy=p.vz=0;return 1}})()");await K.wait(1500)
  await K.G("(()=>{asbKey();return 1})()");await K.wait(5000)
  r=json.loads(await K.G("(()=>{const H=LR;return JSON.stringify({in:!!H,lead:!!(H&&H.mis&&H.mis.lead)})})()"))
  K.check('inside the wreck on the server, leading',r['in'] and r['lead'],r)
  # a locked door; the guards cleared for the test
  g=json.loads(await K.Hh("(()=>{const R=SRUN.clipid1,H=R.H;srvIn(R,()=>{for(const f of LR.bd.foes)if(!f.dead)bdHurtFoe(LR,f,9999)});const s=H.st.find(x=>x.gate&&H.gates[x.gate]&&!H.gates[x.gate].open&&bdGK(H,x.gate)!=='bulk');return JSON.stringify(s?{gate:s.gate,i:H.st.indexOf(s)}:null)})()"))
  K.check('a locked door in the wreck',bool(g),g)
  if not g:return
  await K.G(f"(()=>{{const H=LR,s=H.st[{g['i']}];H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1}})()");await K.wait(1500)
  await K.G(f"(()=>{{LR.site.use(LR,LR.st[{g['i']}]);return 1}})()");await K.wait(2000)
  code=json.loads(await K.Hh("JSON.stringify(SRUN.clipid1.H.hack&&{c:SRUN.clipid1.H.hack.code,n:SRUN.clipid1.H.hack.tries})"))
  K.check('F at the door: the server\'s lock puzzle',bool(code),code)
  if not code:return
  wrong=[(1 if d!=1 else 2) for d in code['c']]
  for _ in range(code['n']):
    for d in wrong:await K.G(f"(()=>{{if(LR.panel==='hack')LR.site.panelKey(LR,{d});return 1}})()");await K.wait(350)
    await K.wait(500)
  await K.wait(1500)
  h=json.loads(await K.Hh(f"JSON.stringify({{alarm:!!SRUN.clipid1.H.bd.alarm,g:SRUN.clipid1.H.gates['{g['gate']}']}})"))
  K.check('every try wrong: the alarm, the door sealed (torch only)',h['alarm'] and h['g'].get('sealed') and not h['g'].get('open'),h)
  await K.G("(()=>{if(LR.panel)lrPanel(null);LR.site.def.onKey(LR,'KeyT');return 1})()");await K.wait(2000)
  h=json.loads(await K.Hh("JSON.stringify({sc:!!SRUN.clipid1.H.bd.sc,cut:!!SRUN.clipid1.H.bd.cut})"));m=json.loads(await K.G("JSON.stringify({sc:!!LR.bd.sc,cut:!!LR.bd.cut})"))
  K.check('T draws the seam cutter on the server and the guest\'s screen has it out (no torch lit, nothing cut yet)',h['sc'] and m['sc'] and not h['cut'] and not m['cut'],[h,m])
  # holding fire with nothing scanned: the gun stays quiet
  s0=await K.Hh("SRUN.clipid1.H.bd.shots|0");await K.G("(()=>{LR.bd.trig=true;return 1})()");await K.wait(1500);await K.G("(()=>{LR.bd.trig=false;return 1})()");await K.wait(800)
  s1=await K.Hh("SRUN.clipid1.H.bd.shots|0");K.check('with the cutter out, holding fire shoots nothing',s1==s0,[s0,s1])
  # back off from the door, as far as the room lets (up to 8 m), and aim at it
  far=json.loads(await K.G(f"""(()=>{{const H=LR,D=H.Pl.doors.find(d=>d.gate==='{g['gate']}'),s=H.st[{g['i']}],ns=D.ax==='n'||D.ax==='s',sd=ns?Math.sign(s.z-D.z)||1:Math.sign(s.x-D.x)||1;let best=0;
    for(let k=1.5;k<=8;k+=.25){{const x=ns?D.x:D.x+sd*k,z=ns?D.z+sd*k:D.z;if(!lrFloorAt(H.Pl,x,z,D.y||0)||bdBlocked(H,x,(D.y||0)+1.2,z))break;const ey=(D.y||0)+1.6,f=s0=>ns?[D.x+s0*.95,(D.y||0)+1.3,D.z+sd*.5]:[D.x+sd*.5,(D.y||0)+1.3,D.z+s0*.95];if(!bdLOS(H,[x,ey,z],f(-1))||!bdLOS(H,[x,ey,z],f(1)))continue;best=k}}
    H.x=ns?D.x:D.x+sd*best;H.z=ns?D.z+sd*best:D.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;const e=bdEye(H);H.yaw=Math.atan2(D.x-e[0],D.z-e[2]);H.pitch=Math.atan2((D.y||0)+1.6-e[1],Math.hypot(D.x-e[0],D.z-e[2]));return JSON.stringify({{k:best}})}})()"""))
  await K.wait(1500)
  await K.G("(()=>{LR.site.def.onMouse(LR,2,1);return 1})()");await K.wait(400)
  m=json.loads(await K.G("JSON.stringify({scn:LR.bd.scn&&LR.bd.scn.id})"))
  if OUT:await K.C.screenshot(path=os.path.join(OUT,'1_scanning.png'))
  await K.wait(2000)
  h=json.loads(await K.Hh("(()=>{const c=SRUN.clipid1.H.bd.cut;return JSON.stringify(c?{id:c.id,len:c.len}:null)})()"))
  m2=json.loads(await K.G("(()=>{const c=LR.bd.cut;return JSON.stringify(c?{id:c.id,len:c.len,pts:c.P.length,d:c.d}:null)})()"))
  K.check(f"from {far['k']} m, the right mouse scans the door: the scan shows on the guest's screen, then the seams (a sealed door's whole frame), the same on the server",far['k']>=4 and m['scn']==g['gate'] and bool(h) and bool(m2) and m2['id']==h['id']==g['gate'] and abs(m2['len']-h['len'])<1e-6 and m2['pts']==4,[far,m,h,m2])
  if OUT:await K.C.screenshot(path=os.path.join(OUT,'2_seams.png'))
  await K.G(TRACE)
  for _ in range(16):
    await K.wait(500)
    if await K.G("!!(LR.bd.cut&&LR.bd.cut.on)"):break
  if OUT:await K.C.screenshot(path=os.path.join(OUT,'3_cutting.png'))
  await K.wait(1500)
  # out of range: the seams fade, the cut so far stays; back in, a rescan picks it up
  d0=json.loads(await K.Hh("JSON.stringify(SRUN.clipid1.H.bd.cut&&SRUN.clipid1.H.bd.cut.d)"))
  await K.G("(()=>{clearInterval(window.__tr);LR.bd.trig=false;const H=LR;window.__at=[H.x,H.z];const D=H.Pl.doors.find(d=>d.gate===LR.bd.cut.id);const f=H.st.filter(s=>Math.hypot(s.x-D.x,s.z-D.z)>14).sort((a,b)=>Math.hypot(a.x-D.x,a.z-D.z)-Math.hypot(b.x-D.x,b.z-D.z))[0];window.__far=!!f;if(f){H.x=f.x;H.z=f.z;H.room=bdRoomAt(H,H.x,H.z)||H.room}return 1})()");await K.wait(1500)
  h=json.loads(await K.Hh(f"JSON.stringify({{cut:!!SRUN.clipid1.H.bd.cut,kept:SRUN.clipid1.H.gates['{g['gate']}'].scD}})"))
  await K.G("(()=>{const H=LR;H.x=__at[0];H.z=__at[1];return 1})()");await K.wait(1200)
  await K.G(f"(()=>{{const H=LR,D=H.Pl.doors.find(d=>d.gate==='{g['gate']}'),e=bdEye(H);H.yaw=Math.atan2(D.x-e[0],D.z-e[2]);H.pitch=Math.atan2((D.y||0)+1.6-e[1],Math.hypot(D.x-e[0],D.z-e[2]));LR.site.def.onMouse(LR,2,1);return 1}})()");await K.wait(2500)
  h2=json.loads(await K.Hh("JSON.stringify(SRUN.clipid1.H.bd.cut&&SRUN.clipid1.H.bd.cut.d)"))
  K.check('out of range the seams fade and the cut so far stays on the door; a rescan picks it up again',d0 and d0>.3 and not h['cut'] and abs(h['kept']-d0)<.3 and h2 and h2>=d0-.3,[d0,h,h2])
  await K.G(TRACE)
  done=False
  for _ in range(60):
    await K.wait(2000)
    h=json.loads(await K.Hh(f"(()=>{{const H=SRUN.clipid1.H,c=H.bd.cut;return JSON.stringify({{open:!!H.gates['{g['gate']}'].open,d:c&&c.d}})}})()"))
    if h['open']:done=True;break
  m=json.loads(await K.G(f"JSON.stringify({{open:!!(LR.gates['{g['gate']}']||{{}}).open,cut:!!LR.bd.cut,sc:!!LR.bd.sc}})"))
  await K.G("(()=>{clearInterval(window.__tr);LR.bd.trig=false;return 1})()")
  K.check('holding fire on the seams from a distance cuts the sealed door open on the server; the guest sees it open, the cutter still out',done and m['open'] and not m['cut'] and m['sc'],[h,m])
  # T again: the gun is back
  await K.G("(()=>{LR.site.def.onKey(LR,'KeyT');return 1})()");await K.wait(2000)
  h=json.loads(await K.Hh("JSON.stringify({sc:!!SRUN.clipid1.H.bd.sc})"));m=json.loads(await K.G("JSON.stringify({sc:!!LR.bd.sc})"))
  K.check('T again puts the cutter away, on the server and on the guest\'s screen',not h['sc'] and not m['sc'],[h,m])
  # U at a shut lock sets a breaching charge (it was T)
  c=json.loads(await K.Hh("(()=>{const R=SRUN.clipid1,H=R.H;const s=H.st.find(x=>x.gate&&H.gates[x.gate]&&!H.gates[x.gate].open);R.H.bd.charges=1;return JSON.stringify(s?{i:H.st.indexOf(s)}:null)})()"))
  if c:
    await K.G(f"(()=>{{const H=LR,s=H.st[{c['i']}];H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1}})()");await K.wait(1500)
    await K.G("(()=>{LR.site.def.onKey(LR,'KeyU');return 1})()");await K.wait(1500)
    h=json.loads(await K.Hh("JSON.stringify({charge:!!SRUN.clipid1.H.bd.charge,n:SRUN.clipid1.H.bd.charges,sc:!!SRUN.clipid1.H.bd.sc})"))
    K.check('U at a shut lock sets a breaching charge (T no longer does)',h['charge'] and h['n']==0 and not h['sc'],h)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(4000)
pkit_run(body)
