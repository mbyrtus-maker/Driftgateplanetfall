// ============================================================ STEP 5: ruins and wrecks on foot (Walk around design, 7 Dec 2026)
// Design (the Walk around doc): "Bought or rumoured locations; real, picked-over or trapped, and every one has loot at the end
// (trapped ones are more dangerous on the way). Wrecks can still be salvaged with a mining laser, or boarded first: dark corridors,
// vacuum, breaches to cut through, old security robots, scavengers. Wrecks come from real battles; your own losses can be boarded.
// Never empty." Decided: "Loot: only what you and your drone can carry comes out, and it's delivered to your stash at your base."
// "Co-op loot: each pilot gets their own loot." "Mission length: from about 2 minutes for a small wreck." "Rival crews: hostile on
// sight, fought only." Keys and shortcuts: "tied to one target, used up when spent, priced by the target's difficulty; some are fake."
// Built here, on the boarding engine (layouts, doors, hacks, the torch, robots, guards, your drone, grenades):
//   WHAT    every found ruin (S.ruins: Small and Large ruins, gas-giant wrecks, capital wrecks fallen on a planet, ancient wrecks
//           in deep space) and every capital wreck drifting in space after a real battle (S.sectors[].wrecks: anyone's, yours too).
//   GOING IN  close on it slowly (a ruin on a world: come down low beside it, the flight model's descent is no bar) and press the mining key: you go aboard on foot, alone with your drone. Your
//           ship waits, held where you left it and not hurt while you are inside (as on a boarding). Leave by the way you came.
//   INSIDE  a layout by size (3 compartments for a small site, about 2 minutes; 6 for a large one; 7 for an ancient wreck), lights
//           out, its doors locked (hack, torch, a charge or a bought code), old security robots, a security console; scavengers
//           on space wrecks; a trapped ruin hides traps (mines, alarms that seal the doors) and wakes more robots; a rival crew,
//           when there is one, comes in behind you and is hostile on sight. A scout drone shows traps; a bought route disarms them.
//   LOOT    caches in the compartments hold the site's own real contents (the ruin's loot, the wreck's salvage points); the last
//           compartment's cache always holds something. You carry WKW.carry.me t and your drone WKW.carry.slot t per storage
//           slot (blueprints and logs weigh nothing). What you carry out goes by a Compact freighter to your base (your Lair's
//           stash, else your Depot's or Station's store, else your home vault), raidable on the way, the fee to the Compact; what
//           you leave stays in the site for next time. Go down and what you carried drops back where it came from.
//   TIES    a salvage assignment's flight recorder or survey record is in the last cache; some sites hold a data core (a lead).
// Nothing is made or destroyed: the ledger counts what you carry (P.wkBag) under your ship and vault. UNTUNED (WKW).
const WKW={carry:{me:12,slot:6},reach:{space:220,ruin:260,alt:160},relV:30,rivalT:45,rivalN:3,scavP:.5,coreP:.4,
  trapN:[0,3],trapR:1.3,mine:{R:4.5,dmg:40},
  price:{S:300,L:900,A:1200,C:700,code:450,route:350},fakeP:.2};
// ---- the bag: what you carry out (per pilot: each co-op pilot their own); counted in the ledger
function wkBag(P){return P.wkBag=P.wkBag||{}}
function wkCap(P,B){const F=bdFoot(),D=B&&B.drone,dk=D?D.k:F.drone,slots=dk&&dk!=='none'&&BRD.drones[dk]?(BRD.drones[dk].store||1):0;return WKW.carry.me+(D&&D.dead?0:slots*WKW.carry.slot)}
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const Y=r.L['Your ship, hold, vault'];for(const P of allPilots()){if(!P||!P.wkBag)continue;const v=invVec(P.wkBag);for(const e of RAWS){Y[e]+=v[e];r.tot[e]+=v[e]}}}catch(e){console.error(e)}return r},'706_propart');}
// ---- the targets: where they are, how big, what is in them
function wkWreckOf(sid,id){const L=S.sectors[sid]&&S.sectors[sid].wrecks;return L?L.find(w=>w.id===id)||null:null}
function wkTgtSize(t){if(t.ru){const s=ruById(t.ru);return s?s.sz==='S'?'S':s.sz==='A'?'A':'L':'S'}const w=wkWreckOf(t.sid,t.wr);return w&&w.cls==='carrier'?'A':w&&(w.cls==='destroyer'||w.cls==='frigate')?'L':'S'}
function wkTgtName(t){if(t.ru)return wkSiteName(ruById(t.ru));const w=wkWreckOf(t.sid,t.wr);return w?`the wreck of ${w.name}`:'a wreck'}
function wkTgtKey(t){return t.ru?'ru:'+t.ru:'wr:'+t.wr}
function wkTgtFate(t){return t.ru?wkFate(ruById(t.ru)):'picked'}
function wkTgtOK(t){if(t.ru){const s=ruById(t.ru);return!!(s&&!s.spent&&Object.keys(s.loot||{}).length)}const w=wkWreckOf(t.sid,t.wr);return!!(w&&w.pts&&w.pts.some(p=>oreTotal(p)>0))}
// near enough to go in, from your ship (a ruin you have found; a wreck in this system)
function wkNearWreck(){const p=W&&W.player,P=S.player;if(!p||!p.alive||P.docked||W.dead||LR||W.bdOn||W.wkOn||W.bdCell)return null;const slow=hyp(p.vx,p.vy,p.vz)<=WKW.relV;
  for(const s of ruL()){if(!ruSeen(s,P)||!wkTgtOK({ru:s.id}))continue;const here=s.sid?(s.sid===W.sid&&pfIn(p)):(s.sec===W.sid&&!pfIn(p));if(!here)continue;const q=ruPos(s);
    if(s.sid&&pfSolid(s.sid)){if(hyp(p.x-q.x,p.z-q.z)<WKW.reach.ruin&&p.y-q.y<WKW.reach.alt)return{ru:s.id}}else if(slow&&hyp(p.x-q.x,p.y-q.y,p.z-q.z)<(RU.sz[s.sz].r||120)+WKW.reach.space)return{ru:s.id}}
  if(!pfIn(p)&&slow)for(const w of(S.sectors[W.sid]&&S.sectors[W.sid].wrecks)||[]){if(!w.pts||!w.pts.some(q=>oreTotal(q)>0))continue;if(hyp(p.x-w.x,p.y-w.y,p.z-w.z)<w.R+WKW.reach.space)return{wr:w.id,sid:W.sid}}return null}
// ---- the layout: compartments by size, locked doors, robots, traps, caches (seeded by the galaxy and the site: the same for everyone)
const WK_RMS={ruin:[['Collapsed entry','store'],['Gallery','conc'],['Antechamber','office'],['Long hall','store'],['Undercroft','store'],['Sealed hall','office'],['Reliquary','store']],
  wreck:[['Hull breach','store'],['Crew deck','bed'],['Engineering','shop'],['Cargo bay','store'],['Magazine','store'],['Flight deck','store'],['Core','store']]};
function wkLay(t,M){const sz=wkTgtSize(t),r=wkRng('lay'+wkTgtKey(t)),N=sz==='S'?3:sz==='L'?6:7,R=t.ru&&!(ruById(t.ru).sz==='C')?WK_RMS.ruin:WK_RMS.wreck,fate=wkTgtFate(t),seq=[];
  for(let i=0;i<N;i++){const last=i===N-1,nm=last?R[6]:R[i%6];const q={id:'w'+i,name:nm[0],use:nm[1],hw:5+Math.floor(r()*3)+(i===2&&N>3?2:0),len:last?11:i===0?10:12+Math.floor(r()*5),h:3.6,gw:i===0?0:1,door:i===0?null:(i===1||last||r()<.5)?'lock':null};
    if(i>0&&(i%2===0||last)&&N>3)q.robot=1;if(i===Math.floor(N/2))q.sec=1;if(last){q.obj=1;q.objName=t.ru?'The last chamber':'The core';q.objSub='what is left in it';q.objUse='Search the last cache'}seq.push(q)}
  if(fate==='trap')for(let i=1;i<N-1;i++)if(!seq[i].robot&&r()<.6)seq[i].robot=1;
  // (traversal, 7 Dec 2026) collapsed decks to climb, a deck hole to drop down, a crawlspace, debris to vault: seeded per site
  try{if(typeof wtTravSeq==='function')wtTravSeq(seq,t,sz)}catch(e){lrErr(e)}
  const L=bdLayStrip({kind:'wreck',keyRoom:'none',tube:t.ru?'The way out':'Your ship',seq},prHash('wk'+wkTgtKey(t)+galSeed()));
  try{if(typeof wtTravLay==='function')wtTravLay(L,t,sz)}catch(e){lrErr(e)}
  // traps: in the middle compartments of a trapped site, on the way through
  L.traps=[];const RT=L.rooms.filter(Rm=>!Rm.stair&&!Rm.drop&&!Rm.crawl&&!Rm.par);if(fate==='trap'){const mid=RT.slice(1,-1);for(let k=0;k<mid.length;k++){const Rm=mid[k];if(r()<.75){const x=(Rm.x0+Rm.x1)/2+(r()-.5)*2,z=Rm.z0+(Rm.z1-Rm.z0)*(.35+r()*.3);L.traps.push({x,z,room:Rm.id,kind:r()<.6?'mine':'seal',armed:1})}}
    // a trapped site always has at least one trap on the way (a small site has only one middle compartment, which the odds could skip)
    if(!L.traps.length&&mid.length){const Rm=mid[Math.floor(r()*mid.length)];L.traps.push({x:(Rm.x0+Rm.x1)/2,z:(Rm.z0+Rm.z1)/2,room:Rm.id,kind:'mine',armed:1})}}
  // caches: one in most compartments, the last one at the objective; what each holds comes from the site
  L.caches=[];RT.forEach((Rm,i)=>{if(i===0)return;const last=i===RT.length-1;if(!last&&r()<.35)return;const x=last?L.obj.x+3:Rm.x1-1.6,z=last?L.obj.z+2.5:(Rm.z0+Rm.z1)/2+(r()-.5)*3;L.caches.push({i:L.caches.length,room:Rm.id,x,z,last})});
  try{if(typeof wtTravAfter==='function')wtTravAfter(L,t)}catch(e){lrErr(e)}
  return L}
// what each cache holds: the site's real contents, split by kind (the valuable kinds in the last one; salvage spread before it)
function wkCacheSrc(M){const t=M.tgt,C=M.lay.caches,n=C.length,lastI=C.findIndex(c=>c.last);
  if(t.ru){const s=ruById(t.ru),keys=Object.keys(s.loot||{}).sort(),rich=k=>k.startsWith('v_')||k.startsWith('bp')||k==='alog'||k==='core'||k==='lattice';const by=C.map(()=>[]);let j=0;
    for(const k of keys){if(rich(k)||n===1)by[lastI].push(k);else{const ci=C.length>1?(j++%(n-1)):lastI;by[ci>=lastI?ci+1>=n?lastI:ci+1:ci].push(k)}}
    if(!by[lastI].length&&keys.length)by[lastI].push(keys[keys.length-1]);return C.map((c,i)=>({ru:s.id,keys:by[i]}))}
  const w=wkWreckOf(t.sid,t.wr),pts=(w&&w.pts||[]).map((p,i)=>i);const core=w?w.pts.findIndex(p=>p.k==='core'):-1;const order=pts.filter(i=>i!==core);const out=C.map(()=>({wr:t.wr,sid:t.sid,pi:[]}));
  if(core>=0)out[lastI].pi.push(core);order.forEach((pi,k)=>{const ci=n>1?k%n:lastI;out[ci].pi.push(pi)});if(!out[lastI].pi.length&&order.length)out[lastI].pi.push(order[0]);return out}
// the contents of a cache right now: [[inventory, key, n]]
function wkCacheInv(src){const out=[];if(src.ru){const s=ruById(src.ru);if(!s)return out;for(const k of src.keys)if((s.loot[k]||0)>0)out.push([s.loot,k,s.loot[k]]);return out}
  const w=wkWreckOf(src.sid,src.wr);if(!w)return out;for(const pi of src.pi){const p=w.pts[pi];if(!p)continue;for(const k of Object.keys(p.ore).sort())if(p.ore[k]>0)out.push([p.ore,k,p.ore[k]])}return out}
// ---- going in
function wkWreckEnter(t){const p=W.player,P=S.player;if(LR||!p||!wkTgtOK(t))return false;const name=wkTgtName(t),sz=wkTgtSize(t),fate=wkTgtFate(t),r=wkRng('scav'+wkTgtKey(t));
  const w=t.wr?wkWreckOf(t.sid,t.wr):null,owner=w?(FAC_IDS.includes(w.mf)?w.mf:w.side==='pirate'?'pirate':'neutral'):'neutral';
  const asg=(P.asg||[]).find(a=>a.state==='open'&&a.kind==='salvage'&&a.tgt.ru===t.ru&&t.ru);const keys=(P.wkKeys||[]).filter(k=>k.site===wkTgtKey(t));
  const scav=t.wr&&r()<WKW.scavP?1+Math.floor(r()*2):0,rival=!!(asg&&asg.rival)||(t.ru&&fate!=='trap'&&sz!=='S'&&r()<.2);
  const mis={real:1,wreck:1,tgt:t,kind:'wreck',lvl:0,owner,name:name.replace(/^the /,''),tier:sz==='S'?0:sz==='L'?1:2,A:0,G:scav/4,scav,rival,fate,asg:asg&&asg.id,keys:keys.map(k=>k.id),
    alive:()=>!!(W&&W.wkOn&&(t.ru||wkWreckOf(t.sid,t.wr))),done:o=>wkWreckDone(o)};mis.lay=wkLay(t,mis);mis.src=wkCacheSrc(mis);
  W.wkOn={t,x:p.x,y:p.y,z:p.z,sid:W.sid};p.vx=p.vy=p.vz=0;let m='x';
  try{m=iwEnter(BD_WRK,{dk:'board',O:{x:p.x,y:p.y+BD_UP,z:p.z},q:{x:0,y:0,z:0,w:1},sid:W.sid,x:{mis},hello:`Inside ${name}, on foot with your drone. ${fate==='trap'?'Watch your step. ':''}Find what is left; you carry ${wkCap(P)} t out. The way out is behind you.`})}catch(e){lrErr(e);LR=null}
  if(m!==''||!LR){W.wkOn=null;return false}try{stEv(P,'wreckwalk')}catch(e){}return true}
// your ship waits: held where you left it, not hurt, while you are inside
{const o=playerUpdate;playerUpdate=function(dt){const X=W&&W.wkOn,p=W&&W.player;if(X&&p&&LR&&LR.mis&&LR.mis.wreck){p.x=X.x;p.y=X.y;p.z=X.z;p.vx=p.vy=p.vz=0;return}if(X&&!LR)W.wkOn=null;return o.apply(this,arguments)}}
{const o=damageShip;damageShip=function(e){if(W&&W.wkOn&&e===W.player)return;return o.apply(this,arguments)}}
{const o=dockChoice;dockChoice=function(){if(W&&W.wkOn)return null;return o.apply(this,arguments)}}
// the key: the mining key (or the boarding key) near a site you can walk; the boarding's own targets come first
{const o=asbKey;asbKey=function(){try{const P=S.player;if(W&&!W.bdOn&&!W.bdAsk&&!LR&&!P.docked){const n=asbNear(),hot=n&&n.d<=Math.max(120,n.t.r*.6);const t=!hot&&wkNearWreck();if(t){if(!wkWreckEnter(t))flash('No way in there just now.',true);return true}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
addEventListener('keydown',e=>{try{if(!S||!W||!W.player||LR||e.repeat)return;const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;if(e.code!==keyPh('act'))return;if(!pfIn(W.player)&&!PLANETS[W.sid])return;const t=wkNearWreck();if(!t)return;e.preventDefault();e.stopImmediatePropagation();if(!wkWreckEnter(t))flash('No way in there just now.',true)}catch(err){lrErr(err)}},true);
// a word when you come close
{const o=playerUpdate;playerUpdate=function(dt){const r=o.apply(this,arguments);try{if(W&&W.player&&!LR&&!(W.t<(W.wkHintT||0))){W.wkHintT=W.t+1;const t=wkNearWreck();const k=t?wkTgtKey(t):null;if(t&&W.wkHint!==k){W.wkHint=k;flash(`${wkTgtName(t)}: ${kb('act')} to go in on foot.`)}else if(!t)W.wkHint=null}}catch(e){}return r}}
// ---- inside: the site (the boarding's, with the walk's own ending, the caches and the traps; lights out)
function wkWreckInit(H){const M=H.mis,B=H.bd=bdNew(H);B.A=0;B.G=B.G0=0;B.clear={};B.trail=[];B.allies=[];H.gates={};for(const D of H.Pl.doors)if(D.gate)H.gates[D.gate]={};
  for(const q of H.Pl.foes)if(q.k==='robot'){const R0=BRD.r,D=H.Pl.doors.find(d=>d.gate===q.face)||bdDoorIn(H.Pl,q.room);B.foes.push({x:q.x,z:q.z,y:0,yaw:D?Math.atan2(D.x-q.x,D.z-q.z):q.yaw,hp:R0.hp,armor:R0.armor,r:R0.r,h:R0.h,dead:false,seen:false,alertT:1e9,nextShot:0,burst:0,k:'robot',room:q.room})}
  if(M.scav>0){const gw=H.Pl.gw;H.Pl.gw=Object.fromEntries(H.Pl.ord.map((id,i)=>[id,i>0&&i<H.Pl.ord.length-1?1:0]));try{bdGarrison(H,M.scav/BRD.co.size)}finally{H.Pl.gw=gw}}
  B.G0=Math.max(1e-6,B.foes.filter(f=>f.k!=='robot').length/BRD.co.size);B.G=bdGarG(B);B.sq=0;
  H.traps=(M.lay.traps||[]).map(x=>Object.assign({},x));H.wkT0=W.t;
  // what you brought: a bought access code opens every lock; a bought route disarms the traps (a fake one does nothing)
  const P=S.player;for(const id of M.keys||[]){const k=(P.wkKeys||[]).find(x=>x.id===id);if(!k)continue;P.wkKeys=P.wkKeys.filter(x=>x!==k);
    if(k.fake){bdSay(B,k.kind==='code'?'The access code is dead: somebody sold you a fake':'The route is wrong: the maintenance ways are blocked');continue}
    if(k.kind==='code'){for(const g in H.gates)H.gates[g].open=true;bdSay(B,'Your access code opens the locks')}else{for(const x of H.traps)x.armed=0;bdSay(B,'You follow the route you bought: the traps are marked and safe')}}}
function wkWreckTick(H,dt){const B=H.bd,M=H.mis,t=W.t;if(!B||B.down)return;
  // the wreck holds together while someone is inside
  if(M.tgt.wr){const w=wkWreckOf(M.tgt.sid,M.tgt.wr);if(w)w.until=Math.max(w.until||0,S.T+120)}
  // traps: a scout drone sees them first; stepping on one sets it off
  const D=B.drone,sees=D&&D.k==='scout'&&!D.dead&&!(D.offT>t);for(const x of H.traps||[]){if(!x.armed)continue;const d=Math.hypot(x.x-H.x,x.z-H.z);if(sees&&d<9&&!x.seen){x.seen=1;bdSay(B,'Your drone marks a trap ahead')}
    if(d<WKW.trapR){x.armed=0;if(x.kind==='mine'){bdSnd('frag',1);bdBlast(H,x.x,x.z,WKW.mine.R,WKW.mine.dmg);bdSay(B,'A mine under the deck plates!')}else{bdSay(B,'A tripwire: the doors slam shut and the robots wake');bdAlarm(H);for(const f of B.foes)if(f.k==='robot'&&!f.dead&&!f.off){f.seen=true;f.alertT=Math.min(f.alertT,t+.5)}}}}
  // a rival crew comes in behind you, making for the caches; they fight whoever they see (16…n_wkrival.js: the firefights, 9 Dec 2026)
  if(M.rival&&!H.wkRiv&&t-H.wkT0>WKW.rivalT){H.wkRiv=1;const sp=H.Pl.spawn,last=H.Pl.ord[H.Pl.ord.length-1],O=H.Pl.obj;for(let i=0;i<WKW.rivalN;i++){const f=bdGuard(H,sp[0]+(i-1)*1.2,sp[1]-1,Math.PI,{room:H.Pl.ord[0],rival:1});f.burst=BRD.g.burst;f.fall={room:last,x:O.x,z:O.z+2,loot:1};f.fell=true;if(f.n)f.n.role='rival'}
    bdSnd('alarm',.5);bdSay(B,'Another crew is coming aboard behind you')}}
function wkCacheAt(H,ci){return H.mis.lay.caches[ci]}
function wkWreckUse(H,s){const B=H.bd,M=H.mis;if(s.retreat){bdEnd(H,'retreat');return true}
  if(s.wkCache!==undefined||s.helm){const ci=s.helm?M.lay.caches.findIndex(c=>c.last):s.wkCache;const C=wkCacheAt(H,ci);if(C&&B.foes.some(f=>f.room===C.room&&!f.dead&&!f.off&&f.k!=='robot')){bdSay(B,'Not with them still here');return true}H.wkCi=ci;dockErr='';lrPanel('wkloot');return true}
  return bdShipUse(H,s)}
// the caches as stations (placed when the plan is built)
function wkWreckPlan(H){const P=bdShipPlan(H),M=H.mis;for(const c of M.lay.caches){if(c.last)continue;const cy=(P.rooms[c.room]&&P.rooms[c.room].y)||0;P.prop('crates',c.x,c.z,cy,0,{n:2});P.stn('wkc'+c.i,c.x-1.4,c.z,cy,c.x,c.z,'Cache','what is left in it: F to search',{wkCache:c.i,ly:2})}P.names=P.names||{};return P}
// ---- the loot panel: take what you can carry
// what the loot panel shows: from the site itself, or (a co-op guest) from the host's last word
function wkLootData(H){const M=H.mis,ci=H.wkCi,C=wkCacheAt(H,ci),P=S.player;if(H.mirror){const X=(H.cg&&H.cg.wk)||{c:[],bag:{},cap:WKW.carry.me};return{C,items:(X.c[ci]||[]).map(([k,n])=>[k,n]),bag:X.bag||{},cap:X.cap||WKW.carry.me,tok:C&&C.last&&X.tok?{what:X.tok,gname:'your giver'}:null,core:!!(C&&C.last&&X.core)}}
  return{C,items:wkCacheInv(M.src[ci]).map(x=>[x[1],x[2]]),bag:wkBag(P),cap:wkCap(P,H.bd),tok:C&&C.last?wkTokOf(H):null,core:!!(C&&C.last&&wkCoreOf(H))}}
function wkLootHtml(H){const M=H.mis,D=wkLootData(H),C=D.C,cap=D.cap,used=invMass(D.bag),items=D.items;
  let h=`<div class="c-title" style="font-size:19px">${C&&C.last?(M.tgt.ru?'The last chamber':'The core'):'A cache'}</div><div class="c-sub" style="margin:4px 0 10px">You carry ${fmt(Math.round(used*10)/10)} of ${cap} t (you ${WKW.carry.me} t, your drone the rest). What you take goes to your base when you get out.</div><div style="text-align:left;max-height:46vh;overflow:auto">`;
  if(!items.length&&!D.tok&&!D.core)h+='<div class="note">Empty: picked clean.</div>';
  for(const[k,n]of items){const m=mass(k),fit=m>0?Math.floor((cap-used+1e-9)/m):n,can=Math.min(n,fit);h+=`<div style="display:flex;gap:8px;align-items:center;margin:0 0 4px"><span style="flex:1">${esc(ITEMS[k]?ITEMS[k].name:k)} × ${n}</span><span class="note" style="margin:0">${m?m+' t each':'weightless'}</span><button class="btn sm${can>0?' pri':''}" type="button" data-lr="wkt" data-arg="${k}|1"${can>0?'':' disabled'}>Take 1</button><button class="btn sm" type="button" data-lr="wkt" data-arg="${k}|${can}"${can>1?'':' disabled'}>Take ${can>1?can:'all'}</button></div>`}
  if(D.tok)h+=`<div style="display:flex;gap:8px;align-items:center;margin:8px 0 4px"><span style="flex:1">The ${esc(D.tok.what||'record')} ${esc(D.tok.gname)} wants</span><button class="btn sm pri" type="button" data-lr="wkt" data-arg="@tok|1">Take it</button></div>`;
  if(D.core)h+=`<div style="display:flex;gap:8px;align-items:center;margin:8px 0 4px"><span style="flex:1">A data core, still warm</span><button class="btn sm pri" type="button" data-lr="wkt" data-arg="@core|1">Read it</button></div>`;
  return h+`</div>${dockErr?`<div class="note" style="margin:8px 0 0">${esc(dockErr)}</div>`:''}<div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div>`}
// the record a pilot's own salvage assignment wants from this site (each pilot their own)
function wkTokFor(P,M){const t=M&&M.tgt;if(!t||!t.ru)return null;const a=(P.asg||[]).find(x=>x.state==='open'&&x.kind==='salvage'&&x.tgt&&x.tgt.ru===t.ru);return a&&!(P.wkTok||{})[a.id]?a:null}
function wkTokOf(H){return wkTokFor(S.player,H.mis)}
function wkCoreFor(P,M){const k=wkTgtKey(M.tgt);return wkRng('core'+k)()<WKW.coreP&&!(P.wkCore||{})[k]}
function wkCoreOf(H){return wkCoreFor(S.player,H.mis)}
function wkTake(H,arg){dockErr=wkTakeP(S.player,H.mis,H.wkCi,arg,wkCap(S.player,H.bd))}
// a pilot takes from a cache (the host does it for a guest, in runAs): what fits in what they carry
function wkTakeP(P,M,ci,arg,cap){let dockErr='';const[k,ns]=String(arg).split('|'),bag=wkBag(P);
  if(k==='@tok'){const a=wkTokFor(P,M);if(a){(P.wkTok=P.wkTok||{})[a.id]=1;dockErr=`You have the ${a.what||'record'}: get it out.`}return dockErr}
  if(k==='@core'){if(!wkCoreFor(P,M))return'Nothing there.';(P.wkCore=P.wkCore||{})[wkTgtKey(M.tgt)]=1;const pl={k:'wk:'+wkTgtKey(M.tgt),sid:W.sid,name:wkTgtName(M.tgt)};const c=wkRumour(P,pl,'dealer',3);if(c){wkLeadAdd(P,c,'core',pl,true);dockErr=`The core still holds a log: "${c.txt}" · in your journal`}else dockErr='The core is scrambled: nothing you can read.';return dockErr}
  if(k==='@core'||k==='@tok')return dockErr;const it=M.src[ci]&&wkCacheInv(M.src[ci]).find(x=>x[1]===k);if(!it)return'Not in this cache.';const m=mass(k),fit=m>0?Math.floor((cap-invMass(bag)+1e-9)/m):it[2],n=Math.min(+ns||1,it[2],fit);if(n<=0)return'You can\'t carry any more.';
  const got=inv.take(it[0],k,n);inv.add(bag,k,got);dockErr=`✓ ${got} ${ITEMS[k]?ITEMS[k].name:k}`;try{if(M.tgt.wr){const w=wkWreckOf(M.tgt.sid,M.tgt.wr);if(w)for(const p of w.pts)p.last=oreTotal(p)}}catch(e){}return dockErr}
// ---- coming out
function wkBase(P){const k=pkeyOf(P),L=(S.lairs||[]).find(x=>x&&(x.pid||'me')===k&&!x.dead);if(L)return{kind:'lair',L,sid:L.sid,name:'your Lair\'s stash'};
  const R=Object.values(S.stations).find(R=>R&&R.owner==='player'&&(R.pid||'me')===k&&R.hull>0);if(R)return{kind:'store',R,sid:R.sid,name:`your ${R.pst?'Station':'Depot'}'s store`};
  const v=P.vaultAt||P.home;return v&&S.stations[v]?{kind:'vault',key:v,sid:v,name:`your vault at ${S.stations[v].name}`}:null}
function wkReturn(M,load){const t=M.tgt;if(t.ru){const s=ruById(t.ru);if(s){inv.addAll(s.loot,load);if(invMass(load)>0||Object.keys(load).length)s.spent=0;return}}const w=wkWreckOf(t.sid,t.wr);if(w&&w.pts.length){inv.addAll(w.pts[w.pts.length-1].ore,load);return}toDebris(S.sectors[(t.sid||W.sid)],invVec(load))}
function wkDeliver(P,M,ship){const bag=wkBag(P),m=invMass(bag),n=Object.keys(bag).length;if(!n)return'';const load=Object.assign({},bag);for(const k in bag)delete bag[k];const B=wkBase(P),from=W.sid;
  const path=B?trPath(from,B.sid):null;if(B&&path){const t=haulSend('neutral',from,B.sid,load,'wk:'+S.nextId,`${P.name||'a pilot'}'s finds`,null);if(t){t.own={k:pkeyOf(P),to:B.kind==='vault'?B.key:(P.vaultAt||P.home||B.sid),from:B.sid,wk:B.kind==='lair'?{lair:B.L.id}:B.kind==='store'?{st:B.R.sid}:null};const j=Math.max(0,HOP[from][B.sid]||0),fee=Math.min(P.credits,shipFee(m,j));if(fee>0)transfer('player','neutral',fee);
      return`Your finds (${fmt(Math.round(m))} t) go by a Compact freighter to ${B.name}${fee?` for ${fmt(fee)} cr`:''}.`}}
  // no route or no base: your own ship takes what fits; the rest stays where you found it
  const p=ship||W.player,room=Math.max(0,(p&&p.st?p.st.cargo:0)-invMass(P.cargo)),take={};let used=0;for(const k of Object.keys(load).sort((a,b)=>baseValue(b)/Math.max(.1,mass(b))-baseValue(a)/Math.max(.1,mass(a)))){const mk=mass(k),c=mk>0?Math.min(load[k],Math.floor((room-used)/mk)):load[k];if(c>0){take[k]=c;used+=c*mk;load[k]-=c}}
  inv.addAll(P.cargo,take);for(const k in load)if(!(load[k]>0))delete load[k];if(Object.keys(load).length)wkReturn(M,load);return`Your finds went into your hold${Object.keys(load).length?'; what did not fit stays behind':''}.`}
{const o=shipArrive;shipArrive=function(t){const o2=t&&t.own&&t.own.wk;if(o2){const P=isMe(t.own.k)?S.player:S.pilots&&S.pilots[t.own.k];if(P){if(o2.lair){const L=(S.lairs||[]).find(x=>x.id===o2.lair);if(L){inv.addAll(L.stash,t.load);t.load={};keyFeed(t.own.k,`📦 Your finds reached your Lair's stash: ${haulWhat(t)}.`,'good');return}}
    if(o2.st){const R=S.stations[o2.st];if(R&&R.owner==='player'){inv.addAll(storeOf(R),t.load);t.load={};keyFeed(t.own.k,`📦 Your finds reached ${R.name}'s store.`,'good');return}}}}return o.apply(this,arguments)}}
// one pilot's way out: 'down' drops what they carried back into the site; otherwise their finds go to their base and a record completes their assignment
function wkFinish(P,M,res,ship){let msg='';
  if(res==='down'){const bag=wkBag(P),load=Object.assign({},bag);for(const k in bag)delete bag[k];if(Object.keys(load).length)wkReturn(M,load);for(const a of P.asg||[])if(P.wkTok&&P.wkTok[a.id])delete P.wkTok[a.id];
    msg=`You came to back aboard your ship: your drone dragged you out. What you carried is still in ${wkTgtName(M.tgt)}.`}
  else{msg=wkDeliver(P,M,ship);for(const a of P.asg||[])if(a.state==='open'&&a.kind==='salvage'&&P.wkTok&&P.wkTok[a.id]){delete P.wkTok[a.id];a.state='done';a.doneT=S.T;msg+=` You have the ${a.what||'record'} for ${a.gname}: report to them at ${a.at}.`}}
  return msg}
function wkWreckDone(o){const P=S.player;const M=(o&&o.mis)||wkWreckDone.M;W.wkOn=null;if(!M)return;let msg=wkFinish(P,M,o.res,W.player);
  // a site emptied on foot is spent; a wreck stripped to nothing breaks up
  const t=M.tgt;if(t.ru){const s=ruById(t.ru);if(s&&!Object.keys(s.loot||{}).some(k=>s.loot[k]>0))s.spent=1}else{const w=wkWreckOf(t.sid,t.wr);if(w&&!w.pts.some(p=>oreTotal(p)>0))try{wreckGone(S.sectors[t.sid],w,'empty')}catch(e){}}
  try{if(msg)feed(msg,o.res==='down'?'warn':'good');flash(msg)}catch(e){}}
{const o=bdEnd;bdEnd=function(H,res,keep){if(H&&H.mis&&H.mis.wreck){const M=H.mis;wkWreckDone.M=M;const r=o.apply(this,arguments);wkWreckDone.M=null;return r}return o.apply(this,arguments)}}
function wkWreckHud(H,c,SF){const B=H.bd,M=H.mis,P=S.player,t=W.t;c.textAlign='center';c.font=`600 12px ${SF}`;c.fillStyle='rgba(236,228,207,.9)';const live=B.foes.filter(f=>!f.dead&&!f.off).length,riv=B.foes.filter(f=>f.rival&&!f.dead).length;
  const X=H.mirror?((H.cg&&H.cg.wk)||{}):null,bagT=X?invMass(X.bag||{}):invMass(wkBag(P)),capT=X?(X.cap||WKW.carry.me):wkCap(P,B);c.fillText(`CARRYING ${Math.round(bagT*10)/10} / ${capT} t   ·   ${live?live+' hostile'+(live===1?'':'s'):'quiet'}${riv?` · RIVAL CREW ${riv}`:''}${(!H.mirror&&(P.asg||[]).some(a=>a.state==='open'&&P.wkTok&&P.wkTok[a.id]))?'   ·   RECORD IN HAND':''}`,VW/2,92);
  if(B.alarm){c.fillStyle=(t*2%1)<.5?'#ff5d4f':'#ff9a8a';c.font=`700 13px ${SF}`;c.fillText('ALARM · doors sealed',VW/2,128)}
  c.font=`600 13px ${SF}`;c.fillStyle='#f0d28c';c.fillText(H.mirror?((H.cg&&H.cg.ob)||''):bdObjective(H),VW/2,110);
  // traps your drone has marked (a stand-in mark: Fable's to draw properly)
  for(const x of H.traps||[]){if(!x.armed||!x.seen)continue;const q={};lrProj(H,x.x,.15,x.z,q);if(q.behind||q.d>14)continue;c.fillStyle='#ff6a4a';c.font=`700 12px ${SF}`;c.fillText('⚠ TRAP',q.x,q.y)}}
const BD_WRK=iwSite(Object.assign({},BD_SHIP.def,{plan:wkWreckPlan,title:H=>`${H.mis.name} · on foot`,use:wkWreckUse,
  panelHtml:(H,k)=>k==='hack'?bdHackHtml(H):k==='wkloot'?wkLootHtml(H):'',panelAct:(H,a,arg)=>{if(a==='hk')bdHackKey(H,+arg);else if(a==='wkt'){wkTake(H,arg);lrPanelDraw()}},
  tick:H=>{if(!H.bd)wkWreckInit(H);bdTick(H)},bdTick:(H,dt)=>{bdShipTick(H,dt);wkWreckTick(H,dt)},bdHud:wkWreckHud,downTxt:'Your drone is dragging you back to your ship…',
  // lights out: a derelict is dark but for what you bring (a torch beam on the gun is Fable's to draw)
  light:(H,fl)=>{G.uniform3f(PM.u.uSun,.06,.06,.07);G.uniform3f(PM.u.uAmb,.2*fl,.21*fl,.25*fl)}}));
// the boarding's helm objective reads as the last cache here
{const o=bdObjective;bdObjective=function(H){if(H&&H.mis&&H.mis.wreck){const r=o.apply(this,arguments);return r.replace('Take the helm','Search the last cache')}return o.apply(this,arguments)}}
// ---- charts: ruin and wreck locations, access codes and safe routes (which are for sale, and which are fake, one in five, comes from
// the galaxy seed). (the user, 7 Dec 2026: "Cartographer and black market dealer should be merged. Keep the back room aesthetic.")
// No cartographer any more: the back-room dealer sells them, and so does a roaming black-market dealer, alongside their wares,
// rumours and stolen blueprints. So charts are sold where there is a back room (a lawless place: a freeport, an Unbound station, a
// lawless colony) and wherever a roaming dealer is (they keep to lawless places too). A power's colony has no back room (its houses
// sell only their own gear), so it sells no charts now. Paid to the back room's owner, or to a roaming dealer's patron.
function wkChartPlace(pl){return!!pl&&!!pl.lawless}
function wkChartStock(pl){if(!wkChartPlace(pl))return[];const per=Math.floor(S.T/WK.per),r=wkRng('chart|'+pl.k+'|'+per),L=wkSiteReach(pl.sid,5),out=[];const pick=L.filter(()=>r()<.5).slice(0,4);
  for(const s of pick){const k='ru:'+s.id,f=wkRng('fake'+k);out.push({key:'loc|'+s.id,site:k,label:`Location: ${wkSiteName(s)}`,price:WKW.price[s.sz]||WKW.price.L,kind:'loc',ru:s.id});
    if(wkTgtSize({ru:s.id})!=='S'||r()<.5)out.push({key:'code|'+s.id,site:k,label:`Access code: ${wkSiteName(s)}`,price:Math.round(WKW.price.code*(s.sz==='S'?1:1.6)),kind:'code',fake:f()<WKW.fakeP});
    if(wkFate(s)==='trap'||r()<.3)out.push({key:'route|'+s.id,site:k,label:`Safe route: ${wkSiteName(s)}`,price:Math.round(WKW.price.route*(s.sz==='S'?1:1.6)),kind:'route',fake:f()<WKW.fakeP})}return out}
function wkChartBuy(arg){const[pk,key,src]=String(arg).split('|~|'),pl=wkPlaceAny(pk),P=S.player;const it=wkChartStock(pl).find(x=>x.key===key);if(!it)return'Not for sale here.';if((P.wkChart||{})[pk+key+Math.floor(S.T/WK.per)])return'You have that already.';if(P.credits<it.price)return`It costs ${fmt(it.price)} cr.`;
  const to=(src&&src.startsWith('dealer:')&&wkPaySrc(pl,src))||vdPayee(pl),paid=transfer('player',to,it.price);if(paid!==it.price){if(paid>0)transfer(to,'player',paid);return'The payment did not go through.'}(P.wkChart=P.wkChart||{})[pk+key+Math.floor(S.T/WK.per)]=1;
  if(it.kind==='loc'){const s=ruById(it.ru);const c={key:'ru'+s.id,k:'ruin',sid:wkSiteSid(s),ref:{ru:s.id},relI:4,tru:true};c.txt=wkSay(c,true,()=>0);wkLeadAdd(P,c,'chart',pl,true);return`✓ ${it.label}: marked for you and in your journal.`}
  (P.wkKeys=P.wkKeys||[]).push({id:S.nextId++,site:it.site,kind:it.kind,fake:it.fake?1:0,T:S.T,label:it.label});return`✓ ${it.label}: on your key ring until you use it.`}
{DOCK_ACT.on(["wkchart"],o=>function(act,arg){if(act==='wkchart'){dockErr=wkChartBuy(arg);return}return o.apply(this,arguments)},'706_propart');}
function wkChartHtml(H){const pl=wkPlaceH(H),P=S.player,L=wkChartStock(pl);const dl=String(H.wkChSrc||'').startsWith('dealer:')?wkDealers().find(x=>x.id===H.wkChSrc.slice(7)):null;let h=`<div class="c-title" style="font-size:19px">${esc(dl?dl.name:'Back-room dealer')} · charts and codes</div><div class="c-sub" style="margin:4px 0 10px">"Locations, codes, the quiet ways in. Every site I sell is real; I don't promise what's left in it. Or that every code works." · you have ${fmt(P.credits)} cr</div><div style="text-align:left;max-height:48vh;overflow:auto">`;
  if(!L.length)h+='<div class="note">"Nothing near enough to sell you. Try again after the next survey comes in."</div>';
  for(const it of L){const own=!!(P.wkChart||{})[pl.k+it.key+Math.floor(S.T/WK.per)];h+=`<div style="display:flex;gap:8px;align-items:center;margin:0 0 4px"><span style="flex:1">${esc(it.label)}</span><span style="min-width:70px;text-align:right">${fmt(it.price)} cr</span><button class="btn sm${own?'':' pri'}" type="button" data-lr="wkch" data-arg="${esc(it.key)}"${own||P.credits<it.price?' disabled':''}>${own?'Bought':'Buy'}</button></div>`}
  const K=(P.wkKeys||[]);if(K.length)h+=`<div class="lab" style="margin:10px 0 4px">On your key ring</div>${K.map(k=>`<div class="note" style="margin:0 0 2px">${esc(k.label)}</div>`).join('')}`;
  return h+`</div>${dockErr?`<div class="note" style="margin:8px 0 0">${esc(dockErr)}</div>`:''}<div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">"That's all." <kbd>F</kbd></button></div>`}
{const o=lrPanelHtml;lrPanelHtml=function(k){if(LR&&k==='wkchart')return wkChartHtml(LR);return o.apply(this,arguments)}}
{const o=lrPanelAct;lrPanelAct=function(a,arg){const H=LR;if(H&&a==='wkch'){const pl=wkPlaceH(H);if(pl)dockClick('wkchart',pl.k+'|~|'+arg+'|~|'+(H.wkChSrc||'backroom'));lrPanelDraw();return}return o.apply(this,arguments)}}
// open the charts from a dealer: the back room's ("Charts? Codes?") or a roaming dealer's
function wkChartOpen(H,src){H.wkChSrc=src||'backroom';dockErr='';lrPanel('wkchart')}
