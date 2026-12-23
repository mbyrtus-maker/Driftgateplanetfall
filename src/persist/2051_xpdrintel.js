// ============================================================ A scout's transponder shows the power it runs intel for (Matt, 23 Dec 2026; persistent galaxy only)
// Matt: "When a scout chooses a faction to run Intel for his transponder shows him as that faction regardless of the hull he has."
// A pilot who is sworn to nobody picks a power under "Intel work for" (or selects its intel job: intelFor, 112_intel.js). To every
// other pilot they still read as an independent or as their company, in their company's colour or their hull's. Now, while they fly
// a scout hull, other pilots' screens show them as that power: its colour on the ship marker, the radar, the Contacts swatch, the
// target panel, the galaxy map and the Pilots online list, its letter ([H] [V] [O]) in place of [I] or the company's name, and
// that power's name for the hull. It comes before a company's colours (1895_cocolmem.js) and ends when they pick nobody, their
// standing falls too low for intel work, or they change to another kind of ship.
// Display only: who shoots at whom, standing, docking rights and the ship's own model are unchanged.
// How: only the server knows for sure (standing and the selected job), so it adds the power to each full ship row, after the owner.
function xpiOf(P){try{return P&&!P.sworn&&!S.unb&&isScoutCls(P.cls)?intelFor(P):null}catch(e){return null}}
// a ship's shown power: its pilot's; a pilot's guard drones show their ship's
function xpiShip(e){if(!e||e.type!=='ship'||e.isPlayer)return null;if(e.pup)return e.xpi||null;
  if(e.role==='drone'&&e.mom&&e.mom!==e)return e.mom.isPlayer?xpiOf(S.player):xpiShip(e.mom);return e.rp&&S.pilots?xpiOf(S.pilots[e.rp]):null}
{const o=shipRow;shipRow=function(e,full){const r=o.apply(this,arguments);try{if(full&&NET.host&&e){const f=e.isPlayer?xpiOf(S.player):xpiShip(e);if(f){while(r.length<26)r.push(0);r[26]=f}}}catch(x){console.error(x)}return r}}
{const o=applySnap;applySnap=function(m){const r=o.apply(this,arguments);try{const w=LW;if(w&&m&&m.sid===w.sid&&w.pup&&m.e)for(const q of m.e)if(q.length>16){const e=w.pup[q[0]];if(e)e.xpi=FAC_IDS.includes(q[26])?q[26]:null}}catch(x){console.error(x)}return r}}
// the marker, radar dot and Contacts swatch
{const o=scCol;scCol=function(e){const f=xpiShip(e);return f?sideCol(f):o.apply(this,arguments)}}
// the tag in the Contacts list
{const o=ctName;ctName=function(e){const n=o.apply(this,arguments);const f=xpiShip(e);return f?`[${PTAG[f]}] ${String(n).replace(/^\[[^\]]*\]\s*/,'')}`:n}}
// the hull's name over the ship and wherever the ship is named: that power's name for the class
// (a class that power has no name for keeps the name it had)
function xpiHull(e){const f=xpiShip(e);return f&&FACTIONS[f].hulls[e.cls]?f:null}
{const o=shipLabel;shipLabel=function(e){const f=xpiHull(e);if(!f)return o.apply(this,arguments);const k=e.fac;e.fac=f;try{return o.apply(this,arguments)}finally{e.fac=k}}}
{const o=drawOverlay;drawOverlay=function(){const sw=[];try{if(W&&W.ents)for(const e of W.ents){const f=xpiHull(e);if(f){sw.push([e,e.fac]);e.fac=f}}}catch(x){console.error(x)}
  try{return o.apply(this,arguments)}finally{for(const[e,k]of sw)e.fac=k}}}
// the target panel: its name, colour and side
HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const T=W&&W.tgt&&W.tgt.kind==='ship'&&validTgt(W.tgt)?W.tgt.ref:null,f=xpiShip(T);if(f){const n=$('hTgt').querySelector('.tn'),t=n&&n.parentNode.querySelector('.ts');
  if(n){n.style.color=sideCol(f);if(xpiHull(T))n.textContent=hullName(f,T.cls)}
  const a=t&&t.firstChild,s=sideName(T.side);if(a&&a.nodeType===3&&a.data.startsWith(s))a.data=sideName(f)+a.data.slice(s.length)}}catch(x){console.error(x)}return r},'2051_xpdrintel');
// the galaxy map and the Pilots online list take each pilot's colour from the roster, which carried the hull's power
{const o=netRoster;netRoster=function(){const sw=[];try{if(NET.host&&S)for(const P of new Set([S.player,...Object.values(S.pilots||{})])){const f=xpiOf(P);if(f&&P.faction!==f){sw.push([P,P.faction]);P.faction=f}}}catch(x){console.error(x)}
  try{return o.apply(this,arguments)}finally{for(const[P,k]of sw)P.faction=k}}}
// the Jobs tab says so where you pick the power
{const o=intelBarHtml;intelBarHtml=function(c,P){const h=o.apply(this,arguments);if(!h)return h;const f=xpiOf(P),g=intelFor(P);
  return h.replace(/<\/div>$/,`<span>${f?`Your transponder shows you to other pilots as <b style="color:${sideCol(f)}">${esc(FACTIONS[f].name)}</b>.`:g?`In a scout, your transponder would show you to other pilots as ${esc(FACTIONS[g].name)}.`:'In a scout, your transponder shows you to other pilots as the power you pick.'}</span></div>`)}}
