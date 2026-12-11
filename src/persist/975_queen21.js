//@src persist/975_queen21.js
// The Brood Queen may answer a power that grows too big (Matt, 10 Dec 2026: the Queen "triggers at 21 [systems held by a power]",
// "she shouldn't be there every time someone hits 21", "a random chance at appearing when someone hits 21 like 33% of the time").
// Each time a power reaches QUEEN21.at systems there is a QUEEN21.chance the Devouring starts (dvqStart, 918_devouring.js: the
// chrysalis at the hive, the Containment Accord, no Ascendancy until it is over). That power rolls again only after falling to
// QUEEN21.rearm and climbing back. A test with a sure Queen (re-arming at 18) had 2 to 6 Devourings per galaxy in 96 h and 1 Ascendancy
// in 10 galaxies (4 without her). The Brood completing its own 24-system hold still starts a Devouring as before.
// S.q21[f]: true once power f has rolled at this climb.
const QUEEN21={at:21,chance:1/3,rearm:18};
function q21Tick(){if(NET.cl||!S||S.glen!=='persist'||S.training)return;const cc=controlCounts();S.q21=S.q21||{};
  for(const f of FAC_IDS){const n=cc[f]||0;if(S.q21[f]&&n<=QUEEN21.rearm)S.q21[f]=false;
    if(!S.q21[f]&&n>=QUEEN21.at){S.q21[f]=true;if(!S.dev&&Math.random()<QUEEN21.chance)dvqStart()}}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{q21Tick()}catch(e){console.error(e)}return r},'975_queen21');}
