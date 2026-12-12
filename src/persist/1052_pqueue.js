//@src persist/1052_pqueue.js
// Queueing a base's modules, buildings and capital ships (Matt, 12 Dec 2026: "I can't add a module to a queue. I should be able
// to but I can't."; then "Check capital ship queueing as well once shipyards are built"). Persistent test copy only.
// The project queue (628_reserve.js) was built for the single-player host and a declared faction:
//  1. the Company screen's module buttons were disabled unless you had the materials or had declared a faction, and the Works
//     (Manage → Modules) view had only a Build button, disabled when you were short, so a Depot owner could never queue;
//  2. pressing a queue button ran on the guest's own screen (no message to the server), so on the server nothing was queued;
//  3. the queue was funded and laid down only for the host's own pilot (S.player), so a guest's queued capital never moved;
//  4. a building or capital laid down from the queue ran as a copy of the pilot, which failed the "your station" check for a
//     guest; supply orders for a guest's project were paid from the host's credits, at freeports and by independents.
// Now every base owner may queue development modules and buildings (capital ships stay a declared faction's right, 577); the
// buttons go to the server as dock actions for a guest; each pilot's queue is funded from their own base's store and their own
// supply orders are paid from their own credits. Goods and credits only move, as before.
function pqOwnR(P,R){return!!(P&&R)&&R.owner==='player'&&(R.pid||'me')===pkeyOf(P)}
let PQ_HOSTP=null;
// the pilot who queued a project (a guest's record on the host, or the host's own pilot)
function pqOwner(key){if(key&&S.pilots&&S.pilots[key]&&key!==NET.me)return S.pilots[key];return PQ_HOSTP||S.player}
function pqGuestKey(key){return!!(key&&S.pilots&&S.pilots[key]&&key!==NET.me)}
// 1. anyone may queue at a base of their own; capitals need the capital right
{pqAdd=function(P,R,kind,arg){if(!P||!R)return null;if(!pqOwnR(P,R))return'Not your base.';
  if((kind==='esc'||kind==='dst'||kind==='car')&&!capRight(P))return CAP_RIGHT_MSG;
  const c=pqCost(P,R,kind,arg);if(!c)return kind==='dev'?'Nothing more to build there.':null;P.pq=P.pq||[];
  const same=P.pq.find(x=>x.sid===R.sid&&x.kind===kind&&x.arg===arg);if(same)return`${pqName(same)} is already queued at ${R.name}.`;
  const x={id:S.nextId++,kind,arg,sid:R.sid,cost:c,fund:{},t0:S.T,by:pkeyOf(P)};P.pq.push(x);
  return`✓ Queued at ${R.name}: ${pqName(x)}. It is funded from ${R.name}'s store as materials come in; supply orders go up for what's missing, and it is built when funded.`}}
// a company that hasn't declared queues a building it can't pay for yet too (628 queues only for a declared faction)
{const o=staBuild;staBuild=function(P,R,k){const m=o.apply(this,arguments);if(RES.on&&P&&R&&!P.decl&&/^A building needs/.test(m))return pqAdd(P,R,'bld',k)||m;return m}}
{const o=capBuild;capBuild=function(P,R,kind){const m=o.apply(this,arguments);if(RES.on&&P&&R&&!P.decl&&/^It needs/.test(m)&&capRight(P))return pqAdd(P,R,kind)||m;return m}}
// 4. lay a funded building or capital down as the pilot themself (their station's own key), with the funded materials as the hold
{const o=pqLay;pqLay=function(P,x,R){if(x.kind==='dev')return o.apply(this,arguments);const c0=P.cargo;P.cargo=x.fund;
  try{if(x.kind==='bld')return staBuild(P,R,x.arg);return capBuild(P,R,x.kind)}finally{P.cargo=c0}}}
// 3. fund and lay down every pilot's queue (the host's own first, then each guest's as that guest)
{const o=resPlayerTick;resPlayerTick=function(){if(!CTX)PQ_HOSTP=S.player;
  const run=P=>{for(const x of P.pq.slice()){if(!pqOwnR(P,S.stations[x.sid]))pqCancel(P,x.id)}if(!P.pq.length)return;o();
    const k=pkeyOf(P);for(const x of P.pq||[]){x.by=k;for(const c of S.contracts||[])if(c.pqx===x.id)c.by=k}};
  if(S.player&&S.player.pq&&S.player.pq.length)run(S.player);
  for(const pid in S.pilots||{}){if(pid===NET.me)continue;const P=S.pilots[pid];if(!P||P===S.player||!P.pq||!P.pq.length)continue;
    try{runAs(pid,()=>run(P))}catch(e){console.error(e)}}}}
// a guest's supply orders: freeports sell into them for that guest's credits
{const o=resFreeports;resFreeports=function(){const all=S.contracts||[],G={},rest=[];for(const c of all){if(c.pq&&pqGuestKey(c.by))(G[c.by]=G[c.by]||[]).push(c);else rest.push(c)}
  if(!Object.keys(G).length)return o.apply(this,arguments);let out=rest;S.contracts=rest;
  try{o.apply(this,arguments);out=S.contracts;for(const pid in G){let L=G[pid];try{runAs(pid,()=>{S.contracts=G[pid];o();L=S.contracts})}catch(e){console.error(e)}finally{out=out.concat(L)}}}
  finally{S.contracts=out}}}
// an independent delivering to a guest's supply order is paid from that guest's credits
{const o=indArrive;indArrive=function(I){const r=I&&I.run;if(r&&r.k==='board'&&!CTX){const c=(S.contracts||[]).find(x=>x.id===r.c);if(c&&c.pq&&pqGuestKey(c.by)){const a=arguments,t=this;return runAs(c.by,()=>o.apply(t,a))}}return o.apply(this,arguments)}}
// a pilot delivering to a project's supply order: at that base, into its store, paid by the pilot who queued it
{DOCK_ACT.on(['deliver'],o=>function(act,arg){if(act!=='deliver')return o.apply(this,arguments);const k=(S.contracts||[]).find(x=>String(x.id)===String(arg));if(!k||!k.pq)return o.apply(this,arguments);
  const P=S.player,R=S.stations[k.dest];if(!R||R.owner!=='player'){dockErr='That project is gone.';return}
  if(!(P.docked==='station'&&P.sector===k.dest)){dockErr=`Deliver this one at ${R.name}.`;return}
  const d=Math.min(k.n,Math.floor(P.cargo[k.item]||0));if(d<1){dockErr=`You have no ${ITEMS[k.item].name} in your hold.`;return}
  const got=inv.take(P.cargo,k.item,d);if(got<1){dockErr='Nothing delivered.';return}inv.add(R.stock,k.item,got);const share=Math.round(k.reward*got/k.n);k.reward-=share;k.n-=got;
  const key=k.by||R.pid||'me',payer=pqOwner(key),self=payer===P||key===pkeyOf(P);let pay=0;
  if(!self&&payer){pay=Math.max(0,Math.min(share,Math.floor(payer.credits||0)));payer.credits-=pay;P.credits+=pay}
  if(k.n<=0)S.contracts.splice(S.contracts.indexOf(k),1);
  dockErr=self?`✓ ${got} ${ITEMS[k.item].name} into ${R.name}'s store for your project.`:`✓ Delivered ${got} ${ITEMS[k.item].name} to ${R.name} · +${fmt(pay)} cr`;return},'1052_pqueue');}
// 2. the queue buttons are dock actions: on the server they run for the guest who pressed them
function pqDevAct(P,arg){const[sid,k]=String(arg).split(':'),R=S.stations[sid];if(!pqOwnR(P,R))return'Not your base.';const c=devNext(R,k);if(!c)return'Nothing more to build there.';
  const here=P.docked==='station'&&P.sector===sid,srcs=here?[R.stock,P.vault||{},P.cargo]:[R.stock];
  if(haveIn(c,srcs))return devBuild(R,k,srcs)?`✓ ${DEV_TXT[k][0]} built (level ${devOf(R)[k]}).`:'Not enough materials.';
  return pqAdd(P,R,'dev',k)||'That can\'t be queued.'}
{DOCK_ACT.on(['pqdev','pqcancel'],o=>function(act,arg){if(act!=='pqdev'&&act!=='pqcancel')return o.apply(this,arguments);const P=S.player;
  if(act==='pqcancel'){dockErr=(P.pq||[]).some(x=>String(x.id)===String(arg))?pqCancel(P,arg):'Not in the queue.';return}
  dockErr=pqDevAct(P,arg);return},'1052_pqueue');}
try{CO_REMOTE.add('pqdev');CO_REMOTE.add('pqcancel')}catch(e){}
{const o=coClick;coClick=function(act,arg){if(act==='pqdev'||act==='pqcancel'){if(NET.cl){netSend({t:'act',act,arg});coErr='Working…';renderCompany();return}
    dockErr='';dockAction(act,arg);coErr=dockErr;renderCompany();return}return o.apply(this,arguments)}}
// 1. the Company screen: module, building and capital buttons queue what you can't pay for yet, declared or not
{const o=coDetail;coDetail=function(P,b){let h=o.apply(this,arguments);try{if(!RES.on||!b||!b.R||!pqOwnR(P,b.R))return h;
  h=h.replace(/(<button class="btn sm" type="button" data-co="pqdev" data-arg="[^"]*"[^>]*?) disabled>/g,'$1>');
  if(!P.decl){h=h.replace(/(<button class="btn sm" type="button" data-co="stabld" data-arg="[^"]*"[^>]*?) disabled>/g,'$1 title="Queue it: funded from this store as materials come in">');
    if(capRight(P))h=h.replace(/(<button class="btn sm" type="button" data-co="capbld" data-arg="[^"]*"[^>]*?) disabled>/g,'$1 title="Queue it: funded from this store as materials come in">');
    if(!(P.pq||[]).some(x=>x.sid===b.R.sid))h+=`<div class="note" style="margin-top:6px">Press a module or building you can't yet pay for to queue it: it is funded from this base's store as materials come in.</div>`}}catch(e){console.error(e)}return h}}
// the Works view (Manage → Modules): a module you're short for gets a Queue button, and the base's queue is listed under it
function pqListHtml(P,R){const Q=(P.pq||[]).filter(x=>x.sid===R.sid);if(!Q.length)return'';let s=`<div class="lab" style="margin-top:14px">Queued here · funded from this store as materials come in</div>`;
  for(const x of Q){const ord=(S.contracts||[]).filter(c=>c.pqx===x.id),first=(P.pq||[]).find(y=>y.sid===R.sid)===x;
    s+=`<div style="margin:6px 0"><b>${esc(pqName(x))}</b>${first?pqBar(resProg(x)):' <span class="note">waiting its turn</span>'} <button class="btn sm" type="button" data-co="pqcancel" data-act="pqcancel" data-arg="${x.id}">Cancel</button>${ord.length?`<div class="note">Supply orders: ${ord.map(c=>`${c.n} ${ITEMS[c.item].name} at ${c.unit} cr`).join(' · ')}</div>`:''}</div>`}
  return s}
{const o=worksHtml;worksHtml=function(c,P,srcs,R){let h=o.apply(this,arguments);try{if(!RES.on||!R||!pqOwnR(P,R))return h;
  h=h.replace(/<button class="btn sm" data-act="dev" data-arg="([a-z]+)" disabled>Build<\/button>/g,(m,k)=>{const q=(P.pq||[]).some(x=>x.sid===R.sid&&x.kind==='dev'&&x.arg===k);
    return q?`<span class="mass" style="margin:0">queued</span>`:`<button class="btn sm" type="button" data-co="pqdev" data-act="pqdev" data-arg="${R.sid}:${k}" title="Queue it: funded from this store as materials come in">Queue</button>`});
  h+=pqListHtml(P,R)}catch(e){console.error(e)}return h}}
// every pilot's queued projects count in the ledger (628 counted only the host's own, so a guest's funded materials went missing)
{const o=resPlayerQueues;resPlayerQueues=function(){const L=o.apply(this,arguments);try{for(const P of allPilots())if(P&&P.pq&&!L.includes(P.pq))L.push(P.pq)}catch(e){}return L}}
