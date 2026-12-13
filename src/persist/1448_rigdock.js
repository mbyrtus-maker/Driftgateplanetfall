// ==== Docking at a rig works for a pilot on the galaxy server (Matt, 13 Dec 2026: "dock at my rig triggers a 'rigs are run from
// the host' error"; persistent test copy only)
// prDock (442_planetres.js) refused every guest outright, and the server's dock handler (hDock, 15_multiplayer_dev.js) knew only
// stations, outposts and lairs (607_hotel.js adds colonies), so a guest could never dock at a rig, its own or a power's. Once
// docked, the silo, Pack up and Sabotage already run on the server for a guest (1023_surfacts.js); Pack up and Sabotage end by
// undocking, which on the server would have run against the guest's despawned ship.
//  - guest: the dock key at a rig docks on its own screen as the host's does (crane pad, dock screen) and asks the server, which
//    checks the rig is in the pilot's system and within reach, and holds the pilot docked there (or answers 'nodock');
//  - guest: undocking from a rig tells the server where the ship lifts off from (as a colony does), and a rig that is gone while
//    the guest is docked (packed up, sabotaged, destroyed) undocks them;
//  - server: Pack up and Sabotage for a guest leave the undocking to the guest's own screen.
const RDK={reach:900};
function rdkGuestDock(R){const P=S.player,p=W.player;if(hyp(p.vx,p.vy,p.vz)>260){flash('Too fast for the rig\'s crane. Slow below 260 m/s.',true);return false}
  if(p.stealth){p.stealth=false;p.masked=false;p.maskR=0;netSend({t:'stealth',on:0})}if(p.landed){p.landed=null;netSend({t:'land',on:0})}recallPlayerDrones();W.tgt=null;
  const q=prRigPos(R);p.x=q.x;p.y=q.y+40;p.z=q.z;p.vx=p.vy=p.vz=0;P.docked='rig';P.rigId=R.id;
  netSend({t:'dock',d:'rig',rig:R.id,x:p.x,y:p.y,z:p.z});SFX.clunk&&SFX.clunk();openDock(R.owner==='player'?'storage':'home');return true}
{const o=prDock;prDock=function(R){if(NET.cl&&R)try{return rdkGuestDock(R)}catch(e){console.error(e);return false}return o.apply(this,arguments)}}
// server: a guest docking at a rig
{const o=hDock;hDock=function(c,m){if(!(m&&m.d==='rig'))return o.apply(this,arguments);const pid=c.pid,P=S.pilots[pid],e=MP.rp[pid],R=prRig(+m.rig);
  let ok=!!(P&&e&&R&&R.sid===P.sector);
  if(ok){if(isFinite(+m.x)&&isFinite(+m.y)&&isFinite(+m.z)&&hyp(e.x-m.x,e.y-m.y,e.z-m.z)<2500){e.x=+m.x;e.y=+m.y;e.z=+m.z}const w=worldOf(e);let d=1e9;inW(w,()=>{const q=prRigPos(R);d=d3(q,e)});ok=d<RDK.reach}
  if(!ok){send(c.L,{t:'nodock'});return}
  despawnRP(pid,true);P.docked='rig';P.rigId=R.id;P.vx=P.vy=P.vz=0;delete MP.inp[pid];if(MP.hook)delete MP.hook[pid];netRoster()}}
{const o=hUndock;hUndock=function(pid,m){const P=S.pilots[pid];const r=o.apply(this,arguments);try{if(P&&!P.docked)P.rigId=null}catch(e){}return r}}
// guest: undocking from a rig tells the server (the pose after the lift-off starts)
{const o=undock;undock=function(){const was=NET.cl&&S&&S.player&&S.player.docked==='rig';const r=o.apply(this,arguments);
  try{if(was&&W&&W.player&&!S.player.docked){const p=W.player;netSend({t:'undock',x:p.x,y:p.y,z:p.z,vx:p.vx||0,vy:p.vy||0,vz:p.vz||0,q:[p.q.x,p.q.y,p.q.z,p.q.w]})}}catch(e){console.error(e)}return r}}
// guest: the rig is gone (packed up, sabotaged, destroyed) while docked at it: lift off when the server's state says so (the
// flight loop doesn't run while docked, so this is checked as each state sync lands)
{const o=clientRecv;clientRecv=function(m){const r=o.apply(this,arguments);try{const P=S&&S.player;if(m&&m.t==='sync'&&NET.cl&&P&&P.docked==='rig'&&W&&W.player&&!prRig(P.rigId)){undock();flash('The rig is gone: lifting off.')}}catch(e){console.error(e)}return r}}
// server: Pack up and Sabotage for a guest don't undock on the server's screen; the guest's own screen lifts off when the rig goes
{const o=prAct;prAct=function(a){if(!(NET.host&&CTX&&CTX!==NET.me&&(a==='pack'||a==='sab')))return o.apply(this,arguments);const u=undock;undock=function(){};try{return o.apply(this,arguments)}finally{undock=u}}}
