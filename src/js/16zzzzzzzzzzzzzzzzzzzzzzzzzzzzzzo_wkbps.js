// ============================================================ STEP 5d: stolen blueprints from the black market (7 Dec 2026)
// The coordinator's brief: "Stolen blueprints for sale from back-room dealers (galaxy-seeded, priced, ledger exact). Use the existing
// blueprint system if there is one; flag it if not." The design doc: "Blueprints: legal (makers' offices, licensed vendors) or
// stolen (black market; using them brings heat with the maker)."
// The game's one blueprint system is the builders' relics (16zzzzze_ruins.js): a relic's blueprint (bp_<relic>) builds its Pattern
// copy at a Station of your own. There is no blueprint system for makers' parts yet (flagged). So a stolen blueprint here is a
// copy of a relic Pattern blueprint lifted from a power's archive: item bps_<relic> ("Stolen blueprint: ..."), weightless, no
// material (a blueprint is information: the ledger counts no goods for it). It builds the Pattern exactly as bp_ does, and each
// build brings heat (smHeat) with the power it was stolen from. Economy exception (the user, 7 Dec 2026, in CLAUDE.md): the
// stolen copies are made from nothing; the credits move exactly (to the dealer's patron), so the ledger stays exact.
// Which dealer has which stolen blueprint, and from whom, comes from the galaxy seed: a black-market vendor (a back-room dealer or
// a roaming dealer) has one in stock WKB.p of the time per restock, one copy. UNTUNED (WKB).
const WKB={p:.4,price:3800,heat:15};
(function(){for(const id in RELICS){ITEMS['bps_'+id]={name:'Stolen blueprint: '+RELICS[id].name,recipe:{},col:'#c8a0ff'};ITEM_ORDER.push('bps_'+id)}})();
function wkBpsOffer(pl,v){if(!pl||!v||v.kind!=='black')return null;const per=Math.floor(S.T/VND.restock),r=wkRng('bps|'+pl.k+'|'+v.i+'|'+per);if(r()>=WKB.p)return null;
  const ids=Object.keys(RELICS).sort(),id=ids[Math.floor(r()*ids.length)],f=FAC_IDS[Math.floor(r()*FAC_IDS.length)];return{id,f}}
{const o=vdStock;vdStock=function(pl,v){const out=o.apply(this,arguments);try{const q=wkBpsOffer(pl,v);if(q){const key='bs:'+q.id+':'+q.f,sold=((S.vend||{})[pl.k+'|'+v.i]||{})[key]||0;
      out.push({key,label:`Stolen blueprint: ${RELICS[q.id].name} (lifted from ${sideName(q.f)}'s archive)`,grp:'Stolen blueprints',price:WKB.price,qty:Math.max(0,1-sold)})}}catch(e){lrErr(e)}return out}}
// buying one: the vendors' own purchase (cash to the dealer's patron, one copy), then the blueprint into your hold
{const o=vdBuy;vdBuy=function(arg){const key=String(arg).split('|')[2]||'',r=o.apply(this,arguments);try{if(/^✓/.test(r||'')&&key.startsWith('bs:')){const[,id,f]=key.split(':'),P=S.player;inv.add(P.cargo,'bps_'+id,1);(P.bpsFrom=P.bpsFrom||{})[id]=f;return r+' The blueprint is in your hold: build its Pattern at a Station of your own (expect heat with '+sideName(f)+').'}}catch(e){lrErr(e)}return r}}
// it is not sold on a market (like the builders' own blueprints)
{const o=holdSellable;holdSellable=function(c,P){return o.apply(this,arguments).filter(k=>!/^bps_/.test(k))}}
// building from it: the Pattern, as from the real blueprint, and heat with the power it was stolen from
function wkBpsHave(P,c,id){return countIn('bps_'+id,[P.cargo,(c&&c.storage)||{}])>0}
{const o=ruBuild;ruBuild=function(P,v){const c=dockCtx(),V=VARIANTS[v];if(V&&V.spec==='pattern'){const id=v.slice(1),srcs=[P.cargo,(c&&c.storage)||{}];if(!countIn('bp_'+id,srcs)&&wkBpsHave(P,c,id)){
    inv.add(P.cargo,'bp_'+id,1);let r;try{r=o.apply(this,arguments)}finally{inv.take(P.cargo,'bp_'+id,1)}if(/^✓/.test(r||'')){const f=(P.bpsFrom||{})[id]||FAC_IDS[0];smHeat(P,f,WKB.heat,'built from a stolen blueprint');r+=` Built from a stolen blueprint: ${sideName(f)} will hear of it.`}return r}}return o.apply(this,arguments)}}
{const o=ruBpHtml;ruBpHtml=function(c,P){let h=o.apply(this,arguments);try{const L=Object.keys(RELICS).filter(id=>wkBpsHave(P,c,id)&&!countIn('bp_'+id,[P.cargo,(c&&c.storage)||{}]));if(!L.length||!c||c.kind!=='station'||!S.stations[P.sector]||S.stations[P.sector].owner!=='player')return h;const srcs=[P.cargo,c.storage||{}];
    h+=`<div class="rcard"><div class="rt"><span>Stolen blueprints</span><span class="rv">${L.length}</span></div>${L.map(id=>{const v='p'+id;return`<div style="display:flex;gap:8px;align-items:center;margin:4px 0"><span style="flex:1">${esc(VARIANTS[v].name)} <span class="note" style="margin:0">(${Object.keys(PATT_R).map(k=>`${PATT_R[k]} ${ITEMS[k].name}`).join(', ')}) · heat with ${esc(sideName((P.bpsFrom||{})[id]||FAC_IDS[0]))}</span></span><button class="btn sm" type="button" data-act="rubuild" data-arg="${v}" ${haveIn(PATT_R,srcs)?'':'disabled'}>Build</button></div>`}).join('')}</div>`}catch(e){lrErr(e)}return h}}
