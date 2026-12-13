//@src persist/1520_coltypes.js
// ==== Mercantile worlds on ice, Forge worlds on rock, and the rare and rich deposits behind them (Matt, 13 Dec 2026; persistent
// test copy only). Matt: "Add new colony type mercantile. It applies to ice worlds. They have rare resources that boost sales at
// these types of worlds. Give them autorite shots for extraction, rift stone mines, and rare gas deposits." / "Add forge world
// type to rock world's they boost production in space and on the colony. And have rich mineral deposits." / "You can choose to
// make your colony these. Like farm world or lab world."
// So both are world roles (505_roles.js), picked at City (a second role at Metropolis, bonus doubled), like Farm and Lab:
//  - Mercantile world (ice worlds only, new): the colony's trade income (every tax payment, through coMint) x1.25 (x1.5), and
//    +15% (+30%) more for each rare good its store holds at least XS.rareMin of: Aurorite, Helion, Kryon (luxury trade:
//    they draw buyers, they aren't used up). Pilots selling at its Market pad get 10% (20%) more, paid by the colony's owner.
//  - Forge world (rock worlds, as before also ice): hulls 10% (20%) cheaper at the owner's stations within 2 jumps, as before; and
//    now production: the colony's specialty output +50% (+100%) and its plate and conduit workshops twice as fast; in space, the
//    owner's base crews within 2 jumps mine 25% (50%) faster. Real rock only: nothing is made.
//  - Ice worlds gain three sites (deposits, worked like any other: survey, core sample, Rig Kit, or the colony's output): an
//    Aurorite shaft (twice a deposit's size) and two rare gas vents (Helion, Kryon). A vent's rig fuels itself on its gas.
//    (Riftstone mines stood on them for the first half hour; Matt, the same day: "Remove rift stone mines from ice worlds. Those
//    will remain rare space finds." xsNoMines takes them out of a running galaxy; the Mercantile bonus counts Kryon instead.)
//  - Rock worlds gain two rich lodes (Ferrite, Cuprite or Iridium) at XS.lode times a deposit's size.
//  - New galaxies are made with them; a running galaxy gets them once on load, booked through devLedger as natural rock (as the
//    gas fields and 1494's richer sites were). Guests build the same sites from the seed (prMake), so markers and names match.
const XS={rareMin:20,rare:['au','hl','kr'],ice:[['shaft','au',2],['mine','rift',1],['vent','hl',1],['vent','kr',1]],lode:2.5,lodeN:2,lodeK:['fe','cu','ir'],
  merc:{tax:[.25,.5],rareK:[.15,.3],sell:[.1,.2]},forge:{out:[.5,1],mine:[.25,.5]}};
// ---- the sites
function xsExtra(sid,L){const ty=PLANETS[sid]&&PLANETS[sid].type;if(ty!=='ice'&&ty!=='rock')return[];const r=prRng(prHash('xs'+sid)),out=[],all=L.slice();
  const want=ty==='ice'?XS.ice:Array.from({length:XS.lodeN},()=>['lode',null,XS.lode]);
  for(const[xk,k0,mul]of want){let x=0,z=0,n=0;do{x=(r()*2-1)*PF.EDGE*.8;z=(r()*2-1)*PF.EDGE*.8;n++}while(n<60&&(hyp(x,z)<1600||all.some(s=>hyp(s.x-x,s.z-z)<1800)));
    const k=k0||XS.lodeK[Math.floor(r()*XS.lodeK.length)],amt=Math.round((PR.depAmt[0]+r()*(PR.depAmt[1]-PR.depAmt[0]))*mul);
    const s={i:L.length+out.length,x:Math.round(x),z:Math.round(z),k,amt,rev:0,smp:0,kn:{},rig:null,xk};out.push(s);all.push(s)}
  // (Matt, 13 Dec 2026: "Remove rift stone mines from ice worlds. Those will remain rare space finds.") the mine is still drawn
  // from the seed, so the shaft and vents keep the places they had, then left out
  const keep=out.filter(s=>s.xk!=='mine');keep.forEach((s,j)=>s.i=L.length+j);return keep}
// a galaxy made while Riftstone mines stood (13 Dec 2026): each mine goes, booked through devLedger as the rock came; the sites
// after it move up one place (their rigs follow); a rig on a mine is packed, its kit and silo to its owner (a pilot's vault, a
// power's stores; else the system's debris)
function xsNoMines(L,sid,book){const j=L.findIndex(s=>s.xk==='mine'&&!s.m);if(j<0)return false;const go=()=>{const m=L[j];
  if(!NET.cl&&m.rig){const R=prRig(m.rig);if(R){const got={};inv.addAll(got,R.kit||{});inv.addAll(got,R.silo||{});let P=null;try{P=R.owner==='player'?pilotOfKey(R.pid||'me'):null}catch(e){}
    const to=P?(P.vault=P.vault||{}):R.owner!=='player'?S.econ.stock[R.owner]:null;if(to)inv.addAll(to,got);else if(S.sectors[sid])toDebris(S.sectors[sid],got);
    S.rigs=S.rigs.filter(x=>x!==R);if(R.owner==='player')try{keyFeed(R.pid||'me',`Your rig on ${PLANETS[sid].name}'s Riftstone mine was packed (Riftstone stays a find in space): ${P?'its kit and silo are in your vault':'its kit and silo were left in the system\'s debris'}.`,'info')}catch(e){}}}
  L.splice(j,1);for(let i=j;i<L.length;i++){const s=L[i];s.i=i;if(s.rig&&!NET.cl){const R=prRig(s.rig);if(R)R.i=i}}};
  if(book&&S.ledger0)devLedger(go);else go();return true}
function xsHas(L){return L.some(s=>s.xk)}
{const o=prMake;prMake=function(sid){const L=o.apply(this,arguments);try{if(!xsHas(L))L.push(...xsExtra(sid,L))}catch(e){console.error(e)}return L}}
// a running galaxy: once, on the server (or a host), booked as natural rock
function xsInit(){if(!S||NET.cl||S.training||!S.pres||S.xsV)return;const go=()=>{for(const sid in S.pres){const L=S.pres[sid];if(!xsHas(L))L.push(...xsExtra(sid,L))}};
  if(S.ledger0)devLedger(go);else go();S.xsV=1}
function xsMinesGone(){if(!S||NET.cl||S.training||!S.pres||S.xsV2)return;for(const sid in S.pres)xsNoMines(S.pres[sid],sid,true);S.xsV2=1}
// a guest whose copy of a world predates them makes the same sites (its amounts are only for show; the server's count)
{const o=prSites;prSites=function(sid){const L=o.apply(this,arguments);try{if(NET.cl&&L.length&&L.some(s=>s.xk==='mine'))xsNoMines(L,sid,false);if(NET.cl&&L.length&&!xsHas(L)&&PLANETS[sid]&&(PLANETS[sid].type==='ice'||PLANETS[sid].type==='rock'))L.push(...xsExtra(sid,L))}catch(e){}return L}}
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);try{xsInit();xsMinesGone()}catch(e){console.error(e)}return r}}
{const o=migrate;migrate=function(){const r=o.apply(this,arguments);try{xsInit();xsMinesGone()}catch(e){console.error(e)}return r}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!S.xsV)xsInit();if(!S.xsV2)xsMinesGone()}catch(e){console.error(e)}return r},'1520_coltypes');}
// the ledger: a Riftstone mine's rock is Xenocrystal (442 adds it under 'rift', which no raw total reads)
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Planets'];if(L){let n=0;for(const sid in S.pres||{})for(const s of S.pres[sid])if(!s.m&&s.k==='rift')n+=s.amt||0;delete L.rift;if(n){L.xc+=n;r.tot.xc+=n}}}catch(e){console.error(e)}return r},'1520_coltypes');}
// names
const XS_N={shaft:'shaft',mine:'mine',vent:'vent',lode:'rich lode'};
{const o=prWhat;prWhat=function(s){try{if(s&&s.xk&&!s.m)return`${ITEMS[s.k].name} ${XS_N[s.xk]||'deposit'}`}catch(e){}return o.apply(this,arguments)}}
// a gas vent's rig fuels itself: before 442 asks its silo for gas, one unit of the vent's gas goes up the pipe (ground to silo)
{const o=prRigWork;prRigWork=function(R){try{const s=prSiteOf(R);if(s&&!s.m&&GASES.includes(s.k)&&s.amt>0){const si=R.silo=R.silo||{};if(!GASES.some(g=>(si[g]||0)>=1)&&invMass(si)<PR.silo){s.amt--;inv.add(si,s.k,1)}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// ---- the Mercantile role
ROLE.merc={n:'Mercantile world',k:[1,2],w:['ice']};if(!ROLE_IDS.includes('merc'))ROLE_IDS.push('merc');
const ROLE_D={farm:'Food x2 (x3); your colonies here and next door eat 25% (50%) less',forge:'hulls 10% (20%) cheaper at your stations within 2 jumps; colony output +50% (+100%), workshops twice as fast; your base crews within 2 jumps mine 25% (50%) faster',
  lab:'R&D at nearby makers 15% (30%) faster',trade:'tax x1.5 (x2); a Metropolis market takes stolen goods',refinery:'turns its gas into Fuel and Plasma Cells (Catalyst at Metropolis)',
  merc:'trade income x1.25 (x1.5), +15% (+30%) for each of Aurorite, Helion and Kryon stocked (20 t+); sellers at its market get 10% (20%) more'};
function xsRare(c){const st=c.store||{};return XS.rare.filter(k=>(st[k]||0)>=XS.rareMin)}
function mcK(c){if(!c||!roleHas(c,'merc'))return 1;const lv=roleLv(c);return 1+XS.merc.tax[lv]+XS.merc.rareK[lv]*xsRare(c).length}
{const o=coMint;coMint=function(c,n){try{const k=mcK(c);if(k!==1&&n>0){const m=n*k+(c.mcx||0),out=Math.floor(m);c.mcx=m-out;return out>0?o.call(this,c,out):0}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// sellers at a Mercantile colony's market pad (someone else's colony: the market is its store, the owner pays)
{const o=mSell;mSell=function(c,id){const v=o.apply(this,arguments);try{const C=c&&c.kind==='col'&&c.col;if(C&&c.market&&c.market===C.store&&roleHas(C,'merc'))return Math.max(1,Math.floor(v*(1+XS.merc.sell[roleLv(C)])))}catch(e){}return v}}
// ---- the Forge role's production
function fgOwnerMatch(c,owner,pid){return c.owner===owner&&(owner!=='player'||String(c.pid||'me')===String(pid||'me'))}
function fgBest(owner,pid,sid,tbl){let b=0;for(const c of S.cols||[]){if(!roleHas(c,'forge')||!fgOwnerMatch(c,owner,pid))continue;if(c.sid===sid||roleNear(sid,c))b=Math.max(b,tbl[roleLv(c)])}return b}
function fgMineK(R){return R&&R.owner==='player'?fgBest('player',R.pid,R.sid,XS.forge.mine):0}
{const o=coTick;coTick=function(c){const r=o.apply(this,arguments);try{if(c&&roleHas(c,'forge')&&!NET.cl){const h=coH(),st=c.store,dk=c.sabDark>S.T?0:1,x=XS.forge.out[roleLv(c)];
    c.acc.fgOut=(c.acc.fgOut||0)+CO.out*c.pop*h*(1-(c.unrest||0)*.5)*dk*x;
    while(c.acc.fgOut>=1){const L=prSites(c.sid).filter(s=>!s.rig&&prAmt(s)>0);if(!L.length){c.acc.fgOut=0;break}const s=L.sort((a,b)=>prAmt(b)-prAmt(a))[0];let k;
      if(s.m){const w={};for(const g in s.m)if(s.m[g]>0)w[g]=s.m[g];k=wpick(w);s.m[k]--}else{k=s.k;s.amt--}inv.add(st,k,1);c.acc.fgOut-=1}
    if(c.stage>=2&&dk){craftAbstract(st,'plate',2,400);craftAbstract(st,'wire',1,200)}}}catch(e){console.error(e)}return r}}
// off screen: a boosted depot's mining crews cut the extra share of rock (as crewTick does, from this system's rocks)
{const o=crewTick;crewTick=function(){const r=o.apply(this,arguments);try{if(NET.cl)return r;for(const R of Object.values(S.stations||{})){if(!R||R.owner!=='player'||R.kind!=='depot'||!(R.crew||[]).length||WORLDS[R.sid])continue;const x=fgMineK(R);if(!x)continue;const s=S.sectors[R.sid];if(!s)continue;
    for(const c of R.crew){if(c.laid||c.job!=='mine'||!DEP.mine[c.cls])continue;c.fgAcc=(c.fgAcc||0)+DEP.mine[c.cls]*DEP.crewT/60*x;let want=Math.floor(c.fgAcc);c.fgAcc-=want;
      for(const a of s.ast.filter(q=>!q.rift&&!q.comet&&oreTotal(q)>0)){if(want<=0)break;while(want>0&&oreTotal(a)>0){const q=mainOre(a);inv.take(a.ore,q,1);inv.add(R.stock,q,1);want--}if(oreTotal(a)<=0)removeAst(s,a)}}}}catch(e){console.error(e)}return r}}
// in view: a boosted crew's drill runs faster
{const o=crewThink;crewThink=function(e,dt){let m0=null;try{if(e&&e.job==='mine'&&DEP.mine[e.cls]){const x=fgMineK(S.stations[e.crewR]);if(x){m0=DEP.mine;DEP.mine={...m0,[e.cls]:m0[e.cls]*(1+x)}}}}catch(err){}
  try{return o.apply(this,arguments)}finally{if(m0)DEP.mine=m0}}}
// ---- the colony card: what each role does, and the Mercantile bonus now
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{if(!c)return h;const L=roleOK(c);if(!L.length)return h;
  let t=`<div class="note" style="margin:4px 0">${L.map(r=>`<b>${esc(ROLE[r].n)}</b>: ${esc(ROLE_D[r]||'')}`).join('<br>')}<br>(Bracketed figures at Metropolis.)</div>`;
  if(roleHas(c,'merc')){const rs=xsRare(c);t+=`<div class="note" style="margin:4px 0">Mercantile trade: income <b class="amber">x${mcK(c).toFixed(2)}</b> now. Rare goods stocked: ${XS.rare.map(k=>`${esc(ITEMS[k].name)} ${rs.includes(k)?'✓':`✗ (${fmt(Math.floor((c.store||{})[k]||0))}/${XS.rareMin})`}`).join(' · ')}.</div>`}
  if(roleHas(c,'forge'))t+=`<div class="note" style="margin:4px 0">Forge works: colony output +${Math.round(XS.forge.out[roleLv(c)]*100)}%, base crews within 2 jumps mine +${Math.round(XS.forge.mine[roleLv(c)]*100)}%.</div>`;
  const X=prSites(c.sid).filter(s=>s.xk&&!s.m);if(X.length)t+=`<div class="note" style="margin:4px 0">${esc(PLANETS[c.sid].name)}'s special sites: ${X.map(s=>esc(prWhat(s))).join(', ')}.</div>`;
  h=h.replace(/(<\/div>\s*)$/,t+'$1')}catch(e){console.error(e)}return h}}
