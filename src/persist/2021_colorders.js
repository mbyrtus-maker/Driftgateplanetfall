// ============================================================ A colony's orders from anywhere: troops out and back, its supply route (Matt, 22 Dec 2026; persistent galaxy only)
// Matt: "There's a deploy troops to the streets, but no withdraw troops from the streets". The colony card's buttons (the troop
// bay's, 1802_coltroops.js, and the supply route's, 448_colonies.js) sent 'col' with no colony in it, and the server took the
// colony from the pilot's landing pad (P.colId), as the world role buttons once did (1175_corole.js). So on the Company screen
// they did nothing at all, docked at a station they did nothing or reached the colony last landed at, and in flight the server
// refused them. Now each button on a colony you run carries its colony's id ('colo' '<id>|<order>'), works on the Company
// screen and in every dock, and says what came of it. A company Officer running the company sends it as the owner
// (1115_coofficers.js). What each order allows is still coAct's own rule. No good or credit moves here.
function colOrdMay(c,P){return !!c&&c.owner==='player'&&(crlMine(c,P)||ctrMay(c,P))}
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{if(typeof h==='string'&&colOrdMay(c,P||S.player))
  h=h.replace(/data-act="col" data-arg="((?:quell|src|hrs):[^"]*|off)"/g,`data-act="colo" data-co="colo" data-arg="${c.id}|$1"`)}catch(e){console.error(e)}return h}}
DOCK_ACT.on(['colo'],o=>function(act,arg){if(act!=='colo')return o.apply(this,arguments);
  const P=S.player,s=String(arg||''),i=s.indexOf('|'),c=coById(+s.slice(0,i)),k=s.slice(i+1);
  if(!c){dockErr='That colony is gone.';return}
  if(!colOrdMay(c,P)){dockErr=`${c.name} isn't yours to order.`;return}
  if(!/^(quell:|src:|hrs:|off$)/.test(k))return;
  // coAct reads the colony from the pilot's landing: this one, for the length of the order
  const had='colId'in P,was=P.colId;P.colId=c.id;try{coAct(k)}finally{if(had)P.colId=was;else delete P.colId}
  if(k.startsWith('hrs:')&&!dockErr)dockErr=`✓ ${c.name}: supply route keeps ${k.slice(4)} hours in stock.`},'2021_colorders');
CO_REMOTE.add('colo');CMO_ACTS.add('colo');CMO_WORD.colo='gave a colony its orders';
{const o=coClick;coClick=function(act,arg){if(act!=='colo')return o.apply(this,arguments);
  if(NET.cl){netSend({t:'act',act,arg});coErr='Working…';renderCompany();return}
  dockErr='';dockAction(act,arg);coErr=dockErr;renderCompany()}}
// ---- landed at a colony, a guest sees the colony itself
// The hotel (607_hotel.js, 3 Dec 2026) gave a guest's dock at a colony nothing but "its own business is run from the host's
// game. You can take a room here.", since the host ran no action for a guest there. The server does since 1023_surfacts.js, so
// every pilot now gets the colony's card at its spaceport as a host does (its needs and what it pays, supply route, tax, roles,
// domes, troops and the troop bay), and at the other pads that pad's note. On foot the administrator's and troop bay desks open
// the same card.
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(!NET.cl||!c||c.kind!=='col'||!c.col||P!==S.player||typeof h!=='string')return h;
  const C=c.col,pad=c.pad&&c.pad!=='port'?PAD_K.find(x=>x.k===c.pad):null;
  const t=pad?`<div class="rcard"><div class="rt"><span>${esc(C.name)} · ${esc(pad.n)}</span><span class="rv">${coStage(C)} · ${coPop(C)} people</span></div><div class="note" style="margin:6px 0">${PAD_TXT[c.pad]} The tabs above have what's here.</div><div class="note" style="margin:0">The spaceport has the colony's needs and its orders${colOrdMay(C,P)?'; so does Company → Holdings':''}.</div></div>`:coHtml(C,P);
  h=h.replace(/<div class="note">[^<]*'s own business is run from the host's game\. You can take a room here\.<\/div>/,()=>t)}catch(e){console.error(e)}return h}}
