//@src persist/1154_bagui.js
// ============================================================ The bag screens look like the journal (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "show me the personal inventory and drone inventory screens they should be similar in style to the journal". The bag
// (1133_pgoods.js, its key on foot) is now the journal's datapad: the same frame, header and tabs, 1 to 3 picking a tab:
//   Personal · your own grid, the picked item's card beside it (size, worth, what a part fits) and its actions
//   Drone    · your drone's grid, the same card; "Move to …" carries an item to the other bag's first free square
//   Aboard   · the personal effects riding aboard your ship (Fit, Drop)
// Looks and routing only: every action is 1133's own (pgs, pgc, pgr, pgf, pgd, pgu, pgfx, pgdx, pgk) plus pgmv, which finds a free
// square and sends 1133's own move.
const PGU={tab:'me',T:[['me','Personal'],['dr','Drone'],['fx','Aboard']],cell:46};
function pguCol(e){return e.src?['rgba(200,168,255,.28)','#c9a0ff']:pgPart(e)?['rgba(89,199,255,.24)','#59c7ff']:['rgba(240,178,74,.22)','#f0b24a']}
function pguKind(e){return e.src?'Find':pgPart(e)?'Part':'Goods'}
function pguGrid(L,g,D){const c=PGU.cell;if(!D[0])return`<div class="jr-empty">No drone with you: nothing to carry it in.</div>`;
  let h=`<div class="pgu-grid" style="width:${D[0]*c}px;height:${D[1]*c}px">`;
  for(let y=0;y<D[1];y++)for(let x=0;x<D[0];x++)h+=`<button type="button" class="pgu-cell" data-lr="pgc" data-arg="${g}|${x}|${y}" style="left:${x*c}px;top:${y*c}px;width:${c-2}px;height:${c-2}px"></button>`;
  for(const e of L){const sel=PGSEL===e.id,k=pguCol(e);h+=`<button type="button" class="pgu-it${sel?' on':''}" data-lr="pgs" data-arg="${esc(e.id)}" title="${esc(pgName(e))}" style="left:${e.x*c+2}px;top:${e.y*c+2}px;width:${e.w*c-4}px;height:${e.h*c-4}px;background:${k[0]};border-color:${sel?'#ffd27a':k[1]}"><span>${esc(pgName(e))}</span></button>`}
  return h+`</div>`}
function pguUsed(L){return(L||[]).reduce((s,e)=>s+e.w*e.h,0)}
function pguWorth(L){return(L||[]).reduce((s,e)=>s+(e.v||0),0)}
function pguCard(sel,g,V,ds){if(!sel)return`<div class="jr-card"><div class="jr-ct">Nothing picked</div><div class="jr-s dim"><span>Click an item, then a square to move it.${V.adv?' Finds go in your hold when you leave the way you came in.':''}</span></div></div>`;
  const k=pguCol(sel),other=g==='me'?'dr':'me';
  let h=`<div class="jr-card" style="border-left-color:${k[1]}"><div class="jr-ct">${esc(pgName(sel))}</div><div class="jr-s"><span><span class="jr-k" style="color:${k[1]}">${pguKind(sel)}</span></span><b>${sel.w}×${sel.h}</b></div>`;
  if(sel.v)h+=`<div class="jr-s"><span>Worth about</span><b>${fmt(sel.v)} cr</b></div>`;if(pgPart(sel))h+=`<div class="jr-s"><span>${esc(pgPartWhat(sel))}</span></div>`;
  h+=`<div class="pgu-acts">`+(pgPart(sel)?`<button class="jr-b" type="button" data-lr="pgf" style="color:#7fe3a0;border-color:rgba(127,227,160,.6)">Fit it</button>`:'')+`<button class="jr-b" type="button" data-lr="pgr">Rotate</button>`+((other==='dr'&&!ds)?'':`<button class="jr-b" type="button" data-lr="pgmv">Move to ${other==='dr'?'drone':'your bag'}</button>`)+`<button class="jr-b" type="button" data-lr="pgd">Drop</button><button class="jr-b" type="button" data-lr="pgu">Put down</button></div>`;
  return h+`</div>`}
pgHtml=function(){const V=pgView(),B=V.B,P=S.player,dD=V.dm?V.dm.dr:[V.ds?PGD.drW:0,PGD.drH*V.ds],dM=V.dm?V.dm.me:PGD.me,me=B.me||[],dr=B.dr||[];
  if(PGU.tab==='dr'&&!V.ds&&!dr.length)PGU.tab='me';
  const cnt={me:me.length,dr:dr.length,fx:(V.fx||[]).length};
  const tabs=PGU.T.map(([k,n],i)=>`<button class="jr-tab${PGU.tab===k?' on':''}" type="button" data-lr="pgtab" data-arg="${k}"><span>${n}</span>${cnt[k]?`<i>${cnt[k]}</i>`:''}<s>${i+1}</s></button>`).join('');
  let body='';
  if(PGU.tab==='fx'){body=jrSec('Personal effects aboard',`<em>${V.fx.length} item${V.fx.length===1?'':'s'} · about ${fmt(pguWorth(V.fx))} cr</em>`)+(V.fx.length?V.fx.map(e=>{const k=pguCol(e);return`<div class="jr-row" style="border-left-color:${k[1]}"><span class="jr-k" style="color:${k[1]}">${pguKind(e)}</span><div class="jr-t" title="${esc(pgName(e))}">${esc(pgName(e))}<span class="jr-m"> · about ${fmt(e.v||0)} cr${pgPart(e)?' · '+esc(pgPartWhat(e)):''}</span></div>${V.adv?'':`${pgPart(e)?`<button class="jr-b" type="button" data-lr="pgfx" data-arg="${esc(e.id)}">Fit</button>`:''}<button class="jr-b" type="button" data-lr="pgdx" data-arg="${esc(e.id)}">Drop</button>`}</div>`}).join(''):`<div class="jr-empty">Nothing aboard yet: what you bring back from walk-around adventures rides here. Sell it to a back-room dealer or a Curio broker.</div>`)}
  else{const g=PGU.tab,L=g==='me'?me:dr,D=g==='me'?dM:dD,sel=PGSEL&&me.concat(dr).find(e=>e.id===PGSEL);
    body=jrSec(g==='me'?'Your bag':'Your drone\'s bag',D[0]?`<em>${pguUsed(L)} / ${D[0]*D[1]} squares · about ${fmt(pguWorth(L))} cr</em>`:'')+`<div class="pgu-wrap"><div>${pguGrid(L,g,D)}</div><div class="pgu-side">${pguCard(sel,sel?(me.includes(sel)?'me':'dr'):g,V,V.ds)}<div class="jr-s dim" style="margin-top:8px"><span>Nothing here weighs a thing. ${V.adv?'Personal goods come aboard as your effects when you leave.':'Personal goods ride aboard whatever you fly.'}</span></div></div></div>`}
  const msg=dockErr?`<div class="jr-msg${/^✓/.test(dockErr)?' ok':''}">${esc(dockErr)}</div>`:'';
  return`<div class="jr jr-foot pgu"><div class="jr-hd"><div><div class="jr-ttl">Inventory</div><div class="jr-sub">Pilot gear · <b>${esc(P.name||'Pilot')}</b> · ${V.adv?'<b>on an adventure</b>':'<b>on foot</b>'}${V.ds?` · drone <b>${V.ds} bay${V.ds>1?'s':''}</b>`:''}</div></div><div class="jr-hk"><kbd>1</kbd>–<kbd>3</kbd> tabs · <kbd>${esc(pgKeyName())}</kbd> close</div></div>
<div class="jr-tabs" role="tablist">${tabs}</div><div class="jr-body">${body}</div>${msg}<div class="jr-ft" style="gap:8px"><button class="jr-b" type="button" data-lr="pgk">${PGSET?'Press a key…':`Bag key: ${esc(pgKeyName())} · change`}</button><button class="jr-b" type="button" data-lr="x">Close <kbd>${esc(pgKeyName())}</kbd></button></div></div>`};
function pguMove(){const V=pgView(),B=V.B,all=(B.me||[]).concat(B.dr||[]),e=all.find(x=>x.id===PGSEL);if(!e)return;const g=(B.me||[]).includes(e)?'dr':'me',D=V.dm?V.dm[g]:(g==='me'?PGD.me:[V.ds?PGD.drW:0,PGD.drH*V.ds]),L=B[g]||[];
  for(let y=0;y<D[1];y++)for(let x=0;x<D[0];x++)if(pgFree(L,D,e.w,e.h,x,y,e)){pgSend('mv',e.id,g,x,y);PGU.tab=g;return}dockErr=`No room for the ${pgName(e)} in ${g==='me'?'your bag':'your drone\'s bag'}${e.w!==e.h?' (try rotating it)':''}.`}
{const o=lrPanelAct;lrPanelAct=function(a,arg){const H=LR;if(H&&H.panel==='pgbag'){if(a==='pgtab'){PGU.tab=arg;dockErr='';lrPanelDraw();return}if(a==='pgmv'){dockErr='';try{pguMove()}catch(e){console.error(e)}lrPanelDraw();return}}return o.apply(this,arguments)}}
{const o=lrPanelKey;lrPanelKey=function(n){const H=LR;if(H&&H.panel==='pgbag'){if(n>=1&&n<=PGU.T.length){PGU.tab=PGU.T[n-1][0];dockErr='';lrPanelDraw()}return}return o.apply(this,arguments)}}
{const o=lrPanelDraw;lrPanelDraw=function(){const r=o.apply(this,arguments);try{const H=LR;if(H&&H.panel==='pgbag'){const el=document.getElementById('lrMenu');if(el)Object.assign(el.style,{background:'transparent',border:'0',borderRadius:'0',padding:'0',width:'min(800px,94vw)',maxWidth:'min(800px,94vw)',top:'52%'})}}catch(e){}return r}}
try{const st=document.createElement('style');st.textContent=`
.pgu-wrap{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}.pgu-side{flex:1;min-width:220px}
.pgu-grid{position:relative;background:repeating-linear-gradient(0deg,rgba(89,199,255,.04) 0 1px,transparent 1px 4px),rgba(4,10,20,.8);border:1px solid rgba(89,199,255,.3);box-shadow:inset 0 0 18px rgba(89,199,255,.08)}
.pgu-cell{position:absolute;margin:1px;padding:0;border:1px solid rgba(89,199,255,.14);background:transparent;cursor:pointer}.pgu-cell:hover{background:rgba(89,199,255,.12);border-color:rgba(89,199,255,.5)}
.pgu-it{position:absolute;padding:3px;border:1.5px solid;cursor:pointer;color:#eaf6ff;font:600 10px/1.15 var(--f-ui,sans-serif);letter-spacing:.04em;text-transform:uppercase;overflow:hidden;display:flex;align-items:flex-end;text-align:left;clip-path:polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)}
.pgu-it.on{box-shadow:0 0 12px rgba(255,210,122,.7);color:#fff}.pgu-it span{text-shadow:0 1px 2px #000}
.pgu-acts{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
`;document.head.appendChild(st)}catch(e){}
