//@src persist/1688_minerclear.js
// ============================================================ Your base's own miners keep clear of it too (Matt, 15 Dec 2026; persistent galaxy only)
// Matt: "Ships hitting against station again", a screenshot at Saltglass Verge Station. See "Your base's own miners keep clear of
// it too" in PLANETFALL_DESIGN.md.
// Why: 1625_crewclear.js kept a company's hired crews outside their station's clearance, but every Depot and Station of yours
// also keeps a roster of 3 miners of its own (409_depminers.js, flown by 289_miners.js), and those were left out. A roster miner
// is launched (D.r)+90 m from the centre, 330 m out (inside a Station's hull, whose shield is about 800 m round), and comes home
// by flying at the centre until 110 m from it (10_combat.js, `case 'miner'`). On a copy of Matt's galaxy, Saltglass Verge's
// miners spent up to a third of their time inside the shield, down to 18 m from the centre. (A system with no rock left was
// worse: each miner launched, found nothing to mine and flew straight back into the hull, again every 30 to 60 s.)
// Now, for a roster miner of a player's base, on the server and in a host's game:
//  - it is one of 1625's clearance ships: its home run ends at the clearance's edge (it unloads there, exactly as before), its
//    paths go round the clearance, and it is launched outside it;
//  - it is not launched into a system with nothing to mine (no rock with ore, no mining waypoint); it waits docked, as it would
//    between runs, until there is.
// The powers' own miners are untouched.
function mclShip(e){return!!e&&!!e.mrKey&&e.side==='player'&&e.role==='miner'}
{const o=cclShip;cclShip=function(e){return o.apply(this,arguments)||(!!CCL.on&&mclShip(e))}}
// something to mine in the live system (the miner's own test in npcThink: a rock that isn't a comet, or a mining waypoint)
function mclRock(sid){const s=S.sectors[sid];if(!s)return false;if((s.ast||[]).some(a=>!a.comet&&oreTotal(a)>0))return true;try{return wptsIn(s).some(x=>!x.train)}catch(x){return false}}
{const o=mrSpawn;mrSpawn=function(st,ro,m,initial){const e=o.apply(this,arguments);try{if(!NET.cl&&mclShip(e))cclPlace(e)}catch(x){console.error(x)}return e}}
{const o=mrLive;mrLive=function(initial){if(!W||NET.cl||mclRock(W.sid))return o.apply(this,arguments);
  // nothing to mine here: the player's bases keep their miners docked (their rosters are hidden from this pass); the rest fly as before
  const R=S.mrs||{},held=[];for(const key in R){const ro=R[key];if(ro&&ro.sid===W.sid&&ro.f==='player'){held.push(ro);ro.sid='\u0000'+ro.sid}}
  try{return o.apply(this,arguments)}finally{for(const ro of held)ro.sid=ro.sid.slice(1)}}}
