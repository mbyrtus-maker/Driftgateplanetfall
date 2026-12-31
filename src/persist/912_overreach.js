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
// - More colonies (the user, 9 Dec 2026: "Colonies only, more colonies"; garrisons don't rebel on their own): a power may keep one
//   colony for every OVR.colPer systems it holds (at least the game's CO.aiMax), and tries to found one OVR.colTries times as often.
// - Rebellion: most of a system's colonies Rioting, and its station declares for the Freeport Compact (owner
//   'neutral', R.rebel). After OVR.rebMin, the powers next to it court it (OVR.courtCr an hour from their treasury to the rebels'
//   wages, +OVR.courtFav favour); at OVR.joinFav it joins that power at OVR.joinGl. Rebels never rejoin the Hegemon or the power they
//   left (the user, 9 Dec 2026: "Not the Hegemon or old master"), so freed systems go to the other powers.
//   Credits move whole (transfer floors them), so the wage is compared with its whole part: against 99% of the exact sum, a server
//   minute of 60.1 s owed 33.4 cr, paid 33 and never counted, and no rebel was ever won over (Matt, 26 Dec 2026).
// - The Brood thins out: past OVR.brFrom systems its upkeep a system rises by OVR.brSteep for each system over, so a big Bloom
//   starves and its outermost nodes wither (625_biomass.js's starvation), freeing their systems.
const OVR={from:6,k:.25,far:1,fresh:1.5,freshT:7200,heg:1.25,pay:150,cap:7,colPer:3,colTries:3,
  rebMin:7200,courtCr:2000,courtFav:10,joinFav:70,joinGl:40,brFrom:12,brSteep:.2,every:60};
// heg 1.25, was 1.5 (Matt, 10 Dec 2026, "Set overreach to x1.25"): in an 8-day check three of four Hegemons collapsed to 1 to 6 systems within 48 h of ascending.
const ovrPower=f=>FAC_IDS.includes(f);
// Capital ships beyond the limits (1547_caplimits.js) strain a power as CAPX.w more systems each, its home systems and core too
function ovrHome(sid){const R=S.stations[sid];return!!(DEF[sid].home||R&&R.kind==='core')}
function ovrStrain(f,sid,n){n=n||controlCounts();const over=(ovrHome(sid)?0:Math.max(0,(n[f]||0)-OVR.from))+capxSys(f);return over>0?over*ovrPer(f,sid):0}
// the strain one system over puts on this one
function ovrPer(f,sid){const cap=FAC_HOME(f),h=cap&&HOP[cap]?Math.min(6,HOP[cap][sid]||0):0,R=S.stations[sid];
  let s=OVR.k*(1+OVR.far*h/6);if(R&&R.built&&S.T-R.built<OVR.freshT)s*=OVR.fresh;if(S.hegemon===f)s*=OVR.heg;return s}
function ovrRebel(R,why){const from=R.owner;R.owner='neutral';R.rebel={from,T:S.T,fav:{}};try{sectorOwnerReset()}catch(e){}
  S.rebN=(S.rebN||0)+1;(S.rebLog=S.rebLog||[]).push([Math.round(S.T),R.sid,from,why]);if(S.rebLog.length>60)S.rebLog.shift();
  if(!STRAT_SIM())allFeed(`⚑ Rebellion: the garrison of ${R.name} (${DEF[R.sid].name}) has declared for the Freeport Compact${why==='colonies'?': its colonies are rioting':''}. ${sideName(from)} has overreached.`,'warn')}
function ovrJoin(R,f){const was=R.rebel.from;R.owner=f;delete R.rebel;try{sectorOwnerReset()}catch(e){}
  if(!STRAT_SIM())allFeed(`⚑ The rebels of ${DEF[R.sid].name} have been won over by ${sideName(f)}${f===was?', their old masters':''}.`,'news')}
function ovrHour(h){const n=controlCounts(),T=S.econ.treasury;S.ovr={};
  for(const sid in S.stations){const R=S.stations[sid];if(!R)continue;
    if(R.rebel){if(R.owner!=='neutral'){delete R.rebel;continue}
      if(S.T-R.rebel.T<OVR.rebMin)continue;
      for(const f of FAC_IDS){if(f===S.hegemon||f===R.rebel.from||!NEIGH[sid].some(x=>sectorOwner(x)===f))continue;const due=Math.floor(OVR.courtCr*h),paid=transfer(f,'neutral',due);if(due<=0||paid<due)continue;
        R.rebel.fav[f]=(R.rebel.fav[f]||0)+OVR.courtFav*h}
      let best=null;for(const f in R.rebel.fav)if(R.rebel.fav[f]>=OVR.joinFav&&(!best||R.rebel.fav[f]>R.rebel.fav[best]))best=f;if(best)ovrJoin(R,best);continue}
    const f=R.owner;if(!ovrPower(f))continue;const hm=ovrHome(sid);
    const st=ovrStrain(f,sid,n);S.ovr[f]=S.ovr[f]||{sys:0,strain:0,pay:0};if(!hm)S.ovr[f].sys++;S.ovr[f].strain+=st;
    if(st>0)S.ovr[f].pay+=transfer(f,'neutral',OVR.pay*st*h);
    if(hm)continue;
    const cols=(S.cols||[]).filter(c=>c.sid===sid&&c.owner===f),riot=cols.filter(c=>loyState(c)>=3).length;
    if(cols.length&&riot*2>cols.length)ovrRebel(R,'colonies')}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&!S.training&&S.glen==='persist'&&!NET.cl){S.ovrT=S.ovrT==null?S.T:S.ovrT;const dt=S.T-S.ovrT;if(dt>=OVR.every){S.ovrT=S.T;ovrHour(dt/3600)}}}catch(e){console.error(e)}return r},'912_overreach');
// colonies in strained systems lose loyalty (capped so that good government holds)
{const o=coTick;coTick=function(c){const r=o.apply(this,arguments);try{if(S.glen==='persist'&&ovrPower(c.owner)){const st=ovrStrain(c.owner,c.sid),sh=capxSys(c.owner)*ovrPer(c.owner,c.sid);if(st>0)loyAdd(c,-Math.min(st-sh*(1-CAPX.loy),OVR.cap)*coH())}}catch(e){console.error(e)}return r}}
// more colonies: a bigger power keeps more, and tries more often
{const o=coAiFound;coAiFound=function(f){if(!S||S.glen!=='persist')return o.apply(this,arguments);const m0=CO.aiMax;
  try{CO.aiMax=Math.max(m0,Math.floor((controlCounts()[f]||0)/OVR.colPer));for(let i=0;i<OVR.colTries;i++)o.apply(this,arguments)}finally{CO.aiMax=m0}}}
// the Brood's upkeep steepens past a size; capitals beyond its limits cost it the upkeep of as many more systems (it has no
// treasury or colonies to strain)
{const o=bioUpkeep;bioUpkeep=function(){const r=o.apply(this,arguments);try{if(S&&S.glen==='persist'){const x=capxSys('brood'),sys=(controlCounts().brood||0)+x,over=Math.max(0,sys-OVR.brFrom);return r+x*BIO.sys+sys*BIO.sys*OVR.brSteep*over}}catch(e){}return r}}
