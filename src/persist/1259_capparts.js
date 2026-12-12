// ==== Capital ships list their parts in Build & upgrade (Matt, 12 Dec 2026: "In the station bulid and upgrade menu it would help
// if for the capital ships I knew what parts need to be made and whats ready"; persistent test copy only)
// The Orbital Shipyard's section in Build & upgrade (1190_basebuild.js) showed three buttons and nothing about what each ship
// takes. Now each capital ship has its own block: the station level it needs, how many of its parts are ready, and a table of
// every part: how many it needs, how many are in the station's store and in your hold, and for each part still short how many
// are missing and how to get them: made on the station's Fabricate tab (your bases are a workshop and forge, 1061), with the
// recipe and how many you can make now from what's on hand, or bought and hauled in when it has no recipe. A ship in the slip
// shows its time left; a queued one shows how far it is funded. Shown even before you may lay capitals down (the capital right,
// 577), so you can gather the parts. Display only: nothing moves, the ledger is untouched.
function cpCan(k,srcs){const r=ITEMS[k]&&ITEMS[k].recipe;if(!r)return 0;let n=999;for(const i in r)if(r[i]>0)n=Math.min(n,Math.floor(countIn(i,srcs)/r[i]));return Math.max(0,n)}
function cpShort(k,srcs){const r=ITEMS[k]&&ITEMS[k].recipe;if(!r)return'';return Object.keys(r).filter(i=>countIn(i,srcs)<r[i]).map(i=>ITEMS[i]?ITEMS[i].name:i).join(', ')}
function cpRecipe(k){const r=ITEMS[k]&&ITEMS[k].recipe;return r?Object.keys(r).map(i=>`${r[i]} ${ITEMS[i]?ITEMS[i].name:i}`).join(', '):''}
function cpTable(P,R,cost){const srcs=[P.cargo,R.stock];let ready=0,n=0,rows='';
  for(const k of Object.keys(cost)){const need=cost[k],st=Math.floor((R.stock||{})[k]||0),hd=Math.floor((P.cargo||{})[k]||0),have=st+hd,ok=have>=need;n++;if(ok)ready++;
    let how;if(ok)how=`<span class="req ok">ready</span>`;
    else{const s=need-have;if(ITEMS[k]&&ITEMS[k].recipe){const m=cpCan(k,srcs);how=`<span class="req no">${s} missing</span> <span class="mass" style="margin:0">make on the Fabricate tab from ${esc(cpRecipe(k))} each · ${m?`${Math.min(m,s)===s?'enough on hand for all '+s:m+' can be made now'}`:`none can be made yet: short of ${esc(cpShort(k,srcs))}`}</span>`}
      else how=`<span class="req no">${s} missing</span> <span class="mass" style="margin:0">no recipe: buy it at a market and haul it in</span>`}
    rows+=`<tr><td>${gIcon?gIcon(k,14):''} ${esc(ITEMS[k]?ITEMS[k].name:k)}</td><td class="r num">${need}</td><td class="r num">${st}</td><td class="r num">${hd}</td><td>${how}</td></tr>`}
  return{ready,n,html:`<div class="tblw"><table class="t"><thead><tr><th>Part</th><th class="r">Needed</th><th class="r">Store</th><th class="r">Hold</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>`}}
bbCaps=function(P,R){if(!hasB(R,'yard'))return'';const srcs=[P.cargo,R.stock],right=typeof capRight!=='function'||capRight(P),lvl=staLvl(R),slips=bbSlips(R);
  let h=`<div class="h3" style="margin-top:18px">Capital ships · ${esc(STA.B.yard[0])}</div>`;
  h+=right?`<p class="note" style="margin:0 0 8px">Each ship's parts come from the station's store and your hold. Parts with a recipe are made on the Fabricate tab while docked here; a ship you can't pay for yet can be queued and is funded as parts come in.</p>`
    :`<p class="note" style="margin:0 0 8px">${esc(typeof CAP_RIGHT_MSG==='string'?CAP_RIGHT_MSG:'Capital ships need a declared faction.')} The parts each ship takes are listed so you can gather them now.</p>`;
  const L=[['esc','Escort','escbuild',3,escCost('player')],['dst','Destroyer','dstbuild',DST.lvl,dstCost('player')],['car','Carrier','frigbuild',5,carCostF('player')]];
  for(const[k,n,type,lv,cost]of L){const T=cpTable(P,R,cost),okL=lvl>=lv,sl=slips.find(e=>e.type===type),q=(P.pq||[]).find(x=>x.sid===R.sid&&x.kind===k),have=haveIn(cost,srcs);
    let btn='';if(sl)btn=`<span class="note" style="margin:0">in the slip: ${fmtT(Math.max(0,sl.until-S.T))}</span>`;else if(q)btn=`<span class="note" style="margin:0">queued${typeof pqBar==='function'&&typeof resProg==='function'?' '+pqBar(resProg(q)):''}</span>`;
    else if(right)btn=`<button class="btn sm${have&&okL?' pri':''}" type="button" data-co="capbld" data-arg="${R.sid}:${k}" ${okL&&(have||RES.on)?'':'disabled'}${okL&&!have&&RES.on?' title="Queue it: funded from this store as parts come in"':''}>${okL?(have?'Lay down':'Queue'):`Needs level ${lv}`}</button>`;
    h+=`<div class="bbcap" style="border-top:1px solid var(--line);padding:8px 0 4px"><div style="display:flex;gap:10px;align-items:center;margin:0 0 6px"><b style="flex:1">${n} <span class="mass" style="margin:0">station level ${lv}${okL?' ✓':` · this station is level ${lvl}`}</span></b><span class="req ${T.ready===T.n?'ok':'no'}">${T.ready} of ${T.n} parts ready</span>${btn}</div>${T.html}</div>`}
  return h};
// ---- the Manage tab reads the real Depot store again (found here, 12 Dec 2026): 1184_ownyard.js draws every dock screen at your
// own base with the Depot store lent to the Hangar (R.stock swapped for an empty scratch object while it draws), so Manage showed
// "store 0 t", every part as missing, and greyed out Upgrade to a Station and the building buttons. Manage has no Hangar on it, so
// it is drawn without the swap (OY.depth makes oyRun a pass-through).
{RDOCK_H.on(null,o=>function(){if(typeof OY==='object'&&typeof dockTab!=='undefined'&&dockTab==='manage'){OY.depth++;try{return o.apply(this,arguments)}finally{OY.depth--}}return o.apply(this,arguments)},'1259_capparts');}
