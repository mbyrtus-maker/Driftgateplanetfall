// ============================================================ A declared faction's own AI ships carry its line to every screen (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "my AI should use those as well all my ships capital ships included should switch to freehold hulls when we declare a
// faction". A company's crews (the miners at its Depot or Station, mrKey 'S.<sid>' / 'O.<id>') are made with side and fac
// 'player'. On the galaxy server shipRow (15_multiplayer_dev.js) turned fac 'player' into the SERVER's own pilot's faction (a
// power), so a guest saw their own miners as, say, Halcyon ships. Now a 'player' ship's row carries its owner's faction: the
// pilot who owns its base (or its fleet token, or the ship itself), so a declared faction's crews arrive as 'freehold' and draw
// their Freehold design (1304_fhmesh.js). A capital (escort, destroyer, carrier) whose fleet token a declared pilot owns arrives
// as 'freehold' whatever side it was launched under. The side is left as it was, so nothing about who fights whom changes.
function frOwner(e){try{if(e.tok&&typeof e.tok.owner==='string')return e.tok.owner;if(typeof e.owner==='string'&&!FACTIONS[e.owner]&&e.owner!=='player')return e.owner;
  if(e.mrKey){const s=mrSite(e.mrKey);if(s&&s.owner==='player')return(s.R&&s.R.pid)||(s.o&&(s.o.pid||s.o.opid))||'me'}}catch(x){}return null}
function frFac(e){const k=frOwner(e);if(!k)return null;const P=xPilotOfKey(k);return P&&P.faction||null}
{const o=shipRow;shipRow=function(e,full){const r=o.apply(this,arguments);try{if(full&&NET.host&&e&&!e.isPlayer&&e.side!=='brood'&&e.side!=='pirate'){const f=frFac(e);if(f&&(e.fac==='player'||f==='freehold'))r[2]=f}}catch(x){console.error(x)}return r}}
// A guest keeps a ship it already knows and rebuilds it only when its class, side or role changes (applySnap), so crews met
// before the faction was declared kept their old line. A full row whose faction differs now rebuilds the ship too.
{const o=applySnap;applySnap=function(m){try{const w=LW;if(w&&m&&m.sid===w.sid&&w.pup&&m.e)for(const r of m.e)if(r.length>16){const e=w.pup[r[0]];if(e&&e.fac!==r[2])e.cls=null}}catch(x){console.error(x)}return o.apply(this,arguments)}}
