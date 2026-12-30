//@src persist/1160_hgcargo.js
// ============================================================ Hangar, Storage and part comparison (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "what hangar doesn't have a place that tells you your current cargo", then: "Remove all cargo and vault info from hangar
// create a new tab called storage and list all the cargo bays hold across the galaxy and your current storage. Also list current
// cargo in your hangar. Need to be able to compare fitted parts on what's improving and decreasing as compared to what's
// currently slotted as well."
//  - (24 Dec 2026, Matt: "This should be on the overview screen and the storage screen", "Not the Hangar": the card moved there, 2084_overview2.js.)
//  - Ship > Hangar (dockTab 'upg'): a "Your hold" card (tonnes used of capacity, each good, the bag's count) sits under the ship's layout (Matt: "Put underneath layout."); the
//    hangar's cargo table that 526_shipux.js put below the loadout is gone.
//  - Ship > Storage (dockTab 'storage', which 526 had folded into Hangar): this station's hold/hangar table (Store/Load, as
//    before), then "Across the galaxy": your hold, every hangar and outpost store you have goods in (jumps, tonnes, value,
//    contents) and the ships berthed elsewhere.
//    Each place you can ship from has the Overview's "Ship here" button (Matt, 30 Dec 2026: "This option should also be in storage");
//    it had gone with the old "Stored elsewhere" list. Same order ('shipv'), same fee.
//  - Every part offered for a slot (the slot's "Fit instead" list and "Your parts") says what changes against the part in that
//    slot now: its maker's traits and the grade it would lose (a swapped part goes in at grade 1), green for better, red for worse.
const HC={on:true};
function hcOK(){const P=S&&S.player;return HC.on&&P&&P.docked&&!S.unb&&!S.training}
function hcRows(o){return Object.keys(o||{}).filter(k=>o[k]>0&&ITEMS[k]).sort((a,b)=>mass(b)*o[b]-mass(a)*o[a]).map(k=>`<span>${gIcon(k,16)} ${esc(ITEMS[k].name)}</span><b>${fmt(o[k])} · ${fmt(Math.round(mass(k)*o[k]*10)/10)} t</b>`).join('')}
function hcCap(P){const p=W&&W.player;return p&&p.st&&p.st.cargo!=null?p.st.cargo:((typeof fitStats==='function'&&fitStats(P).cargo)||0)}
function hcT(m){return fmt(Math.round(m*10)/10)}
function hcHtml(P){const used=invMass(P.cargo||{});
  let h=`<div class="rcard" id="hcHold" style="margin:0 0 12px"><div class="h3" style="margin:0">Your hold · ${hcT(used)} / ${fmt(Math.round(hcCap(P)))} t</div>`;
  const rows=hcRows(P.cargo);h+=rows?`<div class="kv">${rows}</div>`:`<div class="note" style="margin:4px 0 0">The hold is empty.</div>`;
  try{const g=P.pg,n=g?((g.me||[]).length+(g.dr||[]).length):0;if(n)h+=`<div class="note" style="margin:6px 0 0">Bag: ${n} personal item${n===1?'':'s'} (no weight).</div>`}catch(e){}
  return h+`</div>`}
function hcList(o,n){const ks=Object.keys(o||{}).filter(k=>o[k]>0&&ITEMS[k]).sort((a,b)=>mass(b)*o[b]-mass(a)*o[a]);return ks.slice(0,n||8).map(k=>`${fmt(o[k])} ${esc(ITEMS[k].name)}`).join(', ')+(ks.length>(n||8)?`, and ${ks.length-(n||8)} more`:'')}
function hcShip(P,v){if(v.here)return'';let q=null;try{q=shipQuote(P,v.k)}catch(e){console.error(e)}if(!q||q.why)return'';const can=P.credits>=q.fee;
  return`<div class="act" style="justify-content:flex-end"><button class="btn sm" type="button" style="white-space:nowrap" data-act="shipv" data-arg="${esc(v.k)}" ${can?'':'disabled'} title="${can?`A freighter brings ${fmt(q.m)} t here (${q.j} jump${q.j===1?'':'s'}); it can be raided on the way`:'Not enough credits'}">Ship here · ${fmt(q.fee)} cr</button></div>`}
function hcGalaxy(P){let h=`<div class="h3" style="margin-top:18px">Across the galaxy</div><div class="tblw"><table class="t" id="hcAll"><thead><tr><th>Where</th><th class="r">Tonnes</th><th class="r">Value</th><th>What</th><th></th></tr></thead><tbody>`;
  const used=invMass(P.cargo||{});h+=`<tr><td><b>Your hold</b><span class="mass">the ship you fly · ${fmt(Math.round(hcCap(P)-used))} t free</span></td><td class="r num">${hcT(used)}</td><td class="r num">${fmt(Math.round(invValue(P.cargo||{})))}</td><td>${hcList(P.cargo)||'<span class="note">empty</span>'}</td><td></td></tr>`;
  let V=[];try{V=vaultList(P)}catch(e){}
  for(const v of V)h+=`<tr><td><b>${esc(vaultName(v.k))}</b><span class="mass">${v.here?'here':v.hops!=null?`${v.hops} jump${v.hops===1?'':'s'}`:'far'}${v.open===false?' · closed to you':''}${v.k.startsWith('o:')?' · outpost store':' · hangar'}</span></td><td class="r num">${hcT(v.m)}</td><td class="r num">${fmt(Math.round(v.val||0))}</td><td>${hcList(v.inv)||'<span class="note">empty</span>'}</td><td class="r">${hcShip(P,v)}</td></tr>`;
  h+=`</tbody></table></div>`;
  const far=(P.ships||[]).filter(x=>x.at);if(far.length)h+=`<div class="note" style="margin:8px 0 0">Ships berthed: ${far.map(x=>`${esc(((FAC(P.faction)||{hulls:{}}).hulls||{})[x.cls]||CLASSES[x.cls].name)} at ${esc(vaultName(x.at))}`).join(' · ')}.</div>`;
  return h}
// the Storage tab comes back at a hangar station
{const o=dockTabsX;dockTabsX=function(tabs,c,P){const r=o.apply(this,arguments);try{if(HC.on&&!S.unb&&!S.training&&typeof shxOK==='function'&&shxOK(c,P)&&!shxIn&&!tabs.some(t=>t[0]==='storage'))tabs.push(['storage','Storage'])}catch(e){console.error(e)}return r}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='tab'&&arg==='storage'&&hcOK()&&shxOK(dockCtx(),S.player)){dockTab='storage';dockErr='';renderDock();return}return o.apply(this,arguments)},'1160_hgcargo');}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!hcOK()||typeof shxIn!=='undefined'&&shxIn)return r;const P=S.player,c=dockCtx(),B=$('dBody');if(!B||!c)return r;
  if(dockTab==='upg'){const g=B.querySelector(':scope > .shxgrid');if(g)while(g.nextSibling)g.nextSibling.remove();hcCompare(B,P)}
  else if(dockTab==='storage'&&shxOK(c,P)){const kids=[...B.children],ci=kids.findIndex(e=>e.classList.contains('h3')&&/^Cargo/i.test(e.textContent));if(ci>0)kids.slice(0,ci).forEach(e=>e.remove());
    const h3=B.querySelector(':scope > .h3');if(h3&&/^Cargo/i.test(h3.textContent))h3.textContent=`Here at ${vaultName(P.vaultAt||P.sector)}`;
    for(const e of [...B.querySelectorAll('.h3')])if(/Stored elsewhere/i.test(e.textContent)){let n=e;while(n){const nx=n.nextSibling;n.remove();n=nx}break}
    if(!document.getElementById('hcAll'))B.insertAdjacentHTML('beforeend',hcGalaxy(P));
    const T=$('dTabs');if(T)for(const b of T.querySelectorAll('button[data-arg="storage"]:not(.mtab)'))if(b.firstChild&&b.firstChild.nodeType===3)b.firstChild.nodeValue='Storage'}
  }catch(e){console.error(e)}return r},'1160_hgcargo');}
// ---- part comparison
const HC_GR={gun:{dmg:.1},laser:{dmg:.1},missile:{mag:1},torpedo:{mag:1},charge:{mag:1},mlaser:{ml:.15},cargo:{cargo:.05},scanner:{scan:.2},dronec:{dh:.25,dd:.15},lrack:{mag:1}};
const HC_LOW=new Set(['e','lock']);
function hcEff(it,g){const I=ITEMS[it];if(!I)return{};const o={...(I.tr||{})},G=HC_GR[I.part]||{};for(const k in G)o[k]=(o[k]||0)+G[k]*((g||1)-1);return o}
function hcDiff(P,g,i,it){const F=fitOf(P),kind=(g==='w'?F.w:F.u)[i],I=ITEMS[it];if(!I)return'';
  if(!kind)return`<span style="color:var(--ok,#7ad9a7)">fills an empty slot</span>`;
  const cid=((g==='w'?F.wi:F.ui)||[])[i]||PART[kind],gr=((g==='w'?F.g:F.ug)[i])||1;
  if(I.part!==kind)return`<span style="color:#f0b24a">swaps your ${esc((WPN[kind]||UTIL[kind]).name.toLowerCase())} for a ${esc((WPN[I.part]||UTIL[I.part]).name.toLowerCase())}</span>${gr>1?` <span style="color:var(--danger,#ff7a7a)">· loses grade ${gr}</span>`:''}`;
  const a=hcEff(cid,gr),b=hcEff(it,1),ks=[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>TR_TXT[k]&&Math.abs((b[k]||0)-(a[k]||0))>1e-6);
  if(!ks.length)return`<span class="note" style="margin:0">no change against the part fitted now</span>`;
  return ks.map(k=>{const d=(b[k]||0)-(a[k]||0),good=HC_LOW.has(k)?d<0:d>0,txt=k==='mag'?`${d>0?'+':'−'}${Math.abs(Math.round(d))} ${TR_TXT[k]}`:`${d>0?'+':'−'}${Math.round(Math.abs(d)*100)}% ${TR_TXT[k]}`;
    return`<span style="color:${good?'var(--ok,#7ad9a7)':'var(--danger,#ff7a7a)'}">${good?'▲':'▼'} ${txt}</span>`}).join(' ')+(gr>1?` <span class="note" style="margin:0">(fitted part is grade ${gr}; a swap goes in at grade 1)</span>`:'')}
function hcCompare(B,P){for(const b of B.querySelectorAll('.ldopt button[data-act="fit"]')){const[g,i,it]=(b.dataset.arg||'').split(':');if(!it||!ITEMS[it]||b.closest('.ldopt').querySelector('.hccmp'))continue;
  const row=b.closest('.ldopt'),sp=row.querySelector('.mass');const d=document.createElement('div');d.className='hccmp';d.style.cssText='font-size:12px;margin-top:2px';d.innerHTML=hcDiff(P,g,+i,it);(sp?sp.parentNode:row).appendChild(d)}}
