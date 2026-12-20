//@src persist/1817_pilotsmooth.js
// ==== Other pilots' ships move smoothly on the galaxy server (Matt, 20 Dec 2026; the persistent test copy only)
// Matt: "There's a little lag on the other pilots on the server. Can we reduce that to be smoother?" Another pilot's ship reached
// your screen through the server's snapshots (15_multiplayer_dev.js netTick): every 1/15 s on paper, but the server steps the
// galaxy on a 33 ms background timer, so the countdown left a sliver after two steps and most snapshots went out every third step
// (10 a second, unevenly). Each one showed where the other pilot was when the server last heard from them, with nothing allowed
// for the time their update took to reach the server and the snapshot took to reach you, so their ship trailed behind where they
// really were and caught up in small jumps.
//  - The server sends the pilots' own ships on their own, every step (about 30 a second), on the fast channel: each pilot's
//    latest update, moved on along its velocity to the moment it is sent (as the snapshot rows are).
//  - Snapshots go out every second step (15 a second, evenly) as meant.
//  - The guest glides each ship between updates as before (clientWorld); a pilot's ship is no longer pulled back by an older
//    snapshot row. (Carrying ships on by a measured round trip was tried: it overshot, the drawn ship running ahead of the real
//    one by 0.15 to 0.4 s, so it was left out.)
const PSM={fresh:.25};
// ---- the guest: the pilots' rows (moved on along their velocity from when they arrive, as snapshot rows are)
function psmSet(w,e,r,at){e.tx=r[1];e.ty=r[2];e.tz=r[3];e.tq=e.tq||q0();e.tq.x=r[4]/1000;e.tq.y=r[5]/1000;e.tq.z=r[6]/1000;e.tq.w=r[7]/1000;e.vx=r[8];e.vy=r[9];e.vz=r[10];e.snapAt=at}
function psmApply(m){const w=LW;if(!w||m.sid!==w.sid||!running||!w.pup)return;if(typeof m.n==='number'){if(m.n<=(MP.ppN||0))return;MP.ppN=m.n}
  for(const r of m.p||[]){const e=w.pup[r[0]];if(!e||e.fresh===undefined)continue;e.pp=r;e.ppAt=w.t;psmSet(w,e,r,w.t)}}
// a snapshot row (sent less often, built at the same moment or earlier) no longer pulls a pilot's ship back
{const o=applySnap;applySnap=function(m){const r=o.apply(this,arguments);try{const w=LW;if(w&&w.pup&&m&&m.sid===w.sid)for(const id in w.pup){const e=w.pup[id];if(e.pp&&w.t-e.ppAt<PSM.fresh)psmSet(w,e,e.pp,e.ppAt)}}catch(e){}return r}}
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='pp'){try{psmApply(m)}catch(e){}return}return o.apply(this,arguments)}}
// ---- the server: the pilots' ships every step, snapshots on an even beat
function psmRows(w,now){const out=[];inW(w,()=>{for(const e of W.ents){if(!e.rp||!e.alive||e.type!=='ship')continue;
    const u=MP.inp&&MP.inp[e.rp];if(!u)continue;const lead=Math.min(.25,Math.max(0,(now-u.at)/1000));
    out.push([e.id,r1(u.x+u.vx*lead),r1(u.y+u.vy*lead),r1(u.z+u.vz*lead),qi(e.q.x),qi(e.q.y),qi(e.q.z),qi(e.q.w),Math.round(e.vx),Math.round(e.vy),Math.round(e.vz)])}});return out}
{const o=netTick;netTick=function(dt){
  // snapshots every second step of the server's 33 ms timer (the countdown no longer leaves a sliver for a third step)
  if(NET.host&&MP.server&&MP.snT>0&&MP.snT<dt*.6)MP.snT=0;
  const r=o.apply(this,arguments);
  try{if(NET.host&&MP.server&&running&&S&&S.player){const now=performance.now(),by={};for(const c of readyCl()){const P=S.pilots[c.pid];if(P&&!P.docked)(by[P.sector]=by[P.sector]||[]).push(c)}
      for(const sid in by){const w=WORLDS[sid];if(!w)continue;const rows=psmRows(w,now);if(!rows.length)continue;MP.ppq=(MP.ppq||0)+1;
        for(const c of by[sid]){const me='p_'+c.pid,p=rows.filter(x=>x[0]!==me);if(p.length)send(c.L,{t:'pp',n:MP.ppq,sid,p},true)}}}}catch(e){}
  return r}}
