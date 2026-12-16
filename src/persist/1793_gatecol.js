//@src 1793_gatecol.js
// ============================================================ a planet's gate marker wears its controller's colour (Matt, 16 Dec 2026)
// "Planet gate rings should be in the color of the current controller" / "I didn't mean the physical ring, I meant the
// indicator ring." The HUD's marker circle round a planetary gate (and the exit ring on the surface), drawn by pfRingMark
// (439_planets.js), was always amber. Its circle and label now take the colour the galaxy map gives that system: a power's
// colour, the Brood's, a declared player faction's (ascpCol), an undeclared company's own colour where its Depot or Station
// stands (coColAt); amber as before only where nobody holds it. Read every frame, so it changes the moment the system changes
// hands. The gate's model is left grey. Graphics only: no rule, store or owner is touched.
const GC={amb:'240,178,74'};
function gcOwnerCol(sid){const R=S&&S.stations&&S.stations[sid];
  if(R&&R.owner==='player'){let k=null;try{k=ascpPfOf(R.pid)}catch(e){}if(k){try{const c=ascpCol(k);if(c)return c}catch(e){}}try{return coColAt(sid)}catch(e){return PLAYER_COL}}
  let o=null;try{o=sectorOwner(sid)}catch(e){}if(!o||o==='neutral')return null;return sideCol(o)}
// the marker's colour as "r,g,b" for its rgba() strokes, or null for the old amber
function gcRgb(sid){const c=gcOwnerCol(sid);if(!c||c[0]!=='#')return null;try{return hexRGB(c).map(v=>Math.round(v*255)).join(',')}catch(e){return null}}
{const o=pfRingMark;pfRingMark=function(c,R,label){let rgb=null;try{if(W&&PLANETS[W.sid])rgb=gcRgb(W.sid)}catch(e){}if(!rgb)return o.apply(this,arguments);
  const fix=v=>typeof v==='string'?v.split(GC.amb).join(rgb):v,X=new Proxy(c,{get:(t,k)=>{const v=t[k];return typeof v==='function'?v.bind(t):v},set:(t,k,v)=>{t[k]=(k==='strokeStyle'||k==='fillStyle')?fix(v):v;return true}});
  return o.call(this,X,R,label)}}
