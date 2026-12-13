// ==== Capital upgrades move to Build & upgrade, with a queue (Matt, 13 Dec 2026; persistent test copy only)
// Matt, of the dock Overview's "Capital upgrades" card: "This should be in the company overview and only once you've declared,
// and it should be in the build & upgrades section. Also needs a Queue." Then: "add two subtabs, one for build modules and colony
// upgrades and one for capital ships with these upgrades listed as well".
// Before: the four capital upgrades (670_capup.js: Jump drive tuning, Flak battery, Shield capacitor bank, Shield recharger) were
// a card on the dock Overview of any station in the ship's system, built only from your hold, one press each, no queue.
// Now:
//   - The card is gone from the dock Overview (a one-line pointer stays when your capitals are there and you have a base).
//   - A base's Build & upgrade view (Company -> Holdings and the dock's Manage tab) has two sub-tabs once you have declared a
//     faction: "Base & colonies" (the modules, buildings and Station upgrade as before, and the biodome queue of every colony this
//     base supplies, 1511_domeq.js) and "Capital ships" (the Orbital Shipyard's capital builds, 1280_capparts.js, the upgrades first:
//     every capital ship of yours with its four upgrades and the upgrade queue, then the yard's capital builds). Before you declare there is one view, as before, with
//     the colonies under it; the capital builds stay listed there so you can gather the parts.
//   - Fit: a capital ship in a system where you have a base is fitted at once from that base's store (and your hold, first, when
//     you are docked there). Queue: any upgrade of any of your capitals; it is fitted at whichever base of yours the ship is at,
//     from that base's store, as soon as the materials are there. Your overseer or stand-in fabricates the Alloy Plate, Power
//     Coils, Conduit and Crystal Lattice it lacks from the store first (1262_ovfab.js's recipes). One shield upgrade per ship
//     holds for the queue too. Cancel drops a queued upgrade.
// Goods only move (store or hold -> the ship's upMat, in the ledger as before) or change form by their recipes: the ledger stays
// exact. The queue lives on the pilot (P.cuq) and runs on the host for every pilot, online or not.
const CUQ={every:10};let coBSub='base';
function cuqMine(t,P){if(!t||!P)return false;const k=pkeyOf(P);if(t.owner)return t.owner===k;return t.side==='player'&&!NET.cl&&P===S.player&&k==='me'}
function cuqShips(P){return(S.frigates||[]).filter(t=>t&&t.alive!==false&&cupOK(t)&&cuqMine(t,P))}
function cuqOpen(P){return!!P&&(!!P.decl||(typeof capRight==='function'&&capRight(P)))}
function cuqName(t){return t.name||(CLASSES[t.cls]?CLASSES[t.cls].name:'Capital')}
// your base in the ship's system, if any
function cuqBase(P,t){return myDepots(P).find(R=>R.sid===t.sector&&R.stock)||null}
function cuqSrcs(P,R){const here=P.docked==='station'&&P.sector===R.sid;return here?[P.cargo,R.stock]:[R.stock]}
function cuqSum(srcs){const m={};for(const s of srcs)for(const k in s||{})m[k]=(m[k]||0)+(s[k]||0);return m}
function cuqShort(c,src){const o={};for(const i in c){const n=c[i]-(src[i]||0);if(n>1e-9)o[i]=Math.ceil(n)}return o}
function cuqTxt(o){return Object.keys(o).map(i=>`${o[i]} ${ITEMS[i]?ITEMS[i].name:i}`).join(', ')}
// fit from several stores, in order (the hold first): the same result as cupFit from one
function cuqFit(t,k,srcs){if(!cupOK(t)||cupHas(t,k)||!CUP[k]||cupWhyNot(t,k))return false;const all=cuqSum(srcs),c=cupCost(k,all,t),g=cupGas(all);
  if(Object.keys(cuqShort(c,all)).length)return false;t.upMat=t.upMat||{};
  for(const i in c){let need=c[i];for(const s of srcs){if(need<=1e-9)break;const n=Math.min(need,s[i]||0);if(n>0){inv.add(t.upMat,i,inv.take(s,i,n));need-=n}}}
  (t.up=t.up||{})[k]=1;if(k==='flak')t.up.gas=g;if(CUP_SH.includes(k))cupShLive(t,k);return true}
function cuqQueued(P,t,k){return(P.cuq||[]).find(x=>x.t===t.id&&(k==null||x.k===k))}
// ---- the actions (on the server they run for the guest who pressed them)
function cuqAct(P,arg){const a=String(arg).split(':'),what=a[0];
  if(what==='cancel'){const i=(P.cuq||[]).findIndex(x=>String(x.id)===a[1]);if(i<0)return'Not in the queue.';const x=P.cuq.splice(i,1)[0];return`✓ ${CUP[x.k]?CUP[x.k].name:'Upgrade'} taken off the queue.`}
  if(!cuqOpen(P))return'Capital upgrades open once you declare a faction.';
  const t=(S.frigates||[]).find(x=>String(x.id)===a[1]),k=a[2];if(!t||!cuqMine(t,P)||!cupOK(t))return'That isn\'t one of your capital ships.';if(!CUP[k]||!CUP_KEYS.includes(k))return'?';
  if(cupHas(t,k))return`${cuqName(t)} carries a ${CUP[k].name} already.`;{const why=cupWhyNot(t,k);if(why)return why}
  if(CUP_SH.includes(k)&&(P.cuq||[]).some(x=>x.t===t.id&&CUP_SH.includes(x.k)&&x.k!==k))return`A shield upgrade is queued for ${cuqName(t)} already: one shield upgrade per ship.`;
  if(what==='fit'){const R=cuqBase(P,t);if(!R)return`${cuqName(t)} is at ${DEF[t.sector]?DEF[t.sector].name:'?'}, where you have no base: queue it, and it is fitted when the ship comes to one of your bases.`;
    const srcs=cuqSrcs(P,R),c=cupCost(k,cuqSum(srcs),t),sh=cuqShort(c,cuqSum(srcs));
    if(Object.keys(sh).length)return`${CUP[k].name} for ${cuqName(t)} needs ${cuqTxt(c)}; ${R.name} is short of ${cuqTxt(sh)}. Queue it to have it fitted as materials come in.`;
    if(!cuqFit(t,k,srcs))return'It couldn\'t be fitted.';const qd=cuqQueued(P,t,k);if(qd)P.cuq.splice(P.cuq.indexOf(qd),1);
    return`✓ ${CUP[k].name} fitted to ${cuqName(t)} at ${R.name}.`}
  if(what==='add'){if(cuqQueued(P,t,k))return`${CUP[k].name} for ${cuqName(t)} is queued already.`;P.cuq=P.cuq||[];P.cuq.push({id:S.nextId++,t:t.id,k,T0:S.T});
    return`✓ Queued: ${CUP[k].name} for ${cuqName(t)}. It is fitted at whichever of your bases the ship is at, from that base's store, as soon as the materials are there${typeof ovfAi==='function'&&ovfAi(P)?'; your overseer fabricates the parts it can from the store':''}.`}
  return'?'}
{DOCK_ACT.on(['cupq'],o=>function(act,arg){if(act!=='cupq')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}dockErr=cuqAct(S.player,arg);try{renderDock()}catch(e){}return},'1529_capupq');}
try{CO_REMOTE.add('cupq')}catch(e){}
{const o=coClick;coClick=function(act,arg){if(act==='cupq'){if(NET.cl){netSend({t:'act',act,arg});coErr='Working…';renderCompany();return}
    dockErr='';dockAction(act,arg);coErr=dockErr;renderCompany();return}
  if(act==='bbsub'){coBSub=arg==='caps'?'caps':'base';coErr='';renderCompany();return}return o.apply(this,arguments)}}
// the dock Manage tab draws the same view: its sub-tab buttons switch there too
{DOCK_ACT.on(['bbsub'],o=>function(act,arg){if(act!=='bbsub')return o.apply(this,arguments);coBSub=arg==='caps'?'caps':'base';dockErr='';try{renderDock()}catch(e){}return},'1529_capupq');}
// ---- the queue, on the host, for every pilot
function cuqRun(P){if(!P||!P.cuq||!P.cuq.length)return;const keep=[];
  for(const x of P.cuq){const t=(S.frigates||[]).find(y=>y.id===x.t);
    if(!t||!cuqMine(t,P)||!cupOK(t)||cupHas(t,x.k)||cupWhyNot(t,x.k)){continue}
    const R=cuqBase(P,t);if(!R){x.st=`waiting for ${cuqName(t)} to come to one of your bases (it is at ${DEF[t.sector]?DEF[t.sector].name:'?'})`;keep.push(x);continue}
    let c=cupCost(x.k,R.stock,t),sh=cuqShort(c,R.stock);
    if(Object.keys(sh).length&&typeof ovfAi==='function'&&ovfAi(P)){const tally={};for(const i in sh)if(ovfOk(i))ovfMake(R.stock,i,sh[i],tally);
      if(Object.keys(tally).length)ovfLog(P,`${R.name}: ${ovfWho(P)} fabricated ${ovfTxt(tally)} from the store for ${cuqName(t)}'s ${CUP[x.k].name}.`);
      c=cupCost(x.k,R.stock,t);sh=cuqShort(c,R.stock)}
    if(Object.keys(sh).length){x.st=`at ${R.name}, short of ${cuqTxt(sh)}`;keep.push(x);continue}
    if(cuqFit(t,x.k,[R.stock])){try{ovfLog(P,`✓ ${CUP[x.k].name} fitted to ${cuqName(t)} at ${R.name}, from its store (queued).`)}catch(e){}}else{x.st='could not be fitted';keep.push(x)}}
  P.cuq=keep}
function cuqTick(){if(NET.cl||!S||S.training)return;if(S.cuqT!=null&&S.T-S.cuqT<CUQ.every)return;S.cuqT=S.T;
  try{if(S.player&&S.player.cuq&&S.player.cuq.length)cuqRun(S.player)}catch(e){console.error(e)}
  for(const pid in S.pilots||{}){if(pid===NET.me)continue;const P=S.pilots[pid];if(!P||P===S.player||!P.cuq||!P.cuq.length)continue;try{runAs(pid,()=>cuqRun(P))}catch(e){console.error(e)}}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{cuqTick()}catch(e){console.error(e)}return r},'1529_capupq');}
// ---- the Capital ships sub-tab
function cuqHtml(P,R){const L=cuqShips(P),srcs0=cuqSrcs(P,R);
  let h=`<div class="h3 cuqh" style="margin-top:0">Capital upgrades</div><p class="note" style="margin:0 0 8px">${esc(CUP.jump.name)}: spins up ${Math.round((CUP.jump.k-1)*100)}% faster. ${esc(CUP.flak.name)}: bursts at hostile fighters within ${(CUP.flak.r/1000).toFixed(1)} km. ${esc(CUP.shc.name)}: +${Math.round((CUP.shc.k-1)*100)}% shield capacity. ${esc(CUP.shr.name)}: shields recharge ${Math.round((CUP.shr.k-1)*100)}% faster and start ${CUP.shr.delay} s after a hit. One shield upgrade per ship. Fit builds it now from the store of your base in the ship's system${P.docked==='station'&&P.sector===R.sid?' (your hold first)':''}; Queue has it fitted at whichever of your bases the ship is at, as soon as that store holds the materials.</p>`;
  if(!L.length)return h+`<div class="empty">You have no capital ships yet.</div>`;
  h+=`<div class="tblw"><table class="t"><tbody>`;
  for(const t of L){const B=cuqBase(P,t),srcs=B?(B===R?srcs0:[B.stock]):null,all=srcs?cuqSum(srcs):{};
    h+=`<tr><td style="min-width:150px"><b>${esc(cuqName(t))}</b><br><span class="mass" style="margin:0">${esc(CLASSES[t.cls]?CLASSES[t.cls].name:t.cls)} · ${t.sector===R.sid?'here':esc(DEF[t.sector]?DEF[t.sector].name:'?')}${B?'':' · no base of yours there'}</span></td><td>`;
    for(const k of CUP_KEYS){if(CUP_SH.includes(k)&&!cupShOK(t))continue;const why=cupWhyNot(t,k),c=cupCost(k,srcs?all:R.stock,t),cost=cuqTxt(c),q=cuqQueued(P,t,k);
      let cell;if(cupHas(t,k))cell=`<span class="req ok">✓ ${esc(CUP[k].name)}</span>`;else if(why)continue;
      else if(q)cell=`<span class="mass" style="margin:0">${esc(CUP[k].name)}: queued</span>`;
      else if(CUP_SH.includes(k)&&(P.cuq||[]).some(x=>x.t===t.id&&CUP_SH.includes(x.k)))continue;
      else{const can=!!srcs&&!Object.keys(cuqShort(c,all)).length;cell=can?`<button class="btn sm pri" type="button" data-co="cupq" data-act="cupq" data-arg="fit:${t.id}:${k}" title="${esc(cost)}">Fit ${esc(CUP[k].name)}</button>`
        :`<button class="btn sm" type="button" data-co="cupq" data-act="cupq" data-arg="add:${t.id}:${k}" title="${esc(cost)}${srcs?` · short of ${esc(cuqTxt(cuqShort(c,all)))}`:''}">Queue ${esc(CUP[k].name)}</button>`}
      h+=`<span style="display:inline-block;margin:2px 6px 2px 0">${cell}</span>`}
    h+=`</td></tr>`}
  h+=`</tbody></table></div>`;
  const Q=(P.cuq||[]).filter(x=>(S.frigates||[]).some(t=>t.id===x.t));
  h+=`<div class="lab" style="margin-top:14px">Upgrade queue${Q.length?` · ${Q.length}`:''}</div>`;
  if(!Q.length)return h+`<div class="note" style="margin:4px 0 0">Nothing queued. Press Queue on an upgrade you can't fit yet.</div>`;
  for(const x of Q){const t=(S.frigates||[]).find(y=>y.id===x.t);const c=cupCost(x.k,(cuqBase(P,t)||R).stock,t);
    h+=`<div class="coln"><span style="flex:1;min-width:0"><b>${esc(CUP[x.k].name)}</b> for ${esc(cuqName(t))} <span class="mass">${esc(cuqTxt(c))}</span><br><span class="note" style="margin:0">${esc(x.st||'waiting its turn')}</span></span><button class="btn sm" type="button" data-co="cupq" data-act="cupq" data-arg="cancel:${x.id}">Cancel</button></div>`}
  return h}
// ---- the colonies this base supplies: their biodome queue (1511_domeq.js's buttons)
function cuqCols(P,R){let L=[];try{L=uxCols(P).filter(c=>typeof dqBase==='function'&&dqBase(c,P)===R)}catch(e){}if(!L.length)return'';
  let h=`<div class="h3" style="margin-top:18px">Colony upgrades · colonies this base supplies</div>`;
  for(const c of L){const q=c.domeQ||0,room=dqRoom(c),full=(c.domes||0)>=coDomeMax(c);
    h+=`<div class="coln" style="flex-wrap:wrap"><span style="flex:1;min-width:0"><b>${esc(c.name)}</b> <span class="mass">${esc(coStage(c))} · ${esc(PLANETS[c.sid]&&PLANETS[c.sid].name||DEF[c.sid].name)}</span><br><span class="note" style="margin:0">Biodomes ${c.domes||0} of ${coDomeMax(c)}${c.dome?' · one under way':''}${q?` · ${q} queued`:''}${c.dome&&c.dqSt?` · materials: ${esc(c.dqSt)}`:''}</span></span>`+
      `${full?'':`<button class="btn sm" type="button" data-co="domeq" data-act="domeq" data-arg="${c.id}:add" ${room>0?'':'disabled'}>Queue a biodome</button>`}${q||c.dome?`<button class="btn sm" type="button" data-co="domeq" data-act="domeq" data-arg="${c.id}:cancel">${q?'Cancel a queued one':'Stop the one under way'}</button>`:''}</div>`}
  return h}
// ---- Build & upgrade: the two sub-tabs once you've declared
{const o=bbBuild;bbBuild=function(P,R,dock){if(!cuqOpen(P)){let h=o.apply(this,arguments);try{h+=cuqCols(P,R)}catch(e){console.error(e)}return h}
  const V=[['base','Base & colonies'],['caps','Capital ships']];if(!V.some(v=>v[0]===coBSub))coBSub='base';
  const strip=`<div class="coviews uxsub">${V.map(([id,n])=>`<button class="cov${coBSub===id?' on':''}" type="button" data-co="bbsub" data-act="bbsub" data-arg="${id}">${n}</button>`).join('')}</div>`;
  if(coBSub==='caps'){let caps='';try{caps=bbCaps(P,R)}catch(e){console.error(e)}
    return strip+cuqHtml(P,R)+(caps||`<div class="h3" style="margin-top:18px">Capital ships</div><p class="note" style="margin:0">${R.pst?'Build an Orbital Shipyard here to lay capital ships down.':'Capital ships are laid down at a Station\'s Orbital Shipyard.'}</p>`)}
  const cb=bbCaps;bbCaps=function(){return''};let h;try{h=o.apply(this,arguments)}finally{bbCaps=cb}
  try{h+=cuqCols(P,R)}catch(e){console.error(e)}return strip+h}}
// ---- the dock Overview: the old card gives way to a pointer
{const o=homeHtml;homeHtml=function(c,P){let h=o.apply(this,arguments);try{if(typeof h!=='string'||h.indexOf('<span>Capital upgrades</span>')<0)return h;
  const ptr=P&&myDepots(P).length?`<div class="rcard"><div class="rt"><span>Capital upgrades</span></div><div class="note" style="margin:6px 0">${cuqOpen(P)?'Fit and queue them in Company → Holdings → your base → Build &amp; upgrade → Capital ships.':'They open once you declare a faction: then Company → Holdings → your base → Build &amp; upgrade → Capital ships.'}</div></div>`:'';
  h=h.replace(/<div class="rcard"><div class="rt"><span>Capital upgrades<\/span><span class="rv">[^<]*<\/span><\/div><div class="note"[^>]*>[^<]*<\/div>(?:<div class="act" style="margin:4px 0">[\s\S]*?<\/div>)*<\/div>/,ptr)}catch(e){console.error(e)}return h}}
