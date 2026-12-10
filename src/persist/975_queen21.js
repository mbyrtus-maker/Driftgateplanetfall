//@src persist/975_queen21.js
// The Brood Queen answers a power that grows too big (Matt, 10 Dec 2026: the Queen "triggers at 21 [systems held by a power] then again",
// and "she shouldn't be there every time someone hits 21"). When a power reaches QUEEN21.at systems the Devouring starts
// (dvqStart, 918_devouring.js: the chrysalis at the hive, the Containment Accord, no Ascendancy until it is over). She comes again
// only after the Devouring is over and the biggest power has fallen to QUEEN21.rearm. A test with re-arming at 18: 2 to 6 Devourings
// per galaxy in 96 h and 1 Ascendancy in 10 galaxies (4 without her), so the re-arm is 14.
// The Brood completing its own 24-system hold still starts a Devouring as before. S.q21: armed (true) or waiting to re-arm.
const QUEEN21={at:21,rearm:14};
function q21Tick(){if(NET.cl||!S||S.glen!=='persist'||S.training)return;const cc=controlCounts();let mx=0;for(const f of FAC_IDS)mx=Math.max(mx,cc[f]||0);
  if(S.q21===undefined)S.q21=true;if(!S.q21&&!S.dev&&mx<=QUEEN21.rearm)S.q21=true;
  if(S.q21&&!S.dev&&mx>=QUEEN21.at){S.q21=false;dvqStart()}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{q21Tick()}catch(e){console.error(e)}return r},'975_queen21');}
