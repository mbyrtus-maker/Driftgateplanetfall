//@src 487_colcrew.js
// ============================================================ crews and posted jobs at your colonies (user, 25 Nov 2026)
// "When creating player colonies you forgot I need to be able to add jobs there and hire crew there." A colony of yours now
// takes crews and posted jobs like a Depot:
//   - Crews (up to CC.cap, hired for the hull's price, wages from the treasury, an Alloy Plate a crew-hour from the colony's
//     store, as at a depot). A hauler on Supply runs keeps the colony fed: it flies to the nearest market that deals with
//     you, buys what the colony is shortest of (Food, Alloy Plate, Med Supplies) with your credits and brings it home; the
//     goods are in its hold the whole way (the ledger counts them). A fighter on Guard slows a siege of the colony's gate
//     (CC.guardK each, up to three). Mining hulls have nothing to mine at a colony, so they aren't offered.
//   - Posted jobs: Supply, Sell (haul from the colony's store to a market) and Guard, with the same bids, waits and fees as
//     a depot's (190_posted.js).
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
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Your ship, hold, vault'];for(const x of S.ccRuns||[]){const v=invVec(x.load||{});for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}}catch(e){}return r},'487_colcrew');}
// guards slow a siege of the colony's gate (460_planetwar.js asks ccGuardK)
function ccGuardK(c){if(!c||c.owner!=='player')return 1;let g=(c.crew||[]).filter(m=>m.job==='guard'&&!m.laid).length;
  for(const j of(typeof pjList==='function'?pjList():[]))if(j.sid===ccKey(c)&&j.kind==='guard'&&j.state==='taken')g++;return 1-CC.guardK*Math.min(CC.guardMax,g)}
// the depot code sees the colony while it runs: hiring, jobs, letting go, posting, the posted jobs' clock and their titles
{DOCK_ACT.on(["crewfire","crewhire","crewjob","pjcancel","pjpost"],o=>function(act,arg){if(['crewhire','crewjob','crewfire','pjpost','pjcancel'].includes(act)&&/^C\d+:/.test(String(arg))){const c=ccCol(String(arg).split(':')[0]);
    if(act==='crewhire'){const cls=String(arg).split(':')[1];if(DEP.mine[cls]){dockErr='A colony has nothing to mine: hire a hauler or a fighter.';return}if(c&&(c.crew||[]).length>=CC.cap){dockErr=`${c.name} houses ${CC.cap} crews.`;return}}
    if(act==='pjpost'){const k=String(arg).split(':')[1];if(k==='mine'){dockErr='A colony has no rock to mine.';return}}
    const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}return o.apply(this,arguments)},'487_colcrew');}
{const o=pjTick;pjTick=function(){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}}
{const o=pjTitle;pjTitle=function(){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}}
{const o=pjMean;pjMean=function(){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}}
// the takers' flights (301_contract.js): a colony job's run keeps the colony's key as its 'depot', so the run finds it again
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
  else h+=ccHulls().map(x=>{const ok=hullRatingOK(P,x),pr=Math.max(800,hullPrice(x));return`<div class="coln"><span style="flex:1">${esc(CLASSES[x].name)} <span class="mass">${DEP.haul[x]?'supply runs':'guards'}${ok?'':` · needs ${esc(hullNeed(P,x))}`}</span></span><button class="btn sm" type="button" data-co="crewhire" data-arg="${key}:${x}" ${ok&&P.credits>=pr?'':'disabled'}>Hire · ${fmt(pr)} cr</button></div>`}).join('');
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
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const c=dockCtx();if(dockTab==='manage'&&c&&c.kind==='col'&&c.col&&ccMineOf(c.col,S.player)){uxStyle();const C=c.col,b={key:'C:'+C.id,C,kind:'Colony'};
    $('dBody').innerHTML=`<div id="dcoBody"><div style="display:flex;gap:8px;align-items:center;margin:0 0 8px"><span class="note" style="margin:0;flex:1">${esc(C.name)} · ${esc(coStage(C))} · ${coPop(C)} people · ${(C.crew||[]).length}/${CC.cap} crews</span><button class="btn sm" type="button" data-co="uxgo" data-arg="overview:summary">Company screen ›</button></div>${uxBaseView(S.player,b,true)}</div>`}}catch(e){console.error(e)}return r},'487_colcrew');}
// ---- (user, 25 Nov 2026: "Colony guards should be stationed at the gate") a colony's crews fly in its system, at its
// planetary gate (the ring stands for the colony in 157_crews.js: guards circle it and fight what comes near; a guard shot
// down is a crew lost). The live crew code is lent the colonies the same way as the job code.
{const o=crewMine;crewMine=function(P){const f=o.apply(this,arguments);return R=>f(R)||!!(R&&R.kind==='colony'&&R.owner==='player'&&(R.pid||'me')===pkeyOf(P))}}
{const o=crewSync;crewSync=function(){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}}
{const o=crewThink;crewThink=function(e){if(e&&/^C\d+$/.test(String(e.crewR))){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}return o.apply(this,arguments)}}
{const o=killShip;killShip=function(e){if(e&&e.crewId&&/^C\d+$/.test(String(e.crewR))){const a=arguments,t=this;return ccWith(()=>o.apply(t,a))}return o.apply(this,arguments)}}
// ---- (user, 25 Nov 2026: "Troops and crew need to be hauled to stations outside the current system", answered: crews come
// from colonies) every colony raises recruits from its people (CRQ.rate per thousand an hour, while it has Food, up to
// CRQ.cap by its size). Hiring a crew anywhere takes one recruit: from the base's own quarters, from a colony of yours in the
// same system (the same-system rule), or from your ship when you are docked there. To crew a base in another system you fly
// recruits over: take them aboard at a colony (free at yours, CRQ.fee cr each to the power at one of theirs), dock at the
// base and put them ashore, or hire straight from your ship. A crew you let go returns to the base's quarters.
const CRQ={rate:.25,cap:[3,6,10,16],fee:250};
function crpHold(P){const p=W&&W.player;return Math.max(2,Math.floor(((p&&p.st&&p.st.cargo)||20)/10))}
function recTick(){const h=10/3600;for(const c of S.cols||[]){if((c.store.food||0)<1)continue;c.recr=Math.min(CRQ.cap[c.stage]||3,(c.recr||0)+CRQ.rate*c.pop*h)}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.unb)recTick()}catch(e){console.error(e)}return r},'487_colcrew');}
function crpBaseCol(R){return R&&R.col?R.col:null}
// where a base's recruits are: its own quarters, your colonies in its system, your ship if you're docked there
function crpSources(R,P){const L=[],c=crpBaseCol(R);if(c)L.push({k:'col',c,n:Math.floor(c.recr||0)});else L.push({k:'base',n:R.recr||0});
  for(const C of S.cols||[]){if(C===c||C.owner!=='player'||C.sid!==R.sid||(C.pid&&C.pid!==pkeyOf(P)))continue;L.push({k:'col',c:C,n:Math.floor(C.recr||0)})}
  const here=P.docked&&(c?P.docked==='col'&&P.colId===c.id:P.docked==='station'&&P.sector===R.sid);if(here)L.push({k:'ship',n:P.crewAboard||0});return L}
function crpAvail(R,P){return crpSources(R,P).reduce((a,s)=>a+s.n,0)}
function crpTake(R,P){for(const s of crpSources(R,P)){if(s.n<1)continue;if(s.k==='ship')P.crewAboard--;else if(s.k==='base')R.recr--;else s.c.recr-=1;return s}return null}
{const o=crewHire;crewHire=function(R,P,cls){if(!R||!P)return o.apply(this,arguments);if(crpAvail(R,P)<1)return`No recruits for ${R.name}: crews come from colonies. Take recruits aboard at a colony and bring them here${R.col?'':', or hire at a base in a colony\'s system'}.`;
  const n0=(R.crew||[]).length,r=o.apply(this,arguments);if((R.crew||[]).length>n0){const s=crpTake(R,P);return r+(s?` (a recruit from ${s.k==='ship'?'your ship':s.k==='base'?'its quarters':s.c.name})`:'')}return r}}
{DOCK_ACT.on(["crewfire","crpaboard","crpashore"],o=>function(act,arg){const P=S.player;
  if(act==='crewfire'){const[sid,id]=String(arg).split(':'),c=ccCol(sid),R=c?null:S.stations[sid],L=c?c.crew:R&&R.crew,had=L&&L.some(x=>String(x.id)===id);const r=o.apply(this,arguments);
    try{const now=(c?c.crew:R&&R.crew)||[];if(had&&!now.some(x=>String(x.id)===id)){if(c)c.recr=(c.recr||0)+1;else if(R)R.recr=(R.recr||0)+1}}catch(e){}return r}
  if(act==='crpaboard'){const ctx=dockCtx(),c=ctx&&ctx.kind==='col'&&ctx.col;if(!c){dockErr='Recruits are taken aboard at a colony.';return}const room=crpHold(P)-(P.crewAboard||0),n=Math.min(Math.floor(c.recr||0),room,Math.max(1,+arg||1));
    if(n<1){dockErr=room<1?`Your ship carries ${crpHold(P)} recruits at most.`:`${c.name} has no recruits ready.`;return}
    if(c.owner!=='player'){if(c.owner!=='neutral'&&!tradeOK(P,c.owner)){dockErr=`${sideName(c.owner)} won't let you recruit here.`;return}const fee=CRQ.fee*n;if(P.credits<fee){dockErr=`Recruiting ${n} costs ${fmt(fee)} cr.`;return}payFrom(P,FAC_IDS.includes(c.owner)?c.owner:'neutral',fee)}
    c.recr-=n;P.crewAboard=(P.crewAboard||0)+n;dockErr=`✓ ${n} recruit${n>1?'s':''} aboard (${P.crewAboard} of ${crpHold(P)}). Dock at one of your bases to put them ashore or hire them there.`;return}
  if(act==='crpashore'){const ctx=dockCtx(),c=ctx&&ctx.kind==='col'&&ctx.col&&ctx.col.owner==='player'?ctx.col:null,R=!c&&P.docked==='station'&&S.stations[P.sector];const n=P.crewAboard||0;
    if(!n){dockErr='No recruits aboard.';return}if(c)c.recr=(c.recr||0)+n;else if(R&&R.owner==='player')R.recr=(R.recr||0)+n;else{dockErr='Put recruits ashore at a base of yours.';return}P.crewAboard=0;dockErr=`✓ ${n} recruit${n>1?'s':''} ashore.`;return}
  return o.apply(this,arguments)},'487_colcrew');}
{const o=coClick;coClick=function(act,arg){if(act==='crpaboard'||act==='crpashore'){if(NET.cl){netSend({t:'act',act,arg});coErr='Working…';return}dockAction(act,arg);coErr=dockErr;renderCompany();return}return o.apply(this,arguments)}}
try{CO_REMOTE.add('crpaboard');CO_REMOTE.add('crpashore')}catch(e){}
function crpLine(R,P,dock){const S0=crpSources(R,P),tot=S0.reduce((a,s)=>a+s.n,0),c=crpBaseCol(R);
  let h=`<div class="coalert" style="border-left-color:${tot?'#7ad9a7':'var(--danger)'}"><span style="flex:1"><b>Recruits ${tot}</b> · ${S0.map(s=>`${s.n} ${s.k==='ship'?'on your ship':s.k==='base'?'in its quarters':s.c===c?'in the colony':'at '+esc(s.c.name)}`).join(', ')}. Each hire takes one; crews come from colonies.</span>`;
  if(dock&&c&&(c.recr||0)>=1&&(P.crewAboard||0)<crpHold(P))h+=`<button class="btn sm" type="button" data-co="crpaboard" data-arg="${crpHold(P)}">Take aboard</button>`;
  if(dock&&(P.crewAboard||0)>0)h+=`<button class="btn sm" type="button" data-co="crpashore">Put ${P.crewAboard} ashore</button>`;
  return h+`</div>`}
{const o=uxCrews;uxCrews=function(P,R){return crpLine(R,P,P.docked==='station'&&P.sector===R.sid)+o.apply(this,arguments)}}
{const o=ccCrewsHtml;ccCrewsHtml=function(P,c){return crpLine(ccRec(c),P,P.docked==='col'&&P.colId===c.id)+o.apply(this,arguments)}}
// a power's colony offers its recruits when you dock there
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{if(P&&P.docked==='col'&&P.colId===c.id&&c.owner!=='player'){const n=Math.floor(c.recr||0);
    h+=`<div class="rcard" style="margin-top:10px"><div class="rt"><span>Recruits</span><span class="rv">${n} ready · ${fmt(CRQ.fee)} cr each</span></div><div class="note" style="margin:0">Crews for your bases come from colonies. Take recruits aboard (your ship carries ${crpHold(P)}; ${P.crewAboard||0} aboard now) and put them ashore at a base of yours, or hire straight from your ship there.</div><div class="act" style="justify-content:flex-start"><button class="btn sm" type="button" data-act="crpaboard" data-arg="1" ${n<1?'disabled':''}>Take 1 aboard</button><button class="btn sm" type="button" data-act="crpaboard" data-arg="${crpHold(P)}" ${n<1?'disabled':''}>Take as many as fit</button></div></div>`}}catch(e){console.error(e)}return h}}
