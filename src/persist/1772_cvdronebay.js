// ==== A corvette's Mining Bay drones refill at a dock, Hangar or not (Matt, 16 Dec 2026; persistent test copy only)
// Matt: "In flight my payload bay is still showing empty and my mining bay is showing 0/4 drones." His corvette carries a Payload
// Bay, a Smuggling Hold and a Mining Bay, and no Hangar. The drone bay refills through the Drone controller rules (259_drones.js),
// and a corvette's controller counted as fitted only with a Hangar Bay (568_cvconsole.js), so a corvette whose drones are all the
// Mining Bay's had a drone capacity of 0 at the dock: Rearm said "Nothing to rearm." and the bay stayed 0/4 for good.
//  - A corvette's drone controller is on with a Hangar Bay or a Mining Bay (either one carries drones).
//  - Docked on the galaxy server, a corvette's drone bay refills by itself, as its Payload Bay rearms: from the pilot's own drones
//    first, then drones the station has or builds, at its price (your own base's store free), exactly as Rearm does. Checked every
//    few seconds while docked; a station that can't supply more says so once and is tried again a little later.
const CDB={ms:4000,retry:20000,t:0,err:0};
{const o=drnCtl;drnCtl=function(P){if(P&&P.cls==='corvette'&&!cvHas(P,'hangar')&&cvHas(P,'mining'))return{on:true,g:2,dh:0,dd:0};return o.apply(this,arguments)}}
function cdbTick(){if(!NET.host||!S||!S.pilots)return;const now=performance.now();
  for(const pid in S.pilots){const P=S.pilots[pid];if(!P||P.cls!=='corvette'||!P.docked||P.docked==='turret'||P.docked==='bridge')continue;
    if(P.cdbNext&&now<P.cdbNext)continue;
    try{runAs(pid,()=>{const X=S.player;if(!drnNeed(X))return;const c=dockCtx();const D=drnRefill(c,X);if(D.n&&pid!==NET.me)netMsg(pid,'flash',`Drone bay refilled: ${X.bay.drone}/${drnCap(X)}${D.paid?` (${fmt(D.paid)} cr)`:''}.`);if(drnNeed(X)){X.cdbNext=now+CDB.retry;const k=X.sector+':'+X.docked;if(X.cdbTold!==k&&pid!==NET.me){X.cdbTold=k;netMsg(pid,'flash',`Drone bay ${X.bay.drone||0}/${drnCap(X)}: this dock has no drones to sell and nothing to build them from. Try another station, or bring drones in your hold.`)}}else X.cdbTold=null})}catch(err){P.cdbNext=now+CDB.retry;if(!CDB.err++)console.error(err)}}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(NET.host){const t=performance.now();if(t-CDB.t>CDB.ms){CDB.t=t;cdbTick()}}}catch(err){if(!CDB.err++)console.error(err)}return r},'1772_cvdronebay');}
