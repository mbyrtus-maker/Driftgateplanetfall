//@src persist/1553_pbshelf.js
// ============================================================ makers' parts on your own base's shelf (Matt, 14 Dec 2026; persistent galaxy only)
// Matt: "makers aren't shipping and selling parts on my stations, or at least I don't have access to them if they are, I'd like
// to be able to purchase the makers parts that show up on my station". Makers never shipped to a pilot's base (346_sysfreight.js
// `syfOk` takes only the powers' and freeports' stations), and the dock at your own base has no market of makers' parts.
//  - Shelves: every maker also keeps its lines on the shelf of each pilot's base it can reach (one of each, two where one sold
//    there in the last hour, as at the powers' stations): a Station gets every line, a Depot its systems (as a power's core
//    station and its other stations). A power's makers skip a base whose owner that power counts Hostile (below -50).
//  - The shelf is the makers' stock on consignment (`R.mkc`), not your Depot store: it comes by the makers' freight jobs and
//    freighters like any shipment (pilots may fly them), and a line unsold there for 2 hours moves on as elsewhere.
//  - Trade → Makers' shelf at your own base lists it. Buy puts the part in your Depot store (the Loadout fits from there). The
//    price is the part's price at its maker's home market for your hull, less your Lab world's discount (1544_colroles.js), less
//    the station's 15% dues, which at your own base are yours, so you pay only the maker's share; it goes to the maker as a sale
//    at your base. A failed maker's share goes to its home.
//  - A base captured or destroyed takes its shelf with it (the goods join its store first); a shelf at a base no longer a
//    pilot's joins that station's store. The ledger counts the shelves (Stations).
// Guests press Buy like any dock action ('pbsbuy'); the server runs it as the pilot.
const PBS={on:true};
let PBS_F=0;
function pbsIs(R){return!!R&&R.owner==='player'&&R.kind==='depot'}
function pbsShelf(R){return R.mkc=R.mkc||{}}
function pbsMine(R,P){return pbsIs(R)&&String(R.pid||'me')===String(pkeyOf(P))}
// does maker m keep line id on pilot base R
function pbsServes(m,R,id){if(!PBS.on||!pbsIs(R)||!ITEMS[id])return false;const R0=mkAtHome(m);if(!R0||!HOP[R0.sid]||HOP[R0.sid][R.sid]==null)return false;
  const h=MAKERS[m].home;if(FAC_IDS.includes(h)){let P=null;try{P=baseOwnerP(R)}catch(e){}if(P&&standOf(h,P)<STAND.hostile)return false}
  return R.pst?true:!!ITEMS[id].sys}
// while the makers plan, lift or land a shipment, a pilot base's market is its makers' shelf
function pbsF(fn){return function(){PBS_F++;try{return fn.apply(this,arguments)}finally{PBS_F--}}}
{const o=mkStock;mkStock=function(R){if(PBS_F&&pbsIs(R))return pbsShelf(R);return o.apply(this,arguments)}}
{const o=syfOk;syfOk=function(R){if(PBS_F&&PBS.on&&pbsIs(R))return true;return o.apply(this,arguments)}}
{const o=syfServes;syfServes=function(m,R,id){if(pbsIs(R))return pbsServes(m,R,id);return o.apply(this,arguments)}}
{const o=syfDests;syfDests=function(m){const L=o.apply(this,arguments);try{const R0=mkAtHome(m);if(PBS.on&&R0&&HOP[R0.sid])for(const R of Object.values(S.stations||{}))if(pbsIs(R)&&HOP[R0.sid][R.sid]!=null&&!L.includes(R))L.push(R)}catch(e){console.error(e)}return L}}
syfPlanOut=pbsF(syfPlanOut);syfWant=pbsF(syfWant);mfjReady=pbsF(mfjReady);mfjLift=pbsF(mfjLift);mfjNpc=pbsF(mfjNpc);mfjLand=pbsF(mfjLand);
// ---- the ledger counts the shelves
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L.Stations;for(const id in S.stations||{}){const R=S.stations[id];if(!R||!R.mkc)continue;const v=invVec(R.mkc);for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}}catch(e){}return r},'1553_pbshelf');}
// ---- a base that falls takes its shelf with it
function pbsFold(R){if(!R||!R.mkc)return;const sh=R.mkc;delete R.mkc;if(!Object.keys(sh).length)return;const into=R.owner==='player'?(R.stock=R.stock||{}):(storeOf(R)||(R.stock=R.stock||{}));inv.addAll(into,sh)}
// (the shelf joins the store first, so the base's own fall spills or hands it over; a base that holds out, new-depot cover or
// a raid that leaves it standing, takes the shelf back)
{const o=razeStation;razeStation=function(sid){const R=S.stations[sid],sh=R&&R.mkc;if(!sh)return o.apply(this,arguments);delete R.mkc;R.stock=R.stock||{};inv.addAll(R.stock,sh);
  try{return o.apply(this,arguments)}finally{try{if(S.stations[sid]===R&&pbsIs(R)){const back={};for(const k in sh){const q=inv.take(R.stock,k,sh[k]);if(q>0)back[k]=q}if(Object.keys(back).length)R.mkc=back}}catch(e){console.error(e)}}}}
{const o=captureDepot;captureDepot=function(sid){const R=S.stations[sid],sh=R&&R.mkc;if(!sh)return o.apply(this,arguments);delete R.mkc;R.stock=R.stock||{};inv.addAll(R.stock,sh);
  try{return o.apply(this,arguments)}finally{try{if(S.stations[sid]===R&&pbsIs(R)){const back={};for(const k in sh){const q=inv.take(R.stock,k,sh[k]);if(q>0)back[k]=q}if(Object.keys(back).length)R.mkc=back}}catch(e){console.error(e)}}}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.stations)for(const id in S.stations){const R=S.stations[id];if(R&&R.mkc&&!pbsIs(R))pbsFold(R)}}catch(e){console.error(e)}return r},'1553_pbshelf');
// ---- price and the sale
function pbsList(R,id,P){const m=ITEMS[id].maker,H=m&&mkAtHome(m);let v=H?mkPartPrice(H,id,P.cls):Math.ceil(baseValue(id)*1.5);
  let k=0;try{k=lbHere(P)}catch(e){}if(k>0)v=Math.max(1,Math.ceil(v*(1-k)));return v}
function pbsPay(R,id,P){return Math.max(1,Math.ceil(pbsList(R,id,P)*(1-CE.dues)))}
function pbsBuy(P,id){const R=S.stations&&S.stations[P.sector];if(P.docked!=='station'||!pbsMine(R,P))return'Dock at your own base to buy from its makers\' shelf.';
  const I=ITEMS[id],sh=R.mkc||{};if(!I||!(sh[id]>0))return'That part is gone from the shelf.';const m=I.maker,pay=pbsPay(R,id,P);
  if((P.credits||0)<pay)return`It costs ${fmt(pay)} cr; you have ${fmt(P.credits||0)} cr.`;
  const c=m&&ceOf(m),live=c&&!c.dead,w=live?ceW(m):m?ceHomeWallet(m):'neutral',got=transfer('player',w,pay);
  if(got<pay){if(got>0)transfer(w,'player',got);return'Not enough credits.'}
  inv.take(sh,id,1);inv.add(storeOf(R),id,1);
  if(live){const mar=got-ceComp(mkHomeSid(m),id);c.sales.push([S.T,I.base||id,1,mar,R.sid]);c.inc+=got;c.mar=(c.mar||0)+mar}
  try{stEv(P,'pbsbuy',1)}catch(e){}
  return`✓ Bought ${I.name} for ${fmt(pay)} cr${m&&MAKERS[m]?` (paid to ${MAKERS[m].short})`:''}. It is in your Depot store; fit it on the Loadout.`}
DOCK_ACT.on(['pbsbuy'],o=>function(act,arg){if(act!=='pbsbuy')return o.apply(this,arguments);dockErr=pbsBuy(S.player,String(arg||''))},'1553_pbshelf');
// ---- the screen: Trade → Makers' shelf at your own base
function pbsOnWay(R){const L=[];try{for(const j of mfjAll())if(j.k==='out'&&j.to===R.sid)L.push({m:j.m,n:Object.values(j.load).reduce((a,b)=>a+b,0),how:j.st==='taken'?`a pilot is flying it (${esc(j.who||'a pilot')})`:'freight job posted'});
  for(const t of S.traders||[])if(t.syf&&t.syf.k==='out'&&t.to===R.sid&&Object.keys(t.load||{}).length)L.push({m:t.syf.m,n:Object.values(t.load||{}).reduce((a,b)=>a+b,0),how:`freighter now in ${esc(DEF[t.sector]?DEF[t.sector].name:'transit')}`})}catch(e){}return L}
function pbsHtml(P){const R=S.stations&&S.stations[P.sector];if(!pbsMine(R,P))return`<p class="note">The makers' shelf is at your own Depots and Stations.</p>`;
  const sh=R.mkc||{},ks=Object.keys(sh).filter(k=>sh[k]>0&&ITEMS[k]).sort((a,b)=>String(ITEMS[a].maker||'').localeCompare(String(ITEMS[b].maker||''))||ITEMS[a].name.localeCompare(ITEMS[b].name));
  let lab=0;try{lab=lbHere(P)}catch(e){}
  let h=`<p class="note" style="margin:0 0 10px">The galaxy's makers ship their parts to your ${R.pst?'Station (every line)':'Depot (their systems; a Station gets every line)'} by freight job or their own freighters, as they stock the powers' stations. You pay the part's price at its maker's home, less your station's 15% dues, which are yours here${lab?`, less your Lab world's ${Math.round(lab*100)}%`:''}. What you buy goes into your Depot store, ready for the Loadout.</p>`;
  if(!ks.length)h+=`<p class="note">Nothing on the shelf right now.</p>`;
  else{h+=`<div class="tblw"><table class="t" id="pbsTbl"><thead><tr><th>Part</th><th>Maker</th><th class="r">On shelf</th><th class="r">Price</th><th></th></tr></thead><tbody>`;
    for(const k of ks){const I=ITEMS[k],m=I.maker,pay=pbsPay(R,k,P),list=pbsList(R,k,P);
      h+=`<tr><td class="iname">${gIcon(k,16)} ${esc(I.name)}</td><td>${m&&MAKERS[m]?esc(MAKERS[m].short):'—'}</td><td class="r num">${fmt(sh[k])}</td><td class="r num">${fmt(pay)} cr${list!==pay?` <span class="mass">(list ${fmt(list)})</span>`:''}</td>`+
        `<td class="r"><button class="btn sm pri" type="button" data-act="pbsbuy" data-arg="${k}" ${(P.credits||0)>=pay?'':'disabled'}>Buy</button></td></tr>`}
    h+=`</tbody></table></div>`}
  const W2=pbsOnWay(R);if(W2.length)h+=`<div class="h3" style="margin-top:14px">On the way here</div>`+W2.map(x=>`<div class="note" style="margin:0 0 4px">📦 ${fmt(x.n)} part${x.n===1?'':'s'} from ${MAKERS[x.m]?esc(MAKERS[x.m].short):'a maker'} · ${x.how}</div>`).join('');
  return h}
{const g=DOCK_TOP.find(x=>x[0]==='trade');if(g&&!g[2].includes('pbshelf'))g[2].push('pbshelf')}
{const o=dockTabsX;dockTabsX=function(tabs,c,P){const r=o.apply(this,arguments);try{const R=S.stations&&S.stations[P.sector];if(PBS.on&&P.docked==='station'&&pbsMine(R,P)&&!tabs.some(t=>t[0]==='pbshelf'))tabs.push(['pbshelf','Makers\' shelf'])}catch(e){console.error(e)}return r}}
RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(dockTab==='pbshelf'&&S&&S.player){const B=$('dBody');if(B)B.innerHTML=pbsHtml(S.player)}}catch(e){console.error(e)}return r},'1553_pbshelf');
// ---- the storyline: Act IV gains a step
try{const A4=ACTS.find(a=>a.n===4);if(A4&&!A4.steps.some(x=>x[0]==='iv_pbshelf'))A4.steps.push(['iv_pbshelf','Buy a maker\'s part off your own base\'s shelf (Trade → Makers\' shelf)',300,P=>stCt(P,'pbsbuy')>=1]);
  A2_HOW.iv_pbshelf=P=>[`Dock at your own Depot or Station: Trade → Makers' shelf lists the parts the galaxy's makers have shipped there. Buy one; it goes into your Depot store for the Loadout. A Station gets every line, a Depot the makers' systems.`,''];}catch(e){console.error(e)}
