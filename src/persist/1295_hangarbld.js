// ============================================================ The Station Hangar building, rebuilt (Matt, 12 Dec 2026; persistent galaxy only)
// Matt, of the Hangar on his Station (the pack's by_hangar: a half-drum roof on a plain box, and since 1292_hpbay.js a bay
// collar glued to its end face): ugly; rebuild it to look good with its docking bay door designed in. The model pack is
// frozen with the main game, so the new building is made here at run time: bmPart builds this geometry in place of the
// packed model whenever it is asked for by_hangar. Same frame as the pack's building (model units, +z away from the station,
// the strut to the hull from z 0 to 0.7), the same footprint (x within 1.2, y -1.1 to 1.1 but for an aerial, z to 4.3) and the
// same palette roles, so it takes the Station's colours like every other building.
//   What it is: a ribbed hall with canted roof shoulders, skylights and a dorsal spine; a control cab over the door; a heavy
//   gateway at the outward end with a recess the bay sits in (HGB.door: 1292_hpbay.js puts the bay there, so its collar lies
//   inside the gateway instead of over the face); and a landing apron with a centre line and guide lights.
const HGB={door:{y:-.12,z:3.06,w:.92,h:.5},L:0,M:1,D:2,A:3,GL:4,GW:5,WN:6,T:null};
function hgbTris(){if(HGB.T)return HGB.T;const T=[],L=HGB.L,M=HGB.M,D=HGB.D,A=HGB.A,GL=HGB.GL,GW=HGB.GW,WN=HGB.WN;
  // a triangle wound to face away from ref (a point inside the part)
  const tri=(a,b,c,r,sh,ref)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=c[0]-a[0],wy=c[1]-a[1],wz=c[2]-a[2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;
    const d=nx*((a[0]+b[0]+c[0])/3-ref[0])+ny*((a[1]+b[1]+c[1])/3-ref[1])+nz*((a[2]+b[2]+c[2])/3-ref[2]);if(d<0)T.push(a[0],a[1],a[2],c[0],c[1],c[2],b[0],b[1],b[2],r,sh);else T.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],r,sh)};
  const quad=(a,b,c,d,r,sh,ref)=>{tri(a,b,c,r,sh,ref);tri(a,c,d,r,sh,ref)};
  const box=(x0,y0,z0,x1,y1,z1,r,sh)=>{const c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],s=sh==null?1:sh,P=(i,j,k)=>[i?x1:x0,j?y1:y0,k?z1:z0];
    quad(P(0,0,0),P(1,0,0),P(1,1,0),P(0,1,0),r,s*.8,c);quad(P(0,0,1),P(1,0,1),P(1,1,1),P(0,1,1),r,s,c);quad(P(0,0,0),P(0,0,1),P(0,1,1),P(0,1,0),r,s*.9,c);
    quad(P(1,0,0),P(1,0,1),P(1,1,1),P(1,1,0),r,s*.9,c);quad(P(0,1,0),P(1,1,0),P(1,1,1),P(0,1,1),r,s,c);quad(P(0,0,0),P(1,0,0),P(1,0,1),P(0,0,1),r,s*.7,c)};
  // a square beam from p to q
  const beam=(p,q,t,r,sh)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(d[0],d[1],d[2])||1,n=d.map(v=>v/l),up=Math.abs(n[1])>.9?[1,0,0]:[0,1,0];
    let a=[n[1]*up[2]-n[2]*up[1],n[2]*up[0]-n[0]*up[2],n[0]*up[1]-n[1]*up[0]];const al=Math.hypot(a[0],a[1],a[2])||1;a=a.map(v=>v/al*t/2);const b=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]];
    const c=[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],K=[[1,1],[-1,1],[-1,-1],[1,-1]].map(k=>[a[0]*k[0]+b[0]*k[1],a[1]*k[0]+b[1]*k[1],a[2]*k[0]+b[2]*k[1]]),at=(o,k)=>[o[0]+k[0],o[1]+k[1],o[2]+k[2]];
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(at(p,K[i]),at(p,K[j]),at(q,K[j]),at(q,K[i]),r,(sh==null?1:sh)*(i%2?.85:1),c)}
    quad(at(p,K[0]),at(p,K[1]),at(p,K[2]),at(p,K[3]),r,sh,c);quad(at(q,K[0]),at(q,K[1]),at(q,K[2]),at(q,K[3]),r,sh,c)};
  // ---- the strut to the hull: a square truss and the collar the hall stands on
  {const r=.3;for(const sx of[-1,1])for(const sy of[-1,1])beam([sx*r,sy*r,0],[sx*r,sy*r,.66],.06,D,1);
    for(const z of[.03,.34]){beam([-r,-r,z],[r,-r,z],.05,D,.9);beam([-r,r,z],[r,r,z],.05,D,.9);beam([-r,-r,z],[-r,r,z],.05,D,.9);beam([r,-r,z],[r,r,z],.05,D,.9)}
    for(const[z0,z1]of[[.03,.34],[.34,.64]]){beam([-r,-r,z0],[r,-r,z1],.04,D,.8);beam([r,r,z0],[-r,r,z1],.04,D,.8);beam([-r,r,z0],[-r,-r,z1],.04,D,.8);beam([r,-r,z0],[r,r,z1],.04,D,.8)}
    box(-.46,-.46,.6,.46,.46,.72,M,.8);box(-.2,-.2,.02,.2,.2,.62,M,.6)}
  // ---- the hall: floor, canted lower sides, walls, roof shoulders, flat top; shaded in panels between the ribs
  const PR=[[-.85,-.8],[.85,-.8],[1,-.6],[1,.35],[.7,.78],[-.7,.78],[-1,.35],[-1,-.6]],ER=[D,M,L,L,L,L,L,M],ES=[.9,.85,.9,.97,1,.97,.9,.85],Z0=.7,Z1=3.1,RB=[.82,1.42,2.02,2.62],ax=z=>[0,0,z];
  {const zs=[Z0,1.12,1.72,2.32,2.92,Z1];for(let s=0;s<zs.length-1;s++){const a=zs[s],b=zs[s+1];for(let i=0;i<8;i++){const p=PR[i],q=PR[(i+1)%8];quad([p[0],p[1],a],[q[0],q[1],a],[q[0],q[1],b],[p[0],p[1],b],ER[i],ES[i]*(s%2?.93:1),ax((a+b)/2))}}
    for(let i=0;i<8;i++){const p=PR[i],q=PR[(i+1)%8];tri([0,0,Z0],[p[0],p[1],Z0],[q[0],q[1],Z0],M,.6,ax(2))}}
  // the ribs: frames standing proud of the hall, the last one in the accent colour
  RB.forEach((z,k)=>{const f=1.07,t=.07,r=k===3?A:M,sh=k===3?.9:.72;for(let i=0;i<8;i++){const p=PR[i],q=PR[(i+1)%8],P=[p[0]*f,p[1]*f+.0],Q=[q[0]*f,q[1]*f],c=[(p[0]+q[0])/2*.5,(p[1]+q[1])/2*.5,z];
      quad([P[0],P[1],z-t],[Q[0],Q[1],z-t],[Q[0],Q[1],z+t],[P[0],P[1],z+t],r,sh,ax(z));
      quad([p[0],p[1],z-t],[q[0],q[1],z-t],[Q[0],Q[1],z-t],[P[0],P[1],z-t],r,sh*.8,[c[0],c[1],z]);quad([p[0],p[1],z+t],[q[0],q[1],z+t],[Q[0],Q[1],z+t],[P[0],P[1],z+t],r,sh*.9,[c[0],c[1],z])}});
  // roof: a dorsal spine, skylights either side between the ribs, wall windows, service pods low on each flank
  box(-.2,.78,.95,.2,.9,2.5,M,.85);box(-.12,.9,1.1,.12,.94,2.3,D,1);
  for(let k=0;k<3;k++){const a=RB[k]+.13,b=RB[k+1]-.13;for(const sx of[-1,1]){box(sx>0?.32:-.6,.78,a,sx>0?.6:-.32,.795,b,WN,1);box(sx>0?1:-1.012,.02,a,sx>0?1.012:-1,.14,b,WN,1)}}
  for(const sx of[-1,1]){const x0=sx>0?1:-1.16,x1=sx>0?1.16:-1;box(x0,-.56,1.0,x1,-.16,2.5,M,.82);box(sx>0?1.16:-1.172,-.4,1.08,sx>0?1.172:-1.16,-.33,2.42,A,.9);box(x0,-.5,.9,x1,-.22,1.0,D,1);box(x0,-.5,2.5,x1,-.22,2.6,D,1)}
  // the control cab over the door, its window band, an aerial and a lamp
  box(-.36,.78,2.55,.36,1.06,3.2,L,.95);box(-.31,.9,3.2,.31,1.0,3.215,GL,1);for(const sx of[-1,1])box(sx>0?.36:-.372,.9,2.7,sx>0?.372:-.36,1.0,3.1,GL,1);
  box(-.4,1.06,2.5,.4,1.09,3.24,M,.8);beam([.22,1.09,2.7],[.22,1.36,2.7],.025,D,1);box(.2,1.36,2.68,.24,1.4,2.72,GW,1);
  // ---- the gateway: two pillars, a lintel and a sill round a recess; the bay stands on the recess's back wall
  {const d=HGB.door,W=d.w,y0=d.y-d.h,y1=d.y+d.h,zf=3.5,zb=d.z-.01,zo=3.02;
    box(-1.12,-.94,zo,-W,.9,zf,L,.92);box(W,-.94,zo,1.12,.9,zf,L,.92);box(-W,y1,zo,W,.9,zf,L,1);box(-W,-.94,zo,W,y0,zf,M,.9);
    quad([-W,y0,zb],[W,y0,zb],[W,y1,zb],[-W,y1,zb],D,.55,[0,d.y,0]);
    // chamfer blocks in the recess's top corners, light strips up its sides and across its head, a tread on the sill
    for(const sx of[-1,1]){tri([sx*W,y1,zf-.02],[sx*(W-.2),y1,zf-.02],[sx*W,y1-.2,zf-.02],L,.85,[0,d.y,0]);quad([sx*(W-.2),y1,zf-.02],[sx*W,y1-.2,zf-.02],[sx*W,y1-.2,zb],[sx*(W-.2),y1,zb],M,.6,[sx*W,y1,3.3]);
      box(sx>0?W-.012:-W,y0+.1,3.36,sx>0?W:-W+.012,y1-.28,3.42,WN,1.3)}
    box(-W+.3,y1-.012,3.36,W-.3,y1,3.42,WN,1.3);box(-W+.06,y0,3.2,W-.06,y0+.012,zf,D,1);
    // the face: an accent band and a light bar on the lintel, marker lights on the pillars, hazard blocks at the sill
    box(-1.12,.5,zf,1.12,.57,zf+.015,A,.95);box(-.5,.66,zf,.5,.7,zf+.02,GW,1);
    for(const sx of[-1,1]){box(sx>0?.985:-1.055,-.45,zf,sx>0?1.055:-.985,.3,zf+.015,D,1);for(const y of[-.34,-.1,.14])box(sx>0?1.005:-1.035,y,zf+.015,sx>0?1.035:-1.005,y+.06,zf+.03,GW,1);
      box(sx>0?W:-1.12,-.94,zf,sx>0?1.12:-W,-.8,zf+.015,A,.8)}
    // corner blocks and a machinery keel under the sill
    for(const sx of[-1,1])box(sx>0?1.12:-1.2,-.3,3.08,sx>0?1.2:-1.12,.5,3.44,M,.75);
    box(-.55,-1.08,2.5,.55,-.8,3.44,D,1.2);box(-.4,-1.1,2.7,.4,-1.08,3.3,M,.6)}
  // ---- the apron: a deck with a tapered tip, a centre line, a threshold bar, guide lights and two braces to the keel
  {const y=HGB.door.y-HGB.door.h,yb=y-.09,c=[0,y-.045,3.9],a=3.5,b=4.02,e=4.28,w=.86,v=.5;
    quad([-w,y,a],[w,y,a],[w,y,b],[-w,y,b],D,1.25,c);quad([-w,y,b],[w,y,b],[v,y,e],[-v,y,e],D,1.25,c);quad([-w,yb,a],[w,yb,a],[w,yb,b],[-w,yb,b],D,.7,c);quad([-w,yb,b],[w,yb,b],[v,yb,e],[-v,yb,e],D,.7,c);
    for(const sx of[-1,1]){quad([sx*w,y,a],[sx*w,y,b],[sx*w,yb,b],[sx*w,yb,a],M,.7,c);quad([sx*w,y,b],[sx*v,y,e],[sx*v,yb,e],[sx*w,yb,b],M,.8,c)}
    quad([-v,y,e],[v,y,e],[v,yb,e],[-v,yb,e],M,.9,c);
    box(-.025,y,a+.02,.025,y+.008,e-.08,A,.9);box(-.6,y,a+.1,.6,y+.008,a+.13,A,.9);
    for(const sx of[-1,1]){for(const z of[3.62,3.82,4.0])box(sx*.8-.022,y,z-.022,sx*.8+.022,y+.035,z+.022,GW,1);box(sx*.42-.022,y,e-.07,sx*.42+.022,y+.035,e-.026,GW,1);
      beam([sx*.5,yb,3.95],[sx*.5,-1.0,3.42],.05,D,1.1)}
    box(-.022,y,e-.055,.022,y+.035,e-.011,GW,1)}
  return HGB.T=new Float32Array(T)}
// by_hangar on a base: the geometry above, placed exactly as bmPart places a packed model
{const o=bmPart;bmPart=function(g,name,fac,yaw,s,ox,oy,oz){if(name!=='by_hangar')return o.apply(this,arguments);let T;try{T=hgbTris()}catch(e){if(!HGB.err){HGB.err=1;console.error(e)}return o.apply(this,arguments)}
  const Q=mdlPal(fac),cs=Math.cos(yaw),sn=Math.sin(yaw),v=new Float32Array(9);
  for(let t=0;t<T.length;t+=11){for(let j=0;j<3;j++){const x=T[t+j*3],y=T[t+j*3+1],z=T[t+j*3+2];v[j*3]=(cs*x+sn*z)*s+ox;v[j*3+1]=y*s+oy;v[j*3+2]=(-sn*x+cs*z)*s+oz}
    const ux=v[3]-v[0],uy=v[4]-v[1],uz=v[5]-v[2],wx=v[6]-v[0],wy=v[7]-v[1],wz=v[8]-v[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const r=T[t+9],col=Q.c[r],sh=T[t+10],em=Q.e[r];for(let j=0;j<3;j++)g.d.push(v[j*3],v[j*3+1],v[j*3+2],nx,ny,nz,col[0]*sh,col[1]*sh,col[2]*sh,em)}}}
// the bay stands in the gateway's recess (1292_hpbay.js reads HPB when it places the bay)
HPB.m=[0,HGB.door.y,HGB.door.z];HPB.w=.72;HPB.h=.34;HPB.d=2.2;HPB.zb=.04;
