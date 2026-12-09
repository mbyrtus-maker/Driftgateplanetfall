//@src 472_physical.js
// ============================================================ Planetfall: goods move by ship (user, 24 Nov 2026)
// "Make sure in the economy outside of starting stock all goods are moving via freighter and ore mined by miners and gas
// hauled by haulers. No backend shenanigans." and "Only exception is between same system movement. Stores in the same system
// between buildings and planets can be freely moved."
// An audit (tools/tests/physical.py: every store tagged with its system, every change recorded with its call path) found
// goods jumping between systems, or appearing from nothing, in these places, now fixed:
//   - R&D labs short of parts took them instantly, and for nothing, from any power's warehouse or freeport: they now post a
//     supply run (a freight job, bought at the source, flown by a pilot or the maker's own freighter);
//   - the Unbound: their outposts' ore, fencing at the freeport (both ways), the ore they mine at the Hollow and raid plunder
//     all went straight to the Wrack: freighters now (plunder with no lane home is left as debris where it was taken);
//   - Halcyon's prospecting put ore from anywhere in its territory straight into its warehouse: a freighter now;
//   - a captured core station sold from, mined into and was resupplied into the captor's home warehouse: it keeps its own
//     store now (a power's warehouse is at its home station);
//   - a convoy whose destination station had fallen delivered to its home warehouse the moment it arrived: it turns for home;
//   - the upgrade stocks at the core stations refilled from nothing every 30 to 75 s: they now draw, at the same rate, on the
//     warehouse in the same station, and a stock made mid-game starts empty;
//   - an attacker's food and medicine reached a ground war instantly: they go in by freighter (the "war supplies" convoy);
//   - hidden markets were stocked from the Wrack instantly: a contraband freighter now;
//   - a power's traders at your depot's market bought into, and sold from, their home warehouse instantly: their freighters
//     carry it now (paid at the market, as before);
//   - a power raiding another's core took a tenth of its warehouse straight home: the plunder goes by freighter;
//   - the Unbound sent nothing by freighter (whatever they shipped landed in their stores the moment it left); the freeports
//     and the Wrack mined with no miners at all: they have miner rosters now.
// Same-system moves stay direct (a colony and the station in its system, a rig and its planet, a lab and its host).
// The Brood is exempt (user, 24 Nov: "Brood can teleport goods"): the hive feeds its Bloom Nodes and holdings directly, as before.
// Troops are goods too now (460_planetwar.js). The warships' own kits travel with their fleets.
function phHome(f){return f==='brood'?'bl':f==='pirate'?'wr':FAC_IDS.includes(f)?FAC_HOME(f):null}
function phPath(a,b){if(!a||!b)return false;if(a===b)return true;const p=trPath(a,b);return p.length>1&&p[p.length-1]===b}
function phAdd(o,k,n){if(n>0)o[k]=(o[k]||0)+n}
function phStoreAt(f,sid){const R=S.stations[sid];if(R&&(R.owner===f||(f==='neutral'&&isFreeF(R))))return storeOf(R);if(phHome(f)===sid)return S.econ.stock[f]||null;return null}
// goods from one system to another: straight in if it's the same system, else a freighter; with no lane they stay as debris
function phMove(f,from,to,load,key,why){const L={};for(const k in load||{})if(load[k]>0)L[k]=load[k];if(!Object.keys(L).length)return'here';
  if(from===to){const st=phStoreAt(f,to);if(st){inv.addAll(st,L);return'here'}}
  if(from!==to&&phPath(from,to)){const t=haulSend(f,from,to,L,key,why);if(t)return t}
  if(S.sectors[from])toDebris(S.sectors[from],invVec(L));return null}
function phPirOut(oid){const o=S.outposts[oid];if(!o)return;if(o.sector==='wr'){for(const k in o.stock)inv.add(S.econ.stock.pirate,k,inv.take(o.stock,k,o.stock[k]));return}
  const key='pop:'+oid;if(haulBusy(key))return;const load={};let m=0;for(const k in o.stock){const n=o.stock[k]||0;if(n>0){load[k]=n;m+=n}}if(m<30||!phPath(o.sector,'wr'))return;
  for(const k in load)inv.take(o.stock,k,load[k]);phMove('pirate',o.sector,'wr',load,key,'ore')}
// the fence: what the Unbound sell goes to the freeport on a Compact freighter, what they buy comes home on one of theirs
function phFence(fpA,sell,buy){if(!fpA)return;const N=dStore(fpA);
  if(Object.keys(sell).length){if(fpA.sid==='wr')inv.addAll(N,sell);else if(!phPath('wr',fpA.sid)||!haulSend('neutral','wr',fpA.sid,sell,'fence:out','fenced goods'))inv.addAll(S.econ.stock.pirate,sell)}
  if(Object.keys(buy).length){if(fpA.sid==='wr')inv.addAll(S.econ.stock.pirate,buy);else if(!phPath(fpA.sid,'wr')||!haulSend('neutral',fpA.sid,'wr',buy,'fence:in','fenced supplies'))inv.addAll(N,buy)}}
// (user, 28 Nov 2026: "Why do a bunch of unbound launch for coldwater drift and get destroyed at the start of the galaxy?") the buy
// leg went home on an Unbound freighter launched at the freeport, under the Compact's guns, which shot it at once; a Compact
// freighter carries it to the Wrack instead, as the sell leg already did
// a Brood store may grow parts from the hive's ore only in the hive's own system
function phBroodNear(bs){return true}
function phBroodNearOld(bs){const hv=S.econ.stock.brood;if(bs.includes(hv)||bs.includes(S.econ.fleet.brood))return true;try{return bloomNodes().some(R=>R.sid==='bl'&&bs.includes(dStore(R)))}catch(e){return false}}
// a Bloom Node short of ore for what it must grow asks the hive for it: Bloaters bring ore (twice the want, at least 60 t)
const PH_BR={min:60,k:2,keep:240,every:60};
function phBroodAsk(bs,want){try{const hv=S.econ.stock.brood;const R=bloomNodes().find(R=>R.sid!=='bl'&&bs.includes(dStore(R)));if(!R||!hv)return;const key='bore:'+R.sid;if(haulBusy(key)||!phPath('bl',R.sid))return;
  let M=Math.max(PH_BR.min,bloomMass(want)*PH_BR.k);const spare=Math.max(0,oreMass(hv)-bloomHold(BRP));M=Math.min(M,spare);if(M<10)return;const load={};
  for(const e of RAWS.filter(e=>(hv[e]||0)>0).sort((a,b)=>(hv[b]||0)-(hv[a]||0))){if(M<=0)break;const q=Math.min(hv[e],M);load[e]=inv.take(hv,e,q);M-=q}
  if(Object.keys(load).length&&!haulSend('brood','bl',R.sid,load,key,'ore'))inv.addAll(hv,load)}catch(e){console.error(e)}}
// and the hive keeps each Bloom Node's ore topped up ahead of need (it grew from the hive's ore from anywhere before)
function phBroodStock(){if(NET.cl||!S||S.training||S.T<(S.phBrT||0))return;S.phBrT=S.T+PH_BR.every;const hv=S.econ.stock.brood;if(!hv)return;let spare=Math.max(0,oreMass(hv)-bloomHold(BRP));
  for(const R of bloomNodes()){if(R.sid==='bl'||spare<40)continue;const key='bore:'+R.sid;if(haulBusy(key)||!phPath('bl',R.sid))continue;let M=Math.min(PH_BR.keep-oreMass(dStore(R)),spare);if(M<40)continue;const load={};
    for(const e of RAWS.filter(e=>(hv[e]||0)>0).sort((a,b)=>(hv[b]||0)-(hv[a]||0))){if(M<=0)break;const q=Math.min(hv[e],M);load[e]=inv.take(hv,e,q);M-=q;spare-=q}
    if(Object.keys(load).length&&!haulSend('brood','bl',R.sid,load,key,'ore'))inv.addAll(hv,load)}}
// a power's warehouse is at its home station: any other station it holds keeps its own store
{const o=storeOf;storeOf=function(R){const s=o.apply(this,arguments);if(R&&s&&R.owner&&R.owner!=='brood'&&S.econ.stock[R.owner]===s){const h=phHome(R.owner);if(h&&R.sid!==h)return dStore(R)}return s}}
// upgrade stock: refilled from the warehouse (or store) of the same station, not from nothing
upgStockTick=function(){for(const id in S.stations){const R=S.stations[id];if(R.kind!=='core'||!FAC_IDS.includes(R.owner))continue;const u=ustockOf(R),W=storeOf(R);if(!W||W===u)continue;
    R.uacc=R.uacc||{};for(const k in UPGS.cap){if((u[k]||0)>=UPGS.cap[k]){R.uacc[k]=0;continue}R.uacc[k]=Math.min((R.uacc[k]||0)+10,UPGS.every[k]*3);
      while(R.uacc[k]>=UPGS.every[k]&&(u[k]||0)<UPGS.cap[k]&&(W[k]||0)>=1){R.uacc[k]-=UPGS.every[k];inv.take(W,k,1);u[k]=(u[k]||0)+1}}}};
// arrivals: war supplies and contraband
{const o=haulArrive;haulArrive=function(t){try{
  if(t&&t.pwSup){const c=coOf(t.pwSup),w=pwOf(t.pwSup),W2=w&&w.war;cvEnd(t,true);
    if(W2&&W2.att===t.side)inv.addAll(W2.as,t.load);else if(c&&c.owner===t.side)inv.addAll(c.store,t.load);else{const h=phHome(t.side);if(h&&h!==t.to&&phPath(t.to,h))haulSend(t.side,t.to,h,t.load,'back:'+t.id,'returning');else toDebris(S.sectors[t.to],invVec(t.load))}
    t.load={};return}
  if(t&&t.depSid){const R=S.stations[t.depSid];cvEnd(t,true);if(R&&R.owner==='player')inv.addAll(R.stock,t.load);else{const h=phHome(t.side);if(h&&h!==t.to&&phPath(t.to,h))haulSend(t.side,t.to,h,t.load,'back:'+t.id,'returning');else toDebris(S.sectors[t.to],invVec(t.load))}t.load={};return}
  if(t&&t.hmSid){const H=S.hmk&&S.hmk[t.hmSid];cvEnd(t,true);if(H)inv.addAll(H.stock,t.load);else if(phPath(t.to,'wr'))haulSend('pirate',t.to,'wr',t.load,'back:'+t.id,'returning');else toDebris(S.sectors[t.to],invVec(t.load));t.load={};return}
}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the Unbound fly freighters like everyone else (their warehouse is at the Wrack)
{const o=frCv;frCv=function(f){return f==='pirate'||o.apply(this,arguments)}}
{const o=frHomeSid;frHomeSid=function(f){return f==='pirate'?'wr':o.apply(this,arguments)}}
{const o=frAway;frAway=function(st){if(st&&st.R&&st.R.sid===frHomeSid(st.owner))return false;return o.apply(this,arguments)}}
// ore is mined by miners at the freeports and the Wrack too (they mined with no ships at all): rosters of their own,
// kitted from the station's own store
MR.n.free=3;MR.n.haven=3;
function phMrSide(f){return!!FACTIONS[f]||f==='neutral'||f==='pirate'}
// (25 Nov 2026) these wrap, not replace: your own depots' rosters (409_depminers.js) were being dropped by mrTick
{const o0=mrSites;mrSites=function(){const L=o0.apply(this,arguments);for(const sid in S.stations){const R=S.stations[sid];if(R&&phMrSide(R.owner)&&MR.n[R.kind]&&!L.includes('S.'+sid))L.push('S.'+sid)}
  for(const oid in S.outposts){const o=S.outposts[oid];if(o&&phMrSide(o.owner)&&o.type!=='yard'&&!L.includes('O.'+oid))L.push('O.'+oid)}return L}}
{const o0=mrOn;mrOn=function(st){if(!!st&&phMrSide(st.owner)&&!!MR.n[st.kind]&&!(st.o&&st.o.type==='yard'))return true;return o0.apply(this,arguments)}}
{const o=mrSrcs;mrSrcs=function(st){if(st&&st.owner==='neutral')return st.R?[storeOf(st.R)]:[st.o.stock];return o.apply(this,arguments)}}
// the Unbound's ore mined at the Hollow waits in their miners' holds until there's a freighter's worth
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Fleets in muster'],v=invVec(S.phHo||{});for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}catch(e){}return r},'472_physical');}
// a fenced delivery is the Unbound's once it reaches the Wrack: the Compact freighter unloads into their store
{const o=haulArrive;haulArrive=function(t){if(t&&t.side==='neutral'&&String(t.key||'').startsWith('fence:in')&&t.to==='wr'&&!t.own&&!t.car){cvEnd(t,true);const R=S.stations.wr;inv.addAll(R&&R.owner==='pirate'?storeOf(R):S.econ.stock.pirate,t.load||{});t.load={};return}return o.apply(this,arguments)}}
