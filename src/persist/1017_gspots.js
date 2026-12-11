//@src persist/1017_gspots.js
// ==== Visiting pilots never stand inside anyone (Matt, 11 Dec 2026; the persistent test copy only)
// Matt's screenshot: in a Station's tavern a helmeted pilot in a grey suit stood right inside a bare-headed drinker, who looked
// sunk to the shoulders (he was sitting at his table). The pilot was another player, drawn at one of the tavern's fixed guest
// spots (P.gspots, 685_depotroom.js: four spots at set coordinates); the tables and their drinkers grow with the Station's level
// and Life support, so at a full Station two of the spots fell on seated drinkers (0.49 m and 0.79 m away). Colonies' cantinas
// have the same fixed spots.
//  - After a walk's plan is built (stations and colonies), each guest spot is checked: on the floor of its own room, at least
//    GSP.npc m from anyone standing or sitting there, GSP.prop m from a table, bench or sofa (where people sit) and GSP.thing
//    from any other fitted prop, clear of solids by GSP.sol, GSP.st from a station's use spot, GSP.door from a door and
//    GSP.mate from the other guest spots. A spot that passes stays where it is.
//  - One that fails moves to the nearest free place in the same room: rings of GSP.ring m round it, GSP.steps points a ring.
//    Nothing free nearby: the spot is dropped (a visitor beyond the free spots is not drawn, as already when there are more
//    visitors than spots).
const GSP={npc:1.1,prop:1.7,thing:1,sol:.45,st:.9,door:1.6,mate:1,ring:[.7,1.4,2.1,2.8,3.5,4.2,5],steps:12,seat:['table','longtable','bench','sofa','booth','bmtable']};
function gspFree(P,x,z,y,room,taken){const f=lrFloorAt(P,x,z,y);if(!f||f.room!==room||Math.abs(f.y-y)>.3)return false;
  for(const n of P.npc||[]){if(n.path)continue;if(Math.abs((n.y||0)-y)<1.2&&Math.hypot(n.x-x,n.z-z)<GSP.npc)return false}
  for(const p of P.props||[]){if(IW_FLAT[p.k]||Math.abs((p.y||0)-y)>1.5)continue;const d=Math.hypot(p.x-x,p.z-z),lim=GSP.seat.includes(p.k)?(p.k==='longtable'?((p.a&&p.a.len)||5)/2+1:GSP.prop):GSP.thing;if(d<lim)return false}
  for(const q of P.sol||[]){if(Math.abs((q[4]||0)-y)<1.5&&Math.abs(q[0]-x)<q[2]+GSP.sol&&Math.abs(q[1]-z)<q[3]+GSP.sol)return false}
  for(const s of P.st||[])if(Math.abs((s.y||0)-y)<1.5&&Math.hypot(s.x-x,s.z-z)<GSP.st)return false;
  for(const d of P.doors||[])if(Math.hypot(d.x-x,d.z-z)<GSP.door)return false;
  for(const t of taken)if(Math.hypot(t[0]-x,t[1]-z)<GSP.mate)return false;
  return true}
function gspFix(P){if(!P||!Array.isArray(P.gspots)||!P.gspots.length)return P;const out=[];
  for(const g of P.gspots){const f=lrFloorAt(P,g[0],g[1],g[2]||0);if(!f){continue}const y=f.y,room=f.room;
    if(gspFree(P,g[0],g[1],y,room,out)){out.push(g);continue}
    let hit=null;for(const r of GSP.ring){for(let k=0;k<GSP.steps&&!hit;k++){const a=(k+.5*(GSP.ring.indexOf(r)%2))/GSP.steps*Math.PI*2,x=g[0]+Math.cos(a)*r,z=g[1]+Math.sin(a)*r;if(gspFree(P,x,z,y,room,out))hit=[x,z]}if(hit)break}
    if(hit)out.push(g.length>2?[hit[0],hit[1]].concat(g.slice(2)):hit)}
  P.gspots=out;return P}
{const o=DR_SITE.def.plan;DR_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{gspFix(P)}catch(e){lrErr(e)}return P}}
{const o=CW_SITE.def.plan;CW_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{gspFix(P)}catch(e){lrErr(e)}return P}}
