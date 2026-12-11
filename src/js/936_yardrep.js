//@src 936_yardrep.js
// ============================================================ yard repair for capitals (Matt, 11 Dec 2026)
// Matt: "allow Depots and shipyards to repair friendly capitals that sit in their rings" ("Build it.").
// A power's (or a pilot's) capital holding in a system with its own side's Depot or Station, not travelling and 30 s clear of
// any fight, regains hull every strategic tick (10 s), live and out of view alike. Rates are fractions of its full hull a tick:
// a Depot by level (YREP.dep), a Station, home system or the side's shipyard system YREP.yard (empty to full in about 3 minutes). Live, the capital must be within YREP.ring metres of the station. Shields recharge on their own already.
// Economy rule: the yard crew fit Alloy Plate from that base's own store, 1 for each tenth of the capital's hull put back;
// spent plate goes to the drift (subBurn, as station sub-target repair), so the ledger stays exact. No plate, no repair.
// Live, the entity's hull is repaired (the token takes it when the world unloads, 08_world.js).
// The Brood and the Unbound don't use it (Bloom Nodes and lairs aren't yards). Varkesh's self-repair (103_factions.js) stacks.
// (Matt, 11 Dec 2026: "they should fully repair in a matter of a few minutes not 10+") empty to full: L1 Depot 6 min, L2 5, L3 4,
// L4 3.5, a Station or yard 3 (was 0.4-0.85% a tick)
const YREP={calm:30,dep:[.028,.033,.042,.048],yard:.056,ring:6000,per:.1,cost:{plate:1}};
function yrepBase(t){if(!t||t.side==='brood'||t.side==='pirate')return null;const R=S.stations&&S.stations[t.sector];
  if(!R||R.owner!==t.side||!(R.hull>0)||R.kind==='free'||R.kind==='hive'||R.kind==='haven')return null;return R}
function yrepRate(t,R){const f=t.side,y=S.yards&&S.yards[f];if(R.kind!=='depot'||(y&&y.sector===t.sector)||R.pst)return YREP.yard;
  return YREP.dep[Math.max(1,Math.min(4,depotLevel(R)))-1]}
function yrepTick(){if(NET.cl||!S||S.training)return;
  for(const t of S.frigates||[]){if(!(t.hull>0)||(t.dest&&t.dest!==t.sector))continue;const R=yrepBase(t);if(!R)continue;if(t.fightT!=null&&S.T-t.fightT<YREP.calm)continue;
    const E=t.live?frigEnt(t):null,w=WORLDS[t.sector];let cur,mx;
    if(E){if(!E.st||(E.lastHit!==undefined&&w&&w.t-E.lastHit<YREP.calm))continue;const SE=w&&w.stationEnt;if(SE&&Math.hypot(E.x-SE.x,E.y-SE.y,E.z-SE.z)>YREP.ring)continue;cur=E.hull;mx=E.st.hull}
    else{cur=t.hull;mx=capHullMax(t)}
    if(!(mx>0)||cur>=mx)continue;
    const add=Math.min(mx-cur,mx*yrepRate(t,R));
    // paid up front: each plate buys a tenth of the hull; no plate in the store, no repair
    if((t.yrAcc||0)<add/mx-1e-9){const src=storeOf(R);if(!src||!subBurn(src,YREP.cost))continue;t.yrAcc=(t.yrAcc||0)+YREP.per;t.yrPlate=(t.yrPlate||0)+1}t.yrAcc-=add/mx;
    if(E)E.hull=Math.min(mx,E.hull+add);else t.hull=Math.min(mx,cur+add)}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{yrepTick()}catch(e){frameErr('yard repair',e)}return r},'936_yardrep');
