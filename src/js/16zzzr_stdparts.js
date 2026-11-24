//@src 16zzzr_stdparts.js
// ============================================================ Beyond: standard parts and systems at every station (user, 9 Nov 2026)
// "I'm docked at Mirrorwater and standard parts aren't available. Standard parts should start at all stations with all systems
// with some stock." (Restocking changed 10 Nov 2026, see stdTick.) This reverses part of 3 Nov 2026 ("markets sell only corporations' parts"): the makers' parts stay, and
// beside them every power's and freeport's market now starts with STD.part of each standard part and STD.sys of
// each standard grade 1 system, and keeps them: every STD.every seconds a station short of one builds it from its own store
// (as the powers build plate and conduit), so the ledger stays exact. A save from before gets the starting stock once (the
// ledger is rebased then, as at a new galaxy's start).
const STD={part:3,sys:2,depot:1,every:600,keep:{fe:80,cu:80}};
function stdSysIds(){return Object.keys(SYS_LINES).map(sl=>rdGid('sy_'+sl,1)).filter(id=>ITEMS[id]&&Object.keys(ITEMS[id].recipe).length)}
function stdWant(){const o={};for(const k in PART)o[PART[k]]=STD.part;for(const id of stdSysIds())o[id]=STD.sys;return o}
function stdSeed(){for(const R of mkStations()){let st;try{st=mkStock(R)}catch(e){continue}if(!st)continue;const W0=stdWantAt(R);for(const id in W0){const n=W0[id]-(st[id]||0);if(n>0)inv.add(st,id,n)}}}
{const o=partsSeed;partsSeed=function(){const r=o.apply(this,arguments);try{stdSeed();S.stdSeed=1}catch(e){console.error(e)}return r}}
{const o=migrate;migrate=function(){const r=o.apply(this,arguments);try{if(S&&!S.stdSeed&&!S.training){stdSeed();S.stdSeed=1;const l=ledger();S.ledger0={tot:l.tot,credits:l.credits}}}catch(e){console.error(e)}return r}}
// kept in stock: every STD.every seconds a station short of one builds it, from its own store first (turning its ore into
// the plate, conduit or coil the recipe needs), else, at a power's depot, from its power's warehouse (the core's store).
// A power's depot keeps STD.depot of each (cores and freeports the full STD.part / STD.sys); depots built during the game
// start empty and fill as they can. A power's warehouse turns ore into components only above 80 Ferrite and 80 Cuprite (what
// the powers keep for their own plate and conduit making); a depot's or freeport's own ore is used as it is.
function stdWantAt(R){const W0=stdWant();if(isDepotF(R))for(const k in W0)W0[k]=Math.min(W0[k],STD.depot);return W0}
function stdComp(rc,src,depth,keep){for(const k in rc){const need=rc[k]-(src[k]||0);if(need<=0)continue;const c=ITEMS[k]&&ITEMS[k].recipe;if(!c||depth>1||!['plate','wire','coil'].includes(k))return false;
  for(let i=0;i<need;i++){if(!stdComp(c,src,depth+1,keep)||!Object.keys(c).every(e=>(src[e]||0)-c[e]>=(keep[e]||0)))return false;takeFrom(c,[src]);inv.add(src,k,1)}}return haveIn(rc,[src])}
function stdBuild(id,st,srcs){const rc=ITEMS[id].recipe;for(const src of srcs){if(!src)continue;const keep=stdIsWh(src)?STD.keep:{};if(haveIn(rc,[src])||stdComp(rc,src,0,keep)){takeFrom(rc,[src]);inv.add(st,id,1);return true}}return false}
function stdIsWh(src){return!!S.econ&&FAC_IDS.some(f=>S.econ.stock[f]===src)}
// (user, 10 Nov 2026: "They just need to start with standard stock, they don't need to keep replenishment going unless something
// is draining standard stock.") The war check found the Brood winning 83%: no one bought a standard part in a 2.8 h galaxy, but
// every Depot a power built or took during the war filled its empty shelf from its power's warehouse: 410 parts and systems,
// about 2,000 Ferrite and 2,000 Cuprite. Now the shelves are stocked once (stdSeed: the galaxy's start, or an old save's first
// load), and a station rebuilds only what left its shelf since the last look (S.stdHave: each station's shelf count then, with
// its owner). A station seen for the first time, or with a new owner, is only noted: a Depot built or taken later starts
// with an empty shelf and stays so until something is sold from it, which it never is.
function stdTick(){if(NET.cl||!S||S.training||S.unb||S.T<(S.stdT||0))return;S.stdT=S.T+STD.every;const H=S.stdHave=S.stdHave||{};
  for(const R of mkStations()){let st;try{st=mkStock(R)}catch(e){continue}if(!st)continue;const W0=stdWantAt(R),k=R.sid||R.id,rec=H[k];
    if(!rec||rec.o!==R.owner){H[k]={o:R.owner,c:Object.fromEntries(Object.keys(W0).map(id=>[id,st[id]||0]))};continue}
    const wh=isDepotF(R)&&S.econ&&S.econ.stock[R.owner];const away=wh&&wh!==st&&R.sid!==phHome(R.owner),srcs=[st,wh!==st&&!away?wh:null];
    for(const id in W0){const cur=st[id]||0;let n=Math.min(W0[id]-cur,(rec.c[id]!=null?rec.c[id]:cur)-cur);while(n>0&&stdBuild(id,st,srcs))n--;
      // (Planetfall, 24 Nov: a depot away from home gets the rest built at home and sent by freighter)
      if(n>0&&away&&!haulBusy('std:'+R.sid+':'+id)&&phPath(phHome(R.owner),R.sid)){const ld={};while(n-->0&&stdBuild(id,ld,[wh]));if(Object.keys(ld).length)phMove(R.owner,phHome(R.owner),R.sid,ld,'std:'+R.sid+':'+id,'standard stock')}
      rec.c[id]=st[id]||0}}}
// at the start (and an old save's first load) every station's stocked shelf is noted, so a sale is seen as a sale
function stdNote(){const H=S.stdHave={};for(const R of mkStations()){let st;try{st=mkStock(R)}catch(e){continue}if(!st)continue;const W0=stdWantAt(R);H[R.sid||R.id]={o:R.owner,c:Object.fromEntries(Object.keys(W0).map(id=>[id,st[id]||0]))}}}
{const o=partsSeed;partsSeed=function(){const r=o.apply(this,arguments);try{stdNote()}catch(e){}return r}}
{const o=migrate;migrate=function(){const r=o.apply(this,arguments);try{if(S&&!S.stdHave&&!S.training)stdNote()}catch(e){}return r}}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{stdTick()}catch(e){console.error(e)}return r}}
for(const k in PART)if(ITEMS[PART[k]])ITEMS[PART[k]].trTxt='Standard: no strength, no weakness. Every station keeps a few.';
for(const id of stdSysIds())ITEMS[id].trTxt='Standard: the system ships come with. Every station keeps a few.';
// ---- Control Markers on the shelf (user, 9 Nov 2026: "control markers should always be available, especially at the start of
// a galaxy there should be 2 control markers available for every faction"). Every station that sells a power's Control
// Markers (its own power's at a power's station or depot, every power's at a freeport) keeps STD.bc of each on its shelf from
// the start, restocked like the standard parts (from its own store, a depot from its power's warehouse; a depot keeps 2 too).
// Buying takes a shelf marker first, and builds one from the station's plate and conduit only when the shelf is empty.
STD.bc=2;
function stdBcAt(R){if(!R||S.unb)return[];if(R.owner==='neutral')return FAC_IDS.slice();if(FAC_IDS.includes(R.owner))return[R.owner];return[]}
{const o=stdWantAt;stdWantAt=function(R){const W0=o.apply(this,arguments);for(const f of stdBcAt(R))W0['bc_'+f]=STD.bc;return W0}}
{const o=fbBuy;fbBuy=function(c,P,f){const k='bc_'+f,st=c&&c.market;if(!st||!((st[k]||0)>0)||!fbSold(c,P).includes(f)||P.credits<CLAIM_PRICE)return o.apply(this,arguments);
  inv.take(st,k,1);transfer('player',c.wallet,CLAIM_PRICE);const room=W&&W.player&&W.player.st?W.player.st.cargo-invMass(P.cargo):0,toHold=room>=mass(k);inv.add(toHold?P.cargo:c.storage,k,1);
  return`✓ Bought a Control Marker for ${FACTIONS[f].short} for ${fmt(CLAIM_PRICE)} cr. It's in your ${toHold?'hold':String(c.storageName).toLowerCase()}. Carry it into an unclaimed or breached outpost's ring in a fighter or bomber and hold there to claim it for ${FACTIONS[f].short}.`}}
// a save from before: the markers once
{const o=migrate;migrate=function(){const r=o.apply(this,arguments);try{if(S&&!S.bcSeed&&!S.training){S.bcSeed=1;for(const R of mkStations()){const st=mkStock(R);if(!st)continue;for(const f of stdBcAt(R)){const n=STD.bc-(st['bc_'+f]||0);if(n>0)inv.add(st,'bc_'+f,n)}}const l=ledger();S.ledger0={tot:l.tot,credits:l.credits}}}catch(e){console.error(e)}return r}}
{const o=partsSeed;partsSeed=function(){const r=o.apply(this,arguments);try{if(S)S.bcSeed=1}catch(e){}return r}}
