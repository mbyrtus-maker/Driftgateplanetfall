# Pilots can shoot each other unless they share a company or faction (2060_pvp.js; Matt, 23 Dec 2026). Two contractor guests on the
# real galaxy server, 350 m apart, one facing the other. A's real guns (its fire key, through the link) hit B; hits 1 and 2 are a
# warning, the 3rd makes the two hostile, and each can then lock the other, T finds them, missiles, swarms and lasers land; AI
# gunners and guard drones join only then. In one company, one declared faction or one power's service nothing hurts. A pilot shot
# down wakes docked, the fight is over, and the winner is told.
#   python3 tools/tests/persist_pvp.py     (build the test copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
A,B='clipid1','clipid2'
async def body(K):
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  async def G2J(js):return json.loads(await G2(js))
  await K.Hh("(()=>{for(const k of['clipid1','clipid2']){const P=S.pilots[k];P.aggro={};P.stand=P.stand||{};P.sworn=null}return 1})()")
  for g in (K.G,G2):await g("(()=>{undock();return 1})()")
  await K.wait(5000)
  # each page holds its ship still in clear space, A looking down +z at B
  await K.G("(()=>{window._pin=setInterval(()=>{const p=W&&W.player;if(!p)return;p.x=1500;p.y=1800;p.z=0;p.vx=p.vy=p.vz=0;p.q.x=p.q.y=p.q.z=0;p.q.w=1},15);window._msg=[];const o=flash;flash=function(m){window._msg.push(String(m));return o.apply(this,arguments)};return 1})()")
  await G2("(()=>{window._pz=350;window._pin=setInterval(()=>{const p=W&&W.player;if(!p||S.player.docked)return;p.x=1500;p.y=1800;p.z=window._pz;p.vx=p.vy=p.vz=0},15);window._msg=[];const o=flash;flash=function(m){window._msg.push(String(m));return o.apply(this,arguments)};return 1})()")
  await K.wait(3000)
  st="""(()=>{const a=MP.rp.clipid1,b=MP.rp.clipid2;return JSON.stringify({b:b&&b.hull+b.shield,a:a&&a.hull+a.shield,feud:pvpFeud('clipid1','clipid2'),d:a&&b&&Math.round(d3(a,b)),n:b&&b.pvN&&b.pvN.clipid1&&b.pvN.clipid1.n||0,docked:S.pilots.clipid2.docked,sides:[a&&a.side,b&&b.side]})})()"""
  async def full():await K.Hh("(()=>{for(const k in MP.rp){const e=MP.rp[k];e.hull=e.st.hull;e.shield=e.st.sCap;e.lastHit=W?W.t:0}return 1})()")
  async def calm():await K.Hh("(()=>{PVP.f={};PVP.aff={};for(const k in MP.rp)MP.rp[k].pvN={};return 1})()")
  look="(()=>{const e=W.ents.find(x=>x.rp===%s&&x.alive);if(!e)return JSON.stringify({none:1});W.tgt={kind:'ship',ref:e};hudUpdate();drawOverlay();return JSON.stringify({lock:!!lockable(W.tgt),inQ:hostileList().includes(e),foe:hfMineFoe(e),open:pvpOpen(e),ts:$('hTgt').querySelector('.ts').textContent,ct:[...$('contacts').querySelectorAll('.ct.h')].map(x=>x.dataset.cid),msg:window._msg.slice(-6)})})()"
  await full();r0=await HJ(st);print('start',r0,flush=True)
  K.check('two contractors on the same side, 350 m apart',r0['sides']==['neutral','neutral'] and abs(r0['d']-350)<20,r0)
  g=await GJ(look%"'clipid2'");K.check('before: not hostile, and the panel says the guns can hit them',not g['lock'] and not g['inQ'] and g['open'] and 'can hit' in g['ts'],g)
  # A's own fire key
  async def shoot(secs,wpn='kinetic',stop=None):
    await K.G(f"(()=>{{S.player.wpn={json.dumps(wpn)};keys.Space=true;return 1}})()");r=None
    for i in range(secs*2):
      await K.wait(500);r=await HJ(st)
      if stop and stop(r):break
    await K.G("(()=>{keys.Space=false;return 1})()");return r
  r=await shoot(20,stop=lambda r:r['n']>=1 or r['feud'])
  K.check("A's guns hit B",r['b']<r0['b']-1,[r0,r])
  await K.wait(2500);await calm();await full()
  # the count, one hit at a time
  hit="""(()=>{S.T+=1;const a=MP.rp[%s],b=MP.rp[%s];inW(worldOf(b),()=>damageShip(b,4,a.side,{src:a,x:b.x,y:b.y,z:b.z},'kinetic'));return JSON.stringify({f:pvpFeud('clipid1','clipid2'),n:(b.pvN||{})[%s]})})()"""%tuple(map(json.dumps,(A,B,A)))
  h1=await HJ(hit);h2=await HJ(hit);await K.wait(1500);m1=await GJ(look%"'clipid2'");m2=await G2J(look%"'clipid1'")
  K.check('hits 1 and 2: not hostile yet, both told',not h1['f'] and not h2['f'] and h2['n']['n']==2 and not m1['lock'] and any('2 of 3' in x for x in m1['msg']) and any('hit your ship' in x for x in m2['msg']),[h1,h2,m1,m2])
  # AI gunners and drones stay out of it until then
  auto="""(()=>{const a=MP.rp.clipid1,b=MP.rp.clipid2,w=worldOf(a);return inW(w,()=>{const s=a.hull+a.shield,b0=b.hull+b.shield;damageShip(b,5,a.side,{src:a,tur:1,x:b.x,y:b.y,z:b.z},'kinetic');const T=turretOf(a);T.ai={t:0,tgt:null};turretAI(a,T,.01);
    return JSON.stringify({stray:b0-(b.hull+b.shield),cv:cvFoe(a,b),tur:T.ai.tgt===b,flak:cvgnFlakFoe({side:a.side,src:a},b),flakSeat:cvgnFlakFoe({side:a.side,src:a,pvS:1},b)})})})()"""
  q=await HJ(auto);K.check("AI gunners never start it: a stray round does nothing, no gunner, turret or flak aims at B; a pilot's flak can",q['stray']==0 and not q['cv'] and not q['tur'] and not q['flak'] and q['flakSeat'],q)
  h3=await HJ(hit);await K.wait(2500);m1=await GJ(look%"'clipid2'");m2=await G2J(look%"'clipid1'")
  K.check('hit 3: hostile to each other',h3['f'],h3)
  K.check('A can lock B; lists and panel say hostile',m1['lock'] and m1['inQ'] and 'hostile pilot' in m1['ts'] and 'p_clipid2' in m1['ct'],m1)
  K.check('B can lock A too, and is told',m2['lock'] and m2['inQ'] and any('attacking you' in x for x in m2['msg']),m2)
  if os.environ.get('DG_OUT'):
    await K.wait(500);await K.C.screenshot(path=os.environ['DG_OUT'])
  t=await GJ("(()=>{W.tgt=null;targetNearest('hostile');return JSON.stringify({t:W.tgt&&W.tgt.ref.rp||null})})()");K.check('T finds the hostile pilot',t['t']==B,t)
  q=await HJ(auto);K.check('now the AI gunners and turret take B as a target',q['stray']>0 and q['cv'] and q['tur'] and q['flak'],q)
  # laser through the link, then a missile and a swarm asked for by A's page
  await full();b0=(await HJ(st))['b'];r=await shoot(15,'laser',stop=lambda r:r['b']<b0-3);K.check('lasers hit too',r['b']<b0-3,[b0,r])
  await full();n0=await HJ("(()=>{S.pilots.clipid1.rack=4;const b=MP.rp.clipid2;b._h=0;const o=damageShip;if(!window._dm){window._dm=1;window._mh=[];damageShip=function(e,d,s,at){const x=e&&e.hull+e.shield;const r=o.apply(this,arguments);if(at&&at.kind&&e.rp)window._mh.push([e.rp,at.kind,x-(e.hull+e.shield)]);return r}}return JSON.stringify(1)})()")
  await K.G("(()=>{S.player.rack=4;const e=W.ents.find(x=>x.rp==='clipid2');W.tgt={kind:'ship',ref:e};W.lock.ref=e;W.lock.p=1;W.lock.locked=true;W.mslCd=0;fireMissile();return 1})()")
  mh=[]
  for i in range(20):
    await K.wait(500);mh=await HJ("JSON.stringify(window._mh)")
    if any(x[0]==B and x[1]=='missile' and x[2]>0 for x in mh):break
  K.check("A's missile lands on B",any(x[0]==B and x[1]=='missile' and x[2]>0 for x in mh),mh)
  s=await GJ("(()=>{const e=W.ents.find(x=>x.rp==='clipid2'),sent=[],os=netSend,c=S.player.cls,sw=S.player.swarm;netSend=m=>sent.push(m);S.player.cls='heavy';S.player.swarm=2;W.swCd=0;W.tgt={kind:'ship',ref:e};const sd=e.side;try{fireSwarm()}finally{netSend=os;S.player.cls=c;S.player.swarm=sw}return JSON.stringify({sent,same:e.side===sd,msg:window._msg.slice(-1)})})()")
  K.check('the swarm key takes a hostile pilot',any(m.get('k')=='s' for m in s['sent']) and s['same'],s)
  # one company, one declared faction, one power: nothing hurts, and a running fight ends
  safe="""(()=>{PVP.aff={};const a=MP.rp.clipid1,b=MP.rp.clipid2;return inW(worldOf(b),()=>{b.hull=b.st.hull;b.shield=b.st.sCap;const x=b.hull+b.shield;damageShip(b,20,a.side,{src:a,x:b.x,y:b.y,z:b.z},'kinetic');return JSON.stringify({lost:x-b.hull-b.shield,at:hostAt(a.side,a,b),back:hostAt(b.side,b,a),feud:pvpFeud('clipid1','clipid2'),cv:cvFoe(a,b)})})})()"""
  no=lambda r:abs(r['lost'])<1e-6 and not r['at'] and not r['back'] and not r['feud'] and not r['cv']
  await K.Hh("(()=>{const D=cmData();D.clipid1=D.clipid1||{m:{},inv:{},log:[]};D.clipid1.m.clipid2={r:1,t:0,wd:[]};runAs('clipid1',()=>devLedger(()=>coDefault(S.player)));cmBroadcast();return 1})()")
  r=await HJ(safe);K.check('same company: nothing hurts',no(r),r)
  await K.wait(3000);g=await GJ(look%"'clipid2'");K.check('and the panel says so',not g['lock'] and not g['open'] and 'same company' in g['ts'],g)
  b0=(await HJ(st))['b'];r=await shoot(6);K.check("A's real guns do nothing to a company mate",r['b']>=b0-.5,[b0,r])
  await K.Hh("(()=>{delete cmData().clipid1;cmBroadcast();const P=S.pilots.clipid1,Q=S.pilots.clipid2;P._d=P.decl;P.decl=P.decl||{T:S.T,name:'Testers'};Q.fmem='clipid1';return 1})()")
  r=await HJ(safe);K.check('same declared faction: nothing hurts',no(r),r)
  await K.Hh("(()=>{const P=S.pilots.clipid1,Q=S.pilots.clipid2;if(P._d)P.decl=P._d;else delete P.decl;delete P._d;delete Q.fmem;P.sworn=Q.sworn='halcyon';return 1})()")
  r=await HJ(safe);K.check('sworn to the same power: nothing hurts',no(r),r)
  await K.Hh("(()=>{S.pilots.clipid1.sworn=S.pilots.clipid2.sworn=null;return 1})()")
  r=await HJ(safe);K.check('with nothing shared they can be shot again',r['lost']>0 and r['at'] and r['back'],r)
  # guard drones: B's drone goes for A once hostile
  await calm();r=await HJ("""(()=>{const a=MP.rp.clipid1,b=MP.rp.clipid2,w=worldOf(b);return inW(w,()=>{const d=makeNPC('drone',b.side,'interceptor',1,{});d.mom=b;d.x=b.x+60;d.y=b.y;d.z=b.z;(b.drones=b.drones||[]).push(d);W.ents.push(d);window._dr=d;const f0=hfFoe(d,'clipid1');
    for(let i=0;i<3;i++){S.T+=1;damageShip(b,2,a.side,{src:a,x:b.x,y:b.y,z:b.z},'kinetic')}npcThink(d,.05);return JSON.stringify({f0,f:hfFoe(d,'clipid1'),tgt:d.ai.tgt===a})})})()""")
  K.check("B's guard drone goes for A once they are hostile",not r['f0'] and r['f'] and r['tgt'],r)
  # shot down
  r=await HJ("""(()=>{const a=MP.rp.clipid1,b=MP.rp.clipid2,k=S.pilots.clipid1.kills||0,c=S.pilots.clipid1.credits,st=JSON.stringify(S.pilots.clipid1.stand);inW(worldOf(b),()=>damageShip(b,99999,a.side,{src:a,x:b.x,y:b.y,z:b.z},'kinetic'));const P=S.pilots.clipid1,Q=S.pilots.clipid2;
    return JSON.stringify({docked:Q.docked,feud:pvpFeud('clipid1','clipid2'),kills:(P.kills||0)-k,cr:P.credits-c,stand:JSON.stringify(P.stand)===st,aar:(Q.aarLog||[]).slice(-1).map(x=>JSON.stringify(x).slice(0,400)),dr:!!(window._dr.hfFoe||{}).clipid1})})()""")
  K.check('B is shot down, wakes docked, and the fight is over',r['docked']=='station' and not r['feud'] and not r['dr'],r)
  K.check('A counts the kill: no bounty, no standing',r['kills']==1 and r['cr']==0 and r['stand'],r)
  K.check("B's after action report names A",'Clie' in str(r['aar']),r['aar'])
pkit_run(body,gport='mw',two={'port':'mw'})
