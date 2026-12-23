//@src persist/2057_visityard.js
// ============================================================ a yard-less dock says why, and a base wears its owner's colour (Matt, 23 Dec 2026; persistent galaxy only)
// Matt: "Alex can't purchase hulls at Dusk lanes station - Ship - Hulls nothin shows" / "And it shows as Crimson for him rather
// than the color i chose." Alex is a visitor (no company) at Matt's Station.
//  1. Hulls. A visitor at a pilot's Station or Depot is never sold hulls (685_depotroom.js, since 5 Dec), but the Hulls view stayed
//     in the menu with only the repair button in it. The view now says why no hulls are sold at this dock, names the nearest
//     yards that do sell them, and what this pilot can take there now. Same at a power's depot without a hull line, a base of your
//     own without one, a dock that is knocked out. Words only: who may buy where is unchanged.
//  2. Colour. The 'player' side (any pilot's base) was drawn in PLAYER_COL, the viewer's own company colour, which for a pilot
//     with no company is the first tile, Crimson: the dock's title, the Station's square in Contacts and on the radar, its name in
//     flight, its shield. On a guest's screen 'player' now reads as the colour of the company that holds the system you are in
//     (its Station or Depot, or the colony on the planet), and your own colour where none does. A company member's own colour
//     (their marker on the map and radar) is the company's too. Graphics only; the server's own page is left as it was.
const VYD={on:1,c:null};
// the colour of the company holding the system in view, or null
function vydHold(){try{if(!VYD.on||!NET.cl||!S||!S.player)return null;const sid=S.player.docked?S.player.sector:(W&&W.sid);if(!sid)return null;
  const R=S.stations&&S.stations[sid],C=!(R&&R.owner==='player')&&coOf(sid),k=R&&R.owner==='player'?R.pid:C&&C.owner==='player'?C.pid:null;
  return k?cmcCol(cmcKey(k)):null}catch(e){return null}}
{const o=sideCol;sideCol=function(s){if(s==='player'){const c=vydHold();if(c)return c}return o.apply(this,arguments)}}
{const o=coMine;coMine=function(){try{const c=NET.cl&&cmcCol(cmcKey(pkeyOf(S.player)));if(c)return c}catch(e){}return o.apply(this,arguments)}}
// meshes built for the 'player' side hold the colour they were built in: drop them when it changes (a jump, a new holder)
{const o=coSync;coSync=function(){const r=o.apply(this,arguments);try{if(NET.cl){const c=vydHold()||PLAYER_COL;if(c!==VYD.c){const first=VYD.c===null;VYD.c=c;if(!first)for(const k of Object.keys(MESH))if(k.includes('player'))delete MESH[k]}}}catch(e){}return r}}
// ---- the Hulls view with no yard behind it
// does this station sell hulls to a pilot who only visits it?
function vydSells(R,P){try{if(!R||R.hull<=0||!(R.owner==='neutral'||FAC_IDS.includes(R.owner))||hostile('player',R.owner)||bdDark(R.sid))return false;
  if(R.owner==='neutral')return!fpDark(R.sid);return R.kind==='core'||((devOf(R).prod||0)>=2&&!starving(R))}catch(e){return false}}
function vydNear(P,n){const d={[P.sector]:0},q=[P.sector],L=[];while(q.length&&L.length<n){const a=q.shift();if(a!==P.sector&&vydSells(S.stations[a],P))L.push([S.stations[a],d[a]]);
    for(const b of NEIGH[a]||[])if(d[b]==null){d[b]=d[a]+1;q.push(b)}}return L}
function vydWhy(c,P){const R=P.docked==='station'?S.stations[P.sector]:null;
  if(R&&(bdDark(R.sid)||(R.owner==='neutral'&&fpDark(R.sid))))return`${R.name} is knocked out, so its yard is shut until it is back.`;
  if(c.drGuest)return`${R.name} belongs to ${drOwnerName(R)}, and its yard doesn't sell hulls to visitors. You can repair and rearm here.`;
  if(R&&R.owner==='player')return R.pst?`${R.name} has no Orbital Shipyard yet. Build one (Station → Build & upgrade) to sell yourself hulls here.`:`${R.name} has no hull line yet: it needs Production level 2, and life support that isn't short.`;
  if(R&&FAC_IDS.includes(R.owner))return`${R.name} is a depot without a hull line. ${FAC(R.owner).short}'s home station sells hulls.`;
  return'No hulls are sold at this dock.'}
function vydHtml(c,P){const L=vydNear(P,3),ks=YARD_IDS.filter(k=>k!==P.cls&&!/^gb/.test(k)&&!DOCKS_ONLY.includes(k)),pr=k=>hullOwned(P,k)?0:hullPrice(k)-vchOf(P,k),nm=k=>`${esc(CLASSES[k].name)} (${pr(k)>0?fmt(pr(k))+' cr':'free'})`;
  const can=ks.filter(k=>hullRatingOK(P,k)&&P.credits>=pr(k)),r=ratingOf(P),nr=ks.map(k=>HULL_RATING[k]||1).filter(x=>x>r).sort((a,b)=>a-b)[0],nx=nr&&!P.sworn?ks.filter(k=>(HULL_RATING[k]||1)===nr&&!hullRatingOK(P,k)):[];
  return`<div class="h3" style="margin-top:4px">Hulls · none sold here</div><p style="margin:0 0 8px">${esc(vydWhy(c,P))}</p>`+
    (L.length?`<p style="margin:0 0 8px"><b>Nearest yards:</b> ${L.map(([R,d])=>`${esc(R.name)} in ${esc(DEF[R.sid].name)} (${d} jump${d===1?'':'s'})`).join(' · ')}</p>`:'')+
    (can.length?`<p class="note" style="margin:0 0 4px">You can take there now: ${can.map(nm).join(', ')}.</p>`:'')+
    (nx.length?`<p class="note" style="margin:0 0 4px">At Contractor Rating ${nr} (you're ${r}, ${fmt(Math.ceil(RATING.need[nr]-(P.rp||0)))} points to go; paid work for any power earns them): ${nx.map(nm).join(', ')}.</p>`:'')}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(dockTab!=='ship'||!P||!P.docked||S.unb||S.training)return r;const c=dockCtx(),B=$('dBody');if(!c||c.hulls||!B||B.querySelector('.vyd'))return r;
  const d=document.createElement('div');d.className='vyd';d.innerHTML=vydHtml(c,P);B.insertBefore(d,B.firstChild)}catch(e){console.error(e)}return r},'2057_visityard');}
