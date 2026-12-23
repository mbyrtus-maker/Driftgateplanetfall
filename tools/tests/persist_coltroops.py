# A guest through the real galaxy server (pkit.py): deployed troops stand and march in the streets of every district of a colony
# of every size (Matt, 22 Dec 2026: "The troops should actually be in the streets as well"; ctrStreets in
# src/persist/1802_coltroops.js), they come the moment the order is given, and are gone when they are withdrawn.
#   python3 tools/tests/persist_coltroops.py     (build the persistent copy first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  sec=await G("S.player.sector")
  cid=await Hh("(()=>{let c;devLedger(()=>{c=coMake('player','%s',12,1,{food:900,plate:900,med:900,fcell:900,trp:20})});c.pid='clipid1';c._own='player';c.loy=60;c._uSet=c.unrest=.4;const P=S.pilots.clipid1;P.docked='col';P.colId=c.id;return c.id})()"%sec)
  for _ in range(20):
    if await G("!!coById(%d)"%cid):break
    await K.wait(500)
  await G("(()=>{htLock=function(){};S.player.docked='col';S.player.colId=%d;openDock('home');return 1})()"%cid)
  ORD="runAs('clipid1',()=>{dockErr='';dockAction('colo','%d|quell:%s');return dockErr})"
  # the troopers of the district walked: how many in each open room, how many march, and any standing in something solid
  LOOK="""(()=>{const H=LR;if(!H||!H.Pl)return'null';const P=H.Pl,L=P.npc.filter(n=>n.ctr),o={dist:H.dist,q:H.c.quell||0,n:L.length,walk:L.filter(n=>n.path).length,rooms:{},in:0,w:[]};for(const R of Object.values(P.rooms))if(R.sky&&Math.min(R.x1-R.x0,R.z1-R.z0)>=6)o.rooms[R.id]=L.filter(n=>n.room===R.id).length;
    const hit=(x,z,y)=>P.sol.find(s=>Math.abs((s[4]||0)-y)<3&&Math.abs(x-s[0])<s[2]&&Math.abs(z-s[1])<s[3]);for(const n of L){if(!n.path){if(hit(n.x,n.z,n.y))o.in++;continue}const[a,b]=n.path;for(let k=0;k<=40;k++)if(hit(a[0]+(b[0]-a[0])*k/40,a[1]+(b[1]-a[1])*k/40,n.y)){o.in++;o.w.push([n.room,n.path,k,hit(a[0]+(b[0]-a[0])*k/40,a[1]+(b[1]-a[1])*k/40,n.y)]);break}}return JSON.stringify(o)})()"""
  # the pictures at noon
  if OUT:await G("(()=>{const o=pfDay;pfDay=function(sid){const t=S.T;let b=0,k=-9;if(pfDay.b===undefined){for(let d=0;d<PF.DAY;d+=40){S.T=t+d;const D=o(sid);if(D.y>k){k=D.y;b=d}}pfDay.b=t+b}S.T=pfDay.b;try{return o(sid)}finally{S.T=t}};return 1})()")
  async def look(want,n=20):
    for _ in range(n):
      o=json.loads(await G(LOOK))
      if o and want(o):return o
      await K.wait(500)
    return o
  for stage,pop,loy,dists in((0,3,60,['port']),(1,12,15,['port']),(3,120,60,['port','exchange','heights'])):
    await Hh(ORD%(cid,'off'))
    await Hh("(()=>{const c=coById(%d);c.stage=%d;c.pop=%d;c.loy=%d;c._uSet=c.unrest=1-c.loy/100;c.store.trp=20;S.ledger0=ledger();return 1})()"%(cid,stage,pop,loy))
    for _ in range(20):
      if await G("(()=>{const c=coById(%d);return c.stage===%d&&!c.quell})()"%(cid,stage)):break
      await K.wait(500)
    await G("(()=>{const c=coById(%d);delete CO_L[c.id];delete CO_K[c.id];coBuild(c);$('dock').hidden=true;return cwEnter()})()"%cid)
    for d in dists:
      await G("(()=>{const H=LR;if(H.dist!=='%s'){H.dist='%s';H.x=2e9}return 1})()"%(d,d))
      o=await look(lambda o:o['dist']==d);t='stage %d %s'%(stage,d)
      if d==dists[0]:
        chk(t+': none on the streets before the order',o and o['n']==0,o);await Hh(ORD%(cid,'on'))
      o=await look(lambda o:o['dist']==d and o['n']>0)
      chk(t+': troopers in every open room, some marching',o['n']>=8 and o['walk']>=4 and all(v>=2 for v in o['rooms'].values()),o)
      chk(t+': none of them stands in or marches through anything',o['in']==0,o)
      if OUT:
        await G("(()=>{const H=LR,R=Object.values(H.Pl.rooms).find(R=>R.sky);H.x=(R.x0+R.x1)/2+1;H.z=R.z0+2;H.y=R.y;H.yaw=0;H.pitch=.03;H.room=R.id;return 1})()");await K.wait(4500)
        await K.C.screenshot(path=os.path.join(OUT,'troops_%d_%s.png'%(stage,d)))
    await Hh(ORD%(cid,'off'));o=await look(lambda o:o['n']==0);chk('stage %d: withdrawn, the streets are clear of them'%stage,o['n']==0,o)
    await G("(()=>{lrLeave(true);return 1})()")
  await K.ledger('after the walks')
pkit_run(body,gport='hp')
