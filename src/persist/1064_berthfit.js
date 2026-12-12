//@src persist/1064_berthfit.js
// Buying a hull berths the ship you fly (Matt, 12 Dec 2026: "when I buy a new hull it did not berth my upgraded starter hull it
// moved the upgrades to my new ship ... It should berth your current ship and load with standard gear").
// A ship record in the Hangar (and in a Lair berth or a corvette's fighter berth) now carries its own weapons and utilities fit
// (rec.fit), not only its system grades: stored, it keeps its parts; flown again, they come back with it. Before, the fit stayed
// with the pilot and moved onto whatever hull came next.
//   Buying a hull at a yard, when the ship you fly is worth keeping (any bought hull, or a starter with an upgraded system or an
//   upgraded or maker part), berths it whole in this station's Hangar (with its grades, fit, drones, rounds and hull stores) and
//   you take the new hull with standard gear: grade 1 systems and each slot's standard part, made by the yard from nothing (an
//   exception, Matt, 12 Dec 2026: "Player hulls are supposed to be an exception they aren't supposed to require materials");
//   a fresh starter taken when you store a ship comes the same way. No trade-in for a berthed ship (sell it from the Hangar).
//   The Hangar must have a free berth; if it is full, a bare bought hull is traded in as before and an upgraded one isn't sold
//   off: the purchase waits until you free a berth.
// Ledger: exact; the yard's standard gear is booked through devLedger, as other made-from-nothing exceptions are; a record's fitted parts are counted with the record, and when a record is sold, scrapped or lost, its
// parts go where its other contents go (the Hangar, a wreck's crate, a lost Lair's debris).
const BFT={on:0,blank:0,out:null,last:null,std:0,free:0};
function fitBlank(cls,fac){const D=slotsOf(cls,fac),d=designOf(fac,cls)?fac:null;return{cls,d,w:D.w.map(()=>''),u:D.u.map(()=>''),g:D.w.map(()=>1),ug:D.u.map(()=>1),wi:D.w.map(()=>null),ui:D.u.map(()=>null)}}
// an upgraded part: above grade 1, or a maker's part
function fitUp(F){if(!F||!Array.isArray(F.w))return false;const g=(F.g||[]).some((x,i)=>F.w[i]&&(x||1)>1)||(F.ug||[]).some((x,i)=>(F.u||[])[i]&&(x||1)>1);return g||(F.wi||[]).some(Boolean)||(F.ui||[]).some(Boolean)}
{const o=shipBare;shipBare=function(R){if(!o.apply(this,arguments))return false;try{if(loadOn()&&R&&R.fit&&fitUp(R.fit))return false}catch(e){}return true}}
// while a swap runs (BFT.on), a ship record takes the pilot's fit with it, and the ship loaded brings its own
{const o=shipRec;shipRec=function(P){const r=o.apply(this,arguments);if(BFT.on&&P&&loadOn()){fitOf(P);r.fit=P.fit;P.fit=null;BFT.out=r;BFT.last=r}return r}}
{const o=shipLoad;shipLoad=function(P,r){const x=o.apply(this,arguments);if(BFT.on&&P&&loadOn()&&r){
    if(r.fit){P.fit=r.fit;delete r.fit}
    else if(BFT.blank){P.fit=fitBlank(P.cls,designOf(P.faction,P.cls)?P.faction:null);BFT.std=1}
    // a record stored before this change carries no fit: the fit follows the pilot, as it did then
    else if(!P.fit&&BFT.out&&BFT.out.fit){P.fit=BFT.out.fit;delete BFT.out.fit}
    fitOf(P)}return x}}
function bftRun(fn,blank){BFT.on++;const b0=BFT.blank,o0=BFT.out;BFT.blank=blank?1:0;BFT.out=null;try{return fn()}finally{BFT.on--;BFT.blank=b0;BFT.out=o0}}
function fitPartsTo(st,F){if(F&&Array.isArray(F.w))inv.addAll(st,fitItems(F))}
// standard gear for empty slots: the part from your hold or Hangar, else the yard builds it from the station's stores
function bftStdFill(c,P){if(!c||!P||!loadOn())return'';const F=fitOf(P),D=slotsOf(P.cls,designOf(P.faction,P.cls)?P.faction:null),st=c.storage||P.vault,got=[];
  devLedger(()=>{for(const g of['w','u'])(D[g]||[]).forEach((k,i)=>{const A=g==='w'?F.w:F.u;if(!k||A[i]||!PART[k])return;if(g==='w'&&!wpnOK(P.cls,k,i))return;if(g==='u'&&!utilOK(P.cls,k))return;
    const id=PART[k];inv.add(st,id,1);fitDo(c,P,`${g}:${i}:${id}`);if(A[i]===k)got.push(ITEMS[id].name);else inv.take(st,id,1)})});
  try{refreshPlayerStats()}catch(e){}return got.length?` Standard gear fitted: ${got.join(', ')}.`:''}
// the yard's hull refit from your vault would put your own (perhaps better) parts on: a hull bought with a berth comes standard
{const o=hullRefit;hullRefit=function(){if(BFT.std)return'';return o.apply(this,arguments)}}
// is the ship you fly worth berthing when you buy a hull?
function bftKeep(P){if(!P||S.unb)return false;if(!START_HULLS.includes(P.cls))return true;return!shipBare(Object.assign(shipRec(P),{fit:loadOn()?fitOf(P):null}))}
{DOCK_ACT.on(['hull'],o=>function(act,arg){const P=S.player,c=dockCtx();
  if(act!=='hull'||!P||!c||S.unb||!CLASSES[arg]||P.cls===arg||BFT.on||!bftKeep(P))return o.apply(this,arguments);
  const HN=k=>(FAC(P.faction)||{hulls:{}}).hulls[k]||CLASSES[k].name,old=P.cls,upg=START_HULLS.includes(old)||!shipBare(Object.assign(shipRec(P),{fit:loadOn()?fitOf(P):null}));
  const room=c.storage===P.vault&&hgHere(P).length<hgBerths(P);
  if(!room){if(!upg)return o.apply(this,arguments);dockErr=c.storage!==P.vault?`Your ${HN(old)} would be berthed in the Hangar here, but this station keeps no hangar for you: buy the hull where your Hangar is.`:`Your ${HN(old)} would be berthed in this Hangar, but its ${hgBerths(P)} berths are taken: fly or sell a berthed ship first.`;return}
  const to=starterFor(old),k0=hgKey(P);let rec=null;
  devLedger(()=>bftRun(()=>{rec=shipRec(P);rec.at=k0;P.ships=P.ships||[];P.ships.push(rec);shipLoad(P,{cls:to,tiers:baseTiers(),tune:{},bay:{},rack:rackCapC(to,1),swarm:CLASSES[to].swarm||0})},true));
  BFT.std=1;let r;
  try{if(arg===to){droneTopUp(P,c.storage,c.wallet,1);refreshPlayerStats();if(W&&W.player&&W.player.st)W.player.hull=W.player.st.hull;dockErr=`✓ You now fly a fresh ${HN(to)}.`}else r=o.apply(this,arguments)}
  finally{BFT.std=0}
  if(!String(dockErr||'').startsWith('✓')){const m=dockErr;   // the purchase didn't go through: back into your own ship
    fitPartsTo(c.storage,P.fit);P.fit=null;inv.addAll(c.storage,P.bay||{});P.bay={};
    devLedger(()=>{const i=P.ships.indexOf(rec);if(i>=0)P.ships.splice(i,1);bftRun(()=>shipLoad(P,rec))});try{refreshPlayerStats();if(W&&W.player&&W.player.st)W.player.hull=Math.min(W.player.hull,W.player.st.hull)}catch(e){}dockErr=m;return r}
  BFT.std=1;let t='';try{t=bftStdFill(c,P)}finally{BFT.std=0}
  dockErr+=` Your ${HN(old)} is berthed in the Hangar here with its upgrades, fit and drones (${hgHere(P).length}/${hgBerths(P)}).`+t;return r},'1064_berthfit');}
// storing and flying berthed ships: the record keeps its fit; a fresh starter taken in place of a stored ship comes standard
{DOCK_ACT.on(['bstore'],o=>function(act,arg){const P=S.player,c=dockCtx();if(act!=='bstore'||!P||S.unb||BFT.on)return o.apply(this,arguments);
  BFT.free=1;let r;try{r=devLedger(()=>bftRun(()=>o.apply(this,arguments),true))}finally{BFT.free=0}let t='';if(String(dockErr||'').startsWith('✓')&&c){BFT.std=1;try{t=bftStdFill(c,P)}finally{BFT.std=0}dockErr+=t}else if(!P.fit)fitOf(P);return r},'1064_berthfit');}
{DOCK_ACT.on(['bfly','bsell'],o=>function(act,arg){const P=S.player,c=dockCtx();if(!P||S.unb||BFT.on||!c)return o.apply(this,arguments);
  if(act==='bsell'){const rec=hgHere(P)[+arg],r=o.apply(this,arguments);if(rec&&rec.fit&&!(P.ships||[]).includes(rec)){fitPartsTo(c.storage,rec.fit);delete rec.fit}return r}
  // flying a berthed ship: a bare starter is dropped rather than berthed, so its parts go to the Hangar
  BFT.last=null;const r=bftRun(()=>o.apply(this,arguments)),cur=BFT.last;BFT.last=null;
  try{if(cur&&cur.fit&&!(P.ships||[]).includes(cur)){fitPartsTo(c.storage,cur.fit);delete cur.fit}}catch(e){console.error(e)}return r},'1064_berthfit');}
// the fresh hull's grade 1 systems are the yard's: no components needed (the starter-hull exception)
{const o=issueKit;issueKit=function(){if(BFT.free)return true;return o.apply(this,arguments)}}
// the Hulls tab's note, for berthing
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&!S.unb){const B=$('dBody');if(B)for(const n of B.querySelectorAll('.note'))if(/Switching away trades a bought hull/.test(n.textContent))n.textContent='Starter hulls are free. Anything else is one ship for its price, paid to the station\'s faction: if it\'s destroyed you relaunch in a starter hull and buy another. Buying a hull berths the ship you fly in this station\'s Hangar, whole, with its upgrades, fit and drones (an unupgraded starter is simply left behind), and the new hull comes with standard gear: grade 1 systems and its standard parts, from the yard. The Hangar needs a free berth. Fly a berthed ship again, or sell it, from the Hangar.'}}catch(e){}return r},'1064_berthfit');}
// a Lair berth and a corvette's fighter berth swap whole ships too
{const o=lbSwap;lbSwap=function(P,L){return bftRun(()=>o.apply(this,arguments))}}
{const o=cvLaunchOwn;cvLaunchOwn=function(){return bftRun(()=>o.apply(this,arguments))}}
{const o=cvLandOwn;cvLandOwn=function(){return bftRun(()=>o.apply(this,arguments))}}
// a corvette lost while you're out: its fitted parts go into the wreck's crate with its modules
{const o=cvOwnTick;cvOwnTick=function(){const P=S&&S.player,r=P&&typeof cvOutRec==='function'&&cvOutRec(P),F=r&&r.fit,n0=W&&W.sid!=null&&S.sectors[W.sid]?S.sectors[W.sid].crates.length:0;
  const x=o.apply(this,arguments);try{if(r&&F&&!(P.ships||[]).includes(r)){const s=S.sectors[W.sid],items=fitItems(F);delete r.fit;if(Object.keys(items).length){const C=s.crates.length>n0?s.crates[s.crates.length-1]:null;if(C)inv.addAll(C.inv,items);else toDebris(s,items)}}}catch(e){console.error(e)}return x}}
// counted: fits on berthed records (the Hangar, ships in corvette berths or out) and in Lair berths (lbInv, so a lost Lair's debris has them too)
{const o=lbInv;lbInv=function(R){const x=o.apply(this,arguments);if(R&&R.fit)inv.addAll(x,fitItems(R.fit));return x}}
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const Y=r.L['Your ship, hold, vault'];for(const P of allPilots()){if(!P)continue;for(const R of P.ships||[]){if(!R||!R.fit)continue;const v=invVec(fitItems(R.fit));for(const e of RAWS){Y[e]+=v[e];r.tot[e]+=v[e]}}}}catch(e){console.error(e)}return r},'1064_berthfit');}
