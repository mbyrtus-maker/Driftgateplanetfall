# Your drone on a boarding the server runs (src/persist/1415_srvdrone.js; Matt, 13 Dec 2026: "I chose a medic drone and it isn't with my on boarding action"). Built from (936_srvruns.js): boarding from a guest's own Assault Bay, through the real galaxy server, no
# host pilot. A guest closes on a crippled hostile escort with companies aboard and presses the boarding key: the solo choice
# comes up on their screen. "Go with them": the server runs the boarding for them (they lead, the server's own pilot not in it),
# they take the helm, the prize screen is the server's on theirs, they scuttle her: the escort sinks on the server, the prize
# money is theirs, their companies home. Then "send companies" at a second escort: the short fight, worked by the server for
# that guest. Ledger exact.
#   python3 tools/tests/persist_srvboard.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SETUP="(()=>{pwCap=()=>12;if(NET.host){const d=damageShip;damageShip=function(e){if(e&&e.rp==='clipid1')return;return d.apply(this,arguments)}}const h=hostile;hostile=function(a,b){if((a==='player'&&b==='varkesh')||(b==='player'&&a==='varkesh'))return true;return h.apply(this,arguments)};return 1})()"
async def body(K):
  await K.Hh(SETUP);await K.Hh("(()=>{const o=bdBoardDone;bdBoardDone=function(x){window.__why=JSON.stringify(x)+(new Error).stack.slice(0,900);return o.apply(this,arguments)};const l=lrLeave;lrLeave=function(){if(SRUN.clipid1&&LR===SRUN.clipid1.H)window.__lv=(new Error).stack.slice(0,900);return l.apply(this,arguments)};return 1})()");await K.G(SETUP);await K.G("(()=>{window.__fl=[];const o=flash;flash=function(m){__fl.push(String(m));return o.apply(this,arguments)};return 1})()")
  await K.undock(3000)
  await K.Hh("(()=>{runAs('clipid1',()=>{bdOwnAll()});return 1})()");await K.G("(()=>{bdLockerAct('d:medic');return 1})()");await K.wait(2500)
  r=json.loads(await K.Hh("JSON.stringify(S.pilots.clipid1.foot.drone)"));K.check('the medic drone picked in flight is the pilot\'s on the server',r=='medic',r)
  gs=await K.G("S.player.sector")
  async def escort():
    return json.loads(await K.Hh("""(()=>{let t,e;runAs('clipid1',()=>{const p=W.player;devLedger(()=>{t=makeEscort('varkesh',W.sid,{})});e=W.ents.find(x=>x.alive&&x.tok===t);if(!e)return;e.st.sCap=0;e.shield=0;e.hull=e.st.hull*.3;e.vx=e.vy=e.vz=0;e.wpnOff=1;
      e.x=p.x+e.st.radius+40;e.y=p.y;e.z=p.z;const x0=e.x,y0=e.y,z0=e.z;const iv=setInterval(()=>{try{if(!e.alive){clearInterval(iv);return}if(!Object.keys(SRUN).length){e.shield=0;e.hull=Math.min(e.hull,e.st.hull*.3)}e.x=x0;e.y=y0;e.z=z0;e.vx=e.vy=e.vz=0}catch(x){}},50)});
      S.pilots.clipid1.troops=4;BRD.g.see=0;BRD.r.see=0;return JSON.stringify({tok:t&&t.id,e:!!e,sec:e&&W.sid})})()"""))
  r=await escort();K.check('a crippled Varkesh escort beside the guest on the server (%s)'%gs,r['e'],r);tok=r['tok']
  await K.wait(3000)
  # alongside her hull (the server hears where the guest is before the choice)
  await K.G("(()=>{S.player.troops=4;const n=srvAsbNear(),p=W.player;if(n){p.vx=p.vy=p.vz=0;p.x=n.t.e.x+n.t.r+40;p.y=n.t.e.y;p.z=n.t.e.z}return 1})()");await K.wait(2500)
  r=json.loads(await K.G("""(()=>{const n=srvAsbNear(),p=W.player;p.vx=p.vy=p.vz=0;const k=asbKey();return JSON.stringify({n:!!n,k,ask:!!(W.bdAsk&&W.bdAsk.srv),coop:!!(W.bdAsk&&W.bdAsk.coop)})})()"""))
  K.check('at her hull the guest gets the solo choice (send or go), no host to join',r['k'] and r['ask'],r)
  await K.G("(()=>{bdAskPick('go');return 1})()");await K.wait(5000)
  print('flashes:',await K.G("JSON.stringify(__fl.slice(-3))"),flush=True)
  s=json.loads(await K.Hh("(()=>{const R=SRUN.clipid1;return JSON.stringify({runs:Object.keys(SRUN),k:R&&R.k,LR:!!LR,real:!!(R&&R.H.mis.real),A:R&&R.H.bd&&R.H.bd.A,troops:S.pilots.clipid1.troops})})()"))
  if not s['runs']:print('ended early:',await K.Hh("String(window.__why)+' LV '+String(window.__lv)"),flush=True)
  g=json.loads(await K.G("(()=>{const H=LR;return JSON.stringify({in:!!H,mirror:!!(H&&H.mirror),lead:!!(H&&H.mis.lead),foes:H&&H.bd?H.bd.foes.length:0,kind:H&&H.mis.kind})})()"))
  K.check('the server runs the boarding for the guest, its own pilot not aboard; the guest\'s four companies go across',s['runs']==['clipid1'] and s['k']=='bd' and s['real'] and not s['LR'] and s['A']==4 and s['troops']==0,s)
  K.check('the guest is aboard, leading, in the boarding copy',g['in'] and g['mirror'] and g['lead'] and g['kind']=='escort',g)
  await K.wait(1500)
  if not await K.G("!!LR"):print('ended early (2):',await K.Hh("String(window.__why)+' LV '+String(window.__lv)"),await K.G("JSON.stringify(__fl.slice(-4))"),flush=True)
  g=json.loads(await K.G("JSON.stringify({foes:LR.bd.foes.length,allies:LR.bd.allies.length})"))
  K.check('the garrison and the guest\'s own squad reach the leader',g['foes']>0 and g['allies']>0,g)
  await K.wait(1500)
  s=json.loads(await K.Hh("(()=>{let d=null;srvIn(SRUN.clipid1,()=>{const D=LR.bd.drone;d=D?{k:D.k,x:D.x,z:D.z,H:[LR.x,LR.z]}:null});return JSON.stringify(d)})()"))
  g=json.loads(await K.G("(()=>{const D=LR&&LR.bd&&LR.bd.drone;return JSON.stringify(D?{k:D.k,x:D.x,z:D.z,tx:D.tx,tz:D.tz,sd:LR.srvDr,hp:D.hp,dst:LR.bd.dst,H:[LR.x,LR.z]}:null)})()"))
  K.check('the medic drone flies in the server\'s boarding',s and s['k']=='medic',s)
  K.check('and it is with the leader on their own screen, where the server has it',g and g['k']=='medic' and abs(g['x']-s['x'])<1 and abs(g['z']-s['z'])<1,[s,g])
  await K.C.keyboard.press('KeyI');await K.wait(800)
  g=json.loads(await K.G("JSON.stringify({p:LR&&LR.panel,el:!!document.getElementById('lrMenu'),txt:((document.getElementById('lrMenu')||{}).textContent||'').slice(0,80),fe:(window.__dgErr||[]).slice(-3)})"))
  K.check('I opens the bag aboard',g['p']=='pgbag',g)
  await K.C.keyboard.press('KeyI');await K.wait(800)
  g=json.loads(await K.G("JSON.stringify({p:LR&&LR.panel})"));K.check('and I closes it again',not g['p'],g)
  await K.G("(()=>{netSend({t:'bdleave'});return 1})()");await K.wait(4000)
pkit_run(body,gfac='halcyon')
