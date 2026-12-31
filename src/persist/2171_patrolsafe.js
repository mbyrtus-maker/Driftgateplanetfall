//@src persist/2171_patrolsafe.js
// ==== Your capital ships don't patrol into enemy guns (Matt, 31 Dec 2026: "I dont' see any capital ships for my side yet, each
// station says I'm building beyond the limit"; persistent test copy only)
// In his save the Escorts were built, one after another, and each was lost within minutes of its launch. The stand-in (rgStrike)
// and the overseer (ovDefend) give every capital a patrol of a base "and its neighbours", and zmRoute (196_zoom.js) lists every
// neighbour but home and freeport systems: from Umbral Deep the next stop was The Bloom, the Brood's hive, where they died at once.
// frigHop also took any shortest way, through a hostile system as readily as round it.
// Now, for any pilot's capital:
//  - a patrol skips a neighbour with a hostile station, a hostile capital or the Brood Queen in it, for as long as it is there.
//    The system the patrol is of is always kept: that is where it was sent (a strike's target, a base under attack).
//  - on its way anywhere it goes round such systems when there is a way round; where it was sent is never changed.
function psvBad(sid,t){const R=S.stations[sid];if(R&&R.hull>0&&hostileStationAt(sid,t.side))return true;if(S.dev&&S.dev.sid===sid&&(S.dev.st==='queen'||S.dev.st==='chrysalis'))return true;
  return(S.frigates||[]).some(o=>o!==t&&o.hull>0&&o.sector===sid&&hostE(t.side,o))}
// the next system on the shortest way that keeps out of dangerous ones, or null when there is none
function psvHop(t){const to=t.dest,seen={[t.sector]:1};let Q=[];for(const n of NEIGH[t.sector])if(n===to)return n;else if(!psvBad(n,t)){seen[n]=1;Q.push([n,n])}
  while(Q.length){const N=[];for(const[at,first]of Q)for(const n of NEIGH[at]){if(n===to)return first;if(seen[n])continue;seen[n]=1;if(!psvBad(n,t))N.push([n,first])}Q=N}return null}
{const o=frigHop;frigHop=function(t){const n=o.apply(this,arguments);try{if(n&&n!==t.dest&&!t.jumpTo&&S.glen==='persist'&&fOwn(t))return psvHop(t)||n}catch(e){console.error(e)}return n}}
{const o=zmTick;zmTick=function(){const r=o.apply(this,arguments);if(NET.cl||!S||S.unb||S.glen!=='persist')return r;
  try{for(const t of S.frigates||[]){const p=t.patrol;if(!p||!fOwn(t)||ccrsMine(t))continue;const N=p.route.length;let k=0;
    while(k<N&&p.route[p.i%N]!==p.base&&psvBad(p.route[p.i%N],t)){p.i=(p.i+1)%N;k++}if(!k)continue;
    p.next=0;const to=p.route[p.i%N];if(t.dest!==to){t.dest=to;t.jumpTo=null}}}catch(e){console.error(e)}return r}}
