// ============================================================ a station stands clear of its system's outpost (Matt, 15 Dec 2026)
// "There also appears to be a shielded object inside a shield": in The Wrack the Wrack Salvage Yard (an outpost, always at the
// system's centre, 08_world.js openWorld) sat inside Scrapheart Haven's shield. stationSite (02_state.js) puts a station 800 to
// 1,400 m from the centre and keeps it off gates and rocks, but never looked at the outpost; the Haven's bubble (ST_SCALE 2) has
// radii up to about 660 m and the outpost's 134 m, so below about 850 m the two shields overlap (his galaxy: 818 m).
// Now a station in a system with an outpost is sited at least HVC.min from the centre, and a saved one closer than that is moved
// out along its own bearing (or the nearest clear bearing), with its live entity and works, once per galaxy.
const HVC={min:1250,max:1600};
function hvcOk(sid,p){const gs=GATES[sid]||[];if(gs.some(g=>d3(g,p)<900))return false;const s=S.sectors[sid];if(s&&(s.ast||[]).some(a=>d3(a,p)<astR(a)+200))return false;return true}
function hvcSite(sid,p){const r0=Math.hypot(p.x,p.y,p.z)||1,d={x:p.x/r0,y:p.y/r0,z:p.z/r0};
  for(let r=HVC.min;r<=HVC.max;r+=50){const q={x:Math.round(d.x*r),y:Math.round(d.y*r),z:Math.round(d.z*r)};if(hvcOk(sid,q))return q}
  for(let k=0;k<60;k++){const e=rdir(.5),r=rnd(HVC.min,HVC.max),q={x:Math.round(e.x*r),y:Math.round(e.y*r),z:Math.round(e.z*r)};if(hvcOk(sid,q))return q}
  return{x:Math.round(d.x*HVC.min),y:Math.round(d.y*HVC.min),z:Math.round(d.z*HVC.min)}}
{const o=stationSite;stationSite=function(sid){const p=o.apply(this,arguments);try{if(OUT_BY_SECTOR[sid]&&Math.hypot(p.x,p.y,p.z)<HVC.min)return hvcSite(sid,p)}catch(e){console.error(e)}return p}}
function hvcFix(){if(!S||NET.cl||S.hvcV)return;S.hvcV=1;
  for(const sid in OUT_BY_SECTOR){const R=S.stations[sid];if(!R||Math.hypot(R.x,R.y,R.z)>=HVC.min)continue;const q=hvcSite(sid,R);
    R.x=q.x;R.y=q.y;R.z=q.z;const w=WORLDS[sid],SE=w&&w.stationEnt;
    if(SE&&SE.rec===R)hvcEnt(SE)}}
// the live station follows its record (the server at the move; a guest when the moved record reaches it)
function hvcEnt(SE){const R=SE.rec;if(!R||(SE.x===R.x&&SE.y===R.y&&SE.z===R.z))return;SE.x=R.x;SE.y=R.y;SE.z=R.z;SE._bubW=null}
{WORLD_H.on(null,o=>function(){try{if(W&&W.stationEnt&&OUT_BY_SECTOR[W.sid])hvcEnt(W.stationEnt)}catch(e){}return o.apply(this,arguments)},'1742_havenclear')}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{hvcFix()}catch(e){console.error(e)}return r},'1742_havenclear')}
