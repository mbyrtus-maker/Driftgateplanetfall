//@src persist/2021_arsenal.js
// ==== Dominion Arsenal: Varkesh's perk in place of Deep Drills (Matt, 22 Dec 2026, picked on a card: "Weapons, missiles and
// torpedoes cost pilots 15% less at Varkesh stations"; persistent test copy only)
// Every pilot, whoever they fly for, pays 15% less wherever Varkesh is the seller:
//  - weapon parts and weapon systems on the Market (its Parts, Weapons group);
//  - rearming: missiles, torpedoes and rounds (not mining charges or drones); a missile or torpedo's price is rounded to a whole credit;
//  - on foot, the weapons a Varkesh gunsmith sells (not armour, upgrades or repairs).
// Varkesh simply takes less for them, so credits and goods move exactly as before. It buys such a part back for no more than it sells
// it for, so nothing is earned by trading it back and forth at one dock. The powers' own spending and fleets are untouched.
const DAR={f:'varkesh',k:.85};
function darAt(c){return!!c&&c.wallet===DAR.f&&!S.unb}
function darDock(){try{return!!(S&&S.player&&S.player.docked)&&darAt(dockCtx())}catch(e){return false}}
{const o=mBuy;mBuy=function(c,id){const v=o.apply(this,arguments);return v>0&&darAt(c)&&mkGroup(id)==='p_wpn'?Math.max(1,Math.ceil(v*DAR.k)):v}}
{const o=mSell;mSell=function(c,id){const v=o.apply(this,arguments);return darAt(c)&&mkGroup(id)==='p_wpn'?Math.max(1,Math.min(v,mBuy(c,id))):v}}
// rearming reads its prices from LOAD in several files (missile racks, a corvette's tube, a gunboat's torpedoes): lowered for the call
let DAR_IN=0;
function darLoad(on,fn){if(!on||DAR_IN)return fn();const k={ammoCr:LOAD.ammoCr,mslCr:LOAD.mslCr,torpCr:LOAD.torpCr};DAR_IN=1;
  LOAD.ammoCr=k.ammoCr*DAR.k;LOAD.mslCr=Math.round(k.mslCr*DAR.k);LOAD.torpCr=Math.round(k.torpCr*DAR.k);
  try{return fn()}finally{Object.assign(LOAD,k);DAR_IN=0}}
{const o=rearmQuote;rearmQuote=function(){const a=arguments;return darLoad(!DAR_IN&&darDock(),()=>o.apply(this,a))}}
{const o=rearmDo;rearmDo=function(c,P){const a=arguments,at=darAt(c),q=at?rearmQuote(P):null,r=darLoad(at,()=>o.apply(this,a));
  try{if(at&&/^✓/.test(r||'')&&q.n>(q.chg||0)+(q.drn||0))stEv(P,'arsenal')}catch(e){console.error(e)}return r}}
{const o=vdStock;vdStock=function(pl,v){const L=o.apply(this,arguments);
  if(pl&&pl.owner===DAR.f&&v&&v.kind==='arms')for(const x of L)if(/^w:/.test(x.key))x.price=Math.max(1,Math.round(x.price*DAR.k));return L}}
{const o=vdBuy;vdBuy=function(arg){const r=o.apply(this,arguments);try{const[pk,vi,key]=String(arg).split('|');
  if(/^✓/.test(r||'')&&/^w:/.test(key||'')&&+vi===0&&(vdPlaceK(pk)||{}).owner===DAR.f)stEv(S.player,'arsenal')}catch(e){console.error(e)}return r}}
{DOCK_ACT.on(['buy'],o=>function(act,arg){const P=S.player,k=String(arg).split(':')[0],at=darDock()&&ITEMS[k]&&mkGroup(k)==='p_wpn',cr=P.credits;const r=o.apply(this,arguments);
  try{if(at&&P.credits<cr)stEv(P,'arsenal')}catch(e){console.error(e)}return r},'2021_arsenal')}
// where a pilot reads it: the Market's weapons, the gunsmith, and the power's description (the Rearm button shows the lowered price)
const DAR_NOTE='Dominion Arsenal: ';
{const o=mkHtml;mkHtml=function(c,P){const h=o.apply(this,arguments);if(!darAt(c)||mkFilter!=='p_wpn')return h;
  return h.replace('<div class="mkwrap">',`<div class="note" style="margin:8px 0 0;color:${FACTIONS[DAR.f].col}">${DAR_NOTE}weapons cost 15% less here (already in the prices).</div><div class="mkwrap">`)}}
{const o=vdHtml;vdHtml=function(H){const h=o.apply(this,arguments);try{const pl=vdPlace(H),v=pl&&vdVendors(pl)[H.vdi];
  if(pl&&pl.owner===DAR.f&&v&&v.kind==='arms')return h.replace(' · cash only',` · ${DAR_NOTE}weapons 15% off · cash only`)}catch(e){console.error(e)}return h}}
FACTIONS.varkesh.traitText+=' · Dominion Arsenal: weapons, missiles and torpedoes cost pilots 15% less at its stations';
AL_PERK.varkesh.push(['Arsenal','Weapons and rearming 15% cheaper at its stations']);
// its storyline step: Act V, when the pilot works for each of the powers
try{const A=ACTS.find(a=>a.n===5);if(A&&!A.steps.some(s=>s[0]==='v_arsenal'))A.steps.splice(1,0,['v_arsenal','Buy a weapon or rearm at a Varkesh station, at the Dominion Arsenal\'s price',300,P=>stCt(P,'arsenal')>=1])}catch(e){console.error(e)}
Object.assign(A2_HOW,{v_arsenal:P=>['Dock at any Varkesh station. Buy a weapon part (Market, Parts, Weapons), press Rearm in the Loadout with missiles, torpedoes or rounds missing, or buy a gun from its gunsmith on foot. Each costs 15% less there than elsewhere.','']});
