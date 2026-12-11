//@src 916_misslekey.js
// ============================================================ missiles on the mining key, and corvettes lock stations (Matt, 9 Dec 2026)
// Matt, flying a corvette: "I wasn't able to target a bloom node it wouldn't lock anything. How do I fire the various missiles /
// swarm missiles used to be E. It just gave me a mining error this time. Is it right click?"
//  - The mining key (E since 8 Dec 2026) and right-click did nothing on a hull with no mining rig but say so. On such a hull
//    (not a miner, not a scout with limpets) they now launch a missile at the locked target, the same as C or middle-click.
//    With no hostile targeted they say which keys fire what. Miners and scouts keep E and right-click exactly as before.
//  - A corvette's missile rack locks a hostile station (a Bloom Node, a power's depot or station) and its works, as the
//    torpedo hulls always could. Fighters still can't: their missiles stay for ships and outposts.
function mkCombatHull(P){return!!P&&!blHull(P.cls)&&!isScoutCls(P.cls)}
{const o=lockable;lockable=function(t){const r=o.apply(this,arguments);if(r||!t||!S||!S.player||!isCorv(S.player)||!validTgt(t))return r;const R=t.ref;
  if(t.kind==='station'&&W.stationEnt===R&&hostile('player',R.fac))return R;if(t.kind==='works'&&hostile('player',R.fac))return R;return null}}
{const o=blPilotUpdate;blPilotUpdate=function(p,P,st,sec,dt){if(!mkCombatHull(P)||(P.cargo&&P.cargo.glock>0&&typeof glGateNear==='function'&&glGateNear(p)))return o.apply(this,arguments);
  const hold=!!(keys.KeyF||mouse.r||touch.mine),press=hold&&!p.blHeld;p.blHeld=hold;p.mining=null;
  {const ch=!NET.cl&&chunkAt(p,sec);if(ch){p.mining=ch;p.mining0=ch;blCollect(p,P,ch,dt,sec);return}}
  if(!press)return;
  if(lockable(W.tgt)||(typeof mslSel==='function'&&mslSel(P)!=='rack')){fireMissile();return}
  if(W.t-(W.drillMsg||0)>3){W.drillMsg=W.t;flash(`No mining rig on this hull. Target a hostile (${kb('tgtH')}, ${kb('cycleH')} or ${kb('ahead')}), hold it in the lock ring, then ${kb('mine')}, ${kb('msl')}, right-click or middle-click fires the selected missile weapon (${kb('las')} cycles missiles, swarm pods and tracker darts).`)}}}
