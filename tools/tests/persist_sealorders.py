# Freeports fill a queued project's order for Compact Seals (Matt, 30 Dec 2026; src/persist/2144_sealorders.js), through the real
# galaxy server with a guest who owns a Station: the Seal is bought from the nearest freeport with the guest's credits, a Compact
# freighter carries it to the base, the order leaves the board meanwhile and comes back if the freighter is lost, a capital with no
# room under the limit buys none, and the guest's queue says so. Also the Depot Frame fabricated from ore (1262_ovfab.js) uses real
# Cuprite for all its Conduit.
#   python3 tools/tests/persist_sealorders.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
ST="""(()=>{const P=S.pilots.clipid1,R=S.stations[_sid],x=P.pq.find(y=>y.id===_x);return JSON.stringify({q:P.pq.length,fund:x?(x.fund.seal||0):-1,way:x&&x.way,full:P.pq.filter(y=>y.full).length,
  ord:S.contracts.filter(c=>c.item==='seal'&&c.pq).map(c=>[c.pqx===_x?1:0,c.n,c.unit]),cr:Math.round(P.credits),fp:FREEPORTS.map(F=>dStore(S.stations[F.sid]).seal||0),
  tr:S.traders.filter(t=>t.pqs).map(t=>[t.id,t.pqs===_x?1:0,t.side,t.from,t.to,t.n])})})()"""
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  tick=lambda n:K.Hh(f"(()=>{{for(let i=0;i<{n};i++){{S.resMin=-1;resTick()}}return 1}})()")
  # the guest's Station, two jumps or more from any freeport; the powers' buyers are held off so the shelves are the test's
  await K.Hh("""(()=>{sealRun=function(){};const P=S.pilots.clipid1,d=s=>Math.min(...FREEPORTS.map(F=>HOP[F.sid][s]));P.sworn=null;
    const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&!WORLDS[id]&&d(id)>=2).sort((a,b)=>d(a)-d(b))[0];window._sid=sid;
    devLedger(()=>{const R=makeStation(sid,'player','depot',stationSite(sid),{});R.pid='clipid1';R.pst=1;R.sta=1;R.bld=[];R.name='Clie Station';for(const F of FREEPORTS){const st=dStore(S.stations[F.sid]);st.seal=0;st.coil=0;st.wire=0;st.cu=0}
      dStore(S.stations[FREEPORTS[0].sid]).seal=3;P.credits=20000;S.ledger0.credits=S.ledger0.credits});
    S.ledger0=ledger();runAs('clipid1',()=>{const P=S.player;P.co=P.co||{};P.co.ok=1;P.decl={name:'Clie Free Company',T:S.T};fsInit(P)});
    for(let i=0;i<5;i++){const x={id:S.nextId++,kind:'esc',sid,cost:escCost('player'),fund:{},t0:S.T,by:'clipid1'};if(!i)window._x=x.id;P.pq=(P.pq||[]).concat(x)}return 1})()""")
  await tick(1);a=await HJ(ST);print(a,flush=True)
  await tick(1);b=await HJ(ST);print(b,flush=True)
  tr=[t for t in b['tr'] if t[1]]
  K.check('a Compact freighter leaves the freeport with the Seal',len(tr)==1 and tr[0][2]=='neutral' and tr[0][5]==1,b['tr'])
  K.check('the order is off the board while it flies, and is not bought twice',not [o for o in b['ord'] if o[0]] and b['way']=={'seal':1},b)
  K.check('three Escorts at most get a Seal; the other two wait for room',len(b['tr'])==3 and b['full']==2 and b['fp'][0]==0,b)
  paid=20000-b['cr'];K.check('the pilot who queued them paid the freeport',1000<paid<4000,paid)
  await K.wait(3500);h=await K.G("(()=>sloNote(S.player.pq.map(x=>`<button data-arg=\"${x.id}\">Cancel</button>`).join(''),S.player))()")
  K.check('the guest\'s queue says what is on its way and what waits',h.count('On its way by Compact freighter: 1 Compact Seal')==3 and h.count('No room under the capital limit')==2,h[:400])
  v=await HJ("(()=>{const L=S.traders.filter(t=>t.pqs);return JSON.stringify(L.map(t=>[!!WORLDS[t.sector],!!t.live,WORLDS[t.sector]?WORLDS[t.sector].ents.filter(e=>e.tradeT===t&&e.alive).length:-1]))})()")
  K.check('in an open system it is a real ship',v and all(x[2]==1 for x in v if x[0]) and any(x[0] for x in v),v)
  # the freighter lost on the way: its Seal falls as debris and the order goes back up
  await K.Hh(f"(()=>{{const t=S.traders.find(t=>t.id==={tr[0][0]});for(const k in WORLDS)WORLDS[k].ents=WORLDS[k].ents.filter(e=>{{if(e.tradeT!==t)return true;toDebris(S.sectors[t.sector],invVec(e.cargo||{{}}));return false}});toDebris(S.sectors[t.sector],invVec(t.load));t.load={{}};S.traders.splice(S.traders.indexOf(t),1);return 1}})()")
  await tick(1);c=await HJ(ST);K.check('a lost freighter puts the order back up',[o[1] for o in c['ord'] if o[0]]==[1] and not c.get('way'),c)
  await K.Hh("(()=>{const F=FREEPORTS.find(F=>!WORLDS[F.sid]);dStore(S.stations[F.sid]).seal=1;S.ledger0=ledger();return 1})()");await tick(1)
  # the new one flies to the base out of sight, jump by jump
  await K.Hh("(()=>{for(let i=0;i<80&&S.traders.some(t=>t.pqs===_x);i++){for(const t of S.traders)if(t.pqs===_x)t.next=Math.min(t.next,S.T);tradersTick()}return 1})()")
  await tick(1);e=await HJ(ST);K.check('the Seal reaches the base and goes into the project',e['fund']==1 and not [t for t in e['tr'] if t[1]],e)
  # the powers' buyers leave each freeport its last 3 (a stand-in buyer takes all it can see, as sealRun may)
  g=await HJ("(()=>{const L=fpStores(),o=sealRun,seen=[];L.forEach((st,i)=>st.seal=i?2:4);const T=S.traders;S.traders=[];const r=Math.random;Math.random=()=>0;try{sealRun=()=>seen.push(L.map(st=>st.seal||0));tradersTick()}finally{Math.random=r;sealRun=o;S.traders=T}const a=L.map(st=>st.seal);L.forEach(st=>st.seal=0);S.ledger0=ledger();return JSON.stringify({seen:seen[0],a})})()")
  K.check('the powers see only what is above 3 Seals, and the shelf is whole after',g['seen']==[1,0,0] and g['a']==[4,2,2],g)
  # a Depot Frame from ore: its 6 Conduit and the 6 in its 3 Flux Coils take 36 Cuprite, all of it from the store
  f=await HJ("(()=>{const st={fe:60,cu:36,ir:12},v=invVec(st),n=ovfMake(st,'frame',1),w=invVec(st);const s2={plate:10,cu:19,ir:12},m=ovfMake(s2,'frame',1);return JSON.stringify({n,cu:[v.cu,w.cu],fe:[v.fe,w.fe],ir:[v.ir,w.ir],m,cu2:invVec(s2).cu})})()")
  K.check('a Depot Frame made from ore uses real ore for every part',f['n']==1 and f['cu'][0]==f['cu'][1] and f['fe'][0]==f['fe'][1] and f['ir'][0]==f['ir'][1] and f['m']==0 and f['cu2']==19,f)
pkit_run(body)
