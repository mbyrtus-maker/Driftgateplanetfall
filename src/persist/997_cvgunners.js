// ==== Corvette gunners for pilots on the server (Matt, 11 Dec 2026; the persistent test copy only)
// Matt: "The AI on corvettes isn't working, my main battery never fired on my target, and my missiles swarm pods and torpedoes had
// to be fired by me." Cause: on the server every pilot is a guest, and the host ran a guest's corvette gunners (cvGunners,
// 565_cvmods.js) against the ship entity (MP.rp) instead of the pilot's record. The entity carries no fit (cvm), so the gunners
// saw no Weapons or Payload Bay and never fired: no guns, no main battery, no torpedoes, swarms or missiles. Only a host's own
// corvette (single-player) had working gunners.
//  - A guest's gunners now run as the guest (runAs), reading the pilot's fit, gun choices, Payload Bay load (spent from the
//    pilot's own record) and Hold Fire, and picking foes as that pilot's HUD does (CVG.run: hostility as 'player' under runAs).
//    Shots keep the ship's own side, so kills and standing are the guest's as before.
//  - Gunners take the pilot's LOCKED TARGET first when it is a foe in their arc and range: the guns and swarms/missiles at a
//    locked ship, torpedoes and the main battery at a locked station, outpost, works or capital. A guest's lock reaches the host
//    ('cvtg'). Otherwise they pick as before (the nearest foe in arc). The main battery still never fires at fighters.
//  - A guest's Hold Fire (8) reaches the host ('cvhold'); a guest who takes a gunner's seat ('cvseat') stands that seat's AI
//    gunner aside, and their shots from the seat are fired on the host ('cvsf': before, they were only drawn on the guest's
//    screen and hit nothing). A guest's Payload Bay rearms on the host whenever they are docked.
const CVG={run:null,re:5,sync:.3};
function cvgPilot(e){return e&&e.rp&&NET.host&&S&&S.pilots?S.pilots[e.rp]||null:null}
// the fields the gunners read from X (the pilot): lent to the ship while its gunners work, then taken back
const CVG_K=['cvm','cvo','cvo2','cva','cvHold'];
function cvgLend(e,P,fn){P.cva=P.cva||[0,0,0];const was={};for(const k of CVG_K){was[k]=Object.prototype.hasOwnProperty.call(e,k)?e[k]:undefined;e[k]=P[k]}const run=CVG.run;CVG.run=e;
  try{return fn()}finally{CVG.run=run;for(const k of CVG_K){if(k==='cva'&&e.cva!==P.cva)P.cva=e.cva;if(was[k]===undefined)delete e[k];else e[k]=was[k]}}}
// while a guest's gunners work, they judge friend and foe as that pilot ('player' under runAs); nothing they fire changes side
function cvgAs(fn){return function(e){if(e&&CVG.run===e&&e.rp){const s=e.side;e.side='player';try{return fn.apply(this,arguments)}finally{e.side=s}}return fn.apply(this,arguments)}}
cvFoe=cvgAs(cvFoe);cvMslFoe=cvgAs(cvMslFoe);cvBigFoes=cvgAs(cvBigFoes);battTarget=cvgAs(battTarget);
// the pilot's locked target (the host's W.tgt; a guest's from 'cvtg')
function cvgLock(e){try{if(!e)return null;if(e.isPlayer){const T=W&&W.tgt;return T&&T.ref&&['ship','station','works','outpost','nest'].includes(T.kind)?T.ref:null}
  if(e.rp){const id=MP.cvtg&&MP.cvtg[e.rp];if(!id)return null;if(id==='S')return W.stationEnt||null;if(id==='O')return W.outpostEnt||null;if(id.startsWith('nest:'))return resolveTgt(id);return W.ents.find(x=>x.id===id&&x.alive)||(W.works||[]).find(k=>k.id===id)||null}}catch(err){}return null}
function cvgBig(L){return!!L&&(L.type==='station'||L.type==='works'||L.type==='outpost'||(L.type==='ship'&&(L.role==='frigate'||!!L.tok)))}
{const o=cvTgt;cvTgt=function(e,S0,R){const L=cvgLock(e);if(L&&L.type==='ship'&&cvFoe(e,L)&&d3(L,S0)<R&&cvArc(S0,L.x,L.y,L.z))return L;return o.apply(this,arguments)}}
{const o=cvBigFoes;cvBigFoes=function(e,S0,R){const L=cvgLock(e);if(cvgBig(L)&&d3(L,S0)<R&&cvArc(S0,L.x,L.y,L.z)){
    // the same test the bay makes for its own list: a hostile station, outpost or works, or a hostile capital
    const s=CVG.run===e&&e.rp?'player':e.isPlayer?'player':e.side,H=f=>!!f&&f!=='neutral'&&hostile(s,f);
    const ok=L.type==='ship'?cvFoe(e,L):L===W.stationEnt?H(L.fac)&&!L.offline:L===W.outpostEnt?!!L.o&&!L.o.breached&&H(L.o.owner):L.type==='works'&&(W.works||[]).includes(L)&&H(L.fac);
    if(ok)return L}return o.apply(this,arguments)}}
// the main battery: the locked capital, station, outpost or works first (battTarget checks it is one and hostile)
{const o=battTarget;battTarget=function(e){if(e&&e.cls==='corvette'&&(e.isPlayer||e.rp)){const L=cvgLock(e);if(cvgBig(L)){const was=e.lanceT;e.lanceT=L;try{return o.apply(this,arguments)}finally{e.lanceT=was}}}return o.apply(this,arguments)}}
// a guest's corvette: its gunners work from the pilot's record, as the pilot
{const o=cvGunners;cvGunners=function(e,dt){const P=cvgPilot(e);if(!P)return o.apply(this,arguments);if(P.cls!=='corvette'||P.docked||e.cls!=='corvette')return;
  return runAs(e.rp,()=>cvgLend(e,P,()=>o.call(this,e,dt)))}}
cvGunners.err=0;
// a guest in a gunner's seat: that seat's AI gunner stands aside
function cvgSeated(e,i){return!!(e&&e.rp&&MP.cvseat&&MP.cvseat[e.rp]===i)}
{const o=cvGun;cvGun=function(e,i){if(cvgSeated(e,i))return;return o.apply(this,arguments)}}
{const o=cvPayload;cvPayload=function(e,i){if(cvgSeated(e,i))return;return o.apply(this,arguments)}}
// a docked guest's Payload Bay rearms on the host (the host's own rearms in refreshPlayerStats)
function cvgRearm(){if(!NET.host||!S||!S.pilots)return;for(const pid in S.pilots){const P=S.pilots[pid];if(!P||P.cls!=='corvette'||!P.docked||P.docked==='turret'||P.docked==='bridge')continue;
  const F=cvFit(P.cvm);if(!F.includes('payload'))continue;if(F.some((k,i)=>k==='payload'&&['torp','swarm','msl'].some(x=>((cvBayLoad(P,i)[x])||0)<CVM.mix[x])))cvRearm(P)}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(NET.host&&W&&W.t-(CVG.rT||-9)>2){CVG.rT=W.t;cvgRearm()}}catch(err){if(!CVG.err)CVG.err=console.error(err)||1}return r},'997_cvgunners');}
// ---- the host: a guest's lock, Hold Fire, seat and seat shots
{const o=hostRecv;hostRecv=function(L,m){if(m&&(m.t==='cvtg'||m.t==='cvhold'||m.t==='cvseat'||m.t==='cvsf')){try{const c=MP.cl[L.peer],pid=c&&c.ready&&c.pid,P=pid&&S.pilots[pid];if(!P)return;
    if(m.t==='cvtg'){MP.cvtg=MP.cvtg||{};MP.cvtg[pid]=m.tg?String(m.tg).slice(0,64):null;return}
    if(m.t==='cvhold'){if(P.cls==='corvette')P.cvHold=!!m.on;return}
    if(m.t==='cvseat'){MP.cvseat=MP.cvseat||{};const i=m.i|0;MP.cvseat[pid]=i>=0&&i<3?i:-1;return}
    if(m.t==='cvsf'){const e=MP.rp[pid];if(!e||!e.alive||P.cls!=='corvette'||P.docked)return;const i=m.i|0;if(!(i>=0&&i<3))return;const K=cvSeatable(P,i);if(!K)return;
      MP.cvsg=MP.cvsg||{};const G=MP.cvsg[pid]=MP.cvsg[pid]||{cd:0,last:-99};G.i=i;G.k=K;G.alt=!!m.alt;G.yaw=+m.yaw||0;G.pitch=clamp(+m.pitch||0,-1.4,1.4);
      runAs(pid,()=>cvgLend(e,P,()=>{const dt=Math.min(9,(W.t-G.last)*1.3+.02);G.last=W.t;const ks=keys.Space;keys.Space=true;try{cvSeatFire(e,G,dt)}finally{keys.Space=ks}}));return}}catch(err){console.error(err)}return}
  return o.apply(this,arguments)}}
// ---- the guest: send the lock and the seat when they change (and every CVG.re s), Hold Fire when toggled, seat shots as they fire
{const o=cvHoldToggle;cvHoldToggle=function(){const r=o.apply(this,arguments);try{if(r&&NET.cl)netSend({t:'cvhold',on:S.player.cvHold?1:0})}catch(err){}return r}}
{const o=cvSeatFire;cvSeatFire=function(p,G){if(!NET.cl||!G)return o.apply(this,arguments);const c0=G.cd;const r=o.apply(this,arguments);
  try{if(G.cd>c0&&G.cd>0&&(keys.Space||mouse.l||(typeof touch!=='undefined'&&touch.fire)))netSend({t:'cvsf',i:G.i,alt:G.alt?1:0,yaw:+G.yaw.toFixed(4),pitch:+G.pitch.toFixed(4)})}catch(err){}return r}}
setInterval(()=>{try{if(!NET.cl||!S||!S.player||!W||!running)return;const P=S.player,cv=P.cls==='corvette'&&!P.docked;
  const T=cv&&W.tgt&&W.tgt.ref&&['ship','station','works','outpost','nest'].includes(W.tgt.kind)?netTid(W.tgt.ref):0,si=cv&&W.cvSeat?W.cvSeat.i:-1,now=performance.now(),re=now-(CVG.sent||0)>CVG.re*1000;
  if(T!==CVG.tg||re){CVG.tg=T;netSend({t:'cvtg',tg:T||0})}if(si!==CVG.si||re){CVG.si=si;netSend({t:'cvseat',i:si})}if(re)CVG.sent=now}catch(err){}},CVG.sync*1000);
