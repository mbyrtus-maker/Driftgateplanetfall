//@src persist/1133_pgoods.js
// ============================================================ Walk-around adventures: bags, personal goods, curio brokers (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "the drone should have an inventory and I have an inventory when on foot, you can access it via a key you assign. Items can
// be dropped kept or shuffled. They have a random size and take up bag space. None of them weighs even 1t, its all personal goods
// they all fit in whatever ship a player is flying. You can take them back to the black market or a bazaar broker to deal or pawn
// them off." "Remove all heavy salvage and create a market for credits of random items found in a cache. Some of the items can be
// used to improve your on foot gear or drone." "For walk around adventures only."
//  - Bags: yours is PGD.me (6 x 4 squares); your drone's 4 wide and 2 deep for each storage slot it has (none without a drone). The
//    bag key (I unless you set another, from the bag itself) opens both on foot; click an item, then a square, to move it (between
//    bags too); Rotate, Drop, and Fit (a part). Outside an adventure the same key shows your personal effects aboard.
//  - Caches in a wreck or ruin walk hold personal goods (seeded by the site and the cache, each pilot their own: once taken by you,
//    gone for you) and the site's weightless finds (artifacts, blueprints, logs). Heavy salvage (plate, ore, cores, relic parts)
//    is no longer in any cache: it stays in the site for a mining laser.
//  - Every item has a random size (1x1 to 2x3) and weighs nothing. Leaving the way in, personal goods become personal effects
//    aboard (no hold space, any ship); artifacts, blueprints and logs go into your hold (all weightless). Going down drops it all
//    back where it came from.
//  - Parts (firing pins, springs, heat sinks, cell clips, coolant loops, drone plating, drone tuning chips, armour patches) fit
//    the next upgrade level of your current weapon or drone (up to the usual top), or repair your armour.
//  - Selling: a lawless place's back-room dealer buys at full value; a Curio broker in a freeport's or a power's capital's bazaar
//    buys at 70%, or pawns at 40% (redeem it there within a day for 50%). Credits come from the buyer's owner's treasury.
//  ECONOMY: personal goods and parts are made from nothing (Matt's direction, written in CLAUDE.md as an exception, 12 Dec 2026);
//  no raws are in them, so the ledger never sees them, and every credit moves exactly.
const PGD={me:[6,4],drW:4,drH:2,cell:34,shapes:[[1,1],[1,2],[2,1],[2,2],[1,3],[2,3]],wts:[5,3,3,2,1,1],partP:.3,
  black:1,curio:.7,pawn:.4,redeem:.5,pawnT:86400,vi:6};
const PG_IT={compass:['Brass compass',220],locket:['Holo-locket',380],tags:['Bundle of crew tags',150],ring:['Signet ring',600],figure:['Jade figurine',900],
  chip:['Data chip',300],drive:['Encrypted drive',1100],scarf:['Silk scarf',180],medal:['Medal case',520],musicbox:['Music box',700],scroll:['Star-map scroll',820],
  gems:['Gem pouch',1500],bowl:['Ceramic bowl',260],watch:['Officer\'s watch',750],flask:['Engraved flask',340],
  pin:['Firing-pin set',520,'wu','dmg'],spring:['Cycler spring',520,'wu','rof'],fins:['Heat-sink fins',480,'wu','heat'],clip:['Cell clip',450,'wu','cell'],loop:['Coolant loop',480,'wu','cool'],
  dplate:['Drone plating',560,'du','plate'],dchip:['Drone tuning chip',620,'du','up'],apatch:['Armour patch',400,'rep','']};
const PG_TR=Object.keys(PG_IT).filter(k=>!PG_IT[k][2]),PG_PT=Object.keys(PG_IT).filter(k=>PG_IT[k][2]);
let PGSEL=null;
function pgName(e){return e.src?(ITEMS[e.k]?ITEMS[e.k].name:e.k):(PG_IT[e.k]?PG_IT[e.k][0]:e.k)}
function pgPart(e){return!e.src&&PG_IT[e.k]&&PG_IT[e.k][2]}
function pgOf(P){if(!P.pg||typeof P.pg!=='object')P.pg={me:[],dr:[]};if(!Array.isArray(P.pg.me))P.pg.me=[];if(!Array.isArray(P.pg.dr))P.pg.dr=[];if(!Array.isArray(P.pfx))P.pfx=[];return P.pg}
function pgDrStore(P){const F=P&&P.foot;return F&&F.drone&&F.drone!=='none'&&BRD.drones[F.drone]?(BRD.drones[F.drone].store||1):0}
function pgDims(P,g){if(g==='me')return PGD.me;const s=pgDrStore(P);return[s?PGD.drW:0,PGD.drH*s]}
function pgFree(L,D,w,h,x,y,ign){if(x<0||y<0||x+w>D[0]||y+h>D[1])return false;for(const e of L){if(e===ign)continue;if(x<e.x+e.w&&e.x<x+w&&y<e.y+e.h&&e.y<y+h)return false}return true}
function pgPlace(P,e){const B=pgOf(P);for(const g of['me','dr']){const D=pgDims(P,g);for(const[w,h]of[[e.w,e.h],[e.h,e.w]])for(let y=0;y<D[1];y++)for(let x=0;x<D[0];x++)if(pgFree(B[g],D,w,h,x,y)){e.w=w;e.h=h;e.x=x;e.y=y;B[g].push(e);return true}}return false}
function pgFind(P,id){const B=pgOf(P);for(const g of['me','dr']){const i=B[g].findIndex(e=>e.id===id);if(i>=0)return{g,i,e:B[g][i]}}const i=P.pfx.findIndex(e=>e.id===id);return i>=0?{g:'fx',i,e:P.pfx[i]}:null}
function pgShape(sk){const r=prRng(prHash(sk));let t=0,T=PGD.wts.reduce((a,b)=>a+b,0),u=r()*T;for(let i=0;i<PGD.shapes.length;i++){t+=PGD.wts[i];if(u<t)return PGD.shapes[i].slice()}return[1,1]}
function pgLootShape(k){return k.startsWith('a_')?[2,2]:k.startsWith('bp')?[1,2]:[1,1]}
// a cache's personal goods (seeded by the site and the cache: the same for everyone; each pilot takes their own)
function pgCacheAll(M,ci){const C=M&&M.lay&&M.lay.caches[ci];if(!C)return[];const key=wkTgtKey(M.tgt),r=wkRng('pg|'+key+'|'+ci),n=C.last?3:1+(r()<.5?1:0),out=[];
  for(let i=0;i<n;i++){const part=r()<PGD.partP,L=part?PG_PT:PG_TR,k=L[(r()*L.length)|0],sh=pgShape('pgs|'+key+'|'+ci+'|'+i),v=Math.round(PG_IT[k][1]*(.7+.6*r())*(1+.15*(sh[0]*sh[1]-1))/10)*10;
    out.push({id:key+'~'+ci+'~'+i,k,w:sh[0],h:sh[1],v})}return out}
function pgCacheFor(P,M,ci){const T=P.pgTook||{};return pgCacheAll(M,ci).filter(e=>!T[e.id])}
// caches: only the site's weightless finds (heavy salvage stays in the site for the laser)
function pgLight(k){return/^(a_|bp_|bpv_|alog$)/.test(k)}
{const o=wkCacheInv;wkCacheInv=function(src){if(src&&src.wr!=null&&!src.ru)return[];return o.apply(this,arguments).filter(x=>pgLight(x[1]))}}
for(const k in ART)ART[k].t=0;
// taking from a cache (on the host, in runAs for a guest): a personal good, or a weightless find, if your bags have room
{const o=wkTakeP;wkTakeP=function(P,M,ci,arg,cap){const a=String(arg);try{
  if(a.startsWith('@pg:')){const id=a.slice(4).replace(/\|\d+$/,''),it=pgCacheFor(P,M,ci).find(e=>e.id===id);if(!it)return'Not in this cache.';const e=Object.assign({},it);
    if(!pgPlace(P,e))return`No room for the ${pgName(e)} (${e.w}×${e.h}) in your bag or your drone's: drop or rearrange something (${pgKeyName()}).`;(P.pgTook=P.pgTook||{})[id]=1;return`✓ ${pgName(e)} · in your ${pgFind(P,e.id).g==='me'?'bag':'drone\'s bag'}`}
  if(!a.startsWith('@')){const k=a.split('|')[0];if(pgLight(k)){const sh=pgLootShape(k),e={id:'L~'+k+'~'+Math.floor(Math.random()*1e9),k,w:sh[0],h:sh[1],src:1};
    if(!pgPlace(P,e))return`No room for the ${pgName(e)} (${e.w}×${e.h}) in your bag or your drone's: drop or rearrange something (${pgKeyName()}).`;
    const r=o.call(this,P,M,ci,k+'|1',cap);if(typeof r!=='string'||!r.startsWith('✓')){const f=pgFind(P,e.id);if(f)pgOf(P)[f.g].splice(f.i,1)}return r}}}catch(e){console.error(e)}
  return o.apply(this,arguments)}}
// bag operations (the host runs them; a guest sends them): move, rotate, drop, fit
function pgApplyPart(P,e){const F=P.foot;if(!F)return'No on-foot kit to fit it to.';const[,,t,n]=PG_IT[e.k];
  if(t==='wu'){const w=F.wpn;if(!w||!BRD.wpn[w])return'No weapon to fit it to.';const u=F.upg[w]=F.upg[w]||{};if((u[n]|0)>=BRD.upg.max)return`Your ${BRD.wpn[w].name}'s ${BRD.upg[n].name.toLowerCase()} is at the top already.`;u[n]=(u[n]|0)+1;return`✓ ${BRD.wpn[w].name}: ${BRD.upg[n].name} ${u[n]}`}
  if(t==='du'){const d=F.drone;if(!d||d==='none'||!BRD.drones[d])return'No drone to fit it to.';const key=n==='up'?Object.keys(BRD.drones[d].up)[0]:n,u=F.dup[d]=F.dup[d]||{};const nm=key==='plate'?'Plating':BRD.drones[d].up[key].name;
    if((u[key]|0)>=BRD.upg.max)return`Your ${BRD.drones[d].name}'s ${nm.toLowerCase()} is at the top already.`;u[key]=(u[key]|0)+1;return`✓ ${BRD.drones[d].name}: ${nm} ${u[key]}`}
  if(t==='rep'){const a=F.armor;if(!a||!F.ac||F.ac[a]>=1)return'Your armour needs no repair.';F.ac[a]=1;return`✓ Your ${BRD.armorT[a].name.toLowerCase()} is repaired.`}return'That does not fit anything.'}
function pgOp(P,op,id,g,x,y,M){const f=pgFind(P,id);if(!f)return'You don\'t have that any more.';const e=f.e,B=pgOf(P);
  if(op==='mv'||op==='rot'){if(f.g==='fx')return'That is aboard your ship.';const tg=op==='rot'?f.g:(g==='dr'?'dr':'me'),D=pgDims(P,tg),w=op==='rot'?e.h:e.w,h=op==='rot'?e.w:e.h,tx=op==='rot'?e.x:+x|0,ty=op==='rot'?e.y:+y|0;
    if(op==='mv'&&tg==='dr'&&!D[0])return'You have no drone to carry it.';if(!pgFree(B[tg],D,w,h,tx,ty,e))return op==='rot'?'No room to turn it there.':'It doesn\'t fit there.';
    B[f.g].splice(f.i,1);e.w=w;e.h=h;e.x=tx;e.y=ty;B[tg].push(e);return''}
  if(op==='drop'){if(f.g==='fx'){P.pfx.splice(f.i,1);return`Dropped the ${pgName(e)}.`}B[f.g].splice(f.i,1);
    if(M&&e.src){const n=Math.min(1,(wkBag(P)[e.k]|0));if(n>0){wkBag(P)[e.k]-=n;if(!(wkBag(P)[e.k]>0))delete wkBag(P)[e.k];wkReturn(M,{[e.k]:n})}}
    else if(M&&!e.src&&P.pgTook)delete P.pgTook[e.id];return`Dropped the ${pgName(e)}${M?': it is back where you found it':''}.`}
  if(op==='fit'){if(!pgPart(e))return'That is not a part.';const r=pgApplyPart(P,e);if(r.startsWith('✓')){if(f.g==='fx')P.pfx.splice(f.i,1);else B[f.g].splice(f.i,1)}return r}
  return''}
function pgRunM(pid){try{if(typeof SRUN!=='undefined'&&SRUN[pid]&&SRUN[pid].H)return SRUN[pid].H.mis}catch(e){}const H=LR;return H&&H.mis&&H.mis.wreck&&(!pid||pid==='me'||(H.bd&&H.bd.mates&&H.bd.mates[pid]))?H.mis:null}
function pgSend(op,id,g,x,y){if(NET.cl){netSend({t:'pgact',op,id,g,x,y});return}dockErr=pgOp(S.player,op,id,g,x,y,pgRunM(null))||'';}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='pgact'){try{const c=MP.cl[L.peer];if(!c||!c.ready)return;const P=S.pilots[c.pid];if(!P)return;let r='';runAs(c.pid,()=>{r=pgOp(P,String(m.op),String(m.id),m.g,m.x,m.y,pgRunM(c.pid))});send(c.L,{t:'pgmsg',m:r||''})}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='pgmsg'){dockErr=m.m||'';try{if(LR&&LR.panel)lrPanelDraw()}catch(e){}return}return o.apply(this,arguments)}}
// coming out: personal goods aboard as effects; weightless finds into your hold; going down drops it all back
{const o=wkFinish;wkFinish=function(P,M,res,ship){let pre='';try{const B=pgOf(P),all=B.me.concat(B.dr);B.me=[];B.dr=[];
  if(res==='down'){for(const e of all)if(!e.src&&P.pgTook)delete P.pgTook[e.id]}
  else{const goods=all.filter(e=>!e.src);for(const e of goods){delete e.x;delete e.y;P.pfx.push(e)}if(goods.length)pre=`Aboard with you: ${goods.map(pgName).join(', ')}. `;
    const bag=wkBag(P),take={};for(const k of Object.keys(bag))if(pgLight(k)&&!k.startsWith('a_')&&bag[k]>0){take[k]=bag[k];delete bag[k]}if(Object.keys(take).length){inv.addAll(P.cargo,take);pre+=`${Object.keys(take).map(k=>ITEMS[k].name).join(', ')} in your hold. `}}}catch(e){console.error(e)}
  return pre+o.apply(this,arguments)}}
// ---- what a co-op guest or a server-run leader is sent: their bags and each cache's personal goods for them
{const o=bdcSnap;bdcSnap=function(H,M){const out=o.apply(this,arguments);try{if(out&&out.wk&&H.mis&&H.mis.wreck){const P=S.pilots[M.pid];if(P){out.wk.pg=pgOf(P);out.wk.ds=pgDrStore(P);out.wk.pc=H.mis.lay.caches.map((c,i)=>pgCacheFor(P,H.mis,i))}}}catch(e){console.error(e)}return out}}
// ---- the bag key (yours to set) and the bag panel
function pgKey(){try{return localStorage.getItem('dgplanetfall.bagkey')||'KeyI'}catch(e){return'KeyI'}}
function pgKeyName(){const k=pgKey();return k.replace(/^Key/,'').replace(/^Digit/,'')}
let PGSET=false;
function pgView(){const H=LR,P=S.player;if(H&&H.mirror&&H.cg&&H.cg.wk&&H.cg.wk.pg)return{B:H.cg.wk.pg,ds:H.cg.wk.ds|0,fx:P.pfx||[],adv:true};const B=pgOf(P);return{B,ds:pgDrStore(P),fx:P.pfx,adv:!!pgRunM(null)}}
function pgGridHtml(L,g,D,lab){const c=PGD.cell;if(!D[0])return`<div style="flex:1;min-width:150px"><div class="lab">${lab}</div><div class="note">No drone with you: nothing to carry it in.</div></div>`;
  let h=`<div><div class="lab" style="margin-bottom:4px">${lab}</div><div style="position:relative;width:${D[0]*c}px;height:${D[1]*c}px;background:rgba(255,255,255,.04)">`;
  for(let y=0;y<D[1];y++)for(let x=0;x<D[0];x++)h+=`<button type="button" data-lr="pgc" data-arg="${g}|${x}|${y}" style="position:absolute;left:${x*c}px;top:${y*c}px;width:${c-2}px;height:${c-2}px;margin:1px;padding:0;border:1px solid rgba(255,255,255,.12);background:transparent;border-radius:3px;cursor:pointer"></button>`;
  for(const e of L){const sel=PGSEL===e.id,part=pgPart(e);h+=`<button type="button" data-lr="pgs" data-arg="${esc(e.id)}" title="${esc(pgName(e))}" style="position:absolute;left:${e.x*c+2}px;top:${e.y*c+2}px;width:${e.w*c-4}px;height:${e.h*c-4}px;padding:2px;font-size:10px;line-height:1.1;overflow:hidden;border-radius:4px;cursor:pointer;color:#fff;border:2px solid ${sel?'#ffd27a':'rgba(255,255,255,.35)'};background:${e.src?'rgba(200,168,255,.35)':part?'rgba(120,200,255,.32)':'rgba(232,200,120,.3)'}">${esc(pgName(e))}</button>`}
  return h+`</div></div>`}
function pgHtml(){const V=pgView(),B=V.B,P=S.player,dD=[V.ds?PGD.drW:0,PGD.drH*V.ds];let h=`<div class="c-title" style="font-size:19px">Your bag</div><div class="c-sub" style="margin:4px 0 10px">${V.adv?'Click an item, then a square to move it (into your drone\'s bag too). Nothing here weighs a thing: when you leave the way you came in, personal goods come aboard as your effects and finds go in your hold.':'Personal goods ride aboard whatever you fly. Sell them to a back-room dealer or a Curio broker in a bazaar; fit parts to your gear.'}</div>`;
  h+=`<div style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center;text-align:left">${pgGridHtml(B.me||[],'me',PGD.me,'You')}${pgGridHtml(B.dr||[],'dr',dD,'Your drone')}</div>`;
  const sel=PGSEL&&(B.me.concat(B.dr).find(e=>e.id===PGSEL)||V.fx.find(e=>e.id===PGSEL));
  if(sel){h+=`<div style="margin:10px 0 0">${esc(pgName(sel))}${sel.w?` · ${sel.w}×${sel.h}`:''}${sel.v?` · worth about ${fmt(sel.v)} cr`:''}${pgPart(sel)?` · ${esc(pgPartWhat(sel))}`:''}</div><div class="act" style="justify-content:center;margin-top:6px">${sel.x!=null?'<button class="btn sm" type="button" data-lr="pgr">Rotate</button>':''}${pgPart(sel)?'<button class="btn sm pri" type="button" data-lr="pgf">Fit it</button>':''}<button class="btn sm" type="button" data-lr="pgd">Drop</button><button class="btn sm" type="button" data-lr="pgu">Put down the selection</button></div>`}
  if(!V.adv){h+=`<div class="h3" style="margin:12px 0 6px;text-align:left">Personal effects aboard (${V.fx.length})</div><div style="max-height:22vh;overflow:auto;text-align:left">`+(V.fx.length?V.fx.map(e=>`<div style="display:flex;gap:8px;align-items:center;margin:0 0 4px"><span style="flex:1">${esc(pgName(e))} <span class="note" style="margin:0">· about ${fmt(e.v||0)} cr${pgPart(e)?' · '+esc(pgPartWhat(e)):''}</span></span>${pgPart(e)?`<button class="btn sm pri" type="button" data-lr="pgfx" data-arg="${esc(e.id)}">Fit it</button>`:''}<button class="btn sm" type="button" data-lr="pgdx" data-arg="${esc(e.id)}">Drop</button></div>`).join(''):'<div class="note">Nothing yet: what you find in walk-around adventures comes here.</div>')+'</div>'}
  return h+`${dockErr?`<div class="note" style="margin:8px 0 0">${esc(dockErr)}</div>`:''}<div class="act" style="justify-content:center;margin-top:10px"><button class="btn sm" type="button" data-lr="pgk">${PGSET?'Press a key…':`Bag key: ${esc(pgKeyName())} · change`}</button><button class="btn" type="button" data-lr="x">Close <kbd>${esc(pgKeyName())}</kbd></button></div>`}
function pgPartWhat(e){const[,,t,n]=PG_IT[e.k];return t==='wu'?`fits your weapon: ${BRD.upg[n].name.toLowerCase()} +1 level`:t==='du'?`fits your drone: ${n==='plate'?'plating':'its own upgrade'} +1 level`:'repairs your armour'}
{const o=lrPanelHtml;lrPanelHtml=function(k){if(k==='pgbag'){try{return pgHtml()}catch(e){console.error(e);return'<div class="note">Your bag can\'t be opened right now.</div>'}}return o.apply(this,arguments)}}
{const o=lrPanelAct;lrPanelAct=function(a,arg){const H=LR;if(H&&H.panel==='pgbag'&&/^pg/.test(a)){try{const V=pgView(),all=(V.B.me||[]).concat(V.B.dr||[]);
  if(a==='pgs'){PGSEL=PGSEL===arg?null:arg;dockErr=''}
  else if(a==='pgc'){const[g,x,y]=String(arg).split('|');if(PGSEL&&all.some(e=>e.id===PGSEL))pgSend('mv',PGSEL,g,+x,+y)}
  else if(a==='pgr'&&PGSEL)pgSend('rot',PGSEL);else if(a==='pgd'&&PGSEL){pgSend('drop',PGSEL);PGSEL=null}else if(a==='pgf'&&PGSEL){pgSend('fit',PGSEL);PGSEL=null}else if(a==='pgu')PGSEL=null;
  else if(a==='pgfx')pgSend('fit',arg);else if(a==='pgdx')pgSend('drop',arg);else if(a==='pgk'){PGSET=true}}catch(e){console.error(e)}lrPanelDraw();return}
  return o.apply(this,arguments)}}
addEventListener('keydown',e=>{try{if(!LR||!S||!S.player)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  if(PGSET&&LR.panel==='pgbag'){if(e.code==='Escape'){PGSET=false;lrPanelDraw()}else{try{localStorage.setItem('dgplanetfall.bagkey',e.code)}catch(er){}PGSET=false;dockErr=`Bag key set to ${pgKeyName()}.`;lrPanelDraw()}e.preventDefault();e.stopImmediatePropagation();return}
  if(e.code!==pgKey()||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;if(LR.panel&&LR.panel!=='pgbag')return;e.preventDefault();e.stopImmediatePropagation();
  if(LR.panel==='pgbag'){PGSEL=null;lrPanel(null)}else{dockErr='';lrPanel('pgbag')}}catch(er){console.error(er)}},true);
// ---- the cache panel: personal goods and weightless finds, each taken into your bags
wkLootHtml=function(H){const M=H.mis,D=wkLootData(H),C=D.C,ci=H.wkCi,P=S.player,X=H.mirror?((H.cg&&H.cg.wk)||{}):null,goods=X?((X.pc||[])[ci]||[]):pgCacheFor(P,M,ci);
  let h=`<div class="c-title" style="font-size:19px">${C&&C.last?(M.tgt.ru?'The last chamber':'The core'):'A cache'}</div><div class="c-sub" style="margin:4px 0 10px">What you take goes into your bag or your drone's, if there is room (${esc(pgKeyName())} opens them). Nothing here weighs a thing.</div><div style="text-align:left;max-height:46vh;overflow:auto">`;
  if(!goods.length&&!D.items.length&&!D.tok&&!D.core)h+='<div class="note">Empty: picked clean.</div>';
  for(const e of goods)h+=`<div style="display:flex;gap:8px;align-items:center;margin:0 0 4px"><span style="flex:1">${esc(pgName(e))} <span class="note" style="margin:0">· ${e.w}×${e.h} · about ${fmt(e.v)} cr${pgPart(e)?' · '+esc(pgPartWhat(e)):''}</span></span><button class="btn sm pri" type="button" data-lr="wkt" data-arg="@pg:${esc(e.id)}|1">Take</button></div>`;
  for(const[k,n]of D.items){const sh=pgLootShape(k);h+=`<div style="display:flex;gap:8px;align-items:center;margin:0 0 4px"><span style="flex:1">${esc(ITEMS[k]?ITEMS[k].name:k)}${n>1?` × ${n}`:''} <span class="note" style="margin:0">· ${sh[0]}×${sh[1]}${k.startsWith('a_')?' · an artifact: sell it in a station\'s Market':''}</span></span><button class="btn sm pri" type="button" data-lr="wkt" data-arg="${k}|1">Take</button></div>`}
  if(D.tok)h+=`<div style="display:flex;gap:8px;align-items:center;margin:8px 0 4px"><span style="flex:1">The ${esc(D.tok.what||'record')} ${esc(D.tok.gname)} wants</span><button class="btn sm pri" type="button" data-lr="wkt" data-arg="@tok|1">Take it</button></div>`;
  if(D.core)h+=`<div style="display:flex;gap:8px;align-items:center;margin:8px 0 4px"><span style="flex:1">A data core, still warm</span><button class="btn sm pri" type="button" data-lr="wkt" data-arg="@core|1">Read it</button></div>`;
  return h+`</div>${dockErr?`<div class="note" style="margin:8px 0 0">${esc(dockErr)}</div>`:''}<div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div>`};
// ---- selling: the back-room dealer (full value) and the Curio broker (70%, or pawn at 40% and redeem within a day at 50%)
function cuAt(pl){if(!pl||String(pl.k).indexOf('st:')!==0)return false;const R=S.stations[pl.sid];if(!R||R.owner==='player'||R.owner==='brood')return false;return isFreeF(R)||(R.kind==='core'&&FAC_IDS.includes(R.owner)&&FAC_HOME(R.owner)===R.sid)}
{const o=vdVendors;vdVendors=function(pl){const v=o.apply(this,arguments);try{if(cuAt(pl)&&!v.some(x=>x.i===PGD.vi))return v.concat([{i:PGD.vi,kind:'curio',name:'Curio broker',sub:'buys personal finds, or lends against them'}])}catch(e){console.error(e)}return v}}
VD_PROP.curio={k:'bmtable',hw:2.2,b:1.1};
function cuBazaar(P,v){const m=P.rooms.market;if(!m)return false;const y=m.y||0,inM=q=>q.x>m.x0&&q.x<m.x1&&q.z>m.z0&&q.z<m.z1&&Math.abs((q.y||0)-y)<1;
  const L=P.props.filter(q=>q.k==='stall'&&inM(q)).sort((a,b)=>a.x-b.x||a.z-b.z);const q=L[0];if(!q)return false;const yaw=q.yaw||0,s=Math.sin(yaw),c=Math.cos(yaw),x=q.x,z=q.z;
  P.props=P.props.filter(o=>o!==q);P.sol=P.sol.filter(o=>!(Math.abs(o[0]-x)<1.2&&Math.abs(o[1]-z)<1.2&&Math.abs((o[4]||0)-y)<1));P.npc=P.npc.filter(n=>!(n.x!=null&&Math.hypot(n.x-x,n.z-z)<2&&!n.path));
  iwVendorAt(P,VD_PROP.curio.k,x,z,y,yaw,{});P.sign(x-.6*s,y+3,z-.6*c,'Curio broker',{far:30,room:'market'});P.stn('vd'+v.i,x+s*1.9,z+c*1.9,y,x,z,v.name,v.sub,{vendor:1,vdi:v.i,perm:'all'});return true}
{const o=vdShopRoom;vdShopRoom=function(P,v,pref){if(v&&v.kind==='curio'){try{return cuBazaar(P,v)}catch(e){console.error(e);return false}}return o.apply(this,arguments)}}
function pgPrice(e,kind,op){const v=e.v||0;return Math.round(v*(op==='pawn'?PGD.pawn:op==='red'?PGD.redeem:kind==='black'?PGD.black:PGD.curio))}
function pgSellHtml(pl,v){const P=S.player,fx=(P.pfx||[]).filter(e=>!e.src),pw=(P.pawn||[]).filter(x=>x.pk===pl.k&&x.until>S.T),cu=v.kind==='curio';
  let h=`<div class="h3" style="margin:10px 0 6px;text-align:left">Your finds${cu?'':' (full value, no questions)'}</div><div style="max-height:30vh;overflow:auto;text-align:left">`;
  h+=fx.length?fx.map(e=>`<div style="display:flex;gap:8px;align-items:center;margin:0 0 4px;flex-wrap:wrap"><span style="flex:1;min-width:160px">${esc(pgName(e))}${pgPart(e)?` <span class="note" style="margin:0">· ${esc(pgPartWhat(e))}</span>`:''}</span><button class="btn sm pri" type="button" data-lr="vd" data-arg="pg:deal:${esc(e.id)}">Sell · ${fmt(pgPrice(e,v.kind,'deal'))} cr</button>${cu?`<button class="btn sm" type="button" data-lr="vd" data-arg="pg:pawn:${esc(e.id)}">Pawn · ${fmt(pgPrice(e,v.kind,'pawn'))} cr</button>`:''}</div>`).join(''):'<div class="note">You have nothing to sell: personal goods come from caches in walk-around adventures.</div>';
  if(cu&&pw.length)h+=`<div class="h3" style="margin:8px 0 6px">Pawned here</div>`+pw.map(x=>`<div style="display:flex;gap:8px;align-items:center;margin:0 0 4px"><span style="flex:1">${esc(pgName(x.e))} <span class="note" style="margin:0">· yours to redeem for ${fmtT(x.until-S.T)}</span></span><button class="btn sm" type="button" data-lr="vd" data-arg="pg:red:${esc(x.e.id)}">Redeem · ${fmt(pgPrice(x.e,'curio','red'))} cr</button></div>`).join('');
  return h+'</div>'}
{const o=vdHtml;vdHtml=function(H){try{const pl=vdPlace(H),v=pl&&vdVendors(pl).find(x=>x.i===H.vdi);
  if(v&&v.kind==='curio'){return`<div class="c-title" style="font-size:19px">Curio broker · ${esc(pl.name)}</div><div class="c-sub" style="margin:4px 0 6px">Buys personal goods at 70% of their worth, or lends 40% against one: redeem it here within a day for 50%. Paid by ${esc(sideName(vdPayee(pl)))}.</div>`+pgSellHtml(pl,v)+`${dockErr?`<div class="note" style="margin:10px 0 0">${esc(dockErr)}</div>`:''}<div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div>`}
  if(v&&v.kind==='black'){const h=o.apply(this,arguments),i=h.lastIndexOf('<div class="act"');const add=pgSellHtml(pl,v);return i>=0?h.slice(0,i)+add+h.slice(i):h+add}}catch(e){console.error(e)}return o.apply(this,arguments)}}
function pgSell(P,pl,v,op,id){const pay=vdPayee(pl);
  if(op==='red'){const L=P.pawn=(P.pawn||[]).filter(x=>x.until>S.T);const i=L.findIndex(x=>x.e.id===id&&x.pk===pl.k);if(i<0)return'Nothing of yours is pawned here.';const x=L[i],pr=pgPrice(x.e,'curio','red');if(P.credits<pr)return`You need ${fmt(pr)} cr.`;
    const paid=transfer('player',pay,pr);if(paid!==pr){if(paid>0)transfer(pay,'player',paid);return'The payment did not go through.'}L.splice(i,1);pgOf(P);P.pfx.push(x.e);return`✓ Redeemed the ${pgName(x.e)} for ${fmt(pr)} cr.`}
  pgOf(P);const i=P.pfx.findIndex(e=>e.id===id);if(i<0)return'You don\'t have that any more.';const e=P.pfx[i];if(e.src)return'Sell that in the Market.';if(op==='pawn'&&v.kind!=='curio')return'Only a Curio broker lends against goods.';
  const pr=pgPrice(e,v.kind,op);const paid=transfer(pay,'player',pr);if(paid!==pr){if(paid>0)transfer('player',pay,paid);return`${v.name} can't pay that right now.`}
  P.pfx.splice(i,1);if(op==='pawn'){(P.pawn=P.pawn||[]).push({e,pk:pl.k,until:S.T+PGD.pawnT});return`✓ Pawned the ${pgName(e)} for ${fmt(pr)} cr: redeem it here within a day for ${fmt(pgPrice(e,'curio','red'))} cr.`}
  return`✓ Sold the ${pgName(e)} for ${fmt(pr)} cr.`}
{const o=vdBuy;vdBuy=function(arg){try{const[pk,vi,key]=String(arg).split('|');if(String(key).indexOf('pg:')===0){const pl=vdPlaceK(pk),v=pl&&vdVendors(pl).find(x=>x.i===+vi);if(!v||(v.kind!=='black'&&v.kind!=='curio'))return'Nobody here buys that.';
  const rest=String(key).slice(3),j=rest.indexOf(':'),op=rest.slice(0,j),id=rest.slice(j+1);return pgSell(S.player,pl,v,op,id)}}catch(e){console.error(e);return'The deal fell through.'}return o.apply(this,arguments)}}
