//@src persist/1118_baydock.js
// ==== A guest docks at any of a colony's pads, the far tower bays too (Matt, 12 Dec 2026: "At Thalassa, attempting to dock at
// exchange bay it flashes like I'm going to dock and then kicks me out again. Tried quitting and coming back same thing";
// persistent test copy only)
// The server checked a guest's colony landing (hDock, 607_hotel.js) against coPos(colony), which on the server is the
// Spaceport: the guest's own pad lives in the guest's W.coPadI, never sent. A City's or a Metropolis's Shipyard and Exchange
// bays stand in towers out in the midtown, often more than the 2.5 km allowed from the Spaceport (a Metropolis's Exchange bay
// about 3.5 km), so the server answered 'nodock' and the guest's screen dropped back into flight after the fly-in.
// Now the guest says which pad it landed at (its W.coPadI: the server's syncs reset S.player.colPad, which the server never
// had), and the server takes the landing if the guest's ship is within 2.5 km of that pad
// (or, where the server has no layout built for the colony, within the colony's built-up radius plus 2.5 km of its centre,
// where every pad and bay stands). The server keeps the pad (P.colPad), so the guest's actions there are that pad's (the
// Exchange's contracts, the Shipyard's refit), and undocking clears it.
{const o=netSend;netSend=function(m,fast){try{if(m&&m.t==='dock'&&m.d==='col'&&S&&S.player)m.pad=W&&W.coPadC===m.col&&W.coPadI?W.coPadI:(S.player.colPad||0)}catch(e){}return o.apply(this,arguments)}}
// where pad i of colony C stands, or null when the server has not laid the colony out
function bdPad(C,i){try{const L=CO_L[C.id];if(!L||!L.grid)return null;const P=coPads(C);return P[i]||null}catch(e){return null}}
{const o=hDock;hDock=function(c,m){if(!(S&&S.glen==='persist'&&m&&m.d==='col'))return o.apply(this,arguments);
  const pid=c.pid,P=S.pilots[pid],e=MP.rp[pid],C=coById(+m.col),i=Math.max(0,Math.min(3,Math.floor(+m.pad)||0));
  let ok=!!(P&&e&&C&&C.sid===P.sector&&!(C.owner!=='player'&&hostile(P.sworn||'player',C.owner)))&&i<=C.stage;
  if(ok){if(isFinite(+m.x)&&isFinite(+m.y)&&isFinite(+m.z)&&hyp(e.x-m.x,e.y-m.y,e.z-m.z)<2500){e.x=+m.x;e.y=+m.y;e.z=+m.z}
    const q=bdPad(C,i);if(q)ok=d3(q,e)<CO.dockR;else ok=i===0?d3(coPos(C),e)<CO.dockR:hyp(e.x-C.x,e.z-C.z)<CO_R[C.stage]+CO.dockR}
  if(!ok){send(c.L,{t:'nodock'});return}
  despawnRP(pid,true);P.docked='col';P.colId=C.id;P.colPad=i;P.vx=P.vy=P.vz=0;delete MP.inp[pid];if(MP.hook)delete MP.hook[pid];netRoster()}}
{const o=hUndock;hUndock=function(pid,m){const P=S&&S.pilots&&S.pilots[pid];if(P&&P.docked==='col')P.colPad=0;return o.apply(this,arguments)}}
