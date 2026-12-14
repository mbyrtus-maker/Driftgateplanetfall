//@src persist/1625_crewclear.js
// ============================================================ A company's crews keep clear of their own station (Matt, 14 Dec 2026; persistent galaxy only)
// Matt: "my own ships keep hitting my own stations", a screenshot of his four Bedrock miners at Mournwater Depot, on and inside
// its shield. See "A company's crews keep clear of their own station" in PLANETFALL_DESIGN.md.
// Why: the crews' flying was set for the station as first drawn, and every station has since been drawn twice the size
// (451_colonyart.js, ST_SCALE 2): a Depot's shield is now about 330 m round, its hull most of that. But the crews still
//  - unload by flying at the station's centre until 170 m from it (304_crewruns.js, live mining), so every full hold took a
//    miner straight into the hull;
//  - flee to the centre when hit (157_crews.js `hurt`), hold their idle slots 240 m out, haul to a point within 200 m of the
//    centre, and are made 170 m from it (crewSpawn): all inside the shield, most inside the hull;
//  - and a crew on a hauling run comes home by flying at the centre until (SE.r)+60 m (304_crewruns.js).
// Nothing in the game steers a ship round a station, so they flew through it. Shooting is not part of it: their shots cannot
// touch their own station (hostile('player','player') is false on the server, and the guest sees no hit either; checked on a
// copy of Matt's galaxy, PLANETFALL_DESIGN.md).
// Now, for a company's crew ship (a crew at its base, or one on a hauling run), on the server and in a host's game:
//  - a point it flies to that lies inside its station's clearance (the shield's widest radius, plus the ship's size and a
//    40 m gap) is moved out to the clearance's edge on the ship's side, so it unloads, waits, hauls and shelters at the edge of
//    the shield, under the turrets, and steer reports the distance to that point (so unloading and docking still happen);
//  - a path that would cut through the clearance goes round it (a waypoint on its edge), and a ship inside it flies straight out;
//  - a crew ship is made outside the clearance, not in the hull.
// Unloading is unchanged otherwise (the hold still goes to the Depot store, exactly). Other ships are untouched: the powers'
// traders and miners still dock by flying into their station, as before.
const CCL={on:1,gap:40,round:70};
function cclShip(e){return!!CCL.on&&!!e&&!e.isPlayer&&!e.rp&&(!!e.crewId||!!e.crRun)}
// the clearance round the system's station: centre and radius for ship e (null when there is no station)
function cclZone(e){const SE=W&&W.stationEnt;if(!SE)return null;let cx=SE.x,cy=SE.y,cz=SE.z,r=(SE.r||120)*1.4;
  try{const B=stBub(SE);if(B&&isFinite(B.x)){cx=B.x;cy=B.y;cz=B.z;r=Math.max(B.rx,B.ry,B.rz)}}catch(x){}
  return{x:cx,y:cy,z:cz,r:r+((e&&e.st&&e.st.radius)||15)+CCL.gap}}
// the point (x,y,z) moved out to the clearance's edge, toward `from` when it lies at the centre
function cclOut(Z,x,y,z,from){let dx=x-Z.x,dy=y-Z.y,dz=z-Z.z,l=hyp(dx,dy,dz);if(l>=Z.r)return null;
  if(l<Z.r*.25&&from){dx=from.x-Z.x;dy=from.y-Z.y;dz=from.z-Z.z;l=hyp(dx,dy,dz)}if(!(l>1e-3)){dx=1;dy=0;dz=0;l=1}
  return{x:Z.x+dx/l*Z.r,y:Z.y+dy/l*Z.r,z:Z.z+dz/l*Z.r}}
// where to head from P toward T without cutting through the clearance: T itself, or a waypoint on the clearance's edge
function cclVia(Z,P,T){const px=P.x-Z.x,py=P.y-Z.y,pz=P.z-Z.z,pl=hyp(px,py,pz);
  // inside: straight out, on the side nearest the target
  if(pl<Z.r){let dx=px,dy=py,dz=pz,l=pl;if(l<1){dx=T.x-Z.x;dy=T.y-Z.y;dz=T.z-Z.z;l=hyp(dx,dy,dz)||1}const k=(Z.r+CCL.round)/l;return{x:Z.x+dx*k,y:Z.y+dy*k,z:Z.z+dz*k,w:1}}
  const sx=T.x-P.x,sy=T.y-P.y,sz=T.z-P.z,L2=sx*sx+sy*sy+sz*sz;if(L2<1)return T;
  const u=-(px*sx+py*sy+pz*sz)/L2;if(u<=0||u>=1)return T;
  let cx=px+sx*u,cy=py+sy*u,cz=pz+sz*u,cl=hyp(cx,cy,cz);if(cl>=Z.r)return T;
  // the closest pass lies inside: aim for the edge point beyond it (a side chosen at random if the path runs through the centre)
  if(cl<1){const a=Math.abs(sx)<Math.abs(sy)?[0,-sz,sy]:[-sy,sx,0];cx=a[0];cy=a[1];cz=a[2];cl=hyp(cx,cy,cz)||1}
  const k=(Z.r+CCL.round)/cl;return{x:Z.x+cx*k,y:Z.y+cy*k,z:Z.z+cz*k,w:1}}
{const o=steer;steer=function(e,tx,ty,tz,dt,arrive,mul){if(!cclShip(e)||NET.cl)return o.apply(this,arguments);let Z=null;try{Z=cclZone(e)}catch(x){}if(!Z)return o.apply(this,arguments);
  try{const q=cclOut(Z,tx,ty,tz,e);if(q){tx=q.x;ty=q.y;tz=q.z}const T={x:tx,y:ty,z:tz},V=cclVia(Z,e,T);
    if(V!==T){o.call(this,e,V.x,V.y,V.z,dt,false,mul);return hyp(tx-e.x,ty-e.y,tz-e.z)}}catch(x){console.error(x)}
  return o.call(this,e,tx,ty,tz,dt,arrive,mul)}}
// idle and guard slots (holdSlot) inside the clearance move out to its edge too
{const o=holdSlot;holdSlot=function(e,M,tx,ty,tz,dt,k){if(cclShip(e)&&!NET.cl){try{const Z=cclZone(e);if(Z){const q=cclOut(Z,tx,ty,tz,e);if(q){tx=q.x;ty=q.y;tz=q.z}
    const V=cclVia(Z,e,{x:tx,y:ty,z:tz});if(V.w)return o.call(this,e,M,V.x,V.y,V.z,dt,k)}}catch(x){console.error(x)}}return o.call(this,e,M,tx,ty,tz,dt,k)}}
// a crew ship is made outside the clearance, not in the hull
function cclPlace(e){try{if(!cclShip(e)||!W||!W.ents.includes(e))return;const Z=cclZone(e);if(!Z)return;const q=cclOut(Z,e.x,e.y,e.z,null);if(!q)return;
  const dx=q.x-Z.x,dy=q.y-Z.y,dz=q.z-Z.z,l=hyp(dx,dy,dz)||1,k=(Z.r+CCL.round)/l;e.x=Z.x+dx*k;e.y=Z.y+dy*k;e.z=Z.z+dz*k}catch(x){console.error(x)}}
{const o=crewSpawn;crewSpawn=function(){const e=o.apply(this,arguments);if(!NET.cl)cclPlace(e);return e}}
{const o=crSpawn;crSpawn=function(r){const x=o.apply(this,arguments);try{if(!NET.cl&&r&&W)for(const e of W.ents)if(e.crRun===r.id)cclPlace(e)}catch(err){console.error(err)}return x}}
