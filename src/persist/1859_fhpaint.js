// ============================================================ Every Freehold hull in its own faction's colour (Matt, 21 Dec 2026; persistent galaxy only)
// Matt: "Company colors are not transferred to other pilots. It shows as Crimson when it should show Blue to GTMan." The markers
// over ships (1349_shipcol.js) already took each owner's colour, but the hulls did not: every Freehold-line ship is drawn from one
// cached mesh per class ('freehold:fh:<cls>', 1310_fhmesh.js) painted in fhCol(), which is the viewer's own faction colour (or the
// first declared faction's, for a pilot in none). So on GTMan's screen Matt's Cobalt ships, crews and capitals wore GTMan's colour.
// Now a Freehold ship whose owner leads, or flies for, a faction with a colour other than the viewer's is drawn from its own mesh,
// 'fhc:<colour>' (meshFac), built once per colour and class with fhCol() reading that colour while it is built, so the palette,
// the glow pass and every other layer are exactly those of the viewer's own Freehold ships. The owner is the one the markers use
// (scOwnerOf: a pilot's own ship, a drone's mother, a crew's base or run pilot, a capital's owner, sent with each row). Your own
// ships are unchanged. Graphics only: nothing here touches the ledger or the server's simulation.
const FHP={on:1,c:null};
{const o=fhCol;fhCol=function(){return FHP.c||o.apply(this,arguments)}}
// the faction colour of a Freehold ship's owner (its faction founder's company colour), or null when it has none of its own
function fhpCol(e){try{const k=scOwnerOf(e);if(!k)return null;const P=xPilotOfKey(k),F=P&&facFounder(P),key=F?pkeyOf(F):k;
  if(!S.brandOf||S.brandOf[key]==null)return null;const N=S.brandOf[key],B=S.brands&&S.brands[N];return B&&B.col?coCol(key):null}catch(x){return null}}
{const o=meshFac;meshFac=function(e){const f=o.apply(this,arguments);try{if(FHP.on&&f==='freehold'&&e&&e.type==='ship'&&!FHP.c){const t=W?W.t:0;
  if(e._fhpT!==t){e._fhpT=t;e._fhpC=fhpCol(e)}const c=e._fhpC;if(c&&c!==fhCol())return'fhc:'+c}}catch(x){}return f}}
// built with every cached Freehold mesh set aside, so whatever layer builds it caches nothing in this colour under the viewer's keys
{const o=shipMesh;shipMesh=function(fac){if(typeof fac!=='string'||!fac.startsWith('fhc:'))return o.apply(this,arguments);const c=fac.slice(4),rest=[].slice.call(arguments,1),
  key='freehold:fhc:'+c+':'+rest[0]+(rest[1]&&rest[1].cvm?':'+JSON.stringify(rest[1].cvm):'');if(MESH[key])return MESH[key];
  const own=k=>k.includes('freehold')&&!k.includes('fhc:'),aside={};for(const k of Object.keys(MESH))if(own(k)){aside[k]=MESH[k];delete MESH[k]}
  const c0=FHP.c;FHP.c=c;let m;try{m=o.call(this,'freehold',...rest)}finally{FHP.c=c0;for(const k of Object.keys(MESH))if(own(k))delete MESH[k];Object.assign(MESH,aside)}
  return MESH[key]=m}}
{const o=mdlPal;mdlPal=function(fac){if(typeof fac==='string'&&fac.startsWith('fhc:')){const c0=FHP.c;FHP.c=fac.slice(4);try{return o.call(this,'freehold')}finally{FHP.c=c0}}return o.apply(this,arguments)}}
{const o=sideCol;sideCol=function(s){if(typeof s==='string'&&s.startsWith('fhc:'))return s.slice(4);return o.apply(this,arguments)}}
