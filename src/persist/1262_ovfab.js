//@src persist/1262_ovfab.js
// ==== The overseer and stand-in fabricate from the base's store before posting jobs (Matt, 12 Dec 2026; persistent test copy only)
// Matt: "Also the AI of the company / faction are not fabricating things from stores to meet queues. They are just posting jobs."
// His Depot's Life support upgrade waited a long time for 7 Flux Coil and 1 Crystal Lattice while posting supply orders for them.
// Why: a queued project (628_reserve.js, 1052_pqueue.js) is funded each minute only with the finished parts already in its base's
// store; for every part it still lacks it posts a supply order ("your station doesn't turn ore into parts as a power's workshop
// does"). But since 11 Dec every Depot and Station of yours is a workshop and forge with no fee (1061_noforges.js), so the ore and
// lesser parts in that store could have made them, as a pilot does at the Fabricator.
// Now, each minute, after a project has taken what its store holds, your overseer (or your stand-in) fabricates what it still
// lacks from what is left in that store, by the Fabricator's own recipes (a Flux Coil from Conduit and Iridium, the Conduit from
// Cuprite if need be; a Crystal Lattice from Alloy Plate and Crystal), then funds the project with it. Supply orders go up only
// for what can't be made. It never touches a part the project needs as it is, and makes a unit only when every step of it can
// be made (no half-made chains). Seals (Freeport-only) are still ordered. (Torpedoes are made too since 23 Dec 2026: 2048_torpmake.js.)
// The same for laid-up crews: before ordering Alloy Plate, the overseer or stand-in makes it from Ferrite in the store.
// It works for every queue, whether you are online or not: a queued project is your order to build it. Goods only change form
// by their recipes (mass and raw content are kept), so the ledger stays exact.
const OVF={parts:['plate','wire','missile','coil','lattice','frame','core','keel'],depth:4,max:400};
function ovfOk(k){return OVF.parts.includes(k)&&!!(ITEMS[k]&&ITEMS[k].recipe)}
// one unit of k in the store map st (a copy): its missing ingredients made first, if they can be
function ovfTry(st,k,d){if(!ovfOk(k)||d>OVF.depth)return false;const r=ITEMS[k].recipe;
  // (30 Dec 2026) making one ingredient can use up another already made (a Depot Frame's Flux Coils took its 6 Conduit, which then
  // came from nothing), so go round until every ingredient is there at once
  for(let pass=0,all=false;!all;pass++){if(pass>8)return false;all=true;
    for(const i in r){let guard=0;while((st[i]||0)<r[i]){all=false;if(!ovfOk(i)||guard++>r[i]||!ovfTry(st,i,d+1))return false}}}
  for(const i in r){st[i]=(st[i]||0)-r[i];if(st[i]<=1e-9)delete st[i]}st[k]=(st[k]||0)+1;return true}
// make up to n of k in the real store; returns how many, and adds every part made (sub-parts too) to tally
function ovfMake(st,k,n,tally){let made=0;
  while(made<n&&made<OVF.max){const c=Object.assign({},st);if(!ovfTry(c,k,0))break;
    // apply the copy's change to the store: only recipes moved goods, so raw content is unchanged
    const keys=new Set([...Object.keys(c),...Object.keys(st)]);
    for(const i of keys){const dv=(c[i]||0)-(st[i]||0);if(dv<-1e-9)inv.take(st,i,-dv);else if(dv>1e-9)inv.add(st,i,dv)}
    made++}
  if(made&&tally)tally[k]=(tally[k]||0)+made;return made}
function ovfTxt(t){return Object.keys(t).map(k=>`${t[k]} ${ITEMS[k].name}`).join(', ')}
// who is doing the work, for the log line
function ovfWho(P){return P&&P.ov?ovName(P):P&&P.asleep&&P.regent?rgName(P):ovName(P)}
function ovfLog(P,msg){try{if(P.ov)ovLog(P,msg,'info');else if(P.asleep&&typeof rgLog==='function')rgLog(P,msg,'info');else feed(msg,'info')}catch(e){console.error(e)}}
function ovfAi(P){return!!P&&((typeof ovCan==='function'&&ovCan(P))||!!P.regent)}
// a player's queued project: fund it, fabricate what it still lacks from what the store has left, fund again
{const o=resFund;resFund=function(x,src,keep,share){const r=o.apply(this,arguments);
  try{if(keep||share||!x||!x.kind||!x.sid||NET.cl)return r;const R=S.stations[x.sid];if(!R||R.owner!=='player'||src!==R.stock)return r;
    const P=pqOwner(x.by||R.pid||'me');if(!ovfAi(P))return r;
    const left=resLeft(x),tally={};
    for(const k of OVF.parts){const n=Math.ceil(left[k]||0);if(n>0)ovfMake(R.stock,k,n,tally)}
    if(Object.keys(tally).length){o.apply(this,arguments);
      const fin={};for(const k in left)if(tally[k])fin[k]=tally[k];
      ovfLog(P,`${R.name}: ${ovfWho(P)} fabricated ${ovfTxt(fin)} from the store for ${pqName(x)}${Object.keys(tally).some(k=>!fin[k])?` (and the parts for them: ${ovfTxt(Object.fromEntries(Object.entries(tally).filter(([k])=>!fin[k])))})`:''}.`)}}
  catch(e){console.error(e)}return r}}
// laid-up crews: Alloy Plate made from Ferrite in the store before any order goes up
// (the crews stay laid up until their next running cost is paid, so the plate order the overseer would then post is dropped)
function ovfPlate(P){const made=[];for(const R of myDepots(P)){if(!R.stock||!(R.crew||[]).some(c=>c.laid))continue;const want=(typeof OV==='object'?OV.plate:20)-(R.stock.plate||0);
  if(want<1){if(!(R.buy&&R.buy.plate>0))made.push(R);continue}
  const t={},n=ovfMake(R.stock,'plate',want,t);if(n){made.push(R);ovfLog(P,`${R.name}: ${ovfWho(P)} fabricated ${n} Alloy Plate from Ferrite in the store for the laid-up crews.`)}}return made}
function ovfNoOrder(P,made,log){for(const R of made){if(!R.buy||!(R.buy.plate>0)||(R.stock.plate||0)<1)continue;delete R.buy.plate;
  if(log){const i=log.findIndex(x=>x.msg.startsWith(`${R.name}: crews laid up for want of Alloy Plate`));if(i>=0)log.splice(i,1)}}}
{const o=ovEcon;ovEcon=function(P){let m=[];try{m=ovfPlate(P)}catch(e){console.error(e)}const r=o.apply(this,arguments);try{ovfNoOrder(P,m,P.ov&&P.ov.log)}catch(e){console.error(e)}return r}}
{const o=rgEcon;rgEcon=function(P){let m=[];try{if(P&&!P.ov)m=ovfPlate(P)}catch(e){console.error(e)}const r=o.apply(this,arguments);try{ovfNoOrder(P,m,P.asleep&&P.asleep.log)}catch(e){console.error(e)}return r}}
