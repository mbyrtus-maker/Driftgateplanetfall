# usage: python3 tools/tests/mp_colstealth.py $PWD/index.html
# Step 6 fixes (8 Dec 2026): co-op through a colony's service door. Host and guest land at one colony; the host goes through its
# service door (a militia run); the guest's own service door there offers to follow, and the guest is inside in a copy of the
# back rooms. A station's door in the same system does not offer it.
import json
from mpkit import run
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  await G("(()=>{htLock=function(){};return 1})()");await Hh("(()=>{htLock=function(){};return 1})()")
  r=json.loads(await Hh("""(()=>{const sid=S.player.sector,Q=S.pilots.clipid1,ok=c=>c.owner!=='brood'&&c.owner!=='player'&&!hostile(Q.sworn||'player',c.owner)&&!hostile(S.player.sworn||'player',c.owner),c=(S.cols||[]).find(c=>c.sid===sid&&ok(c))||(S.cols||[]).find(ok);return JSON.stringify({sid:c&&c.sid,id:c&&c.id})})()"""))
  chk('a colony to meet at',r['id'] is not None,r);sid,cid=r['sid'],r['id']
  await K.undock()
  if await G("S.player.sector")!=sid:chk('the guest flew to the colony\'s system (%s)'%sid,await K.goto(sid),await G("S.player.sector"))
  land="(()=>{const P=S.player,c=coById(%s);if(P.docked)undock();if(P.sector!==c.sid){exitSector();P.sector=c.sid;enterSector(c.sid)}try{pfToSurf(W.player);coDockNow(c)}catch(e){return String(e)}P.sworn=null;return P.docked+':'+P.colId})()"%cid
  h=await Hh(land);await K.wait(2500)
  await Hh("(()=>{const e=MP.rp.clipid1,q=coPos(coById(%s));if(e){e.x=q.x;e.y=q.y+20;e.z=q.z}return !!e})()"%cid)
  await G("(()=>{const c=coById(%s),q=coPos(c),p=W.player;p.x=q.x;p.y=q.y+20;p.z=q.z;p.vx=p.vy=p.vz=0;return 1})()"%cid);await K.wait(1500)
  await G("(()=>{coDockNow(coById(%s));S.player.sworn=null;return 1})()"%cid);await K.wait(3000);g=await G("S.player.docked+':'+S.player.colId")
  g=g+'/'+await Hh("(()=>{const P=S.pilots.clipid1;return P.docked+':'+P.colId})()")
  chk('both landed at the colony',h.startswith('col') and g.endswith(':%s'%cid) and g.startswith('col'),{'h':h,'g':g})
  r=json.loads(await Hh("(()=>{const c=coById(%s);cwEnter();const m=csEnter(c,'cpower');const H=LR;if(H&&!H.bd)H.site.def.tick(H);if(H)for(const q of H.cams||[])q.off=true;return JSON.stringify({m,st:!!(H&&H.mis&&H.mis.stealth),col:stcCol(H)})})()"%cid))
  chk('the host goes through the colony\'s service door',r['m']=='' and r['st'] and r['col']==cid,r)
  ok=False
  for i in range(20):
    if await G("!!(MP.stco&&MP.stco.on&&MP.stco.col!=null)"):ok=True;break
    await K.wait(500)
  chk('the guest at the colony is told',ok,await G("JSON.stringify(MP.stco||null)"))
  r=json.loads(await G("(()=>{const m=cwEnter();const H=LR;if(!H)return JSON.stringify({m});const s=H.st.find(s=>s.colDoor);if(s){H.x=s.x;H.z=s.z}lrUseS(s);const t=CW_SITE.def.panelHtml(H,'csab');return JSON.stringify({m,follow:/Follow/.test(t),stationNo:!stcCanJoin(S.stations[H.c.sid])})})()"))
  chk('the guest\'s colony door offers "Follow the host in" (a station\'s door does not)',r.get('follow') and r.get('stationNo'),r)
  await G("(()=>{LR.site.def.panelAct(LR,'stcgo','1');return 1})()")
  for i in range(30):
    if await G("!!(LR&&LR.mirror&&LR.bd&&LR.mis&&LR.mis.stealth)"):break
    await K.wait(500)
  r=json.loads(await G("(()=>{const H=LR;return JSON.stringify({mirror:!!(H&&H.mirror),dk:H&&H.dk,mil:!!(H&&H.mis.militia)})})()"))
  r2=json.loads(await Hh("(()=>{const B=LR&&LR.bd;return JSON.stringify({mates:B&&B.mates?Object.keys(B.mates):[]})})()"))
  chk('the guest is inside the colony\'s back rooms with the host',r['mirror'] and r['dk']=='col' and r['mil'] and len(r2['mates'])==1,{'g':r,'h':r2})
  await Hh("(()=>{lrUseS(LR.st.find(s=>s.retreat));return 1})()")
  for i in range(20):
    if await G("!LR||!LR.mirror"):break
    await K.wait(500)
  chk('the host comes out: so does the guest',await G("!LR||!LR.mirror"))
run(body)
