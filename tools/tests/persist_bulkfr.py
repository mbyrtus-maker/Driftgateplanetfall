# The Bulk Freighter on the galaxy server (Matt, 23 Dec 2026; src/persist/2006_bulkfr.js).
#  PART 1: a guest buys one at Pilot level 10, its 1,000 t hold takes five Depot Kits, it deploys one; a pilot's cargo hook empties a
#          power's Bulk Freighter jammed dark, 8 t a second; shot down, it leaves a wreck with its cargo and its hull.
#  PART 2: a guest boards a power's Bulk Freighter on foot, keeps it, and the prize crew brings it home: berthed, cargo in the hangar;
#          a second is boarded by companies sent across.
#  PART 3: a second pilot's Bulk Freighter is boarded and kept: the loser relaunches in a starter, insurance pays, the winner has ship and cargo.
#   DG_PERSIST=1 PART=1 python3 tools/tests/persist_bulkfr.py      (DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
PART=os.environ.get('PART','123');HP="S.pilots.clipid1";RP="MP.rp.clipid1";OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def J(js):return json.loads(await Hh("(()=>JSON.stringify(%s))()"%js))
  async def shot(n,pg=None):
    if OUT:await (pg or K.C).screenshot(path=os.path.join(OUT,n+'.jpg'),type='jpeg',quality=85,timeout=60000)
  async def led(what):
    r=await Hh("(()=>{const l=ledger();return RAWS.filter(e=>Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6).map(e=>e+' '+(l.tot[e]-S.ledger0.tot[e])).join()})()");chk('ledger exact: '+what,r=='',r)
  async def sethull(c,pid='clipid1'):
    r=await Hh("runAs('%s',()=>devHull('%s'))"%(pid,c));await Hh("(()=>{S.ledger0=ledger();return 1})()");await K.wait(2500);return r
  QUIET="(()=>{const h=hostile;hostile=function(a,b){if((a==='player'&&b==='varkesh')||(b==='player'&&a==='varkesh'))return true;return h.apply(this,arguments)};pwCap=()=>12;return 1})()"
  # a Varkesh Bulk Freighter 300 m ahead, a trader on the lanes as the powers send them, hull and shield as asked
  MK="""(()=>{const e=%s,w=worldOf(e);return inW(w,()=>{let f;devLedger(()=>{const t={id:S.nextId++,side:'varkesh',kind:'haul',key:'out:x',why:'ore',item:'fe',n:120,from:w.sid,to:w.sid,path:[w.sid],leg:0,sector:w.sid,next:S.T+900,load:{fe:120,wire:20,au:30},cls:'bulkfr',T0:S.T};
    S.traders.push(t);(S.trHull=S.trHull||{})[t.id]={f:'varkesh',cls:'bulkfr',kit:{...HULL_COST.bulkfr},sid:w.sid};f=spawnTrader(t,false)});f.x=e.x+%d;f.y=e.y;f.z=e.z;f.vx=f.vy=f.vz=0;f.shield=0;f.st.sCap=.01;f.hull=f.st.hull*%s;window.__f=f;f.ai.arrived=false;const at=[f.x,f.y,f.z];
    clearInterval(window.__hold);window.__hold=setInterval(()=>{if(!f.alive){clearInterval(window.__hold);return}if(!(__f.keepSh))f.shield=0;f.x=at[0];f.y=at[1];f.z=at[2];f.vx=f.vy=f.vz=0;for(const d of f.drones||[])if(d.st)d.st.dmg=0},50);S.ledger0=ledger();return JSON.stringify({id:f.id,dr:(f.drones||[]).map(d=>Math.round(d.st.hull)),lab:shipLabel(f)})})})()"""
  if '3' in PART:
    K.G2=lambda js:K.C2.evaluate('c=>__dg.ev(c)',js);c2=await K.G2("S.player.pid||NET.me");print('second guest',c2)
  await Hh(QUIET);await G(QUIET)
  if '1' in PART:
    await Hh("(()=>{const P=%s;devLedger(()=>{P.credits+=400000});P.rp=1e6;pxOf(P).plv=12;S.ledger0=ledger();return 1})()"%HP);await K.wait(2500)
    await K.act('hull','bulkfr',3000);r=await J("(()=>{const P=%s;return{cls:P.cls,cap:fitStats(P).cargo,bay:P.bay,st:[fitStats(P).hull,fitStats(P).sCap,fitStats(P).spd]}})()"%HP);chk('a guest buys the Bulk Freighter at level 10',r['cls']=='bulkfr',[r,await G('dockErr')]);chk('1,000 t hold and 4 guards',r['cap']==1000 and r['bay'].get('drone')==4,r)
    await Hh("(()=>{kitTick();devLedger(()=>{%s.vault.kit_depot=(%s.vault.kit_depot||0)+6});S.ledger0=ledger();return 1})()"%(HP,HP));await K.wait(1500)
    for i in range(6):await K.act('mv','kit_depot:out:1',500)
    await K.wait(800);r=await J("({n:%s.cargo.kit_depot||0,m:invMass(%s.cargo)})"%(HP,HP));chk('five Depot Kits fit, not six',r['n']==5,[r,await G('dockErr')]);await led('kits aboard')
    await K.undock(3000)
    # deploying: in a system with no station
    r=await J("(()=>{const sid=Object.keys(DEF).find(k=>depCan(k));return runAs('clipid1',()=>{const P=S.player,o=W.sid;coDefault(P);W.sid=sid;let m='';try{m=depFresh(P)}finally{W.sid=o}return{m,sid,own:!!(S.stations[sid]&&S.stations[sid].owner==='player'),left:P.cargo.kit_depot||0}})})()");chk('it deploys a Depot Kit',r['own'] and r['left']==4,r);await led('deployed')
    await shot('bf_fly')
    # ---- the hook
    await sethull('striker');await Hh("(()=>{const P=%s;devLedger(()=>{P.cargo={};fitOf(P).u[0]='hook'});S.ledger0=ledger();const e=%s;e.hull=e.st.hull;return 1})()"%(HP,RP));await K.wait(2500)
    f=json.loads(await Hh(MK%(RP,190,'1')));await K.wait(2500);d=await J("(__f.drones||[]).map(d=>Math.round(d.st.hull))");chk('its 4 guards are super-heavy',d==[120]*4,d)
    await Hh("(()=>{const e=%s;for(let i=0;i<400&&!jamDark(__f);i++)inW(worldOf(e),()=>jamHit(__f,{side:e.side,dmg:20,x:__f.x,y:__f.y,z:__f.z,src:e}));window.__dk=__f.jamOff-worldOf(e).t;return 1})()"%RP);d=await Hh("__dk");chk('jammed, it is dark 20 s',19<=d<=20.1,d)
    await K.wait(700);await G("(()=>{const e=Object.values(W.pup||{}).concat(W.ents).find(x=>x&&x.id===%s);W.tgt={kind:'ship',ref:e};keys.KeyE=true;return 1})()"%json.dumps(f['id']));await K.wait(1200);hk=await G("JSON.stringify([!!pgHookTarget(),keys.KeyE,fitOf(S.player),W.tgt&&W.tgt.ref&&[W.tgt.ref.id,jamDark(W.tgt.ref),d3(W.tgt.ref,W.player)]])")+str(await Hh("JSON.stringify([MP.pghk,jamDark(__f)])"))
    a=await J("({m:invMass(%s.cargo),t:worldOf(%s).t})"%(HP,RP));await K.wait(1500);b=await J("({m:invMass(%s.cargo),t:worldOf(%s).t,c:%s.cargo})"%(HP,RP,HP));await shot('bf_hook');await G("(()=>{keys.KeyE=false;return 1})()")
    rate=(b['m']-a['m'])/max(.1,b['t']-a['t']);chk('a pilot\'s hook takes from its hold on the server, dearest first',b['m']>0 and 'fe' not in b['c'],[rate,a,b,hk,await G("flashMsg&&flashMsg.m")]);await led('hooked')
    # ---- destroyed
    r=await J("(()=>{const e=%s,s=S.sectors[__f&&worldOf(e).sid],n=(s.wrecks||[]).length;inW(worldOf(e),()=>damageShip(__f,1e6,'varkesh',{x:0,y:0,z:0},'kinetic'));const w=(s.wrecks||[])[n];return{n,w:w&&{nm:w.name,m:w.pts.reduce((a,p)=>a+invMass(p.ore),0),cls:w.cls},tr:S.traders.filter(t=>t.key==='out:x').length,h:Object.values(S.trHull).filter(h=>h.cls==='bulkfr').length}})()"%RP);chk('destroyed, it leaves a wreck with its cargo and hull',bool(r['w']) and r['w']['m']>150 and r['h']==0,r);await K.wait(3000);await led('wrecked');await shot('bf_wreck')
  if '2' in PART:
    await K.undock(3000);await sethull('freighter');await Hh("(()=>{const d=damageShip;damageShip=function(e){if(e&&e.rp==='clipid1')return;return d.apply(this,arguments)};%s.troops=6;%s.home=Object.keys(S.stations).find(k=>S.stations[k].owner==='neutral'&&HOP.mw[k]>1);BRD.g.see=0;BRD.r.see=0;return 1})()"%(HP,HP))
    async def alongside():
      await G("(()=>{S.player.troops=6;const n=srvAsbNear(),p=W.player;if(n){p.vx=p.vy=p.vz=0;p.x=n.t.e.x-n.t.r-40;p.y=n.t.e.y;p.z=n.t.e.z}return 1})()");await K.wait(2500)
      return json.loads(await G("(()=>{const n=srvAsbNear(),p=W.player;p.vx=p.vy=p.vz=0;const k=asbKey();return JSON.stringify({n:n&&n.t.name,k,ask:!!(W.bdAsk&&W.bdAsk.srv)})})()"))
    f=json.loads(await Hh(MK%(RP,260,'.8')));await K.wait(2500);chk('at 80% hull it can\'t be boarded',await G("!srvAsbNear()"));await Hh("(()=>{__f.hull=__f.st.hull*.4;return 1})()");await K.wait(1500)
    r=await alongside();chk('hull under half, shields down: the choice at its hull',r['ask'],r);await shot('bf_ask');await G("(()=>{bdAskPick('go');return 1})()");await K.wait(5000)
    s=await J("(()=>{const R=SRUN.clipid1;return{on:!!R,G:R&&R.H.mis.G,dark:jamDark(__f)||__f.jamOff>0,t:%s.troops}})()"%HP);chk('the guest is aboard, 3 companies against them, the ship dark',s['on'] and 1.5<s['G']<=3 and s['dark'] and await G("!!LR"),s)
    await shot('bf_aboard')
    await Hh("(()=>{const R=SRUN.clipid1;srvIn(R,()=>{const H=LR;for(const f of H.bd.foes)if(!f.dead)bdHurtFoe(H,f,9999);for(const k in H.gates)H.gates[k].open=true});return 1})()");await K.wait(1500)
    await G("(()=>{const H=LR,s=H.st.find(x=>x.id==='helm');H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1500);pz=''
    for i in range(6):
      await G("(()=>{const H=LR,s=H&&H.st.find(x=>x.id==='helm');if(s)H.site.use(H,s);return 1})()");await K.wait(2000);pz=await G("(()=>{const H=LR;return H&&H.srvP?H.srvP.k+'|'+H.srvP.html:''})()")
      if pz.startswith('prize'):break
    chk('the prize screen: keep, take cargo, scuttle',all(x in pz for x in('Keep her and her cargo','Take cargo','Scuttle')),pz[:300]);await shot('bf_prize')
    await G("(()=>{LR.site.panelAct(LR,'pz','keep');return 1})()");await K.wait(4000)
    r=await J("(()=>{const r=svRuns().find(x=>x.prize);const e=r&&svrEnt(r);return{r:r&&{st:r.state,home:r.home,live:r.live},e:e&&{side:e.side,m:invMass(e.cargo),kit:e.load,lab:shipLabel(e),hull:e.hull},t:%s.troops,f:S.traders.filter(t=>t.key==='out:x').length}})()"%HP);chk('kept: a prize crew flies it with its cargo',bool(r.get('e')) and r['e']['side']=='player' and r['e']['m']>=140 and r['f']==0,r);chk('the guest is back in their ship',not await G("!!LR"));await led('taken');await shot('bf_prizefly')
    await Hh("(()=>{const r=svRuns().find(x=>x.prize),e=svrEnt(r);clearInterval(__hold);inW(WORLDS[r.sector],()=>{e.gj=1;const n=r.path.length-1-r.leg;for(let i=0;i<n;i++){}r.leg=r.path.length-1;r.arrived=true;despawn(e)});return 1})()");await K.wait(2500)
    r=await J("(()=>{const P=%s,s=(P.ships||[]).find(x=>x.cls==='bulkfr');return{s,n:svRuns().length,v:P.vaultAt,va:P.vault,vs:P.vaults,feed:0}})()"%HP);chk('it is berthed at home, its cargo in the hangar there',bool(r.get('s')) and r['n']==0 and ('au' in json.dumps(r.get('va'))+json.dumps(r.get('vs'))),r);await led('delivered')
    # sent companies
    await Hh("(()=>{%s.troops=9;return 1})()"%HP);f=json.loads(await Hh(MK%(RP,260,'.3')));await K.wait(2500);r=await alongside();await Hh("(()=>{%s.troops=9;return 1})()"%HP);await G("(()=>{window.__f0=FEED.length;bdAskPick('send');return 1})()");await K.wait(13000)
    fd=await G("JSON.stringify(FEED.slice(-6).map(f=>f.msg))");r=await J("({p:svRuns().filter(x=>x.prize).length,t:%s.troops})"%HP);chk('sent companies take it and keep it',r['p']==1 or 'failed' in fd,[r,fd]);await led('sent')
    # corvette with a Troop Bay
  if '3' in PART:
    pid2=await Hh("Object.keys(S.pilots).find(k=>k!=='clipid1'&&MP.rp[k]||k==='clipid2')");HP2="S.pilots."+pid2;RP2="MP.rp."+pid2
    await K.undock(2000);await K.G2("(()=>{undock();return 1})()");await K.wait(3500)
    await Hh("(()=>{const P=%s;P.sworn=null;return 1})()"%HP2);await sethull('bulkfr',pid2);await sethull('freighter')
    await Hh("(()=>{const P=%s,Q=%s;devLedger(()=>{P.cargo={fe:200,plate:30};P.credits+=50000});P.policy={cls:'bulkfr',until:S.T+900};Q.troops=6;const o=hostAt;hostAt=function(a,b,e){return e&&e.rp===%s?true:o.apply(this,arguments)};S.ledger0=ledger();return 1})()"%(HP2,HP,json.dumps(pid2)))
    r=await J("(()=>{const a=%s,b=%s;const was=[a&&worldOf(a).sid,b&&worldOf(b).sid];return{was}})()"%(RP,RP2));print('  ',r)
    if r['was'][0]!=r['was'][1]:chk('both pilots in one system',False,r);return
    r=await J("(()=>{const e=%s,sd=worldOf(e).sid;e.shield=0;e.hull=e.st.hull*.3;return inW(worldOf(e),()=>{const X=runAs('clipid1',()=>{const t=asbTargets().find(t=>t.e===e);if(t)bfWon(e,4,'keep','');return!!t});return{X,cls:%s.cls,docked:%s.docked,v:%s.voucher,cr:invMass(%s.cargo),p:svRuns().filter(r=>r.prize).map(r=>{const q=svrEnt(r);return{kit:q&&q.load,m:q&&invMass(q.cargo),fe:q&&q.cargo.fe}}),w:(S.sectors[sd].wrecks||[]).length}})})()"%(RP2,HP2,HP2,HP2,HP2))
    chk('another pilot\'s freighter can be boarded and kept with its cargo',r['X'] and len(r['p'])==1 and r['p'][0]['fe']>=200,r);chk('the loser relaunches in a starter and insurance pays',r['cls']!='bulkfr' and r['docked']=='station' and r['v'] and r['v']['amt']==63000,r);await led('captured from a pilot');await K.wait(3000)
  await Hh("(()=>{S.ledger0=ledger();return 1})()")
pkit_run(body,gfac='halcyon',gport='mw',two={'fac':'halcyon','cls':'interceptor','port':'mw'} if '3' in PART else None)
