# Ruins and wrecks music (1130_ruinmusic.js; Matt, 12 Dec 2026), through the real galaxy server: a guest beside a battle wreck goes
# in (the server runs the walk for them); on their screen the ruins track is the one wanted, loads from ../music/ and fades in;
# a vault-hunt ship still wants the vault track, a heist and a stealth run theirs; out of the wreck the space music is back and
# the ruins track fades out.
#   python3 tools/tests/persist_ruinmusic.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
WRECK="""(pid=>{let w=null;runAs(pid,()=>{let t;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);w=makeWreck(e);e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)});S.ledger0=ledger();return JSON.stringify(w?{id:w.id,x:w.x,y:w.y,z:w.z,R:w.R}:null)})"""
async def body(K):
  f=os.path.join(ROOT,'music','ruins.mp3');K.check('music/ruins.mp3 is there',os.path.exists(f) and os.path.getsize(f)>500000)
  await K.G("(()=>{AU.on.music=true;if(S.player.docked){dockTab='home';undock()}return 1})()")
  await K.wait(4000)
  r=json.loads(await K.G("(()=>{const k0=musKey(),f=M=>{const o=LR;LR={mis:M};const r=musKey();LR=o;return r};const h=(S.hunts||[])[0];return JSON.stringify({k0,wr:f({wreck:1,tgt:{wr:1}}),ru:f({wreck:1,tgt:{ru:-1}}),hunt:h?f({wreck:1,tgt:{ru:h.ru}}):'none',hs:f({stealth:1,hs:{what:'x'}}),st:f({stealth:1,sab:{}})})})()"))
  K.check('by mission: a wreck or ruin walk the ruins track, a hunt ship still the vault track, heists and stealth theirs',
    r['wr']=='ruins' and r['ru']=='ruins' and r['hunt']=='vault' and r['hs']=='heist' and r['st']=='stealth' and r['k0']!='ruins',r)
  w=json.loads(await K.Hh(WRECK+"('clipid1')"));await K.wait(3000)
  r=json.loads(await K.G(f"""(()=>{{const p=W.player;p.x={w['x']}+{w['R']}+60;p.y={w['y']};p.z={w['z']};p.vx=p.vy=p.vz=0;return JSON.stringify({{near:wkNearWreck()}})}})()"""))
  K.check('beside its wreck, the guest can go in',r['near'] and r['near'].get('wr'),r)
  await K.wait(1500);await K.G("(()=>{asbKey();return 1})()");await K.wait(5000)
  g=json.loads(await K.G("JSON.stringify({in:!!LR,mirror:!!(LR&&LR.mirror),k:musKey()})"))
  K.check('inside (run by the server), the ruins track is wanted',g['in'] and g['mirror'] and g['k']=='ruins',g)
  await K.wait(6000)
  r=json.loads(await K.G("(()=>{const a=MZ.el.ruins;return JSON.stringify({el:!!a,bad:!!MZ.bad.ruins,src:a&&a.src.split('/').slice(-2).join('/'),dur:a&&a.duration,playing:a&&!a.paused,v:a&&a._v,bd:!!AU.bdMus})})()"))
  K.check('it loads from ../music/ and fades in',r['el'] and not r['bad'] and r['src']=='music/ruins.mp3' and (r['dur'] or 0)>60 and r['playing'] and r['v']>0,r)
  await K.Hh("(()=>{const R=SRUN.clipid1;srvIn(R,()=>{for(const f of LR.bd.foes)if(!f.dead)bdHurtFoe(LR,f,9999)});return 1})()")
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(6000)
  r=json.loads(await K.G("(()=>{const a=MZ.el.ruins;return JSON.stringify({LR:!!LR,k:musKey(),v:a._v})})()"))
  K.check('out of the wreck the space music is wanted again and the ruins track fades out',not r['LR'] and r['k']!='ruins' and r['v']<.05,r)
pkit_run(body)
