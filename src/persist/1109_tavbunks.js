// ==== No bunks in the tavern (Matt, 12 Dec 2026; the persistent test copy only)
// Matt: "There's beds in the tavern?" A Depot's or Station's Life support put a bunk and a locker per level (up to two) at the
// back of the tavern, by the bar (685_depotroom.js). Crews sleep in crew quarters: a Depot's bunks and their lockers now stand in
// its Quarters upstairs, along the north wall beside your bed (the lockers by the west wall). A Station already has crew
// quarters in its Hangar wing (two bunks and lockers), so there the tavern's are left out. Nothing else in the tavern moves.
// IW_TBNK.off=1 leaves them in the tavern (for a before-and-after).
const IW_TBNK={off:0};
function drTavBunks(H,P){if(IW_TBNK.off||!P||!P.rooms)return 0;const tav=P.rooms.tavern,bed=P.rooms.bed;if(!tav)return 0;
  const inTav=p=>(p.y||0)<.5&&p.x>tav.x0-.1&&p.x<tav.x1+.1&&p.z>tav.z0-.1&&p.z<tav.z1+.1,L=P.props.filter(p=>(p.k==='bunk'||p.k==='locker')&&inTav(p)&&
    // only Life support's: the bunks by the east wall and the lockers beside them at the back of the room
    Math.abs(p.x-(p.k==='bunk'?-3.4:-2.5))<.01&&p.z<tav.z0+6);
  if(!L.length)return 0;const pst=!!(H&&H.R&&(H.R.pst||H.R.owner!=='player')),drop=p=>{const own=new Set(p.sl||[]);P.props=P.props.filter(o=>o!==p);if(own.size)P.sol=P.sol.filter(q=>!own.has(q))};
  if(pst||!bed){for(const p of L)drop(p);return L.length}
  const F=bed.y||0,mv=(p,x,z,yaw)=>{const dx=x-p.x,dz=z-p.z,dy=F-(p.y||0);p.x=x;p.z=z;p.y=F;
    // a locker turns from facing west to facing east: the same footprint
    if(yaw!==undefined)p.yaw=yaw;for(const q of p.sl||[]){q[0]+=dx;q[1]+=dz;q[4]=(q[4]||0)+dy}};
  let b=0,l=0;for(const p of L){if(p.k==='bunk'){mv(p,bed.x0+4.4+b*2.5,bed.z0+.9);b++}else{mv(p,bed.x0+.5,bed.z0+5+l*.95,Math.PI/2);l++}}
  // the room's own filler (iwFit: lockers, shelves, cabinets placed to fill bare wall) gives way to them
  for(const p of L){const pb=iwPropBoxes(p);for(const o of P.props.slice())if(o!==p&&o.a&&o.a.fit&&Math.abs((o.y||0)-F)<.5&&iwPropBoxes(o).some(q=>pb.some(b=>iwOvl(q,b,.3))))drop(o)}
  return L.length}
{const o=DR_SITE.def.plan;DR_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{drTavBunks(H,P)}catch(e){lrErr(e)}return P}}
