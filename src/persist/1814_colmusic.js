// ============================================================ Colony music (Matt, 20 Dec 2026; persistent galaxy only)
// Matt: "Need new music for the colonies so it isn't repeating the music from space." Colonies get their own playlist, in place of
// the space track of whoever holds the system: landed at a colony (the dock menu, the hotel, walking its streets, riding the tram)
// and flying low over it (in the planet's air within CMU.r m of the colony). Three tracks play in rotation through 1703_muslist.js
// (a track ends, rests, and the next is a shuffled pick that never repeats the one just played). Missions on foot (a colony war's
// drop zone keeps its own war track), the cantina's quiet tavern track and battle music all still win. Streamed from music/ beside
// the game like the others (the persist build points it at ../music/). See "Colonies get their own music" in PLANETFALL_DESIGN.md.
const CMU={r:4500};
MUS_TRK.colonylife='music/colonylife.mp3';
MUS_LIST.colonylife=['music/colonylife2.mp3','music/colonylife3.mp3'];
function cmuHere(){try{if(!S||!W||!running)return false;const P=S.player;if(P&&P.docked==='col'&&coById(P.colId))return true;
    const p=W.player;if(!p||!p.alive||P.docked||!pfIn(p))return false;const c=coOf(W.sid);if(!c)return false;const q=coPos(c);return hyp(q.x-p.x,q.z-p.z)<=CMU.r}catch(e){}return false}
{const o=musKey;musKey=function(){const k=o.apply(this,arguments);
  if(k==='battle'||k==='tavern'||MZ.bad.colonylife||musMis()||!cmuHere())return k;return'colonylife'}}
