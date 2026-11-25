//@src 16zzzzw_ringclear.js
// ============================================================ keep the planetary gate clear (user, 25 Nov 2026)
// "At 'The Shoal' several asteroids spawned in or around the planetary gate. Need to spawn away from the gate." and "Also
// move the depots and stations further away from the planetary gates". No rock stands within RC.sph of a planet's ring or in
// its approach lane (RC.cor wide, RC.lane long, toward the system's heart), and no Depot or Station is built within RC.st of
// it. Fields made before this (every galaxy's belts were laid out without the ring) are moved once, when you enter the
// system: a belt too close swings round the system at the same distance, its rocks with it; a stray rock is placed again;
// a depot too close moves to a fresh site. Nothing is made or lost: rocks keep their ore.
const RC={sph:1800,cor:750,lane:3600,st:3000};
function rcRing(sid){if(typeof PLANETS==='undefined'||!PLANETS[sid])return null;const g=pfGeo(sid);return g&&g.ring?g:null}
function rcBad(sid,p,pad){const g=rcRing(sid);if(!g)return false;pad=pad||0;const dx=p.x-g.ring.x,dy=p.y-g.ring.y,dz=p.z-g.ring.z,d=hyp(dx,dy,dz);if(d<RC.sph+pad)return true;
  const al=dx*g.n.x+dy*g.n.y+dz*g.n.z;if(al<0&&al>-RC.lane){const perp=Math.sqrt(Math.max(0,d*d-al*al));if(perp<RC.cor+pad)return true}return false}
function rcSid(s){if(s&&s.id&&S.sectors[s.id]===s)return s.id;for(const k in S.sectors)if(S.sectors[k]===s)return k;return null}
{const o=newAstPos;newAstPos=function(s){let p=o.apply(this,arguments);try{const sid=rcSid(s);if(sid&&rcRing(sid))for(let k=0;k<24&&rcBad(sid,p);k++)p=o.apply(this,arguments)}catch(e){}return p}}
{const o=stationSite;stationSite=function(sid){let p=o.apply(this,arguments);try{if(rcRing(sid)){const g=rcRing(sid);for(let k=0;k<30&&d3(p,g.ring)<RC.st;k++)p=o.apply(this,arguments)}}catch(e){}return p}}
// once per system: move what stands in the way
function rcFix(sid){const s=S.sectors[sid],g=rcRing(sid);if(!s||!g)return;S.rcDone=S.rcDone||{};if(S.rcDone[sid])return;S.rcDone[sid]=1;const gates=GATES[sid]||[];
  for(const b of s.belts||[]){if(!rcBad(sid,b,b.r||440))continue;const r0=hyp(b.x,b.z),y0=b.y;let best=null;
    for(let k=0;k<48;k++){const a=k/48*TAU,q={x:Math.round(Math.cos(a)*r0),y:y0,z:Math.round(Math.sin(a)*r0)};if(rcBad(sid,q,b.r||440))continue;if(gates.some(G=>d3(G,q)<800*SPREAD))continue;if((s.belts||[]).some(c=>c!==b&&d3(c,q)<1400*SPREAD))continue;
      const sc=d3(q,g.ring);if(!best||sc>best.sc)best={q,sc}}
    if(!best)continue;const dx=best.q.x-b.x,dy=best.q.y-b.y,dz=best.q.z-b.z,R=(b.r||440)*1.5;
    for(const a of s.ast)if(d3(a,b)<R){a.x+=dx;a.y+=dy;a.z+=dz}for(const L of S.lairs||[])if(L.sid===sid&&d3(L,b)<R){L.x+=dx;L.y+=dy;L.z+=dz}b.x=best.q.x;b.y=best.q.y;b.z=best.q.z}
  for(const a of s.ast){if(!rcBad(sid,a,(typeof astR==='function'?astR(a):60)))continue;for(let k=0;k<40;k++){const p=newAstPos(s);if(!rcBad(sid,p,120)){a.x=p.x;a.y=p.y;a.z=p.z;break}}}
  const R=S.stations[sid];if(R&&(R.x||R.y||R.z)&&d3(R,g.ring)<RC.st&&R.kind!=='core'&&R.kind!=='hive'){const p=stationSite(sid);if(d3(p,g.ring)>=RC.st){R.x=p.x;R.y=p.y;R.z=p.z}}}
{const o=enterSector;enterSector=function(sid){try{rcFix(sid)}catch(e){console.error(e)}return o.apply(this,arguments)}}
