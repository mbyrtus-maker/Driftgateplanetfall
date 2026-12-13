//@src persist/1508_coltrans.js
// ============================================================ Transfer between your base and your colony in the same system (Matt, 13 Dec 2026; persistent galaxy only)
// Matt: "If you own a depot or station and also a colony in the same sector, need a 'transfer' screen so you can move goods back
// and forth 'teleport' between them." An exception to the economy rule (no ship carries them), agreed by Matt in that message;
// written in CLAUDE.md.
//  - Dock at your Depot or Station, or land at your colony: when the other one is yours and in the same system, Trade → Transfer
//    lists every good in either store (the base's Depot store, the colony's store), with an amount box and "To colony" /
//    "To base" for each, and "Send the colony's output to the base" (everything it holds beyond what it needs).
//  - The amount box keeps what you type until you press its row's button (1505_formkeep.js; the box is a Fabricate box, so the
//    game's keys ignore your typing and Enter sends it to the colony).
//  - The server moves the goods ('xfer' dock action, which a guest's click sends like any dock action): only between a base and
//    a colony that are both yours, in the same system, while you are docked at one of them; never more than the store holds. The
//    goods leave one store and arrive in the other in the same tick, so the ledger stays exact.
const CX={on:true};
function cxKey(P){return pkeyOf(P)}
function cxColMine(c,P){return!!c&&c.owner==='player'&&String(c.pid||'me')===String(cxKey(P))}
function cxBaseMine(B,P){return!!B&&B.owner==='player'&&B.kind==='depot'&&String(B.pid||'me')===String(cxKey(P))}
// the pairs this pilot can move between from where they are docked: [{B,c}]
function cxPairs(P){if(!CX.on||!P||!S||S.unb||S.training)return[];const L=[];
  if(P.docked==='col'){const c=coById(P.colId);if(!cxColMine(c,P))return L;for(const B of myDepots(P))if(B.sid===c.sid)L.push({B,c});return L}
  if(P.docked==='station'){const B=S.stations&&S.stations[P.sector];if(!cxBaseMine(B,P))return L;for(const c of S.cols||[])if(c.sid===B.sid&&cxColMine(c,P))L.push({B,c})}
  return L}
let cxSel='';
function cxPick(P){const L=cxPairs(P);return L.find(x=>x.B.sid+':'+x.c.id===cxSel)||L[0]||null}
function cxGoods(B,c){const a=storeOf(B)||{},b=c.store||{},ks=new Set();for(const k in a)if(a[k]>0&&ITEMS[k])ks.add(k);for(const k in b)if(b[k]>0&&ITEMS[k])ks.add(k);
  const ix=k=>{const i=ITEM_ORDER.indexOf(k);return i<0?999:i};return[...ks].sort((x,y)=>ix(x)-ix(y)||ITEMS[x].name.localeCompare(ITEMS[y].name))}
// what the colony holds beyond its needs (its output)
function cxSpare(c){const need=new Set(coNeeds(c)),o={};for(const k in c.store||{}){const n=Math.floor(c.store[k]||0);if(n>0&&ITEMS[k]&&!need.has(k))o[k]=n}return o}
const CX_INP='width:64px;padding:3px 4px;margin-right:4px;background:rgba(0,0,0,.35);color:inherit;border:1px solid rgba(255,255,255,.25);border-radius:4px;font:inherit';
function cxHtml(P){const L=cxPairs(P),x=cxPick(P);if(!x)return`<p class="note">Transfer moves goods between your base and your colony in the same system. You have no pair here.</p>`;
  const{B,c}=x,st=storeOf(B)||{},cs=c.store||{},need=new Set(coNeeds(c)),arg=B.sid+':'+c.id;
  let h=`<p class="note" style="margin:0 0 10px">Goods move at once between <b>${esc(B.name)}</b>'s Depot store and <b>${esc(c.name)}</b>'s store (both yours, in ${esc(DEF[c.sid]?DEF[c.sid].name:c.sid)}). Nothing has to fly. The colony eats from its store, so leave it what it needs.</p>`;
  if(L.length>1)h+=`<div class="act" style="flex-wrap:wrap;margin:0 0 10px">${L.map(y=>{const k=y.B.sid+':'+y.c.id;return`<button class="btn sm${k===arg?' pri':''}" type="button" data-act="xferp" data-arg="${k}">${esc(y.c.name)}</button>`}).join('')}</div>`;
  const ks=cxGoods(B,c);
  if(!ks.length)h+=`<p class="note">Both stores are empty.</p>`;
  else{h+=`<div class="tblw"><table class="t" id="cxTbl"><thead><tr><th>Good</th><th class="r">${esc(B.name)}</th><th class="r">${esc(c.name)}</th><th>Move</th></tr></thead><tbody>`;
    for(const k of ks){const a=Math.floor(st[k]||0),b=Math.floor(cs[k]||0),mx=Math.max(1,a,b);
      let hr='';if(need.has(k)){try{const r=coRate(c,k);hr=r>0?` <span class="mass">colony uses ${r.toFixed(1)}/h${b>0?` · ${(b/r).toFixed(1)} h left`:''}</span>`:''}catch(e){}}
      h+=`<tr id="cxr_${k}"><td class="iname">${gIcon(k,16)} ${esc(ITEMS[k].name)}${hr}</td><td class="r num">${fmt(a)}</td><td class="r num">${fmt(b)}</td><td style="white-space:nowrap">`+
        `<input type="number" class="fabq" data-xq="${k}" min="1" max="${mx}" value="${Math.min(mx,Math.max(1,a||b))}" style="${CX_INP}" aria-label="How many ${esc(ITEMS[k].name)} to move">`+
        `<button class="btn sm" type="button" data-act="xfer" data-arg="c:${arg}:${k}" ${a?'':'disabled'} title="From ${esc(B.name)} to ${esc(c.name)}">To colony</button> `+
        `<button class="btn sm" type="button" data-act="xfer" data-arg="b:${arg}:${k}" ${b?'':'disabled'} title="From ${esc(c.name)} to ${esc(B.name)}">To base</button></td></tr>`}
    h+=`</tbody></table></div>`}
  const sp=cxSpare(c),sn=Object.keys(sp);
  h+=`<div class="act" style="margin-top:10px"><button class="btn" type="button" data-act="xfer" data-arg="o:${arg}:all" ${sn.length?'':'disabled'}>Send the colony's output to the base${sn.length?` (${sn.map(k=>`${fmt(sp[k])} ${esc(ITEMS[k].name)}`).join(', ')})`:''}</button></div>`;
  return h}
// ---- the move (on the server, inside runAs for a guest)
function cxMove(P,dir,bid,cid,k,n){const B=S.stations&&S.stations[bid],c=(S.cols||[]).find(x=>String(x.id)===String(cid));
  if(!cxBaseMine(B,P))return'That base is not yours.';if(!cxColMine(c,P))return'That colony is not yours.';if(B.sid!==c.sid)return'The base and the colony are not in the same system.';
  if(!cxPairs(P).some(x=>x.B===B&&x.c===c))return'Dock at the base or land at the colony to move goods between them.';
  const st=storeOf(B),cs=c.store=c.store||{};
  if(dir==='o'){const sp=cxSpare(c),ks=Object.keys(sp);if(!ks.length)return'The colony holds nothing beyond its needs.';
    for(const g of ks){const m=inv.take(cs,g,sp[g]);inv.add(st,g,m)}return`✓ Sent ${ks.map(g=>`${fmt(sp[g])} ${ITEMS[g].name}`).join(', ')} from ${c.name} to ${B.name}.`}
  if(!ITEMS[k])return'Nothing to move.';n=Math.floor(+n||0);if(!(n>=1))return'Choose how many to move.';
  const from=dir==='c'?st:cs,to=dir==='c'?cs:st,have=Math.floor(from[k]||0);if(have<1)return`${dir==='c'?B.name:c.name} has no ${ITEMS[k].name}.`;
  const m=inv.take(from,k,Math.min(n,have));inv.add(to,k,m);
  return`✓ Moved ${fmt(m)} ${ITEMS[k].name} from ${dir==='c'?B.name:c.name} to ${dir==='c'?c.name:B.name}.`}
DOCK_ACT.on(['xfer'],o=>function(act,arg){if(act!=='xfer')return o.apply(this,arguments);const[dir,bid,cid,k,n]=String(arg||'').split(':');
  if(!['b','c','o'].includes(dir)){dockErr='Nothing to move.';return}dockErr=cxMove(S.player,dir,bid,cid,k,n)},'1508_coltrans');
// ---- the screen: Trade → Transfer at the base and at the colony
{const g=DOCK_TOP.find(x=>x[0]==='trade');if(g&&!g[2].includes('xfer'))g[2].push('xfer')}
{const o=dockTabsX;dockTabsX=function(tabs,c,P){const r=o.apply(this,arguments);try{if(cxPairs(P).length&&!tabs.some(t=>t[0]==='xfer'))tabs.push(['xfer','Transfer'])}catch(e){console.error(e)}return r}}
RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(dockTab==='xfer'&&S&&S.player){const B=$('dBody');if(B)B.innerHTML=cxHtml(S.player)}}catch(e){console.error(e)}return r},'1508_coltrans');
// the click carries the row's amount; choosing the colony (two in one system) is the screen's own
DOCKCLICK_H.on(null,o=>function(act,arg){
  if(act==='xferp'){cxSel=String(arg||'');dockErr='';renderDock();return}
  if(act==='xfer'){const p=String(arg||'').split(':');if(p[0]!=='o'){const i=document.querySelector(`#dBody input[data-xq="${p[3]}"]`),n=Math.max(1,parseInt(i&&i.value,10)||1);arg=p.slice(0,4).join(':')+':'+n}}
  return o.call(this,act,arg)},'1508_coltrans');
