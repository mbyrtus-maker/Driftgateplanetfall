//@src persist/1307_fhmesh.js
// ============================================================ Freehold ships draw as Freehold ships (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "I bought a hull at my station its named correctly but not using the correct visual models." The Freehold line has its own
// models (dz_quill … dz_homestead, 544_freehold.js), and the yard's preview drew them, but in flight every ship is drawn through
// meshFac (424_gfx.js), which treats any side that isn't one of the three powers as a Compact ship and gives it a power's design
// in its own paint ('cz:<line>:<side>'). 'freehold' (a declared faction's pilots) and 'player' (its crews, garrisons and
// capitals, fmFac 'player' -> 'freehold') fell into that, so a bought Warden flew as a Halcyon fighter in Freehold colours. Now a
// ship whose side is the Freehold line draws its Freehold design when the line has one for its class; anything else is unchanged.
// shipMesh itself (424_gfx.js's layer) did the same for 'freehold', so the yard's preview showed power designs too: a Freehold
// mesh is now built from the line's own model (dz_*) before that layer is asked. Its key holds 'freehold', so fhRefresh (a new
// brand trait or colour) clears it as before.
const FHM={on:1};
function fmIsFh(fac){try{return fac==='freehold'||(fac==='player'&&fmFac('player')==='freehold')}catch(e){return false}}
{const o=meshFac;meshFac=function(e){try{if(FHM.on&&e&&e.side!=='pirate'&&fmIsFh(e.fac)&&designOf('freehold',e.cls))return'freehold'}catch(x){}return o.apply(this,arguments)}}
{const o=shipMesh;shipMesh=function(fac,cls){try{if(FHM.on&&fmIsFh(fac)&&MDL.ready){const d=designOf('freehold',cls);if(d&&d.m&&mdlHas(d.m)){const key='freehold:fh:'+cls;if(MESH[key])return MESH[key];const L=new GB();L.seg([0,0,0],[0,0,0],[0,0,0]);
  return MESH[key]={hull:mdlMesh(d.m,'freehold',1),rim:L.upload(true),eng:engFix(d.m).map(e=>e.slice()),mdl:true}}}}catch(x){console.error(x)}return o.apply(this,arguments)}}
