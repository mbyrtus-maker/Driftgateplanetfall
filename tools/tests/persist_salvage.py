# Salvage on the galaxy server (Matt, 23 Dec 2026; src/persist/1997_ecships.js, 2000_salvage.js). A guest buys a Salvage ship with its
# standard gear, cuts a wreck with the mining key at about 4 t a second with the core cold and nothing lost, tractor beams bring in
# chunks and crates, a miner can't work a wreck, a corvette's Salvage Bay does it at half the rate, and an ancient wreck in space opens to
# salvage gear only. No AI miner picks a wreck.
#   DG_PERSIST=1 python3 tools/tests/persist_salvage.py      (DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
PART=os.environ.get('PART','1234')   # 1 the yard and the ship's cut, 2 beams and the miner, 3 the corvette's bay and an ancient wreck, 4 wrecks and ruins on planets
HP="S.pilots.clipid1";RP="MP.rp.clipid1";OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def J(js):return json.loads(await Hh("(()=>JSON.stringify(%s))()"%js))
  async def shot(n):
    if OUT:await K.C.screenshot(path=os.path.join(OUT,n+'.jpg'),type='jpeg',quality=85,timeout=60000)
  async def sethull(c,x=''):
    r=await Hh("runAs('clipid1',()=>{const r=devHull('%s');%s;return r})"%(c,x));await Hh("(()=>{devLedger(()=>{%s.cargo={}});S.ledger0=ledger();return 1})()"%HP);await K.wait(2600);chk('flies '+c,await G("S.player.cls")==c,r)
  if '1' in PART:
    # ---- the yard
    await Hh("(()=>{const P=%s;devLedger(()=>{P.credits+=300000});P.rp=0;S.ledger0=ledger();return 1})()"%HP)
    for cls,txt in (('salvor','Rating 5'),('bulkfr','level 10'),('mbarge','level 9')):
      await K.act('hull',cls,1500);e=await G('dockErr');chk(cls+' is gated',await Hh(HP+".cls")!=cls and txt in str(e),e)
    await Hh("(()=>{const P=%s;P.rp=1e6;P.px=P.px||{};return 1})()"%HP);await K.wait(1500)
    c0=await Hh(HP+".credits");await K.act('hull','salvor',3000)
    r=await J("(()=>{const P=%s;return{cls:P.cls,cr:P.credits,fit:P.fit,bay:P.bay,cap:fitStats(P).cargo}})()"%HP)
    chk('a guest buys the Salvage ship',r['cls']=='salvor',[r,await G('dockErr')]);print('   paid',c0-r['cr'])
    chk('it comes with its gun, controller and 4 drones',r['fit']['w']==['gun'] and 'dronec' in r['fit']['u'] and r['bay'].get('drone')==4,r)
    chk('160 t hold',r['cap']==160,r['cap'])
  await K.undock();await K.wait(1500)
  await Hh("(()=>{const w=worldOf(%s);w.ents=w.ents.filter(e=>e.type!=='ship'||e.rp||e.isPlayer||e.role==='drone');window.__clr=setInterval(()=>{for(const e of w.ents)if(e.npc&&e.side!=='player'&&e.role!=='drone')e.st&&(e.st.dmg=0)},500);return 1})()"%RP)
  # ---- a wreck ahead: a dead escort of theirs
  mk="""(()=>{const e=%s,w=worldOf(e);return inW(w,()=>{const x=e.x+%d,L={plate:12,wire:6,coil:3,fe:26,cu:14,ir:6,au:6};const f={type:'ship',side:'varkesh',fac:'varkesh',cls:'escort',st:{radius:CLASSES.escort.radius},q:q0(),x,y:e.y,z:e.z,load:{},cargo:{},tok:{name:'Test hulk'}};
    const k=devLedger(()=>{inv.addAll(f.load,L);return makeWreck(f)});k.broodAt=0;window.__w=k;S.ledger0=ledger();return JSON.stringify({m:Math.round(k.pts.reduce((a,p)=>a+invMass(p.ore),0)),life:k.until-S.T,pts:k.pts.map(p=>[p.id,p.k,p.x,p.y,p.z])})})})()"""
  fly="(()=>{clearInterval(window.__fly);const T=%s;window.__fly=setInterval(()=>{const p=W.player;if(!p)return;p.x=T[0];p.y=T[1];p.z=T[2];p.vx=p.vy=p.vz=0;p.energy=p.st.eCap;const d=[T[3]-p.x,T[4]-p.y,T[5]-p.z],l=Math.hypot(...d)||1;qLook(d[0]/l,d[1]/l,d[2]/l,0,1,0,p.q)},4);return 1})()"
  async def at(x,y,z,tx,ty,tz):await G(fly%json.dumps([x,y,z,tx,ty,tz]));await K.wait(1500)
  await at(4200,900,300,4600,900,300)
  if '1' in PART:
    w=json.loads(await Hh(mk%(RP,400)));print('   wreck',w);chk('a wreck lasts 30 minutes',1790<=w['life']<=1800,w['life']);await K.wait(3500)
    tot=w['m'];first=True
    for it in range(9):
      L=await J("(__w.pts||[]).filter(p=>oreTotal(p)>0).map(p=>[p.id,p.k,p.x,p.y,p.z,invMass(p.ore),p.heat])")
      if not L:break
      L.sort(key=lambda p:p[1]!='core');p=L[0];await at(p[2]-230,p[3],p[4],p[2],p[3],p[4])
      m0=await Hh("invMass(%s.cargo)"%HP);t0=await Hh("worldOf(%s).t"%RP);await G("(()=>{keys.KeyF=true;return 1})()")
      if first:
        await K.wait(1500);m0=await Hh("invMass(%s.cargo)"%HP);t0=await Hh("worldOf(%s).t"%RP);await K.wait(2500);s=await J("(()=>{const e=%s,p=__w.pts[0];return{m:invMass(%s.cargo),t:worldOf(e).t,heat:__w.pts.map(q=>q.heat),mining:!!e.mining}})()"%(RP,HP));rate=(s['m']-m0)/max(.1,s['t']-t0)
        chk('the laser takes about 4 t a second',3<rate<5,[round(rate,2),s]);chk('the core stays cold',max(s['heat']or[0])==0,s['heat'])
        chk('the arms are out',await G("W.player.ecA>.5"),await G("W.player.ecA"));await shot('salv_cut');first=False
      for i in range(60):
        if not await Hh("(__w.pts||[]).some(q=>q.id===%d&&oreTotal(q)>0)"%p[0]):break
        await K.wait(400)
      await G("(()=>{keys.KeyF=false;return 1})()")
    got=await Hh("invMass(%s.cargo)"%HP);chk('all of the wreck is in the hold',abs(got-tot)<=1,[got,tot]);chk('nothing scattered',await Hh("!(S.sectors[__w.sid||%s.sector].clouds||[]).length"%HP))
    chk('the salvage remembers its wreck',await Hh("Object.values(%s.salv||{}).some(t=>Object.keys(t).some(k=>k.startsWith('wk:'+__w.id)))"%HP))
  if '2' in PART:
    if '1' not in PART:await sethull('salvor')
    # ---- the tractor beams: a chunk and two crates, one of them a power's own cargo
    await Hh("(()=>{const e=%s,s=S.sectors[%s.sector];devLedger(()=>{%s.cargo={};s.clouds=s.clouds||[];s.clouds.push({id:S.nextId++,chunk:1,scrap:1,cr:12,x:e.x+350,y:e.y,z:e.z,vx:0,vy:0,vz:0,ore:{fe:12},r:30,r0:30,until:S.T+90,o:'x'});s.crates.push({id:S.nextId++,x:e.x,y:e.y+320,z:e.z,inv:{plate:4},until:S.T+300},{id:S.nextId++,x:e.x,y:e.y-320,z:e.z,inv:{plate:3},until:S.T+300,own:'halcyon'})});S.ledger0=ledger();return 1})()"%(RP,HP,HP))
    await K.wait(3000);await shot('salv_beam');await K.wait(12000)
    r=await J("({c:%s.cargo,own:S.sectors[%s.sector].crates.filter(c=>c.own==='halcyon').length})"%(HP,HP));chk('the beams bring in the chunk and the free crate',r['c'].get('fe')==12 and r['c'].get('plate')==4,r);chk('a power\'s own crate is left alone',r['own']==1,r)
    led=await Hh("(()=>{const l=ledger();return RAWS.filter(e=>Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6).join()})()");chk('ledger after cutting and beams',led=='',led)
    # ---- a miner
    await sethull('prospector');w=json.loads(await Hh(mk%(RP,400)));await K.wait(3500);p=[q for q in w['pts'] if q[1]!='core'][0];await at(p[2]-200,p[3],p[4],p[2],p[3],p[4])
    await G("(()=>{W.tgt={kind:'wpt',ref:wptsIn(S.sectors[W.sid]).find(x=>x.id===%d)};S.player.mtool='charge';keys.KeyF=true;return 1})()"%p[0]);await K.wait(3000);await G("(()=>{keys.KeyF=false;return 1})()")
    r=await J("({m:__w.pts.reduce((a,p)=>a+invMass(p.ore),0),ch:(S.sectors[%s.sector].charges||[]).length})"%HP);chk('a miner does nothing to a wreck',r['m']==w['m'] and r['ch']==0,[r,await G("flashMsg&&flashMsg.m")])
    n=await Hh("(()=>{const e=%s;return inW(worldOf(e),()=>{let n=0;for(let i=0;i<12;i++){const x=makeNPC('miner','varkesh','prospector',1,{},null);x.x=__w.x+300;x.y=__w.y;x.z=__w.z;W.ents.push(x);npcThink(x,.05);if(x.ai.ast&&x.ai.ast.wpt)n++;W.ents.splice(W.ents.indexOf(x),1)}return n})})()"%RP);chk('no AI miner picks a wreck',n==0,n)
  if '3' in PART:
    # ---- the corvette's bay
    await sethull('corvette',"S.player.cvm=['salvage',null,null]");w=json.loads(await Hh(mk%(RP,400)));await K.wait(3500);p=[q for q in w['pts'] if q[1]!='core'][0];await at(p[2]-200,p[3],p[4],p[2],p[3],p[4])
    await G("(()=>{W.tgt=null;keys.KeyF=true;return 1})()");await K.wait(1500);a=await J("({m:invMass(%s.cargo),t:worldOf(%s).t})"%(HP,RP));await K.wait(4000);b=await J("({m:invMass(%s.cargo),t:worldOf(%s).t})"%(HP,RP));await shot('salv_bay');await G("(()=>{keys.KeyF=false;return 1})()")
    rate=(b['m']-a['m'])/(b['t']-a['t']);chk('a Salvage Bay takes about 2 t a second',1.4<rate<2.3,[round(rate,2),a,b])
    # ---- an ancient wreck in space
    q=await J("(()=>{const e=%s,s=ruL().find(x=>x.pool);s.pool=0;s.sec=%s.sector;s.x=Math.round(e.x);s.y=Math.round(e.y+1500);s.z=Math.round(e.z);s.found={clipid1:1};window.__a=s;return[s.id,s.x,s.y,s.z,RU.sz[s.sz].r]})()"%(RP,HP));await K.wait(4500)
    await G("(()=>{clearInterval(window.__fly);const I=%d;window.__fly=setInterval(()=>{const p=W.player,s=ruById(I);if(!p||!s)return;p.x=s.x-%d;p.y=s.y;p.z=s.z;p.vx=p.vy=p.vz=0;p.energy=p.st.eCap;const T=sgTarget(s,p,sgDig(s)).T,d=[T.x-p.x,T.y-p.y,T.z-p.z],l=Math.hypot(...d);qLook(d[0]/l,d[1]/l,d[2]/l,0,1,0,p.q)},4);return 1})()"%(q[0],q[4]+180));await K.wait(1500)
    await G("(()=>{keys.KeyF=true;return 1})()");await K.wait(6000);d1=await Hh("__a.dig||0");await shot('salv_ancient');chk('a Salvage Bay cuts an ancient wreck',d1>.02,d1);await G("(()=>{keys.KeyF=false;return 1})()")
    await sethull('prospector',"S.player.fit.w=['mlaser','mlaser']");d1=await Hh("__a.dig||0");await G("(()=>{S.player.mtool='mlaser';keys.KeyF=true;return 1})()");await K.wait(4000);await G("(()=>{keys.KeyF=false;return 1})()");d2=await Hh("__a.dig||0");chk('a miner does not',d1==d2,[d1,d2,await G("flashMsg&&flashMsg.m")])
  if '4' in PART:
    # ---- wrecks on planets (Matt, 27 Dec 2026): a fallen capital and a hull in a gas giant open to salvage gear; a ruin does not
    aim="(()=>{clearInterval(window.__fly);const I=%d;window.__fly=setInterval(()=>{const p=W.player,s=ruById(I);if(!p||!s)return;const q=ruPos(s),R=RU.sz[s.sz].r;p.x=q.x-R-120;p.y=q.y+R+60;p.z=q.z;p.vx=p.vy=p.vz=0;p.energy=p.st.eCap;const T=sgTarget(s,p,sgDig(s)).T,d=[T.x-p.x,T.y-p.y,T.z-p.z],l=Math.hypot(...d);qLook(d[0]/l,d[1]/l,d[2]/l,0,1,0,p.q)},4);return 1})()"
    async def cut(cls,x,kind,want):
      await sethull(cls,x)
      q=await J("""(()=>{const P=%s,e=%s,k='%s',here=PLANETS[P.sector]?P.sector:null;let s;if(window.__a){__a.found={};__a.spent=1}devLedger(()=>{s=ruMake({sid:P.sector,sz:k==='ruin'?'S':k==='gas'?'L':'C',capHalf:k==='C'?1:0,x:2600,z:2600,band:1,depth:k==='gas'?200:0,loot:{fe:10}});s.found.clipid1=1});window.__a=s;inW(worldOf(e),()=>pfToSurf(e));return{id:s.id,sid:s.sid,gas:pfGas(s.sid),solid:pfSolid(s.sid)}})()"""%(HP,RP,kind));await K.wait(4500)
      await G("(()=>{pfToSurf(W.player);return 1})()");await G(aim%q['id']);await K.wait(2500);await G("(()=>{keys.KeyF=true;return 1})()");await K.wait(5000);await shot('land_%s_%s'%(cls,kind));m=await G("flashMsg&&flashMsg.m");await G("(()=>{keys.KeyF=false;return 1})()")
      d=await Hh("__a.dig||0");chk(f"{cls} {'cuts' if want else 'does not cut'} {kind} on a planet",(d>.01)==want,[round(d,3),q,m,await G("pfIn(W.player)")])
    async def goto(kind):
      sid=await Hh("Object.keys(PLANETS).find(%s)"%('pfGas' if kind=='gas' else 'pfSolid'));await G("(()=>{clearInterval(window.__fly);return 1})()")
      await K.goto(sid);chk('in '+sid,await Hh(HP+".sector")==sid)
    await goto('C');await cut('salvor','','C',True);await cut('corvette',"S.player.cvm=['salvage',null,null]",'C',True);await cut('salvor','','ruin',False);await cut('prospector',"S.player.fit.w=['mlaser','mlaser']",'C',True)
    await goto('gas');await cut('salvor','','gas',True)
  await Hh("(()=>{S.ledger0=ledger();return 1})()")
pkit_run(body,gfac='varkesh',gport='mw')
