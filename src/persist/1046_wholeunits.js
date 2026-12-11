//@src persist/1046_wholeunits.js
// ==== Goods in whole tonnes (Matt, 11 Dec 2026; the persistent test copy only)
// Matt's screenshot: a depot store holding Ferrite 76.34104038971746 and Cuprite 78.4813243022476. Traced with a probe that
// caught every fractional write into a store, a debris pool or a rock: the fractions are made by the Brood, nowhere else.
//  - bioSpend (625_biomass.js) burns the Brood's upkeep and rot each cycle, a fraction of a tonne (BIO.ship 0.6 a ship, rot 2%
//    of the excess), straight out of the hive and Brood depot stores into the outer drift.
//  - bloomPay (322_bloom.js) pays a Bloom Node upgrade or a capital by mass, and the mass is a fraction.
// From there the fractions spread: Brood haulers carry them, the drift and a wreck's debris re-form them in the rock, any miner
// (a power's, an independent's, your depot's Light Miners, your own mining laser) lifts the rock's last 0.34 t with it, and life
// support passes them on. The ledger was always exact (every fraction was booked somewhere); it simply wasn't whole.
// The fix, keeping the ledger exact:
//  - bioSpend takes whole tonnes. What it owes beyond the last whole tonne is carried (S.bioOwe) into the next cycle, so the
//    Brood still pays exactly its upkeep over time and never starves for a fraction it is carrying.
//  - bloomPay is charged the mass rounded up to a whole tonne (at most 1 t more than before, once per node upgrade or capital).
//  - driftSeed re-forms rock from the whole tonnes of the drift only; the fraction stays in the drift.
//  - A sweep (every WU.every s of game time, and at once when a save loads) moves the fraction of every raw (ore and gas) in a
//    store, hold, vault, hauler's load, debris pool and rock into the outer drift (S.drift, which the ledger counts), so an
//    old save is cleaned and anything that ever leaks a fraction again is tidied within half a minute.
//    Float noise (80.99999999999 from adding tenths) is snapped to the whole number the same way.
const WU={every:30,eps:1e-6};
function wuFrac(v){if(!(v>0))return 0;const r=Math.round(v);if(Math.abs(v-r)<WU.eps)return v-r;return v-Math.floor(v)}
// move the fractional part of each raw in o into the drift; returns how many entries were tidied
function wuTidy(o,D){if(!o||typeof o!=='object')return 0;let n=0;for(const e of RAWS){const v=o[e];if(typeof v!=='number'||!(v>0))continue;const f=wuFrac(v);if(f===0)continue;
    const w=v-f;if(w>0)o[e]=w;else delete o[e];D[e]=(D[e]||0)+f;n++}return n}
function wuSweep(){if(!S||!S.sectors)return 0;const D=S.drift=S.drift||rawZ();let n=0;
  for(const id in S.stations||{}){const R=S.stations[id];if(!R)continue;n+=wuTidy(R.store,D)+wuTidy(R.stock,D)+wuTidy(R.ustock,D)}
  for(const k in(S.econ&&S.econ.stock)||{})n+=wuTidy(S.econ.stock[k],D);
  for(const id in S.outposts||{})n+=wuTidy(S.outposts[id].stock,D);
  for(const P of allPilots()){if(!P)continue;n+=wuTidy(P.cargo,D)+wuTidy(P.vault,D);for(const k in P.vaults||{})n+=wuTidy(P.vaults[k],D)}
  for(const t of S.traders||[])n+=wuTidy(t.load,D);
  for(const k in S.gar||{})for(const m of(S.gar[k].m||[]))n+=wuTidy(m.load,D);
  for(const id in S.sectors){const s=S.sectors[id];n+=wuTidy(s.debris,D)+wuTidy(s.rsd,D)+wuTidy(s.din,D);
    for(const a of(s.ast||[]).slice()){if(!a.ore)continue;n+=wuTidy(a.ore,D);if(!Object.keys(a.ore).length&&!a.comet)removeAst(s,a)}}
  return n}
// bioSpend: whole tonnes, the remainder carried to the next cycle
{const o=bioSpend;bioSpend=function(t){if(!(t>0))return o.apply(this,arguments);const c=S.bioOwe||0,tot=t+c,w=Math.floor(tot+WU.eps);
  if(w<=0){S.bioOwe=tot;return t}const paid=o.call(this,w);
  if(paid>=w-WU.eps){S.bioOwe=Math.max(0,tot-w);return t}
  S.bioOwe=0;return clamp(paid-c,0,t)}}
// bloomPay: the mass rounded up to a whole tonne
{const o=bloomPay;bloomPay=function(R,M,step){return o.call(this,R,M>0?Math.ceil(M-WU.eps):M,step)}}
// driftSeed: rock re-forms from whole tonnes only
{const o=driftSeed;driftSeed=function(){const D=S.drift;if(!D)return o.apply(this,arguments);const fr={};for(const e in D){const f=wuFrac(D[e]);if(f>0){fr[e]=f;D[e]-=f}}
  try{return o.apply(this,arguments)}finally{for(const e in fr)D[e]=(D[e]||0)+fr[e]}}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&!NET.cl&&S.T>=(S.wuT||0)){S.wuT=S.T+WU.every;wuSweep()}}catch(e){console.error(e)}return r},'1046_wholeunits');
