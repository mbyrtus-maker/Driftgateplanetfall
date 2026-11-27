// ============================================================ Planetfall: ruins, wrecks and relics (More planet features doc, 26 Nov 2026)
// Old sites from whoever built the gates. Ruins lie on solid worlds (two Small and sometimes a Large each), wrecks in the
// Middle and Deep bands of gas giants, and a pool of ancient wrecks drifts in open space, turned up by a Scout's anomaly
// scans (about one in six). One Vault per galaxy, found only by following clues.
//   Find: a Scout flying under 300 m within 1.5 km of a ruin; a Scout's probe (F) in a gas giant's band reads wrecks in that
//         band within 3 km. A found site shows to its finder (and their company) on the surface and the map.
//   Dig:  a miner cuts the site with its mining laser (nose on the site, within laser range of its edge). Progress counts only
//         while the beam is on it. Heavy Miner twice as fast as a Light Miner. The Vault: Heavy Miner only. A Light Miner may
//         work the Deep band but the pressure costs it 1 hull every 4 seconds.
//   Core: the last 20% is the core cut. The laser off the site for over 3 s, or hull damage, cracks the core: no relic (its
//         material comes out as salvage instead), the rest of the finds still come.
//   Recover: the finds go straight into the hold; if they don't fit, the dig waits at 99% ("Hold too small: needs X t").
//   Finds (rolled when the site is made, so the ledger counts them from the start under 'Ruins'):
//     Small 6/3 min · 2 Alloy Plate · blueprint 25% · relic 5%
//     Large 16/8 min · a Resonance Core and a Crystal Lattice + an Archivist's log · blueprint 50% · relic 15%
//     Ancient wreck 16/8 min · a Resonance Core and a Crystal Lattice · blueprint 60% · relic 25%
//     Vault 15 min (Heavy) · a Resonance Core, the Vault blueprint (builds the real relic), 2 relics
//   (Salvage is in goods, not credits: the economy is closed, so a site's worth is mostly its blueprint and relic.)
//   Relics are grade-5-class parts with one odd trait (variants, spec 'relic'); they can't be built, only found. A blueprint
//   lets its owner build a Pattern copy (the same trait, weaker) at a Station of their own; the Vault's builds the real one.
//   The Vault: Large sites hold Archivist's logs; decode one (1,500 cr) at a Freeport Compact station or a Lab world to narrow
//   the Vault to 2-3 planets; on each candidate a Scout visits three echo points in order (only a decoded log shows them);
//   the right planet's echoes reveal the Vault.
// Also here (planet jobs that need digging): Dig guard (a power's abstract dig at a site it knows: stay within 2 km for
// 150 cr a minute) and Wreck salvage (a capital lost in a planet's system falls to the surface; cut 20 min (10 Heavy) of laser
// time, the Freeport Compact takes half).
// (the Hangar module renames every "Vault" in the feed and dock messages to "Hangar"; a word joiner keeps this one)
const RU_V='Vau\u2060lt';
const RU={sz:{S:{n:'Small ruin',r:60,lt:[360,180],bp:.25,rel:.05},L:{n:'Large ruin',r:150,lt:[960,480],bp:.5,rel:.15,log:1},
    A:{n:'Ancient wreck',r:125,lt:[960,480],bp:.6,rel:.25},V:{n:'The '+RU_V,r:175,lt:[0,900],bp:1,rel:1},C:{n:'Capital wreck',r:110,lt:[1200,600],bp:0,rel:0}},
  findR:1500,findAlt:300,probeR:3000,core:.8,coreGap:3,deep:.25,pool:6,anomK:1/6,fee:1500,echoR:350,guardPay:150,guardR:2000,aiEvery:1800,capHalf:.5,
  wreckNm:{S:'Small wreck',L:'Large wreck'}};
const RELICS={rshrike:{slot:'weapon',name:'Gate-forged cannons',gain:'+40% damage, 20% more range',cost:'−20% fire rate',m:{dmg:1.4,rof:.8},f:{shotTtl:1.2}},
  raegis:{slot:'shield',name:'Builder\'s aegis',gain:'+20 shield; recharge starts after 1 s and runs twice as fast',cost:'−10% top speed',a:{sCap:20},m:{maxSpd:.9},f:{shDelay:1,shRegK:2}},
  rheart:{slot:'power',name:'Gate heart',gain:'+60% energy capacity, +30% recharge',cost:'−10% hull',m:{eCap:1.6,eRegen:1.3,hull:.9}},
  rwake:{slot:'engine',name:'Wake drive',gain:'+30% top speed, +20% turn',cost:'Afterburner uses 30% more energy',m:{maxSpd:1.3,turn:1.2},f:{boostK:1.3}},
  rskin:{slot:'armor',name:'Builder\'s skin',gain:'+60 hull, +8% damage reduction',cost:'−10% turn',a:{hull:60,dr:.08},m:{turn:.9}},
  rfold:{slot:'cargo',name:'Folded hold',gain:'+80% hold',cost:'Always handles as at least half laden',m:{cargo:1.8},f:{ladenMin:.5}}};
const RELIC_R={core:1,plate:2},PATT_R={core:1,coil:1,plate:2};
// salvage by site size (the finds never outweigh a Heavy Miner's 80 t hold; a Small one with a relic just fits a Light Miner's 30 t)
const RU_SAL={S:{plate:2},L:{core:1,lattice:1},A:{core:1,lattice:1},V:{core:1}};
// relics and their Pattern copies join the variants; blueprints and logs are items with no material in them
(function(){const half=(v,t)=>t==='m'?1+(v-1)*.5:v*.5;for(const id in RELICS){const R=RELICS[id];VARIANTS[id]=Object.assign({spec:'relic',recipe:RELIC_R},R,{id});
  const pm={},pa={},pf={};for(const k in R.m||{})pm[k]=+half(R.m[k],'m').toFixed(3);for(const k in R.a||{})pa[k]=+half(R.a[k],'a').toFixed(3);for(const k in R.f||{})pf[k]=k==='ladenMin'||k==='boostK'||k==='shDelay'?R.f[k]:+(1+(R.f[k]-1)*.5).toFixed(3);
  VARIANTS['p'+id]={slot:R.slot,name:'Pattern '+R.name.replace(/^Builder's /,'').toLowerCase(),spec:'pattern',recipe:PATT_R,gain:'Half the relic\'s gain: '+R.gain,cost:R.cost,m:pm,a:pa,f:pf,id:'p'+id};
  for(const v of[id,'p'+id]){ITEMS['v_'+v]={name:VARIANTS[v].name,recipe:VARIANTS[v].recipe,col:v===id?'#e0b8ff':'#c9a8e8',variant:v};ITEM_ORDER.push('v_'+v)}
  ITEMS['bp_'+id]={name:'Blueprint: '+R.name,recipe:{},col:'#9ec8ff'};ITEMS['bpv_'+id]={name:RU_V+' blueprint: '+R.name,recipe:{},col:'#b8d8ff'};ITEM_ORDER.push('bp_'+id,'bpv_'+id)}
  ITEMS.alog={name:'Archivist\'s log',recipe:{},col:'#d8c8a0'};ITEM_ORDER.push('alog');
  // the variant lists show relics and patterns only to pilots who hold or fit one
  for(const sl of Object.keys(VAR_BY_SLOT)){const base=VAR_BY_SLOT[sl];Object.defineProperty(VAR_BY_SLOT,sl,{configurable:true,enumerable:true,get(){try{const P=S&&S.player;if(!P)return base;const srcs=[P.cargo||{},P.vault||{}];const fit=(P.tune&&P.tune.vr)||{};
    const extra=Object.keys(VARIANTS).filter(id=>{const V=VARIANTS[id];return V.slot===sl&&(V.spec==='relic'||V.spec==='pattern')&&(fit[sl]===id||countIn('v_'+id,srcs)>0)});return base.concat(extra)}catch(e){return base}}})}})();
{const o=dockAction;dockAction=function(act,arg){if(act==='vfit'){const[sl,id]=String(arg).split(':'),V=VARIANTS[id];if(V&&(V.spec==='relic'||V.spec==='pattern')){const c=dockCtx(),P=S.player,srcs=[P.cargo,c&&c.storage||{}];if(!countIn('v_'+id,srcs)){dockErr=V.spec==='relic'?'Relics can\'t be built: they come out of old sites.':'Build a Pattern from its blueprint at a Station of yours first.';return}}}return o.apply(this,arguments)}}
// ---- the sites
function ruL(){S.ruins=S.ruins||[];return S.ruins}
function ruById(id){return ruL().find(s=>String(s.id)===String(id))||null}
function ruName(s){return s.sz==='V'?'The '+RU_V:s.sid&&pfGas(s.sid)&&s.sz!=='C'?RU.wreckNm[s.sz]||RU.sz[s.sz].n:RU.sz[s.sz].n}
function ruLoot(sz,r){const D=RU.sz[sz],L=Object.assign({},RU_SAL[sz]||{}),ids=Object.keys(RELICS),pickI=()=>ids[(r()*ids.length)|0];
  if(sz==='V'){L['bpv_'+pickI()]=1;for(let i=0;i<2;i++){const a=pickI();L['v_'+a]=(L['v_'+a]||0)+1}return L}
  if(r()<D.bp)L['bp_'+pickI()]=1;if(r()<D.rel)L['v_'+pickI()]=1;if(D.log)L.alog=1;return L}
function ruMake(o){const s=Object.assign({id:S.ruN=(S.ruN||1)+1,found:{},dig:0,core:'ok',spent:0},o);ruL().push(s);return s}
function ruSeed(){if(S.ruV)return;S.ruV=1;const r=prRng(prHash('ruins'+(S.seed||S.gid||'')+Object.keys(S.stations).length));const solid=Object.keys(PLANETS).filter(pfSolid),gas=Object.keys(PLANETS).filter(pfGas);
  const spot=(sid)=>{for(let k=0;k<40;k++){const a=r()*TAU,d=2500+r()*7500,x=Math.round(Math.cos(a)*d),z=Math.round(Math.sin(a)*d);const c=coOf(sid),q=c?coPos(c):null;if(q&&hyp(q.x-x,q.z-z)<2500)continue;if(prSites(sid).some(s=>s.x!=null&&hyp(s.x-x,s.z-z)<500))continue;return{x,z}}return{x:4000,z:-4000}};
  for(const sid of solid){const n=2;for(let i=0;i<n;i++)ruMake(Object.assign({sid,sz:'S',loot:ruLoot('S',r)},spot(sid)));if(r()<.55)ruMake(Object.assign({sid,sz:'L',loot:ruLoot('L',r)},spot(sid)))}
  for(const sid of gas){const n=1+((r()*2)|0);for(let i=0;i<n;i++){const sz=r()<.45?'L':'S',band=1+((r()*2)|0),a=r()*TAU,d=1500+r()*7000;ruMake({sid,sz,band,x:Math.round(Math.cos(a)*d),z:Math.round(Math.sin(a)*d),depth:PR.bands[band][0]+30+r()*(PR.bands[band][1]-PR.bands[band][0]-60),loot:ruLoot(sz,r)})}}
  // the ancient wrecks in open space, waiting for a scan to turn them up
  for(let i=0;i<RU.pool;i++)ruMake({sid:null,sz:'A',pool:1,loot:ruLoot('A',r)});
  // the Vault
  const vs=solid[(r()*solid.length)|0];ruMake(Object.assign({sid:vs,sz:'V',hidden:1,loot:ruLoot('V',r)},spot(vs)))}
function ruRebase(){const l=ledger();S.ledger0={tot:l.tot,credits:l.credits}}
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);try{if(S&&!S.training){ruSeed();ruRebase()}}catch(e){console.error(e)}return r}}
{const o=migrate;migrate=function(st){const r=o.apply(this,arguments);try{if(S&&!S.training&&!S.ruV){ruSeed();ruRebase()}}catch(e){console.error(e)}return r}}
{const o=ledger;ledger=function(){const r=o.apply(this,arguments);try{const L=r.L['Ruins']=rawZ();for(const s of S.ruins||[])invVec(s.loot||{},L);for(const e of RAWS)r.tot[e]+=L[e]}catch(e){console.error(e)}return r}}
function ruPos(s){if(!s.sid)return{x:s.x,y:s.y,z:s.z};if(pfGas(s.sid))return{x:s.x,y:PF.Y+pfH(s.sid,s.x,s.z)-(s.depth||200),z:s.z};return{x:s.x,y:PF.Y+pfH(s.sid,s.x,s.z)+(s.sz==='V'?110:0),z:s.z}}
function ruSeen(s,P){P=P||S.player;return!s.spent&&!s.pool&&(!s.hidden||s.found[pkeyOf(P)])&&!!s.found[pkeyOf(P)]}
function ruFound(s,P,how){const k=pkeyOf(P);if(s.found[k])return;s.found[k]=1;if(P===S.player){flash(`${ruName(s)} found${s.sid?' on '+PLANETS[s.sid].name:''}: ${how}.`);feed(`⌖ ${ruName(s)} found${s.sid?' on '+PLANETS[s.sid].name:' in '+DEF[s.sec||W.sid].name}. A miner can cut it with a mining laser.`,'good')}}
// ---- finding: a Scout low over the ground, a Scout's probe in a gas band, an anomaly scan in quiet space
function ruFindTick(){const P=S.player,p=W&&W.player;if(!p||!p.alive||P.docked||!isScoutCls(P.cls))return;
  if(pfIn(p)&&pfSolid(W.sid)&&pfAgl(p)<RU.findAlt)for(const s of ruL()){if(s.sid!==W.sid||s.hidden||s.spent||s.found[pkeyOf(P)]||pfGas(s.sid))continue;if(hyp(p.x-s.x,p.z-s.z)<RU.findR)ruFound(s,P,'your scanners picked it up under the surface')}}
{const o=prKey;prKey=function(){const r=o.apply(this,arguments);try{const p=W&&W.player,P=S.player;if(r&&p&&pfIn(p)&&pfGas(W.sid)&&isScoutCls(P.cls)){const b=prBand(p);for(const s of ruL())if(s.sid===W.sid&&s.band===b&&!s.spent&&hyp(p.x-s.x,p.z-s.z)<RU.probeR)ruFound(s,P,'your probe read its hull in the band')}}catch(e){console.error(e)}return r}}
{const o=anomOpen;anomOpen=function(sid,A,k,ent){const r=o.apply(this,arguments);try{if(!NET.cl&&Math.random()<RU.anomK){const s=ruL().find(x=>x.pool);if(s){s.pool=0;s.sec=sid;s.x=Math.round(A.x||0)+400;s.y=Math.round(A.y||0);s.z=Math.round(A.z||0)+400;const P=xPilotOfKey(k)||S.player;ruFound(s,P,'the anomaly was the echo of an ancient hull')}}}catch(e){console.error(e)}return r}}
// ---- digging
function ruDigRate(P,s){const hv=P.cls==='dredger';if(s.sz==='V'&&!hv)return 0;const lt=RU.sz[s.sz].lt[hv?1:0];return lt>0?1/lt:0}
function ruTarget(p){const P=S.player;qRot(p.q,0,0,1,_f);let best=null,bd=1e9;for(const s of ruL()){if(s.spent||s.pool)continue;const here=s.sid?(s.sid===W.sid&&pfIn(p)):(s.sec===W.sid&&!pfIn(p));if(!here||!s.found[pkeyOf(P)])continue;
    const q=ruPos(s),dx=q.x-p.x,dy=q.y+(s.sid&&!pfGas(s.sid)?RU.sz[s.sz].r*.25:0)-p.y,dz=q.z-p.z,d=hyp(dx,dy,dz),R=RU.sz[s.sz].r;if(d-R>LOAD.ml.range)continue;const dot=(dx*_f.x+dy*_f.y+dz*_f.z)/Math.max(1,d);if(dot<Math.cos(Math.min(.9,Math.atan2(R,Math.max(1,d))+.15)))continue;if(d<bd){bd=d;best=s}}return best}
function ruDig(p,P,s,dt){const rate=ruDigRate(P,s);if(!rate){ldSay(p,s.sz==='V'?'The '+RU_V+' takes a Heavy Miner\'s lasers.':'This miner can\'t cut it.',true);return}
  const need=LOAD.ml.e*dt;if(p.energy<need){ldSay(p,'Mining laser: not enough reactor energy.');return}p.energy-=need;
  const q=ruPos(s);qRot(p.q,0,0,1,_f);W.beams.push({src:p,x:q.x,y:q.y+(s.sid&&!pfGas(s.sid)?RU.sz[s.sz].r*.25:0),z:q.z,ttl:.06,col:'#c8a8ff',ml:1});
  const k=pkeyOf(P);s.by=k;if(s.dig>=RU.core&&s.core==='ok'&&s.lastOn&&W.t-s.lastOn>RU.coreGap)ruCrack(s,'the beam came off it');s.lastOn=W.t;
  if(s.dig<.99){s.dig=Math.min(.99,s.dig+rate*dt);if(s.dig>=RU.core&&!s.coreAt){s.coreAt=1;s.hull0=p.hull;flash('Core cut: keep the beam steady and don\'t get hit.')}}
  if(s.coreAt&&s.core==='ok'&&p.hull<s.hull0-.5)ruCrack(s,'the miner took a hit');
  if(s.dig>=.99)ruRecover(p,P,s);else ldSay(p,`${ruName(s)}: ${Math.floor(s.dig*100)}%${s.dig>=RU.core?` · core cut${s.core==='ok'?'':' (cracked)'}`:''}`)}
function ruCrack(s,why){if(s.core!=='ok')return;s.core='cracked';const L=s.loot;for(const k of Object.keys(L))if(k.startsWith('v_')&&VARIANTS[k.slice(2)]&&VARIANTS[k.slice(2)].spec==='relic'){const n=L[k];delete L[k];for(const g in RELIC_R)L[g]=(L[g]||0)+RELIC_R[g]*n}
  flash(`The core cracked: ${why}. Whatever it held is just salvage now.`,true)}
function ruRecover(p,P,s){const m=invMass(s.loot),room=p.st.cargo-invMass(P.cargo);if(m>room){ldSay(p,`Hold too small: this find needs ${Math.ceil(m)} t free (you have ${Math.floor(room)} t).`,true);return}
  if(s.capHalf){const half={};for(const k in s.loot){const n=Math.floor(s.loot[k]*RU.capHalf);if(n>0){half[k]=n;s.loot[k]-=n}}const st=fpStores()[0];if(st)inv.addAll(st,half);else inv.addAll(s.loot,half)}
  const got=Object.keys(s.loot).filter(k=>s.loot[k]>0).map(k=>`${s.loot[k]} ${ITEMS[k].name}`);inv.addAll(P.cargo,s.loot);s.loot={};s.spent=1;s.dig=1;
  const rel=got.filter(x=>/Gate-forged|aegis|Gate heart|Wake drive|skin|Folded hold/.test(x)&&!/Blueprint/.test(x));
  feed(`✓ ${ruName(s)} dug out: ${got.join(', ')}.${rel.length?' A relic!':''}`,'good');flash(`${ruName(s)} dug out.${rel.length?' A relic is in your hold!':''}`);
  if(s.job){const j=pjxById(s.job);if(j)pjxDrop(j);if(j&&S.player.pjx===j.id)S.player.pjx=null}}
{const o=blPilotUpdate;blPilotUpdate=function(p,P,st,sec,dt){try{if(loadOn()&&blHull(P.cls)&&mtoolOf(P)==='mlaser'&&(keys.KeyF||mouse.r||touch.mine)&&!NET.cl){const s=ruTarget(p);if(s){p.blHeld=true;ruDig(p,P,s,dt);return}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the Deep band presses on a Light Miner
{const o=playerUpdate;playerUpdate=function(dt){const r=o.apply(this,arguments);try{const p=W&&W.player,P=S.player;if(p&&p.alive&&!P.docked&&pfIn(p)&&pfGas(W.sid)&&P.cls==='skiff'&&prBand(p)===2){p.hull-=RU.deep*dt;W.ruPr=(W.ruPr||0)+dt;if(W.ruPr>8){W.ruPr=0;flash('Deep band: the pressure is crushing the hull.',true)}if(p.hull<=0&&p.alive)killShip(p,null,null)}
  ruFindTick();ruEchoTick()}catch(e){console.error(e)}return r}}
// ---- the Vault: logs, decoding, echoes
function ruVault(){return ruL().find(s=>s.sz==='V')}
function ruDecodeHere(c,P){if(!c)return false;if(c.kind==='station'&&c.owner==='neutral'&&!c.rum)return true;if(P.docked==='col'){const C=coById(P.colId);return!!(C&&typeof roleHas==='function'&&roleHas(C,'lab'))}return false}
function ruDecode(P){const c=dockCtx();if(!ruDecodeHere(c,P))return'Logs are read at a Freeport Compact station or a Lab world.';if(!(P.cargo.alog>0))return'You carry no Archivist\'s log.';if(P.credits<RU.fee)return`Reading it costs ${fmt(RU.fee)} cr.`;
  const V=ruVault();if(!V||V.spent)return'The log points to something long gone.';inv.take(P.cargo,'alog',1);P.credits-=RU.fee;S.econ.treasury.neutral=(S.econ.treasury.neutral||0)+RU.fee;
  const ty=PLANETS[V.sid].type,others=Object.keys(PLANETS).filter(s=>pfSolid(s)&&s!==V.sid).sort((a,b)=>(PLANETS[b].type===ty)-(PLANETS[a].type===ty)||Math.random()-.5).slice(0,1+((Math.random()*2)|0)),cands=[V.sid,...others].sort(()=>Math.random()-.5);
  P.vclue={cands,done:{},pts:{}};for(const sid of cands){const r=prRng(prHash('echo'+sid+(S.ruN||0))),L=[];for(let i=0;i<3;i++){const a=r()*TAU,d=1500+r()*6000;L.push({x:Math.round(Math.cos(a)*d),z:Math.round(Math.sin(a)*d)})}P.vclue.pts[sid]={L,i:0}}
  return`✓ The log is read: the ${RU_V} lies on ${cands.length===2?'one of two':'one of three'} worlds of ${ty}: ${cands.map(s=>PLANETS[s].name).join(', ')}. On each, a Scout must find three echoes, in order.`}
function ruEchoTick(){const P=S.player,p=W&&W.player,C=P.vclue;if(!C||!p||!p.alive||P.docked||!pfIn(p)||!isScoutCls(P.cls))return;const E=C.pts[W.sid];if(!E||C.done[W.sid])return;const q=E.L[E.i];if(!q)return;
  if(hyp(p.x-q.x,p.z-q.z)<RU.echoR){E.i++;if(E.i<3)flash(`Echo ${E.i} of 3: the next one is marked.`);else{C.done[W.sid]=1;const V=ruVault();if(V&&V.sid===W.sid&&!V.spent){V.hidden=0;ruFound(V,P,'the echoes converged on it');P.vclue=null}else flash('The echoes fade out here: not this world.',true)}}}
// ---- blueprints: build a Pattern (or, from the Vault's, the real relic) at a Station of your own
function ruBpHtml(c,P){if(!c||c.kind!=='station'||!S.stations[P.sector]||S.stations[P.sector].owner!=='player')return'';const srcs=[P.cargo,c.storage||{}],L=[];
  for(const id in RELICS){if(countIn('bp_'+id,srcs)>0)L.push(['p'+id,PATT_R,'bp']);if(countIn('bpv_'+id,srcs)>0)L.push([id,RELIC_R,'bpv'])}if(!L.length)return'';
  return`<div class="rcard"><div class="rt"><span>Blueprints</span><span class="rv">${L.length}</span></div>${L.map(([v,R])=>`<div style="display:flex;gap:8px;align-items:center;margin:4px 0"><span style="flex:1">${esc(VARIANTS[v].name)} <span class="note" style="margin:0">(${Object.keys(R).map(k=>`${R[k]} ${ITEMS[k].name}`).join(', ')})</span></span><button class="btn sm" type="button" data-act="rubuild" data-arg="${v}" ${haveIn(R,srcs)?'':'disabled'}>Build</button></div>`).join('')}<div class="note" style="margin:4px 0 0">A blueprint stays yours: build as many as you can supply.</div></div>`}
function ruBuild(P,v){const c=dockCtx(),V=VARIANTS[v];if(!V||!c||!S.stations[P.sector]||S.stations[P.sector].owner!=='player')return'';const srcs=[P.cargo,c.storage||{}],base=V.spec==='pattern'?v.slice(1):v,bp=V.spec==='pattern'?'bp_'+base:'bpv_'+base;
  if(!countIn(bp,srcs))return'You need its blueprint.';if(!takeFrom(V.recipe,srcs))return'Missing materials.';inv.add(P.cargo,'v_'+v,1);return`✓ Built: ${V.name}. Fit it on the Ship tab.`}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{h=ruBpHtml(c,P||S.player)+h;if(ruDecodeHere(c,P||S.player)&&((P||S.player).cargo.alog>0))h=`<div class="rcard"><div class="rt"><span>Archivist's log</span><span class="rv">${fmt(RU.fee)} cr</span></div><div class="note" style="margin:6px 0">The archivists here can read the log you carry: it points toward the ${RU_V}.</div><div class="act"><button class="btn sm pri" type="button" data-act="rudecode">Read the log</button></div></div>`+h}catch(e){console.error(e)}return h}}
{const o=dockAction;dockAction=function(act,arg){const P=S.player;if(act==='rudecode'){dockErr=ruDecode(P);return}if(act==='rubuild'){dockErr=ruBuild(P,String(arg));return}return o.apply(this,arguments)}}
// ---- the AI digs too (abstract), posting Dig guard jobs; capital wrecks fall to the surface, posting Wreck salvage
function ruAiTick(){S.ruAiT=S.ruAiT||{};for(const f of FAC_IDS){if((S.ruAiT[f]||0)>S.T)continue;S.ruAiT[f]=S.T+RU.aiEvery*rnd(.7,1.4);if(ruL().some(s=>s.ai&&s.ai.f===f))continue;
    const L=ruL().filter(s=>s.sid&&!s.spent&&!s.pool&&!s.hidden&&s.sz!=='V'&&s.sz!=='C'&&!s.ai&&!Object.keys(s.found).length);if(!L.length)continue;const s=pick(L);s.ai={f,until:S.T+RU.sz[s.sz].lt[1]*1.5};
    if(typeof pjxAdd==='function'){const j=pjxAdd({kind:'guard',key:'g'+s.id,by:f,sid:s.sid,ruId:s.id,pay:0,title:`Dig guard: watch over a ${sideName(f)} dig on ${PLANETS[s.sid].name}`});if(j){j.until=s.ai.until;j.secs=0}}}
  for(const s of ruL()){if(!s.ai||s.ai.until>S.T)continue;const f=s.ai.f,st=S.econ.stock[f];if(st)inv.addAll(st,s.loot);else continue;s.loot={};s.spent=1;const j=pjxL&&pjxL().find(j=>j.kind==='guard'&&j.ruId===s.id);
    if(j&&j.taken&&S.player.pjx===j.id){const mins=Math.floor((j.secs||0)/60);pjxDone(j,mins*RU.guardPay,`Dig guard for ${sideName(f)} (${mins} min on station)`)}else if(j)pjxDrop(j);s.ai=null}}
function ruGuardTick(dt){const P=S.player,j=typeof pjxMine==='function'?pjxMine(P):null,p=W&&W.player;if(!j||j.kind!=='guard'||!p||!p.alive||P.docked||W.sid!==j.sid||!pfIn(p))return;const s=ruById(j.ruId);if(!s)return;if(hyp(p.x-s.x,p.z-s.z)<RU.guardR)j.secs=(j.secs||0)+dt}
{const o=playerUpdate;playerUpdate=function(dt){const r=o.apply(this,arguments);try{if(!NET.cl)ruGuardTick(dt)}catch(e){}return r}}
{const o=killShip;killShip=function(e,src,at){const r=o.apply(this,arguments);try{if(!NET.cl&&e&&['escort','carrier','frigate','destroyer'].includes(e.cls)&&!e.alive&&W&&PLANETS[W.sid]&&pfSolid(W.sid)){const sec=S.sectors[W.sid],D=sec&&sec.debris,L={};let m=0;
    if(D)for(const k of RAWS){const n=Math.floor((D[k]||0)*.5);if(n>0){D[k]-=n;L[k]=n;m+=n}}if(m<20){if(D)inv.addAll(D,L);return r}const a=Math.random()*TAU,d=2000+Math.random()*6000;
    const s=ruMake({sid:W.sid,sz:'C',capHalf:1,x:Math.round(Math.cos(a)*d),z:Math.round(Math.sin(a)*d),loot:L});for(const P of allPilots())s.found[pkeyOf(P)]=1;
    if(typeof pjxAdd==='function'){const j=pjxAdd({kind:'salvage',key:'w'+s.id,by:'neutral',sid:W.sid,ruId:s.id,pay:0,title:`Wreck salvage: a ${CLASSES[e.cls]?CLASSES[e.cls].name:'capital'} came down on ${PLANETS[W.sid].name}`});if(j){s.job=j.id;j.until=S.T+3600}}
    feed(`A ${CLASSES[e.cls]?CLASSES[e.cls].name:'capital ship'} broke up and came down on ${PLANETS[W.sid].name}: its wreck can be salvaged.`,'info')}}catch(er){console.error(er)}return r}}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.ruV&&!S.training)ruAiTick()}catch(e){console.error(e)}return r}}
// planet-job board details for guard and salvage
{const o=pjxDetail;pjxDetail=function(j){if(j.kind==='guard')return`A ${esc(sideName(j.by))} miner is digging on ${esc(PLANETS[j.sid].name)}. Stay within 2 km of the dig and drive off raiders: ${RU.guardPay} cr for every minute you are there, paid when the dig is done.`;
  if(j.kind==='salvage')return`A capital ship's wreck lies on ${esc(PLANETS[j.sid].name)}. Cut it with a mining laser: 20 minutes of beam time in a Light Miner, 10 in a Heavy Miner. The Freeport Compact takes half of what comes out; the rest is yours.`;return o.apply(this,arguments)}}
// ---- on screen
const RU_MDL={S:'ruinS',L:'ruinL',V:'vault',A:'pwreck',C:'pwreck'};
// Fable's precursor palette (PRECURSOR_DESIGN.md): a cold blue seam no power uses
const PREC_PAL=(()=>{const F=hexRGB('#7fb0ff');return{c:[[.6,.62,.6],[.34,.36,.38],[.11,.12,.14],[.5,.44,.3],[.1,.16,.24],F,mixC(F,[1,1,1],.65),[.38,.37,.35],[.21,.21,.21]],e:[0,0,0,0,.15,.9,.95,0,0]}})();
function ruMdlC(s){const nm=s.sid&&pfGas(s.sid)&&s.sz!=='V'?'pwreck':RU_MDL[s.sz];const M=MDL.ready&&MDL.i[nm];return M&&M.c?M.c:[0,0,0]}
function ruMesh(s){const nm=s.sid&&pfGas(s.sid)&&s.sz!=='V'?'pwreck':RU_MDL[s.sz];const key='ru_'+nm;if(MESH[key])return MESH[key];
  try{if(MDL.ready&&MDL.i[nm]){const g=new GB();mdlTris(nm,'neutral',MDL.i[nm].h||MDL.i[nm].s,g,PREC_PAL);return MESH[key]=g.upload()}}catch(e){}
  if(MESH[key+'_f'])return MESH[key+'_f'];const g=new GB(),St=[.42,.4,.46],Dk=[.2,.19,.24],Gl=[.7,.55,1];const r=prRng(prHash(nm));
  if(nm==='pwreck'){g.set(0,0,0);g.cyl(28,22,220,10,St,.2);for(let i=-3;i<=3;i++){g.set(0,0,i*30);g.cyl(34,34,6,12,Dk,.1)}g.set(0,0,0);g.box(18,18,18,Gl,1)}
  else{const n=nm==='ruinS'?6:nm==='ruinL'?12:10,R=nm==='ruinS'?50:nm==='ruinL'?130:150;for(let i=0;i<n;i++){const a=i/n*TAU+r()*.4,d=R*(.4+r()*.6),h=20+r()*(nm==='ruinS'?60:120);g.set(Math.cos(a)*d,h/2-8,Math.sin(a)*d);g.box(10+r()*14,h,10+r()*14,St,.2)}
    if(nm==='vault'){g.set(0,40,0);g.box(110,80,110,Dk,.1);g.set(0,40,56);g.box(40,50,4,Gl,1)}else{g.set(0,6,0);g.box(14,10,14,Gl,1)}}
  return MESH[key+'_f']=g.upload()}
function ruDrawList(surf){const P=S.player,out=[];for(const s of ruL()){if(!ruSeen(s,P))continue;if(surf?s.sid!==W.sid:(s.sid||s.sec!==W.sid))continue;out.push(s)}return out}
{const o=pfScene;pfScene=function(){const r=o.apply(this,arguments);try{if(W&&pfSurf(W.sid)&&cam.y<PF.Y/2){const L=ruDrawList(true);if(L.length){useMesh();for(const s of L){const q=ruPos(s);if(!inView(q.x,q.y,q.z,400))continue;const yw=(s.id*2.3)%TAU,c=ruMdlC(s),cs=Math.cos(yw),sn=Math.sin(yw);mModel(MM,q.x+c[0]*cs+c[2]*sn,q.y+c[1],q.z-c[0]*sn+c[2]*cs,qAxis(0,1,0,yw,_prq),1,1,1);drawMesh(ruMesh(s),MM)}}}}catch(e){console.error(e)}return r}}
{const o=drawWorks;drawWorks=function(t){const r=o.apply(this,arguments);try{if(W&&!(cam.y<PF.Y/2)){const L=ruDrawList(false);if(L.length){useMesh();for(const s of L){if(!inView(s.x,s.y,s.z,400))continue;const c=ruMdlC(s);mModel(MM,s.x+c[0],s.y+c[1],s.z+c[2],qAxis(0,1,0,(s.id*2.3)%TAU,_prq),1,1,1);drawMesh(ruMesh(s),MM)}}}}catch(e){console.error(e)}return r}}
{const o=pfHud;pfHud=function(){const r=o.apply(this,arguments);if(!S||!S.player||!W)return r;try{const P=S.player,p=W&&W.player,c0=octx;if(!p||P.docked||!pfIn(p))return r;c0.save();
  for(const s of ruDrawList(true)){const q=ruPos(s);prMark(c0,q.x,q.y+RU.sz[s.sz].r+40,q.z,'rgba(200,168,255,.95)',`${ruName(s)}${s.dig>0?' · '+Math.floor(s.dig*100)+'%':''}`,10)}
  const C=P.vclue,E=C&&C.pts[W.sid];if(E&&!C.done[W.sid]&&isScoutCls(P.cls)){const q=E.L[E.i];if(q)prMark(c0,q.x,PF.Y+(pfGas(W.sid)?0:pfH(W.sid,q.x,q.z))+80,q.z,'rgba(255,230,150,.95)',`Echo ${E.i+1} of 3`,10)}
  c0.restore()}catch(e){console.error(e)}return r}}
