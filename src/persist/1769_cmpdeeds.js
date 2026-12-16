//@src persist/1769_cmpdeeds.js
// The Freeport Compact's deeds (Matt, 16 Dec 2026): "Freeport compact needs a deed dude. Sometimes a depot and planet switch to
// compact and they should be purchasable slightly cheaper than the powers since the Freeport compact doesn't really want to
// control territory." Persistent galaxy only (1005_deeds.js dlOn). Credits move buyer to the Compact ('neutral'), nothing is made.
// - Price: a Compact deed (a rebel Depot, 912_overreach.js / 1557_pflead.js) costs DL.rebel = 0.85 of what a power would ask for
//   the same system (was half). A Compact world bought on its own (1514_colacq.js, CQ.cmpK) is priced the same way: 0.85 of its
//   worth (a power asks 1.5 of it).
// - A deed broker at every Compact Depot: it sells that system's deed and the Compact's worlds in the system. The freeports'
//   brokers sell every Compact deed as before, and now the Compact's worlds as well.
// - Compact worlds (a colony that broke away, owner 'neutral', 499_loyalty.js): sold by the Compact's brokers when the system has
//   no base, or the base is the Compact's or yours. One under a power's or another company's base stays unsold (it lives under
//   their guns); the Compact keeps the worlds of its freeport systems. With no base of yours there, only a declared faction may
//   hold it (as founding a colony).
// - A rebel Depot is named for the Compact ("Compact Depot · Cinder Reach"), not its old master; won over by a power, it takes
//   that power's name again.
DL.rebel=.85;CQ.cmpK=.85;
function cdCmpDepot(R){return!!(R&&R.owner==='neutral'&&R.rebel&&R.kind==='depot')}
function cdName(R){return`Compact Depot · ${DEF[R.sid].name}`}
function cdNames(){for(const sid in S.stations||{}){const R=S.stations[sid];if(!R)continue;
  if(cdCmpDepot(R)){if(R.name!==cdName(R))R.name=cdName(R);cdColsJoin(R)}else if(FAC_IDS.includes(R.owner)&&/^Compact Depot/.test(R.name||''))R.name=stationName(R.owner,R.kind,sid)}}
// (Matt, 16 Dec 2026: "Cindermoss Colony should be an option", buying Cinder Reach's Compact Depot) a power's worlds in a system
// whose Depot rebels go over to the Compact with it (it rebelled because they riot), so the Compact's deed sells them; a Depot
// that rebelled before this took its worlds over at the first pass (once: R.rebel.cdCol)
function cdColsJoin(R){if(!cdCmpDepot(R)||R.rebel.cdCol)return;R.rebel.cdCol=1;const from=R.rebel.from;if(!FAC_IDS.includes(from))return;
  for(const c of(S.cols||[]).filter(c=>c&&c.sid===R.sid&&c.owner===from)){if(cqWar(c))continue;cqGive(c,'neutral');
    try{if(!STRAT_SIM())allFeed(`⚑ ${c.name} on ${PLANETS[c.sid].name} has gone over to the Freeport Compact with ${DEF[R.sid].name}'s garrison.`,'news')}catch(e){}}}
{const o=ovrRebel;ovrRebel=function(R){const r=o.apply(this,arguments);try{if(dlOn())cdColsJoin(R)}catch(e){console.error(e)}return r}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(dlOn()&&!NET.cl&&S.T>=(S.cdT||0)){S.cdT=S.T+5;cdNames()}}catch(e){console.error(e)}return r},'1769_cmpdeeds');
// ---- Compact worlds
function cdCols(){return(S.cols||[]).filter(c=>c&&c.owner==='neutral'&&PLANETS[c.sid]).sort((a,b)=>a.sid<b.sid?-1:a.sid>b.sid?1:a.id-b.id)}
function cdColWhy(P,c){if(!c||c.owner!=='neutral')return'That world is no longer the Compact\'s.';if(!coReady(P))return coNeedTxt();
  if(P.sworn)return`You fly for ${sideName(P.sworn)}: a sworn pilot holds no colonies of their own.`;
  if(cqWar(c))return'It is under assault: nothing is sold until the fighting ends.';
  const R=S.stations[c.sid];
  if(R){if(isFreeF(R))return'The Compact keeps the worlds of its freeport systems.';
    const mine=R.owner==='player'&&(R.pid||'me')===pkeyOf(P);
    if(!mine&&!cdCmpDepot(R))return`It lives under ${R.owner==='player'?'another company\'s':sideName(R.owner)+'\'s'} ${R.pst?'Station':R.kind==='depot'?'Depot':'base'}: the Compact won't sell it from under their guns.`}
  else{const F=facFounder(P)||P;if(!F.decl)return`No base guards ${DEF[c.sid].name}: only a declared faction may hold a world there (as founding one). Declare first, or hold the system's base.`}
  return''}
function cdColBuy(P,id){const c=coById(isNaN(+id)?id:+id),why=cdColWhy(P,c);if(why)return why;const pr=cqPrice(c),w=dlPayer(P);
  if(wallet(w).get()<pr)return`${c.name} costs ${fmt(pr)} cr: your ${w==='player'?'credits':'company treasury'} holds ${fmt(Math.floor(wallet(w).get()))}.`;
  const paid=transfer(w,'neutral',pr);if(paid!==pr){if(paid>0)transfer('neutral',w,paid);return'The payment did not go through.'}
  cqGive(c,'player',P);const src=w==='player'?' from your credits':` from your company treasury (${fmt(Math.floor(wallet(w).get()))} cr left)`;
  try{chron(`The Freeport Compact sold ${c.name} to ${cqWho(P)} for ${fmt(pr)} cr.`,'info',[])}catch(e){}
  try{allFeed(`⚑ ${c.name} on ${PLANETS[c.sid].name} is sold to ${cqWho(P)} by the Freeport Compact.`,'news')}catch(e){}
  return`✓ ${c.name} is your company's: ${fmt(pr)} cr${src} to the Freeport Compact. Its people, garrison and store stay; set it a supply route.`}
function cdColRow(c,here,P){const sid=c.sid,h=HOP[here]&&HOP[here][sid],pr=cqPrice(c),why=cdColWhy(P,c),R=S.stations[sid];
  const base=!R?'no base':cdCmpDepot(R)?'under the Compact\'s Depot':R.owner==='player'?(R.pid||'me')===pkeyOf(P)?'under your base':'under a company\'s base':`under ${sideName(R.owner)}`;
  return`<div style="display:flex;gap:8px;align-items:center;margin:0 0 6px;flex-wrap:wrap"><span style="flex:1;min-width:200px"><b>${esc(c.name)}</b> <span class="note" style="margin:0">· ${esc(DEF[sid].name)}, ${esc(coStage(c))} of ${esc(String(coPop(c)))} people · ${esc(base)} · ${h!=null?h+' jump'+(h===1?'':'s'):'?'}</span>${why?`<div class="note" style="margin:0;color:var(--amber)">${esc(why)}</div>`:''}</span><button class="btn sm${why?'':' pri'}" type="button" data-lr="vd" data-arg="cd:${c.id}"${why?' disabled':''}>Buy · ${fmt(pr)} cr</button></div>`}
const CD_OFF=Math.round((1-DL.rebel)*100);
function cdColSec(L,here,P,none){return`<div class="h3" style="margin:8px 0 6px">Compact worlds (${CD_OFF}% under a power's price)</div>`+(L.length?L.map(c=>cdColRow(c,here,P)).join(''):`<div class="note" style="margin:0 0 6px">${none}</div>`)}
// ---- a broker at every Compact Depot, and the Compact's worlds on the freeports' lists
{const o=dlBrokerAt;dlBrokerAt=function(pl){if(o.apply(this,arguments))return true;try{if(!pl||!dlOn())return false;return String(pl.k)==='st:'+pl.sid&&cdCmpDepot(S.stations[pl.sid])}catch(e){return false}}}
function cdDepotHtml(pl){const P=S.player,R0=S.stations[pl.sid],here=pl.sid,w=dlPayer(P);
  let h=`<div class="c-title" style="font-size:19px">Deed broker · ${esc(R0.name)}</div><div class="c-sub" style="margin:4px 0 10px">The Freeport Compact holds ${esc(DEF[here].name)} and doesn't want to keep it: its deed and worlds go ${CD_OFF}% under a power's price · paid from your ${w==='player'?'credits':'company treasury'} (${fmt(Math.floor(wallet(w).get()))} cr)</div><div style="max-height:52vh;overflow:auto;text-align:left">`;
  h+=`<div class="h3" style="margin:8px 0 6px">This system's deed</div>`+dlRow(R0,here,P,true);
  h+=cdColSec(cdCols().filter(c=>c.sid===here),here,P,`The Compact holds no world in ${esc(DEF[here].name)}.`);
  h+=`</div><div class="note" style="margin:8px 0 0">The deed gives you the Depot with its buildings and modules, and the Compact's world in the system with it (priced in). Its store goes with it only if you pay for it. Every Compact deed is also sold at the freeports. New bases are protected for ${Math.round((typeof NDP!=='undefined'?NDP.t:0)/3600)} hours.</div>`;
  return h+`${dockErr?`<div class="note" style="margin:10px 0 0;color:${/^✓/.test(dockErr)?'var(--good,#7fe3a0)':'var(--amber)'}">${esc(dockErr)}</div>`:''}<div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div>`}
{const o=dlHtml;dlHtml=function(H,pl){const R0=S.stations[pl.sid];if(cdCmpDepot(R0))return cdDepotHtml(pl);let h=o.apply(this,arguments);
  try{if(isFreeF(R0)){h=h.replace('Rebel systems (half price)',`Compact systems (${CD_OFF}% under a power's price)`).replace('rebel systems and Brood-held systems','Compact systems and worlds, and Brood-held systems');
    const mk='<div class="h3" style="margin:8px 0 6px">Sold by the powers',i=h.indexOf(mk),sec=cdColSec(cdCols(),pl.sid,S.player,'No world has broken away to the Compact.');h=i>=0?h.slice(0,i)+sec+h.slice(i):h}}catch(e){console.error(e)}return h}}
// buying: a Compact Depot's broker sells only its own system; the Compact's worlds at its brokers
{const o=vdBuy;vdBuy=function(arg){try{const[pk,vi,key]=String(arg).split('|');if(+vi===DL.vi){const pl=vdPlaceK(pk),[t,id]=String(key).split(':');
      if(pl&&dlBrokerAt(pl)&&cdCmpDepot(S.stations[pl.sid])){if(t==='cd'){const c=coById(isNaN(+id)?id:+id);if(!c||c.sid!==pl.sid)return'This broker sells only this system\'s deeds.';return cdColBuy(S.player,id)}
        if(id!==pl.sid)return'This broker sells only this system\'s deeds: the freeports sell the rest.';return dlBuy(S.player,key)}
      if(t==='cd'){if(!pl||!dlBrokerAt(pl)||!isFreeF(S.stations[pl.sid]))return'The Compact\'s worlds are sold at its freeports.';return cdColBuy(S.player,id)}}}catch(e){console.error(e);return'The broker can\'t help you right now.'}return o.apply(this,arguments)}}
