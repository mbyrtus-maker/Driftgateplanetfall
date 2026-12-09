// ============================================================ Planetfall: the Ship tab's layout (user, 27 Nov 2026)
// "Publish the hangar, upgrades, refit, hulls layout change." The Ship tab at a station with your hangar has four views:
//   Hangar   your ships berthed here (fly, sell, berth) beside the loadout of the ship you're flying, and the hangar's cargo below
//            (the old Systems/Loadout view and the old Hangar view in one)
//   Upgrades every ship here with its systems' grades and the upgrades in place (the old Hangar view's ship cards)
//   Refit    the freeport refits (was Refits)
//   Hulls    buying and switching hulls, insurance and the rack (was Shipyard)
// Elsewhere (a rig, a colony, a Lair, the haven) the views are as before. Only the layout changes: every button keeps its action.
const SHX={on:true};let shxIn=0;
function shxOK(c,P){return SHX.on&&S&&!S.unb&&P&&P.docked&&c&&c.storage===P.vault&&c.storage!=null}
{const g=DOCK_TOP.find(x=>x[0]==='ship');if(g){const rest=g[2].filter(k=>!['upg','refit','ship','storage'].includes(k));g[2]=['upg','hgup','refit','ship',...rest,'storage']}}
{const o=dockTabsX;dockTabsX=function(tabs,c,P){const r=o.apply(this,arguments);try{if(!shxOK(c,P)||shxIn)return r;
  const st=tabs.findIndex(t=>t[0]==='storage');if(st>=0)tabs.splice(st,1);
  for(const t of tabs){if(t[0]==='upg')t[1]='Hangar';else if(t[0]==='ship')t[1]='Hulls';else if(t[0]==='refit')t[1]='Refit'}
  if(tabs.some(t=>t[0]==='upg')&&!tabs.some(t=>t[0]==='hgup'))tabs.push(['hgup','Upgrades'])}catch(e){console.error(e)}return r}}
// an old "storage" view request at a hangar station lands on the Hangar view
{const o=openDock;openDock=function(tab){try{if(tab==='storage'&&shxOK(dockCtx(),S.player))arguments[0]='upg'}catch(e){}const r=o.apply(this,arguments);try{if(dockTab==='storage'&&shxOK(dockCtx(),S.player)){dockTab='upg';renderDock()}}catch(e){}return r}}
{DOCK_ACT.on(["tab"],o=>function(act,arg){if(act==='tab'&&arg==='storage'&&shxOK(dockCtx(),S.player))arguments[1]='upg';return o.apply(this,arguments)},'493_handover');}
function shxHN(P,k){return esc(((FAC(P.faction)||{hulls:{}}).hulls||{})[k]||CLASSES[k].name)}
function shxBerths(P){const here=hgHere(P),far=(P.ships||[]).filter(x=>x.at&&x.at!==hgKey(P)),full=here.length>=hgBerths(P),bare=START_HULLS.includes(P.cls)&&!Object.keys(P.tiers||{}).some(k=>(P.tiers[k]||1)>1);
  const card=(nm,cls,sub,btns,cur)=>`<div style="flex:1 1 0;min-width:170px;max-width:260px;border:${cur?'2px solid var(--accent,#7fb4ff)':'1px solid var(--line)'};border-radius:8px;padding:8px 10px;margin-bottom:6px"><b>${nm}</b> <span class="note" style="margin:0">${esc(CLASSES[cls].name)}</span><div class="note" style="margin:2px 0 0">${sub}</div>${btns?`<div class="act" style="margin-top:6px;gap:6px">${btns}</div>`:''}</div>`;
  let h=`<div class="h3" style="margin-top:0">Ships here · ${here.length} / ${hgBerths(P)} berths</div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:stretch">`;
  h+=card(shxHN(P,P.cls),P.cls,'Flying now · its loadout is below',`<button class="btn sm" type="button" data-act="bstore" ${full||bare?'disabled':''} title="${bare?"A bare starter isn't worth a berth.":full?'Every berth here is taken.':'Berth this ship here'}">Berth it here</button>`,true);
  here.forEach((r,i)=>{const sell=START_HULLS.includes(r.cls)?'Sell':`Sell · ${fmt(Math.floor(hullPrice(r.cls)*TRADE_IN))} cr`;
    h+=card(shxHN(P,r.cls),r.cls,`Berth ${i+1} · fly it to change its loadout`,`<button class="btn sm pri" type="button" data-act="bfly" data-arg="${i}">Fly this ship</button><button class="btn sm" type="button" data-act="bsell" data-arg="${i}">${sell}</button>`)});
  for(let i=here.length;i<hgBerths(P);i++)h+=`<div style="flex:1 1 0;min-width:170px;max-width:260px;border:1px dashed var(--line);border-radius:8px;padding:8px 10px;margin-bottom:6px" class="note">Berth ${i+1} · empty</div>`;
  h+='</div>';h+=`<p class="note" style="margin:6px 0 0">${far.length?`Elsewhere: ${far.map(x=>`${shxHN(P,x.cls)} at ${esc(vaultName(x.at))}`).join(' · ')}. `:''}System grades and upgrades for each ship: the Upgrades view.</p>`;return h}
// the storage view's body, rendered once off to the side; split into the ship cards and the cargo
function shxStorage(o,self,args){const keep=dockTab;let html='';shxIn=1;try{dockTab='storage';o.apply(self,args);if(dockTab==='storage')html=$('dBody').innerHTML}catch(e){console.error(e)}finally{shxIn=0;dockTab=keep}
  const d=document.createElement('div');d.innerHTML=html;const kids=[...d.children],ci=kids.findIndex(e=>e.classList.contains('h3')&&/^Cargo/.test(e.textContent));
  const ships=document.createElement('div'),cargo=document.createElement('div');kids.forEach((e,i)=>(ci>=0&&i>=ci?cargo:ships).appendChild(e));return{ships,cargo}}
{RDOCK_H.on(null,o=>function(){const P=S&&S.player,c=P&&P.docked?dockCtx():null;if(shxIn||!shxOK(c,P)||(dockTab!=='upg'&&dockTab!=='hgup'))return o.apply(this,arguments);
  const tab=dockTab,parts=shxStorage(o,this,arguments);dockTab=tab;const r=o.apply(this,arguments);const B=$('dBody');if(!B)return r;
  try{if(tab==='hgup'){B.innerHTML=`<p class="note" style="margin:0 0 12px">Every ship berthed here and the one you're flying, with its systems' grades. Upgrades use parts from your hold and this hangar; hover a button for its cost. Fit weapons and utilities on the Hangar view.</p>`;B.appendChild(parts.ships)}
    else{const L=[...B.childNodes],grid=document.createElement('div');grid.className='shxgrid';grid.style.cssText='display:flex;flex-direction:column;gap:18px';
      const left=document.createElement('div');left.innerHTML=shxBerths(P);const right=document.createElement('div');for(const n of L)right.appendChild(n);grid.appendChild(left);grid.appendChild(right);
      B.appendChild(grid);if(parts.cargo.children.length){parts.cargo.style.marginTop='18px';B.appendChild(parts.cargo)}}
    hgWords();const T=$('dTabs');if(T)for(const b of T.querySelectorAll('button[data-arg="upg"]:not(.mtab)'))if(b.firstChild&&b.firstChild.nodeType===3)b.firstChild.nodeValue='Hangar'}catch(e){console.error(e)}return r},'493_handover');}
// Training's Outfitting section names the views as they now are
try{const T=TRAIN.find(t=>t.t==='Outfitting');if(T){const s=T.steps;
  s[0].x=()=>`<b>Outfitting.</b> Your ship is its hull plus eight systems. Open the <b>Ship</b> tab (<kbd>${btTab('upg')}</kbd>): its <b>Hangar</b> view shows your ship's loadout beside the ships berthed here.`;
  s[4].x=()=>`<b>Hulls.</b> Open the <b>Hulls</b> view of the Ship tab.`;
  s[6].x=()=>`<b>The hangar.</b> Back on the <b>Hangar</b> view: ships you berth here wait for you, and the hangar's cargo, below, keeps goods. Move the Alloy Plate in your hold into the hangar (<b>Store 1</b>).`;
  s[6].ok=()=>!$('dock').hidden&&(dockTab==='upg'||dockTab==='storage')&&(S.player.vault.plate||0)>(S.training.v.p0||0)}}catch(e){console.error(e)}
// the loadout module labels the view "Loadout" on every render: at a hangar station it is the Hangar view
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(!shxIn&&P&&P.docked&&shxOK(dockCtx(),P)){const T=$('dTabs');if(T)for(const b of T.querySelectorAll('button[data-arg="upg"]:not(.mtab)'))if(b.firstChild&&b.firstChild.nodeType===3)b.firstChild.nodeValue='Hangar'}}catch(e){}return r},'493_handover');}
// ---- Upgrades: the upgrade shop (user, 27 Nov 2026: "do #2")
// For the ship you're flying: each system, what's installed, and every better grade you can get: on hand (Install), on this
// station's shelf (Buy and install, one step), or sold elsewhere (where, and the grade). Rating caps what you may install.
// Buying goes through the market's own buy and installing through R&D's own install, so prices, lots, Rating and the ledger are theirs.
function shxSysRows(c,P){const srcs=[P.cargo,c.storage||P.vault],cap=typeof gradeCap==='function'?gradeCap(P):5,mk=c.market||{};
  const ids=ITEM_ORDER.filter(id=>ITEMS[id]&&ITEMS[id].sys);let h='';
  for(const sl in SYS_LINES){if(!SLOT[sl])continue;if(sl==='drill'&&typeof blHull==='function'&&!blHull(P.cls))continue;if(sl==='payload'&&!pRack(P)&&!(CLASSES[P.cls].drones))continue;
    const t=P.tiers[sl]||1,m=(P.sysm||{})[sl],cur=ITEMS[rdGid(m?`sy_${m}_${sl}`:`sy_${sl}`,t)];
    const better=ids.filter(id=>ITEMS[id].sys===sl&&ITEMS[id].grade>t);
    const here=better.filter(id=>countIn(id,srcs)>0||(mk[id]||0)>0).sort((a,b)=>ITEMS[b].grade-ITEMS[a].grade);
    let far=null;if(!here.length){let best=0;for(const sid in S.stations){const R=S.stations[sid];if(!R||sid===S.player.sector)continue;const st=mkStock(R);for(const id of better)if((st[id]||0)>0&&ITEMS[id].grade>best){best=ITEMS[id].grade;far={id,at:R.name||DEF[sid]&&DEF[sid].name||sid}}}}
    h+=`<div style="border-top:1px solid var(--line);padding:8px 0"><div style="display:flex;gap:10px;align-items:baseline;flex-wrap:wrap"><b style="min-width:130px">${esc(SLOT[sl].name)}</b><span>${esc(cur?cur.name:SLOT[sl].name+' G'+t)}</span><span class="req ok">grade ${t}</span></div>`;
    if(here.length)h+=here.slice(0,4).map(id=>{const I=ITEMS[id],own=countIn(id,srcs),pr=(mk[id]||0)>0?mBuy(c,id):0,ok=I.grade<=cap,afford=own>0||P.credits>=pr;
      return`<div class="ldopt" style="margin:4px 0 0 140px">${gIcon(id,15)}<span style="flex:1;min-width:0">${esc(I.name)}<br><span class="mass" style="margin:0">grade ${I.grade}${I.maker&&MAKERS[I.maker]?' · '+esc(MAKERS[I.maker].name):''} · ${own?`${own} on hand`:`${mk[id]} on the shelf here`}${ok?'':` · needs Contractor Rating ${GRADE_RATING[I.grade]}`}</span></span><button class="btn sm${own?'':' pri'}" type="button" data-act="shxup" data-arg="${sl}:${id}" ${ok&&afford?'':'disabled'}>${own?'Install':`Buy and install · ${fmt(pr)} cr`}</button></div>`}).join('');
    else h+=`<div class="note" style="margin:4px 0 0 140px">${t>=5?'Top grade.':far?`Nothing better here. ${esc(ITEMS[far.id].name)} (grade ${ITEMS[far.id].grade}) is sold at ${esc(far.at)}.`:`No better ${esc(SLOT[sl].name.toLowerCase())} is on sale anywhere yet: makers raise grades through R&D.`}</div>`;
    h+='</div>'}return h}
function shxShop(c,P){return`<p class="note" style="margin:0 0 10px">Upgrades for the ship you're flying (${shxHN(P,P.cls)}). A better system is a higher grade from the maker that invented it: buy it here and it's installed at once; the one it replaces goes to your hangar to sell or fit elsewhere. Your Contractor Rating allows grade ${typeof gradeCap==='function'?gradeCap(P):5}. Weapons and utilities are fitted on the Hangar view.</p>`+shxSysRows(c,P)}
{DOCK_ACT.on(["shxup"],o=>function(act,arg){if(act!=='shxup')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}
  const[sl,id]=String(arg).split(':'),P=S.player,c=dockCtx(),I=ITEMS[id];if(!c||!I||I.sys!==sl){dockErr='That isn\'t a system for that slot.';return}
  const srcs=[P.cargo,c.storage||P.vault];let bought=0;if(countIn(id,srcs)<1){if(!((c.market||{})[id]>0)){dockErr='None on the shelf here now.';return}const cr=P.credits;o.call(this,'buy',id+':1');if(countIn(id,srcs)<1)return;bought=cr-P.credits}
  o.call(this,'sysfit',`${sl}:${id}`);if(bought&&String(dockErr).startsWith('✓'))dockErr=`✓ Bought for ${fmt(bought)} cr and installed: ${I.name}.`+String(dockErr).replace(/^✓[^.]*\./,'')},'493_handover');}
// the Upgrades view shows the shop (when R&D grades are on), then the grades of the ships berthed here
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(!shxIn&&dockTab==='hgup'&&P&&P.docked&&shxOK(dockCtx(),P)&&typeof rdOn==='function'&&rdOn()){const B=$('dBody'),c=dockCtx();
  const cards=[...B.querySelectorAll('.bayc')].filter(e=>!e.classList.contains('cur'));B.innerHTML=shxShop(c,P);
  if(cards.length){B.insertAdjacentHTML('beforeend','<div class="h3" style="margin-top:20px">Ships berthed here</div><p class="note" style="margin:0 0 8px">Their systems\' grades. Fly one to upgrade it.</p>');const d=document.createElement('div');d.className='hgbay';for(const e of cards){for(const b of e.querySelectorAll('.act'))b.remove();d.appendChild(e)}B.appendChild(d)}}}catch(e){console.error(e)}return r},'493_handover');}
// ---- each offer's pluses and minuses (user, 27 Nov 2026): the ship's stats with it installed against now, grade and maker
// trait together, worked out by the game's own stat code with the system swapped in for a moment
const SHX_K=['dmg','sCap','hull','maxSpd','thrust','turn','eCap','eRegen','shotCost','cargo','drill','reload'];
function shxDelta(P,sl,id){const I=ITEMS[id];if(!I)return[];const T0=P.tiers[sl],hadM=!!P.sysm,M=P.sysm=P.sysm||{},m0=M[sl],had=sl in M;
  const st=()=>{try{fitOf(P)}catch(e){}return shipStats(P.faction,P.cls,P.tiers,P.tune)};const a=st();let b=a,lk=0;
  try{P.tiers[sl]=I.grade;M[sl]=I.brand!=null?'bp'+I.brand:id==='sy_smug_cargo'?'smug':(I.maker||null);b=st();
    const t1=sysTr(M[sl],sl)||{},t0=had&&m0?sysTr(m0,sl)||{}:{};lk=(t1.lockT||0)-(t0.lockT||0)}
  finally{if(T0==null)delete P.tiers[sl];else P.tiers[sl]=T0;if(had)M[sl]=m0;else delete M[sl];if(!hadM)delete P.sysm}
  const L=[];for(const k of SHX_K){const x=+a[k],y=+b[k];if(!(x>0)||!isFinite(y)||Math.abs(y/x-1)<.005)continue;const d=y/x-1;L.push({k,d,good:(TR_GOOD[k]||1)*d>0,from:x,to:y})}
  if(Math.abs(lk)>=.005)L.push({k:'lockT',d:lk,good:(TR_GOOD.lockT||-1)*lk>0});return L.sort((p,q)=>(q.good-p.good)||Math.abs(q.d)-Math.abs(p.d))}
function shxDeltaHtml(L){if(!L.length)return'<span class="mass" style="margin:0">no change to your ship\'s numbers</span>';
  const nm=k=>TR_TXT[k]||({dmg:'damage',cargo:'cargo hold'})[k]||k,num=v=>v>=100?fmt(Math.round(v)):(Math.round(v*10)/10).toString();
  return L.map(x=>`<span style="display:inline-block;margin:3px 6px 0 0;padding:1px 7px;border-radius:4px;font-size:12px;border:1px solid ${x.good?'var(--good,#5fd38d)':'var(--danger,#ff7a7a)'};color:${x.good?'var(--good,#5fd38d)':'var(--danger,#ff7a7a)'}">${x.d>0?'+':'−'}${Math.round(Math.abs(x.d)*100)}% ${esc(nm(x.k))}${x.from!=null?` <span style="opacity:.75">${num(x.from)} → ${num(x.to)}</span>`:''}</span>`).join('')}
{const o=shxSysRows;shxSysRows=function(c,P){let h=o.apply(this,arguments);try{h=h.replace(/data-act="shxup" data-arg="([^"]+)"/g,'$&');
  const d=document.createElement('div');d.innerHTML=h;for(const b of d.querySelectorAll('[data-act="shxup"]')){const[sl,id]=b.dataset.arg.split(':'),row=b.closest('.ldopt'),txt=row&&row.querySelector('span[style*="flex:1"]');if(txt)txt.insertAdjacentHTML('beforeend','<br>'+shxDeltaHtml(shxDelta(P,sl,id)))}h=d.innerHTML}catch(e){console.error(e)}return h}}
