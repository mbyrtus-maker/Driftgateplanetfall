//@src persist/2147_sealfab.js
// ==== Pilots fabricate Compact Seals at Freeport stations (Matt, 30 Dec 2026; persistent test copy only)
// Matt: "Pilots should be allowed to fabricate them on Freeport stations". Until now only the freeports' own works made them.
//  1. Docked at a Freeport station (still held by the Compact), Fabricate lists the Compact Seal under Components with its
//     ordinary recipe (4 Alloy Plate, 2 Flux Coil, 2 Xenocrystal: the one the works use), from your hold and vault into your
//     vault, for the dock's usual 6% labour fee. Nothing comes off the freeport's shelf and nothing is made from nothing.
//  2. Everywhere else the row stays locked and says to make or buy it at a Freeport, and the server refuses the make.
//  3. The locked rows' notes wrap. On one line they made the Components list wider than the panel, which put every Make button
//     past the right edge.
//  Calibration Matrices are still made only by the freeports' works. The overseer still orders Seals from the freeports.
const SLF_WHY='Made only at a Freeport station’s Fabricator (4 Alloy Plate, 2 Flux Coil, 2 Xenocrystal). Make or buy it at a Freeport.';
function slfAt(){try{const P=S&&S.player;return!!P&&!S.unb&&!S.training&&P.docked==='station'&&isFreeF(S.stations[P.sector])}catch(e){return false}}
function slfWith(fn){if(CRAFTABLE.includes('seal'))return fn();CRAFTABLE.push('seal');try{return fn()}finally{const i=CRAFTABLE.lastIndexOf('seal');if(i>=0)CRAFTABLE.splice(i,1)}}
{const o=fblWhy;fblWhy=function(k){return k==='seal'?SLF_WHY:o.apply(this,arguments)}}
RDOCK_H.on(null,o=>function(){const a=arguments;return dockTab==='fab'&&slfAt()?slfWith(()=>o.apply(this,a)):o.apply(this,a)},'2147_sealfab');
DOCK_ACT.on(['make'],o=>function(act,arg){const k=String(arg).split(':')[0];
  if(act==='make'&&S&&!S.unb&&FP_ONLY.has(k)&&!(k==='seal'&&slfAt())){dockErr=fblWhy(k,dockCtx());return}
  return o.apply(this,arguments)},'2147_sealfab');
{const e=document.createElement('style');e.textContent='.fblk .req{white-space:normal}';document.head.appendChild(e)}
