//@src persist/2027_scoutleave.js
// ==== AI scouts leave a system that has a pilot in it (Matt, 23 Dec 2026: "A lot unclaimed scout beacons"; persistent test copy only)
// Out of view a scout moves on to a neighbouring system about every 40 seconds. In view it never did: scoutsTick skipped every live
// scout without a carrier's order. The galaxy server's own pilot sits at Mirrorwater, so that system is always open, and each scout
// that wandered in stayed for good: in Matt's galaxy all four of the galaxy's AI scouts were there and 32 of 46 beacons stood
// unclaimed. Now a scout in view, once it has had a minute there and has no beacon to take, picks its next system as it does out of
// view, flies to that gate and jumps.
const SLV={stay:60,p:.25,near:700,max:240};
function slvEnt(t){const w=WORLDS[t.sector];return w?w.ents.find(e=>e.alive&&e.home===`scout:${t.id}:${t.side}`)||null:null}
// the next system: one step toward an intel goal, else the same odds as out of view (06_events.js scoutsTick)
function slvNext(t){if(t.goal&&t.goal!==t.sector){const p=trPath(t.sector,t.goal);if(p&&p[1])return p[1]}
  const cov=covOf(t.side,true);return wpickArr(NEIGH[t.sector].map(n=>{const d=DEF[n],B=S.beacons&&S.beacons[n];let w=1;if(!cov.has(n))w+=2;if(broodNear(n))w+=1.5;if(d.kind==='hive')w*=.25;if(d.kind==='den')w*=.4;
    if(d.home===t.side&&d.kind==='core')w*=.2;if(S.scouts.some(o=>o!==t&&o.side===t.side&&o.sector===n))w*=.3;if(B&&bcnCan(B,t.side)&&bpkAiMay(B,t.side))w+=1.5;return[n,w]}))}
function slvTick(){for(const t of S.scouts||[]){if(!t.live||t.ord)continue;const w=WORLDS[t.sector],e=slvEnt(t);if(!w||!e)continue;
  if(e.slvT==null)e.slvT=S.T;
  if(!e.slvTo){if(S.T-e.slvT<SLV.stay||inW(w,()=>scoutBeaconGoal(e))||Math.random()>=SLV.p)continue;e.slvTo=slvNext(t);e.slvT=S.T;continue}
  const g=(GATES[t.sector]||[]).find(x=>x.to===e.slvTo);if(g&&d3(e,g)>SLV.near&&S.T-e.slvT<SLV.max)continue;
  const to=e.slvTo;inW(w,()=>{fxWarp(e,sideCol(e.side));despawn(e)});t.live=false;t.sector=to;
  if(t.goal===to){intelRecord(t.side,to);t.goal=null}
  if(WORLDS[to])inW(WORLDS[to],()=>spawnScout(t,true))}}
{const o=scoutsTick;scoutsTick=function(){const r=o.apply(this,arguments);try{if(!NET.cl)slvTick()}catch(e){frameErr('scouts leave',e)}return r}}
// on its way out it makes for the gate; an enemy close by, or a beacon to take, still comes first (the think inside)
{const o=scoutThink;scoutThink=function(e,dt){if(e.slvTo&&!NET.cl&&!scoutBeaconGoal(e)){const g=(GATES[W.sid]||[]).find(x=>x.to===e.slvTo);
  if(g&&!W.ents.some(x=>x.type==='ship'&&x.alive&&x!==e&&hostE(e.side,x)&&!(x.isPlayer&&(S.player.docked||W.dead))&&!mHid(x,e)&&d3(x,e)<1400)){
    e.boosting=false;const p={x:g.x*.93,y:g.y*.93,z:g.z*.93};steer(e,p.x,p.y,p.z,dt,true,1);faceDir(e,p.x-e.x,p.y-e.y,p.z-e.z,dt);return}}
  return o.apply(this,arguments)}}
