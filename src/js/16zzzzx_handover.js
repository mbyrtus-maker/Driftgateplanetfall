//@src 16zzzzx_handover.js
// ============================================================ the old owner's ships go home (user, 26 Nov 2026)
// "I completed a job to flip Shoal forge to Ostrova. There are three halcyon fighters just idling outside the station, why?"
// The system's patrol wing was spawned for the forge's owner, and nothing sent it away when the forge changed hands: patrols
// only ever arrive. Now, when an outpost or a depot changes hands while you are in its system, the old owner's patrols,
// raiders, screens, miners and freighters there leave through a gate (their usual 'leave' run, kit and cargo going home
// with them), unless the old owner still holds a station in the system. Ships on a strike, an escort, a job or an order
// keep doing it.
// (user, 26 Nov 2026: "unless a state of war exists, in which case they attempt to recapture") if the old owner is at war
// with the new one, its ships there stay and fight (raiders hunting the new owner's ships and the outpost), and it sends a
// strike to take the place back at once (its next offensive, aimed at this target, if it has the ships and stores).
function hoLeave(sid,prev,now){if(!W||W.sid!==sid||!prev||!FACTIONS[prev])return 0;const R=S.stations[sid];if(R&&R.owner===prev)return 0;let n=0;const war=!!now&&warWith(prev,now);
  for(const e of W.ents){if(!e.alive||!e.npc||e.side!==prev||e.evId||e.order||e.crewId||e.tok||e.sortieEv||e.raidR)continue;
    if(!['patrol','raider','screen','miner','hauler','escort'].includes(e.role))continue;if(e.role==='escort'&&e.grp&&e.grp.escort)continue;
    if(war){if(['patrol','raider','screen','escort'].includes(e.role)){e.role='raider';e.recap=sid;e.life=0;e.ai.tgt=null;e.ai.t=0;n++}continue}e.role='leave';e.ai.tgt=null;n++}
  for(const id in W.groups){const g=W.groups[id];if(g.side===prev&&g.members.some(m=>m.role==='leave'))g.role='leave';if(g.side===prev&&g.members.some(m=>m.recap===sid))g.role='raider'}return n}
// the counter-strike: the old owner's next offensive goes for what it lost
function hoRetake(prev,tgt){if(NET.cl||!prev||!FACTIONS[prev]||prev==='brood')return false;const ai=S.ai&&S.ai[prev];if(!ai)return false;let hit=false;
  const o=wpickArr,NO={};wpickArr=function(c){const m=c.find(x=>tgt.out?x[0].out===tgt.out:x[0].st===tgt.st);if(m){hit=true;return m[0]}throw NO};
  const n0=S.events.length;try{planOffensive(prev)}catch(e){if(e!==NO)console.error(e)}finally{wpickArr=o}
  const ev=S.events.length>n0?S.events[S.events.length-1]:null;if(hit&&ev){const nm=tgt.out?S.outposts[tgt.out].name:S.stations[tgt.st].name,sec=tgt.out?S.outposts[tgt.out].sector:tgt.st;if(covered(sec)||S.player.sector===sec)feed(`${sideName(prev)} moves to retake ${nm}.`,'warn');return true}return false}

{const o=capture;capture=function(op,side){const prev=op&&op.owner,r=o.apply(this,arguments);try{if(op&&prev&&prev!==op.owner){hoLeave(op.sector,prev,op.owner);if(FACTIONS[prev]&&warWith(prev,op.owner))hoRetake(prev,{out:op.id||OUT_BY_SECTOR[op.sector]})}}catch(e){console.error(e)}return r}}
{const o=captureDepot;captureDepot=function(sid){const prev=S.stations[sid]&&S.stations[sid].owner,r=o.apply(this,arguments);try{const R=S.stations[sid];if(prev&&(!R||R.owner!==prev)){hoLeave(sid,prev,R&&R.owner);if(R&&FACTIONS[prev]&&warWith(prev,R.owner))hoRetake(prev,{st:sid})}}catch(e){console.error(e)}return r}}

