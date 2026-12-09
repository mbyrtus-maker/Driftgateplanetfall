# Server-run on-foot runs, stage 4 (936_srvruns.js): boarding from a guest's own Assault Bay, through the real galaxy server, no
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
  # the garrison put down on the server; the leader walks to the helm and takes it
  await K.Hh("(()=>{const R=SRUN.clipid1;srvIn(R,()=>{const H=LR;for(const f of H.bd.foes)if(!f.dead)bdHurtFoe(H,f,9999);for(const k in H.gates)H.gates[k].open=true});return 1})()");await K.wait(1500)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.id==='helm');H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1500)
  cr=json.loads(await K.Hh("JSON.stringify({g:S.pilots.clipid1.credits})"))
  pz=''
  for i in range(6):
    if not await K.G("!!LR"):
      print('guest out:',await K.Hh("String(window.__why)+' LV '+String(window.__lv)"),await K.G("JSON.stringify(FEED.slice(-4).map(f=>f.msg))"),await K.Hh("JSON.stringify({runs:Object.keys(SRUN)})"),flush=True);break
    await K.G("(()=>{const H=LR,s=H.st.find(x=>x.id==='helm');H.site.use(H,s);return 1})()");await K.wait(2000)
    print('helm',i,await K.Hh("(()=>{const R=SRUN.clipid1;return R?JSON.stringify({p:R.panel,msg:R.H.bd.msg,x:R.H.x,z:R.H.z,room:R.H.room,end:R.H.bd.end||null}):'none'})()"),flush=True)
    pz=await K.G("(()=>{const H=LR;return H&&H.srvP?H.srvP.k+'|'+H.panel:''})()")
    if pz.startswith('prize'):break
  srvp=await K.Hh("(()=>{const R=SRUN.clipid1;return R?String(R.panel)+'|'+(R.H.bd.msg||''):'none'})()")
  K.check('at the helm: the server\'s prize screen on the guest\'s (keep or scuttle)',pz.startswith('prize'),{'guest':pz,'server':srvp})
  await K.G("(()=>{LR.site.panelAct(LR,'pz','scuttle');return 1})()");await K.wait(5000)
  r=json.loads(await K.Hh(f"(()=>{{const t=(S.frigates||[]).find(x=>x.id==={tok});return JSON.stringify({{runs:Object.keys(SRUN),tok:t?{{hull:t.hull,dead:!!t.dead}}:null,g:S.pilots.clipid1.credits,troops:S.pilots.clipid1.troops}})}})()"))
  g=json.loads(await K.G("JSON.stringify({LR:!!LR,bdOn:!!W.bdOn,feed:FEED.slice(-3).map(f=>f.msg)})"))
  K.check('scuttled: the escort is gone on the server, the prize money the guest\'s, their companies home, the guest back in their ship',r['runs']==[] and r['tok'] is None and r['g']>=cr['g'] and r['troops']>0 and not g['LR'] and not g['bdOn'],{**r,**g,'before':cr})
  # send the companies at a second escort: the short fight, for this guest, on the server
  r=await escort();K.check('a second crippled escort',r['e'],r)
  await K.wait(3000)
  await K.G("(()=>{S.player.troops=4;const n=srvAsbNear(),p=W.player;if(n){p.vx=p.vy=p.vz=0;p.x=n.t.e.x+n.t.r+40;p.y=n.t.e.y;p.z=n.t.e.z;window.__pz=[p.x,p.y,p.z]}window.__f0=FEED.length;return 1})()");await K.wait(2500)
  r=json.loads(await K.G("""(()=>{const p=W.player;p.vx=p.vy=p.vz=0;const k=asbKey();const a=!!(W.bdAsk&&W.bdAsk.srv);bdAskPick('send');return JSON.stringify({k,a})})()"""))
  await K.wait(2000)
  s=json.loads(await K.Hh("JSON.stringify({sent:!!SASB.clipid1,troops:S.pilots.clipid1.troops})"))
  K.check('"send companies": the server runs the guest\'s short fight',r['a'] and s['sent'] and s['troops']==0,{**r,**s,'fl':json.loads(await K.G("JSON.stringify(__fl.slice(-3))"))})
  await K.wait(int(1000*float(await K.Hh("ASB.fight")))+4000)
  r=json.loads(await K.Hh(f"JSON.stringify({{sent:!!SASB.clipid1,alive:!!(S.frigates||[]).find(x=>x.id==={r and 0 or 0})}})"))
  g=json.loads(await K.G("JSON.stringify(FEED.slice(__f0).map(f=>f.msg))"))
  K.check('the fight ends on the server and the guest hears how it went',not r['sent'] and any(('took' in m) or ('failed' in m) for m in g),{**r,'feed':g})
pkit_run(body,gfac='halcyon')
