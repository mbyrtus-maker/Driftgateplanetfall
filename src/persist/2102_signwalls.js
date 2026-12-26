//@src persist/2102_signwalls.js
// ============================================================ Signs stop at the walls (Matt, 26 Dec 2026; persistent galaxy only)
// Matt, with a picture of his Station's concourse sign (CORONA DEEP STATION · level 5 of 5) over a wall and a screen in another
// room: "Bleeds through all the walls". Hanging signs (the Station's name, the boards over the ships, Fighter racks, a tram stop)
// are drawn on the overlay, after the room, and the ones with no room of their own were drawn from every room within 60 m.
// Now a sign is cut by every wall, ceiling and floor between it and your eye: hidden behind a solid wall, and seen through a
// doorway or a window only as far as the opening shows it. The walls are read from the plan just as the room's mesh is built from
// it (iwBuild, 682_interior.js). Other pilots' names over their heads follow the same rule. Graphics only, your own screen.
// See PLANETFALL_DESIGN.md, "Signs stop at the walls".
const SGW={on:true,sign:0,near:.02,gap:.03};
let SGW_C=new WeakMap();
// the solid pieces of a plan, each a rectangle of four corners: walls round their openings, ceilings, floors
function sgwSolids(Pl){const Rs=Pl&&Pl.rl;if(!Rs)return[];let n=Rs.length;for(const R of Rs)for(const sd of'nsew')n+=R.gaps[sd].length*101;
  const C=SGW_C.get(Pl);if(C&&C.n===n)return C.L;const L=[];
  for(const R of Rs){const y0=R.y,y1=R.y+R.h,flat=y=>L.push([[R.x0,y,R.z0],[R.x1,y,R.z0],[R.x1,y,R.z1],[R.x0,y,R.z1]]);if(!R.nofloor)flat(y0);if(!R.sky&&!R.dome)flat(y1);
    for(const sd of'nsew'){if(R.no[sd])continue;const hz=sd==='n'||sd==='s',a0=hz?R.x0:R.z0,a1=hz?R.x1:R.z1,f=sd==='n'?R.z0:sd==='s'?R.z1:sd==='w'?R.x0:R.x1,
        one=(a,b,ya,yb)=>{if(b-a>.03&&yb-ya>.03)L.push(hz?[[a,ya,f],[b,ya,f],[b,yb,f],[a,yb,f]]:[[f,ya,a],[f,ya,b],[f,yb,b],[f,yb,a]])};
      let c=a0;for(const q of R.gaps[sd].slice().sort((p,r)=>p[0]-r[0])){one(c,q[0],y0,y1);one(q[0],q[1],y0,q[2]);one(q[0],q[1],q[3],y1);c=Math.max(c,q[1])}one(c,a1,y0,y1)}}
  SGW_C.set(Pl,{n,L});return L}
// a polygon kept where its last number (depth) is on one side of k
function sgwCut(P,k,s){const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=(a[3]-k)*s,db=(b[3]-k)*s;if(da>=0)o.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);o.push([0,1,2,3].map(j=>a[j]+(b[j]-a[j])*t))}}return o}
// what the walls hide of a board with corners a (top left), b (top right), c (bottom left): convex shapes in its own picture
// (w by h), or 'all' when one piece of wall hides the whole of it
function sgwHide(H,a,b,c,w,h){const e=lrEye(H,{x:0,y:0,z:0}),U=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],V=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],N=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]],l=Math.hypot(N[0],N[1],N[2])||1;
  let D=((a[0]-e.x)*N[0]+(a[1]-e.y)*N[1]+(a[2]-e.z)*N[2])/l;const sg=D<0?-1:1;D*=sg;if(D<SGW.near+SGW.gap+.01)return[];
  const uu=U[0]*U[0]+U[1]*U[1]+U[2]*U[2],vv=V[0]*V[0]+V[1]*V[1]+V[2]*V[2],out=[];
  for(const Q of sgwSolids(H.Pl)){let P=Q.map(q=>{const x=q[0]-e.x,y=q[1]-e.y,z=q[2]-e.z;return[x,y,z,sg*(x*N[0]+y*N[1]+z*N[2])/l]});
    P=sgwCut(P,SGW.near,1);if(P.length<3)continue;P=sgwCut(P,D-SGW.gap,-1);if(P.length<3)continue;
    const S2=P.map(p=>{const t=D/p[3],x=e.x+p[0]*t-a[0],y=e.y+p[1]*t-a[1],z=e.z+p[2]*t-a[2];return[(x*U[0]+y*U[1]+z*U[2])/uu*w,(x*V[0]+y*V[1]+z*V[2])/vv*h]});
    if(S2.every(p=>p[0]<=0)||S2.every(p=>p[0]>=w)||S2.every(p=>p[1]<=0)||S2.every(p=>p[1]>=h))continue;
    let pos=0,neg=0;for(let i=0;i<S2.length;i++){const p=S2[i],q=S2[(i+1)%S2.length];for(const k of[[0,0],[w,0],[w,h],[0,h]]){const x=(q[0]-p[0])*(k[1]-p[1])-(q[1]-p[1])*(k[0]-p[0]);if(x>1e-6)pos++;else if(x<-1e-6)neg++}}
    if(!pos||!neg)return'all';out.push(S2)}
  return out}
// is there a wall between your eye and a point?
function sgwBlocked(H,x,y,z){const e=lrEye(H,{x:0,y:0,z:0}),E=[e.x,e.y,e.z],T=[x,y,z];
  for(const Q of sgwSolids(H.Pl)){const k=Q[0][1]===Q[2][1]?1:Q[0][0]===Q[2][0]?0:2,f=Q[0][k],d=T[k]-E[k];if(Math.abs(d)<1e-6)continue;const t=(f-E[k])/d;if(t<=.001||t>=.999)continue;
    let hit=true;for(let j=0;j<3&&hit;j++){if(j===k)continue;const v=E[j]+(T[j]-E[j])*t;if(v<Math.min(Q[0][j],Q[2][j])||v>Math.max(Q[0][j],Q[2][j]))hit=false}if(hit)return true}
  return false}
{const o=iwSignBoard;iwSignBoard=function(){SGW.sign++;try{return o.apply(this,arguments)}finally{SGW.sign--}}}
{const o=lrScreen;lrScreen=function(H,a,b,c,w,h,fn){if(!SGW.on||!SGW.sign||!H||!H.Pl||!H.Pl.rl)return o.apply(this,arguments);
  let X=[];try{X=sgwHide(H,a,b,c,w,h)}catch(e){lrErr(e)}if(X==='all')return true;if(!X.length)return o.apply(this,arguments);
  // the walls are cut out of the board's own picture, a hair wide so no seam between two pieces of wall shows
  return o.call(this,H,a,b,c,w,h,(cc,W2,H2)=>{fn(cc,W2,H2);cc.save();cc.globalCompositeOperation='destination-out';cc.fillStyle=cc.strokeStyle='#000';cc.lineWidth=2;cc.lineJoin='round';
    for(const P of X){cc.beginPath();P.forEach((p,i)=>i?cc.lineTo(p[0],p[1]):cc.moveTo(p[0],p[1]));cc.closePath();cc.fill();cc.stroke()}cc.restore()})}}
{const o=iwOverlay;iwOverlay=function(H){const G0=H&&H.guests;if(!SGW.on||!G0||!G0.length||!H.Pl||!H.Pl.rl)return o.apply(this,arguments);
  try{H.guests=G0.filter(n=>n._x===undefined||!sgwBlocked(H,n._x,n._y+1.7,n._z))}catch(e){H.guests=G0;lrErr(e)}const L=H.guests;try{return o.apply(this,arguments)}finally{if(H.guests===L)H.guests=G0}}}
