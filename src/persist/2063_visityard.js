//@src persist/2063_visityard.js
// ============================================================ Stations sell hulls to visitors, and a base wears its owner's colour (Matt, 23 Dec 2026; persistent galaxy only)
// Matt: "Alex can't purchase hulls at Dusk lanes station - Ship - Hulls nothin shows" / "And it shows as Crimson for him rather
// than the color i chose." Alex is a visitor (no company) at Matt's Station.
//  1. Hulls. A visitor at a pilot's Station or Depot was never sold hulls (685_depotroom.js, since 5 Dec), and the Hulls view stayed
//     in the menu with only the repair button in it. Now a Station with an Orbital Shipyard sells visitors hulls as a freeport does:
//     the same prices, at the visitor's own Contractor Rating, their old ship berthed in their Hangar there. The price goes from
//     the visitor's credits to the owner's company treasury (the owner's credits before it opens), is booked on the Station
//     ("hulls sold") and the owner is told. The Station never pays out: no trade-in, no buying a visitor's ship. The hull and its
//     standard gear come from nothing, as at every yard (Matt's exception of 12 Dec). A Depot, or a Station without the shipyard,
//     still sells visitors nothing.
//     Wherever no hulls are sold (those, a power's depot without a hull line, a base of your own without one, a dock that is
//     knocked out) the view says why, names the nearest yards that do sell them, and what this pilot can take there now.
//  2. Colour. The 'player' side (any pilot's base) was drawn in PLAYER_COL, the viewer's own company colour, which for a pilot
//     with no company was then the first tile, Crimson (since 26 Dec 2026 plain gold, 1316_copal.js): the dock's title, the Station's square in Contacts and on the radar, its name in
//     flight, its shield. On a guest's screen 'player' now reads as the colour of the company that holds the system you are in
//     (its Station or Depot, or the colony on the planet), and your own colour where none does. A company member's own colour
//     (their marker on the map and radar) is the company's too. Graphics only; the server's own page is left as it was.
const VYD={on:1,c:null};
// the colour of the company holding the system in view, or null
// (26 Dec 2026) OCX (2102_onecolour.js) names another system or owner while something of theirs is drawn; the server asks for the
// system it is working on. A holder with no colour of its own is plain gold, never the viewer's colour.
function vydHold(){try{if(!VYD.on||!(NET.cl||NET.host)||!S||!S.player)return null;if(OCX.k)return cmcCol(cmcKey(OCX.k))||CO_DEF;const sid=OCX.sid||(NET.cl&&S.player.docked?S.player.sector:(W&&W.sid));if(!sid)return null;
  const R=S.stations&&S.stations[sid],C=!(R&&R.owner==='player')&&coOf(sid),k=R&&R.owner==='player'?R.pid:C&&C.owner==='player'?C.pid:null;
  return k?cmcCol(cmcKey(k))||CO_DEF:null}catch(e){return null}}
{const o=sideCol;sideCol=function(s){if(s==='player'){const c=vydHold();if(c)return c}return o.apply(this,arguments)}}
{const o=coMine;coMine=function(){try{const c=NET.cl&&cmcCol(cmcKey(pkeyOf(S.player)));if(c)return c}catch(e){}return o.apply(this,arguments)}}
// meshes built for the 'player' side hold the colour they were built in: drop them when it changes (a jump, a new holder)
{const o=coSync;coSync=function(){const r=o.apply(this,arguments);try{if(NET.cl){const c=vydHold()||PLAYER_COL;if(c!==VYD.c){VYD.c=c;for(const k of Object.keys(MESH))if(k.includes('player'))delete MESH[k]}}}catch(e){}return r}}
// ---- a Station's shipyard sells to visitors
function vydYard(R){return!!(R&&R.owner==='player'&&R.hull>0&&isPSta(R)&&hasB(R,'yard')&&!bdDark(R.sid))}
{const o=dockCtx;dockCtx=function(){const c=o.apply(this,arguments);try{if(c&&c.drGuest&&!c.hulls&&vydYard(S.stations[S.player.sector])){c.hulls=true;c.visitYard=true}}catch(e){}return c}}
// the owner's signature hull stays the owner's
{const o=fhYard;fhYard=function(c){return c&&c.drGuest?null:o.apply(this,arguments)}}
{DOCK_ACT.on(['hull','bsell','csell'],o=>function(act,arg){const P=S.player,c=P&&P.docked==='station'?dockCtx():null;if(!c||!c.drGuest)return o.apply(this,arguments);const R=S.stations[P.sector],own=drOwnerName(R);
  if(act!=='hull'){const x=act==='bsell'?hgHere(P)[+arg]:P;if(x&&!START_HULLS.includes(x.cls)){dockErr=`${own}'s Station doesn't buy ships: sell it at a freeport or a power's station.`;return}return o.apply(this,arguments)}
  if(!c.visitYard){dockErr=vydWhy(c,P);return}if(P.cls===arg||!CLASSES[arg])return o.apply(this,arguments);
  if(!START_HULLS.includes(P.cls)&&hgHere(P).length>=hgBerths(P)){dockErr=`Your ${CLASSES[P.cls].name} would be berthed in your Hangar here, but its ${hgBerths(P)} berths are taken, and ${own}'s Station takes no trade-ins: fly a berthed ship away first.`;return}
  // the shared purchase pays 'player' to 'player' here (the buyer to themselves): the price is moved to the owner after it
  const pr=hullOwned(P,arg)?0:Math.max(0,Math.floor(hullPrice(arg)-vchOf(P,arg))),was=P.cls,r=o.apply(this,arguments);
  if(P.cls===arg&&was!==arg&&pr>0&&String(dockErr||'').startsWith('✓')){const O=baseOwnerP(R);if(O&&O!==P){P.credits-=pr;ctPay(O,pr);const what=`${P.name||'A visitor'} bought a ${CLASSES[arg].name}`;eco(R,'hulls sold',pr,what);
    keyFeed(R.pid||'me',`${what} at ${R.name}: ${fmt(pr)} cr to your ${coFunded(O)?'company treasury':'credits'}.`,'good')}}
  return r},'2063_visityard');}
// ---- the Hulls view with no yard behind it
// does this station sell hulls to a pilot who only visits it?
function vydSells(R,P){try{if(vydYard(R))return true;if(!R||R.hull<=0||!(R.owner==='neutral'||FAC_IDS.includes(R.owner))||hostile('player',R.owner)||bdDark(R.sid))return false;
  if(R.owner==='neutral')return!fpDark(R.sid);return R.kind==='core'||((devOf(R).prod||0)>=2&&!starving(R))}catch(e){return false}}
function vydNear(P,n){const d={[P.sector]:0},q=[P.sector],L=[];while(q.length&&L.length<n){const a=q.shift();if(a!==P.sector&&vydSells(S.stations[a],P))L.push([S.stations[a],d[a]]);
    for(const b of NEIGH[a]||[])if(d[b]==null){d[b]=d[a]+1;q.push(b)}}return L}
function vydWhy(c,P){const R=P.docked==='station'?S.stations[P.sector]:null;
  if(R&&(bdDark(R.sid)||(R.owner==='neutral'&&fpDark(R.sid))))return`${R.name} is knocked out, so its yard is shut until it is back.`;
  if(c.drGuest)return`${R.name} belongs to ${drOwnerName(R)}, and ${R.pst?'it has no Orbital Shipyard':'a Depot sells no hulls to visitors'}. You can repair and rearm here.`;
  if(R&&R.owner==='player')return R.pst?`${R.name} has no Orbital Shipyard yet. Build one (Company → Holdings → Build & upgrade) to sell yourself hulls here.`:`${R.name} has no hull line yet: it needs Production level 2, and life support that isn't short.`;
  if(R&&FAC_IDS.includes(R.owner))return`${R.name} is a depot without a hull line. ${FAC(R.owner).short}'s home station sells hulls.`;
  return'No hulls are sold at this dock.'}
function vydHtml(c,P){const L=vydNear(P,3),ks=YARD_IDS.filter(k=>k!==P.cls&&!/^gb/.test(k)&&!DOCKS_ONLY.includes(k)),pr=k=>hullOwned(P,k)?0:hullPrice(k)-vchOf(P,k),nm=k=>`${esc(CLASSES[k].name)} (${pr(k)>0?fmt(pr(k))+' cr':'free'})`;
  const can=ks.filter(k=>hullRatingOK(P,k)&&P.credits>=pr(k)),r=ratingOf(P),nr=ks.map(k=>HULL_RATING[k]||1).filter(x=>x>r).sort((a,b)=>a-b)[0],nx=nr&&!P.sworn?ks.filter(k=>(HULL_RATING[k]||1)===nr&&!hullRatingOK(P,k)):[];
  return`<div class="h3" style="margin-top:4px">Hulls · none sold here</div><p style="margin:0 0 8px">${esc(vydWhy(c,P))}</p>`+
    (L.length?`<p style="margin:0 0 8px"><b>Nearest yards:</b> ${L.map(([R,d])=>`${esc(R.name)} in ${esc(DEF[R.sid].name)} (${d} jump${d===1?'':'s'})`).join(' · ')}</p>`:'')+
    (can.length?`<p class="note" style="margin:0 0 4px">You can take there now: ${can.map(nm).join(', ')}.</p>`:'')+
    (nx.length?`<p class="note" style="margin:0 0 4px">At Contractor Rating ${nr} (you're ${r}, ${fmt(Math.ceil(RATING.need[nr]-(P.rp||0)))} points to go; paid work for any power earns them): ${nx.map(nm).join(', ')}.</p>`:'')}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(dockTab!=='ship'||!P||!P.docked||S.unb||S.training)return r;const c=dockCtx(),B=$('dBody');
  if(c&&c.visitYard&&B)for(const n of B.querySelectorAll('.note'))if(/paid to the station's faction/.test(n.textContent))n.textContent=n.textContent.replace("paid to the station's faction",`paid to ${drOwnerName(S.stations[P.sector])}'s company`);
  if(!c||c.hulls||!B||B.querySelector('.vyd'))return r;
  const d=document.createElement('div');d.className='vyd';d.innerHTML=vydHtml(c,P);B.insertBefore(d,B.firstChild)}catch(e){console.error(e)}return r},'2063_visityard');}
