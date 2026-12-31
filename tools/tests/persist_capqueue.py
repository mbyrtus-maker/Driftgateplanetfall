# Queued capitals get finished and survive (Matt, 31 Dec 2026: "I dont' see any capital ships for my side yet, each station says I'm
# building beyond the limit"), through the real galaxy server with a guest who owns two Stations:
#  1. 2171_patrolsafe.js: a patrol skips a neighbour with a hostile station and comes back when it is safe; its own base is kept; a
#     course goes round a hostile system when there is a way round, and still goes where it was sent.
#  2. 2174_partship.js: a Capital Keel one Station lacks the makings for is made at the other and flown over by the company's hauler;
#     the order comes down meanwhile, a queue without room is sent nothing, the sender keeps its reserves; the ledger stays exact.
#  3. 2144_sealorders.js: the room under the limit goes to the capitals closest to finished, and the treasury buys the Seal when the
#     pilot's own credits don't cover it.
#   python3 tools/tests/persist_capqueue.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  o=await HJ("""(()=>{const P=S.pilots.clipid1;P.sworn=null;const r={};
    // a base with two or more neighbours to patrol
    const sid=SECTOR_DEFS.map(d=>d.id).find(s=>!WORLDS[s]&&!DEF[s].home&&zmRoute(s).length>=4),rt=zmRoute(sid);
    const S0=S.stations,F0=S.frigates,D0=S.dev;S.stations={};S.dev=null;
    try{const t={id:9e6,side:'player',owner:'clipid1',cls:'escort',name:'T',hull:1000,sector:sid,dest:null};S.frigates=[t];zmOrder(P,'patrol',t.id+':'+sid);
      S.stations[rt[1]]={sid:rt[1],owner:'brood',kind:'hive',hull:1000,hMax:1000};const seen=()=>{const L=[];for(let i=0;i<rt.length*2;i++){t.patrol.next=1;zmTick();const w=t.patrol.route[t.patrol.i];if(t.dest!==w&&t.sector!==w)L.push('!'+t.dest);t.sector=w;L.push(w);zmTick()}return L};
      r.route=rt;r.a=seen();delete S.stations[rt[1]];r.b=seen();
      S.stations[sid]={sid,owner:'brood',kind:'depot',hull:1000,hMax:1000};r.c=seen();delete S.stations[sid];
      // a course: every shortest way's middle system hostile
      let tr=null;for(const a of SECTOR_DEFS.map(d=>d.id)){for(const b of SECTOR_DEFS.map(d=>d.id)){if(HOP[a][b]!==2)continue;const mid=NEIGH[a].filter(n=>HOP[n][b]===1);if(mid.length!==1)continue;t.sector=a;t.dest=b;t.patrol=null;S.stations={[mid[0]]:{sid:mid[0],owner:'brood',kind:'hive',hull:1000,hMax:1000}};if(!psvHop(t))continue;tr=[a,b,mid[0]];break}if(tr)break}
      r.tr=tr;t.sector=tr[0];t.dest=tr[1];r.way=[];for(let i=0;i<12&&t.sector!==t.dest;i++){t.sector=frigHop(t);r.way.push(t.sector)}
      t.sector=tr[0];t.dest=tr[2];r.to=frigHop(t)}
    finally{S.stations=S0;S.frigates=F0;S.dev=D0}return JSON.stringify(r)})()""")
  K.check('1. a patrol skips the neighbour with the hive',o['route'][1] not in o['a'] and set(o['a'])==set(o['route'])-{o['route'][1]},o)
  K.check('and goes there again once it is gone',set(o['b'])==set(o['route']),o['b'])
  K.check('the system it was sent to is kept, hostile or not',o['route'][0] in o['c'],o['c'])
  K.check('a course goes round a hostile system and arrives',o['tr'][2] not in o['way'] and o['way'][-1]==o['tr'][1],[o['tr'],o['way']])
  K.check('a ship sent to a hostile system goes there',o['to']==o['tr'][2],o['to'])
  # two Stations, a queue of five Escorts at the first (one more than there is room for, twice over), the makings of Keels at the second
  a=await HJ("""(()=>{const P=S.pilots.clipid1,L=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&!WORLDS[id]).slice(0,2);window._L=L;
    devLedger(()=>{runAs('clipid1',()=>{if(!coReady(P))coDefault(P)});L.forEach((sid,i)=>{const R=makeStation(sid,'player','depot',stationSite(sid),{});R.pid='clipid1';R.pst=1;R.sta=1;R.bld=[];R.name='Base '+i;R.stock=i?{fe:900,cu:900,ir:300,nu:150,plate:20}:{}});
      for(const F of FREEPORTS)dStore(S.stations[F.sid]).seal=0;dStore(S.stations[FREEPORTS[0].sid]).seal=3;
      P.co.ok=1;P.co.fund=1;P.co.w=P.co.w||'co_clie';P.credits=100;S.econ.treasury[P.co.w]=50000;P.decl={name:'Clie Free Company',T:S.T};
      const full=escCost('player');P.pq=[];for(let i=0;i<5;i++){const f={...full};delete f.keel;if(i>2){f.keel=1;delete f.seal}P.pq.push({id:S.nextId++,kind:'esc',sid:L[0],cost:full,fund:f,t0:S.T,by:'clipid1'})}window._q=P.pq.map(x=>x.id)});
    sealRun=function(){};S.ledger0=ledger();return JSON.stringify({ai:ovfAi(P),L})})()""")
  K.check('the guest has an overseer or stand-in',a['ai'],a)
  T="""(()=>{for(let i=0;i<_n;i++){S.resMin=-1;resTick()}const P=S.pilots.clipid1,l=ledger();return JSON.stringify({full:P.pq.filter(x=>x.full).map(x=>_q.indexOf(x.id)),cow:P.pq.map(x=>[_q.indexOf(x.id),x.cow||null]),
    seal:S.traders.filter(t=>t.pqs).map(t=>_q.indexOf(t.pqs)),keel:S.traders.filter(t=>t.psh).map(t=>[_q.indexOf(t.psh),t.side,t.from===_L[1],t.to===_L[0],t.load.keel,t.id]),ord:S.contracts.filter(c=>c.pq&&c.item==='keel').map(c=>_q.indexOf(c.pqx)),
    st:S.stations[_L[1]].stock,cr:P.credits,tre:S.econ.treasury[P.co.w],led:Math.max(...RAWS.map(r=>Math.abs(l.tot[r]-S.ledger0.tot[r]))),fund:P.pq.map(x=>[_q.indexOf(x.id),x.fund.keel||0,x.fund.seal||0])})})()"""
  b=await HJ(T.replace('_n','2'))
  K.check('2. one Keel is made at the other Station and flown over',len(b['keel'])==1 and b['keel'][0][1:5]==['player',True,True,1],b['keel'])
  k=b['keel'][0][0] if b['keel'] else -1
  K.check('its order is off the board meanwhile, the others wait',k not in b['ord'] and len(b['ord'])==2,b)
  K.check('the sender keeps its reserves',b['st'].get('plate',0)>=20 and all(b['st'].get(e,0)>=40 for e in('fe','cu','ir')),b['st'])
  K.check('3. the two lacking only a Seal get the room and their Seals',sorted(b['seal'])==[3,4] and len(b['full'])==2,b)
  K.check('the treasury pays when the pilot is short',b['cr']==100 and 48000<b['tre']<49800,[b['cr'],b['tre']])
  K.check('the ledger stays exact',b['led']<1e-6,b['led'])
  await K.wait(6000);h=await K.G("(()=>sloNote(S.player.pq.map(x=>`<button data-arg=\"${x.id}\">Cancel</button>`).join(''),S.player))()")
  K.check('the queue says the Keel is on its way','On its way from another of your bases: 1 Capital Keel' in h,h[:700])
  c=await HJ("(()=>{for(let i=0;i<80&&S.traders.some(t=>t.psh);i++){for(const t of S.traders)if(t.psh)t.next=Math.min(t.next,S.T);tradersTick()}return "+T.replace('_n','1')[0:]+"})()")
  K.check('it arrives and goes into the project',[k,1,1] in c['fund'] and c['led']<1e-6,c)
pkit_run(body)
