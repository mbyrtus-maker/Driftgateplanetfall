// Unknown signals stay inside the space edge (Matt, 12 Dec 2026: "I scanned an anomaly (it still pushed me away, it loaded as
// derelict cargo and a hulk) but I could not close with either, it kept shoving me back"). anomPos put a signal 700 to 1,800 m
// beyond the system's outermost gate, and in every quiet system the gates stand 4,500 to 4,700 m out, so most signals (and the
// cache or hulk they open into, at the same spot) lay past the space edge (3,300 x SPACE = 5,940 m), where physics() pulls every
// ship back toward the centre at 400 m/s². A signal now spawns between its old inner bound and 500 m inside the edge, and the
// host moves any signal, derelict cache or anomaly hulk already lying beyond that line (saved galaxies) in along its bearing.
// Only positions change, so the ledger is untouched. Persistent test copy only.
const ANOM_EDGE=3300*SPACE-500;
anomPos=function(sid){const gs=GATES[sid],gr=Math.max(1500*SPACE,...gs.map(g=>hyp(g.x,g.y,g.z))),hi=ANOM_EDGE,lo=Math.min(gr+700,hi-400);
  for(let k=0;k<40;k++){const p=randPos(lo,hi);if(gs.some(g=>d3(g,p)<1200))continue;if(S.stations[sid]&&d3(S.stations[sid],p)<1500)continue;return p}return randPos(900*SPACE,2200*SPACE)};
// how far to move a point (and what hangs off it, out to pad metres) so it sits inside the line; null when it already does
function anomIn(p,pad){const r=hyp(p.x,p.y,p.z),lim=ANOM_EDGE-(pad||0);if(r<=lim||!r)return null;const k=lim/r-1;return{x:Math.round(p.x*k),y:Math.round(p.y*k),z:Math.round(p.z*k)}}
function anomEdgeFix(){if(NET.cl||!S||!S.sectors)return 0;let n=0;const mv=(o,d)=>{o.x+=d.x;o.y+=d.y;o.z+=d.z};
  for(const sid in S.anoms||{})for(const A of S.anoms[sid]||[]){const d=anomIn(A,0);if(d){mv(A,d);n++}}
  for(const sid in S.sectors){const s=S.sectors[sid];
    for(const c of s.crates||[])if(c.derelict){const d=anomIn(c,0);if(d){mv(c,d);n++}}
    for(const w of s.wrecks||[])if(w.pts&&w.pts.some(p=>p.wpt)){const d=anomIn(w,(w.R||0)*1.2);if(d){mv(w,d);for(const p of w.pts)mv(p,d);n++}}}
  return n}
{const o=anomTick;anomTick=function(){const r=o.apply(this,arguments);try{anomEdgeFix()}catch(e){}return r}}
