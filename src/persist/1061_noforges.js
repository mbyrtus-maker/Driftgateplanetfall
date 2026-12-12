// ==== No forges: their work moves to depots (Matt, 11 Dec 2026: "Remove forges and merge their capabilities into depots. You can
// figure out where the ship tier thing comes from or even if its needed anymore."; persistent test copy only)
// What a forge did, and where it goes now:
// - The three forge outposts (Kestrel, Shoal, Cinder Forge) are gone from the galaxy. Their systems (Kestrel Drift, Cinder Reach,
//   The Shoal) are open systems like the quiet ones: whoever builds a depot there holds them.
// - A power's ship tier was 1 + the forges it held (up to 3), kept at its peak since 9 Dec (948_comeback.js). It now comes from
//   the stations it holds: tier 2 at NF.t2, tier 3 at NF.t3 (still kept at its peak for a power; the Brood's moves with its
//   holdings, as it did with forges). forgesOwned() now counts these steps (0 to 2), so everything that read forges follows:
//   the tier, the faster lattice and core workshop, the bigger muster budget and the gas burn gate.
// - The player's Forge building is gone from a Station's choices: every depot and Station of yours is a workshop and forge with
//   no fee. A Station that had one gets the berth back and its building's goods (from its fortifications) in its store.
// - Lairs keep their level 2 workshop and forge: a Lair isn't a forge, and it becomes a depot when upgraded.
// Existing galaxies: each forge outpost is broken up once. Its store and fortifications drift as debris in its system, pilots'
// goods stored there go to their vault, a pilot docked there is undocked, and an attack on it is called home with its force.
// The ledger stays exact (goods only move).
const NF={t2:6,t3:12,gone:['kestrel','shoal','cinder']};
for(const id of NF.gone){const D=OUTPOST_DEFS[id];if(D){delete OUT_BY_SECTOR[D.sector];delete OUTPOST_DEFS[id]}}
if(STA&&STA.B)delete STA.B.forge;
function nfHeld(f){let n=0;for(const id in S.stations){const R=S.stations[id];if(R&&R.owner===f)n++}return n}
// the old forge count, now from holdings: 0, 1 or 2 steps
{const o=forgesOwned;forgesOwned=function(f){if(!S||S.training)return o.apply(this,arguments);const n=nfHeld(f);return(n>=NF.t2?1:0)+(n>=NF.t3?1:0)}}
// your depots and Stations are a workshop and forge with no fee
{const o=dockCtx;dockCtx=function(){const c=o.apply(this,arguments);try{const P=S.player;if(c&&c.kind==='station'&&c.owner==='player'&&P.docked==='station'){const R=S.stations[P.sector];
  if(R&&R.owner==='player'){c.fab=true;c.forge=true;c.fee=false}}}catch(e){}return c}}
// a pilot's vaults, home goods and dock at a gone outpost
function nfPilots(id){const k='o:'+id;for(const P of allPilots()){if(!P)continue;if(P.vaults&&P.vaults[k]){P.vault=P.vault||{};inv.addAll(P.vault,P.vaults[k]);delete P.vaults[k]}
  if(P.docked===id){P.docked=null}}}
// break up the forge outposts of a galaxy made before this change
function nfMigrate(){if(!S||S.training||S.nfDone)return;S.nfDone=1;let n=0;
  for(const id of NF.gone){const o=S.outposts&&S.outposts[id];if(!o)continue;n++;const s=S.sectors[o.sector];
    if(s){toDebris(s,o.stock||{});toDebris(s,o.fort||{})}o.stock={};o.fort={};
    for(const ev of S.events||[]){if(ev.target!==id||ev.stage==='done')continue;const F=ev.force||{};if(Object.keys(F).length){let ok=false;if(ev.att)try{prwHome(ev.att,ev.sector,{...F});ok=true}catch(e){}
      if(!ok&&s)toDebris(s,F)}ev.force={};ev.stage='done'}
    nfPilots(id);
    for(const w of Object.values(WORLDS||{})){if(!w)continue;if(w.outpostEnt&&w.outpostEnt.o===o)w.outpostEnt=null;if(w.ents)w.ents=w.ents.filter(e=>!(e.type==='outpost'&&e.o===o))}
    delete S.outposts[id]}
  // a Station's Forge building: the berth comes back, and the building's goods go to its store
  for(const sid in S.stations){const R=S.stations[sid];if(!R||!Array.isArray(R.bld)||!R.bld.includes('forge'))continue;R.bld=R.bld.filter(k=>k!=='forge');
    const back={};for(const k in STA.bcost){const m=Math.min(STA.bcost[k],(R.fort||{})[k]||0);if(m>0)back[k]=inv.take(R.fort,k,m)}inv.addAll(R.stock=R.stock||{},back)}
  try{sectorOwnerReset()}catch(e){}if(n)try{allFeed('⚒ The forges have gone dark: lattices and cores are made at depots now, and a power\'s shipwrights work from the stations it holds.')}catch(e){}}
TICK_H.on(null,o=>function(){try{if(!NET.cl)nfMigrate()}catch(e){console.warn('nfMigrate',e)}return o.apply(this,arguments)},'1061_noforges');
// an old haul or path naming a gone outpost's store lands in its owner's stock
{const o=holderIn;holderIn=function(st,path){if(typeof path==='string'&&path.startsWith('out:')){const p=path.split(':');if(!st.outposts[p[1]])return st.econ.stock[p[2]]||st.econ.stock.pirate}return o.apply(this,arguments)}}
