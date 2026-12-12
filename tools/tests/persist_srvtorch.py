# The torch on a server-run walk (936_srvruns.js; Matt, 12 Dec 2026: "I failed the hack, the alarm is off, I've pulled the torch
# out but cannot hack the door"). A guest walks a battle wreck on the galaxy server, fails a door's hack (the alarm seals the
# doors: torch only), lights the torch (T, worked by the server) and sees the cut on their own screen: the marked line, which
# door, how far along. Holding fire and tracing the line they see cuts the door open on the server. Ledger exact.
#   python3 tools/tests/persist_srvtorch.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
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
  h=json.loads(await K.Hh("(()=>{const c=SRUN.clipid1.H.bd.cut;return JSON.stringify(c?{id:c.id,len:c.len}:null)})()"))
  m=json.loads(await K.G("(()=>{const c=LR.bd.cut;return JSON.stringify(c?{id:c.id,len:c.len,pts:c.P.length,d:c.d}:null)})()"))
  K.check('T lights the torch on the server, and the guest\'s screen has the cut: the same door, the same marked line (the frame of a sealed door)',bool(h) and bool(m) and m['id']==h['id']==g['gate'] and abs(m['len']-h['len'])<1e-6 and m['pts']==4,[h,m])
  await K.G(TRACE)
  done=False
  for _ in range(60):
    await K.wait(2000)
    h=json.loads(await K.Hh(f"(()=>{{const H=SRUN.clipid1.H,c=H.bd.cut;return JSON.stringify({{open:!!H.gates['{g['gate']}'].open,d:c&&c.d}})}})()"))
    if h['open']:done=True;break
  m=json.loads(await K.G(f"JSON.stringify({{open:!!(LR.gates['{g['gate']}']||{{}}).open,cut:!!LR.bd.cut}})"))
  await K.G("(()=>{clearInterval(window.__tr);LR.bd.trig=false;return 1})()")
  K.check('tracing the line on the guest\'s screen cuts the sealed door open on the server; the guest sees it open, the torch out',done and m['open'] and not m['cut'],[h,m])
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(4000)
pkit_run(body)
