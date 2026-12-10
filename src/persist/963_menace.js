//@src persist/963_menace.js
// The Brood as a constant menace, steps 1 and 2 (PLANETFALL_DESIGN.md, "The Brood as a constant menace"; Matt, 10 Dec 2026).
// 1. Size brake: past MEN.from systems the Brood's upkeep a system rises by MEN.steep (times the base 4.5 t a minute) for each system
//    over, replacing 912_overreach.js's gentler OVR.brFrom 12 / brSteep 0.2. What it can't pay starves its garrisons, then withers its
//    outermost node, every BIO.cool seconds (625_biomass.js).
// 2. Spring: on MEN.small systems or fewer its clock (build, Seeder and attack rates: 625_biomass.js's broodK) runs at least
//    MEN.k[n], fastest on the hive alone, whatever its biomass.
const MEN={from:8,steep:1,small:4,k:{1:1.15,2:1.05,3:.95,4:.85}};
OVR.brFrom=MEN.from;OVR.brSteep=MEN.steep;
{const o=broodK;broodK=function(n){const k=o.apply(this,arguments);try{if(S&&S.glen==='persist'){const c=controlCounts().brood||0;if(c<=MEN.small)return Math.max(k,MEN.k[Math.max(1,c)]||k)}}catch(e){}return k}}
// 2b. A small Brood's fields re-form: the Bloom's systems don't regrow their ore while the Brood holds them (622_reseed.js, the
//    biomass design), so a Brood pushed back to its hive sat on bare rock with 0 to 70 t of ore and could grow 1 to 11 Seeders in 3
//    hours, each razed. On MEN.small systems or fewer its held systems' fields re-form as anyone's do.
{const o=regrow;regrow=function(s){try{if(S&&S.glen==='persist'&&BIO.on&&broodHeld(s.id)&&(controlCounts().brood||0)<=MEN.small){BIO.on=false;try{return o.apply(this,arguments)}finally{BIO.on=true}}}catch(e){}return o.apply(this,arguments)}}
// 2c. A small Brood grazes harder: on MEN.small systems or fewer its grazing (bites a tick, BAL.brGraze) is multiplied by MEN.graze[n].
MEN.graze={1:3,2:2.5,3:2,4:1.5};
{const o=broodRamp;broodRamp=function(){const r=o.apply(this,arguments);try{if(S&&S.glen==='persist'){const c=controlCounts().brood||0;if(c<=MEN.small)BAL.brGraze*=MEN.graze[Math.max(1,c)]||1}}catch(e){}return r}}
// 2d. A small Brood grows quietly: on MEN.small systems or fewer its offensives run at the slowest clock (MEN.offK), while Seeders,
//    garrisons and grazing keep the spring's fast clock. A 12-hour check had a 1-to-2-system Brood launching about 50 offensives an
//    hour, which kept every power hunting its new nodes (966_menace2.js: a power the Brood has hit lately hunts them in earnest).
MEN.offK=.31;
{const o=broodRamp;broodRamp=function(){const r=o.apply(this,arguments);try{if(S&&S.glen==='persist'&&(controlCounts().brood||0)<=MEN.small)BAL.brOff=BR0.brOff/MEN.offK}catch(e){}return r}}
