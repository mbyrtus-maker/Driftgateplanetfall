//@src persist/2048_torpmake.js
// ==== Siege Torpedoes are made at your own Depot or Station (Matt, 23 Dec 2026; persistent test copy only)
// Matt: "where are these siege torpedoes built?" then, told nowhere a pilot could reach, "Yes fix that".
// Defence platform level 3 takes 2 Siege Torpedoes and the powers' containment supply jobs ask for 2 to 4, but only the powers,
// the Brood and the Unbound made any: munitions are left out of Fabricate and every market (01_core.js MUNITIONS), the freeports
// stock none, and independents skip a project's supply orders. So the upgrade and those jobs could never be finished.
// Now, as Seeker Missiles are (1097_hgmissile.js):
//  1. Fabricate at your own Depot or Station lists the Siege Torpedo under Components (1 Alloy Plate, 1 Flux Coil, 2 Iridium, the
//     recipe the powers use), from your hold and the base's store into that store. Elsewhere its row is locked and says where.
//  2. The overseer and the stand-in make them for a queued project (1262_ovfab.js). They come first in its list, so a torpedo's
//     Flux Coil and Alloy Plate are never taken from those just made for the project itself.
//  3. The Storage tab loads them into your hold, and the jobs take them as any other good. No market sells them still.
//  4. Sold as scrap they go a lot at a time, as every other good does: munitions had no lot limit, since pilots couldn't make them.
function tpmWith(fn){const had=MUNITIONS.delete('torpedo');try{return fn()}finally{if(had)MUNITIONS.add('torpedo')}}
const TPM_WHY='Made only at your own Depot or Station’s Fabricator (1 Alloy Plate, 1 Flux Coil, 2 Iridium), into its store.';
OVF.parts.unshift('torpedo');
{const o=fblWhy;fblWhy=function(k){return k==='torpedo'?TPM_WHY:o.apply(this,arguments)}}
// away from your own base: the locked row, in its place by name among the locked rows
function tpmRow(){if(dockTab!=='fab'||fabKind!=='comp'||!S||S.unb||S.training)return;const B=$('dBody'),c=dockCtx(),P=S.player,tb=B&&B.querySelector('table.t tbody');if(!tb||!c||!P)return;
  if(tb.querySelector('button[data-act="make"][data-arg^="torpedo:"]')||tb.querySelector('tr.tpmk'))return;
  tb.insertAdjacentHTML('beforeend',fblRow('torpedo',c,[P.cargo,c.storage].filter(Boolean),fblWhy('torpedo',c)));tb.lastElementChild.classList.add('tpmk')}
RDOCK_H.on(null,o=>function(){const a=arguments;let r;if(dockTab==='fab'&&S&&!S.unb&&hgmOwnBase(dockCtx()))r=tpmWith(()=>o.apply(this,a));else r=o.apply(this,a);
  try{tpmRow()}catch(e){console.error(e)}return r},'2048_torpmake');
DOCK_ACT.on(['make','sell'],o=>function(act,arg){const a=arguments;
  if(String(arg).split(':')[0]==='torpedo'&&!S.unb&&(act==='sell'||act==='make'&&hgmOwnBase(dockCtx())))return tpmWith(()=>o.apply(this,a));return o.apply(this,a)},'2048_torpmake');
