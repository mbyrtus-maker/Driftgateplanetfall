# A power's ship turns hostile on a guest's third hit and the guest can lock it (Matt, 12 Dec 2026: "If I fire on an hit a ship
# like 3 times it should turn hostile. I need to be able to lock those targets. 1 or 2 hits could be a mistake."; src/persist/1283_hitflip.js).
# A contractor guest hits a Halcyon patrol: hits 1 and 2 cost no standing and set no aggro (and a burst inside 0.75 s is one hit);
# the 3rd hit costs standing for all three, sets aggro on the server, the server's ship counts the guest as hostile, and the guest's
# own screen gets the aggro so lockable() takes the target. The count is forgotten 20 s after the last hit. A one-shot kill counts.
#   python3 tools/tests/persist_hitflip.py $PWD/test/index.html     (faked link; DG_PERSIST=1 for the real galaxy server)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.undock();await K.wait(2000)
  async def spawn():
    return await HJ("""(()=>{const e=MP.rp.clipid1,w=worldOf(e);let n;inW(w,()=>{n=makeNPC('patrol','halcyon','interceptor',1,{});n.x=e.x+300;n.y=e.y;n.z=e.z;n.vx=n.vy=n.vz=0;W.ents.push(n)});window._pn=n;
      return JSON.stringify({nid:n.id})})()""")
  async def hit(dmg=5,adv=1.0):
    return await HJ(f"""(()=>{{S.T+={adv};const e=MP.rp.clipid1,n=window._pn;inW(worldOf(e),()=>{{damageShip(n,{dmg},'neutral',{{src:e,kind:'kinetic',x:n.x,y:n.y,z:n.z}},'kinetic')}});const P=S.pilots.clipid1;
      return JSON.stringify({{aggro:P.aggro&&P.aggro.halcyon>S.T?1:0,stand:P.stand.halcyon,hostE:hostE('halcyon',e),n:(n.hfN&&n.hfN.clipid1||{{}}).n||0,alive:n.alive}})}})()""")
  async def glock(nid):
    return await GJ(f"(()=>{{const t=W.ents.find(x=>x.id=={json.dumps(nid)});W.tgt=t?{{kind:'ship',ref:t}}:null;return JSON.stringify({{have:!!t,lock:!!lockable(W.tgt),hostile:hostile('player','halcyon')}})}})()")
  await HJ("(()=>{const P=S.pilots.clipid1;P.aggro={};P.stand.halcyon=0;S.ledger0=ledger();return JSON.stringify(1)})()")
  r=await spawn();await K.wait(2000)
  g=await glock(r['nid']);K.check('before: the guest sees the patrol and cannot lock it',g['have'] and not g['lock'],g)
  h1=await hit()
  K.check('hit 1: no standing lost, no aggro, the ship does not count the guest hostile',h1['stand']==0 and not h1['aggro'] and not h1['hostE'] and h1['n']==1,h1)
  hb=await hit(adv=0.2)
  K.check('a second round inside 0.75 s is the same hit',hb['n']==1 and hb['stand']==0,hb)
  h2=await hit()
  K.check('hit 2: still no standing lost, no aggro',h2['stand']==0 and not h2['aggro'] and not h2['hostE'] and h2['n']==2,h2)
  await K.wait(2000)
  g=await glock(r['nid']);K.check('after 2 hits the guest still cannot lock it',not g['lock'],g)
  h3=await hit()
  K.check('hit 3: standing falls for the damage of all the hits, aggro, the ship fights back',h3['stand']<-0.3 and h3['aggro'] and h3['hostE'],h3)
  await K.wait(2500)
  g=await glock(r['nid']);K.check('after hit 3 the guest\'s screen counts it hostile and can lock it',g['lock'] and g['hostile'],g)
  # forgetting: aggro off, a new ship, one hit, 25 s, two hits: no aggro
  await HJ("(()=>{const P=S.pilots.clipid1;P.aggro={};P.stand.halcyon=0;window._pn.alive=false;return JSON.stringify(1)})()")
  r=await spawn()
  await hit();a=await hit(adv=25);b=await hit()
  K.check('the count is forgotten 20 s after the last hit',a['n']==1 and b['n']==2 and not b['aggro'] and b['stand']==0,[a,b])
  await K.wait(2500)
  g=await glock(r['nid']);K.check('with aggro gone the guest can no longer lock',not g['lock'],g)
  # a one-shot kill counts as an attack
  await HJ("(()=>{window._pn.alive=false;return JSON.stringify(1)})()")
  r=await spawn();k=await hit(dmg=5000)
  K.check('a ship destroyed by the first hit counts: standing lost and aggro',not k['alive'] and k['stand']<0 and k['aggro'],k)
  await HJ("(()=>{S.ledger0=ledger();return JSON.stringify(1)})()")
run(body,gcls='interceptor',gfac='varkesh',gport='ew')
