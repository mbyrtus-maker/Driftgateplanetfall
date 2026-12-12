// ==== Posting a job: show the store, cap the amount, say what each kind does (Matt, 11 Dec 2026; persistent test copy only)
// Matt, at Cinder Reach Depot: picked Haul, Conduit, 20, Medium; the line read "Sell 20 Conduit from Cinder Reach Depot" and Post
// failed with "The store has only 4 Conduit." A Haul job takes goods out of the base's store and sells them at the nearest market
// that deals with you (the proceeds are yours), so it needs the goods in the store; a Supply job buys them elsewhere and brings
// them in, so it needs none. Every Post a job panel (Station → Jobs at your base, Company → Jobs → Post a job, a colony's Post a
// job) now:
//   - names Haul "Haul & sell" and says under the kinds what the chosen kind does;
//   - shows how many of each good the store holds on its button, and greys out goods with none for a Haul job;
//   - caps the amount at the store (Haul) or the rock left in the system (Mine), shows that cap beside the amount, and turns +1 and
//     +10 off at it; with nothing to haul or no rock left, Post is off and the panel says why.
// Supply and Guard need nothing from the store: they keep their amounts. pjPost still refuses a short store (a guest's stale panel).
PJB.kinds.haul='Haul & sell';
const PJF_SAY={supply:'A pilot buys the goods at the nearest market that has them (at your expense) and brings them into the store. Needs nothing in stock.',
  haul:'A pilot takes the goods out of the store and sells them at the nearest market that deals with you; the proceeds are yours. Needs the goods in the store.',
  mine:"A pilot cuts ore from this system's rock into the store.",guard:'A pilot stands guard over the base for 20 minutes (its guns +50%).'};
// rock left in a base's system, in tonnes
function pjfRock(sid){const s=S.sectors[sid];if(!s||!s.ast)return 0;let t=0;for(const a of s.ast)if(!a.rift&&!a.comet)t+=oreTotal(a);return Math.floor(t)}
// the cap on the amount for the chosen kind, or null when there is none
function pjfCap(R,F){if(!R)return null;if(F.kind==='haul')return Math.floor((R.stock||{})[F.item]||0);if(F.kind==='mine')return Math.min(500,pjfRock(R.sid));return null}
// before a panel draws: a Haul job picks a good the store holds, and the amount stays within the cap
function pjfFix(R,goods){const F=pjForm;if(!R)return;const st=R.stock||{};
  if(F.kind==='haul'&&!((st[F.item]||0)>=1)){let b=null,bn=0;const gg=typeof pjfGrp==='function'?goods.filter(k=>pjfGrpOf(k)===pjfGrp()&&(st[k]||0)>=1):[];for(const k of (gg.length?gg:goods)){const n=st[k]||0;if(n>bn){bn=n;b=k}}if(b)F.item=b}
  const cap=pjfCap(R,F);if(cap!=null&&cap>=1)F.n=Math.max(1,Math.min(F.n||1,cap))}
// after it draws: stock on the goods, the cap beside the amount, the kind's line, and Post off when it can't be done
function pjfPatch(h,R,goods,cash,bid){if(!R||typeof h!=='string')return h;const F=pjForm,st=R.stock||{},cap=pjfCap(R,F),haul=F.kind==='haul';
  if(cash!=null&&bid!=null)h=h.replace(/(<button[^>]*data-(?:act|co)="pjpost"[^>]*?)(\s*disabled)?>/,(m,a)=>`${a}${cash>=bid?'':' disabled'}>`);
  h=h.replace(/(<button[^>]*data-(?:act|co)="pjf" data-arg="item:(\w+)")([^>]*)>([\s\S]*?)<\/button>/g,(m,a,k,b,lab)=>{if(!goods.includes(k))return m;const n=Math.floor(st[k]||0),off=haul&&n<1;
    b=b.replace(/\s*title="[^"]*"/,'');return`${a}${b}${off?' disabled':''} title="${n} in the store">${lab} <span class="mono" style="opacity:.7">${n}</span></button>`});
  const iK=h.lastIndexOf('data-arg="kind:');if(iK>=0&&PJF_SAY[F.kind]){const iE=h.indexOf('</div>',iK);if(iE>=0)h=h.slice(0,iE+6)+`<div class="note" style="margin:0 0 6px">${esc(PJF_SAY[F.kind])}</div>`+h.slice(iE+6)}
  if(cap!=null){const nm=haul&&ITEMS[F.item]?ITEMS[F.item].name:'';h=h.replace(/>(Amount|Tonnes)(:?)<\/span>/,(m,w,c)=>`>${w}${c} <span class="mono">(${haul?`${cap} ${esc(nm)} in the store`:`${cap} t of rock left`})</span></span>`);
    if(F.n>=cap)h=h.replace(/(<button[^>]*data-(?:act|co)="pjf" data-arg="n:(?:1|10)")/g,'$1 disabled');
    if(cap<1){const why=haul?`The store holds no ${esc(nm||'goods')} to haul: post a Supply job to bring some in.`:'No rock left in this system to mine.';
      h=h.replace(/(<button[^>]*data-(?:act|co)="pjpost"[^>]*?)(\s*disabled)?>([\s\S]*?<\/button>)/,`$1 disabled>$3<div class="note" style="margin:4px 0 0;color:var(--danger)">${why}</div>`)}}
  return h}
// ---- any good in a Supply or Haul job (Matt, 12 Dec 2026: "Apparently the AI can do it but I can't create a job for fuel cells")
// pjPost took any good, but the panels offered only eleven at a depot and six at a colony, while the company overseer posted
// Fuel Cell runs for its colonies. Every panel now lists every traded good, in groups; Haul lists only goods the store holds.
// A Supply job for a good no market that deals with you has in stock says so under the goods: its taker may come back empty.
const PJF_GROUPS=[['Ore',['fe','cu','ir','xc','au','nu']],['Gas',['hy','nt','kr','sv','hl']],['Refined',['plate','wire','coil','lattice','core']],
  ['Gas parts',['fcell','cpack','pcell','catal','fcore']],['Colony',['food','med','bm']],['Munitions',['missile','torpedo','swarm','drone','tune','beacon']],
  ['Building',['frame','keel','colkit','rigkit','kit_depot','kit_station']],['Freeport only',['matrix','seal']]];
const PJF_GOODS=PJF_GROUPS.flatMap(g=>g[1]);
// a colony's own panel (487_colcrew.js) resets the good to Food when it is not in CC.goods, which nothing else reads
CC.goods=PJF_GOODS.slice();
// swap a panel's own row of goods for the grouped list (attr: 'act' at a dock, 'co' on the Company screen)
// (Matt, 12 Dec 2026: "Make sure filters are in place to not overwhelm the player") the goods sit behind category tabs: one
// group shows at a time, the group of the picked good; picking a tab picks that group's first good (for Haul, the one the store
// holds most of). Haul shows only tabs with goods in the store.
function pjfGrpOf(k){const g=PJF_GROUPS.find(x=>x[1].includes(k));return g?g[0]:PJF_GROUPS[0][0]}
function pjfGrp(){return pjfGrpOf(pjForm.item)}
// a tab's goods, as a panel offers them (Haul: only goods the store holds)
function pjfInGrp(nm,st,haul){const g=PJF_GROUPS.find(x=>x[0]===nm);return g?g[1].filter(k=>ITEMS[k]&&(!haul||((st||{})[k]||0)>=1)):[]}
// picking a tab: the group's first good, or for Haul the one the store holds most of
function pjfPickGrp(nm,st){const F=pjForm,haul=F.kind==='haul',L=pjfInGrp(nm,st,haul);if(!L.length)return;if(L.includes(F.item))return;
  F.item=haul?L.slice().sort((a,b)=>(st[b]||0)-(st[a]||0))[0]:L[0]}
// the store the open panel posts for (a colony's or a depot's)
function pjfStore(){const F=pjForm;try{const P=S.player,key=String(F.at&&/^C\d+$/.test(F.at)?F.at:F.sid||F.at||'');if(/^C\d+$/.test(key)){const c=(S.cols||[]).find(x=>ccKey(x)===key);return(c&&c.store)||{}}
  const R=S.stations[key]||(P&&S.stations[P.sector]);return(R&&R.stock)||{}}catch(e){return{}}}
{const o=coClick;coClick=function(act,arg){if(act==='pjf'&&/^grp:/.test(String(arg))){pjfPickGrp(String(arg).slice(4),pjfStore());renderCompany();return}return o.apply(this,arguments)}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='pjf'&&/^grp:/.test(String(arg))){pjfPickGrp(String(arg).slice(4),pjfStore());renderDock();return}return o.apply(this,arguments)},'1032_pjform');}
function pjfGoodsRow(h,R,P){if(typeof h!=='string')return h;const F=pjForm,st=(R&&R.stock)||{},haul=F.kind==='haul';
  const re=/<div[^>]*>(?:\s*<button[^>]*data-(act|co)="pjf" data-arg="item:\w+"[^>]*>[\s\S]*?<\/button>)+\s*<\/div>/;const m=h.match(re);if(!m)return h;const attr=m[1];
  const btn=k=>attr==='act'?`<button class="btn sm${F.item===k?' pri':''}" type="button" data-act="pjf" data-arg="item:${k}">${esc(ITEMS[k].name)}</button>`
    :`<button class="${F.item===k?'on':''}" type="button" data-co="pjf" data-arg="item:${k}">${gIcon(k,14)}${esc(ITEMS[k].name)}</button>`;
  const tab=(nm,on)=>attr==='act'?`<button class="btn sm${on?' pri':''}" type="button" data-act="pjf" data-arg="grp:${esc(nm)}">${esc(nm)}</button>`
    :`<button class="${on?'on':''}" type="button" data-co="pjf" data-arg="grp:${esc(nm)}">${esc(nm)}</button>`;
  const cur=pjfGrp(),tabs=PJF_GROUPS.map(g=>g[0]).filter(nm=>nm===cur||pjfInGrp(nm,st,haul).length);
  let rows=`<div class="${attr==='co'?'coopts':''}" style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;margin-bottom:6px"><span class="note" style="margin:0 6px 0 0">Show</span>${tabs.map(nm=>tab(nm,nm===cur)).join('')}</div>`;
  const L=PJF_GROUPS.find(g=>g[0]===cur)[1].filter(k=>ITEMS[k]&&(!haul||(st[k]||0)>=1||F.item===k));
  rows+=L.length?`<div class="${attr==='co'?'coopts':''}" style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;margin-bottom:4px">${L.map(btn).join('')}</div>`:`<div class="note" style="margin:0 0 6px">The store holds no goods.</div>`;
  if(F.kind==='supply'&&R&&ITEMS[F.item]){let src=null;try{src=ccWith(()=>pjSrc(S.stations[R.sid]||R,F.item,'supply',P||S.player))}catch(e){}
    if(!src)rows+=`<div class="note" style="margin:0 0 6px;color:var(--amber)">No market that deals with you has ${esc(ITEMS[F.item].name)} in stock right now: a taker may come back with less than you asked for, or none.</div>`}
  return h.replace(re,rows)}
// the fee for the form as it stands, at a base (sid: a depot's, or a colony's key)
function pjfBid(sid){const F=pjForm;const mean=ccWith(()=>pjMean(F.kind,S.stations[sid],F.item,F.n));return Math.round(mean*(PJB.bids[F.bid]||1))}
// ---- jobs for your colonies, from anywhere you post jobs (Matt, 11 Dec 2026: "In the colony office I can't create jobs. In the
// depot office I can't create jobs for the colony. Need to be able to create jobs for colonies.")
// The colony's own Post a job (its dock's Manage tab and the Jobs office on foot) and Company → Jobs → Post a job tested the
// fee against your own credits, though the fee comes from your company treasury once it is set up (coRun): with a full treasury
// and a thin wallet Post stayed off. Every panel now tests the treasury (djTreas), as Station → Jobs always did. The depot office
// (Station → Jobs, the posting desk on foot) gets a "Post for" row naming this base and each of your colonies, and Company →
// Jobs → Post a job lists your colonies beside your depots under Where: picking a colony shows the colony's own form (Supply,
// Sell from its store, Guard; no Mine).
function pjfColBtns(P,on,attr,arg){return uxCols(P).map(c=>`<button class="${attr==='act'?'btn sm':''}${on===ccKey(c)?(attr==='act'?' pri':'on'):''}" type="button" data-${attr}="pjf" data-arg="${arg}:${ccKey(c)}">${esc(c.name)} <span class="mono" style="opacity:.6">colony</span></button>`).join('')}
// Station → Jobs at your base
{const o=djHtml;djHtml=function(c,P,R){const g=PJF_GOODS.filter(k=>ITEMS[k]),O=(R&&baseOwnerP(R))||P,mine=O===P,C=mine?uxCols(P):[],col=C.find(x=>ccKey(x)===pjForm.at)||null;
  if(!col){if(pjForm.item&&!g.includes(pjForm.item))pjForm.item='plate';try{pjfFix(R,g)}catch(e){console.error(e)}}
  let h=o.apply(this,arguments);
  try{if(!col)h=pjfPatch(pjfGoodsRow(h,R,O),R,g,djTreas(O),pjfBid(R.sid))}catch(e){console.error(e)}
  try{if(C.length){const tag='<div class="h3" style="margin-top:22px">Post a job here',i=h.indexOf(tag);if(i>=0){
      const strip=`<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 8px"><span class="note" style="margin:0">Post for:</span><button class="btn sm${col?'':' pri'}" type="button" data-act="pjf" data-arg="at:${R.sid}">${esc(R.name)}</button>${pjfColBtns(P,col&&ccKey(col),'act','at')}</div>`;
      if(col){const body=ccPostHtml(P,col).replace(/data-co="(pjf|pjpost|pjcancel)"/g,'data-act="$1"');h=h.slice(0,i)+`<div class="h3" style="margin-top:22px">Post a job for ${esc(col.name)}</div>`+strip+body}
      else{const e=h.indexOf('</div>',i);if(e>=0)h=h.slice(0,e+6)+strip+h.slice(e+6)}}}}catch(e){console.error(e)}
  return h}}
// Company → Jobs → Post a job
{const o=jbDetail;jbDetail=function(P,D){if(coPk.crews!=='post'||!D||!D.length)return o.apply(this,arguments);const F=pjForm,g=PJF_GOODS.filter(k=>ITEMS[k]),C=uxCols(P),col=C.find(x=>ccKey(x)===F.sid)||null;
  if(col){const where=`<div class="lab">2 · Where</div><div class="coopts">${D.map(Q=>`<button type="button" data-co="pjf" data-arg="sid:${Q.sid}">${esc(Q.name)}</button>`).join('')}${pjfColBtns(P,F.sid,'co','sid')}</div>`;
    return`<div class="ldname"><b>Post a job for ${esc(col.name)}</b></div>${where}${ccPostHtml(P,col)}`}
  if(!F.sid||!D.some(R=>R.sid===F.sid))F.sid=D[0].sid;if(F.item&&!g.includes(F.item))F.item='plate';const R=S.stations[F.sid];
  try{pjfFix(R,g)}catch(e){console.error(e)}let h=o.apply(this,arguments);
  try{h=pjfPatch(pjfGoodsRow(h,R,P),R,g,djTreas(P),pjfBid(R.sid));if(C.length)h=h.replace(/(<div class="lab">2 · Where<\/div><div class="coopts">[\s\S]*?)(<\/div>)/,(m,a,b)=>a+pjfColBtns(P,F.sid,'co','sid')+b)}catch(e){console.error(e)}return h}}
// a colony's Post a job (its store is the colony's own; it labels Haul "Sell from its store" already)
{const o=ccPostHtml;ccPostHtml=function(P,c){const g=PJF_GOODS.filter(k=>ITEMS[k]),R={sid:ccKey(c),stock:c.store||{}};if(!['supply','haul','guard'].includes(pjForm.kind))pjForm.kind='supply';if(!g.includes(pjForm.item))pjForm.item='food';
  try{pjfFix(R,g)}catch(e){console.error(e)}const h=o.apply(this,arguments);try{return pjfPatch(pjfGoodsRow(h,R,P),R,g,djTreas(P),pjfBid(ccKey(c)))}catch(e){console.error(e);return h}}}
