//@src 1784_gatecol.js
// ============================================================ a planet's gate ring wears its controller's colour (Matt, 16 Dec 2026)
// "Planet gate rings should be in the color of the current controller." The ring (GEN.gate, tinted by PF_GATE_TINT in
// 439_planets.js) was always the same grey whoever held the system. Now, both in space and as the exit ring in the surface
// sky, it takes the colour the galaxy map gives that system: a power's colour, a declared player faction's (ascpCol), an
// undeclared company's own colour where its Depot or Station stands (coColAt), the Unbound's red; grey only where nobody holds
// it. The colour is read every frame, so the ring changes the moment the system changes hands. 460_planetwar.js still dims it
// in a blackout (it works from PF_GATE_TINT0, which this sets for the frame). Brood gates keep their own look (469_broodgate.js).
// Graphics only: no rule, store or owner is touched.
const GC={base:[...PF_GATE_TINT0],mix:.72,lift:1.3};
function gcOwnerCol(sid){const R=S&&S.stations&&S.stations[sid];
  if(R&&R.owner==='player'){let k=null;try{k=ascpPfOf(R.pid)}catch(e){}if(k){try{const c=ascpCol(k);if(c)return c}catch(e){}}try{return coColAt(sid)}catch(e){return PLAYER_COL}}
  let o=null;try{o=sectorOwner(sid)}catch(e){}if(!o||o==='neutral')return null;return sideCol(o)}
function gcTint(sid){const c=gcOwnerCol(sid);if(!c)return GC.base;let v;try{v=rgb(c)}catch(e){return GC.base}if(!v)return GC.base;
  return GC.base.map((b,i)=>Math.min(1,b*(1-GC.mix)+v[i]*GC.lift*GC.mix))}
{const o=pfScene;pfScene=function(){let t=null;try{if(W&&PLANETS[W.sid])t=gcTint(W.sid)}catch(e){}if(t)for(let i=0;i<3;i++)PF_GATE_TINT0[i]=t[i];
  try{return o.apply(this,arguments)}finally{for(let i=0;i<3;i++)PF_GATE_TINT0[i]=GC.base[i]}}}
