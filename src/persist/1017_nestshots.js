//@src persist/1017_nestshots.js
// A guest's shots burn Brood nests (Matt, 11 Dec 2026: "Yes fix the shots"). Persistent galaxy copy only.
// 466_creep.js counts a hit on a nest only from the host's own ship (b.src.isPlayer), and only while the host's own ship is low
// over that planet (pfIn(W.player)). On the galaxy server every pilot is a guest, so nobody's shots hurt nests. Here, on the host,
// a shot from a guest's ship (b.src.rp, the pilot's id) that crosses a nest in any open planet world hits it, with the same damage,
// burn-back, regrowth and standing as the host's own shots; the burn is reported to that pilot. The host's own shots are left to
// 466_creep.js, so nothing is counted twice. Nothing is made or moved: the ledger is untouched.
function nsGuestHit(w,sid,L,b,dt){for(const n of L){const g=pfGas(sid)?coDeck(sid,n.x,n.z):coGround(sid,n.x,n.z);if(!pwSeg(b,dt,n.x,PF.Y+g+18,n.z,40))continue;
    w.nh[n.i]=(w.nh[n.i]||CRP.nestHp)-(b.dmg||0);try{fxSpark&&fxSpark({x:n.x,y:PF.Y+g+20,z:n.z},'#d08cff',8)}catch(e){}
    if(w.nh[n.i]<=0){w.nh[n.i]=CRP.nestHp;w.nk[n.i]=S.T+1800;w.creep=Math.max(0,w.creep-CRP.nestK);try{fxBoom&&fxBoom({x:n.x,y:PF.Y+g+20,z:n.z},50,'#c070ff')}catch(e){}
      const pid=b.src.rp,msg=`Brood nest burned on ${PLANETS[sid].name}: the creep falls back.`;
      try{keyFeed(pid,msg,'good')}catch(e){}
      try{const P=(S.pilots||{})[pid];if(P)runAs(pid,()=>standWork(S.player,'neutral',3,'burning Brood nests'))}catch(e){console.error(e)}}
    return true}
  return false}
{const o=shotsUpdate;shotsUpdate=function(dt){try{if(S&&S.glen==='persist'&&!NET.cl&&W&&W.shots&&W.shots.length&&PLANETS[W.sid]){const sid=W.sid,w=S.pw&&S.pw[sid];
      if(w&&w.creep>0){const L=crpNests(sid,w);if(L.length){w.nh=w.nh||{};w.nk=w.nk||{};
        for(let i=W.shots.length-1;i>=0;i--){const b=W.shots[i];if(!(b&&b.src&&b.src.rp&&!b.src.isPlayer))continue;if(!(b.y<PF.Y/2))continue;
          if(nsGuestHit(w,sid,L,b,dt))W.shots.splice(i,1)}}}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
