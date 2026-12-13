// ==== Setting down at a hidden market works for a pilot on the galaxy server (Matt, 13 Dec 2026, the host-only sweep: "make sure
// there are no other host only bugs"; persistent test copy only)
// A guest's dock key at an Unbound hidden market (466_creep.js) landed it on its own screen only: nothing told the server, so the
// server kept flying the ship and every action on the market's screen (buying, selling, the vault) came back "You are not docked
// here any more"; the market's id (hmSid) was also wiped by the next state sync. The same as a rig's crane pad (1448_rigdock.js):
//  - guest: the dock key at a market asks the server, which checks the market is in the pilot's system and within reach and holds
//    the pilot docked there (or answers 'nodock', which lifts the guest off again);
//  - guest: lifting off a market tells the server where the ship leaves from.
// The actions themselves already run on the server for a pilot docked at a market (1023_surfacts.js).
{const o=hDock;hDock=function(c,m){if(!(m&&m.d==='hmk'))return o.apply(this,arguments);const pid=c.pid,P=S.pilots[pid],e=MP.rp[pid],sid=String(m.sid||''),H=hmOf(sid);
  let ok=!!(P&&e&&H&&sid===P.sector&&PLANETS[sid]);
  if(ok){if(isFinite(+m.x)&&isFinite(+m.y)&&isFinite(+m.z)&&hyp(e.x-m.x,e.y-m.y,e.z-m.z)<2500){e.x=+m.x;e.y=+m.y;e.z=+m.z}
    const w=worldOf(e);let d=1e9;inW(w,()=>{const g=pfGas(sid)?coDeck(sid,H.x,H.z):coGround(sid,H.x,H.z);d=hyp(H.x-e.x,PF.Y+g-e.y,H.z-e.z)});ok=d<=CRP.hm.dockR+150}
  if(!ok){send(c.L,{t:'nodock'});return}
  despawnRP(pid,true);P.docked='hmk';P.hmSid=sid;P.vx=P.vy=P.vz=0;delete MP.inp[pid];if(MP.hook)delete MP.hook[pid];netRoster()}}
{const o=hUndock;hUndock=function(pid,m){const P=S.pilots[pid];const r=o.apply(this,arguments);try{if(P&&!P.docked)P.hmSid=null}catch(e){}return r}}
// guest: tell the server when setting down (466_creep.js docks the guest's own screen)
{const o=tryDock;tryDock=function(){const was=S&&S.player&&S.player.docked;const r=o.apply(this,arguments);
  try{const P=S&&S.player;if(NET.cl&&P&&!was&&P.docked==='hmk'&&W&&W.player){const p=W.player;
      if(p.stealth){p.stealth=false;p.masked=false;p.maskR=0;netSend({t:'stealth',on:0})}recallPlayerDrones();W.tgt=null;
      netSend({t:'dock',d:'hmk',sid:P.hmSid||W.sid,x:p.x,y:p.y,z:p.z})}}catch(e){console.error(e)}return r}}
// guest: lifting off a market tells the server (the pose once the lift-off starts)
{const o=undock;undock=function(){const was=NET.cl&&S&&S.player&&S.player.docked==='hmk';const r=o.apply(this,arguments);
  try{if(was&&W&&W.player&&!S.player.docked){const p=W.player;netSend({t:'undock',x:p.x,y:p.y,z:p.z,vx:p.vx||0,vy:p.vy||0,vz:p.vz||0,q:[p.q.x,p.q.y,p.q.z,p.q.w]})}}catch(e){console.error(e)}return r}}
