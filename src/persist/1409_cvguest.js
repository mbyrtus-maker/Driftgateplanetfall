// ==== Every corvette module works for a pilot on the galaxy server (Matt, 13 Dec 2026; persistent test copy only)
// Matt: "Corvette mining module tells me to use the console rather than the bay controls and when I tell the drones to go mine
// it says the host needs to do that ... Please run through all the corvette options and make sure they work for a guest pilot
// on the test server. Test all the consoles and all the possible combinations."
// On the server every pilot is a guest, but the console (568_cvconsole.js) ran its buttons on the guest's own screen, where the
// next state sync from the server undid them, and the work behind them ran only for the host's own ship:
//  - The console's buttons (Hangar berths, Tender on/off, recon drones, Prospector survey, every Mining button, launching in
//    your berthed ship) now go to the server ({t:'cvc'}), which runs them as that pilot (runAs) and answers on their screen.
//  - Mining Bay: the drones launch, mine, bring ore home and unload into the guest's hold on the server, from the guest's own
//    bay (their drones carry 'pbay:<pid>' and the pilot's side, as a guest's guard drones do); after a jump or undock they go
//    back out if you left them deployed; jumping or docking racks them and unloads first, into the guest's hold.
//    The guest's console shows the drones' work from the server's count (P.cvMs).
//  - At a module's station on the bridge (walking the deck), F opens the console on that module's tab ("Mining Bay:
//    F for its controls"), instead of only naming it.
//  - Stealth Suite: the server refused a cloak for any hull but the Wraith; a corvette with the suite now cloaks on the server
//    (hidden beyond 900 m, 1,500 m with a Troop Bay), and the guest's screen drains the reactor and drops it as for the host.
//  - Troop Bay: companies land on the guest's locked capital ship (the lock reaches the server: 'cvtg', 997_cvgunners.js), and
//    are refilled at docks. Tender Bay: a guest's tender spends its stores and can be turned off. Intel Suite: Lairs within
//    radar, recon drones over a neighbouring system. Prospector: the survey runs on the server, per pilot.
//  - Hangar Bay: a guest's guard drones are only the guard share of the bay (a Mining Bay's drones never launch as guards), and
//    a berth change takes effect on the server.
const CVGU={acts:new Set(['berth','ten','rec','pro','mnore','mngo','mnrec','mnclr','launch']),tick:0,
  tabs:{hangar:'hangar',tender:'tender',troops:'troops',intel:'intel',stealth:'stealth',prospector:'prospector',mining:'mining'}};
// ---- the bridge: a module's station opens its console tab
{const o=cvBrUse;cvBrUse=function(){try{const s=cvBrNear();if(s&&!s.seat&&s.k&&s.k!=='troops'&&CVGU.tabs[s.k]&&cvHas(S.player,s.k)){cvConTab=CVGU.tabs[s.k];cvConToggle(true);return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
{const o=cvBrStations;cvBrStations=function(){const L=o.apply(this,arguments);try{for(const s of L)if(s&&s.k&&s.k!=='troops'&&!s.seat&&CVGU.tabs[s.k]&&typeof s.sub==='string')s.sub=s.sub.replace('run from the console','F for its controls')}catch(e){}return L}}
// ---- the guest: console buttons go to the server
{const o=cvConClick;cvConClick=function(ev){try{const b=ev.target.closest('[data-cv]');if(b&&NET.cl&&CVGU.acts.has(b.dataset.cv)){const a=b.dataset.cv,arg=b.dataset.arg||'';
      netSend({t:'cvc',a,arg});SFX.clunk&&SFX.clunk();if(a==='launch')cvConToggle(false);return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the server: a guest's console button, run as that pilot
function cvguAct(a,arg){const P=S.player,p=W.player;if(!p||P.cls!=='corvette'||P.docked)return'Fly your corvette to use its console.';
  if(a==='berth'){const[i,j]=String(arg).split(':').map(Number);if(cvFit(P.cvm)[i]!=='hangar'||!(j===0||j===1))return'No hangar berth there.';const B=cvBerths(P,i);B[j]=B[j]==='drones'?'fighter':'drones';
    const guards=(p.drones||[]).filter(d=>d.alive&&!d.cvMine&&W.ents.includes(d));if(guards.length>cvGuardCap(P)){for(const d of guards.slice(cvGuardCap(P)))despawn(d);p.drones=(p.drones||[]).filter(d=>d.alive&&W.ents.includes(d))}
    if(!p.stealth)cvguGuards(P,p);return B[j]==='fighter'?'Berth changed: a fighter berth.':'Berth changed: a drone berth.'}
  if(a==='ten'){P.cvTenOff=!P.cvTenOff;return P.cvTenOff?'Tender off.':'Tender on.'}
  if(a==='rec')return cvReconSend(String(arg));
  if(a==='pro'){const pid=curPid(),sv=W.cvProS;W.cvProS=(MP.cvpro||{})[pid]||null;try{const m=cvProStart();MP.cvpro=MP.cvpro||{};MP.cvpro[pid]=W.cvProS;cvguProMirror(P);return m}finally{W.cvProS=sv}}
  if(a.startsWith('mn')){const m=cvMineAct(a,String(arg));cvguMineMirror(P,p);return m}
  if(a==='launch')return cvguLaunch();
  return''}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='cvc'&&NET.host){try{const c=MP.cl[L.peer],pid=c&&c.ready&&c.pid,P=pid&&S.pilots[pid];if(!P||!CVGU.acts.has(String(m.a)))return;
      const e=MP.rp[pid];if(!e){netMsg(pid,'flash','Fly your corvette to use its console.',true);return}
      const r=runAs(pid,()=>cvguAct(String(m.a),String(m.arg||'').slice(0,40)));if(r)netMsg(pid,'flash',r);sendPR(c,false,true)}catch(err){console.error(err)}return}
  // a corvette's Stealth Suite cloaks on the server (the base game took a cloak only from a Wraith)
  if(m&&m.t==='stealth'&&m.on&&NET.host){try{const c=MP.cl[L.peer],pid=c&&c.ready&&c.pid,P=pid&&S.pilots[pid],e=pid&&MP.rp[pid];
      if(P&&e&&P.cls==='corvette'){if(!cvHas(P,'stealth')||P.docked)return;const R=cvStealthR(P);inW(worldOf(e),()=>{e.stealth=true;e.masked=true;e.maskR=R;e.shield=0;unTargetPlayer(e);for(const x of W.missiles||[])if(x.tgt===e&&d3(x,e)>R)x.tgt=null;
          for(const d of(e.drones||[]).slice())if(d.alive&&W.ents.includes(d)&&!d.cvMine)despawn(d)});return}}catch(err){console.error(err)}}
  return o.apply(this,arguments)}}
// ---- drones a guest's corvette launches: the guest's side and bay
function cvguOwn(d,pid,P){d.side=P.sworn||'neutral';d.home='pbay:'+pid;return d}
// the guard share of the bay, launched for a guest (a Mining Bay's drones stay racked for it)
function cvguGuards(P,p){if(!cvHas(P,'hangar'))return;const pid=curPid(),out=(p.drones||[]).filter(d=>d.alive&&!d.cvMine&&W.ents.includes(d)).length,miners=(p.drones||[]).filter(d=>d.alive&&d.cvMine&&W.ents.includes(d)).length;
  const keep=Math.min((P.bay&&P.bay.drone)||0,Math.max(0,cvMineCap(P)-miners)),n=Math.min(Math.max(0,((P.bay&&P.bay.drone)||0)-keep),Math.max(0,cvGuardCap(P)-out));
  for(let i=0;i<n;i++){inv.take(P.bay,'drone',1);const d=makeNPC('drone',P.sworn||'neutral','drone',1,{drone:1},'pbay:'+pid);d.fac=P.faction;d.st=shipStats(P.faction,'drone',P.tiers.weapon);d.hull=d.st.hull;d.shield=d.st.sCap;d.wpn='kinetic';d.mom=p;d.ai.orb=(out+i)/Math.max(1,cvGuardCap(P))*TAU;
    const r=rdir();d.x=p.x+r.x*50;d.y=p.y+r.y*50;d.z=p.z+r.z*50;qCopy(d.q,p.q);d.vx=p.vx;d.vy=p.vy;d.vz=p.vz;p.drones.push(d);W.ents.push(d)}
  try{drnBuff(P,p.drones)}catch(e){}}
// the server launches a guest's mining drones (cvMineLaunch, run as the guest) with the guest's side and bay
{const o=cvMineLaunch;cvMineLaunch=function(){const pid=NET.host&&CTX&&CTX!==NET.me?CTX:null,p=W&&W.player,n0=p&&p.drones?p.drones.length:0;const r=o.apply(this,arguments);
  if(pid&&p&&p.drones){const P=S.player;for(const d of p.drones.slice(n0))if(d.cvMine)cvguOwn(d,pid,P)}return r}}
// a guest's corvette spawns (undock, jump, rejoin): only the guard share launches as guards; deployed miners go back out
{const o=spawnRP;spawnRP=function(pid){const P=S.pilots&&S.pilots[pid];if(!P||P.cls!=='corvette'||!NET.host)return o.apply(this,arguments);
  P.bay=P.bay||{};const all=P.bay.drone||0;P.bay.drone=0;let r;try{r=o.apply(this,arguments)}finally{P.bay.drone=(P.bay.drone||0)+all}
  try{const e=MP.rp[pid];if(e&&!P.docked)runAs(pid,()=>{cvguGuards(P,e);if(P.cvMineGo&&cvMineCap(P))cvMineLaunch(true);cvguMineMirror(P,e)})}catch(err){console.error(err)}return r}}
// a guest's miner thinks as its pilot (it reads the pilot's ore pick and Deploy, and unloads into the pilot's hold)
{const o=droneThink;droneThink=function(e,dt){if(e&&e.cvMine&&NET.host&&e.mom&&e.mom.rp&&CTX!==e.mom.rp){const pid=e.mom.rp;if(!S.pilots[pid]||MP.rp[pid]!==e.mom){e.role='leave';e.mom=null;return}return runAs(pid,()=>o.call(this,e,dt))}return o.apply(this,arguments)}}
// racked by the server (a dock, a jump, the pilot leaving): the hopper goes to that pilot's hold, not the server's
{const o=despawn;despawn=function(e){if(e&&e.cvMine&&NET.host&&typeof e.home==='string'&&e.home.startsWith('pbay:')){const pid=e.home.slice(5);if(pid&&CTX!==pid&&S.pilots&&S.pilots[pid])return runAs(pid,()=>o.call(this,e))}return o.apply(this,arguments)}}
// the guest's console reads the drones' work from the server's count
function cvguMineMirror(P,p){const M=cvMiners(p),st={};for(const d of M){const k=d.ai.mst||'out';st[k]=(st[k]||0)+1}P.cvMs={n:M.length,st,car:Math.round(M.reduce((a,d)=>a+invMass(d.cargo),0))}}
{const o=cvMiners;cvMiners=function(p){if(NET.cl&&S&&S.player&&p===W.player&&S.player.cvMs){const s=S.player.cvMs,L=[];for(const k in s.st||{})for(let i=0;i<s.st[k];i++)L.push({ai:{mst:k},cargo:{},alive:true,cvMine:1});
    if(L.length&&s.car)L[0].cargo={_:0},L[0]._car=s.car;return L}return o.apply(this,arguments)}}
{const o=invMass;invMass=function(c){if(c&&c._===0&&Object.keys(c).length===1)return 0;return o.apply(this,arguments)}}
// ---- the Prospector, per pilot on the server; the guest's console shows its progress
function cvguProMirror(P){const Q=(MP.cvpro||{})[curPid()];P.cvProQ=Q?{t:Q.t,sid:Q.sid}:null}
// ---- the server, every frame: each guest corvette's tender, troops, Prospector, Intel and miners' count
function cvguTick(dt){if(!NET.host||!S||!S.pilots||!W)return;for(const pid in MP.rp){const e=MP.rp[pid],P=S.pilots[pid];if(!e||!P||!e.alive||P.cls!=='corvette'||P.docked||!W.ents.includes(e))continue;
  runAs(pid,()=>{
    // the cloak drains the pilot's reactor on the server too (the server's energy is what each sync hands back to the guest)
    if(e.stealth)cvStealthTick(dt);
    // troops land on the pilot's locked capital (the lock reaches the server as 'cvtg')
    if(cvHas(P,'troops')){const T=cvgLock(e),oT=W.tgt,oB=W.cvB,wasP=e.isPlayer;MP.cvB=MP.cvB||{};W.tgt=T&&T.type==='ship'?{kind:'ship',ref:T}:null;W.cvB=MP.cvB[pid]||{t:0};e.isPlayer=true;
      try{cvTroops(e,dt)}finally{MP.cvB[pid]=W.cvB;W.cvB=oB;W.tgt=oT;e.isPlayer=wasP}}
    // the Prospector survey
    const Q=(MP.cvpro||{})[pid];if(Q){const sv=W.cvProS;W.cvProS=Q;try{cvProTick(dt)}finally{MP.cvpro[pid]=W.cvProS;W.cvProS=sv}cvguProMirror(P)}else if(P.cvProQ)P.cvProQ=null;
    if(W.t-(e.cvguT||-99)>1){e.cvguT=W.t;
      if(cvHas(P,'intel'))cvLairs(P,W.sid,e);
      if(cvMineCap(P))cvguMineMirror(P,e)}})}}
// the tender: a guest's spends its stores and can be turned off (the base game gave a guest's tender endless stores)
{const o=cvTender;cvTender=function(e,dt){if(e&&e.rp&&NET.host&&!e.isPlayer){const P=S.pilots[e.rp];if(!P||P.cvTenOff||!(P.cvs>0))return;return runAs(e.rp,()=>{e.isPlayer=true;try{return o.call(this,e,dt)}finally{e.isPlayer=false}})}return o.apply(this,arguments)}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{cvguTick(dt)}catch(err){if(!CVGU.err)CVGU.err=console.error(err)||1}return r},'1409_cvguest');}
// the server, each strategic tick: recon drones, and a docked guest's companies replaced
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(NET.host&&S&&S.pilots)for(const pid in S.pilots){const P=S.pilots[pid];if(!P||pid===NET.me||P.cls!=='corvette')continue;
      if(P.cvr)runAs(pid,()=>cvReconTick());if(P.docked&&P.docked!=='col'&&P.docked!=='turret'&&P.docked!=='bridge'&&cvHas(P,'troops'))P.troops=Math.max(P.troops||0,cvTroopMax(P))}}catch(e){}return r},'1409_cvguest');}
// ---- the guest's own screen (the HUD runs every frame there): the cloak's drain, and the Prospector's progress in the console
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(NET.cl&&W&&S&&S.player){const t=performance.now(),dt=Math.min(.25,Math.max(0,(t-(CVGU.ht||t))/1000));CVGU.ht=t;cvguClient(dt)}}catch(e){}return r},'1409_cvguest');}
function cvguClient(dt){const P=S.player;if(!P||P.cls!=='corvette')return;if(!P.docked&&!W.dead)cvStealthTick(dt);W.cvProS=P.cvProQ||null}
// ---- launching in your berthed ship, for a guest: the server swaps the pilot's ship, as the developer panel's hull swap does
function cvguLaunch(){const pid=curPid(),m=cvLaunchOwn();if(!/^Launched/.test(m))return m;const c=Object.values(MP.cl).find(x=>x&&x.pid===pid);
  setTimeout(()=>{try{const P=S.pilots[pid],e0=MP.rp[pid],at=e0?{x:e0.x,y:e0.y,z:e0.z}:null;spawnRP(pid);const e=MP.rp[pid];if(e&&at){e.x=at.x;e.y=at.y;e.z=at.z}if(c){sendPR(c,true,true);send(c.L,syncMsg(c))}}catch(err){console.error(err)}},0);return m}
// a guest out of the corvette in their own ship: the corvette follows them, and 9 near it lands them (on the server)
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(NET.host&&S&&S.pilots)for(const pid in MP.rp){const P=S.pilots[pid];if(P&&pid!==NET.me&&cvOutRec(P))runAs(pid,()=>cvOwnTick())}}catch(e){console.error(e)}return r},'1409_cvguest_out');}
{const o=cvLandOwn;cvLandOwn=function(){if(NET.cl){netSend({t:'cvland'});return''}return o.apply(this,arguments)}}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='cvland'&&NET.host){try{const c=MP.cl[L.peer],pid=c&&c.ready&&c.pid;if(!pid||!MP.rp[pid])return;const at=MP.rp[pid];
      const r=runAs(pid,()=>cvLandOwn());if(r)netMsg(pid,'flash',r);if(/^Landed/.test(r||'')){const p0={x:at.x,y:at.y,z:at.z};spawnRP(pid);const e=MP.rp[pid];if(e){e.x=p0.x;e.y=p0.y;e.z=p0.z}sendPR(c,true,true);send(c.L,syncMsg(c))}}catch(err){console.error(err)}return}return o.apply(this,arguments)}}
// ---- (Matt, 13 Dec 2026) "When I use the dev menu to add a payload bay it always starts empty, please make sure all corvette
// modules when added through developer menu start rearmed and refilled": the developer panel's load (and its corvette button,
// which loads too) fills every module: the Payload Bays' torpedoes, swarm volleys and missiles, the pilot's torpedo tube, the
// drone bay (guard and mining drones), the Tender's stores and the Troop Bay's companies. Booked through devLedger, as the rest
// of the panel's load is.
{const o=devLoad;devLoad=function(P){const r=o.apply(this,arguments);try{const X=P||S.player;if(X&&X.cls==='corvette')devLedger(()=>{cvRearm(X);X.cvTp=cvtCap(X);X.cvs=CVI.ten.max;
    X.troops=cvTroopMax(X);X.bay=X.bay||{};const out=(MP.rp&&X.pid&&MP.rp[X.pid]?(MP.rp[X.pid].drones||[]).filter(d=>d.alive).length:0);X.bay.drone=Math.max(0,cvDroneCap(X)-out)})}catch(e){console.error(e)}return r}}
