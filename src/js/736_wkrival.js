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
const WKR={lootT:5,cutT:6,reach:2.6};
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
    // the next cache: the nearest that still holds something and no other rival has claimed
    let c=f.wkTgt!=null?C[f.wkTgt]:null;if(!c||!wkCacheInv(M.src[c.i]).length){f.wkTgt=null;let best=null,bd=1e9;for(const q of C){if(q.drop!=null||!wkCacheInv(M.src[q.i]).length)continue;if(B.foes.some(o=>o!==f&&o.rival&&!o.dead&&o.wkTgt===q.i))continue;const d=Math.hypot(q.x-f.x,q.z-f.z);if(d<bd){bd=d;best=q}}
      if(best){f.wkTgt=best.i;f.lootT=0;f.fall={room:best.room,x:best.x,z:best.z};f.fell=true;f.path=null}c=best}
    if(!c)continue;if(Math.hypot(c.x-f.x,c.z-f.z)>WKR.reach){if(!f.fall)f.fall={room:c.room,x:c.x,z:c.z};continue}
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
