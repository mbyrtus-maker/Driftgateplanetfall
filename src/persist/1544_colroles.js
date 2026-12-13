//@src persist/1544_colroles.js
// ==== World roles rebalanced (Matt, 13 Dec 2026; persistent test copy only). Matt: "Forge drop mining. Cheaper upgrades at your
// bases for lab. Make the trade and mercantile changes also change the names. And balance the types as suggested."
//  - Forge world: rock worlds only (no longer ice); the "base crews within 2 jumps mine 25% (50%) faster" bonus is gone. It keeps
//    the hull discount at the owner's stations within 2 jumps, the colony's +50% (+100%) output and its fast workshops.
//  - Lab world: keeps its R&D bonus (1535_labbonus.js, 20% (40%)). "Cheaper upgrades": upgrades in place are gone (334_rd.js,
//    7 Nov 2026: a better grade is bought from the maker that invented it), so the Lab makes that purchase cheaper: maker parts
//    and systems a pilot buys at a Market in their Lab world's system or within 2 jumps cost 15% (30%) less. The maker is paid
//    the lower price, so credits only move and no goods are made.
//  - Trade world becomes the Smugglers' Haven (id 'trade' kept, so saves and 514_unbjoin's stolen-goods check still read it):
//    tax x1.5 (x2), and from Metropolis its market takes stolen goods, as before. Rock and gas worlds.
//  - Mercantile world becomes the Bazaar world (id 'merc' kept): no tax multiplier any more (that was the Haven's job). Its market
//    pad pays sellers 10% (20%) more, +5% (+10%) more for each rare good stocked 20 t+ (Aurorite, Helion, Kryon), paid by the
//    owner as before; buyers pay no market fee there; and the owner takes market dues of 5% (10%) of every trade's value at its
//    pad, +2.5% (+5%) per rare good stocked, paid as colony tax is (coMint, into the owner's books). And luxury trade, its main
//    income: each hour it sells its people 0.1 t of each rare good per thousand of them, from its store (used up, as food is),
//    and the owner is paid 180 (360) cr per thousand people an hour for each rare good it had on hand: up to +45% (+90%) of a
//    colony's base tax with all three, set by its people and its supply, not by its tax rate or unrest. Ice and ocean worlds.
//  - Two roles on every world type: ice Lab or Bazaar; rock Forge or Haven; jungle Farm or Lab; ocean Farm or Bazaar; gas
//    Refinery or Haven. A colony whose role no longer fits its world (a Forge on ice, a Haven on an ocean world) moves once to the
//    nearest fit (ice Forge to Bazaar, ocean Haven to Bazaar) with no retooling time, and its owner may change it once more.
ROLE.forge.w=['rock'];ROLE.trade.n='Smugglers\' Haven';ROLE.trade.w=['rock','gas'];ROLE.merc.n='Bazaar world';ROLE.merc.w=['ice','ocean'];
XS.forge.mine=[0,0];
// tuned the same evening (Matt: "Go with yours"): the tax roles down, the goods roles up (see "World role numbers tuned")
ROLE.trade.k=[1.1,1.2];ROLE.farm.k=[3,5];XS.forge.out=[1.5,3];ROLE_D.farm='Food x3 (x5); your colonies here and next door eat 25% (50%) less';
// the AI powers take the first role on a world's list (after Farm when short of Food, Forge when it can): Refinery before Haven
{const ord=['farm','forge','refinery','lab','merc','trade'];ROLE_IDS.sort((a,b)=>(ord.indexOf(a)+1||99)-(ord.indexOf(b)+1||99))}
const CR={lab:[.15,.3],lux:{use:.1,pay:[70,140]},bz:{sell:[.1,.2],rareSell:[.05,.1],dues:[.05,.1],rareDues:[.025,.05]},mv:{ice:{forge:'merc',trade:'merc'},ocean:{trade:'merc'},jungle:{trade:'lab',forge:'lab',merc:'lab'},gas:{}}};
ROLE_D.forge='hulls 10% (20%) cheaper at your stations within 2 jumps; colony output +150% (+300%), workshops twice as fast';
ROLE_D.lab='R&D at nearby makers 20% (40%) faster; maker parts and systems you buy within 2 jumps cost 15% (30%) less';
ROLE_D.trade='tax x1.1 (x1.2); from Metropolis its market takes stolen goods';
ROLE_D.merc='luxury trade: sells its people Aurorite, Helion and Kryon from its store, paying you 70 (140) cr an hour per thousand people for each it has; its market pays sellers 10% (20%) more, +5% (+10%) for each of Aurorite, Helion and Kryon stocked (20 t+); no market fee for buyers; you take dues of 5% (10%) of every trade there, +2.5% (+5%) per rare good stocked';
// ---- the Bazaar: no tax multiplier (1520's coMint wrapper reads mcK)
mcK=function(){return 1};
function bzK(c,tbl,rare){if(!c||!roleHas(c,'merc'))return 0;const lv=roleLv(c);return tbl[lv]+rare[lv]*xsRare(c).length}
function bzCol(c){const C=c&&c.kind==='col'&&c.col;return C&&c.market&&c.market===C.store&&roleHas(C,'merc')?C:null}
// 1520's sell wrapper paid a flat 10% (20%); the Bazaar's pays that plus the rare goods' share (worked from the base price again)
{const o=mSell;mSell=function(c,id){const C=bzCol(c);if(!C)return o.apply(this,arguments);let v;const k0=XS.merc.sell;XS.merc.sell=[0,0];try{v=o.apply(this,arguments)}finally{XS.merc.sell=k0}
  return Math.max(1,Math.floor(v*(1+bzK(C,CR.bz.sell,CR.bz.rareSell))))}}
// buyers pay no market fee at a Bazaar
{const o=mBuy;mBuy=function(c,id){const C=bzCol(c);if(C&&!mStP(c,id))return Math.ceil(mBase(c,id));return o.apply(this,arguments)}}
// market dues: every trade at a Bazaar's pad pays its owner a share of its value, as colony tax does
function bzDues(C,val){if(!C||!(val>0)||C.owner==='neutral'||NET.cl)return 0;const k=bzK(C,CR.bz.dues,CR.bz.rareDues);C.bzx=(C.bzx||0)+val*k;const n=Math.floor(C.bzx);if(n<=0)return 0;C.bzx-=n;
  const got=coMint(C,n);C.bzPaid=(C.bzPaid||0)+got;return got}
{DOCK_ACT.on(['sell','buy'],o=>function(act,arg){let C=null,P0=null;try{if(!NET.cl&&S.player&&S.player.docked==='col'){C=bzCol(dockCtx());if(C)P0=S.player.credits}}catch(e){}
  const r=o.apply(this,arguments);try{if(C&&P0!=null){const d=Math.abs(S.player.credits-P0);if(d>0)bzDues(C,d)}}catch(e){console.error(e)}return r},'1544_colroles');}
// luxury trade: each hour a Bazaar sells its people CR.lux.use t of each rare good per thousand of them (from its store: the goods
// are used up, as food is) and its owner is paid CR.lux.pay cr per thousand people for each rare good it had to sell, as colony tax is
function bzLux(c){if(!c||NET.cl||!roleHas(c,'merc')||c.owner==='neutral'||c.sabDark>S.T)return;const h=coH(),st=c.store,lv=roleLv(c),L=c.lux=c.lux||{};let pay=0;
  for(const k of XS.rare){if((st[k]||0)<1){L[k]=0;continue}L[k]=(L[k]||0)+CR.lux.use*c.pop*h;const n=Math.min(Math.floor(L[k]),Math.floor(st[k]||0));if(n>0){coBurn(st,k,n);L[k]-=n}if(L[k]>1)L[k]=1;pay+=CR.lux.pay[lv]*c.pop*h}
  c.luxX=(c.luxX||0)+pay;const m=Math.floor(c.luxX);if(m>0){c.luxX-=m;const got=coMint(c,m);c.luxPaid=(c.luxPaid||0)+got}}
{const o=coTick;coTick=function(c){const r=o.apply(this,arguments);try{bzLux(c);crRefine(c)}catch(e){console.error(e)}return r}}
// a Refinery in bigger batches: up to 4 (6) of each cell a tick, and room for 240 Fuel Cells, 160 Plasma Cells, 80 Catalyst
// (505's batches stop at 60/40/20); still only from the gas and parts in its store
function crRefine(c){if(!c||NET.cl||!roleHas(c,'refinery')||c.sabDark>S.T)return;const st=c.store,n=roleLv(c)?6:4;craftAbstract(st,'fcell',n,240);craftAbstract(st,'pcell',n,160);if(c.stage>=3)craftAbstract(st,'catal',2,80)}
// ---- the Lab: maker parts and systems cost less within 2 jumps of your Lab world (since 7 Nov 2026 a better part is bought
// from the maker that invented it, not upgraded in place, so buying it is the upgrade). The maker takes less: credits only move.
function lbHere(P){try{P=P||S.player;if(!P||!P.sector)return 0;const me=pkey();let b=0;
  for(const c of S.cols||[]){if(!roleHas(c,'lab')||!fgOwnerMatch(c,'player',me))continue;if(c.sid===P.sector||roleNear(P.sector,c))b=Math.max(b,CR.lab[roleLv(c)])}return b}catch(e){return 0}}
{const o=mBuy;mBuy=function(c,id){const v=o.apply(this,arguments);try{if(v>0&&mStP(c,id)){const k=lbHere();if(k>0)return Math.max(1,Math.ceil(v*(1-k)))}}catch(e){}return v}}
// the Market says so
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const k=lbHere(),c=k&&dockCtx();if(k&&c&&c.market&&mR(c)){const B=$('dBody');if(B&&!B.querySelector('.lbnote')){const n=document.createElement('div');n.className='note lbnote';n.style.margin='4px 0';
    n.textContent=`Your Lab world nearby: maker parts and systems cost you ${Math.round(k*100)}% less here.`;B.prepend(n)}}}catch(e){}return r},'1544_colroles');}
// ---- moving colonies whose role no longer fits their world
function crFix(c){const ty=PLANETS[c.sid]&&PLANETS[c.sid].type,L=roleOK(c);if(!ty)return false;let ch=false;
  const pick=old=>{const m=(CR.mv[ty]||{})[old];return m&&L.includes(m)?m:L[0]||null};
  if(c.role&&!L.includes(c.role)){const was=c.role;c.role=pick(was);if(c.role2===c.role)c.role2=null;ch=[was,c.role]}
  if(c.role2&&!L.includes(c.role2)){const nx=L.find(r=>r!==c.role)||null;c.role2=nx;ch=ch||[null,nx]}
  if(ch){c.roleCh=0;c.roleOff=0;if(c.owner==='player'){try{keyFeed(c.pid||'me',`${c.name}'s world roles were rebalanced: ${ch[0]?`its ${ROLE[ch[0]]?ROLE[ch[0]].n:ch[0]} role doesn't fit ${PLANETS[c.sid].name} any more, so it is now a ${ROLE[c.role].n}`:'its second role moved'}. No retooling time, and you can change its role once more.`,'info')}catch(e){}}}
  return!!ch}
function crMigrate(){if(!S||NET.cl||!S.cols)return;if((S.crV||0)>=1)return;for(const c of S.cols)try{crFix(c)}catch(e){console.error(e)}S.crV=1}
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);try{crMigrate()}catch(e){console.error(e)}return r}}
{const o=migrate;migrate=function(){const r=o.apply(this,arguments);try{crMigrate()}catch(e){console.error(e)}return r}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!S.crV)crMigrate()}catch(e){console.error(e)}return r},'1544_colroles');}
// ---- the colony card: drop 1520's Mercantile income line and its mining line, show the Bazaar's market and dues
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{if(!c)return h;h=h.replace(/<div class="note" style="margin:4px 0">Mercantile trade:[\s\S]*?<\/div>/,'').replace(/, base crews within 2 jumps mine \+\d+%/,'');
  if(roleHas(c,'merc')){const rs=xsRare(c);const t=`<div class="note" style="margin:4px 0">Bazaar: luxury trade <b class="amber">${fmt(Math.round(XS.rare.filter(k=>(c.store||{})[k]>=1).length*CR.lux.pay[roleLv(c)]*c.pop))} cr/h</b> now${c.luxPaid?` (${fmt(c.luxPaid)} cr so far)`:''}; sellers get <b class="amber">+${Math.round(bzK(c,CR.bz.sell,CR.bz.rareSell)*100)}%</b>, your dues <b class="amber">${(bzK(c,CR.bz.dues,CR.bz.rareDues)*100).toFixed(1)}%</b> of each trade${c.bzPaid?` (${fmt(c.bzPaid)} cr so far)`:''}. Rare goods stocked: ${XS.rare.map(k=>`${esc(ITEMS[k].name)} ${rs.includes(k)?'✓':`✗ (${fmt(Math.floor((c.store||{})[k]||0))}/${XS.rareMin})`}`).join(' · ')}.</div>`;
    h=h.replace(/(<\/div>\s*)$/,t+'$1')}}catch(e){console.error(e)}return h}}
