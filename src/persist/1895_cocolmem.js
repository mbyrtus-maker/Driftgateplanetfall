// ============================================================ Company members fly their company's colours (Matt, 21 Dec 2026; persistent galaxy only)
// Matt: "Gman is not using company colors he still shows as independent." GMan joined Matt's company (Members, 1112_comembers.js,
// as an Officer) but not a declared faction (P.fmem, 541_facjoin.js), and the colour markers (1349_shipcol.js) and Freehold hull
// paint (1859_fhpaint.js) only knew a declared faction's founder and members, and only for a ship of the Freehold line. So a
// company member in any other hull drew as an independent: the neutral marker colour and the [I] tag (388_tags.js).
// Now every pilot's affiliation is worked out the same way (cmcKey): a declared faction's founder or member takes the founder's
// colour; otherwise a company member takes the company owner's; otherwise a pilot with a company colour of their own takes it.
// Their ships (and their drones and crews, through the same owner the markers use) are marked in that colour whatever hull
// they fly, their tag in the contacts list and over the ship reads the company's (or faction's) name in place of [I], and a
// Freehold hull is painted in it. A pilot with no company keeps [I] and the neutral colour. Display only: standing, who is
// hostile to whom and every other rule are unchanged.
// the key whose company colour a pilot's ships wear, or null
function cmcKey(k){try{const P=xPilotOfKey(k);if(!P)return null;const F=facFounder(P);if(F)return pkeyOf(F);const me=pkeyOf(P);
  const m=typeof cmMemberOf==='function'?cmMemberOf(me):null;if(m&&xPilotOfKey(m))return m;return me}catch(e){return null}}
function cmcCol(key){if(!key||!S.brandOf||S.brandOf[key]==null)return null;const B=S.brands&&S.brands[S.brandOf[key]];return B&&B.col?coCol(key):null}
function cmcName(key){try{const P=xPilotOfKey(key);return P?coName(P):null}catch(e){return null}}
// a ship's owner as a pilot key (only ships that belong to a pilot: their own, drones, crews, capitals)
function cmcOwnKey(e){if(!e||e.side==='pirate'||e.side==='brood'||e.indId!=null)return null;const k=scOwnerOf(e);return k&&xPilotOfKey(k)?cmcKey(k):null}
{const o=scCol;scCol=function(e){try{const key=cmcOwnKey(e),c=cmcCol(key);if(c)return c}catch(x){}return o.apply(this,arguments)}}
fhpCol=function(e){try{return cmcCol(cmcOwnKey(e))}catch(x){return null}};
{const o=ctName;ctName=function(e){const n=o.apply(this,arguments);try{if(!e||e.isPlayer||e.type!=='ship')return n;const key=cmcOwnKey(e);if(!key||!cmcCol(key))return n;const c=cmcName(key);if(!c)return n;
  return`[${c}] ${String(n).replace(/^\[[A-Z]\]\s*/,'')}`}catch(x){return n}}}
// (Matt, 21 Dec 2026: "They should also flip to Freehold hulls") Seen by other pilots, a company pilot's ship (and their drones and
// crews) draws as the Freehold line's design of its class, painted in the company's colour, whatever power's hull it is. Your own
// ship keeps its own model on your screen (its cockpit and bridge are built for that line). Graphics only: the hull's stats,
// line and name are unchanged.
{const o=meshFac;meshFac=function(e){const f=o.apply(this,arguments);try{if(!e||e.type!=='ship'||e.isPlayer||!e.alive||typeof f!=='string'||f.startsWith('fhc:')||f==='brood'||f==='pirate')return f;
  const key=cmcOwnKey(e),c=cmcCol(key);if(!c)return f;const d=designOf('freehold',e.cls);if(!d||!d.m||!mdlHas(d.m))return f;return c===fhCol()?'freehold':'fhc:'+c}catch(x){return f}}}
