# Vaulting lowers the gun (1436_vaultgun.js; Matt, 13 Dec 2026), through the real galaxy server: a guest goes into a wreck the
# server runs for them (debris lines forced into the layout), stands at the debris and presses Space: the vault runs on the guest's
# own screen, the gun and hands drop out of view (gone while over), come back up after landing, and the guest ends on the far side,
# with the server's copy of the body following. Saves screenshots with DG_OUT=<folder>.
#   python3 tools/tests/persist_vaultgun.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
WRECK="""(pid=>{let w=null;runAs(pid,()=>{let t;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);w=makeWreck(e);e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)});S.ledger0=ledger();return JSON.stringify(w?{id:w.id,x:w.x,y:w.y,z:w.z,R:w.R,sid:S.pilots[pid].sector}:null)})"""
async def body(K):
  G=K.G
  await G("(()=>{if(S.player.docked){dockTab='home';undock()}return 1})()");await K.wait(4000)
  await K.Hh("(()=>{WT.force='all';return 1})()");await G("(()=>{WT.force='all';return 1})()")
  w=json.loads(await K.Hh(WRECK+"('clipid1')"));await K.wait(3000)
  await G(f"(()=>{{const p=W.player;p.x={w['x']}+{w['R']}+60;p.y={w['y']};p.z={w['z']};p.vx=p.vy=p.vz=0;return 1}})()");await K.wait(1500)
  await G("(()=>{asbKey();return 1})()");await K.wait(6000)
  r=json.loads(await G("(()=>{const H=LR;return JSON.stringify({in:!!H,mirror:!!(H&&H.mirror),v:H&&H.Pl&&(H.Pl.vaults||[]).length})})()"))
  K.check('the guest is inside a wreck the server runs, with a debris line to vault',r['in'] and r['mirror'] and r['v']>0,r)
  if not r['v']:return
  await K.Hh("(()=>{const R=SRUN.clipid1;srvIn(R,()=>{for(const f of LR.bd.foes)if(!f.dead)bdHurtFoe(LR,f,9999)});return 1})()")
  r=json.loads(await G("(()=>{const H=LR,v=H.Pl.vaults[0];H.x=(v.x0+v.x1)/2;H.z=v.z1+1.2;H.y=v.y;H.room=v.room;ptFace(H,H.x,v.z0-3);H.bd.holA=0;return JSON.stringify({near:!!wtVaultNear(H),z1:v.z1,z0:v.z0})})()"))
  K.check('at the debris, facing it, the guest can vault',r['near'],r)
  z0=r['z0']
  await K.wait(1500)
  if OUT:os.makedirs(OUT,exist_ok=True);await K.C.screenshot(path=OUT+'/0_before.png')
  await G("(()=>{LR.site.def.onKey(LR,'Space');window.__vk=[];const H=LR,t0=H.vlt&&H.vlt.t0,f=()=>{if(window.__vk.length<200&&t0!=null){try{window.__vk.push([+(W.t-t0).toFixed(2),+vgunK(H,W.t).toFixed(2),!!H.vlt,LR===H,+H.z.toFixed(2)])}catch(e){window.__vk.push(String(e))}requestAnimationFrame(f)}};requestAnimationFrame(f);return 1})()")
  shots=[]
  for i in range(6):
    await K.wait(150)
    if OUT:await K.C.screenshot(path=f'{OUT}/{i+1}_vault.png')
  # the guest's screen may draw only a few frames a second under test load: wait on the game's own clock, not the wall's
  await K.C.wait_for_function("__dg.ev('!!LR&&!LR.vlt&&window.__vk&&window.__vk.length&&window.__vk[window.__vk.length-1][0]>1.3')",timeout=60000)
  r=json.loads(await G("(()=>{const H=LR;return JSON.stringify({z:H.z,vlt:!!H.vlt,vg:!!H._vgun,k:window.__vk||[]})})()"))
  ks=r['k'];ks=[x[:3] for x in ks if isinstance(x,list)];over=[k for t,k,v in ks if v]
  K.check('Space vaulted the guest over the debris to the far side',r['z']<z0 and not r['vlt'],{'z':r['z'],'z0':z0})
  K.check('the gun goes down as the vault starts, is out of view while over, and comes back up after landing',
          len(ks)>5 and any(0<k<.98 for t,k,v in ks if v and t<.25) and any(k>=.98 for k in over) and ks[-1][1]==0 and any(0<k<.98 for t,k,v in ks if not v),ks[::3])
  await K.wait(1500)
  h=json.loads(await K.Hh("JSON.stringify({z:SRUN.clipid1.H.z})"))
  K.check("the server's copy of the body is on the far side too",h['z']<z0,h)
  if OUT:await K.C.screenshot(path=OUT+'/9_after.png')
pkit_run(body)
