//@src 1097_hgmissile.js
// ============================================================ players make Seeker Missiles for their depot's fighter hangar (Matt, 12 Dec 2026)
// "As a player I can't build seeker missiles." A depot's hangar builds each Light Fighter from a kit in the depot store (2 Alloy
// Plate, 2 Conduit, 2 Flux Coil, 1 Seeker Missile; a Heavy Fighter takes 2 missiles), but a player had no way to make a missile:
// the Fabricator leaves munitions out (01_core.js MUNITIONS: launchers reload on a cooldown, so missiles are never traded or made
// by pilots), and no market sells them. The powers make theirs in their stockpiles (04_strategy.js craftAbstract, 1 Conduit and
// 1 Iridium each) and the freeports in theirs; a player's depot made none.
// Two ways now, both at your own Depot or Station only, both from the same recipe (1 Conduit + 1 Iridium), so the ledger stays exact:
//  1. The depot makes them itself. While its hangar has an empty bay, the depot assembles Seeker Missiles in its store from
//     Conduit and Iridium there, up to 2 in stock (a Heavy Fighter's kit), always leaving the 2 Conduit a fighter kit needs.
//  2. The Fabricator lists Seeker Missile under Components when you are docked at your own Depot or Station; it takes the
//     Conduit and Iridium from your hold and the depot store and puts the missiles in the depot store. Nowhere else.
// The hangar's "waiting for" line says how to get them.
const HGM={keepWire:2,stock:2};
function hgmOwnBase(c){try{const P=S.player,R=c&&c.kind==='station'&&S.stations[P.sector];return!!(R&&c.owner==='player'&&R.owner==='player'&&!c.visitor&&c.storage&&c.storage===R.stock)}catch(e){return false}}
function hgmRoom(R){const out=WORLDS[R.sid]?WORLDS[R.sid].ents.filter(e=>e.hgSid===R.sid&&e.alive).length:0;return(R.hg||[]).length+out<hgCap(R)}
function hgmCraft(R){if(!R||R.owner!=='player'||!hgLvl(R)||!wkOk(R)||starving(R)||!hgmRoom(R))return 0;const st=storeOf(R);if(!st)return 0;
  const want=HGM.stock-(st.missile||0);return want>0?craftDown(st,'missile',{wire:HGM.keepWire},want):0}
{const o=hgTick;hgTick=function(){try{for(const id in S.stations)hgmCraft(S.stations[id])}catch(e){}return o.apply(this,arguments)}}
{const o=hgWaitTxt;hgWaitTxt=function(R){const t=o.apply(this,arguments);try{const w=R&&R.hgWait;if(t&&R.owner==='player'&&w&&w.short&&w.short.missile)
  return t+' The depot makes Seeker Missiles itself from 1 Conduit and 1 Iridium in its store, or make them at its Fabricator.'}catch(e){}return t}}
// the Fabricator at your own base: Seeker Missile shows among the Components, and Make puts it in the depot store
function hgmWithMissile(fn){MUNITIONS.delete('missile');try{return fn()}finally{MUNITIONS.add('missile')}}
RDOCK_H.on(null,o=>function(){const a=arguments;try{if(typeof dockTab!=='undefined'&&dockTab==='fab'&&S&&!S.unb&&hgmOwnBase(dockCtx()))return hgmWithMissile(()=>o.apply(this,a))}catch(e){}return o.apply(this,a)},'1097_hgmissile');
DOCK_ACT.on(['make'],o=>function(act,arg){const a=arguments;if(act==='make'&&String(arg).split(':')[0]==='missile'&&!S.unb&&hgmOwnBase(dockCtx()))return hgmWithMissile(()=>o.apply(this,a));return o.apply(this,a)},'1097_hgmissile');
