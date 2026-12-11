//@src persist/960_nosurge.js
// No Brood surges in the persistent galaxy (Matt, 10 Dec 2026: "Let's remove the surges."). Neither the salvage meter's surges
// (319_surge.js) nor the leader surges (952_surgelead.js) fire, and the Bloom no longer harvests the war's debris into a surge store.
// The meter's feed is left in place but nothing reads it; the galaxy map drops "The Bloom stirs".
surgeTick=function(){};surgeLeadTick=function(){};
{const o=mapSectorNow;mapSectorNow=function(sid){const h=o.apply(this,arguments);return typeof h==='string'?h.replace(/<span>The Bloom stirs<\/span><b[^>]*>[^<]*<\/b>/,''):h}}
