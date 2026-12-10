//@src persist/954_broodstart.js
// The Brood starts with a Bloom Node outside the hive (Matt, 10 Dec 2026: "delete the two new systems and give it one system outside
// of its hive to start with"; the two-system heartland, tried the same day, let the Brood run away in 22 of 27 galaxies). A new
// persistent galaxy roots one Bloom Node in one of the five deep systems around the Bloom, picked at random (so no power is always
// nearest), paid from the Brood's own starting stores as any node it grows (100_expansion.js's broodTakeover). It is an ordinary
// node: it can be razed.
const BSTART={ring:['gs','cd','ld','ae','ud']};
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);try{if(S.glen==='persist'||typeof PERSIST==='object'){const st=S.econ.stock.brood,sid=BSTART.ring[Math.floor(Math.random()*BSTART.ring.length)];
  if(!S.stations[sid]&&haveIn(DEPOT_COST,[st])){takeFrom(DEPOT_COST,[st]);makeStation(sid,'brood','depot',stationSite(sid),{...DEPOT_COST});S.broodStart=sid;try{sectorOwnerReset()}catch(e){}}}}catch(e){console.error(e)}return r}}
