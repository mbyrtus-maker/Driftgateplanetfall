//@src persist/1494_rigyield.js
// ==== Rigs yield several times what a mining ship or a gas field gives (Matt, 13 Dec 2026: "Make sure gas giants and extraction
// rigs on planets are more lucrative in yields by several times, than roid mining or gas mining"; persistent test copy only)
// Before, a rig was the poorest way to get ore or gas: an ore rig made .4 t and a gas rig .5 t a strategic tick (10 s), 144 and
// 180 t an hour, while one of the powers' miners averages 450 t an hour with its trips home (a core's 5 t a tick over 4 miners).
// Now, per hour, running unattended:
//   ore rig  RY.ore t/tick → 1,800 t/h   (4x a roster miner's 450; a Heavy Miner flown by hand, cutting on the ring and flying
//            its 80 t home, comes to about 1,300)
//   gas rig  RY.gas t/tick → 2,160 t/h   (5x a Gas Extractor at grade 1, 432 t/h while drawing and nothing on the way home; 3.8x
//            a corvette's four gas drones, 576 t/h; 4.8x a roster miner on a field)
// So the rigs don't work out a deposit in an hour, every deposit and well is four times as rich (new galaxies, and a running
// galaxy's sites once on load: the ledger's base takes the difference in, as natural rock, like the gas fields), and the silo
// holds RY.silo t so a rig left alone runs about 40 minutes before it is full. Upkeep (an Alloy Plate every 2 minutes, an ore
// rig's gas) is unchanged. A power's rig still idles while its warehouse holds 300 of what it makes.
// Retuned the same day (Matt: "No automated running is advantage enough. It should be on par with the heavy miner."): both rigs
// now make 3.6 t a tick, 1,296 t/h, level with a Heavy Miner flown by hand (about 1,300 t/h). They still beat every unattended
// source: 2.9x a roster miner (450), 3x a grade-1 Gas Extractor (432), 2.25x a corvette's four gas drones (576). The richer
// sites (4x) and the 1,500 t silo stay (a full silo now takes about 70 minutes). The figures above are superseded.
const RY={ore:3.6,gas:3.6,silo:1500,rich:4};
PR.ore=RY.ore;PR.gas=RY.gas;PR.silo=RY.silo;PR.depAmt=PR.depAmt.map(x=>x*RY.rich);PR.wellAmt=PR.wellAmt.map(x=>x*RY.rich);
// a running galaxy's sites, once (a new galaxy is already made with the richer amounts)
function ryRich(){if(!S||NET.cl||S.training||S.ryRich||!S.pres)return;const go=()=>{for(const sid in S.pres)for(const s of S.pres[sid]){if(s.m){for(const g in s.m)s.m[g]=Math.round(s.m[g]*RY.rich)}else s.amt=Math.round((s.amt||0)*RY.rich)}};
  if(S.ledger0)devLedger(go);else go();S.ryRich=1}
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);try{if(S)S.ryRich=1}catch(e){console.error(e)}return r}}
{const o=migrate;migrate=function(){const r=o.apply(this,arguments);try{ryRich()}catch(e){console.error(e)}return r}}
