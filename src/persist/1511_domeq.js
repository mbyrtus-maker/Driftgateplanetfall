// ==== Queueing biodomes at your colonies (Matt, 13 Dec 2026: "Need to be able to queue biodomes for colonies as well so the AI
// knows to build them."; persistent test copy only)
// Before: a colony started a biodome by itself (667_domes.js) only once it had been stocked 10 minutes and was crowded or had no
// Biomass, and your own colony then took the materials from its store, which nothing ever filled with them (the supply route
// carries only the colony's needs), so a dome of yours waited until you hauled the gas and parts in by hand.
// Now:
//   - The colony's Biodomes card (dock Overview, and Company → Holdings) has Queue a biodome and Cancel, for the owner. You may
//     queue up to the colony's stage limit (domes built + the one under way + queued <= 1/2/3/4 by stage). A queued dome starts
//     at once when none is under way, else when the one under way opens. The colony still starts one by itself as before.
//   - While a dome of yours is under way, every minute its missing materials are shipped from your base (the supply route's base,
//     else your nearest Depot or Station) by hauler into the colony store, where the dome takes them (keeping 20 Alloy Plate in
//     the base). With your overseer or stand-in on duty, Alloy Plate and Power Coils the base lacks are first fabricated from its
//     store (1262_ovfab.js's recipes), and every 10 minutes the overseer posts a supply job at the colony for what neither the
//     colony nor the base holds (Nitrogen and Hydrogen, mostly), paid as its other colony supply jobs are.
//   - Cancel drops a queued dome first; with none queued it stops the dome under way and puts its gathered materials in the
//     colony store.
// Goods only move (haulers, supply jobs, the store) or change form by their recipes, so the ledger stays exact.
const DQ={every:60,keepPlate:20,minJob:5};
function dqMine(c,P){return!!c&&c.owner==='player'&&typeof ccMineOf==='function'&&ccMineOf(c,P)}
function dqRoom(c){return coDomeMax(c)-(c.domes||0)-(c.dome?1:0)-(c.domeQ||0)}
function dqOwner(c){try{return typeof ctOwnerOf==='function'?ctOwnerOf(c):S.player}catch(e){return null}}
// the base that supplies the dome: the supply route's base, else the owner's nearest Depot or Station
function dqBase(c,P){const k=pkeyOf(P),own=R=>R&&R.owner==='player'&&R.kind==='depot'&&(R.pid||'me')===k;
  if(c.route&&String(c.route.src||'').startsWith('s:')){const R=S.stations[c.route.src.slice(2)];if(own(R)&&R.stock)return R}
  let best=null,bh=99;for(const R of myDepots(P)){if(!R.stock)continue;const h=R.sid===c.sid?0:HOP[R.sid]&&HOP[R.sid][c.sid];if(h!=null&&h<bh){bh=h;best=R}}return best}
// what the dome still lacks beyond what the colony store and the hauler on its way hold
function dqShort(c){const left=coDomeLeft(c),o={};for(const k in left){const n=left[k]-(c.store[k]||0)-((c.dqIn||{})[k]||0);if(n>0)o[k]=n}return o}
function dqStart(c,why){c.dome={T0:S.T,got:{},q:1};coNews(c,`${c.name} on ${PLANETS[c.sid].name} is building a biodome${why}: it needs Nitrogen, Hydrogen, Alloy Plate and Power Coils.`,'info')}
// a minute's logistics for a dome of yours under way
function dqLogi(c){const P=dqOwner(c);if(!P||!c.dome)return;if(!haulBusy('cdome:'+c.id))c.dqIn=null;else return;
  const R=dqBase(c,P);if(!R){c.dqSt='no base of yours to ship from';return}if(coBlocked(c)){c.dqSt='blockaded';return}
  if(R.sid!==c.sid&&!trPath(R.sid,c.sid)){c.dqSt=`no route from ${R.name}`;return}
  let short=dqShort(c);if(!Object.keys(short).length){c.dqSt='materials in the colony store';return}
  // the overseer or stand-in fabricates the plate and coils the base lacks
  try{if(typeof ovfAi==='function'&&ovfAi(P)){const tally={};for(const k of['coil','plate']){const want=(short[k]||0)+(k==='plate'?DQ.keepPlate:0)-(R.stock[k]||0);if(want>0)ovfMake(R.stock,k,Math.ceil(want),tally)}
    if(Object.keys(tally).length)ovfLog(P,`${R.name}: ${ovfWho(P)} fabricated ${ovfTxt(tally)} from the store for ${c.name}'s biodome.`)}}catch(e){console.error(e)}
  const load={};for(const k in short){const keep=k==='plate'?DQ.keepPlate:0,n=Math.min(Math.ceil(short[k]),Math.floor(Math.max(0,(R.stock[k]||0)-keep)));if(n>0)load[k]=n}
  if(!Object.keys(load).length){c.dqSt=`${R.name} has none of what's missing`;return}
  for(const k in load)inv.take(R.stock,k,load[k]);
  if(R.sid===c.sid){inv.addAll(c.store,load);c.dqSt=`materials from ${R.name}`;return}
  const t=haulSend('neutral',R.sid,c.sid,load,'cdome:'+c.id,'biodome materials');
  if(t){t.colId=c.id;t.cdq=1;c.dqIn=Object.assign({},load);c.dqSt=`a hauler on the way from ${R.name}`}else{inv.addAll(R.stock,load);c.dqSt=`no hauler from ${R.name}`}}
// queued domes start, and the materials move
{const o=coDomeTick;coDomeTick=function(c){try{if(c&&c.owner==='player'){if(c.domeQ>0)c.domeQ=Math.min(c.domeQ,Math.max(0,coDomeMax(c)-(c.domes||0)-(c.dome?1:0)))
      if(!c.dome&&c.domeQ>0&&(c.domes||0)<coDomeMax(c)){c.domeQ--;dqStart(c,' (queued)')}}}catch(e){console.error(e)}
  const r=o.apply(this,arguments);
  try{if(c&&c.owner==='player'&&c.dome&&!NET.cl&&(c.dqT==null||S.T-c.dqT>=DQ.every)){c.dqT=S.T;dqLogi(c)}if(c&&!c.dome){c.dqSt=null}}catch(e){console.error(e)}return r}}
// the hauler docks: its load goes into the colony store (448's haulArrive), and nothing is on its way any more
{const o=haulArrive;haulArrive=function(t){try{if(t&&t.cdq){const c=coById(t.colId);if(c)c.dqIn=null}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the overseer posts supply jobs at the colony for what neither the colony nor the base holds
{const o=ovColTick;ovColTick=function(P){const r=o.apply(this,arguments);try{const k=pkeyOf(P);
  for(const c of ovCols(P)){if(!c.dome)continue;const R=dqBase(c,P),short=dqShort(c),key=ccKey(c);
    for(const it in short){const n=Math.ceil(short[it]-(R?Math.max(0,(R.stock[it]||0)-(it==='plate'?DQ.keepPlate:0)):0));if(n<=0||!ITEMS[it])continue;
      if(pjList().some(j=>j.pid===k&&j.sid===key&&j.kind==='supply'&&j.item===it&&j.state!=='done'))continue;
      const bid=ovBid(P,false);let m='';
      try{m=ccWith(()=>{const Rc=S.stations[key];if(!Rc)return'';const nn=Math.max(DQ.minJob,n),cost=Math.round(pjMean('supply',Rc,it,nn)*PJB.bids[bid]);if(!ovSpend(P,cost))return'';return pjPost(P,`${key}:supply:${it}:${nn}:${bid}`)})}catch(e){console.error(e)}
      if(String(m).startsWith('✓'))ovLog(P,`${c.name}: its biodome needs ${ITEMS[it].name}. ${m.replace(/^✓\s*/,'')}`,'info')}}}catch(e){console.error(e)}return r}}
// the queue buttons: dock actions (on the server they run for the guest who pressed them)
function dqAct(P,arg){const[id,what]=String(arg).split(':'),c=coById(+id);if(!c)return'No such colony.';if(!dqMine(c,P))return'Not your colony.';
  if(what==='add'){if(dqRoom(c)<=0)return(c.domes||0)>=coDomeMax(c)?`${c.name} has all the biodomes a ${coStage(c)} has room for.`:`${c.name} has as many biodomes under way and queued as a ${coStage(c)} has room for.`;
    if(!c.dome){dqStart(c,' (queued)');c.dqT=null;return`✓ ${c.name} starts a biodome now. Its materials come from your base by hauler${typeof ovfAi==='function'&&ovfAi(P)?', and your overseer posts supply jobs for what the base lacks':''}.`}
    c.domeQ=(c.domeQ||0)+1;return`✓ Biodome queued at ${c.name} (${c.domeQ} waiting): it starts when the one under way opens.`}
  if(what==='cancel'){if(c.domeQ>0){c.domeQ--;return`✓ One queued biodome at ${c.name} cancelled.`}
    if(c.dome){inv.addAll(c.store,c.dome.got);c.dome=null;c.dqSt=null;return`✓ ${c.name}'s biodome stopped: its gathered materials are in the colony store.`}return'Nothing queued.'}
  return'?'}
{DOCK_ACT.on(['domeq'],o=>function(act,arg){if(act!=='domeq')return o.apply(this,arguments);dockErr=dqAct(S.player,arg);return},'1511_domeq');}
try{CO_REMOTE.add('domeq')}catch(e){}
{const o=coClick;coClick=function(act,arg){if(act==='domeq'){if(NET.cl){netSend({t:'act',act,arg});coErr='Working…';renderCompany();return}
    dockErr='';dockAction(act,arg);coErr=dockErr;renderCompany();return}return o.apply(this,arguments)}}
// the Biodomes card: the queue and its buttons, for the owner
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{if(typeof h!=='string'||!dqMine(c,P||S.player))return h;
  const q=c.domeQ||0,room=dqRoom(c),full=(c.domes||0)>=coDomeMax(c);
  let s=`<div class="note" style="margin:6px 0">${q?`<b>${q} queued</b>: each starts when the one before it opens. `:''}${c.dome&&c.dqSt?`Materials: ${esc(c.dqSt)}. `:''}${full?'':'Queue one and it starts at once if none is under way; its materials are shipped from your base by hauler, and your overseer fabricates the plate and coils and posts supply jobs for the gas.'}</div>`;
  s+=`<div class="act" style="margin:6px 0">${full?'':`<button class="btn sm" type="button" data-co="domeq" data-act="domeq" data-arg="${c.id}:add" ${room>0?'':'disabled'}>Queue a biodome</button> `}${q||c.dome?`<button class="btn sm" type="button" data-co="domeq" data-act="domeq" data-arg="${c.id}:cancel">${q?'Cancel a queued one':'Stop the one under way'}</button>`:''}</div>`;
  h=h.replace(/(<span>Biodomes<\/span><span class="rv">[^<]*<\/span><\/div>)/,'$1'+s)}catch(e){console.error(e)}return h}}
