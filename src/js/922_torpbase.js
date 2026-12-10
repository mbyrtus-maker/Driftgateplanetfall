// ============================================================ torpedo baseline (Matt, 10 Dec 2026; PLANETFALL_DESIGN.md "Torpedo baseline")
// One torpedo damage against every capital, station and outpost (TB.dmg at grade 1, +20% a grade as torpDmg), no per-class
// multipliers. Point defence is a share: each torpedo closing on a target is shot down with the target's % (scaled by the share
// of its point-defence mounts still working, pdWorkFrac), one roll at TB.rollR metres. Toughness is landed hits to kill x TB.dmg.
// AI guns no longer shoot torpedoes down (the roll is their point defence); a pilot's own guns still can.
const TB={dmg:600,gSpd:.05,gPd:.05,cap:.9,mod:.125,rollR:800,
  // capitals: [point defence, landed hits to kill]
  capT:{escort:[.53,4],frigate:[.3,7],carrier:[.5,5.5],bescort:[.53,4],bcarrier:[.3,12],bfrigate:[.3,7]},
  // shield + hull each class had before (a plain side, no perks), measured 10 Dec 2026: scaled so a plain ship meets its hits
  // and the factions' perks still apply on top
  capWas:{escort:3494,frigate:6200,carrier:7649,bescort:2930,bcarrier:11340,bfrigate:5670},
  out:{pd:[.25,.3,.35,.4,.45],hits:[4,5,7,8,9]},
  dep:{pd:[.3,.35,.4,.45],hits:[5,7,9,11]},
  sta:{pd:[.4,.475,.55,.625,.7],hits:[8,10,12,14,16]},
  node:{pd:.4,hits:9},home:{pd:.7,hits:16},free:{pd:.5,hits:46}};
// damage: every class x(600/160); escorts' and wings' own extras off
for(const k in TORP_VS)TORP_VS[k]=TB.dmg/160;BAL3.escTorpVs={};BAL3.wingTorp=1;
function tbCapKey(t){const c=t.cls==='frigate'?'frigate':t.cls==='carrier'?'carrier':'escort';return t.side==='brood'?'b'+c:c}
function tbCapK(t){const k=tbCapKey(t),T=TB.capT[k];return T&&TB.capWas[k]?T[1]*TB.dmg/TB.capWas[k]:1}
{const o=capHullMax;capHullMax=function(t){const h=o.apply(this,arguments);return t?h*tbCapK(t):h}}
{const o=makeEscort;makeEscort=function(){const t=o.apply(this,arguments);if(t){t.hull=Math.min(t.hull,capHullMax(t));if(t.shield)t.shield*=tbCapK(t)}return t}}
{const o=makeCarrier;makeCarrier=function(){const t=o.apply(this,arguments);if(t){t.hull=Math.min(t.hull,capHullMax(t));if(t.shield)t.shield*=tbCapK(t)}return t}}
{const o=makeDestroyer;makeDestroyer=function(){const t=o.apply(this,arguments);if(t){t.hull=Math.min(t.hull,capHullMax(t));if(t.shield)t.shield*=tbCapK(t)}return t}}
{const o=spawnFrigate;spawnFrigate=function(t){const e=o.apply(this,arguments);try{if(e&&e.st&&t){const sc=e.st.sCap*tbCapK(t);e.st={...e.st,sCap:sc};e.shield=Math.min(e.shield,sc)}}catch(x){}return e}}
// stations: toughness by type and level (shield:hull kept as each type had it; the Brood have no shields)
function tbStKind(R){if(!R)return null;if(R.kind==='core'||R.kind==='hive'||R.kind==='haven')return['home',5];if(R.kind==='free')return['free',1];
  if(R.kind!=='depot')return null;if(R.owner==='brood')return['dep',Math.min(3,depotLevel(R))];if(R.fwd)return['dep',1];if(R.pst)return['sta',Math.min(5,staLvl(R))];return['dep',Math.min(4,depotLevel(R))]}
function tbStHits(R){const k=tbStKind(R);if(!k)return 0;const[t,l]=k;return t==='node'||t==='home'||t==='free'?TB[t].hits:TB[t].hits[l-1]}
function tbStDef(R){if(!R)return 0;if(R.pst)return(R.bld||[]).filter(b=>b==='defence').length;return R.kind==='depot'?(devOf(R).def||0):0}
function tbStPd(R){const k=tbStKind(R);if(!k)return 0;const[t,l]=k;const b=t==='node'||t==='home'||t==='free'?TB[t].pd:TB[t].pd[l-1];return Math.min(TB.cap,b+TB.mod*tbStDef(R))}
function tbApplySt(R){const n=tbStHits(R);if(!n||R.kind==='free')return;const sig=n+':'+R.owner;if(R.tbSig===sig)return;R.tbSig=sig;
  const tot=n*TB.dmg,s0=R.sMax||0,h0=R.hMax||1,sh=R.owner==='brood'?0:s0/(s0+h0),sR=s0?R.shield/s0:1,hR=R.hull/h0;
  R.sMax=Math.round(tot*sh);R.hMax=Math.round(tot-R.sMax);R.shield=R.sMax*Math.min(1,sR);R.hull=Math.max(1,R.hMax*Math.min(1,hR));
  if(W&&W.stationEnt&&W.stationEnt.rec===R){const E=W.stationEnt;E.sMax=R.sMax;if(E.st)E.st={...E.st,sCap:R.sMax};E.shield=Math.min(E.shield,R.sMax)}}
{const o=applyDev;applyDev=function(R){const r=o.apply(this,arguments);try{if(R){R.tbSig=null;tbApplySt(R)}}catch(x){}return r}}
{const o=makeStation;makeStation=function(){const R=o.apply(this,arguments);try{if(R)tbApplySt(R)}catch(x){}return R}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&S.stations)for(const k in S.stations)tbApplySt(S.stations[k])}catch(x){}return r},'922_torpbase');}
// outposts: toughness and point defence by level
{const o=oStats;oStats=function(ob){const r=o.apply(this,arguments);try{const L=Math.max(1,Math.min(5,ob&&ob.level||1)),tot=TB.out.hits[L-1]*TB.dmg,sh=ob&&ob.owner==='brood'?0:r.sMax/(r.sMax+r.hMax);r.sMax=Math.round(tot*sh);r.hMax=Math.round(tot-r.sMax)}catch(x){}return r}}
// torpedo damage to stations and outposts: TB.dmg at grade 1 (stations were x5, outposts x3 of 160)
{const o=detonate;detonate=function(m){const p=TB.cur;TB.cur=m;try{return o.apply(this,arguments)}finally{TB.cur=p}}}
{const o=damageStation;damageStation=function(E,dmg,by,kind){if(kind==='torpedo')dmg*=TB.dmg/(160*TORP_STATION);return o.apply(this,[E,dmg,by,kind,...[].slice.call(arguments,4)])}}
{const o=damageOutpost;damageOutpost=function(E,dmg,by){if(TB.cur&&TB.cur.kind==='torpedo')dmg*=TB.dmg/(160*3);return o.apply(this,[E,dmg,by,...[].slice.call(arguments,3)])}}
// point defence: the target's share, and the share of its mounts still working (sub-targets; overridden by the mounts file)
// a crippled station gone dark (E.offline) has no point defence
function pdPct(E){if(!E)return 0;if(E.type==='station'&&E.offline&&W&&E.offline>W.t)return 0;if(E.type==='station'&&E.rec)return tbStPd(E.rec);if(E.type==='outpost'&&E.o)return TB.out.pd[Math.max(1,Math.min(5,E.o.level||1))-1];
  if(E.role==='frigate'&&E.tok){const T=TB.capT[tbCapKey(E.tok)];return T?T[0]:0}return 0}
function pdWorkFrac(E){if(E&&E.role==='frigate'&&E.tok){const n=capPdN(E.tok);return n?1-subTurDown(E.tok)/n:1}return 1}
function fxPdKill(E,m){if(!MUTE){fxSpark(m,'#ffe0b0',6);fxBoom(m,24,'#ffcf5a')}}
function tbRollTgt(T){return!!T&&((T.type==='station'&&T.rec)||(T.type==='outpost'&&T.o)||(T.role==='frigate'&&T.tok))}
function tbPdTick(){if(NET.cl||!W)return;for(const m of W.missiles.slice()){if(m.kind!=='torpedo'||m.tbR||m.harp||m.jt)continue;const T=m.tgt;if(!tbRollTgt(T)){continue}m.tbM=1;
  if(d3(m,T)>TB.rollR)continue;m.tbR=1;const p=Math.min(TB.cap,Math.max(0,pdPct(T)*pdWorkFrac(T)-TB.gPd*((m.tier||1)-1)));if(Math.random()<p){fxPdKill(T,m);TB.pdKill=1;try{killTorp(m,T.fac||T.side||(T.o&&T.o.owner))}finally{TB.pdKill=0}}}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{tbPdTick()}catch(x){frameErr('torpedo point defence',x)}return r},'922_torpbase');}
// AI guns on a torpedo under the roll: no effect (the roll is their point defence); a pilot's own guns still shoot it down
{const o=killTorp;killTorp=function(m,bySide){if(m&&m.tbM&&!TB.pdKill&&bySide!=='player'&&!(m.tgt&&m.tgt.type==='works')){m.hp=110;return}return o.apply(this,arguments)}}
// (Matt, 10 Dec 2026) grades: no extra damage; each grade above 1 flies a torpedo TB.gSpd faster and point defence misses it
// TB.gPd more often (the lock is already faster by grade: lockTime)
{const o=launchMissile;launchMissile=function(e,tgt,tier,kind){const n=W?W.missiles.length:0;const r=o.apply(this,arguments);try{if(W&&W.missiles.length>n){const m=W.missiles[W.missiles.length-1];m.tier=Math.max(1,tier||1);if(m.kind==='torpedo')m.spdK=1+TB.gSpd*(m.tier-1)}}catch(x){}return r}}
// payload (Matt, 10 Dec 2026: "Tune the payload count of bombers and other craft to meet their kill ratios"): 2 torpedoes for a
// bomber, a gunboat and a carrier's bombers. Live, 4 fighters + 4 bombers at 2 each: escort killed 45% (baseline 60), destroyer 40% (40)
TB.load=2;
{const o=loadout;loadout=function(role,t,cls){const r=o.apply(this,arguments);if(r&&r.torpedo&&(cls==='bomber'||cls==='gunboat'))r.torpedo=TB.load;return r}}
{const o=carKit;carKit=function(c){const r=o.apply(this,arguments);if(r&&r.torpedo)r.torpedo=TB.load;return r}}
// Bloom Nodes grow (Matt, 10 Dec 2026: "put bloom nodes on a timer, they start equivalent to a l1 depot and grow to equal a
// l3 depot"): a node is an L1 depot when it takes root, L2 after TB.grow/2 seconds and L3 after TB.grow. Its own node
// upgrades (defence and armour) still count, so a node is at whichever level is higher, never above L3. A node's age is
// stamped the first time the strategic tick sees it held by the Brood (a captured depot that turns Brood starts again);
// nodes already standing when a saved galaxy loads count as fully grown.
TB.grow=7200;
function tbNodeAge(R){return R&&R.tbBorn!=null?Math.max(0,S.T-R.tbBorn):0}
function tbNodeLvl(R){return 1+Math.min(2,Math.floor(tbNodeAge(R)/(TB.grow/2)))}
{const o=depotLevel;depotLevel=function(R){const l=o.apply(this,arguments);try{if(R&&R.kind==='depot'&&R.owner==='brood'&&!R.fwd)return Math.min(3,Math.max(l,tbNodeLvl(R)))}catch(e){}return l}}
function tbNodeStamp(){if(!S||!S.stations)return;const old=!TB.seen&&S.T>60;TB.seen=1;for(const R of Object.values(S.stations)){if(!R||R.kind!=='depot')continue;
    if(R.owner!=='brood'){if(R.tbBorn!=null)delete R.tbBorn;continue}if(R.tbBorn==null)R.tbBorn=old?S.T-TB.grow:S.T}}
TICK_H.on(null,o=>function(){try{if(!NET.cl)tbNodeStamp()}catch(e){}return o.apply(this,arguments)},'922_torpbase');
// Carrier cannon (Matt, 10 Dec 2026: "will call it carrier cannons 1/2 damage of a battery"): every carrier (the powers' and
// the Brood's) carries one main gun at half a main battery's damage (150 a hit, every 7 s, same range), so a carrier whose
// wing has left a destroyer badly hurt can finish it. The Unbound's Ravager keeps its three full batteries.
BATT.n.carrier=1;BATT.carK=.5;
{const o=battShot;battShot=function(e,from,T){const t=e&&e.tok,half=t&&t.cls==='carrier'&&!(BATT.side[sideNorm(e.side)]||{}).carrier;if(!half)return o.apply(this,arguments);const d0=BATT.dmg;BATT.dmg=d0*BATT.carK;try{return o.apply(this,arguments)}finally{BATT.dmg=d0}}}
