//@src persist/2138_deedoffice.js
// A deeds office on every Freeport world (Matt, 30 Dec 2026: "Need a deeds place on Freeport worlds."). Persistent galaxy only.
// 1958_coldeeds.js gives every colony you can buy a Deed broker on foot, but at an Outpost-size colony neither the market nor the
// street has room for his booth, so he was never placed; every Freeport Compact world in Matt's galaxy is an Outpost. And where
// he did stand, he refused worlds the freeports' brokers would sell (1769_cmpdeeds.js cdColWhy), asking for the system's base.
// - Where no booth fits, the broker gets an office of his own through a door signed "Deed broker" (dlShop, as in big places).
//   Any colony he serves, a power's too.
// - A Compact world is sold by the Compact's rule wherever it is offered (its own broker, the colony's screen, Company ->
//   Holdings): under your base, under the Compact's own Depot, or with no base there to a declared faction.
// - The office on a Compact world also sells the deed to its system's Compact Depot, as that Depot's own broker does.
// Credits move from buyer to the Compact as before; nothing is made.
// - (Matt, 30 Dec 2026: "Fix both") the Outfitter, left out of Outposts the same way, gets a shop of his own too.
{const o=vdStalls;vdStalls=function(H,P){const r=o.apply(this,arguments);try{const pl=vdPlace(H);if(!pl||String(pl.k).indexOf('col:')!==0)return r;
    const V=vdVendors(pl),miss=k=>V.find(v=>v.kind===k&&!(P.st||[]).some(s=>s.vdi===v.i)),pref=['street','square','hall','plaza','exch','cantina'].filter(k=>P.rooms[k]);
    const d=cdAt(pl)&&miss('deed');if(d)dlShop(P,d,pref);const k=miss('kit');if(k)vdShopRoom(P,k,pref)}catch(e){lrErr(e)}return r}}
// ---- one rule for a Compact world, whoever shows it
{const o=cqBuyWhy;cqBuyWhy=function(P,c){if(!dlOn()||!c||c.owner!=='neutral')return o.apply(this,arguments);const why=cdColWhy(P,c);if(why)return why;const w=dlPayer(P),pr=cqPrice(c);
  return wallet(w).get()<pr?`It costs ${fmt(pr)} cr: your ${w==='player'?'credits':'company treasury'} holds ${fmt(Math.floor(wallet(w).get()))}.`:''}}
function doRule(c){return`Sold to whoever holds ${esc(DEF[c.sid].name)}'s base; where the base is the Compact's own, to any company; where there is none, to a declared faction.`}
{const o=cqCard;cqCard=function(c){const h=o.apply(this,arguments);return h&&c.owner==='neutral'?h.replace(/Only whoever holds [^<]*? may buy it\./,()=>doRule(c)):h}}
// ---- the office's screen: the world, and its system's Compact Depot
function doDepot(c){const R=c&&c.owner==='neutral'&&S.stations[c.sid];return cdCmpDepot(R)?R:null}
{const o=cdHtml;cdHtml=function(H,pl,c){let h=o.apply(this,arguments);if(c.owner!=='neutral')return h;h=h.replace(/Sold only to whoever holds [^<]*? Station\./,()=>doRule(c));const R=doDepot(c);if(!R)return h;
  const sec=`<div class="h3" style="margin:12px 0 6px">This system's deed</div>${dlRow(R,c.sid,S.player,true)}<div class="note" style="margin:0">The deed gives you the Depot, and ${esc(c.name)} with it (priced in).</div>`,i=h.indexOf('<div class="note" style="margin:6px 0 0">Worth');
  return i>=0?h.slice(0,i)+sec+h.slice(i):h}}
{const o=vdBuy;vdBuy=function(arg){try{const[pk,vi,key]=String(arg).split('|'),[t,sid]=String(key).split(':');if(+vi===DL.vi&&String(pk).indexOf('col:')===0&&(t==='pw'||t==='pws')){const c=cdAt(vdPlaceK(pk)),R=doDepot(c);
      if(!R||R.sid!==sid)return'This broker sells only this world and its system\'s Compact Depot.';return dlBuy(S.player,key)}}catch(e){console.error(e);return'The broker can\'t help you right now.'}return o.apply(this,arguments)}}
