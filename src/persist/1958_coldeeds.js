//@src persist/1958_coldeeds.js
// A deed broker at every colony you can buy (Matt, 21 Dec 2026: "There should just be a deeds person at the colony like there
// is in stations"). Persistent galaxy copy only.
// Buying a colony (1514_colacq.js, cobuy) was offered only on the colony's own screen and a base's Status view; on the galaxy
// server a pilot landed at a colony that isn't theirs never sees the colony's own screen (607_hotel.js shows the hotel there), so
// nothing on the spot sold it. Now a power's or an independent colony has a Deed broker on foot, placed as the stations' broker
// is (1005_deeds.js: a storefront in the market wing, else a shop of its own, else a booth). The broker sells this colony and
// nothing else: the same price, rules and payment as cobuy (cqBuyWhy, cqBuy), worked out on the server for a guest
// (vdbuy, run by 1023_surfacts.js for a pilot landed at a colony).
function cdAt(pl){if(!pl||S.glen!=='persist'||String(pl.k).indexOf('col:')!==0)return null;const c=coById(+String(pl.k).slice(4));
  return c&&(FAC_IDS.includes(c.owner)||c.owner==='neutral')?c:null}
{const o=vdVendors;vdVendors=function(pl){const v=o.apply(this,arguments);try{if(cdAt(pl)&&!v.some(x=>x.i===DL.vi))return v.concat([{i:DL.vi,kind:'deed',name:'Deed broker',sub:'the deed to this colony'}])}catch(e){console.error(e)}return v}}
function cdHtml(H,pl,c){const P=S.player,w=dlPayer(P),pow=FAC_IDS.includes(c.owner),why=cqBuyWhy(P,c),pr=cqPrice(c),seller=pow?FACTIONS[c.owner].name:'The Freeport Compact';
  let h=`<div class="c-title" style="font-size:19px">Deed broker · ${esc(c.name)}</div><div class="c-sub" style="margin:4px 0 10px">${esc(seller)} sells this colony · paid from your ${w==='player'?'credits':'company treasury'} (${fmt(Math.floor(wallet(w).get()))} cr)</div><div style="text-align:left">`;
  h+=`<div style="display:flex;gap:8px;align-items:center;margin:0 0 6px;flex-wrap:wrap"><span style="flex:1;min-width:220px"><b>${esc(c.name)}</b> <span class="note" style="margin:0">· ${esc(coStage(c))} of ${coPop(c)} people · ${esc(loyName(c))} · ${esc(DEF[c.sid].name)}</span>${why?`<div class="note" style="margin:0;color:var(--amber)">${esc(why)}</div>`:''}</span>`
    +`<button class="btn sm${why?'':' pri'}" type="button" data-lr="vd" data-arg="cb:${c.id}"${why?' disabled':''}>Buy · ${fmt(pr)} cr</button></div>`;
  h+=`<div class="note" style="margin:6px 0 0">Worth ${fmt(cqWorth(c))} cr (${CQ.hrs} hours of its ${fmt(cqTaxHr(c))} cr/h tax, or its stage's floor, plus its store). ${pow?`${esc(FACTIONS[c.owner].short)} asks ${CQ.powK}x that`:'The Compact asks that'}${loyState(c)>=2?', less for a restless colony':''}. Sold only to whoever holds ${esc(DEF[c.sid].name)}'s Depot or Station. Its people, garrison and store stay with it.</div>`;
  if(pow)h+=`<div class="note" style="margin:6px 0 0">Or by diplomacy: at an audience with ${esc(lName(c.owner))}, ask for its cession.</div>`;
  return h+`</div>${dockErr?`<div class="note" style="margin:10px 0 0;color:${/^✓/.test(dockErr)?'var(--good,#7fe3a0)':'var(--amber)'}">${esc(dockErr)}</div>`:''}<div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div>`}
{const o=vdHtml;vdHtml=function(H){try{const pl=vdPlace(H),c=H&&H.vdi===DL.vi&&cdAt(pl);if(c)return cdHtml(H,pl,c)}catch(e){console.error(e)}return o.apply(this,arguments)}}
{const o=vdBuy;vdBuy=function(arg){try{const[pk,vi,key]=String(arg).split('|');if(+vi===DL.vi&&String(pk).indexOf('col:')===0){const c=cdAt(vdPlaceK(pk));if(!c)return'The broker is not here.';
      if(String(key)!=='cb:'+c.id)return'This broker sells only this colony.';return cqBuy(S.player,String(c.id))}}catch(e){console.error(e);return'The broker can\'t help you right now.'}return o.apply(this,arguments)}}
// the storyline's how-to for Act VI's colony step names the broker
{const o=A2_HOW.vi_acq;A2_HOW.vi_acq=P=>{const r=o(P);r[0]=r[0].replace('or land at the colony: Buy it for its worth.','or land at the colony and see its Deed broker on foot: Buy it for its worth.');return r}}
