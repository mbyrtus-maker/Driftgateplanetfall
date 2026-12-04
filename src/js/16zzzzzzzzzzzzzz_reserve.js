//@src 16zzzzzzzzzzzzzz_reserve.js
// ============================================================ project reserves and supply contracts (user, 2 Dec 2026)
// The user: "AI strategizes it will need more copper to build capitals and maintain fleets and thus prepares by stocking more
// resources and/or adding jobs to the job board prior to construction of large capital ship." "Lead time is any time when the
// faction wants to build a capital ship or stationworks project. It will need to trigger building the reserve to accomplish
// those projects and maintain normal operations. Contract is supply and demand."
//   - The project: whenever a power wants a shipyard, a carrier, a destroyer, an escort or station works at a station it
//     stocks from its warehouse, that is its project (one at a time, in that order).
//   - The reserve: the project's cost plus RES.opsH hours of normal operations (what it has been spending on finished goods,
//     a running average). What the warehouse holds above the operations share is moved into the project each minute (funding,
//     below); until it is complete the power is in saving mode (capNeed: the workshop's extras stop, imports go to what's short).
//   - Miners: each of its stations and depots works one extra miner while a project is pending.
//   - Supply contracts: every minute it posts, for each ore it is short of (the raw ore its shortfall is made of), an order on
//     the board: delivered to any of its docks, paid from its treasury. The price follows supply and demand: the ore's base
//     value, raised by how far short the power is and by how long the order has gone unfilled (up to RES.pMax), lowered as it
//     fills. The player and independent miners take them as any order; freeports sell into them from their shelves when the
//     price beats their own. Goods and credits only move, so the ledger stays exact.
const RES={near:.9,stuck:1200,on:true,share:.5,opsH:.25,goods:['plate','wire','coil','missile','torpedo','frame','drone'],ores:['cu','fe','ir','xc'],every:60,cap:400,life:1800,pMax:2.5,ageK:.1,min:10,fpKeep:27,mine:1,lead:1800};
let RES_HOLD=null,RES_IN=0;
function resOf(f){S.res=S.res||{};return S.res[f]=S.res[f]||{acc:{},rate:{},t0:S.T,proj:null}}
function resStores(f){return[S.econ.stock[f],S.econ.fleet[f]].filter(Boolean)}
function resHave(f,k){let n=0;for(const s of resStores(f))n+=s[k]||0;return n}
function resOps(f){const r=resOf(f).rate,o={};for(const k of RES.goods){const v=Math.ceil((r[k]||0)*RES.opsH);if(v>0)o[k]=v}return o}
function resNeed(f){const P=resOf(f).proj;if(!P)return null;const o={...resOps(f)},L=resLeft(P);for(const k in L)o[k]=(o[k]||0)+L[k];return o}
// ---- what it spends on finished goods (not the workshop turning one good into another, not the projects themselves)
{const o=takeFrom;takeFrom=function(req,srcs){const r=o.apply(this,arguments);try{if(r&&!RES_IN&&S&&S.econ&&srcs){for(const f of FAC_IDS){if(!srcs.some(s=>s&&(s===S.econ.stock[f]||s===S.econ.fleet[f])))continue;const A=resOf(f).acc;for(const k of RES.goods)if(req[k]>0)A[k]=(A[k]||0)+req[k];break}}}catch(e){}return r}}
{const o=factionIndustry;factionIndustry=function(){RES_IN++;try{return o.apply(this,arguments)}finally{RES_IN--}}}
function resRates(){for(const f of FAC_IDS){const R=resOf(f),dt=S.T-R.t0;if(dt<600)continue;const h=dt/3600;for(const k of RES.goods){const now=(R.acc[k]||0)/h;R.rate[k]=R.rate[k]==null?now:R.rate[k]*.5+now*.5}R.acc={};R.t0=S.T}}
// ---- the project a power wants next (its preconditions as the yards and devTick have them, affordability aside)
function resEscFirst(f){const R=resOf(f),ev=S.events.some(e=>e.type==='escbuild'&&e.att===f&&e.stage!=='done'),n=facEsc(f).length+(ev?1:0),cap=ESC_CAP[f]||0;
  if(n>=cap||(R.escLaid||0)>=cap){R.escDone=1}if(n>=cap)return false;return!R.escDone||R.lastCap==='car'||R.lastCap==='dst'}   /* the first fill ends once cap escorts have been laid down, alive or not (escorts dying as they came stalled every carrier and destroyer) */
function resWant(f){const T=S.T,ev=t=>S.events.some(e=>e.type===t&&e.att===f&&e.stage!=='done');
  if(!S.yards[f]){if(T>300&&!ev('yardbuild'))return{k:'yard',cost:yardCost(f)};return null}
  // (user, 4 Dec 2026) escorts first, once: a power fills its escort cap (ESC_CAP, 3) before its first carrier or destroyer;
  // after that an escort comes next whenever the last capital laid down was a carrier or a destroyer and the power is below
  // the cap ("Escorts have better fighter cover for destroyers and better firepower for carriers": the galaxy runs had carriers
  // and destroyers rebuilt so constantly that escorts, last in line, came 1-2 a galaxy)
  const RR=resOf(f),escShort=resEscFirst(f);
  if(escShort){if(!ev('escbuild')&&capGateOK(f,ESCORT_TIME+RES.lead))return{k:'esc',cost:escCostF(f)};}
  else{
  if(!ev('frigbuild')&&facCar(f).length<1&&capGateOK(f,FRIGATE_TIME+RES.lead))return{k:'car',cost:carCostF(f)};
  if(typeof dstCost==='function'&&!ev('dstbuild')&&facDst(f).length<DST.cap&&capGateOK(f,ESCORT_TIME*DST.timeK+RES.lead))return{k:'dst',cost:dstCost(f)};}
  let best=null;for(const id in S.stations){const R=S.stations[id];if(R.owner!==f||isDepotF(R))continue;for(const[k,w]of devPick(f,R)){const c=devNext(R,k);if(c&&(!best||w>best.w))best={w,R,dk:k,c}}}
  return best?{k:'dev',cost:best.c,sid:best.R.sid,dk:best.dk}:null}
function resProjTick(){for(const f of FAC_IDS){const R=resOf(f);if(R.proj&&resProg(R.proj)>0&&resStillWanted(f,R.proj))continue;const w=resWant(f);if(!w){if(R.proj)resRefund(R.proj,S.econ.stock[f]);R.proj=null;continue}const key=w.k+(w.sid?':'+w.sid+':'+w.dk:'');
  if(!R.proj||R.proj.key!==key){if(R.proj)resRefund(R.proj,S.econ.stock[f]);R.proj={...w,key,since:S.T,fund:{}};if(f===S.player.sworn)feed(`${FACTIONS[f].short} is building a reserve for ${resName(R.proj)}.`,'info')}}}
// a project already being funded is kept while it can still be built (so its materials aren't shuffled between projects)
function resStillWanted(f,P){const ev=t=>S.events.some(e=>e.type===t&&e.att===f&&e.stage!=='done');
  if(P.k==='yard')return!S.yards[f]&&!ev('yardbuild');if(!S.yards[f])return false;const escShort=resEscFirst(f);   /* escorts first (user, 4 Dec 2026): a carrier or destroyer being funded gives way */
  if(P.k==='car')return!escShort&&!ev('frigbuild')&&facCar(f).length<1;if(P.k==='dst')return!escShort&&!ev('dstbuild')&&facDst(f).length<DST.cap;if(P.k==='esc')return!ev('escbuild')&&facEsc(f).length<(ESC_CAP[f]||0);
  if(P.k==='dev'){const R=S.stations[P.sid];if(!R||R.owner!==f)return false;const c=devNext(R,P.dk);return!!c&&JSON.stringify(c)===JSON.stringify(P.cost)}return false}
function resName(P){return P.k==='yard'?'a capital shipyard':P.k==='car'?'a carrier':P.k==='dst'?'a destroyer':P.k==='esc'?'an escort':`station works (${(DEV_TXT[P.dk]||[P.dk])[0]})`}
// ---- funding (user, 2 Dec 2026: "Have capitals and station works build with a progress bar. So as materials are pumped into
// their project they are moved off the market and the progress bar increments accordingly."). Every minute a power moves what
// its warehouse holds above its operations share into its project (P.fund: off the market, counted in the ledger as Projects);
// the progress is the share of the project's value funded; at 100% it is laid down (a capital goes on its usual build timer,
// station works go up at once). The yards and devTick no longer start a power's projects from its warehouse.
let RES_BLOCK=0;
{const o=haveIn;haveIn=function(req,srcs){if(RES_BLOCK&&RES.on&&srcs&&srcs.length===1&&S&&S.econ){for(const f of FAC_IDS)if(srcs[0]===S.econ.stock[f])return false}return o.apply(this,arguments)}}
{const o=capitalTick;capitalTick=function(){RES_BLOCK++;RES_IN++;try{return o.apply(this,arguments)}finally{RES_BLOCK--;RES_IN--}}}
{const o=devBuild;devBuild=function(R,k,srcs){if(RES.on&&RES_BLOCK&&R&&FAC_IDS.includes(R.owner)&&!isDepotF(R))return false;return o.apply(this,arguments)}}
{const o=devTick;devTick=function(){RES_BLOCK++;RES_IN++;try{return o.apply(this,arguments)}finally{RES_BLOCK--;RES_IN--}}}
function resVal(o){let v=0;for(const k in o)v+=baseValue(k)*o[k];return v}
function resProg(P){if(!P||!P.cost)return 0;let a=0,b=0;for(const k in P.cost){const w=baseValue(k);b+=w*P.cost[k];a+=w*Math.min(P.cost[k],(P.fund&&P.fund[k])||0)}return b?a/b:1}
function resLeft(P){const o={};for(const k in P.cost){const d=P.cost[k]-((P.fund&&P.fund[k])||0);if(d>0)o[k]=d}return o}
// (user, 2 Dec 2026: "Projects take only part of the surplus, let's keep the galaxy hopping") a power's project draws at most
// RES.share of what's above the operations share each minute; the rest stays for strikes and everything else. A player's queue
// (no keep) takes what its station's store holds.
function resFund(P,src,keep,share){P.fund=P.fund||{};for(const k in P.cost){const want=P.cost[k]-(P.fund[k]||0);if(want<=0)continue;const sur=(src[k]||0)-((keep&&keep[k])||0);const m=Math.min(want,Math.floor(share?sur*share:sur));if(m>0)inv.add(P.fund,k,inv.take(src,k,m))}}
function resRefund(P,to){if(P&&P.fund){inv.addAll(to,P.fund);P.fund={}}}
// lay a power's funded project down
function resStart(f,P){const T=S.T,force={...P.fund};P.fund={};
  if(P.k==='yard'){S.events.push({id:S.nextId++,type:'yardbuild',att:f,sector:yardHome(f),force,until:T+YARD_TIME,stage:'building'});if(covered(yardHome(f))||f===S.player.sworn)feed(`${FACTIONS[f].short} has begun building a capital shipyard at ${DEF[yardHome(f)].name}.`,'warn');return true}
  const Y=S.yards[f];if(!Y){inv.addAll(S.econ.stock[f],force);return false}
  if(P.k==='car'||P.k==='dst'||P.k==='esc')resOf(f).lastCap=P.k;if(P.k==='esc')resOf(f).escLaid=(resOf(f).escLaid||0)+1;
  if(P.k==='car'){S.events.push({id:S.nextId++,type:'frigbuild',t0:T,yard:f,att:f,sector:Y.sector,force,until:T+FRIGATE_TIME*(CAR_K[f]||1),stage:'building'});return true}
  if(P.k==='esc'){S.events.push({id:S.nextId++,type:'escbuild',t0:T,yard:f,att:f,sector:Y.sector,force,until:T+ESCORT_TIME,stage:'building'});return true}
  if(P.k==='dst'){S.events.push({id:S.nextId++,type:'dstbuild',t0:T,yard:f,att:f,sector:Y.sector,force,until:T+ESCORT_TIME*DST.timeK,stage:'building'});return true}
  if(P.k==='dev'){const R=S.stations[P.sid];if(R&&R.owner===f&&devBuild(R,P.dk,[force])){inv.addAll(S.econ.stock[f],force);const lvl=devOf(R)[P.dk];if(friendSide(f)||covered(R.sid))feed(`${R.name} has ${lvl>1?'upgraded its':'added a'} ${DEV_TXT[P.dk][0]}${lvl>1?' to level '+lvl:''}.`,friendSide(f)?'info':'news');return true}inv.addAll(S.econ.stock[f],force);return false}
  inv.addAll(S.econ.stock[f],force);return false}
// (3 Dec 2026, user: the galaxy run showed projects stuck at 73-95% for hours, one missing a few coil while the power held
// dozens: what counts as on hand (warehouse and fleet stores, resHave) is what the project can draw on, so no supply order went
// up, yet funding drew only on the warehouse, half the surplus at a time rounded down, so the last units never moved; and the
// operations share kept every new coil for strikes that were short of it anyway.) Now: a project draws on the warehouse and then
// the fleet stores; at least one unit moves when there is any surplus; and a project that is 90% funded, or has gone RES.stuck
// seconds without progress, takes what it lacks even from the operations share, so it gets laid down.
function resFundF(f,P){const ops=resOps(f),stores=resStores(f),pr=resProg(P),late=pr>=RES.near||(P.lastP!=null&&pr<=P.lastP+1e-9&&S.T-(P.lastT||P.since||S.T)>=RES.stuck);
  P.fund=P.fund||{};for(const k in P.cost){let want=P.cost[k]-(P.fund[k]||0);if(want<=0)continue;const have=resHave(f,k),sur=late?have:have-(ops[k]||0);if(sur<=0)continue;
    let m=Math.min(want,late?sur:Math.max(1,Math.floor(sur*RES.share)));for(const src of stores){if(m<=0)break;const got=inv.take(src,k,Math.min(m,src[k]||0));if(got>0){inv.add(P.fund,k,got);m-=got}}}
  const p2=resProg(P);if(P.lastP==null||p2>P.lastP+1e-9){P.lastP=p2;P.lastT=S.T}}
function resFundTick(){for(const f of FAC_IDS){const R=resOf(f),P=R.proj,st=S.econ.stock[f];if(!P||!st)continue;RES_IN++;try{resFundF(f,P)}finally{RES_IN--}
  if(resProg(P)>=1-1e-9){if(resStart(f,P))R.done=(R.done||0)+1;R.proj=null}}}
// the projects' funds are on the ledger
{const o=ledger;ledger=function(){const r=o.apply(this,arguments);try{const L=r.L['Projects']=rawZ();for(const f of FAC_IDS){const P=S.res&&S.res[f]&&S.res[f].proj;if(P&&P.fund)invVec(P.fund,L)}for(const Q of resPlayerQueues())for(const x of Q)if(x.fund)invVec(x.fund,L);for(const e of RAWS)r.tot[e]=(r.tot[e]||0)+L[e]}catch(e){console.error(e)}return r}}
// ---- supply contracts
function resShortRaw(f){const N=resNeed(f);if(!N)return null;const short={};for(const k in N){const d=N[k]-resHave(f,k);if(d>0)short[k]=d}
  // the workshop turns wire, plate and spare ore into what's short, so what it already holds counts first (2 Dec 2026: copper
  // orders stayed up while 3,000 wire sat in the warehouse)
  const ops=resOps(f),spare={};for(const k of['wire','plate','coil'])if(!short[k]){const x=resHave(f,k)-(ops[k]||0)-((N&&N[k])||0);if(x>0)spare[k]=x}
  const v=invVec(short),sv=invVec(spare),out={};for(const e of RES.ores){const d=Math.ceil((v[e]||0)-(sv[e]||0)-Math.max(0,resHave(f,e)-80));if(d>=RES.min)out[e]=d}return out}
function resUnit(c,f,shortTot){const age=(S.T-c.t0)/600;return Math.ceil(baseValue(c.item)*Math.min(RES.pMax,1+Math.min(1,shortTot)+age*RES.ageK))}
function resPrice(c){c.unit=c.unit||1;c.reward=Math.max(c.n,Math.round(c.unit*c.n))}
function resContracts(){S.contracts=S.contracts||[];
  for(const f of FAC_IDS){const sh=resOf(f).proj?resShortRaw(f):null,mine=S.contracts.filter(c=>c.sup&&!c.pq&&c.fac===f);
    for(const c of mine){if(!sh||!sh[c.item]||c.until<S.T){S.contracts.splice(S.contracts.indexOf(c),1)}}
    if(!sh)continue;const need=resNeed(f),tot=Object.values(invVec(need)).reduce((a,b)=>a+b,0)||1;
    for(const e in sh){let c=S.contracts.find(x=>x.sup&&x.fac===f&&x.item===e);const want=Math.min(RES.cap,sh[e]);
      if(!c){c={id:S.nextId++,fac:f,item:e,n:want,n0:want,t0:S.T,until:S.T+RES.life,sup:1};S.contracts.push(c);if(f===S.player.sworn)feed(`${FACTIONS[f].short} posts a supply order: ${want} ${ITEMS[e].name} for ${resName(resOf(f).proj)}.`,'info')}
      else if(c.n<want){c.n=want;c.n0=Math.max(c.n0||0,want)}
      c.unit=resUnit(c,f,sh[e]/tot*RES.ores.length);resPrice(c)}}}
// freeports sell into a supply order from their shelves when its price beats their own
function resFreeports(){for(const c of S.contracts||[]){if(!c.sup||!(c.n>0))continue;const f=c.fac,to=c.dest&&S.stations[c.dest]?storeOf(S.stations[c.dest]):S.econ.stock[f];if(!to)continue;
  for(const F of FREEPORTS){if(!(c.n>0))break;const R=S.stations[F.sid];if(!isFreeF(R))continue;const fs=dStore(R),av=Math.floor((fs[c.item]||0)-RES.fpKeep);if(av<1)continue;mkOf(R);
    const ask=Math.ceil(stPrice(R,c.item));if(c.unit<ask)continue;const purse=f==='player'?(S.player.credits||0):(S.econ.treasury[f]||0),m=Math.min(av,c.n,Math.floor(purse/c.unit));if(m<1)continue;
    const got=inv.take(fs,c.item,m);if(!got)continue;const paid=transfer(f,'neutral',c.unit*got);inv.add(to,c.item,got);R.mk[c.item]=(R.mk[c.item]||0)-got;
    c.n-=got;c.reward=Math.max(0,c.reward-paid);S.resFp=(S.resFp||0)+got}}
  S.contracts=(S.contracts||[]).filter(c=>!c.sup||c.n>0)}
function resTick(){if(!RES.on||!S||NET.cl||S.training)return;const m=Math.floor(S.T/RES.every);if(S.resMin===m)return;S.resMin=m;
  resRates();resProjTick();resFundTick();resContracts();resFreeports();resPlayerTick()}
{const o=strategicTick;strategicTick=function(){try{resTick()}catch(e){console.error(e)}return o.apply(this,arguments)}}
// ============================================================ the player's faction queues projects (user, 2 Dec 2026)
// "For a player faction, they can also 'queue' a stationworks project or capital prior to having the materials and the faction
// will begin its project reserve just like the AI." "Also move station works and capital ships into the same build screen."
// A declared faction's station can queue a capital ship (escort, destroyer, carrier), a building or station works (a
// development module). The first project in the queue is funded each minute from that station's store (moved off the market
// into the project, the progress bar its funded share); what it still lacks is posted as supply orders paid from your credits
// for the parts it lacks (freeports sell into them from their shelves; anyone can deliver), into that station's store. The whole
// queue is funded in order. Funded, a project is laid down as if you'd built it there.
function resPlayerQueues(){const L=[];if(S&&S.player&&S.player.pq)L.push(S.player.pq);return L}
function pqName(x){return x.kind==='esc'?'Escort':x.kind==='dst'?'Destroyer':x.kind==='car'?'Carrier':x.kind==='bld'?(STA.B[x.arg]||[x.arg])[0]:(DEV_TXT[x.arg]||[x.arg])[0]+' (station works)'}
function pqCost(P,R,kind,arg){return kind==='esc'?escCost('player'):kind==='dst'?dstCost('player'):kind==='car'?carCostF('player'):kind==='bld'?{...STA.bcost}:kind==='dev'?devNext(R,arg):null}
function pqAdd(P,R,kind,arg){if(!P.decl)return null;const c=pqCost(P,R,kind,arg);if(!c)return null;P.pq=P.pq||[];const same=P.pq.find(x=>x.sid===R.sid&&x.kind===kind&&x.arg===arg);if(same)return`${pqName(same)} is already queued at ${R.name}.`;
  P.pq.push({id:S.nextId++,kind,arg,sid:R.sid,cost:c,fund:{},t0:S.T});return`✓ Queued at ${R.name}: ${pqName(P.pq[P.pq.length-1])}. Your faction is building a reserve for it; supply orders go up for what's missing, and it is laid down when funded.`}
function pqCancel(P,id){const Q=P.pq||[],i=Q.findIndex(x=>String(x.id)===String(id));if(i<0)return'Not in the queue.';const x=Q.splice(i,1)[0],R=S.stations[x.sid];inv.addAll(R&&R.owner==='player'?R.stock:P.vault,x.fund||{});
  S.contracts=(S.contracts||[]).filter(c=>c.pqx!==x.id);return`✓ ${pqName(x)} taken off the queue; its materials are back in the store.`}
function pqLay(P,x,R){const Pp=Object.create(P);Pp.cargo=x.fund;let msg;
  if(x.kind==='esc'||x.kind==='dst'||x.kind==='car')msg=capBuild(Pp,R,x.kind);else if(x.kind==='bld')msg=staBuild(Pp,R,x.arg);else if(x.kind==='dev')msg=devBuild(R,x.arg,[x.fund])?`✓ ${DEV_TXT[x.arg][0]} built (level ${devOf(R)[x.arg]}).`:'Not ready.';
  return msg}
function resPlayerTick(){const P=S.player;if(!P||!P.pq||!P.pq.length)return;S.contracts=S.contracts||[];
  // fund the whole queue in order: the first takes what it needs from its station's store, the next what's left
  for(const x of P.pq.slice()){const R=S.stations[x.sid];if(!R||R.owner!=='player'){pqCancel(P,x.id);continue}
    if(x.kind==='dev'){const c=devNext(R,x.arg);if(!c){pqCancel(P,x.id);continue}x.cost=c}resFund(x,R.stock,null)}
  for(const x of P.pq.slice()){const R=S.stations[x.sid];if(!R||resProg(x)<1-1e-9)continue;const msg=pqLay(P,x,R);
    if(String(msg).startsWith('✓')){inv.addAll(R.stock,x.fund);P.pq.splice(P.pq.indexOf(x),1);S.contracts=S.contracts.filter(c=>c.pqx!==x.id);feed(`Project complete: ${msg.slice(2)}`,'good')}
    else if(x.why!==msg){x.why=msg;feed(`${pqName(x)} at ${R.name} is funded but can't be laid down yet: ${msg}`,'warn')}}
  // supply orders for the parts each project still lacks (your station doesn't turn ore into parts as a power's workshop does):
  // freeports sell into them from their shelves, and anyone can deliver
  for(const x of P.pq){const R=S.stations[x.sid];if(!R)continue;const left=resLeft(x),tot=resVal(x.cost)||1;
    for(const c of S.contracts.filter(c=>c.pqx===x.id&&!(left[c.item]>(R.stock[c.item]||0))))S.contracts.splice(S.contracts.indexOf(c),1);
    for(const k in left){const need=Math.ceil(left[k]-(R.stock[k]||0));if(need<1)continue;let c=S.contracts.find(y=>y.pqx===x.id&&y.item===k);
      if(!c){c={id:S.nextId++,fac:'player',item:k,n:Math.min(RES.cap,need),n0:Math.min(RES.cap,need),t0:S.T,until:S.T+RES.life,sup:1,pq:1,pqx:x.id,dest:x.sid};S.contracts.push(c)}
      else{c.n=Math.min(RES.cap,need);if(c.until<S.T){c.t0=S.T;c.until=S.T+RES.life}}
      c.unit=resUnit(c,'player',resVal({[k]:need})/tot);resPrice(c)}}}
// a capital or building you can't pay for yet is queued (a declared faction only)
{const o=capBuild;capBuild=function(P,R,kind){const m=o.apply(this,arguments);if(RES.on&&P&&/^It needs/.test(m)&&P.decl&&R)return pqAdd(P,R,kind)||m;return m}}
{const o=staBuild;staBuild=function(P,R,k){const m=o.apply(this,arguments);if(RES.on&&P&&/^A building needs/.test(m)&&P.decl&&R)return pqAdd(P,R,'bld',k)||m;return m}}
// the station screen: buildings, capital ships and station works in one place, with the queue and its progress
function pqBar(p){const w=Math.round(p*100);return`<span style="display:inline-block;width:120px;height:6px;background:rgba(255,255,255,.12);vertical-align:middle;margin:0 6px"><span style="display:block;width:${w}%;height:6px;background:var(--amber,#f0b24a)"></span></span>${w}%`}
{const o=coDetail;coDetail=function(P,b){let h=o.apply(this,arguments);try{if(!RES.on||!b||!b.R||b.R.owner!=='player')return h;const R=b.R,srcs=[P.cargo,R.stock];
  // a declared faction may press a building or capital it can't pay for yet: it is queued
  if(P.decl)h=h.replace(/(<button class="btn sm" type="button" data-co="(?:stabld|capbld)" data-arg="[^"]*"[^>]*?) disabled>/g,'$1 title="Queue it: your faction builds the reserve">');
  const Q=(P.pq||[]).filter(x=>x.sid===R.sid);let s=`<div class="lab" style="margin-top:14px">Station works · development modules</div><div class="act" style="flex-wrap:wrap;margin-top:6px">`;
  for(const k of['store','prod','def','armor','hangar','life']){const c=devNext(R,k);if(!c)continue;const can=haveIn(c,srcs);s+=`<button class="btn sm" type="button" data-co="pqdev" data-arg="${R.sid}:${k}" title="${esc(Object.keys(c).map(i=>c[i]+' '+ITEMS[i].name).join(', '))}" ${can||P.decl?'':'disabled'}>${esc(DEV_TXT[k][0])} ${(devOf(R)[k]||0)+1}${can?'':' · queue'}</button>`}
  s+=`</div>`;
  if(Q.length){s+=`<div class="lab" style="margin-top:14px">Projects · funded from this store as materials come in</div>`;Q.forEach((x,i)=>{const ord=(S.contracts||[]).filter(c=>c.pqx===x.id);
    s+=`<div style="margin:6px 0"><b>${esc(pqName(x))}</b>${i===0&&(P.pq[0]===x)?pqBar(resProg(x)):' <span class="note">waiting its turn</span>'} <button class="btn sm" type="button" data-co="pqcancel" data-arg="${x.id}">Cancel</button>${ord.length?`<div class="note">Supply orders: ${ord.map(c=>`${c.n} ${ITEMS[c.item].name} at ${c.unit} cr`).join(' · ')}</div>`:''}</div>`})}
  else if(P.decl)s+=`<div class="note" style="margin-top:6px">Press a building, capital ship or station work you can't yet pay for to queue it: your faction funds it as materials come in.</div>`;
  h+=s}catch(e){console.error(e)}return h}}
{const o=coClick;coClick=function(act,arg){if(act==='pqdev'||act==='pqcancel'){const P=S.player;if(act==='pqcancel')coErr=pqCancel(P,arg);else{const[sid,k]=String(arg).split(':'),R=S.stations[sid];if(!R||R.owner!=='player'){coErr='Not your station.'}else{const c=devNext(R,k);if(!c)coErr='Nothing more to build there.';else if(haveIn(c,[P.cargo,R.stock])){coErr=devBuild(R,k,[R.stock,P.vault,P.cargo])?`✓ ${DEV_TXT[k][0]} built (level ${devOf(R)[k]}).`:'Not enough materials.'}else coErr=pqAdd(P,R,'dev',k)||'Declare a faction to queue projects.'}}renderCompany();return}return o.apply(this,arguments)}}

// ---- freeport requests the pilots leave (3 Dec 2026, user: "Doesn't the AI freeport compacts build haulers if missions aren't
// taken on by pilots within a certain time frame?"): a freeport request nobody has taken for FPO.wait seconds goes by the
// Compact's own freighter from another freeport's shelf (or the Compact's stores) holding the goods; the request comes off the
// board. Goods only move (a convoy that can be raided), so the ledger stays exact.
const FPO={wait:300,full:1.25,part:.5};
function fpoTick(){if(NET.cl||!S||!S.contracts)return;for(const c of S.contracts.slice()){if(c.fac!=='neutral'||c.sup||c.blk||c.ind||c.pq||!ITEMS[c.item]||!(c.n>0))continue;
    const R=S.stations[c.st];if(!R||!isFreeF(R))continue;c.seen=c.seen||S.T;if(S.T-c.seen<FPO.wait||(c.n0&&c.n<c.n0))continue;
    if((S.traders||[]).some(t=>t.kind==='haul'&&t.key==='fpo:'+c.id))continue;
    // (4 Dec 2026) the shelf holding the most, once it has FPO.full times the request; short of that, FPO.part of the best
    // shelf goes and the rest of the request stays on the board (most requests used to expire waiting for twice the stock)
    let src=null,from=null,best=0,bst=null,bfrom=null;for(const F of FREEPORTS){if(F.sid===c.st)continue;const B=S.stations[F.sid];if(!isFreeF(B)||!trPath(F.sid,c.st))continue;const st=dStore(B),h=st[c.item]||0;if(h>best){best=h;bst=st;bfrom=F.sid}}
    let want=c.n;if(best>=c.n*FPO.full){src=bst;from=bfrom}
    if(!src){const N=S.econ.stock.neutral;const h=fpNear(c.st);if(N&&(N[c.item]||0)>=c.n&&h&&h.sid!==c.st){src=N;from=h.sid}}
    if(!src&&bst&&Math.floor(best*FPO.part)>=Math.max(1,Math.ceil(c.n*.25))){src=bst;from=bfrom;want=Math.min(c.n,Math.floor(best*FPO.part))}
    if(!src||!from||!trPath(from,c.st))continue;const n=inv.take(src,c.item,want);if(n<=0)continue;
    const t=haulSend('neutral',from,c.st,{[c.item]:n},'fpo:'+c.id+(n<c.n?':'+S.T:''),`the Compact's own run for ${R.name}'s request`);if(!t){inv.add(src,c.item,n);continue}
    if(n>=c.n)S.contracts.splice(S.contracts.indexOf(c),1);else{c.n-=n;c.n0=c.n;c.seen=S.T}
    if(covered(c.st))feed(`No pilot took ${R.name}'s request: the Freeport Compact is sending its own freighter with ${n} ${ITEMS[c.item].name}.`,'info')}}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{fpoTick()}catch(e){console.error(e)}return r}}

// ---- a carrier's order nobody has taken for CAR_JOB.wait seconds (user, 4 Dec 2026): the power buys the goods from a freeport's
// shelf at the order's price (paid to the Compact) and ships them to the order's dock in its own convoy (a real, raidable
// convoy); the order comes off the board
function carJobTick(){if(NET.cl||!S||!S.contracts)return;for(const c of S.contracts.slice()){if(!c.car||!c.st||c.ind||!(c.n>0)||!ITEMS[c.item]||!FAC_IDS.includes(c.fac))continue;
    c.t0=c.t0||S.T;if(S.T-c.t0<CAR_JOB.wait||(c.n0&&c.n<c.n0))continue;const D=S.stations[c.st];if(!D||D.owner!==c.fac)continue;
    // the freeport whose shelf holds the most of it (a shelf rarely holds a whole carrier's order: part of it goes, the rest stays up)
    if(haulBusy('carjob:'+c.id)||S.T<(c.cjT||0))continue;c.cjT=S.T+120;let F=null,best=0;for(const x of FREEPORTS){const B=S.stations[x.sid];if(!isFreeF(B)||!trPath(x.sid,c.st))continue;const q=dStore(B)[c.item]||0;if(q>best){best=q;F=x.sid}}
    const n0=Math.min(c.n,best);if(!F||n0<Math.min(c.n,CAR_JOB.min))continue;const price=Math.round(c.reward*n0/c.n);if((S.econ.treasury[c.fac]||0)<price)continue;
    const n=inv.take(dStore(S.stations[F]),c.item,n0);if(n<=0)continue;const t=haulSend(c.fac,F,c.st,{[c.item]:n},'carjob:'+c.id,`supplies for the carrier ${c.carName||''}`.trim());
    if(!t){inv.add(dStore(S.stations[F]),c.item,n);continue}const paid=transfer(c.fac,'neutral',price);c.reward=Math.max(0,c.reward-paid);c.n-=n;if(c.n<=0)S.contracts.splice(S.contracts.indexOf(c),1)}}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{carJobTick()}catch(e){console.error(e)}return r}}

// ---- a power's colony short of what its warehouse can't send (4 Dec 2026: the galaxy runs showed Halcyon's first colony, on a
// rock world with no Biomass to farm, out of food by hour 5 and stuck at about 21k people while the farming colonies grew on;
// the freeports' shelves held their food untouched): the power buys it from the nearest freeport's shelf that can spare it (the
// shelf keeps COB.keep), pays the Compact COB.markup times its value, and ships it in its own convoy. Goods only move.
const COB={keep:40,markup:1.3};
function coBuyTick(){if(NET.cl||!S||!S.cols)return;for(const c of S.cols){const f=c.owner;if(!FAC_IDS.includes(f)||coBlocked(c)||haulBusy('cob:'+c.id))continue;
    const st=S.econ.stock[f];if(!st)continue;const load={};let cost=0,F=null;
    for(const k of coNeeds(c)){if(coHours(c,k)>=CO.aiHrs)continue;const need=Math.ceil(coRate(c,k)*CO.aiFill)-(c.store[k]||0)-Math.max(0,(st[k]||0)-8);if(need<=0)continue;
      if(!F){let bh=99;for(const x of FREEPORTS){const B=S.stations[x.sid];if(!isFreeF(B)||!trPath(x.sid,c.sid)||(dStore(B)[k]||0)<=COB.keep)continue;const h=HOP[x.sid][c.sid];if(h<bh){bh=h;F=x.sid}}}
      if(!F)continue;const n=Math.min(need,Math.max(0,Math.floor((dStore(S.stations[F])[k]||0)-COB.keep)));if(n>0){load[k]=n;cost+=Math.ceil(baseValue(k)*COB.markup)*n}}
    if(!F||!Object.keys(load).length||(S.econ.treasury[f]||0)<cost)continue;const sh=dStore(S.stations[F]),got={};for(const k in load){const n=inv.take(sh,k,load[k]);if(n>0)got[k]=n}
    if(!Object.keys(got).length)continue;const t=haulSend(f,F,c.sid,got,'cob:'+c.id,'colony supplies');if(!t){inv.addAll(sh,got);continue}t.colId=c.id;
    let p=0;for(const k in got)p+=Math.ceil(baseValue(k)*COB.markup)*got[k];transfer(f,'neutral',p)}}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{coBuyTick()}catch(e){console.error(e)}return r}}
