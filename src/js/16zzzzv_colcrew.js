//@src 16zzzzv_colcrew.js
// ============================================================ crews and posted jobs at your colonies (user, 25 Nov 2026)
// "When creating player colonies you forgot I need to be able to add jobs there and hire crew there." A colony of yours now
// takes crews and posted jobs like a Depot:
//   - Crews (up to CC.cap, hired for the hull's price, wages from the treasury, an Alloy Plate a crew-hour from the colony's
//     store, as at a depot). A hauler on Supply runs keeps the colony fed: it flies to the nearest market that deals with
//     you, buys what the colony is shortest of (Food, Alloy Plate, Med Supplies) with your credits and brings it home; the
//     goods are in its hold the whole way (the ledger counts them). A fighter on Guard slows a siege of the colony's gate
//     (CC.guardK each, up to three). Mining hulls have nothing to mine at a colony, so they aren't offered.
//   - Posted jobs: Supply, Sell (haul from the colony's store to a market) and Guard, with the same bids, waits and fees as
//     a depot's (16zf_posted.js).
// The depot code works on station records (S.stations[sid]); a colony is lent to it as a stand-in record ('C<id>') only for
// the length of one call, so nothing else ever sees it.
const CC={cap:4,run:45,guardK:.2,guardMax:3,goods:['food','plate','med','wire','coil','frame'],need:['food','plate','med']};
function ccKey(c){return'C'+c.id}
function ccCol(key){return typeof key==='string'&&/^C\d+$/.test(key)?coById(+key.slice(1)):null}
function ccMineOf(c,P){return!!c&&c.owner==='player'&&(!c.pid||c.pid===pkeyOf(P||S.player))}
function ccRec(c){c.crew=c.crew||[];c.eco=c.eco||[];let g=null;try{g=pfGeo(c.sid)}catch(e){}const at=g&&g.ring?g.ring:{x:0,y:0,z:0};return{x:at.x,y:at.y,z:at.z,sid:c.sid,ccKey:ccKey(c),name:c.name,stock:c.store,owner:'player',pid:c.pid||'me',kind:'colony',col:c,crew:c.crew,eco:c.eco,dev:c.ccDev||(c.ccDev={hangar:0}),sell:{},buy:{},hull:1,hMax:1}}
// lend every colony of yours to S.stations under its key for one call
function ccWith(fn){if(!S||!S.cols)return fn();const put=[];for(const c of S.cols){if(c.owner!=='player')continue;const k=ccKey(c);if(!S.stations[k]){S.stations[k]=ccRec(c);put.push(k)}}
  try{return fn()}finally{for(const k of put)delete S.stations[k]}}
function ccHulls(){return CREW_HULLS.filter(k=>!DEP.mine[k])}
// the crews' work, once a crew-minute (with the depots' crews)
function ccTick(){if(NET.cl||!S||S.unb)return;const k=DEP.crewT/3600;
  for(const c of S.cols||[]){if(c.owner!=='player'||!(c.crew||[]).length)continue;const R=ccRec(c),O=lairOwner({pid:R.pid})||S.player;
    for(const m of c.crew.slice()){
      m.owe=(m.owe||0)+DEP.wage*k;if(m.owe>=1){const n=Math.floor(m.owe),got=payFrom(O,'neutral',Math.min(n,O.credits));m.owe-=got;if(got)eco(R,'wages',-got,`${m.name}'s wages`);if(got<n){c.crew=c.crew.filter(x=>x!==m);keyFeed(R.pid,`✕ ${m.name} left ${c.name}: you couldn't pay the wage.`,'bad');continue}}
      m.runK=(m.runK||0)+k;if(m.runK>=1){m.runK-=1;if(haveIn(DEP.run,[c.store])){takeFrom(DEP.run,[c.store]);const v=invVec(DEP.run);S.drift=S.drift||{};for(const e of RAWS)S.drift[e]=(S.drift[e]||0)+v[e];m.laid=false}else{m.laid=true;keyFeed(R.pid,`⚠ ${m.name}'s ship at ${c.name} is laid up: the colony has no Alloy Plate for running costs.`,'warn')}}
      if(m.laid||m.job!=='haul'||!DEP.haul[m.cls]||m.run)continue;m.hT=(m.hT||0)+DEP.crewT;if(m.hT<120)continue;m.hT=0;ccRunStart(c,m,O)}}
  ccRunsTick()}
// a supply run: out to the nearest market that deals with you, buy, home
function ccRuns(){return S.ccRuns=S.ccRuns||[]}
function ccRunStart(c,m,O){const R=ccRec(c),fs=depTraders(O);let best=null,bh=99;for(const id in S.stations){const D=S.stations[id];if(!D||!fs.includes(D.owner))continue;let mk=null;try{mk=mkStock(D)}catch(e){}if(!mk||!CC.need.some(q=>(mk[q]||0)>0))continue;const h=HOP[c.sid]&&HOP[c.sid][id];if(h!=null&&h<bh){bh=h;best=D}}
  if(!best)return null;const r={id:S.nextId++,col:c.id,crew:m.id,name:m.name,pid:R.pid,cls:m.cls,mk:best.sid,hops:bh,next:S.T+CC.run*(bh+.5),state:'go',load:{}};ccRuns().push(r);m.run=r.id;return r}
function ccRunsTick(){for(const r of ccRuns().slice()){if(S.T<r.next)continue;const c=coById(r.col),m=c&&(c.crew||[]).find(x=>x.id===r.crew);
    if(!c||c.owner!=='player'||!m){const s=S.sectors[c?c.sid:r.mk];if(s)toDebris(s,r.load);r.load={};ccRuns().splice(ccRuns().indexOf(r),1);continue}
    if(r.state==='go'){const D=S.stations[r.mk],O=lairOwner({pid:r.pid})||S.player;if(D){const mk=mkStock(D);let cap=DEP.haul[r.cls]||0;
        const want=CC.need.filter(k=>ITEMS[k]).sort((a,b)=>(coHours(c,a)||0)-(coHours(c,b)||0));
        for(const q of want){if(cap<mass(q))continue;const pr=Math.ceil(price(mk,q));const n=Math.min(Math.floor(cap/mass(q)/Math.max(1,want.length-want.indexOf(q))),mk[q]||0,Math.floor(O.credits/pr));if(n<=0)continue;
          inv.take(mk,q,n);inv.add(r.load,q,n);payFrom(O,D.owner,n*pr);eco(ccRec(c),'supply',-n*pr,`${r.name} bought ${n} ${ITEMS[q].name} at ${D.name}`);cap-=n*mass(q)}}
      r.state='back';r.next=S.T+CC.run*(r.hops+.5);continue}
    inv.addAll(c.store,r.load);if(invMass(r.load)>0)keyFeed(r.pid,`🛬 ${r.name} brought ${Object.keys(r.load).map(k=>`${r.load[k]} ${ITEMS[k].name}`).join(', ')} home to ${c.name}.`,'good');r.load={};m.run=null;ccRuns().splice(ccRuns().indexOf(r),1)}}
{const o=crewTick;crewTick=function(){const r=o.apply(this,arguments);try{typeof coRun==='function'?coRun(ccTick):ccTick()}catch(e){console.error(e)}return r}}
{const o=ledger;ledger=function(){const r=o.apply(this,arguments);try{const L=r.L['Your ship, hold, vault'];for(const x of S.ccRuns||[]){const v=invVec(x.load||{});for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}}catch(e){}return r}}
// guards slow a siege of the colony's gate (16zzzzm_planetwar.js asks ccGuardK)
function ccGuardK(c){if(!c||c.owner!=='player')return 1;let g=(c.crew||[]).filter(m=>m.job==='guard'&&!m.laid).length;
  for(const j of(typeof pjList==='function'?pjList():[]))if(j.sid===ccKey(c)&&j.kind==='guard'&&j.state==='taken')g++;return 1-CC.guardK*Math.min(CC.guardMax,g)}
// the depot code sees the colony while it runs: hiring, jobs, letting go, posting, the posted jobs' clock and their titles
{const o=dockAction;dockAction=function(act,arg){if(['crewhire','crewjob','crewfire','pjpost','pjcancel'].includes(act)&&/^C\d+:/.test(String(arg))){const c=ccCol(String(arg).split(':')[0]);
    if(act==='crewhire'){const cls=String(arg).split(':')[1];if(DEP.mine[cls]){dockErr='A colony has nothing to mine: hire a hauler or a fighter.';return}if(c&&(c.crew||[]).length>=CC.cap){dockErr=`${c.name} houses ${CC.cap} crews.`;return}}
    if(act==='pjpost'){const k=String(arg).split(':')[1];if(k==='mine'){dockErr='A colony has no rock to mine.';return}}
    const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}return o.apply(this,arguments)}}
{const o=pjTick;pjTick=function(){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}}
{const o=pjTitle;pjTitle=function(){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}}
{const o=pjMean;pjMean=function(){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}}
// the takers' flights (16zzr_contract.js): a colony job's run keeps the colony's key as its 'depot', so the run finds it again
{const o=pjRunStart;pjRunStart=function(j){const a=arguments,t=this,n0=pjRuns().length;const r=ccWith(()=>o.apply(t,a));try{if(j&&/^C\d+$/.test(j.sid))for(const x of pjRuns().slice(n0))if(x.job===j.id)x.depot=j.sid}catch(e){}return r}}
{const o=pjArrive;pjArrive=function(){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}}
{const o=pjRunEnd;pjRunEnd=function(){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}}
{const o=pjRunsTick;pjRunsTick=function(){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}}
{const o=pjSpawn;pjSpawn=function(){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}}
{const o=pjLeave;pjLeave=function(){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}}
{const o=pjRunLine;pjRunLine=function(){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}}
// ---- the screens: the colony's Crews & guards and Post a job views (Holdings and the colony's dock)
function ccCrewsHtml(P,c){const C=c.crew||[],key=ccKey(c),g=C.filter(m=>m.job==='guard').length;
  let h=`<div class="note" style="margin:0 0 8px">${C.length} of ${CC.cap} crews · −${fmt(C.length*DEP.wage)} cr an hour · each burns an Alloy Plate a crew-hour from the colony's store. Haulers on <b>Supply runs</b> buy what the colony is shortest of at the nearest market that deals with you; fighters on <b>Guard</b> slow a siege of its gate (${Math.round(CC.guardK*100)}% each, up to ${CC.guardMax}).</div>`;
  h+=coKV([['Guards',g?`${g} crew guarding`:'none'],['On a run',String(ccRuns().filter(r=>r.col===c.id).length)]]);
  for(const m of C){const run=ccRuns().find(r=>r.id===m.run),w=m.laid?['var(--danger)','laid up']:run?['#b07cff',run.state==='go'?'flying to market':'bringing supplies home']:[m.job==='idle'?'var(--dim)':'#7ad9a7',m.job==='haul'?'Supply runs':JB_WORD[m.job]||m.job];
    h+=`<div class="uxcrew"><div style="display:flex;gap:8px;align-items:center"><b style="flex:1">${esc(m.name)}</b>${coStat(w[0],w[1])}</div><div class="note" style="margin:2px 0 6px">${esc(CLASSES[m.cls].name)} · −${fmt(DEP.wage)} cr/h</div><div class="coopts">${[['haul','Supply runs'],['guard','Guard'],['idle','Idle']].map(([j,n])=>`<button class="${m.job===j?'on':''}" type="button" data-co="crewjob" data-arg="${key}:${m.id}:${j}" ${j==='haul'&&!DEP.haul[m.cls]?'disabled':''}>${n}</button>`).join('')}<button type="button" data-co="crewfire" data-arg="${key}:${m.id}">Let go</button></div></div>`}
  if(!C.length)h+='<div class="empty">No crews here yet.</div>';
  h+=`<div class="lab" style="margin-top:14px">Hire a crew here</div>`;
  if(C.length>=CC.cap)h+=`<div class="note">${esc(c.name)} houses ${CC.cap} crews.</div>`;
  else h+=ccHulls().map(x=>{const ok=hullRatingOK(P,x),pr=Math.max(800,hullPrice(x));return`<div class="coln"><span style="flex:1">${esc(CLASSES[x].name)} <span class="mass">${DEP.haul[x]?'supply runs':'guards'}${ok?'':' · needs a higher Rating'}</span></span><button class="btn sm" type="button" data-co="crewhire" data-arg="${key}:${x}" ${ok&&P.credits>=pr?'':'disabled'}>Hire · ${fmt(pr)} cr</button></div>`}).join('');
  return h}
function ccPostHtml(P,c){const F=pjForm,key=ccKey(c);if(!['supply','haul','guard'].includes(F.kind))F.kind='supply';if(!CC.goods.includes(F.item))F.item='food';F.sid=key;
  const mean=ccWith(()=>pjMean(F.kind,S.stations[key],F.item,F.n)),bid=Math.round(mean*(PJB.bids[F.bid]||1));
  let d=`<div class="note" style="margin:0 0 10px">For the Compact's contractors and the pilots of the powers that deal with you. Paid when it's done.</div>`;
  d+=`<div class="lab">1 · What</div><div class="coopts">${[['supply','Supply'],['haul','Sell from its store'],['guard','Guard']].map(([x,n])=>`<button class="${F.kind===x?'on':''}" type="button" data-co="pjf" data-arg="kind:${x}">${n}</button>`).join('')}</div>`;
  if(F.kind!=='guard'){d+=`<div class="coopts">${CC.goods.filter(x=>ITEMS[x]).map(x=>`<button class="${F.item===x?'on':''}" type="button" data-co="pjf" data-arg="item:${x}">${gIcon(x,14)}${esc(ITEMS[x].name)}</button>`).join('')}</div>`;
    d+=`<div class="coopts" style="align-items:center"><span class="note" style="margin:0 6px 0 0">Amount</span>${[-10,-1].map(x=>`<button type="button" data-co="pjf" data-arg="n:${x}">${x}</button>`).join('')}<b class="mono" style="min-width:32px;text-align:center">${F.n}</b>${[1,10].map(x=>`<button type="button" data-co="pjf" data-arg="n:${x}">+${x}</button>`).join('')}</div>`}
  d+=`<div class="lab">2 · Pay · mean ${fmt(mean)} cr</div><div class="cobids">${Object.keys(PJB.bids).map(b=>{const v=Math.round(mean*PJB.bids[b]);return`<button class="${F.bid===b?'on':''}" type="button" data-co="pjf" data-arg="bid:${b}"><b>${b[0].toUpperCase()+b.slice(1)}</b><span class="mono">${fmt(v)} cr</span><span>wait ~${fmtT(PJB.wait*Math.pow(mean/v,2))}</span></button>`}).join('')}</div>`;
  d+=`<div class="act" style="margin-top:12px;justify-content:flex-start"><button class="btn pri" type="button" data-co="pjpost" data-arg="${key}:${F.kind}:${F.item}:${F.n}:${F.bid}" ${P.credits>=bid?'':'disabled'}>Post · ${fmt(bid)} cr</button></div>`;
  const L=pjList().filter(j=>j.sid===key).slice(-6).reverse();if(L.length)d+=`<div class="lab" style="margin-top:14px">Posted here</div>`+L.map(j=>`<div class="coln"><span style="flex:1">${esc(pjTitle(j))}</span><span class="note" style="margin:0">${j.state==='open'?'waiting':j.state==='taken'?esc(j.who)+' on it':esc(j.msg||'done')}</span></div>`).join('');
  return d}
{const o=uxHSubs;uxHSubs=function(b){if(b&&b.C&&b.C.owner==='player')return[['status','Status'],['store','Store'],['crews','Crews & guards'],['post','Post a job']];return o.apply(this,arguments)}}
{const o=uxBaseView;uxBaseView=function(P,b,dock){if(b&&b.C&&b.C.owner==='player'){const V=uxHSubs(b);if(!V.some(v=>v[0]===coHSub))coHSub='status';
    if(coHSub==='crews'||coHSub==='post'){const h=dock?'':`<div class="lab">${b.kind}</div><div class="ldname"><b>${esc(uxBaseName(b))}</b></div>`;return h+uxStrip(V,coHSub,'hsub')+(coHSub==='crews'?ccCrewsHtml(P,b.C):ccPostHtml(P,b.C))}}
  return o.apply(this,arguments)}}
// the colony's own dock: a Manage tab with the same views
{const o=dockTabsX;dockTabsX=function(tabs,c,P){const r=o.apply(this,arguments);try{if(c&&c.kind==='col'&&c.col&&ccMineOf(c.col,P)&&!tabs.some(t=>t[0]==='manage'))tabs.push(['manage','Manage'])}catch(e){}return r}}
{const o=renderDock;renderDock=function(){const r=o.apply(this,arguments);try{const c=dockCtx();if(dockTab==='manage'&&c&&c.kind==='col'&&c.col&&ccMineOf(c.col,S.player)){uxStyle();const C=c.col,b={key:'C:'+C.id,C,kind:'Colony'};
    $('dBody').innerHTML=`<div id="dcoBody"><div style="display:flex;gap:8px;align-items:center;margin:0 0 8px"><span class="note" style="margin:0;flex:1">${esc(C.name)} · ${esc(coStage(C))} · ${coPop(C)} people · ${(C.crew||[]).length}/${CC.cap} crews</span><button class="btn sm" type="button" data-co="uxgo" data-arg="overview:summary">Company screen ›</button></div>${uxBaseView(S.player,b,true)}</div>`}}catch(e){console.error(e)}return r}}
