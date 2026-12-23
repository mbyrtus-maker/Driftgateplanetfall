# A guest through the real galaxy server (pkit.py) in the hangar bays of its own Depot and Station (Matt, 23 Dec 2026: a berthed
# corvette "bleeding through the walls", "each bay should be unique and able to see from the walk around", "Depots should probably
# start with two bays"; src/persist/2024_hangarbays.js, src/persist/2030_depotbay2.js).
#  - a new Depot: two bays inside (Bay 2 stands empty), two docking bays outside; the guest docks and undocks at the second
#  - with a corvette and a miner stored and a Mining Barge among the crews (the case in Matt's galaxy): each ship in a bay of
#    its own, every hull inside its room, no two rooms overlap, all of it reached on foot, windows and a doorway between bays
#  - each bay has its own colour, name and console; no page errors
#   python3 tools/tests/persist_hangarbays.py      (build the test copy first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
J=json.dumps;HP="S.pilots.clipid1"
OUT=os.environ.get('DG_OUT')
# rooms that overlap (the slip is open void round the yard's hull), hulls that stick out of the room they stand in
AUDIT="""(()=>{const Pl=LR.Pl,Rs=Pl.rl.filter(r=>r.id!=='slip'),bad=[],out=[];
  for(let i=0;i<Rs.length;i++)for(let j=i+1;j<Rs.length;j++){const a=Rs[i],b=Rs[j];if(a.id==='hangar'&&b.id==='cc'||a.id==='cc'&&b.id==='hangar')continue;
    if(Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>.05&&Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0)>.05&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>.05&&!(a.id==='stair'||b.id==='stair'))bad.push(a.id+'/'+b.id)}
  for(const e of Pl.hulls){const x=e.sp.x,z=e.sp.z,r=Rs.find(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1&&/^(hangar|bay|deck2)/.test(r.id));
    out.push([r&&r.id,!!r&&x-e.h.hw>=r.x0&&x+e.h.hw<=r.x1&&z-e.h.hl>=r.z0&&z+e.h.hl<=r.z1&&e.h.top<=r.y+r.h])}
  const R=iwReach(LR),bays=(Pl.hb||[]).map(b=>({id:b.id,n:b.n,col:b.col.join(),win:b.op.W.length,con:Pl.st.some(s=>s.id===b.id+'t')}));
  return JSON.stringify({bad,hulls:out,bays,rooms:R.rooms,miss:R.miss,err:LR_ERR.n})})()"""
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def GJ(js):return json.loads(await G(js))
  async def HJ(js):return json.loads(await Hh(js))
  async def walk():
    e=await G("(()=>{if(LR)lrLeave(true);return drEnter()})()");await K.wait(3000)
    r=await GJ(AUDIT);print('  walk:',e,J(r)[:900],flush=True);return r
  async def shot(name,x,z,yaw,p):
    if not OUT:return
    await G("(()=>{for(const e of document.querySelectorAll('#lvlUp,.lvlup,#plvUp,.toast'))e.remove();const H=LR;H.x=%f;H.z=%f;H.y=0;H.yaw=%f;H.pitch=%f;const f=lrFloorAt(H.Pl,H.x,H.z,0);if(f)H.room=f.room;return 1})()"%(x,z,yaw,p));await K.wait(1500)
    try:await K.C.screenshot(path=os.path.join(OUT,name),timeout=60000)
    except Exception as e:print('  (no screenshot: %s)'%str(e)[:120],flush=True)
  await G("(()=>{htLock=function(){};return 1})()")
  sec=await G("S.player.sector")
  sid=await Hh("""(()=>{const L=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&!DEF[id].home&&S.sectors[id].ast.some(a=>oreTotal(a)>=LAIR_B.rockMin+20&&!a.rift&&!a.comet));
    return L.sort((a,b)=>HOP[%s][a]-HOP[%s][b])[0]})()"""%(J(sec),J(sec)))
  await Hh("(()=>{const P=%s;P.rp=5000;coDefault(P);devLedger(()=>{inv.add(P.cargo,'frame',3);inv.add(P.cargo,'plate',6)});return 1})()"%HP)
  await K.undock()
  chk('flew to %s'%sid,await K.goto(sid),await G("S.player.sector"))
  await G("""(()=>{const a=S.sectors[S.player.sector].ast.filter(r=>oreTotal(r)>=LAIR_B.rockMin+20&&!r.rift&&!r.comet)[0],p=W.player;p.x=a.x+astR(a)+150;p.y=a.y;p.z=a.z;p.vx=p.vy=p.vz=0;return 1})()""");await K.wait(2000)
  for i in range(10):
    if await G("(S.player.cargo.frame||0)>=1&&(S.player.cargo.plate||0)>=6"):break
    await K.wait(500)
  await G("lairBuildB()")
  for i in range(16):
    await K.wait(500)
    if await Hh("lairsOf(%s).length>0"%HP):break
  L=await HJ("(()=>{const L=lairsOf(%s)[0];return JSON.stringify(L?{id:L.id}:null)})()"%HP)
  chk('Lair built',bool(L),L)
  if not L:return
  await Hh("(()=>{const L=lairsOf(%s)[0];L.build=Math.min(L.build,S.T);return 1})()"%HP)
  for i in range(40):
    if await G("(()=>{const L=(S.lairs||[]).find(x=>x.id===%d);return !!L&&!(L.build>S.T)})()"%L['id']):break
    await K.wait(1000)
  await K.wait(2500)
  await G("(()=>{const L=S.lairs.find(x=>x.id===%d);lairDock(L);return 1})()"%L['id'])
  for i in range(16):
    await K.wait(500)
    if await Hh("%s.docked"%HP)=='lair':break
  await Hh("(()=>{devLedger(()=>inv.add(%s.cargo,'frame',2));return 1})()"%HP);await K.wait(1500)
  await K.act('depotup','',3000)
  if await Hh("%s.docked"%HP)!='station':
    await K.undock(2500);await K.dock()
  # ---- the Depot: two bays inside, two outside
  r=await walk()
  chk('a new Depot has Bay 1 and an empty Bay 2',[b['id'] for b in r['bays']]==['bay2'] and r['bays'][0]['n']=='' and len(r['hulls'])==1,r['bays'])
  chk('no rooms overlap and the ship stands inside its bay (Depot)',not r['bad'] and all(h[1] for h in r['hulls']),[r['bad'],r['hulls']])
  chk('Bay 2 is walked into and its console reached',('bay2' in r['rooms']) and 'bay2t' not in r['miss'] and r['bays'][0]['con'] and r['bays'][0]['win']>=2,r['miss'])
  await shot('depot_bay2.png',5,-30,-1.2,.05)
  await G("(()=>{lrLeave(true);return 1})()")
  n=[await f("(()=>{const E=(typeof WORLDS!=='undefined'&&WORLDS[%s]?WORLDS[%s]:W).stationEnt;return portsW(E).length})()"%(J(sid),J(sid))) for f in(G,Hh)]
  chk('the Depot has two docking bays, on the guest and on the server',n==[2,2],n)
  await K.undock()
  g=await GJ("(()=>{const E=W.stationEnt,w=bayWorld(E,1,{q:q0()}),p=W.player;p.x=w.x+w.nx*90;p.y=w.y;p.z=w.z+w.nz*90;p.vx=p.vy=p.vz=0;const c=dockChoice();return JSON.stringify({k:c&&c.k,near:nearestPort(E,p)})})()")
  chk('in range to dock at the second bay',g=={'k':'station','near':1},g)
  await K.wait(1500);g=await GJ("(()=>{const p=W.player,E=W.stationEnt,w=bayWorld(E,1,{q:q0()}),c=dockChoice(),d=Math.round(hyp(p.x-w.x,p.y-w.y,p.z-w.z)),v=Math.round(hyp(p.vx,p.vy,p.vz)),was=!!W.docking,ok=c?tryDock():null;return JSON.stringify({c:c&&c.k,d,v,was,ok,docking:!!W.docking,flash:($('flash')||{}).textContent})})()")
  print('  docking starts:',g,flush=True)
  # docking takes 5 s on the game's clock, which crawls on a page drawn in software: wait for the game, not the wall clock
  for i in range(180):
    await K.wait(1000)
    if await Hh("%s.docked"%HP)=='station':break
    if i%15==14:print('  still docking after',i+1,'s:',await GJ("JSON.stringify(W&&W.docking?{t:+W.docking.t.toFixed(2),st:W.docking.st}:{docking:null,docked:S.player.docked||null})"),flush=True)
  chk('the server docks the guest there',await Hh("%s.docked"%HP)=='station',await G("S.player.docked"))
  await K.wait(6000)
  await K.undock(4000)
  g=await GJ("(()=>{const p=W.player,E=W.stationEnt;return JSON.stringify({docked:S.player.docked||null,d:Math.round(d3(E,p))})})()")
  chk('and it launches again',not g['docked'] and g['d']<900,g)
  await K.dock()
  await Hh("(()=>{const R=S.stations[%s];devLedger(()=>{inv.addAll(R.stock,{keel:1,frame:8,seal:1,plate:120,coil:24})});return 1})()"%J(sid));await K.wait(1500)
  await K.act('staup',sid,2500)
  for b in('hangar','yard'):await K.act('stabld',sid+':'+b,2500)
  # ---- the Station with a corvette and a miner stored, a Mining Barge and a Dredger among its crews
  await Hh("(()=>{const P=%s,R=S.stations[%s];P.ships=P.ships||[];devLedger(()=>{for(const q of[{cls:'corvette',cvm:['weapons','payload','cargo']},{cls:'prospector'}])P.ships.push(Object.assign({tiers:{},tune:{},at:R.sid},q));R.crew=R.crew||[];for(const c of['dredger','mbarge'])R.crew.push({id:S.nextId++,name:c==='mbarge'?'Bigge':'Smalle',cls:c,job:'mine',laid:false,hired:S.T})});return 1})()"%(HP,J(sid)))
  await K.wait(3500)
  r=await walk()
  own=[b for b in r['bays'] if b['n']]
  chk('each stored ship has a bay of its own',len(own)==2 and {h[0] for h in r['hulls']}>={'hangar','bay2','bay3'},r['bays'])
  chk('no rooms overlap with a Mining Barge in the crews',not r['bad'],r['bad'])
  chk('every hull stands inside its own room',all(h[1] for h in r['hulls']),r['hulls'])
  chk('the bays differ: colour, name, windows and a console each',len({b['col'] for b in r['bays']})==len(r['bays']) and len({b['n'] for b in r['bays']})==len(r['bays']) and all(b['win']>=2 and b['con'] for b in r['bays']),r['bays'])
  chk('every bay and its console are reached on foot',all(b['id'] in r['rooms'] and b['id']+'t' not in r['miss'] for b in r['bays']),[r['rooms'],r['miss']])
  t=await G("(LR.Pl.signs.find(s=>s.t==='Second deck')||{}).t2")
  chk('the Second deck says the barge is moored outside','Bigge' in str(t) and 'moored outside' in str(t),t)
  chk('no drawing errors on foot',r['err']==0 and await G("LR_ERR.n")==0,r['err'])
  await shot('station_bays.png',-20,-20,-1.2,.08)
  x=await GJ("(()=>{const b=LR.Pl.hb[0];return JSON.stringify([b.cx+b.X-4,b.sp.z+b.h.hl*.2])})()");await shot('station_bay2.png',x[0],x[1],-1.0,.2)
pkit_run(body,gport='ew')
