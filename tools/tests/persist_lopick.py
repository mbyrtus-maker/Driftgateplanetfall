# A guest through the real galaxy server (pkit.py): the loadout before a fight on foot (src/persist/1412_lopick.js; Matt,
# 13 Dec 2026: "Have the load out screen pop up prior so that people that forgot can quickly choose their loadout and then hop
# in"). Beside a wreck, F (asbKey) opens the Loadout over the game and the server starts nothing; a weapon picked on it reaches
# the server's pilot; Esc calls it off (no run); F again and Enter goes in (the server runs the walk, the guest leads it, with the
# weapon picked); with the screen turned off the guest goes straight in. Ledger exact.
#   python3 tools/tests/persist_lopick.py     (build test/index.html first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
WRECK="""(pid=>{let w=null;runAs(pid,()=>{let t;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);w=makeWreck(e);e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)});S.ledger0=ledger();return JSON.stringify(w?{id:w.id,x:w.x,y:w.y,z:w.z,R:w.R,sid:S.pilots[pid].sector}:null)})"""
SHOT=os.environ.get('LPK_SHOT')
async def body(K):
  await K.G("(()=>{window.__dgLoPickOn=1;if(S.player.docked){dockTab='home';undock()}return 1})()")
  await K.wait(4000)
  await K.Hh("(()=>{runAs('clipid1',()=>bdOwnAll());return 1})()");await K.G("(()=>{bdOwnAll();return 1})()")
  w=json.loads(await K.Hh(WRECK+"('clipid1')"));print('wreck',w,flush=True)
  await K.wait(3000)
  async def beside():
    return json.loads(await K.G(f"""(()=>{{const p=W.player;p.x={w['x']}+{w['R']}+60;p.y={w['y']};p.z={w['z']};p.vx=p.vy=p.vz=0;return JSON.stringify({{near:wkNearWreck()}})}})()"""))
  await K.wait(2000);r=await beside();K.check('beside the wreck, the guest sees it can go in',r['near'] and r['near'].get('wr'),r)
  await K.wait(1200)
  await K.G("(()=>{asbKey();return 1})()");await K.wait(2500)
  g=json.loads(await K.G("JSON.stringify({open:!!(LPK.m&&LPK.el&&LPK.el.offsetHeight>0),goVis:(()=>{const b=LPK.el&&LPK.el.querySelector('[data-lpk=go]');if(!b)return false;const r=b.getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0})(),title:LPK.el?LPK.el.querySelector('.c-title').textContent:'',btn:LPK.el?LPK.el.querySelectorAll('[data-lpk=lo]').length:0,LR:!!LR,wpn:bdFoot().wpn})"))
  s=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN)})"))
  K.check('F at the wreck opens the loadout over the game (Go in on screen), and the server starts nothing yet',g['open'] and g['goVis'] and 'wreck' in g['title'] and g['btn']>5 and not g['LR'] and s['runs']==[],[g,s])
  if SHOT:await K.C.screenshot(path=SHOT)
  await K.G("(()=>{const p=W.player;p.vx=120;p.vz=-80;window.__p0=[p.x,p.z];return 1})()")
  await K.C.keyboard.down('KeyW');await K.wait(1500);await K.C.keyboard.up('KeyW')
  r=json.loads(await K.G("(()=>{const p=W.player;return JSON.stringify({v:Math.hypot(p.vx,p.vy,p.vz),d:Math.hypot(p.x-__p0[0],p.z-__p0[1]),open:!!LPK.m})})()"))
  K.check('while the screen is open the ship holds still, even with W held',r['v']<1 and r['d']<2 and r['open'],r)
  # pick another weapon on the screen (a real click): it reaches the server's pilot
  nw=json.loads(await K.G("JSON.stringify(BRD.wpnOrder.find(k=>k!==bdFoot().wpn))"))
  await K.C.click(f'#lpkPick [data-lpk="lo"][data-arg="w:{nw}"]');await K.wait(2000)
  h=json.loads(await K.Hh("JSON.stringify(S.pilots.clipid1.foot.wpn)"))
  g=json.loads(await K.G("JSON.stringify({wpn:bdFoot().wpn,open:!!LPK.m})"))
  K.check('a weapon picked on the screen is the pilot\'s on the server too, and the screen stays open',h==nw and g['wpn']==nw and g['open'],[nw,h,g])
  # Esc: called off
  await K.C.keyboard.press('Escape');await K.wait(2500)
  g=json.loads(await K.G("JSON.stringify({open:!!LPK.m,shown:!!(LPK.el&&LPK.el.offsetHeight>0),LR:!!LR})"));s=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN)})"))
  K.check('Esc calls it off: no run, the screen gone, the guest stays in its ship',not g['open'] and not g['shown'] and not g['LR'] and s['runs']==[],[g,s])
  # F again, Enter: in
  await beside();await K.wait(800)
  await K.G("(()=>{asbKey();return 1})()");await K.wait(1500)
  await K.C.keyboard.press('Enter');await K.wait(5000)
  g=json.loads(await K.G("JSON.stringify({open:!!LPK.m,LR:!!LR,lead:!!(LR&&LR.mis&&LR.mis.lead)})"));s=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN),wpn:SRUN.clipid1?(()=>{let v;srvIn(SRUN.clipid1,()=>{v=bdFoot().wpn});return v})():null})"))
  K.check('Enter goes in: the server runs the walk with the weapon picked, the guest leads it',not g['open'] and g['LR'] and g['lead'] and s['runs']==['clipid1'] and s['wpn']==nw,[g,s])
  # out, then the screen off: straight in
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(4000)
  s=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN)})"));K.check('out the way in',s['runs']==[],s)
  await K.G("(()=>{lpkPref(false);return 1})()")
  await beside();await K.wait(800)
  await K.G("(()=>{asbKey();return 1})()");await K.wait(4000)
  g=json.loads(await K.G("JSON.stringify({open:!!LPK.m,LR:!!LR})"));s=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN)})"))
  K.check('with the screen turned off, F goes straight in',not g['open'] and g['LR'] and s['runs']==['clipid1'],[g,s])
  await K.G("(()=>{lpkPref(true);const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(4000)
  # what each way in counts as (a fight on foot or not)
  r=json.loads(await K.G("""JSON.stringify([lpkWhat({t:'srbd',k:'bd'}),lpkWhat({t:'srbd',k:'asb'}),lpkWhat({t:'srun',k:'door',a:'sabgo'}),lpkWhat({t:'srun',k:'acc',a:'accway'}),lpkWhat({t:'qbask'}),lpkWhat({t:'srun',k:'mys',how:'free'}),lpkWhat({t:'srun',k:'pw'}),lpkWhat({t:'act',act:'bdlo'})])"""))
  K.check('boarding, service-door runs, the Queen and the rescue ask; sending companies, the door\'s way through, a drop zone from flight and dock actions don\'t',
    r[0] and not r[1] and r[2] and not r[3] and r[4] and r[5] and not r[6] and not r[7],r)
if __name__=="__main__":pkit_run(body)
