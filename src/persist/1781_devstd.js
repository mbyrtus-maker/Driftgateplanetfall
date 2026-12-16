//@src persist/1781_devstd.js
// The persistent test copy only. A hull summoned from the dev menu comes Standard (Matt, 16 Dec 2026: "These are all supposed to
// be Standard G0. (I did summon it from the DevMenu)"). 550_devload.js filled every slot and system of a summoned hull at the top
// grade, so a Heavy Hauler from the menu showed Unbranded G5 lasers, systems and utilities. Now a hull flown from the menu (and
// the corvette's own wrapper of it) gets what a bought hull gets: each slot's Standard part at grade 0, every system the
// Standard grade 1 with no maker. Rounds, missiles, charges, drones, swarm pods, hull, shields and reactor are still full.
// "Load it" (the button that fully loads the ship you fly now) still loads the top grade. Booked through devLedger.
// See PLANETFALL_DESIGN.md, "Dev menu hulls come Standard".
const DVS={on:0};
function dvsStd(P){if(!P)return;devLedger(()=>{for(const k in P.tiers)P.tiers[k]=1;if(P.sysm)for(const k in P.sysm)P.sysm[k]=null;
  if(loadOn()){const F=fitOf(P);F.g=(F.w||[]).map(()=>1);F.ug=(F.u||[]).map(()=>1);F.wi=(F.w||[]).map(()=>null);F.ui=(F.u||[]).map(()=>null);if(P.tune&&typeof P.tune==='object')FIT_T.set(P.tune,F)}
  if(W&&W.player&&P===S.player)refreshPlayerStats();
  P.ammo=ammoCap(P);P.rack=pRack(P);P.mslT=0;P.blN=blCap(P);P.swarm=CLASSES[P.cls].swarm||0;P.swT=0;P.bay=P.bay||{};P.bay.drone=CLASSES[P.cls].drones||0});
  if(W&&W.player&&P===S.player){const p=W.player;p.hull=p.st.hull;p.shield=p.st.sCap;if(p.st.eCap!==undefined)p.energy=p.st.eCap;else if(p.st.energy!==undefined)p.energy=p.st.energy}}
{const o=devLoad;devLoad=function(P){const r=o.apply(this,arguments);if(DVS.on){try{dvsStd(P||S.player)}catch(e){console.error(e)}return'Standard gear, fully stocked.'}return r}}
{const o=devHullAs;devHullAs=function(){DVS.on++;let r;try{r=o.apply(this,arguments)}finally{DVS.on--}return typeof r==='string'?r.replace(/ Fully loaded\.$/,' Standard (grade 0) parts and grade 1 systems, fully stocked.'):r}}
