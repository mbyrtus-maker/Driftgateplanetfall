// ============================================================ STEP 5c: rival crews that take loot (7 Dec 2026)
// The coordinator's brief: "they race you to caches and empty them if they get there first. Loot stays real (moved, not created or
// destroyed), and you can get it back by beating them." Built on the rival crew of 16…i_wrecks.js:
//  - A rival crew is a real independent pilot's crew (S.ind: its captain, an independent in this system); what they take
//    goes into that pilot's hold (I.hold, counted by the ledger), so if they get away with it, it is theirs to sell like any of
//    their cargo. With no independent pilot in the system, the crew's take is kept in S.wkRiv (counted under Ruins) and stays in the site.
//  - They come in behind you and make for the nearest cache that still holds something and that no other rival has claimed; they
//    cut through a locked door in WKR.cutT seconds; at a cache they strip it in WKR.lootT seconds (everything in it), then make
//    for the next. Each rival carries what he took (f.carry).
//  - Put one down and he drops his pack where he falls: a cache of its own ("Rival's pack", F to search) holding what he carried,
//    moved back out of his captain's hold (S.wkDrops, counted under Ruins). What nobody picks up goes back into the site when the
//    walk ends. A rival still standing when the walk ends gets away: his take stays in his captain's hold.
// UNTUNED (WKR). Co-op guests don't see the dropped packs (their copy of the layout is the one they joined); the host can take them.
const WKR={lootT:5,cutT:6,reach:2.6,chase:25};
function wkRivHold(M){if(M.rivInd!=null){const I=((S.ind&&S.ind.list)||[]).find(x=>x.id===M.rivInd&&!x.dead);if(I)return I.hold=I.hold||{}}S.wkRiv=S.wkRiv||{};return S.wkRiv[wkTgtKey(M.tgt)]=S.wkRiv[wkTgtKey(M.tgt)]||{}}
function wkDropsOf(M){S.wkDrops=S.wkDrops||{};return S.wkDrops[wkTgtKey(M.tgt)]=S.wkDrops[wkTgtKey(M.tgt)]||[]}
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Ruins']||(r.L['Ruins']=rawZ());const v=rawZ();for(const k in S.wkRiv||{})invVec(S.wkRiv[k],v);for(const k in S.wkDrops||{})for(const d of S.wkDrops[k])invVec(d.inv,v);for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}catch(e){console.error(e)}return r},'727_breachart');}
// a dropped pack is a cache like any other
{const o=wkCacheInv;wkCacheInv=function(src){if(src&&src.drop!=null){const d=(((S.wkDrops||{})[src.key])||[]).find(x=>x.id===src.drop);return d?Object.keys(d.inv).sort().filter(k=>d.inv[k]>0).map(k=>[d.inv,k,d.inv[k]]):[]}return o.apply(this,arguments)}}
// the crew's captain: an independent pilot of this galaxy
{const o=wkWreckTick;wkWreckTick=function(H,dt){const M=H.mis;if(M&&M.rival&&!H.wkRiv&&M.rivInd==null){const L=((S.ind&&S.ind.list)||[]).filter(I=>I&&!I.dead&&I.sector===W.sid).sort((a,b)=>a.id-b.id);M.rivInd=L.length?L[Math.floor(wkRng('riv'+wkTgtKey(M.tgt))()*L.length)].id:-1}
  const r=o.apply(this,arguments);try{wkRivTick(H,dt)}catch(e){lrErr(e)}return r}}
function wkRivName(M){const I=((S.ind&&S.ind.list)||[]).find(x=>x.id===M.rivInd);return I?`${I.name}'s crew`:'the rival crew'}
function wkRivTick(H,dt){const B=H.bd,M=H.mis;if(!B||!M||!H.wkRiv)return;const C=M.lay.caches;
  for(const f of B.foes){if(!f.rival)continue;f.carry=f.carry||{};
    // put down: his pack falls where he lies
    if(f.dead){if(!f.dropped){f.dropped=1;if(Object.keys(f.carry).length)wkRivDrop(H,f)}continue}if(f.off)continue;
    // a locked door in his way: cut through it
    for(const D of H.Pl.doors){const g=D.gate&&H.gates[D.gate];if(!g||g.open)continue;if(Math.hypot(D.x-f.x,D.z-f.z)<3){f.cutT=(f.cutT||0)+dt;if(f.cutT>=WKR.cutT){f.cutT=0;bdGateOpen(H,D.gate,`${wkRivName(M)} cut through a door`)}}}
    // (9 Dec 2026) in a fight, or going after you: no looting until it is over
    if(wkRivBusy(H,f))continue;
    // the next cache: the nearest that still holds something and no other rival has claimed
    let c=f.wkTgt!=null?C[f.wkTgt]:null;if(!c||!wkCacheInv(M.src[c.i]).length){f.wkTgt=null;let best=null,bd=1e9;for(const q of C){if(q.drop!=null||!wkCacheInv(M.src[q.i]).length)continue;if(B.foes.some(o=>o!==f&&o.rival&&!o.dead&&o.wkTgt===q.i))continue;const d=Math.hypot(q.x-f.x,q.z-f.z);if(d<bd){bd=d;best=q}}
      if(best){f.wkTgt=best.i;f.lootT=0;f.fall={room:best.room,x:best.x,z:best.z,loot:1};f.fell=true;f.path=null}c=best}
    if(!c)continue;if(Math.hypot(c.x-f.x,c.z-f.z)>WKR.reach){if(!f.fall)f.fall={room:c.room,x:c.x,z:c.z,loot:1};continue}
    f.lootT=(f.lootT||0)+dt;if(f.lootT<WKR.lootT)continue;f.lootT=0;
    // he strips it: everything in it, out of the site into his captain's hold
    const hold=wkRivHold(M);let n=0;for(const[o2,k,q]of wkCacheInv(M.src[c.i])){const got=inv.take(o2,k,q);inv.add(hold,k,got);inv.add(f.carry,k,got);n+=got}
    if(n){bdSay(B,`${wkRivName(M)} stripped the ${c.last?'last chamber':'cache in the '+((H.Pl.names[c.room]||'').toLowerCase())}`);bdSnd('doorNo',bdVol(c.x,c.z))}f.wkTgt=null}}
function wkRivDrop(H,f){const M=H.mis,hold=wkRivHold(M),d={id:S.nextId++,inv:{}};for(const k in f.carry){const got=inv.take(hold,k,f.carry[k]);inv.add(d.inv,k,got)}f.carry={};if(!Object.keys(d.inv).length)return;wkDropsOf(M).push(d);
  const i=M.lay.caches.length,x=f.x,z=f.z,room=bdRoomAt(H,x,z)||f.room;M.lay.caches.push({i,room,x,z,drop:d.id});M.src.push({drop:d.id,key:wkTgtKey(M.tgt)});
  const fx=[[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]].map(([a,b])=>[x+a,z+b]).find(([a,b])=>lrFloorAt(H.Pl,a,b,0))||[x,z];H.Pl.stn('wkc'+i,fx[0],fx[1],0,x,z,'Rival\'s pack','what he took: F to search',{wkCache:i,ly:1.6});
  bdSay(H.bd,'He dropped his pack: what he took is in it')}
// the walk ends: packs nobody picked up go back into the site; a rival still standing got away with his take
{const o=bdEnd;bdEnd=function(H,res,keep){const M=H&&H.mis&&H.mis.wreck&&!H.mirror?H.mis:null;const r=o.apply(this,arguments);if(M)try{wkRivSettle(M,H)}catch(e){lrErr(e)}return r}}
function wkRivSettle(M,H){const k=wkTgtKey(M.tgt),D=(S.wkDrops||{})[k];if(D){for(const d of D)if(Object.keys(d.inv).length)wkReturn(M,d.inv);delete S.wkDrops[k]}
  const R=(S.wkRiv||{})[k];if(R){if(Object.keys(R).length)wkReturn(M,R);delete S.wkRiv[k]}
  const away=H&&H.bd?H.bd.foes.filter(f=>f.rival&&!f.dead&&f.carry&&Object.keys(f.carry).length):[];if(away.length&&M.rivInd!=null&&M.rivInd>=0)try{feed(`${wkRivName(M)} got away with what they took from ${M.name}.`,'warn')}catch(e){}}
// ============================================================ Rival crews fight (the user, 9 Dec 2026: "Unless the other Vault
// hunters are going to engage in a firefight there's not much point in having them in the race")
// Before this a rival on his way to a cache walked past you without firing (the drill's "on the move" step comes before its fight),
// and he and the ship's robots ignored each other. Now:
//  - A rival with someone in sight stops on his way and fights (the guards' cover drill, aim and bursts); he strips no cache while
//    he fights. He spots you by the guards' own sight (BRD.g: his facing, by ear close in, all round once the alarm sounds); he
//    no longer knows where you are the moment he comes aboard.
//  - A moment out of sight of whoever he fights (WKR.hold s) he holds his ground in the drill before walking on.
//  - Lose him and he comes after you: after WKR.hold s out of sight he goes to where he last saw you (up to WKR.chase s since),
//    then back to the caches.
//  - The vault opens (fragments or torch): every rival standing hears it and makes for it (829_hunt.js calls wkRivHear).
//  - The ship's robots are no friends of theirs: a robot fights a rival it notices, by the sight it uses on you; a rival fires on
//    a robot that is awake (or one you have turned) and slips past dormant ones. One put down by the other is no kill of yours.
//    Rivals are always thought for (never parked by bdWake), and so is an awake robot in a rival's compartment, so their fight
//    goes on wherever they are.
// UNTUNED (WKR.chase, WKR.hold).
WKR.hold=3;
let WKR_CUR=null;
function wkRivSees(H,f,o){const G0=f.k==='robot'?BRD.r:BRD.g,d=Math.hypot(o.x-f.x,o.z-f.z);if(d>=G0.see)return false;if(f.seen||H.bd.alarm||f.rvE===o||d<G0.hear)return true;let dy=Math.atan2(o.x-f.x,o.z-f.z)-f.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;return Math.cos(dy)>G0.fov}
// who else aboard this one fights: for a rival, the robots awake; for a robot, the rivals
function wkRivEnemies(H,f){const B=H.bd,t=W.t,E=[];
  if(f.rival){for(const o of B.foes)if(o.k==='robot'&&!o.dead&&!o.off&&(o.seen&&!o.zz||o.turned>t)&&wkRivSees(H,f,o))E.push(o)}
  else if(f.k==='robot'&&!f.emp&&!(f.turned>t)){for(const o of B.foes)if(o.rival&&!o.dead&&!o.off&&wkRivSees(H,f,o))E.push(o)}
  return E}
function wkRivTgtOk(H,f){const g=f.tg;if(!g)return false;if(g.me)return!H.bd.down;return!!(g.a&&!g.a.dead&&!g.a.off)}
{const o=bdFoeTick;bdFoeTick=function(H,f,dt){const B=H&&H.bd;if(!B||!H.wkRiv||H.mirror||!f||f.dead||f.off||!(f.rival||f.k==='robot'))return o.apply(this,arguments);
  let E=[];try{E=wkRivEnemies(H,f)}catch(e){lrErr(e)}
  // a rival with someone in sight fights instead of walking on (the walk comes back when nobody is in sight)
  let st=null;if(f.rival&&f.fall&&(f.fall.loot||f.fall.chase)&&(wkRivTgtOk(H,f)||W.t-(f.rvFightT||-1e9)<WKR.hold)){st=f.fall;f.fall=null}
  const A0=B.allies;if(E.length)B.allies=(A0||[]).concat(E);const c0=WKR_CUR;WKR_CUR=f;
  try{return o.apply(this,arguments)}finally{WKR_CUR=c0;if(E.length)B.allies=A0;if(st&&!f.fall)f.fall=st;const g=f.tg;f.rvE=g&&g.a&&E.includes(g.a)?g.a:null}}}
// a shot from one of them at the other: hurt it as a foe, not as one of your soldiers, and it is not your kill
{const o=bdHurtAlly;bdHurtAlly=function(H,a,dmg){const B=H&&H.bd;if(B&&a&&B.foes.includes(a)){if(a.dead)return;const k=B.kills,h0=BD_HIT,s=WKR_CUR;BD_HIT=s?{cause:'shot',x:s.x,z:s.z}:h0;
    try{bdHurtFoe(H,a,dmg)}finally{B.kills=k;BD_HIT=h0}if(a.dead){a.rvBy=s?(s.rival?'rival':'robot'):'';if(a.rival)bdSay(B,`One of ${wkRivName(H.mis)} went down to the ship's robots`)}return}return o.apply(this,arguments)}}
// rivals are always thought for, and an awake robot in a compartment with one
{const o=bdWake;bdWake=function(H){const r=o.apply(this,arguments);try{if(H&&H.wkRiv&&H.bd){const rm=new Set();for(const f of H.bd.foes)if(f.rival&&!f.dead&&!f.off){f.zz=false;rm.add(bdRoomAt(H,f.x,f.z)||f.room)}
  for(const f of H.bd.foes)if(f.k==='robot'&&f.seen&&!f.dead&&!f.off&&rm.has(f.room))f.zz=false}}catch(e){lrErr(e)}return r}}
// in a fight, or going after you (true: no looting this tick)
function wkRivBusy(H,f){const B=H.bd,t=W.t,g=f.tg;
  if(wkRivTgtOk(H,f)){f.rvFightT=t;if(!(g.a&&B.foes.includes(g.a))&&f.thr){f.rvSeenT=t;f.rvThr=f.thr.slice()}return true}
  // a moment out of sight (into cover, a robot behind a crate): he holds his ground in the drill a while
  if(t-(f.rvFightT||-1e9)<WKR.hold)return true;
  if(f.fall&&f.fall.chase)return true;
  if(f.rvThr&&t-(f.rvSeenT||-1e9)<WKR.chase&&f.rvGo!==f.rvSeenT){if(t-f.rvSeenT<WKR.hold)return true;f.rvGo=f.rvSeenT;const x=f.rvThr[0],z=f.rvThr[2];
    if(bdPath(H,f.x,f.z,x,z)){f.fall={room:bdRoomAt(H,x,z)||f.room,x,z,chase:1};f.fell=true;f.path=null;f.wkTgt=null;f.lootT=0;return true}}
  return false}
// something loud at the vault: every rival standing makes for it
function wkRivHear(H,what){const B=H&&H.bd,M=H&&H.mis;if(!B||!M||!H.wkRiv)return;const C=M.lay.caches.find(c=>c.last);if(!C)return;let n=0;
  for(const f of B.foes){if(!f.rival||f.dead||f.off)continue;f.rvSeenT=W.t-WKR.hold;f.rvThr=[C.x,0,C.z];f.rvGo=null;n++}if(n)bdSay(B,`${wkRivName(M)} heard ${what} open: they are coming for it`)}
