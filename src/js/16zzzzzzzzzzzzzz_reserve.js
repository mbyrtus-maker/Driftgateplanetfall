//@src 16zzzzzzzzzzzzzz_reserve.js
// ============================================================ project reserves and supply contracts (user, 2 Dec 2026)
// The user: "AI strategizes it will need more copper to build capitals and maintain fleets and thus prepares by stocking more
// resources and/or adding jobs to the job board prior to construction of large capital ship." "Lead time is any time when the
// faction wants to build a capital ship or stationworks project. It will need to trigger building the reserve to accomplish
// those projects and maintain normal operations. Contract is supply and demand."
//   - The project: whenever a power wants a shipyard, a carrier, a destroyer, an escort or station works at a station it
//     stocks from its warehouse, that is its project (one at a time, in that order).
//   - The reserve: the project's cost plus RES.opsH hours of normal operations (what it has been spending on finished goods,
//     a running average). A project is only laid down once the warehouse can pay for it and still hold the operations share;
//     until then the power is in saving mode (capNeed: the workshop's extras stop, imports go to what's short).
//   - Miners: each of its stations and depots works one extra miner while a project is pending.
//   - Supply contracts: every minute it posts, for each ore it is short of (the raw ore its shortfall is made of), an order on
//     the board: delivered to any of its docks, paid from its treasury. The price follows supply and demand: the ore's base
//     value, raised by how far short the power is and by how long the order has gone unfilled (up to RES.pMax), lowered as it
//     fills. The player and independent miners take them as any order; freeports sell into them from their shelves when the
//     price beats their own. Goods and credits only move, so the ledger stays exact.
const RES={on:true,opsH:.25,goods:['plate','wire','coil','missile','torpedo','frame','drone'],ores:['cu','fe','ir','xc'],every:60,cap:400,life:1800,pMax:2.5,ageK:.1,min:10,fpKeep:27,mine:1,lead:1800};
let RES_HOLD=null,RES_IN=0;
function resOf(f){S.res=S.res||{};return S.res[f]=S.res[f]||{acc:{},rate:{},t0:S.T,proj:null}}
function resStores(f){return[S.econ.stock[f],S.econ.fleet[f]].filter(Boolean)}
function resHave(f,k){let n=0;for(const s of resStores(f))n+=s[k]||0;return n}
function resOps(f){const r=resOf(f).rate,o={};for(const k of RES.goods){const v=Math.ceil((r[k]||0)*RES.opsH);if(v>0)o[k]=v}return o}
function resNeed(f){const P=resOf(f).proj;if(!P)return null;const o={...resOps(f)};for(const k in P.cost)o[k]=(o[k]||0)+P.cost[k];return o}
// ---- what it spends on finished goods (not the workshop turning one good into another, not the projects themselves)
{const o=takeFrom;takeFrom=function(req,srcs){const r=o.apply(this,arguments);try{if(r&&!RES_IN&&S&&S.econ&&srcs){for(const f of FAC_IDS){if(!srcs.some(s=>s&&(s===S.econ.stock[f]||s===S.econ.fleet[f])))continue;const A=resOf(f).acc;for(const k of RES.goods)if(req[k]>0)A[k]=(A[k]||0)+req[k];break}}}catch(e){}return r}}
{const o=factionIndustry;factionIndustry=function(){RES_IN++;try{return o.apply(this,arguments)}finally{RES_IN--}}}
function resRates(){for(const f of FAC_IDS){const R=resOf(f),dt=S.T-R.t0;if(dt<600)continue;const h=dt/3600;for(const k of RES.goods){const now=(R.acc[k]||0)/h;R.rate[k]=R.rate[k]==null?now:R.rate[k]*.5+now*.5}R.acc={};R.t0=S.T}}
// ---- the project a power wants next (its preconditions as the yards and devTick have them, affordability aside)
function resWant(f){const T=S.T,ev=t=>S.events.some(e=>e.type===t&&e.att===f&&e.stage!=='done');
  if(!S.yards[f]){if(T>300&&!ev('yardbuild'))return{k:'yard',cost:yardCost(f)};return null}
  if(!ev('frigbuild')&&facCar(f).length<1&&capGateOK(f,FRIGATE_TIME+RES.lead))return{k:'car',cost:carCostF(f)};
  if(typeof dstCost==='function'&&!ev('dstbuild')&&facDst(f).length<DST.cap&&capGateOK(f,ESCORT_TIME*DST.timeK+RES.lead))return{k:'dst',cost:dstCost(f)};
  if(!ev('escbuild')&&facEsc(f).length<(ESC_CAP[f]||0)&&capGateOK(f,ESCORT_TIME+RES.lead))return{k:'esc',cost:escCostF(f)};
  let best=null;for(const id in S.stations){const R=S.stations[id];if(R.owner!==f||isDepotF(R))continue;for(const[k,w]of devPick(f,R)){const c=devNext(R,k);if(c&&(!best||w>best.w))best={w,R,dk:k,c}}}
  return best?{k:'dev',cost:best.c,sid:best.R.sid,dk:best.dk}:null}
function resProjTick(){for(const f of FAC_IDS){const R=resOf(f),w=resWant(f);if(!w){R.proj=null;continue}const key=w.k+(w.sid?':'+w.sid+':'+w.dk:'');
  if(!R.proj||R.proj.key!==key){R.proj={...w,key,since:S.T};if(f===S.player.sworn)feed(`${FACTIONS[f].short} is building a reserve for ${resName(R.proj)}.`,'info')}}}
function resName(P){return P.k==='yard'?'a capital shipyard':P.k==='car'?'a carrier':P.k==='dst'?'a destroyer':P.k==='esc'?'an escort':`station works (${(DEV_TXT[P.dk]||[P.dk])[0]})`}
// ---- the hold: while the yards and station works decide, a power's warehouse shows only what's above its operations share
{const o=haveIn;haveIn=function(req,srcs){if(RES_HOLD&&srcs&&S&&S.econ){for(const f in RES_HOLD){if(!srcs.includes(S.econ.stock[f]))continue;const H=RES_HOLD[f];for(const k in req){if(!H[k])continue;let n=0;for(const s of srcs)n+=(s&&s[k])||0;if(n<req[k]+H[k])return false}}}return o.apply(this,arguments)}}
function resHolding(fn){return function(){if(!RES.on)return fn.apply(this,arguments);const H={};for(const f of FAC_IDS)H[f]=resOps(f);RES_HOLD=H;RES_IN++;try{return fn.apply(this,arguments)}finally{RES_HOLD=null;RES_IN--}}}
capitalTick=resHolding(capitalTick);devTick=resHolding(devTick);
// saving mode while a project is pending (the workshop's extras stop; devTick keeps back half of the reserve)
{const o=capNeed;capNeed=function(f){if(RES.on&&FAC_IDS.includes(f)){const n=resNeed(f);if(n)return n}return o.apply(this,arguments)}}
// one more miner at its stations and depots while a project is pending
{const o=mrTarget;mrTarget=function(st){const n=o.apply(this,arguments);try{if(RES.on&&st&&FAC_IDS.includes(st.owner)&&st.R&&resOf(st.owner).proj)return n+RES.mine}catch(e){}return n}}
// ---- supply contracts
function resShortRaw(f){const N=resNeed(f);if(!N)return null;const short={};for(const k in N){const d=N[k]-resHave(f,k);if(d>0)short[k]=d}
  const v=invVec(short),out={};for(const e of RES.ores){const d=Math.ceil((v[e]||0)-Math.max(0,resHave(f,e)-80));if(d>=RES.min)out[e]=d}return out}
function resUnit(c,f,shortTot){const age=(S.T-c.t0)/600;return Math.ceil(baseValue(c.item)*Math.min(RES.pMax,1+Math.min(1,shortTot)+age*RES.ageK))}
function resPrice(c){c.unit=c.unit||1;c.reward=Math.max(c.n,Math.round(c.unit*c.n))}
function resContracts(){S.contracts=S.contracts||[];
  for(const f of FAC_IDS){const sh=resOf(f).proj?resShortRaw(f):null,mine=S.contracts.filter(c=>c.sup&&c.fac===f);
    for(const c of mine){if(!sh||!sh[c.item]||c.until<S.T){S.contracts.splice(S.contracts.indexOf(c),1)}}
    if(!sh)continue;const need=resNeed(f),tot=Object.values(invVec(need)).reduce((a,b)=>a+b,0)||1;
    for(const e in sh){let c=S.contracts.find(x=>x.sup&&x.fac===f&&x.item===e);const want=Math.min(RES.cap,sh[e]);
      if(!c){c={id:S.nextId++,fac:f,item:e,n:want,n0:want,t0:S.T,until:S.T+RES.life,sup:1};S.contracts.push(c);if(f===S.player.sworn)feed(`${FACTIONS[f].short} posts a supply order: ${want} ${ITEMS[e].name} for ${resName(resOf(f).proj)}.`,'info')}
      else if(c.n<want){c.n=want;c.n0=Math.max(c.n0||0,want)}
      c.unit=resUnit(c,f,sh[e]/tot*RES.ores.length);resPrice(c)}}}
// freeports sell into a supply order from their shelves when its price beats their own
function resFreeports(){for(const c of S.contracts||[]){if(!c.sup||!(c.n>0))continue;const f=c.fac,to=S.econ.stock[f];if(!to)continue;
  for(const F of FREEPORTS){if(!(c.n>0))break;const R=S.stations[F.sid];if(!isFreeF(R))continue;const fs=dStore(R),av=Math.floor((fs[c.item]||0)-RES.fpKeep);if(av<1)continue;mkOf(R);
    const ask=Math.ceil(stPrice(R,c.item));if(c.unit<ask)continue;const m=Math.min(av,c.n,Math.floor((S.econ.treasury[f]||0)/c.unit));if(m<1)continue;
    const got=inv.take(fs,c.item,m);if(!got)continue;const paid=transfer(f,'neutral',c.unit*got);inv.add(to,c.item,got);R.mk[c.item]=(R.mk[c.item]||0)-got;
    c.n-=got;c.reward=Math.max(0,c.reward-paid);S.resFp=(S.resFp||0)+got}}
  S.contracts=(S.contracts||[]).filter(c=>!c.sup||c.n>0)}
function resTick(){if(!RES.on||!S||NET.cl||S.training)return;const m=Math.floor(S.T/RES.every);if(S.resMin===m)return;S.resMin=m;
  resRates();resProjTick();resContracts();resFreeports()}
{const o=strategicTick;strategicTick=function(){try{resTick()}catch(e){console.error(e)}return o.apply(this,arguments)}}
