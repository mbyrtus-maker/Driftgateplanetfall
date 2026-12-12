// ============================================================ Requesting an audience, shown wherever you look (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "I don't see in the allegiance tab where I can request an audience with a power". Audiences exist (265_audience.js), but
// the request button was drawn only in the dock's Allegiance tab while docked at one of that power's own stations, and only for
// the head of a declared faction; anywhere else (a colony, a freeport, your own Station, flight, the Company screen's Allegiance
// tab) nothing said they existed. Now:
//  - the Company screen's Allegiance tab shows an Audience block on each power: its state (requested, flagship on its way, open)
//    and a Request button, enabled only where a request can be made, with the reason when it can't;
//  - the dock's Allegiance tab, docked anywhere that isn't a power's station, shows one line per power saying the same.
// The rules themselves are unchanged: request at one of the power's stations, as the head of a declared faction.
// What stops pilot P requesting an audience with power f right now ('' when nothing does); far: also check docking
function audWhy(P,f,far){if(!P||!FAC_IDS.includes(f))return'No audience here.';
  if(S.unb||S.training)return'No audiences in this galaxy.';
  if(P.sworn)return`You fly for ${FAC(P.sworn).name}: leaders grant audiences only to the heads of declared factions.`;
  if(!P.decl)return declOK(P)?'Declare your faction first (Declare a faction, above): leaders receive only the heads of factions.':'Leaders receive only the heads of declared factions: own a Station of your own, then declare your faction.';
  const L=leaderOf(f);if(!L||!L.ship)return'They have no leader right now.';
  if(!L.ship.alive)return`${lName(f)} isn't flying: back in ${fmtT(Math.max(0,L.ship.back-S.T))}.`;
  if(standOf(f,P)<=STAND.hostile)return`${lName(f)} won't receive you: you're Hostile with ${FACTIONS[f].short}.`;
  const A=audOf(P,f);if(A&&A.stage!=='done')return'';
  if(A&&S.T<A.next)return`${lName(f)} will receive you again in ${fmtT(A.next-S.T)}.`;
  if(L.ship.aud&&L.ship.aud.pk!==pkeyOf(P)&&L.ship.aud.until>S.T)return`${lName(f)} is busy with another audience.`;
  if(far){const R=P.docked==='station'&&S.stations[P.sector];if(!R||R.owner!==f){const n=audNearest(P,f);return n?`Dock at one of their stations to ask: nearest is ${n.name}${n.h?` (${n.h} jump${n.h===1?'':'s'})`:''}.`:`${FACTIONS[f].short} holds no station you can dock at.`}}
  return''}
// the nearest station power f owns, by jumps from where P is
function audNearest(P,f){let best=null;for(const sid in S.stations){const R=S.stations[sid];if(!R||R.owner!==f)continue;const h=HOP[P.sector]&&HOP[P.sector][sid]!=null?HOP[P.sector][sid]:99;if(!best||h<best.h)best={name:R.name,h:h===99?0:h}}return best}
// one line on where an audience stands
function audState(P,f){const A=audOf(P,f);if(!A||A.stage==='done')return'';const nm=S.stations[A.sid]?S.stations[A.sid].name:'their station';
  if(A.stage==='coming')return`Requested at ${nm}: about ${fmtT(Math.max(0,A.eta-S.T))} until the flagship docks.`;
  return`Open now at ${nm} for ${fmtT(Math.max(0,A.until-S.T))}: dock there and open the dock's Allegiance tab to ask for agreements.`}
// the Company screen's Allegiance tab: an Audience block on each power
{const o=alDetail;alDetail=function(P,f){let h=o.apply(this,arguments);try{if(FAC_IDS.includes(f)&&!S.unb){const st=audState(P,f),why=st?'':audWhy(P,f,true);
    h+=`<div class="lab" style="margin-top:14px">Audience</div>`;
    if(st)h+=`<div class="note" style="margin:2px 0 0;color:#7ad9a7">${esc(st)}</div>`;
    else h+=`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:4px"><button class="btn sm${why?'':' pri'}" type="button" data-co="audreq" data-arg="${f}" ${why?'disabled':''}>Request an audience</button><span class="note" style="margin:0;flex:1;min-width:180px">${why?esc(why):`${esc(lName(f))}'s flagship will come here; then ask for pacts, trade, aid and more, paid in standing.`}</span></div>`}}catch(e){console.error(e)}return h}}
{const o=coClick;coClick=function(act,arg){if(act==='audreq'){const f=String(arg||''),why=audWhy(S.player,f,true);if(why){coErr=why;renderCompany();return}
    if(NET.cl){netSend({t:'act',act:'audreq',arg:f});coErr='Working…';renderCompany();return}dockAction('audreq',f);coErr=dockErr;renderCompany();return}
  return o.apply(this,arguments)}}
// the dock's Allegiance tab, docked anywhere but a power's station: where audiences stand with each power
{const o=audHtml;audHtml=function(c,P){const h=o.apply(this,arguments);if(h)return h;try{if(S.unb||S.training||P.sworn)return h;
    const rows=FAC_IDS.map(f=>{const st=audState(P,f),why=st||audWhy(P,f,true);return`<div class="coln"><b style="color:${FACTIONS[f].col};width:110px;flex:none">${esc(FACTIONS[f].short)}</b><span style="flex:1">${esc(why||'')}</span></div>`}).join('');
    return`<div class="ldbox" style="margin:0 0 18px"><div class="lab">Audiences with the powers</div><div class="note" style="margin:2px 0 6px">Request one at a power's own station, as the head of a declared faction (also on the Company screen's Allegiance tab).</div>${rows}</div>`}catch(e){console.error(e)}return h}}
