//@src 16zzzzx_handover.js
// ============================================================ the old owner's ships go home (user, 26 Nov 2026)
// "I completed a job to flip Shoal forge to Ostrova. There are three halcyon fighters just idling outside the station, why?"
// The system's patrol wing was spawned for the forge's owner, and nothing sent it away when the forge changed hands: patrols
// only ever arrive. Now, when an outpost or a depot changes hands while you are in its system, the old owner's patrols,
// raiders, screens, miners and freighters there leave through a gate (their usual 'leave' run, kit and cargo going home
// with them), unless the old owner still holds a station in the system. Ships on a strike, an escort, a job or an order
// keep doing it.
function hoLeave(sid,prev){if(!W||W.sid!==sid||!prev||!FACTIONS[prev])return 0;const R=S.stations[sid];if(R&&R.owner===prev)return 0;let n=0;
  for(const e of W.ents){if(!e.alive||!e.npc||e.side!==prev||e.evId||e.order||e.crewId||e.tok||e.sortieEv||e.raidR)continue;
    if(!['patrol','raider','screen','miner','hauler','escort'].includes(e.role))continue;if(e.role==='escort'&&e.grp&&e.grp.escort)continue;e.role='leave';e.ai.tgt=null;n++}
  for(const id in W.groups){const g=W.groups[id];if(g.side===prev&&g.members.some(m=>m.role==='leave'))g.role='leave'}return n}
{const o=capture;capture=function(op,side){const prev=op&&op.owner,r=o.apply(this,arguments);try{if(op&&prev&&prev!==op.owner)hoLeave(op.sector,prev)}catch(e){console.error(e)}return r}}
{const o=captureDepot;captureDepot=function(sid){const prev=S.stations[sid]&&S.stations[sid].owner,r=o.apply(this,arguments);try{const R=S.stations[sid];if(prev&&(!R||R.owner!==prev))hoLeave(sid,prev)}catch(e){console.error(e)}return r}}

