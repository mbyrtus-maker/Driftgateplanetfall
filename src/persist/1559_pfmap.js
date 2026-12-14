//@src 1559_pfmap.js
// ============================================================ the galaxy map rings your bases' systems in your colour (Matt, 14 Dec 2026)
// "Can you color the circles on the map where I have depots like you do for the AI?" A system's ring takes its holder's colour
// from sectorOwner, and 133_stations.js gives a player's Depot no hold on its system (so the ring stayed grey, or showed the
// home or outpost holder). Since 1298_ascprog.js counts a declared faction's Depots and Stations toward Ascendancy, the map now
// shows the same holdings: while the map draws (and only then: sectorOwner is unchanged for every other system), a system
// with a pilot's Depot or Station reads as that pilot's. A declared faction's bases (its members' too) take the faction's
// colour (ascpCol, the colour of its Ascendancy row); an undeclared company's take the company colour (coColAt), as its
// Stations already did. Graphics only.
const PFMAP={on:0};
function pfmOwner(id){const R=S.stations&&S.stations[id];if(!R||R.owner!=='player')return null;
  let k=null;try{k=ascpPfOf(R.pid)}catch(e){}
  if(k){try{const c=ascpCol(k);if(c)return'co:'+c}catch(e){}}
  return'player'}
{const o=sectorOwner;sectorOwner=function(id){if(PFMAP.on){const v=pfmOwner(id);if(v)return v}return o.apply(this,arguments)}}
{const o=drawMap;drawMap=function(){PFMAP.on++;try{return o.apply(this,arguments)}finally{PFMAP.on--}}}
