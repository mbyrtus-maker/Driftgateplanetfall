//@src persist/2144_sealorders.js
// ==== Freeports fill a queued project's order for Compact Seals (Matt, 30 Dec 2026; persistent test copy only)
// Matt: "In the persistent galaxy there are no compact seals". In his save nine queued projects had each had an order up for one
// Compact Seal for up to eight hours, some while the freeports had three or four on the shelf.
// Why: a freeport sells into a supply order only what its shelf holds above RES.fpKeep, 27 units (628_reserve.js resFreeports),
// but its works stop at 4 Seals and 6 Calibration Matrices (FP_MAKE), so it could never sell one. Nobody else makes them.
// Now, each minute, for the parts only the Compact makes (FP_ONLY):
//  1. The nearest freeport that has one sells it into the order, at the order's price, from the credits of the pilot who queued it,
//     or their company treasury when those run short (31 Dec 2026: Matt had 4,485 cr of his own and 85 million in the treasury).
//     The order offers at least what that freeport asks, since there is no other seller, up to the most any order pays (RES.pMax).
//  2. A Compact freighter carries it to the base, in view and out of view, and can be raided on the way. The order comes off the
//     board while the goods fly and goes back up if they are lost. The queue says what is on its way.
//  3. A capital waiting for room under the faction's limit (3 Escorts, 2 Destroyers, 1 Carrier) buys no Seals until there is room:
//     the overseer queues an Escort at every base, and they would take every Seal and sit on it. The queue says so.
//  4. Each freeport keeps its last 3 Seals for pilots (SLO.keep; enough for any one capital): the powers' merchants, who bought nearly
//     every Seal as it was made, buy only what is above that. Pilots and their queued projects can take them all.
// Goods and credits only move, so the ledger stays exact.
const SLO={key:'pqs:',keep:3};
function sloWay(x,k){let n=0;for(const t of S.traders||[])if(t.kind==='haul'&&t.pqs===x.id&&t.item===k)n+=t.n||0;return n}
function sloFrom(k,to){let B=null,bh=1e9;for(const F of FREEPORTS){const R=S.stations[F.sid];if(!isFreeF(R)||Math.floor(dStore(R)[k]||0)<1||(F.sid!==to&&!phPath(F.sid,to)))continue;
  const h=(HOP[F.sid]||{})[to]||0;if(h<bh){bh=h;B=R}}return B}
// one order: buys what the nearest freeport has, up to what is still wanted, and ships it
function sloFill(c){const D=S.stations[c.dest];if(!D||D.owner!=='player')return;const k=c.item;
  for(let g=0;g<FREEPORTS.length&&c.n>0;g++){const R=sloFrom(k,c.dest);if(!R)return;const fs=dStore(R);mkOf(R);
    const ask=Math.ceil(stPrice(R,k));if(c.unit<ask){c.unit=Math.min(ask,Math.ceil(baseValue(k)*RES.pMax));resPrice(c)}if(c.unit<ask)return;
    const payer=(S.player.credits||0)>=c.unit?'player':dlPayer(S.player);
    const m=Math.min(Math.floor(fs[k]),c.n,Math.floor((payer==='player'?S.player.credits||0:S.econ.treasury[payer]||0)/c.unit));if(m<1)return;
    const got=inv.take(fs,k,m);if(!got)return;
    if(R.sid===c.dest)inv.add(D.stock,k,got);
    else{const t=haulSend('neutral',R.sid,c.dest,{[k]:got},SLO.key+c.pqx+':'+S.nextId,`supplies for ${D.name}`);if(!t){inv.add(fs,k,got);return}t.depSid=c.dest;t.pqs=c.pqx}
    transfer(payer,'neutral',c.unit*got);R.mk[k]=(R.mk[k]||0)-got;c.n-=got;resPrice(c)}}
// which queued capitals of one pilot have no room under the limit: the ones closest to finished get the room. (Until 31 Dec 2026 those
// holding a Seal came first; in Matt's save three of them lacked a Keel, took all the room, and the finished ones got no Seal.)
function sloWaits(P){const out=new Set();for(const k of['esc','dst','car']){const L=(P.pq||[]).filter(x=>x.kind===k&&!x.over);if(!L.length)continue;const C=clOf(P,k);let room=C.cap-C.used;
    const m=x=>{const l=resLeft(x);delete l.seal;return resVal(l)};for(const x of L.map(x=>[m(x),x]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]))if(room>0)room--;else out.add(x.id)}return out}
function sloTick(){if(NET.cl||!S||!S.contracts)return;const Q={},full=new Set();
  for(const L of resPlayerQueues()){if(!L.length)continue;for(const x of L){Q[x.id]=x;delete x.way;delete x.full}
    const by=L[0].by,run=()=>{for(const id of sloWaits(S.player)){full.add(id);Q[id].full=1}};try{if(pqGuestKey(by))runAs(by,run);else run()}catch(e){console.error(e)}}
  for(const c of S.contracts){if(!c.pq||!FP_ONLY.has(c.item)||!Q[c.pqx])continue;const x=Q[c.pqx],w=sloWay(x,c.item);
    c.n=Math.max(0,c.n-w);resPrice(c);if(c.n>0&&!full.has(x.id))try{if(pqGuestKey(c.by))runAs(c.by,()=>sloFill(c));else sloFill(c)}catch(e){console.error(e)}
    const n=sloWay(x,c.item);if(n>0)(x.way=x.way||{})[c.item]=n}
  S.contracts=S.contracts.filter(c=>!(c.pq&&FP_ONLY.has(c.item)&&Q[c.pqx]&&!(c.n>0)))}
{const o=resPlayerTick;resPlayerTick=function(){const r=o.apply(this,arguments);if(!CTX)try{sloTick()}catch(e){console.error(e)}return r}}
// the queue, on the Works view and the Company screen: what is on its way
function sloNote(h,P){for(const x of(P&&P.pq)||[]){if(!x.way&&!x.full&&!x.over)continue;
  const s=x.over&&!x.way?'Will be laid down beyond the capital limit, at a cost in strain.':x.way?'On its way by Compact freighter: '+Object.keys(x.way).map(k=>`${x.way[k]} ${ITEMS[k].name}`).join(', '):'No room under the capital limit yet: the parts it still lacks are bought and sent when there is.';
  h=h.replace(`data-arg="${x.id}">Cancel</button>`,m=>`${m}${x.full&&!x.over?' '+capxBtn(x.sid,x.kind):''}<div class="note">${esc(s)}</div>`)}return h}
{const o=worksHtml;worksHtml=function(c,P){const h=o.apply(this,arguments);try{return sloNote(h,P)}catch(e){console.error(e);return h}}}
{const o=coDetail;coDetail=function(P){const h=o.apply(this,arguments);try{return sloNote(h,P)}catch(e){console.error(e);return h}}}
// the powers' Seal runs and ordinary merchants see the shelf without the pilots' share
{const o=tradersTick;tradersTick=function(){if(NET.cl||!S)return o.apply(this,arguments);const H=[];
  for(const st of fpStores()){const n=Math.min(SLO.keep,st.seal||0);if(n>0){st.seal-=n;H.push([st,n])}}
  try{return o.apply(this,arguments)}finally{for(const[st,n]of H)st.seal=(st.seal||0)+n}}}
