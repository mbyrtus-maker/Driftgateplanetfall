//@src persist/2150_takers.js
// ==== a posted job finds its taker when the freeports have run out of ship parts (Matt, 30 Dec 2026: "now its having trouble getting a
// taker"; persistent test copy only). PLANETFALL_DESIGN.md, "A posted job finds a taker when the freeports are bare".
// A job no free independent can take brings a new one out of a freeport's yard (604_shipsparts.js), which builds the hull from its own
// stock. In an old galaxy the freeports hold no Conduit or Coils, so no yard could build a Scout (or a Courier): the wait started again
// at 2:00 for ever.
//  - When no freeport near enough can build the ship, the newcomer buys it at the nearest power's capital that sells to independents
//    (indYardOK, as an independent's upgrade does): the hull comes out of that power's stores and it is paid the price. It signs on
//    there, and its home port is the nearest freeport.
//  - A job that is still waiting takes the first pilot of its trade to dock, not only one docked at the 2-minute look.
//  - (30 Dec 2026, "seems we're having troubel finding pilots who will build rigs") A Heavy Hauler job also takes a hauling independent who
//    flies a Heavy Hauler. A waiting job looks again every tick, so it gets a yard's parts the moment they come in. And with the galaxy
//    at its 18 independents, 12 of them fighters with nothing to do, no miner or hauler could join: a fighter idle for an hour now
//    changes trade for the job, handing its ship back to the yard for the new one (the last 4 of a trade stay).
//  - Its line reads "looking for a free pilot", not a countdown that starts again.
const TKR={reach:8,idle:3600,keep:4};
{const o=indTake;indTake=function(j){const I=o.apply(this,arguments);if(I||!j||indRoleOfJob(j.kind)!=='heavy')return I;const R=S.stations[j.sid],need=IND.line.heavy[0];let best=null,bh=TKR.reach+1;if(!R)return null;
  for(const X of indAll()){if(X.st!=='dock'||X.role!=='hauler'||X.cls!==need)continue;const h=indHops(X.sector,R.sid);if(h<bh){bh=h;best=X}}return best}}
// an idle pilot of another trade takes up this one: its parts are sold and its ship broken up at the yard that builds the new one
function tkrSwap(sid,role){const cls=(IND.line[role]||[])[0];if(!START_HULLS.includes(cls)||indAll().filter(indAlive).length<IND.max)return null;const n={};for(const I of indAll())if(indAlive(I))n[I.role]=(n[I.role]||0)+1;
  const L=indAll().filter(I=>I.st==='dock'&&!I.hire&&I.role!==role&&n[I.role]>TKR.keep&&START_HULLS.includes(I.cls)&&S.T-(I.idleT||0)>TKR.idle&&indFree(S.stations[I.sector])&&indHops(I.sector,sid)<=TKR.reach).sort((a,b)=>indHops(a.sector,sid)-indHops(b.sector,sid));
  for(const I of L){const R=S.stations[I.sector],st=spYard(R),m=spMat(cls),h=I.hullMat||{};if(!Object.keys(m).every(k=>(st[k]||0)+(h[k]||0)>=m[k]))continue;
    for(const id of Object.keys(I.kit||{}))while(I.kit[id]>0&&mkSellOne(R,id,indW(I),I.cls,I.kit));inv.addAll(st,I.kit||{});inv.addAll(st,indSysInv(I));I.kit={};I.tiers=null;
    spScrap(I,R);spBuild(I,R,cls);I.role=role;I.cls=cls;I.paid=null;I.lost=null;I.pt=ptRoll(role);I.idleT=S.T;try{indShop(I,R)}catch(e){console.error(e)}return I}
  return null}
function tkrYards(sid){return Object.values(S.stations).filter(R=>R&&R.kind==='core'&&FAC_IDS.includes(R.owner)&&indYardOK(R)&&indHops(sid,R.sid)<=TKR.reach).sort((a,b)=>indHops(sid,a.sid)-indHops(sid,b.sid))}
function tkrNew(sid,role){for(const p of spPortsNear(sid)){if(indHops(p,sid)>TKR.reach)break;const I=indNew(p,role);if(I)return I}
  const port=spPortsNear(sid)[0];if(!port)return null;
  for(const R of tkrYards(sid)){const I=indNew(R.sid,role);if(!I)continue;
    transfer('neutral',R.owner,spAiPrice(I.cls));const free=indFree;indFree=x=>x===R||free(x);try{indShop(I,R)}catch(e){console.error(e)}finally{indFree=free}
    I.port=port;return I}
  return null}
// one pilot answers one job: two jobs due together each counted the same free pilot, and the second went to a pilot with no ship behind it
function tkrTick(){if(!indOn())return;const held=[],hold=I=>{if(I){held.push(I);I.st='held'}return!!I};
  try{for(const j of pjList()){if(j.state!=='open'||(paIs(j.kind)&&PAK[j.kind].crew))continue;const R=S.stations[j.sid];if(!R||R.owner!=='player')continue;
    if(S.T<j.claimAt&&!j.late)continue;const role=indRoleOfJob(j.kind);
    if(hold(indTake(j)||tkrSwap(R.sid,role)||tkrNew(R.sid,role))){j.claimAt=Math.min(j.claimAt,S.T);continue}j.late=1;j.claimAt=S.T+120;paNone(j)}}finally{for(const I of held)I.st='dock'}}
{const o=pjTick;pjTick=function(){try{if(!NET.cl&&S&&!S.unb)ccWith(()=>coRun(tkrTick))}catch(e){console.error(e)}return o.apply(this,arguments)}}
// ---- the screens
function tkrSay(draw){const L=S&&!S.unb?pjList().filter(j=>j.late&&j.state==='open'):[],at=L.map(j=>j.claimAt);for(const j of L)j.claimAt=NaN;
  let h;try{h=draw()}finally{L.forEach((j,i)=>j.claimAt=at[i])}
  if(!L.length||typeof h!=='string')return h;const t=fmtT(NaN);return h.split(`a taker in about ${t}`).join('looking for a free pilot').split(`waiting for a taker (${t})`).join('looking for a free pilot')}
{const o=jbHtml;jbHtml=function(){const a=arguments,t=this;return tkrSay(()=>o.apply(t,a))}}
{const o=djHtml;djHtml=function(){const a=arguments,t=this;return tkrSay(()=>o.apply(t,a))}}
