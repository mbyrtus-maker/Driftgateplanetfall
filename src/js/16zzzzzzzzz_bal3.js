//@src 16zzzzzzzzz_bal3.js
// ============================================================ the baselines' levers (30 Nov 2026)
// The combat design doc's Baselines table (set by the user, 30 Nov 2026) says where live fights should land. These are the
// levers the live tuning turns to get there; their values are set from live measurements (tools/simfast.js, the baseline
// job lists in tools/baseline/), never from the off-screen model. Values tuned live overnight 30 Nov - 1 Dec 2026. Each lever and what moved it is in PLANETFALL_DESIGN.md.
const BAL3={brNoSh:1.6,   /* (user, 1 Dec 2026) Brood ships and stations have no shields: hull + shield x this (1.6, live 1 Dec 2026: a shield recharges and hull does not, so the same total was worth less; 1.6 puts the even 4 v 4 fights back on the 10%-easier baseline) */
  
  perkDown:.03,      // a power's (and a declared faction's) weakness; its strength stays +12% (user: "smaller weakness")
  broodK:.9,          // every Brood ship's hull and shields (user: "roughly 10% easier to kill: strength in numbers")
  unbK:1.75,            // the Unbound hulls' (Raider, Corsair, Plunderer) guns and hull
  bmbGun:.35,          // Bombers' guns (user: "no better than a Light Fighter against any fighter")
  gbGun:.3,           // Heavy Bombers' guns (same baseline)
  perkUp:{halcyon:.25,varkesh:.2},         // a power's strength, if +12% isn't enough to reach the baseline with the weakness shrunk (by faction)
  capHull:{escort:.7,carrier:1,frigate:1},   // capital hull, by class
  capShield:{escort:1,carrier:1,frigate:1}, // capital shields, by class
  broodCar:1.2,        // the Brood carrier (Leviathan, 7000 hull) on top of broodK
  merHull:.6,         // merchants' (freighter, bulker) hull
  lance:1,           // the carrier's capital lance (220 a hit)
  wingTorp:1.75,        // torpedoes fired by a carrier's wing craft
  escPd:.85,           // an escort's point-defence shot (15 damage), against torpedoes and fighters alike
  escTorpVs:{escort:25}       // torpedoes fired by escorts (their capital torpedo bays), by target class (on top of TORP_VS)
};
// the powers' and the declared factions' weakness
function bal3Perks(){for(const f of FAC_IDS){const F=FACTIONS[f];if(!F||!F.trait)continue;for(const k in F.trait){if(F.trait[k]<1)F.trait[k]=1-BAL3.perkDown;else if(F.trait[k]>1&&BAL3.perkUp[f])F.trait[k]=1+BAL3.perkUp[f]}
    const pct=Math.round(BAL3.perkDown*100);if(F.traitText){F.traitText=F.traitText.replace(/−\d+%/,'−'+pct+'%');if(BAL3.perkUp[f])F.traitText=F.traitText.replace(/\+\d+%/,'+'+Math.round(BAL3.perkUp[f]*100)+'%')}}
  try{if(typeof FH==='object'){FH.kd=BAL3.perkDown}}catch(e){}}
bal3Perks();
{const o=shipStatsBase;shipStatsBase=function(fac,cls,T){const s=o.apply(this,arguments);
  if(fac==='brood'&&BAL3.broodK!==1){s.hull*=BAL3.broodK;s.sCap*=BAL3.broodK}
  // no Brood ship carries a shield (user, 1 Dec 2026): its shield goes into hull, which regrows
  if(fac==='brood'&&BAL3.brNoSh&&s.sCap>0){s.hull+=s.sCap*BAL3.brNoSh;s.sCap=0}
  if((cls==='raider'||cls==='corsair'||cls==='plunderer')&&BAL3.unbK!==1){s.hull*=BAL3.unbK;s.dmg*=BAL3.unbK}
  if(cls==='bomber'&&BAL3.bmbGun!==1)s.dmg*=BAL3.bmbGun;if(cls==='gunboat'&&BAL3.gbGun!==1)s.dmg*=BAL3.gbGun;
  if(BAL3.capShield[cls]&&BAL3.capShield[cls]!==1)s.sCap*=BAL3.capShield[cls];
  if((cls==='freighter'||cls==='bulker')&&BAL3.merHull!==1)s.hull*=BAL3.merHull;
  return s}}
{const o=capHullMax;capHullMax=function(t){let h=o.apply(this,arguments);const k=BAL3.capHull[t&&t.cls];if(k)h*=k;if(t&&t.side==='brood'){h*=BAL3.broodK;if(isCar(t))h*=BAL3.broodCar}return h}}
// a capital ship is built at its full (levered) hull
for(const k of['makeEscort','makeCarrier','makeDestroyer']){const o=globalThis[k]||eval(k);const w=function(){const t=o.apply(this,arguments);try{if(t)t.hull=capHullMax(t)}catch(e){}return t};try{eval(k+'=w')}catch(e){}}
// the Brood's numbers (user: "tune to the 20% target"): fewer and smaller offensives, slower building and grazing. Galaxy runs
// (tools/galaxyfast.js, 1 Dec 2026): untouched, the Brood won 42% of 120 galaxies on the tuned build; with these, 29% of 70.
BAL.brN=2;BAL.brGraze*=.6;BAL.brOff*=.6;BAL.brBuild*=.8;

// no Brood station has a shield either (user, 1 Dec 2026): the shield goes into hull, every time the station's figures are set
function brNoShSt(R){if(!R||R.owner!=='brood'||!(R.sMax>0)||!BAL3.brNoSh)return;const hR=R.hMax?R.hull/R.hMax:1;R.hMax=Math.round(R.hMax+R.sMax*BAL3.brNoSh);R.hull=R.hMax*hR;R.sMax=0;R.shield=0}
{const o=makeStation;makeStation=function(){const R=o.apply(this,arguments);brNoShSt(R);return R}}
{const o=applyDev;applyDev=function(R){const r=o.apply(this,arguments);brNoShSt(R);if(R&&R.owner==='brood'&&W&&W.stationEnt&&W.stationEnt.rec===R){W.stationEnt.sMax=0;W.stationEnt.shield=0}return r}}
{const o=addStationEnt;addStationEnt=function(R){brNoShSt(R);const e=o.apply(this,arguments);if(e&&R&&R.owner==='brood'){e.sMax=0;e.shield=0}return e}}
{const o=strategicTick;strategicTick=function(){try{for(const id in S.stations)brNoShSt(S.stations[id])}catch(e){}return o.apply(this,arguments)}}
// a Brood outpost has no shield either: its shield goes into hull
{const o=oStats;oStats=function(ob){const r=o.apply(this,arguments);if(ob&&ob.owner==='brood'&&BAL3.brNoSh&&r.sMax>0){r.hMax+=r.sMax*BAL3.brNoSh;r.sMax=0}return r}}
{const o=strategicTick;strategicTick=function(){try{for(const id in S.outposts){const ob=S.outposts[id];if(ob&&ob.owner==='brood'&&ob.shield>0){ob.hull=Math.min(oStats(ob).hMax,(ob.hull||0)+ob.shield);ob.shield=0}}}catch(e){}return o.apply(this,arguments)}}

// richer natural fields (03_economy.js ORE_K), applied once per galaxy before the first strategic tick
{const o=strategicTick;strategicTick=function(){try{oreRichSweep()}catch(e){}return o.apply(this,arguments)}}
// ---- economic perks (user, 2 Dec 2026): each power has an economic difference as well as its combat trait. Halcyon has its
// Trade Charter (freeport prospectors and bulk buying, 04_strategy.js); Varkesh mines; Ostrova researches.
//   Deep Drills (Varkesh): its stations, depots and outposts mine ECO.drill faster.
//   Patient Research (Ostrova): from ECO.resT seconds it works one part grade beyond what its forges give (still capped at 3).
const ECO={on:true,drill:1.2,resT:5400};
{const o=mrWork;mrWork=function(key){const w=o.apply(this,arguments);if(!ECO.on||!w)return w;try{const st=mrSite(key);if(st&&st.owner==='varkesh')return w*ECO.drill}catch(e){}return w}}
{const o=factionTier;factionTier=function(f){const t=o.apply(this,arguments);if(ECO.on&&f==='ostrova'&&S&&S.T>=ECO.resT)return Math.min(3,t+1);return t}}
try{FACTIONS.varkesh.traitText+=' · Deep Drills: its stations, depots and outposts mine 20% faster';FACTIONS.ostrova.traitText+=' · Patient Research: from 90 minutes it works one part grade beyond its forges'}catch(e){}
