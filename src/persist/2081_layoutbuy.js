// ==== Ship on 2, Trade on 4, and buying parts straight into a slot of the ship's layout (Matt, 24 Dec 2026; persistent galaxy only)
// Matt: "Move Ship to number 2 in the station screen. Move trade to Number 4. In the ship layout you should be able to click on a
// part take it out, put one in from your parts, and also purchase one that the station has available for that slot."
//  1. The dock's Ship and Trade tabs swap places, and so keys: Overview 1, Ship 2, Jobs 3, Trade 4.
//  2. Ship → Hangar: a slot's panel has Take out, "Put in one of yours" and now "For sale here for this slot": everything this
//     station's market (or your own base's Makers' shelf) has that the slot takes, with its price and what it changes against the part
//     fitted now. Buy and fit does both in one press: the part it replaces goes to your hangar or store. The same for the ship's
//     systems and for a corvette's module sockets. The dots on the hull can be clicked as well as the names beside it.
//  3. What a part changes (hcDiff, 1160_hgcargo.js) counts the new part's own grade: a grade 3 part read as a grade 1 one.
// The buying is the market's own ('buy', 'buyfb', the shelf's 'pbsbuy') and the fitting the Loadout's own ('fit', 'sysfit', 'cvfit'), run
// one after the other for the pilot on the server, so prices, dues, sales books, Rating locks and the ledger are theirs.
{const s=DOCK_TOP.findIndex(g=>g[0]==='ship'),t=DOCK_TOP.findIndex(g=>g[0]==='trade');if(s>=0&&t>=0&&t<s)[DOCK_TOP[t],DOCK_TOP[s]]=[DOCK_TOP[s],DOCK_TOP[t]]}
// ---- what is for sale here for a slot. key: 'w:0' or 'u:0' (parts), 'sys:power' (a system), 'cv:0' (a corvette's socket)
function ldbFits(P,key){const[g,i]=key.split(':');
  if(g==='sys')return id=>ITEMS[id].sys===i&&!(i==='drill'&&!blHull(P.cls));
  if(g==='cv'){if(P.cls!=='corvette'||!cvSockets(P.faction))return()=>false;const F=cvFit(P.cvm);return id=>!!ITEMS[id].cvm&&ITEMS[id].cvm!==F[+i]&&!cvCanFit(F,+i,ITEMS[id].cvm)}
  const n=(g==='w'?fitOf(P).w:g==='u'?fitOf(P).u:[]).length;if(!(+i>=0&&+i<n))return()=>false;
  return id=>{const k=ITEMS[id].part;if(!k)return false;return g==='w'?!!WPN[k]&&wpnOK(P.cls,k,+i):!!UTIL[k]&&utilOK(P.cls,k)&&!(k==='land'&&ecBig(P.cls))}}
// the part in the slot now, as the item it would come out as
function ldbCur(P,key){const[g,i]=key.split(':');if(g==='sys'){const t=(P.tiers||{})[i]||1,m=(P.sysm||{})[i];return rdGid(m?`sy_${m}_${i}`:`sy_${i}`,t)}if(g==='cv')return null;
  const F=fitOf(P),k=(g==='w'?F.w:F.u)[+i];return k?rdGid(((g==='w'?F.wi:F.ui)||[])[+i]||PART[k],((g==='w'?F.g:F.ug)||[])[+i]||1):null}
// one offer: {id, n on the shelf, cr, via: the dock action that buys it}
function ldbOffer(c,P,id){const I=ITEMS[id];if(!I)return null;
  if(I.part==='claim')return I.fb&&fbSold(c,P).includes(I.fb)?{id,n:(c.market||{})[id]||0,cr:CLAIM_PRICE,via:['buyfb',I.fb]}:null;
  const n=(c.market||{})[id]||0;if(n>0&&!MUNITIONS.has(id)&&!(FP_ONLY.has(id)&&c.owner!=='neutral'))return{id,n,cr:rtBuy(c,id,mBuy(c,id)),via:['buy',id+':1']};
  const R=P.docked==='station'&&S.stations[P.sector];if(PBS.on&&R&&pbsMine(R,P)&&(R.mkc||{})[id]>0)return{id,n:R.mkc[id],cr:pbsPay(R,id,P),via:['pbsbuy',id]};return null}
function ldbOffers(c,P,key){if(!c||!P)return[];const ok=ldbFits(P,key),cur=ldbCur(P,key),k0=cur&&ITEMS[cur]&&ITEMS[cur].part,L=[];
  for(const id of ITEM_ORDER)if(ITEMS[id]&&id!==cur&&ok(id)){const o=ldbOffer(c,P,id);if(o)L.push(o)}
  // (Matt, 25 Dec 2026: "This list should sort as highest grade listed first") the grade first, whatever the kind or the Rating it needs;
  // in a grade, what you can fit, then the kind fitted now, then the other kinds, then the cheapest
  const kind=x=>ITEMS[x.id].part||'';return L.sort((a,b)=>ldbGrade(b.id)-ldbGrade(a.id)||(rlLocked(P,a.id)-rlLocked(P,b.id))||((kind(b)===k0)-(kind(a)===k0))||kind(a).localeCompare(kind(b))||a.cr-b.cr)}
function ldbGrade(id){return SG_PT.has(id)||sgStd(id)&&(ITEMS[id].grade||1)===1&&!ITEMS[id].sys?0:ITEMS[id].grade||1}
// what a part for sale brings: against the same kind fitted now, or its own bonuses in an empty slot or in place of another kind
function ldbGain(P,g,i,id){if(g==='sys')return shxDeltaHtml(shxDelta(P,i,id));const F=fitOf(P),kind=(g==='w'?F.w:F.u)[+i],I=ITEMS[id];
  if(kind===I.part)return hcDiff(P,g,+i,id).replace(/ ?<span style="[^"]*">[▲▼] grade \d → \d<\/span>/,'')||'<span class="note" style="margin:0">no change against the part fitted now</span>';
  const e=hcEff(id,I.grade||1),h=Object.keys(e).filter(k=>TR_TXT[k]&&Math.abs(e[k])>1e-6).map(k=>{const good=HC_LOW.has(k)?e[k]<0:e[k]>0;
    return`<span style="color:${good?'var(--ok,#7ad9a7)':'var(--danger,#ff7a7a)'}">${good?'▲':'▼'} ${e[k]>0?'+':'−'}${k==='mag'?Math.abs(Math.round(e[k])):Math.round(Math.abs(e[k])*100)+'%'} ${TR_TXT[k]}</span>`}).join(' ');
  return h+(kind?`${h?'<br>':''}<span style="color:#f0b24a">replaces your ${esc((WPN[kind]||UTIL[kind]).name.toLowerCase())}</span>`:h?'':'<span class="note" style="margin:0">no bonuses</span>')}
// ---- buy one and put it in
function ldbBuy(c,P,arg){const[g,i,id]=String(arg).split(':'),key=g+':'+i,I=ITEMS[id];if(!P.docked||!c||!I||!ldbFits(P,key)(id))return'That part doesn\'t fit that slot.';
  if(g!=='cv'&&rlLocked(P,id))return`The ${I.name} needs Contractor Rating ${rlNeed(rlGrade(id))} to fit (you're ${ratingOf(P)}): not bought.`;
  const of=ldbOffer(c,P,id);if(!of)return`No ${I.name} for sale here now.`;if((P.credits||0)<of.cr)return`The ${I.name} costs ${fmt(of.cr)} cr; you have ${fmt(P.credits||0)} cr.`;
  const srcs=[P.cargo,c.storage||P.vault],n0=countIn(id,srcs),cr0=P.credits;dockErr='';dockAction(of.via[0],of.via[1]);
  if(countIn(id,srcs)<=n0)return String(dockErr||'')||`The ${I.name} could not be bought.`;
  const paid=cr0-P.credits;dockErr='';if(g==='sys')dockAction('sysfit',`${i}:${id}`);else if(g==='cv')dockAction('cvfit',`${i}:${I.cvm}`);else dockAction('fit',`${key}:${id}`);
  const m=String(dockErr||'');if(!m.startsWith('✓'))return`Bought the ${I.name} for ${fmt(paid)} cr, but it isn't fitted: ${m||'the slot would not take it.'} You have it with your parts.`;
  try{stEv(P,'ok:ldbuy');if(g==='sys')stEv(P,'ok:shxup')}catch(e){}
  return`✓ Bought for ${fmt(paid)} cr. ${m.slice(2)}`}
DOCK_ACT.on(['ldbuy'],o=>function(act,arg){if(act!=='ldbuy')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});dockErr='Working…';return}
  dockErr=ldbBuy(dockCtx(),S.player,arg)},'2081_layoutbuy');
// ---- what a part changes, at the grade it goes in at
{const o=hcDiff;hcDiff=function(P,g,i,it){const F=fitOf(P),kind=(g==='w'?F.w:F.u)[i],I=ITEMS[it];if(!rdOn()||!I||!kind)return o.apply(this,arguments);
  const cid=((g==='w'?F.wi:F.ui)||[])[i]||PART[kind],gr=((g==='w'?F.g:F.ug)||[])[i]||1,gn=I.grade||1,g0=gr===1&&sgStd(cid)?0:gr,g1=gn===1&&sgStd(it)?0:gn,gt=g1===g0?'':` <span style="color:${g1>g0?'var(--ok,#7ad9a7)':'var(--danger,#ff7a7a)'}">${g1>g0?'▲':'▼'} grade ${g0} → ${g1}</span>`;
  if(I.part!==kind)return`<span style="color:#f0b24a">swaps your ${esc((WPN[kind]||UTIL[kind]).name.toLowerCase())} for a ${esc((WPN[I.part]||UTIL[I.part]).name.toLowerCase())}</span>`+gt;
  const a=hcEff(ITEMS[cid]&&ITEMS[cid].base||cid,gr),b=hcEff(it,gn),ks=[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>TR_TXT[k]&&Math.abs((b[k]||0)-(a[k]||0))>1e-6);
  if(!ks.length)return gt||'<span class="note" style="margin:0">no change against the part fitted now</span>';
  return ks.map(k=>{const d=(b[k]||0)-(a[k]||0),good=HC_LOW.has(k)?d<0:d>0,n=k==='mag'?Math.abs(Math.round(d)):Math.round(Math.abs(d)*100)+'%';
    return`<span style="color:${good?'var(--ok,#7ad9a7)':'var(--danger,#ff7a7a)'}">${good?'▲':'▼'} ${d>0?'+':'−'}${n} ${TR_TXT[k]}</span>`}).join(' ')+gt}}
// ---- the panel
function ldbWhere(c,P){return c.market?'this station':PBS.on&&P.docked==='station'&&pbsMine(S.stations[P.sector],P)?'the Makers\' shelf here':''}
function ldbShop(c,P,key){const L=ldbOffers(c,P,key),w=ldbWhere(c,P),[g,i]=key.split(':');
  let h=`<div class="lbshop"><div class="lab" style="margin-top:14px">For sale here for this slot${L.length?` · ${L.length}`:''}</div>`;
  if(!L.length)return h+`<div class="note" style="margin:4px 0 0">${w?`Nothing for this slot on sale at ${w} now.`:'This dock sells no parts.'}</div></div>`;
  for(const x of L){const I=ITEMS[x.id],lock=rlLocked(P,x.id),poor=(P.credits||0)<x.cr;
    h+=`<div class="ldopt" title="${esc(I.trTxt||'')}">${gIcon(x.id,15)}<span style="flex:1;min-width:0"><span>${esc(I.name)}</span><br><span class="ldbgr"><b>Grade ${ldbGrade(x.id)}</b> · ${x.n>0?`${x.n} in stock`:'made to order'}${lock?' · '+rlTag(rlGrade(x.id),P):''}</span><div class="lbcmp">${ldbGain(P,g,i,x.id)}</div></span>`+
      `<button class="btn sm pri" type="button" data-act="ldbuy" data-arg="${key}:${x.id}" ${lock||poor?'disabled':''} title="${lock?'Your Contractor Rating is too low to fit it':poor?'Not enough credits':'Buy it and put it in this slot'}">Buy and fit<br>${fmt(x.cr)} cr</button></div>`}
  return h+'</div>'}
{const o=ldSlotHtml;ldSlotHtml=function(c,P,g,i){let h=o.apply(this,arguments);try{if(!rdOn())return h;
  h=h.replace('Fit instead · from your hold and hangar','Put in one of yours').replace(/No other parts for this slot in your hold or hangar\.( Buy parts on the Market, then fit them here\.)?/,'You have no other part for this slot in your hold or hangar.')+ldbShop(c,P,`${g}:${i}`)}catch(e){console.error(e)}return h}}
{const o=rdSysHtml;rdSysHtml=function(c,P,sl){let h=o.apply(this,arguments);try{
  const d=document.createElement('div');d.innerHTML=h;for(const b of d.querySelectorAll('[data-act="sysfit"]')){const t=b.closest('.ldopt').querySelector('.mass');if(t)t.insertAdjacentHTML('afterend',`<div class="lbcmp">${shxDeltaHtml(shxDelta(P,sl,b.dataset.arg.split(':')[1]))}</div>`)}
  const f=d.querySelector('.ldopt');if(f)f.insertAdjacentHTML('beforebegin','<div class="lab" style="margin-top:12px">Put in one of yours</div>');
  const e=d.querySelector('.empty');if(e)e.outerHTML=`<div class="note" style="margin:12px 0 0">You have no other ${esc(SLOT[sl].name.toLowerCase())} in your hold or hangar.</div>`;
  h=d.innerHTML+ldbShop(c,P,'sys:'+sl)}catch(e){console.error(e)}return h}}
{const o=ldPartsHtml;ldPartsHtml=function(){return o.apply(this,arguments).replace(/Pick a slot on the ship to see its part[^<]*/,'Click any part or system on the ship to take it out, put in another of yours, or buy one this station sells for that slot.').replace(' Buy parts on the Market (Trade), then fit them here.','')}}
// a corvette's sockets: the modules this market sells, one press to buy and fit
// (Matt, 23 Dec 2026: "Remove the Fitting, moving etc line") the paragraph under Corvette modules is gone; a second Intel or Stealth
// Suite is still refused with "One Intel Suite to a ship." (cvCanFit)
{const o=cvFitHtml;cvFitHtml=function(){return o.apply(this,arguments).replace(/<p class="note cvf-note">Fitting, moving and removing[^<]*<\/p>/,'')}}
// (the picks, for these and for the sockets' own Fit and Swap, are kept here by socket: 1505_formkeep.js puts a dropdown's pick back
// after a redraw without telling its button, which then held the first module in the list, not the one showing)
const LDB_PICK={};
function ldbPick(s,b,key,set){if(LDB_PICK[key]&&[...s.options].some(o=>o.value===LDB_PICK[key]))s.value=LDB_PICK[key];set();s.addEventListener('change',()=>{LDB_PICK[key]=s.value;set()})}
function ldbSockets(c,P,B){const E=B.querySelectorAll('.cvfit .cvsk');if(!E.length)return;let any=0;
  for(const b of B.querySelectorAll('.cvfit [data-cvsel]')){const i=b.dataset.cvsel,s=B.querySelector(`.cvsel[data-i="${i}"]`);if(s)ldbPick(s,b,'own'+i,()=>{b.dataset.arg=i+':'+s.value})}
  E.forEach((el,i)=>{const L=ldbOffers(c,P,'cv:'+i),a=el.querySelector('.cvsk-a');if(!L.length||!a||a.querySelector('.lbcv'))return;any=1;
    const d=document.createElement('div');d.className='cvsk-row lbcv';d.innerHTML=`<span class="cvsk-l">Buy here</span><select class="cvsel" aria-label="Module to buy for socket ${i+1}">${L.map(x=>`<option value="${x.id}">${esc(ITEMS[x.id].name)}</option>`).join('')}</select><button class="btn sm pri" type="button" data-act="ldbuy" title="Buy it and put it in this socket"></button>`;
    a.appendChild(d);const s=d.querySelector('select'),b=d.querySelector('button');ldbPick(s,b,'buy'+i,()=>{const x=L.find(y=>y.id===s.value)||L[0];b.dataset.arg=`cv:${i}:${x.id}`;b.textContent=`Buy and fit · ${fmt(x.cr)} cr`;b.disabled=(P.credits||0)<x.cr})});
  if(any)for(const n of B.querySelectorAll('.cvfit .cvf-note'))if(/^No spare modules/.test(n.textContent))n.remove()}
// the dots on the hull pick their slot too (the drawing's circles are in the order of the names, less the whole-hull systems)
function ldbDots(B){const map=B.querySelector('.ldmap'),D=map?[...map.querySelectorAll('svg circle')]:[];if(!D.length)return;
  const K=[...map.querySelectorAll('.ldslot')].map(b=>b.dataset.arg).filter(k=>!(k.startsWith('sys:')&&LD_SYS_FREE.has(k.slice(4))));if(K.length!==D.length)return;
  // each takes clicks half-way to its nearest neighbour, so close dots (the drive's and the utility's) don't cover each other
  const at=D.map(d=>[+d.getAttribute('cx'),+d.getAttribute('cy')]),rad=i=>clamp(Math.min(...at.map((q,j)=>j===i?99:Math.hypot(q[0]-at[i][0],q[1]-at[i][1])))/2,4,11);
  D.forEach((d,i)=>{const t=d.cloneNode();t.setAttribute('r',rad(i));t.setAttribute('fill','transparent');t.setAttribute('class','lbdot');t.dataset.act='ldsel';t.dataset.arg=K[i];d.parentNode.appendChild(t)})}
RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(dockTab!=='upg'||!P||S.unb||S.training||!rdOn())return r;const B=$('dBody'),c=dockCtx();if(B&&c){ldbDots(B);if(P.cls==='corvette')ldbSockets(c,P,B)}}catch(e){console.error(e)}return r},'2081_layoutbuy');
try{const st=document.createElement('style');st.id='layoutBuy';st.textContent=`.ldslot:hover{background:rgba(89,199,255,.1);border-bottom-color:#59c7ff}.lbdot{cursor:pointer;pointer-events:all}.lbdot:hover{stroke:#59c7ff;stroke-width:1.5}
.lbcmp{font-size:12px;margin-top:2px}.ldbgr{font-size:12px;color:var(--ink,#dfe9f5)}.ldbgr b{color:#f2b84b}.lbshop .ldopt .btn{flex:none;text-align:center;line-height:1.3}`;document.head.appendChild(st)}catch(e){console.error(e)}
// ---- the storyline: Act II's system step counts a system bought from the layout too, and a step for the layout itself
try{const A=ACTS.find(a=>a.n===2),i=A?A.steps.findIndex(s=>s[0]==='ii_upg'):-1;
  if(i>=0&&!A.steps.some(s=>s[0]==='ii_layout'))A.steps.splice(i+1,0,['ii_layout','Buy a part straight into a slot of your ship\'s layout (Ship → Hangar)',300,P=>stCt(P,'ok:ldbuy')>=1]);
  A2_HOW.ii_layout=()=>['Docked at a station that sells parts: open Ship (key 2), click any part or system on the ship\'s layout, and press Buy and fit on one under "For sale here for this slot". Counts on the purchase.','']}catch(e){console.error(e)}
