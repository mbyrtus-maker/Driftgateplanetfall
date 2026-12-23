//@src persist/2006_bulkfr.js
// ============================================================ the Bulk Freighter at work, and boarding the big economy ships (Matt, 23 Dec 2026; persistent galaxy only)
// Matt: "It can be boarded with troops and raided for goods / salvage. The unbound can jam it and steal from it with their hooks.
// And although slow it carries far and away the most materials." / "A pilot can keep a freighter or barge they board." ("Ah ok. yes")
// The agreed numbers are in PLANETFALL_DESIGN.md, "Economy ships in the game: the Bulk Freighter".
//  - It is a hauler everywhere: market fees, supply runs, convoys, kits (up to 5 Depot Kits), your crews' hauling, the overseer.
//  - Jam it and it is dark 20 s. Any pilot with a jammer and a cargo hook takes 8 t a second from its hold, on the server too.
//  - A Bulk Freighter or Mining barge (ecBig) with its shields down and its hull under half can be boarded, a pilot's as well as
//    an AI's: 3 companies defend it, and it is held dark while they fight. The winner keeps ship and cargo (a prize crew flies it
//    to your nearest base, or your home station, where it is berthed), takes what cargo fits their own hold, or scuttles it.
//  - Destroyed, it leaves a wreck as a capital ship does, with its cargo and its hull in it.
//  - The powers build theirs from their own warehouse (HULL_COST) and send them for ore at far depots that have plenty waiting.
const BF={mk:.09,crew:300,gar:3,dark:20,free:300,ai:{n:2,min:180,room:300,hops:2,keep:3},ovK:4};
const BFC={cap:null};   // the capture of a pilot's ship, while playerDeath runs
function bfErr(e){console.error(e)}
{const o=isHaulCls;isHaulCls=function(c){return c==='bulkfr'||o.apply(this,arguments)}}
HAUL_MK.bulkfr=BF.mk;HEAVY_CLS.add('bulkfr');HEAVY_CLS.add('mbarge');CREW_HULLS.push('bulkfr');DEP.haul.bulkfr=BF.crew;
{const o=jamWin;jamWin=function(e){return e&&ecBig(e.cls)?BF.dark:o.apply(this,arguments)}}
// the hulls that carry a base kit
function kitHull(cls){return cls===KIT_HULL||cls==='bulkfr'}

// ---- which ships can be boarded, and by whom
function bfKeyOf(e){if(!e)return null;if(e.isPlayer)return NET.on?NET.me:'me';if(e.rp)return e.rp;if(e.crewR!=null){const R=S.stations[e.crewR];return R?R.pid||'me':null}
  if(e.crRun!=null){const r=crRunOf(e.crRun);return r?r.pid||'me':null}if(e.svRun!=null){const r=svRunOf(e.svRun);return r?r.pid||null:null}return null}
function bfFoe(e){const p=W.player;if(!e||e===p||e.isPlayer)return false;if(!NET.cl){const k=bfKeyOf(e),me=NET.on?curPid():'me';if(k&&(k===me||isMe(k)&&isMe(me)))return false}
  try{if(hostile('player',e.side)||hostE('player',e))return true;if(NET.cl?hfMineFoe(e):hfFoe(e,curPid()||'me'))return true;return!!e.rp&&hostAt(p.side,p,e)}catch(err){return false}}
function bfOpen(e){return!!e&&e.type==='ship'&&e.alive!==false&&ecBig(e.cls)&&!e.inJump&&!((e.bfFree||0)>S.T)&&(e.shield||0)<=(e.st.sCap||1)*.05&&e.hull<e.st.hull*.5&&bfFoe(e)}
function bfTok(e){return'ec:'+cvgnId(e)}
function bfByTok(k){if(typeof k!=='string'||!k.startsWith('ec:')||!W)return null;const id=k.slice(3);return W.ents.find(e=>e.alive&&e.type==='ship'&&ecBig(e.cls)&&String(cvgnId(e))===id)||W.pup&&W.pup[id]||null}
function bfIs(e){return!!e&&e.type==='ship'&&!e.tok&&ecBig(e.cls)}
function bfName(e){const D=ecSpec(e.cls);let nm='';try{nm=e.pname||e.name||(e.rp&&S.pilots&&S.pilots[e.rp]&&S.pilots[e.rp].name)||''}catch(x){}
  const f=ecLineOf(e);return`the ${D.names[f]||D.name}${nm?' ('+nm+')':FACTIONS[e.side]?' of '+FACTIONS[e.side].short:''}`}
{const o=asbTargets;asbTargets=function(){const L=o.apply(this,arguments);try{const p=W&&W.player;if(p&&!pfIn(p)){const seen=new Set();for(const e of W.ents.concat(NET.cl?Object.values(W.pup||{}):[])){if(seen.has(e)||!bfOpen(e))continue;seen.add(e);if(NET.cl)e.tokId=bfTok(e);L.push({k:'ec',e,name:bfName(e),r:e.st.radius*1.3})}}}catch(e){bfErr(e)}return L}}
{const o=asbGarOf;asbGarOf=function(t){return t&&t.k==='ec'?BF.gar:o.apply(this,arguments)}}
{const o=bdCanWalk;bdCanWalk=function(t){if(t&&t.k==='ec')return!NET.cl&&!S.training&&!!t.e;return o.apply(this,arguments)}}
{const o=bdTgtEnt;bdTgtEnt=function(st){return st&&typeof st.tok==='string'&&st.tok.startsWith('ec:')?bfByTok(st.tok):o.apply(this,arguments)}}
{const o=bdcTgtLocal;bdcTgtLocal=function(on){return on&&typeof on.tok==='string'&&on.tok.startsWith('ec:')?bfByTok(on.tok):o.apply(this,arguments)}}
{const o=bdTgtName;bdTgtName=function(e){return bfIs(e)?bfName(e):o.apply(this,arguments)}}
{const o=bdTgtSide;bdTgtSide=function(e){return bfIs(e)?FACTIONS[e.side]?e.side:ecLineOf(e):o.apply(this,arguments)}}
{const o=srvBdT;srvBdT=function(e){return bfIs(e)?{k:'ec',e,name:bfName(e),r:e.st.radius*1.3}:o.apply(this,arguments)}}
{const o=srvBdReach;srvBdReach=function(t,cv){if(t&&t.k==='ec'&&cv)return cvBoardable(W.player,t.e);return o.apply(this,arguments)}}
// a corvette's Troop Bay: from its hatch, within the bay's range, and never by itself (a capital ship is what it lands on alone)
{const o=cvBoardable;cvBoardable=function(e,t){return bfIs(t)?bfOpen(t)&&d3(t,e)<CVI.tro.R:o.apply(this,arguments)}}
{const o=cvTroops;cvTroops=function(e){const T=W&&W.tgt&&W.tgt.kind==='ship'?W.tgt.ref:null;if(bfIs(T))return;return o.apply(this,arguments)}}
{const o=cvTroopTarget;cvTroopTarget=function(){const r=o.apply(this,arguments);if(r&&bfIs(r.e)){if(NET.cl)r.e.tokId=bfTok(r.e);return{k:'ec',e:r.e,cv:1}}
  if(!r){const p=W&&W.player,b=p&&asbTargets().filter(t=>t.k==='ec'&&cvBoardable(p,t.e))[0];if(b)return{k:'ec',e:b.e,cv:1}}return r}}
{const o=bdAskTgt;bdAskTgt=function(A){if(A&&A.cv&&bfIs(A.e))return W.player&&cvBoardable(W.player,A.e)?{k:'ec',e:A.e}:null;return o.apply(this,arguments)}}
{const o=bdBoardGo;bdBoardGo=function(t){if(!t||t.k!=='ec')return o.apply(this,arguments);const P=S.player,e=t.e,n0=P.troops;if(!(n0>0)||!e||!e.alive)return false;
  const st={tok:bfTok(e),ec:1,n:n0,A:n0,G:BF.gar*(.4+e.hull/e.st.hull),kind:'escort'};P.troops=0;bfWarn(e);if(bdBoardEnter(st,null))return true;P.troops=n0;return false}}
function bfWarn(e){const k=e.rp?e.rp:e.isPlayer?null:bfKeyOf(e),m=`⚠ ${S.player.name||'A pilot'} is boarding ${bfName(e)}: 3 companies of its crew are fighting them.`;if(e.rp)netMsg(e.rp,'flash','⚠ Boarders on your hull: every system is held while your crew fights them.',true);if(k)keyFeed(k,m,'bad')}
// while they fight the ship is dark and lies still
function bfHeld(e){if(W.asb&&W.asb.t&&W.asb.t.e===e||W.bdOn&&!W.bdOn.fin&&!W.bdOn.coop&&W.bdOn.e===e)return true;for(const k in SRUN){const X=SRUN[k].bdOn;if(X&&X.e===e&&!X.fin&&!SRUN[k].fin)return true}for(const k in SASB)if(SASB[k].t&&SASB[k].t.e===e)return true;return false}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(!NET.cl&&W&&W.ents)for(const e of W.ents)if(bfIs(e)&&e.alive&&bfHeld(e)){e.vx=e.vy=e.vz=0;e.jamOff=Math.max(e.jamOff||0,W.t+1);e.thrusting=e.boosting=false}}catch(err){bfErr(err)}return r},'2006_bulkfr')}

// ---- the prize: keep it, take cargo, or scuttle it
function bfHold(e){return e.rp?((S.pilots||{})[e.rp]||{}).cargo||{}:e.cargo}
{const o=bdKeepOK;bdKeepOK=function(A,tok){const X=W&&W.bdOn;if(tok===undefined&&X&&bfIs(X.e))return Math.floor(A)<BRD.keepCrew?{ok:false,why:'She needs a company to crew her: you have too few left.'}:{ok:true,why:'One company stays aboard as her prize crew'};return o.apply(this,arguments)}}
{const o=bdPrizeHtml;bdPrizeHtml=function(H){const X=W&&W.bdOn,e=X&&X.e;if(!bfIs(e))return o.apply(this,arguments);const B=H.bd,K=bdKeepOK(B.A),left=Math.max(0,Math.floor(B.A)),P=S.player,t=invMass(bfHold(e)),free=Math.max(0,(W.player.st.cargo||0)-invMass(P.cargo)),D=ecSpec(e.cls),dst=bfHome(P);
  return`<div class="c-title" style="font-size:19px">${esc(D.name)} taken</div><div class="c-sub" style="margin:4px 0 12px">The bridge of ${esc(H.mis.name)} is yours with ${left} of ${H.mis.st.n} compan${H.mis.st.n===1?'y':'ies'} left. ${fmt(t)} t in her hold. What becomes of her?</div>
<div class="act" style="justify-content:center;gap:10px;flex-wrap:wrap"><button class="btn pri" type="button" data-lr="pz" data-arg="keep"${K.ok?'':' disabled'}>Keep her and her cargo</button><button class="btn" type="button" data-lr="pz" data-arg="strip">Take cargo · ${fmt(Math.min(free,t))} t fits</button><button class="btn" type="button" data-lr="pz" data-arg="scuttle">Scuttle her</button></div>
<div class="note" style="margin:10px 0 0">Keep: ${esc(K.why)} and flies her to ${esc(dst?S.stations[dst].name:'your home station')}, where she is berthed for you.<br>Take cargo: the most valuable goes into your hold and she is let go.<br>Scuttle: she breaks up into a wreck with her cargo and hull in it.</div>`}}
for(const D of[BD_SHIP.def]){const o=D.panelAct;D.panelAct=function(H,a,arg){if(a==='pz'&&H&&H.bd)H.bd.bfStrip=arg==='strip';return o.apply(this,arguments)}}
// where a prize goes: your nearest base, else the station you call home
function bfHome(P){const k=pkeyOf(P);let b=null,bh=99;for(const id in S.stations){const R=S.stations[id];if(!R||R.owner!=='player'||(R.pid||'me')!==k||R.hull<=0)continue;const h=HOP[W.sid]&&HOP[W.sid][id];if(h!=null&&h<bh){bh=h;b=id}}
  if(b)return b;const h=pilotHome(P);return S.stations[h]?h:null}
{const o=bdBoardDone;bdBoardDone=function(r){const X=W&&W.bdOn;if(X&&bfIs(X.e)&&LR&&LR.bd&&LR.bd.bfStrip)X.strip=1;return o.apply(this,arguments)}}
{const o=bdEnd;bdEnd=function(H){try{const X=W&&W.bdOn;if(X&&H&&H.bd&&H.bd.bfStrip)X.strip=1}catch(e){}return o.apply(this,arguments)}}
{const o=bdPrize;bdPrize=function(X,left,how,pre){if(!X||!bfIs(X.e))return o.apply(this,arguments);W.bdOn=null;bfWon(X.e,left,X.strip?'strip':how,pre)}}
// the companies sent on their own: they keep her, with one of them as her crew (if one is left)
{const o=asbTick;asbTick=function(){const B=W&&W.asb;if(!B||!B.t||B.t.k!=='ec')return o.apply(this,arguments);const e=B.t.e,P=S.player;if(!e.alive||!W.ents.includes(e)){W.asb=null;P.troops=Math.min(pwCap()||B.n,B.n);return}
  if(!B.warn){B.warn=1;bfWarn(e)}if(W.t-B.t0<ASB.fight)return;W.asb=null;let A=B.n,G=BF.gar*(.4+e.hull/e.st.hull);for(let i=0;i<40&&A>0&&G>0;i++){const a=A,g=G;A-=g*.3*(.6+Math.random()*.8);G-=a*.3*(.6+Math.random()*.8)}
  if(G>0){feed(`✕ The boarding of ${B.t.name} failed: your ${B.n} compan${B.n===1?'y':'ies'} were lost.`,'bad');return}bfWon(e,Math.max(0,Math.floor(A)),A>=BRD.keepCrew?'keep':'strip','')}}
function bfWon(e,left,how,pre){const P=S.player,name=bfName(e),k=pkeyOf(P),f=FAC_IDS.includes(e.side)?e.side:null,cap=n=>Math.min(Math.max(pwCap(),cvTroopMax(P)||0),n),loser=e.rp||bfKeyOf(e);bdPush(e);pre=pre||'';if(how==='keep'&&left<BRD.keepCrew)how='strip';
  if(f)try{standHit(P,f,60,'convoy')}catch(x){}
  if(how==='keep'){const home=bfHome(P),at={x:e.x,y:e.y,z:e.z,q:qCopy(q0(),e.q),hull:e.hull},T=bfSeize(e);const r={id:S.nextId++,own:k,f:'player',pid:k,prize:1,name:'Prize crew',cls:e.cls,home:home||W.sid,kit:T.kit,load:T.load,hull:at.hull,state:'back',sector:W.sid,path:[W.sid],leg:0,next:0};
    svRuns().push(r);svrBack(r);const ne=svrSpawn(r,false);if(ne){ne.x=at.x;ne.y=at.y;ne.z=at.z;qCopy(ne.q,at.q);ne.vx=ne.vy=ne.vz=0;ne.hull=Math.min(ne.st.hull,at.hull);ne.shield=0}
    P.troops=cap(left-BRD.keepCrew);feed(`✓ ${pre}${name[0].toUpperCase()+name.slice(1)} is yours, with ${fmt(invMass(T.load))} t aboard. A prize crew is flying her to ${home?S.stations[home].name:'your home station'}: see her in safely.`,'good');if(loser&&loser!==k)keyFeed(loser,`✕ ${P.name||'Another pilot'} boarded ${name} and took her with her cargo.`,'bad');return}
  P.troops=cap(left);
  if(how==='strip'){const cg=bfHold(e);let room=(W.player.st.cargo||0)-invMass(P.cargo),t=0;for(const id of Object.keys(cg).filter(q=>cg[q]>0&&mass(q)>0&&ITEMS[q]&&!ITEMS[q].kit).sort((a,b)=>baseValue(b)/mass(b)-baseValue(a)/mass(a))){const n=Math.min(cg[id],Math.floor(room/mass(id)));if(n<=0)continue;inv.take(cg,id,n);inv.add(P.cargo,id,n);if(f)stolAdd(P,id,f,n);room-=n*mass(id);t+=n*mass(id)}
    e.bfFree=S.T+BF.free;feed(`✓ ${pre}Your companies took ${fmt(t)} t from ${name} and let her go.`,'good');if(loser&&loser!==k)keyFeed(loser,`✕ ${P.name||'Another pilot'} boarded ${name} and took ${fmt(t)} t of her cargo.`,'bad');return}
  try{damageShip(e,e.hull+e.shield+1e5,'player',{x:e.x,y:e.y,z:e.z,src:W.player,side:W.player.side,dmg:0},'kinetic')}catch(err){bfErr(err)}feed(`✓ ${pre}Your companies scuttled ${name}: her wreck holds her cargo.`,'good')}
// take a ship out of its owner's hands: its hull, its cargo, and the end of whatever it was doing
function bfHullKit(o,cls){const c=HULL_COST[cls],kit={};for(const k in c){const n=Math.min(o[k]||0,c[k]);if(n>0){kit[k]=n;inv.take(o,k,n)}}return kit}
function bfTradeHull(e){const t=e.tradeT,H=t&&S.trHull&&S.trHull[t.id];if(!H)return{};delete S.trHull[t.id];return H.kit||{}}
function bfSeize(e){if(e.rp||e.isPlayer){const c={};BFC.cap=c;try{e.alive=false;if(e.rp)rpDeath(e);else playerDeath()}finally{BFC.cap=null}const L=c.inv||{};return{kit:bfHullKit(L,e.cls),load:L}}
  const kit=bfTradeHull(e),load={};inv.addAll(load,e.load||{});inv.addAll(load,e.cargo||{});e.load={};e.cargo={};
  if(e.tradeT){const t=e.tradeT;inv.addAll(load,t.load||{});t.load={};try{cvEnd(t,false,W.sid)}catch(x){}S.traders=S.traders.filter(x=>x!==t);if(FAC_IDS.includes(e.side))feed(`A ${fShort(e.side)} Bulk Freighter was boarded and taken in ${DEF[W.sid].name}.`,friendSide(e.side)?'bad':'news')}
  if(e.crRun!=null){const r=crRunOf(e.crRun);if(r){const R=S.stations[r.depot];if(R)R.crew=(R.crew||[]).filter(c=>c.id!==r.crew);const i=crRuns().indexOf(r);if(i>=0)crRuns().splice(i,1)}e.crRun=null}
  else if(e.crewId!=null&&e.crewR!=null){const R=S.stations[e.crewR];if(R)R.crew=(R.crew||[]).filter(c=>c.id!==e.crewId);e.crewId=null}
  if(e.svRun!=null){const r=svRunOf(e.svRun);if(r)svrDrop(r);e.svRun=null}
  if(!Object.keys(kit).length)Object.assign(kit,bfHullKit(load,e.cls));
  for(const d of e.drones||[])if(d.alive){d.role='leave';d.mom=null}e.alive=false;e.killed=true;const i=W.ents.indexOf(e);if(i>=0)W.ents.splice(i,1);if(W.tgt&&W.tgt.ref===e)W.tgt=null;return{kit,load}}
// the prize comes in: cargo to the store, the ship to a berth with standard gear
function bfDeliver(r){const P=xPilotOfKey(r.pid),R=S.stations[r.home];if(!P){svrLost(r);return}
  if(!R||R.hull<=0||R.owner!=='player'&&pilotHostile(P,R.owner)||R.owner==='player'&&(R.pid||'me')!==r.pid){const h=pilotHome(P);if(S.stations[h]&&h!==r.home){r.sector=r.home;r.home=h;svrBack(r);return}}
  const t=invMass(r.load),own=R&&R.owner==='player';if(own)inv.addAll(R.stock,r.load);else if(P.vaultAt===r.home||!P.vaultAt&&(P.vaultAt=r.home))inv.addAll(P.vault,r.load);else{P.vaults=P.vaults||{};inv.addAll(P.vaults[r.home]=P.vaults[r.home]||{},r.load)}r.load={};
  const D=slotsOf(r.cls,designOf(P.faction,r.cls)?P.faction:null),F=fitBlank(r.cls,P.faction);let rec=null;devLedger(()=>{for(const g of['w','u'])(D[g]||[]).forEach((k,i)=>{if(k&&PART[k])F[g][i]=k});
    rec={cls:r.cls,tiers:baseTiers(),tune:{},bay:{},rack:0,swarm:0,hullInv:{},stored:S.T,at:r.home,fit:F};P.ships=P.ships||[];P.ships.push(rec)});rec.hullInv=r.kit||{};r.kit={};svrDrop(r);
  keyFeed(r.pid,`✓ Your prize is in: the ${CLASSES[r.cls].name} is berthed at ${R?R.name:'your home station'} and ${fmt(t)} t went into ${own?'its store':'your hangar there'}.`,'good')}
{const o=svrDock;svrDock=function(r){if(r&&r.prize){bfDeliver(r);return}return o.apply(this,arguments)}}
{const o=shipLabel;shipLabel=function(e){if(e&&e.svRun&&e.side==='player'&&ecBig(e.cls))return`${e.pname||'Prize crew'} · ${CLASSES[e.cls].name}`;return o.apply(this,arguments)}}

// ---- destroyed: a wreck as a capital ship leaves, with the cargo and the hull in it (a pilot's ship too)
function bfWreckName(e){const D=ecSpec(e.cls);return D.names[ecLineOf(e)]||D.name}
function bfWreck(e,inv0){const n={side:e.side,cls:e.cls,st:e.st,q:e.q,x:e.x,y:e.y,z:e.z,fac:e.fac,load:inv0,cargo:{},tok:{name:bfWreckName(e)},drones:[]};const w=makeWreck(n);if(w)w.mf=meshFac(e)||w.mf;return w}
{const o=playerDeath;playerDeath=function(p0){const P=S.player,e=p0||W&&W.player,s=W&&S.sectors[W.sid],big=!NET.cl&&P&&ecBig(P.cls)&&e&&s,snap=big?{...e,cls:P.cls,q:qCopy(q0(),e.q)}:null,mf=big?meshFac(e):null,was=big?new Set(s.crates):null;const r=o.apply(this,arguments);
  if(big)try{const C=s.crates.find(c=>!was.has(c)&&Math.abs(c.x-snap.x)<3&&Math.abs(c.z-snap.z)<3);if(C){s.crates.splice(s.crates.indexOf(C),1);if(BFC.cap)BFC.cap.inv=C.inv;else{const w=bfWreck({...snap,side:P.faction,fac:P.faction},C.inv);if(w)w.mf=mf||w.mf;else s.crates.push(C)}}}catch(err){bfErr(err)}return r}}
{const o=killShip;killShip=function(e){try{if(!NET.cl&&bfIs(e)&&e.alive&&!e.rp&&!e.isPlayer&&!e.train){const L={};inv.addAll(L,bfTradeHull(e));inv.addAll(L,e.load||{});inv.addAll(L,e.cargo||{});e.load={};e.cargo={};if(Object.keys(L).length&&!bfWreck(e,L))e.load=L}}catch(err){bfErr(err)}return o.apply(this,arguments)}}
// the hull card's look at a wreck of one is the ship itself
// ---- a pilot's cargo hook on the galaxy server (it worked only for the host's own pilot)
{const o=hookReach;hookReach=function(T){return o.apply(this,arguments)+(T&&ecBig(T.cls)?T.st.radius:0)}}
{const o=pgHookTarget;pgHookTarget=function(){const r=o.apply(this,arguments);if(r)return r;const T=W&&W.tgt&&W.tgt.kind==='ship'&&W.tgt.ref,p=W&&W.player,P=S.player;return T&&ecBig(T.cls)&&p&&!S.unb&&loadOn()&&fitHas(P,'hook')&&!P.docked&&T.alive&&jamDark(T)&&d3(T,p)<JAM.hookR+T.st.radius*2?T:null}}
{const o=pgHookTick;pgHookTick=function(dt){const T=W.tgt&&W.tgt.kind==='ship'&&W.tgt.ref,Q=T&&T.rp&&S.pilots&&S.pilots[T.rp];if(!Q)return o.apply(this,arguments);const c=T.cargo;T.cargo=Q.cargo;try{return o.apply(this,arguments)}finally{T.cargo=c}}}
const BFH={on:0,id:null,t:0};
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(!W||S.unb||!loadOn())return r;
  if(NET.cl){if(W===LW&&W.player){const T=keys.KeyE?pgHookTarget():null,id=T?String(cvgnId(T)):null;if(id!==BFH.id||id&&W.t-BFH.t>.5){BFH.id=id;BFH.t=W.t;netSend({t:'pghk',id})}}}
  else if(NET.host&&MP.pghk)for(const e of W.ents.slice()){const H=e.rp&&e.alive&&MP.pghk[e.rp];if(!H||W.t-H.t>1.5||!S.pilots[e.rp])continue;const T=resolveTgt(H.id);if(!T||T===e||T.type!=='ship')continue;
    runAs(e.rp,()=>{const t0=W.tgt,k0=keys.KeyE;W.tgt={kind:'ship',ref:T};keys.KeyE=true;try{pgHookTick(dt)}finally{W.tgt=t0;keys.KeyE=k0}})}}catch(err){bfErr(err)}return r},'2006_bulkfr')}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='pghk'){const c=MP.cl[L.peer],e=c&&MP.rp[c.pid];if(c&&c.ready){MP.pghk=MP.pghk||{};if(m.id&&e)MP.pghk[c.pid]={id:String(m.id),t:worldOf(e).t};else delete MP.pghk[c.pid]}return}return o.apply(this,arguments)}}

// ---- the powers' Bulk Freighters: ore from far depots with plenty waiting
function bfReady(f){const pool=spTrPool(f);if((pool.bulkfr||0)>0)return true;let n=0;for(const id in S.trHull||{})if(S.trHull[id].f===f&&S.trHull[id].cls==='bulkfr')n++;if(n>=BF.ai.n)return false;
  const st=S.econ.stock[f],c=HULL_COST.bulkfr;if(!st||Object.keys(c).some(k=>(st[k]||0)<c[k]*BF.ai.keep))return false;takeFrom(c,[st]);pool.bulkfr=1;return true}
function bfRoom(f,id,ds,base){try{const h=HOP[id]&&HOP[id][FAC_HOME(f)];return h>=BF.ai.hops&&rawMass(ds)>=BF.ai.min&&bfReady(f)?BF.ai.room:base}catch(e){return base}}
// (its goods ride in its hold, where a hook can reach them, not in the kit list an AI ship is broken up from)
{const o=spawnTrader;spawnTrader=function(t){const e=o.apply(this,arguments);try{if(e&&t.cls==='bulkfr'){e.cargo=e.load;e.load={}}const H=e&&t.cls==='bulkfr'&&S.trHull&&S.trHull[t.id];if(H&&H.kit.drone>0){e.load.drone=(e.load.drone||0)+H.kit.drone;delete H.kit.drone;deployDrones(e)}}catch(err){bfErr(err)}return e}}
// its guards come home with the ship: back out of the hold and onto their racks
{const o=spTrCheck;spTrCheck=function(){try{for(const id in S.trHull||{}){const H=S.trHull[id];if(H.cls!=='bulkfr')continue;const c=HULL_COST.bulkfr,t=(S.traders||[]).find(x=>String(x.id)===id);if(t&&!t.live){const n=Math.min(c.drone-(H.kit.drone||0),(t.load||{}).drone||0);if(n>0){inv.take(t.load,'drone',n);inv.add(H.kit,'drone',n)}}
    if(!t&&H.home&&(H.kit.drone||0)<c.drone){const st=S.econ.stock[H.f]||{},n=Math.min(c.drone-(H.kit.drone||0),st.drone||0);if(n>0){inv.take(st,'drone',n);inv.add(H.kit,'drone',n)}if((H.kit.drone||0)<c.drone)H.cls=''}}}catch(e){bfErr(e)}return o.apply(this,arguments)}}
