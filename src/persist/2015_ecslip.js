//@src persist/2015_ecslip.js
// ============================================================ The powers lay down their economy ships (Matt, 23 Dec 2026; persistent galaxy only)
// Matt: "These will be built by AI and utilized by AI as well I hope?" They weren't: a power built one only with three times its plate
// and coil in the warehouse, and a power spends both as fast as it makes them, so none was built in 12 hours of any galaxy.
// See PLANETFALL_DESIGN.md, "The powers build their economy ships a little at a time".
//  - Each power now has one hull on the slip at its home station. Every ECS.every seconds a few parts go into it from the warehouse,
//    never the last of anything, until it is whole (S.ecSlip[f]; counted in the ledger). A power that lost its home waits.
//  - Order: a Salvage ship, a Mining barge, a Bulk Freighter, then the second Salvage ship and the second Bulk Freighter. A lost one
//    is laid down again.
//  - A capital ship destroyed in a system nobody has open leaves a wreck there, as one destroyed in view always has: its parts used to
//    drift off as dust at once. So there is something for a Salvage ship (a power's, a crew's or a pilot's) to go and get.
//  - A company's overseer hires a Salvage ship crew when there is a wreck in reach.
const ECS={every:30,from:1800,step:{plate:3,wire:2,coil:1,lattice:1,drone:1},floor:{plate:3,wire:10,coil:8,lattice:3,drone:8},ovK:4,at:[1500,3500]};
function ecsOf(f){S.ecSlip=S.ecSlip||{};return S.ecSlip[f]||(S.ecSlip[f]={cls:null,kit:{},barge:null})}
function ecsHas(f,cls){if(cls==='salvor')return svRuns().filter(r=>r.f===f&&!r.crew).length;
  if(cls==='bulkfr'){let n=spTrPool(f).bulkfr||0;for(const id in S.trHull||{})if(S.trHull[id].f===f&&S.trHull[id].cls==='bulkfr')n++;return n}
  let n=ecsOf(f).barge?1:0;for(const k in S.mrs||{})if(S.mrs[k].f===f)n+=S.mrs[k].m.filter(m=>m.c==='mbarge').length;return n}
function ecsNext(f){for(const[c,n]of[['salvor',1],['mbarge',1],['bulkfr',1],['salvor',SVR.n],['bulkfr',BF.ai.n]])if(ecsHas(f,c)<n)return c;return null}
function ecsTick(){for(const f of FAC_IDS){const st=S.econ.stock[f],home=FAC_HOME(f),R=S.stations[home];if(!st||!R||R.owner!==f)continue;const Q=ecsOf(f);
    if(!Q.cls)Q.cls=ecsNext(f);if(!Q.cls)continue;const c=HULL_COST[Q.cls];let left=0;
    for(const k in c){const need=c[k]-(Q.kit[k]||0);if(need<=0)continue;const n=Math.min(need,ECS.step[k]||1,Math.floor((st[k]||0)-(ECS.floor[k]||0)));if(n>0){inv.take(st,k,n);inv.add(Q.kit,k,n)}left+=c[k]-(Q.kit[k]||0)}
    if(left>0)continue;const kit=Q.kit,cls=Q.cls;Q.kit={};Q.cls=null;
    if(cls==='salvor')svRuns().push({id:S.nextId++,own:f,f,cls,home,kit,load:{},state:'dock',sector:home,path:[home],leg:0});
    else if(cls==='bulkfr'){const p=spTrPool(f);p.bulkfr=(p.bulkfr||0)+1}
    else Q.barge=kit}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training&&!S.unb&&S.T>=ECS.from&&S.T>=(S.ecsT||0)){S.ecsT=S.T+ECS.every;ecsTick()}}catch(e){console.error(e)}return r},'2015_ecslip');}
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L.Stations;for(const f in S.ecSlip||{})for(const x of[S.ecSlip[f].kit,S.ecSlip[f].barge]){const v=invVec(x||{});for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}}catch(e){}return r},'2015_ecslip');}

// ---- a capital lost out of view leaves its wreck
function ecsWreck(t){const s=S.sectors[t.sector];if(!s||t.queen||t.chrys||WORLDS[t.sector]||!t.load||!vecMass(t.load))return false;const cls=isEsc(t)?'escort':isCar(t)?'carrier':'frigate',C=CLASSES[cls];if(!C)return false;
  const a=rnd(0,TAU),r=rnd(...ECS.at),e={type:'ship',side:t.side,fac:t.side,cls,st:{radius:C.radius},q:q0(),x:Math.cos(a)*r,y:rnd(-300,300),z:Math.sin(a)*r,load:{},cargo:{},tok:t};
  for(const k of['load','store','upMat'])if(t[k]){inv.addAll(e.load,t[k]);t[k]={}}
  const w0=W,f0=feed;W={sid:t.sector};feed=()=>{};try{const w=makeWreck(e);if(w){w.broodAt=0;return true}toDebris(s,e.load);return false}finally{W=w0;feed=f0}}
{const o=killFrigateToken;killFrigateToken=function(t){try{if(!NET.cl&&t&&!S.training)ecsWreck(t)}catch(e){console.error(e)}return o.apply(this,arguments)}}

// ---- the overseer hires a Salvage ship crew
{const o=ovHireCls;ovHireCls=function(P,R){try{if((R.crew||[]).length&&!R.crew.some(c=>c.cls==='salvor')&&(S.econ.treasury[P.co&&P.co.w]||0)>=hullPrice('salvor')*ECS.ovK&&hullRatingOK(P,'salvor')&&svrFind(R.pid||'me',R.sid,SVR.crewHops,0))return'salvor'}catch(e){}return o.apply(this,arguments)}}
