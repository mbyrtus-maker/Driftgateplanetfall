//@src persist/1985_colbalance.js
// ============================================================ Colony income tapers with size, and three faults (Matt, 22 Dec 2026; persistent galaxy only)
// Matt: "colonies seem to make a majority of the money not sure its balanced with depots/stations systems or even with each
// other type of colony" and, shown the analysis, "for now merge in these fixes". See "Colony income tapers with size" in
// PLANETFALL_DESIGN.md.
//  - Tax per head falls as a colony grows (CBL.tax: up to so many thousand people, cr per thousand an hour): 1,200 for the first
//    25,000, 600 up to 80,000, 300 beyond. Everything that pays by CO.tax follows (the tick, a strike's pay, a Haven's share)
//    and so does a colony's buying price (cqTaxHr). The owner's tax rate, loyalty and unrest work on it as before.
//  - A Bazaar's luxury trade pays 30 (40) cr per thousand people for each rare good, was 70 (140).
//  - A Loyal colony's extra tenth of tax was paid only while it was short of something: 448_colonies.js floors unrest at 0 in
//    the tick when every need is stocked, which wiped 499_loyalty.js's -0.1. It is paid here for those ticks.
//  - A power's gas rig stood idle when its warehouse's stock of all the well's gases together was high, so 900 t of Helion
//    stopped it with no Solvene left, and Med Supplies ran out across the galaxy. It now stops only when every gas is stocked.
//  - A base's own miners, out of view, stopped at 400 t of anything in the store (+300 a storage level), which the overseer's
//    ore reserves filled by themselves. Only ore above what the base keeps back counts now.
const CBL={tax:[[25,1200],[80,600],[Infinity,300]],loyal:.1};
CR.lux.pay=[30,40];
ROLE_D.merc=ROLE_D.merc.replace('paying you 70 (140) cr','paying you 30 (40) cr');
// a colony's base tax an hour, for pop thousand people
function cblTax(pop){let t=0,lo=0;for(const[hi,r]of CBL.tax){if(pop<=lo)break;t+=(Math.min(pop,hi)-lo)*r;lo=hi}return t}
{const o=cqTaxHr;cqTaxHr=function(c){if(S.glen!=='persist')return o.apply(this,arguments);return Math.round(cblTax(c.pop||0)*(typeof CO_MINT_K==='number'?CO_MINT_K:1))}}
{const o=coTick;coTick=function(c){if(!c||S.glen!=='persist'||!(c.pop>0))return o.apply(this,arguments);
  const t0=CO.tax,k=cblTax(c.pop)/c.pop,loyal=loyState(c)===0,ok0=c.okT||0,dark=c.sabDark>S.T;CO.tax=k;
  try{const r=o.apply(this,arguments);
    // okT only counts up in a tick with every need stocked
    if(loyal&&!dark&&(c.okT||0)>ok0)c.tax=(c.tax||0)+CBL.loyal*k*c.pop*coH();
    return r}finally{CO.tax=t0}}}
// ---- a power's gas rig works while any gas in its well is short at home
{const o=prRigWork;prRigWork=function(R){const f0=PR.aiFull;try{
    if(S.glen==='persist'&&FAC_IDS.includes(R.owner)){const s=prSiteOf(R),st=S.econ.stock[R.owner]||{};
      if(s&&s.m&&Object.keys(s.m).some(g=>s.m[g]>0&&(st[g]||0)<f0))PR.aiFull=Infinity}
    return o.apply(this,arguments)}finally{PR.aiFull=f0}}}
// ---- a base's own miners: only the ore above what it keeps counts toward the 400 t
let CBL_M=null;
function cblSpare(R){const st=R.stock||{},sell=R.sell||{};let m=0;for(const e of RAWS)m+=Math.max(0,(st[e]||0)-(sell[e]||0))*mass(e);return m}
{const o=invMass;invMass=function(x){if(CBL_M&&CBL_M.has(x))return CBL_M.get(x);return o.apply(this,arguments)}}
// (TICK_H keeps the base tick it was made with, so its base is what is wrapped: reassigning strategicTickBase changes nothing)
{const o=TICK_H.base;TICK_H.base=function(){if(S.glen!=='persist')return o.apply(this,arguments);
  CBL_M=new Map();try{for(const sid in S.stations){const R=S.stations[sid];if(R&&R.owner==='player'&&R.stock)CBL_M.set(R.stock,cblSpare(R))}return o.apply(this,arguments)}finally{CBL_M=null}}}
// ---- the owner sees why a bigger colony pays less a head
{const o=trCard;trCard=function(c){const h=o.apply(this,arguments);if(S.glen!=='persist')return h;
  return h+`<div class="note" style="margin:6px 0 0">Tax an hour before the rate: ${CBL.tax.map(([hi,r],i)=>`${fmt(r)} cr per 1,000 people ${i?hi===Infinity?`beyond ${fmt(CBL.tax[i-1][0]*1000)}`:`up to ${fmt(hi*1000)}`:`for the first ${fmt(hi*1000)}`}`).join(', ')}.</div>`}}
