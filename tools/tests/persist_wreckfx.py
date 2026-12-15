# Wreck walks on the galaxy server (1571_wreckfx.js; Matt, 14 Dec 2026: "music defaulted to boarding music not ancient mystery and
# torch isn't making sound" / "E for peek isn't working"). A guest walks a battle wreck run by the server: the ruins track is wanted
# and plays, the boarding clip never does (even with the ruins track marked failed, which is then tried again); an interrupted
# play() no longer marks a track failed; Q and E lean the eye; the torch, cutting on the server, is heard on the guest's screen.
#   python3 tools/tests/persist_wreckfx.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
WRECK="""(pid=>{let w=null;runAs(pid,()=>{let t;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);w=makeWreck(e);e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)});S.ledger0=ledger();return JSON.stringify(w?{id:w.id,x:w.x,y:w.y,z:w.z,R:w.R,sid:S.pilots[pid].sector}:null)})"""
TRACE="""(()=>{const H=LR,B=H.bd;window.__tr=setInterval(()=>{try{const c=B.cut;if(!c||!LR)return;const p=bdCutAt(c,c.d+.1),D=c.D,wx=c.ns?D.x+p[0]:D.x+c.sd*.12,wz=c.ns?D.z+c.sd*.12:D.z+p[0],wy=D.y+p[1],e=bdEye(H),dx=wx-e[0],dy=wy-e[1],dz=wz-e[2];H.yaw=Math.atan2(dx,dz);H.pitch=Math.asin(dy/Math.hypot(dx,dy,dz));B.trig=true}catch(x){}},16);return 1})()"""
async def body(K):
  await K.G("(()=>{AU.on.music=true;AU.on.bmus=true;if(S.player.docked){dockTab='home';undock()}return 1})()");await K.wait(4000)
  w=json.loads(await K.Hh(WRECK+"('clipid1')"));await K.wait(3000)
  await K.G(f"(()=>{{const p=W.player;p.x={w['x']}+{w['R']}+60;p.y={w['y']};p.z={w['z']};p.vx=p.vy=p.vz=0;return 1}})()");await K.wait(1500)
  await K.G("(()=>{asbKey();return 1})()");await K.wait(8000)
  r=json.loads(await K.G("(()=>{const H=LR,a=MZ.el.ruins;return JSON.stringify({in:!!H,lead:!!(H&&H.mis&&H.mis.lead),k:musKey(),bad:!!MZ.bad.ruins,playing:!!(a&&!a.paused),v:a&&a._v,bd:!!AU.bdMus,bmus:AU.on.bmus})})()"))
  K.check('inside the wreck on the server, the ruins track plays and no boarding clip',r['in'] and r['lead'] and r['k']=='ruins' and not r['bad'] and r['playing'] and r['v']>0 and not r['bd'] and r['bmus'] is True,r)
  await K.G("(()=>{const a=MZ.el.ruins;a.pause();a.play();a.pause();return 1})()");await K.wait(2500)
  r=json.loads(await K.G("JSON.stringify({bad:!!MZ.bad.ruins,k:musKey(),playing:!MZ.el.ruins.paused})"))
  K.check('an interrupted play() does not mark the track failed; it plays on',not r['bad'] and r['k']=='ruins' and r['playing'],r)
  await K.G("(()=>{WFX.retry=3;MZ.bad.ruins=1;return 1})()");await K.wait(1500)
  r=json.loads(await K.G("JSON.stringify({bad:!!MZ.bad.ruins,bd:!!AU.bdMus})"))
  K.check('with the ruins track failed, still no boarding clip in a wreck',r['bad'] and not r['bd'],r)
  await K.wait(6000)
  r=json.loads(await K.G("(()=>{const a=MZ.el.ruins;return JSON.stringify({bad:!!MZ.bad.ruins,el:!!a,playing:!!(a&&!a.paused),k:musKey(),bd:!!AU.bdMus})})()"))
  K.check('the failed track is tried again and plays',not r['bad'] and r['el'] and r['playing'] and r['k']=='ruins' and not r['bd'],r)
  await K.G("(()=>{WFX.retry=20;return 1})()")
  await K.C.keyboard.down('e');await K.wait(700)
  e=json.loads(await K.G("JSON.stringify({lean:LR.bd.lean,ex:Math.hypot(LR.ex,LR.ez)})"))
  await K.C.keyboard.up('e');await K.C.keyboard.down('q');await K.wait(700)
  q=json.loads(await K.G("JSON.stringify({lean:LR.bd.lean,ex:Math.hypot(LR.ex,LR.ez)})"))
  await K.C.keyboard.up('q')
  K.check('E and Q lean the eye right and left',e['lean']>.9 and e['ex']>.3 and q['lean']<-.9 and q['ex']>.3,[e,q])
  # Matt's boarding hung in a planet's air: the planet key (E) took the key from the walk
  await K.G("(()=>{window.__pf=[pfIn,pfSurf];pfIn=()=>true;pfSurf=()=>true;window.__a2=0;const o=netSend;window.__ns=o;netSend=function(m){if(m&&m.t==='a2key')window.__a2++;return o.apply(this,arguments)};return 1})()")
  await K.C.keyboard.down('e');await K.wait(700)
  e=json.loads(await K.G("JSON.stringify({lean:LR.bd.lean,a2:window.__a2})"))
  await K.C.keyboard.up('e');await K.wait(300)
  await K.G("(()=>{[pfIn,pfSurf]=window.__pf;netSend=window.__ns;return 1})()")
  K.check('in a planet\'s air, E on foot still peeks and sends no planet key to the server',e['lean']>.9 and e['a2']==0,e)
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
<<<<<<< HEAD
  # the seam cutter (1713_seamcutter.js): T draws it, the right mouse scans the door, then its seams are the cut
  await K.G(f"(()=>{{const H=LR,D=H.Pl.doors.find(d=>d.gate==='{g['gate']}'),e=bdEye(H);H.yaw=Math.atan2(D.x-e[0],D.z-e[2]);H.pitch=Math.atan2((D.y||0)+1.3-e[1],Math.hypot(D.x-e[0],D.z-e[2]));LR.site.def.onMouse(LR,2,1);return 1}})()");await K.wait(2000)
=======
  # the seam cutter (1709_seamcutter.js): T draws it, the right mouse scans the door, then its seams are the cut
  await K.G(f"(()=>{{const H=LR,D=H.Pl.doors.find(d=>d.gate==='{g['gate']}'),e=bdEye(H);H.yaw=Math.atan2(D.x-e[0],D.z-e[2]);H.pitch=Math.atan2((D.y||0)+1.3-e[1],Math.hypot(D.x-e[0],D.z-e[2]));return 1}})()");await K.wait(1200);await K.G("(()=>{LR.site.def.onMouse(LR,2,1);return 1})()");await K.wait(2000)
>>>>>>> 0850e54 (Seam cutter: steadier beam and sound on the pilot's screen, a little more give at range, the jamb no longer hides the seam; FPR arms hook)
  h=json.loads(await K.Hh("(()=>{const c=SRUN.clipid1.H.bd.cut;return JSON.stringify(c?{id:c.id,len:c.len}:null)})()"))
  m=json.loads(await K.G("(()=>{const c=LR.bd.cut;return JSON.stringify(c?{id:c.id,len:c.len,pts:c.P.length,d:c.d}:null)})()"))
  K.check('T lights the torch on the server, and the guest\'s screen has the cut: the same door, the same marked line (the frame of a sealed door)',bool(h) and bool(m) and m['id']==h['id']==g['gate'] and abs(m['len']-h['len'])<1e-6 and m['pts']==4,[h,m])
  t0=json.loads(await K.G("JSON.stringify(BD_SND.torch||0)"))
  await K.G(TRACE)
  done=False
  for _ in range(60):
    await K.wait(2000)
    h=json.loads(await K.Hh(f"(()=>{{const H=SRUN.clipid1.H,c=H.bd.cut;return JSON.stringify({{open:!!H.gates['{g['gate']}'].open,d:c&&c.d}})}})()"))
    if h['open']:done=True;break
    if 'ts' not in dir():ts=json.loads(await K.G("JSON.stringify({n:(BD_SND.torch||0),last:PF_TOR.last,now:performance.now()/1000,loop:!!PF_TOR.L})"))
  m=json.loads(await K.G(f"JSON.stringify({{open:!!(LR.gates['{g['gate']}']||{{}}).open,cut:!!LR.bd.cut}})"))
  await K.G("(()=>{clearInterval(window.__tr);LR.bd.trig=false;return 1})()")
  K.check('the torch is heard on the guest\'s screen while it cuts (Matt\'s welding loop)',done and ts['n']-t0>=1 and ts['now']-ts['last']<1 and ts['loop'],[t0,ts])
  await K.G("(()=>{clearInterval(window.__tr);LR.bd.trig=false;return 1})()")
  # the two 404s the test page gives as it loads (every persist test has them, from the local web server) are not this test's
  K.errs[:]=[e for e in K.errs if '404 (File not found)' not in e]
pkit_run(body)
