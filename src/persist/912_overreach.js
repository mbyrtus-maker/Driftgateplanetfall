//@src persist/912_overreach.js
// Persistent galaxy step 4: overreach, rebellion and the Brood thinning out (PLANETFALL_DESIGN.md, "Proposal: the persistent
// galaxy" 1 and 3, and "Building the persistent galaxy: step 4"). Every number is a starting value (OVR), untuned. Nothing is made
// or lost: pay moves credits, a rebellion moves a station to the Freeport Compact with what it holds. Same in view and out of view.
// - Strain: a power holding more than OVR.from systems strains every system it holds outside its home systems. A system's strain
//   is OVR.k for each system over, more far from the power's capital (up to x(1+OVR.far)), for a recent conquest (x OVR.fresh) and for
//   the Hegemon (x OVR.heg).
// - Garrison pay: each strained system costs OVR.pay x strain credits an hour from the power's treasury, paid as wages that the
//   garrison spends at the Compact's freeports (to the 'neutral' treasury: colonies have no purse of their own).
// - Loyalty pressure: colonies in strained systems lose min(strain, OVR.cap) loyalty an hour (a colony stocked and guarded, +8, holds).
// - Garrisons (the user's choice, 9 Dec 2026: "Garrisons rebel too"): every power's depot or station outside its home systems has a
//   garrison loyalty (R.gl, 0-100, from OVR.gl0). An hour: strained, minus min(strain, OVR.cap); paid in full +OVR.paid; its store
//   stocked (OVR.stockMin t) +OVR.stocked; under attack OVR.attacked; unstrained +OVR.calm.
// - Rebellion: a garrison at 0, or most of a system's colonies Rioting, and its station declares for the Freeport Compact (owner
//   'neutral', R.rebel). After OVR.rebMin, the powers next to it court it (OVR.courtCr an hour from their treasury to the rebels'
//   wages, +OVR.courtFav favour, the old owner at half); at OVR.joinFav it joins that power at OVR.joinGl.
// - The Brood thins out: past OVR.brFrom systems its upkeep a system rises by OVR.brSteep for each system over, so a big Bloom
//   starves and its outermost nodes wither (625_biomass.js's starvation), freeing their systems.
const OVR={from:6,k:.25,far:1,fresh:1.5,freshT:7200,heg:1.5,pay:150,cap:7,gl0:70,paid:3,stocked:4,stockMin:60,attacked:-4,calm:5,
  rebMin:7200,courtCr:2000,courtFav:10,joinFav:70,joinGl:40,brFrom:12,brSteep:.1,every:60};
const ovrPower=f=>FAC_IDS.includes(f);
function ovrStrain(f,sid,n){n=n||controlCounts();const over=(n[f]||0)-OVR.from;if(over<=0||DEF[sid].home)return 0;
  const cap=FAC_HOME(f),h=cap&&HOP[cap]?Math.min(6,HOP[cap][sid]||0):0,R=S.stations[sid];
  let s=OVR.k*over*(1+OVR.far*h/6);if(R&&R.built&&S.T-R.built<OVR.freshT)s*=OVR.fresh;if(S.hegemon===f)s*=OVR.heg;return s}
function ovrAttacked(sid){return(S.events||[]).some(ev=>ev.to===sid&&ev.stage!=='done'&&ev.type==='offensive')}
function ovrRebel(R,why){const from=R.owner;R.owner='neutral';R.rebel={from,T:S.T,fav:{}};R.gl=50;try{sectorOwnerReset()}catch(e){}
  S.rebN=(S.rebN||0)+1;(S.rebLog=S.rebLog||[]).push([Math.round(S.T),R.sid,from,why]);if(S.rebLog.length>60)S.rebLog.shift();
  if(!STRAT_SIM())allFeed(`⚑ Rebellion: the garrison of ${R.name} (${DEF[R.sid].name}) has declared for the Freeport Compact${why==='colonies'?': its colonies are rioting':''}. ${sideName(from)} has overreached.`,'warn')}
function ovrJoin(R,f){const was=R.rebel.from;R.owner=f;R.gl=OVR.joinGl;delete R.rebel;try{sectorOwnerReset()}catch(e){}
  if(!STRAT_SIM())allFeed(`⚑ The rebels of ${DEF[R.sid].name} have been won over by ${sideName(f)}${f===was?', their old masters':''}.`,'news')}
function ovrHour(h){const n=controlCounts(),T=S.econ.treasury;S.ovr={};
  for(const sid in S.stations){const R=S.stations[sid];if(!R)continue;
    if(R.rebel){if(R.owner!=='neutral'){delete R.rebel;continue}
      if(S.T-R.rebel.T<OVR.rebMin)continue;
      for(const f of FAC_IDS){if(!NEIGH[sid].some(x=>sectorOwner(x)===f))continue;const paid=transfer(f,'neutral',OVR.courtCr*h);if(paid<OVR.courtCr*h*.99)continue;
        R.rebel.fav[f]=(R.rebel.fav[f]||0)+OVR.courtFav*h*(f===R.rebel.from?.5:1)}
      let best=null;for(const f in R.rebel.fav)if(R.rebel.fav[f]>=OVR.joinFav&&(!best||R.rebel.fav[f]>R.rebel.fav[best]))best=f;if(best)ovrJoin(R,best);continue}
    const f=R.owner;if(!ovrPower(f)||DEF[sid].home||R.kind==='core')continue;
    const st=ovrStrain(f,sid,n);(S.ovr[f]=S.ovr[f]||{sys:0,strain:0,pay:0}).sys++;S.ovr[f].strain+=st;
    if(typeof R.gl!=='number')R.gl=OVR.gl0;
    let d;if(st<=0)d=OVR.calm;else{const want=OVR.pay*st*h,paid=transfer(f,'neutral',want);S.ovr[f].pay+=paid;
      d=-Math.min(st,OVR.cap)+(paid>=want*.99?OVR.paid:0)+(invMass(dStore(R))>=OVR.stockMin?OVR.stocked:0)}
    if(ovrAttacked(sid))d+=OVR.attacked;
    R.gl=clamp(R.gl+d*h,0,100);
    const cols=(S.cols||[]).filter(c=>c.sid===sid&&c.owner===f),riot=cols.filter(c=>loyState(c)>=3).length;
    if(R.gl<=0)ovrRebel(R,'garrison');else if(cols.length&&riot*2>cols.length)ovrRebel(R,'colonies')}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&!S.training&&S.glen==='persist'&&!NET.cl){S.ovrT=S.ovrT==null?S.T:S.ovrT;const dt=S.T-S.ovrT;if(dt>=OVR.every){S.ovrT=S.T;ovrHour(dt/3600)}}}catch(e){console.error(e)}return r},'912_overreach');
// colonies in strained systems lose loyalty (capped so that good government holds)
{const o=coTick;coTick=function(c){const r=o.apply(this,arguments);try{if(S.glen==='persist'&&ovrPower(c.owner)){const st=ovrStrain(c.owner,c.sid);if(st>0)loyAdd(c,-Math.min(st,OVR.cap)*coH())}}catch(e){console.error(e)}return r}}
// the Brood's upkeep steepens past a size
{const o=bioUpkeep;bioUpkeep=function(){const r=o.apply(this,arguments);try{if(S&&S.glen==='persist'){const sys=controlCounts().brood||0,over=sys-OVR.brFrom;if(over>0)return r+sys*BIO.sys*OVR.brSteep*over}}catch(e){}return r}}
