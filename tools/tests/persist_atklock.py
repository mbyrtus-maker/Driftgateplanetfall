# Criminals, and any ship that goes for you, can be locked at once (Matt, 13 Dec 2026: "Criminals or people that will attack players
# on sight shoudl automatically be targeted as hostiles. I had one attack me again and could not lock things its very frustrating.";
# src/persist/1346_atklock.js). A Cutthroat outlaw flying Halcyon's flag (a letter of marque) jumps a contractor guest who stands
# Neutral with Halcyon: the guest's lock and T list take it from the start, Halcyon itself stays friendly, and the outlaw's rounds
# land. An independent that fires on the guest is lockable at once, and the guest's fire back costs nothing and isn't counted.
#   python3 tools/tests/persist_atklock.py $PWD/test/index.html     (faked link; DG_PERSIST=1 for the real galaxy server)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.undock();await K.wait(2000)
  async def glock(nid):
    return await GJ(f"(()=>{{const t=W.ents.find(x=>x.id=={json.dumps(nid)});W.tgt=t?{{kind:'ship',ref:t}}:null;return JSON.stringify({{have:!!t,lock:!!lockable(W.tgt),inT:!!t&&hostileList().includes(t),halcyon:hostile('player','halcyon'),neutral:hostile('player','neutral')}})}})()")
  # a Cutthroat outlaw under Halcyon's flag, flying in where the guest is
  r=await HJ("""(()=>{const P=S.pilots.clipid1,e=MP.rp.clipid1,w=worldOf(e);P.aggro={};P.stand.halcyon=0;P.stand.neutral=0;
    const C=olwNew();C.tr='Cutthroat';C.pt=OUT_TR.Cutthroat.pt;C.marq='halcyon';C.sector=P.sector;C.st='out';let g;inW(w,()=>{g=olwWing(C,false)});
    const m=g.members[0];m.x=e.x+600;m.y=e.y;m.z=e.z;m.vx=m.vy=m.vz=0;window._ol=m;window._olC=C;e.hull=e.st.hull;e.shield=e.st.sCap;
    return JSON.stringify({nid:m.id,side:m.side,outId:m.outId,n:g.members.length,hunt:!!(m.ai.tgt===e),ids:g.members.map(x=>x.id)})})()""")
  print('outlaw',r,flush=True)
  K.check('the outlaw flies Halcyon\'s flag and hunts the guest',r['side']=='halcyon' and r['hunt'],r)
  await K.wait(2500)
  g=await glock(r['nid'])
  K.check('the guest can lock the outlaw and T lists it, while Halcyon stays friendly',g['have'] and g['lock'] and g['inT'] and not g['halcyon'],g)
  if r['n']>1:
    g2=await glock(r['ids'][1]);K.check('its wingman is lockable too',g2['lock'],g2)
  # its rounds land on the guest
  h0=await HJ("(()=>{const e=MP.rp.clipid1;return JSON.stringify({h:e.hull+e.shield})})()");hit=None
  for i in range(20):
    await K.wait(1000)
    h=await HJ("(()=>{const e=MP.rp.clipid1,m=window._ol;if(m.alive&&d3(m,e)>500){m.x=e.x+400;m.y=e.y;m.z=e.z}return JSON.stringify({h:e.hull+e.shield,tgt:m.ai.tgt===e,alive:m.alive})})()")
    if h['h']<h0['h']-1:hit=h;break
  K.check('the outlaw\'s rounds hit the guest',hit is not None,[h0,h])
  # the guest's fire back at it: no standing with Halcyon, no aggro
  f=await HJ("""(()=>{const e=MP.rp.clipid1,m=window._ol,P=S.pilots.clipid1;e.hull=e.st.hull;for(let i=0;i<4;i++){S.T+=1;inW(worldOf(e),()=>damageShip(m,5,'neutral',{src:e,kind:'kinetic',x:m.x,y:m.y,z:m.z},'kinetic'))}
    return JSON.stringify({stand:P.stand.halcyon,aggro:!!(P.aggro&&P.aggro.halcyon>S.T)})})()""")
  K.check('shooting the outlaw costs no Halcyon standing and no aggro',f['stand']==0 and not f['aggro'],f)
  await HJ("(()=>{const m=window._ol;for(const x of(m.grp?m.grp.members:[m]))x.alive=false;window._olC.st='dead';return JSON.stringify(1)})()")
  # an independent fires on the guest: lockable at once; the guest's fire back is free and not counted
  r=await HJ("""(()=>{const e=MP.rp.clipid1,w=worldOf(e),P=S.pilots.clipid1;P.aggro={};P.stand.neutral=0;e.hull=e.st.hull;const I=indAll()[0];let n;inW(w,()=>{n=makeNPC('patrol','neutral','interceptor',1,{});n.indId=I?I.id:'x';n.x=e.x+300;n.y=e.y;n.z=e.z;n.vx=n.vy=n.vz=0;W.ents.push(n)});window._ind=n;
    const before=hfFoe(n,'clipid1');inW(w,()=>damageShip(e,5,'neutral',{src:n,kind:'kinetic',x:e.x,y:e.y,z:e.z},'kinetic'));
    return JSON.stringify({nid:n.id,before,after:hfFoe(n,'clipid1')})})()""")
  K.check('an independent that hits the guest is hostile to it at once',not r['before'] and r['after'],r)
  await K.wait(2500)
  g=await glock(r['nid']);K.check('the guest can lock that independent; the Compact stays friendly',g['lock'] and not g['neutral'],g)
  f=await HJ("""(()=>{const e=MP.rp.clipid1,n=window._ind,P=S.pilots.clipid1;for(let i=0;i<3;i++){S.T+=1;inW(worldOf(e),()=>damageShip(n,5,'neutral',{src:e,kind:'kinetic',x:n.x,y:n.y,z:n.z},'kinetic'))}
    return JSON.stringify({n:((n.hfN||{}).clipid1||{}).n||0,stand:P.stand.neutral,aggro:Object.keys(P.aggro||{}).filter(k=>P.aggro[k]>S.T)})})()""")
  K.check('the guest\'s fire back costs nothing and is not counted',f['stand']==0 and not f['aggro'] and f['n']==0,f)
  await HJ("(()=>{window._ind.alive=false;S.ledger0=ledger();return JSON.stringify(1)})()")
run(body,gcls='interceptor',gfac='varkesh',gport='ew')
