//@src 16zzzzob_broodgate.js
// ============================================================ Planetfall: the Brood gate (24 Nov 2026)
// The user: "Fable needs to design a brood gate: when they have control of the planet the gate changes shape."
// When the Brood controls a planet, its planetary gate is no longer a built thing. The steel ring and the station round it
// are replaced by something grown: a ring of muscle bound in sinew cords, armoured with overlapping chitin plates, crowned
// with bone claws, with a lamprey's row of fangs round the opening and glowing sacs that pulse in a wave round the ring.
// Where the station stood there are three hive masses joined by root trunks, egg pods on stalks, long curling tentacles,
// horns, and a few slabs of the old station's deck caught in the growth. On the surface the exit ring is the same living
// ring, with roots hanging from its lower rim.
//  - pfBroodGate(sid): the Brood controls the planet. True when the creep covers a fifth of the surface or more (whoever
//    holds the system: the growth outlives the fleet until it is burned back), or when the Brood holds the system and has
//    already brought the gate down (any creep at all). While the Brood is still battering an intact gate it is not theirs yet.
//  - pfBroodGrow(sid) 0..1: how far the growth has come on a gate that is not yet the Brood's: with the gate's damage while
//    the Brood besieges it, and with the creep between 5% and 20% of the surface. It is drawn as vines, pods and young hive
//    masses over the normal ring and station.
// The opening is untouched: same centre, axis and radius (nothing grows inside 380 m of the axis; the transit test is 378 m).
// Everything is cached meshes drawn with the ordinary mesh shader; the pulse is the draw tint changing each frame.
const BRG={thr:.2,lo:.05,on:false,tris:{},minR:{}};
function pfBroodGate(sid){try{if(!PLANETS[sid])return false;const w=S&&S.pw&&S.pw[sid],c=w?(w.creep||0):0;if(c>=BRG.thr)return true;return c>0&&crpBroodHolds(sid)}catch(e){return false}}
function pfBroodGrow(sid){try{if(!PLANETS[sid])return 0;if(pfBroodGate(sid))return 1;const w=S&&S.pw&&S.pw[sid];if(!w)return 0;const c=w.creep||0;let k=clamp((c-BRG.lo)/(BRG.thr-BRG.lo),0,1);
  if(crpBroodHolds(sid)&&w.max>0)k=Math.max(k,clamp(1-w.hp/w.max,0,1)*.9);return k}catch(e){return 0}}
// ---- building blocks
const BRC={FL:[.44,.17,.37],FL2:[.56,.23,.42],FD:[.27,.1,.24],SN:[.68,.42,.55],PT:[.66,.2,.5],CH:[.12,.09,.16],CH2:[.23,.17,.3],CH3:[.36,.27,.46],BN:[.76,.7,.58],BT:[.3,.2,.25],GL:[1,.4,.95],GP:[.72,.38,1],WR:[.2,.21,.24],WR2:[.3,.31,.34]};
function brgRP(r,a,z){return[Math.cos(a)*r,Math.sin(a)*r,z||0]}
// a tube swept along a list of points: rad(t), col(t,i), em(t) may be functions of t (0 at the start, 1 at the end)
function brgTube(g,pts,rad,n,col,em,o){o=o||{};g.T=null;const N=pts.length,cl=!!o.closed,rf=typeof rad==='function',cf=typeof col==='function',ef=typeof em==='function',rings=[];let nx=0,ny=0,nz=1;
  if(o.ref){nx=o.ref[0];ny=o.ref[1];nz=o.ref[2]}
  for(let k=0;k<N;k++){const a=pts[cl?(k-1+N)%N:Math.max(0,k-1)],b=pts[cl?(k+1)%N:Math.min(N-1,k+1)];let tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2];const tl=hyp(tx,ty,tz)||1;tx/=tl;ty/=tl;tz/=tl;
    if(cl&&o.ref){nx=o.ref[0];ny=o.ref[1];nz=o.ref[2]}
    let d=nx*tx+ny*ty+nz*tz;nx-=tx*d;ny-=ty*d;nz-=tz*d;let l=hyp(nx,ny,nz);if(l<1e-4){nx=ty;ny=-tx;nz=0;l=hyp(nx,ny,nz);if(l<1e-4){nx=1;ny=0;nz=0;l=1}}nx/=l;ny/=l;nz/=l;
    const bx=ty*nz-tz*ny,by=tz*nx-tx*nz,bz=tx*ny-ty*nx,t=cl?k/N:k/(N-1),r=rf?rad(t):rad,R=[];
    for(let i=0;i<n;i++){const th=i/n*TAU+(o.rot||0),c=Math.cos(th)*r,s=Math.sin(th)*r*(o.flat||1);R.push([pts[k][0]+nx*c+bx*s,pts[k][1]+ny*c+by*s,pts[k][2]+nz*c+bz*s])}rings.push(R)}
  const M=cl?N:N-1;for(let k=0;k<M;k++){const A=rings[k],B=rings[(k+1)%N],p=pts[k],q=pts[(k+1)%N],C=[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],t=(k+.5)/M,e=ef?em(t):(em||0);
    for(let i=0;i<n;i++){const j=(i+1)%n;g.quad(A[i],A[j],B[j],B[i],cf?col(t,i):col,e,C)}}
  return g}
// a lumpy ball: an ellipsoid whose surface is pushed in and out by noise; ax (optional) is the way its long (y) axis points
function brgBlob(g,c,rx,ry,rz,nl,nm,col,em,seed,amp,ax){g.T=null;const cf=typeof col==='function',V=[];let U=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  if(ax){const l=hyp(ax[0],ax[1],ax[2])||1;Y=[ax[0]/l,ax[1]/l,ax[2]/l];const h=Math.abs(Y[2])<.9?[0,0,1]:[1,0,0];U=[Y[1]*h[2]-Y[2]*h[1],Y[2]*h[0]-Y[0]*h[2],Y[0]*h[1]-Y[1]*h[0]];const ul=hyp(U[0],U[1],U[2]);U=[U[0]/ul,U[1]/ul,U[2]/ul];Z=[U[1]*Y[2]-U[2]*Y[1],U[2]*Y[0]-U[0]*Y[2],U[0]*Y[1]-U[1]*Y[0]]}
  for(let i=0;i<=nl;i++){const t=i/nl*Math.PI,row=[];for(let j=0;j<nm;j++){const p=j/nm*TAU,dx=Math.sin(t)*Math.cos(p),dy=Math.cos(t),dz=Math.sin(t)*Math.sin(p),k=1+(amp||0)*(pfVN(dx*1.9+seed*.37+5,dy*1.9+dz*2.3+seed*.11+5,seed)*2-1),x=dx*rx*k,y=dy*ry*k,z=dz*rz*k;
      row.push([c[0]+U[0]*x+Y[0]*y+Z[0]*z,c[1]+U[1]*x+Y[1]*y+Z[1]*z,c[2]+U[2]*x+Y[2]*y+Z[2]*z])}V.push(row)}
  for(let i=0;i<nl;i++)for(let j=0;j<nm;j++){const j2=(j+1)%nm,cc=cf?col(i/nl,j,pfHash(i,j,seed)):col;g.quad(V[i][j],V[i][j2],V[i+1][j2],V[i+1][j],cc,typeof em==='function'?em(i/nl,j):(em||0),c)}
  return g}
function brgRng(k){return prRng(prHash('broodgate'+k))}
function brgShade(c,k){return[c[0]*k,c[1]*k,c[2]*k]}
// the nearest any vertex of these builders comes to the ring's axis (the transit test is PF.RR*.9 = 378 m)
function brgMinR(tag){let m=1e9;for(let a=1;a<arguments.length;a++){const d=arguments[a].d;for(let i=0;i<d.length;i+=10){const r=d[i]*d[i]+d[i+1]*d[i+1];if(r<m)m=r}}BRG.minR[tag]=Math.sqrt(m)}
function brgEmpty(){if(MESH.brgNone)return MESH.brgNone;const g=new GB();g.tri([0,0,0],[0,0,0],[0,0,0],[0,0,0],0);return MESH.brgNone=g.upload()}
// the living ring's centre line: it wanders a little, and its girth swells and narrows
function brgRingR(a){return 462+5*Math.sin(3*a+1)+3*Math.sin(7*a+.4)}
function brgRingZ(a){return 7*Math.sin(2*a+.5)}
function brgRingT(a){return 37+6*Math.sin(5*a+2)+3*Math.sin(11*a)}
// a point on the ring's skin: a round the ring, ph round the tube (0 = outward, PI/2 = toward +z), lift above the skin
function brgSkin(a,ph,lift){const r=brgRingT(a)+(lift||0);return brgRP(brgRingR(a)+Math.cos(ph)*r,a,brgRingZ(a)+Math.sin(ph)*r)}
// ---- the ring: muscle, sinew cords, chitin plates, claws, fangs (body) and the sacs, seams and vein that pulse (glow)
function brgRingMesh(){if(MESH.brgRing)return MESH.brgRing;const C=BRC,g=new GB(),gl=new GB(),r=brgRng('ring'),PI=Math.PI,cuts=[0],NP=12;
  {const pts=[];for(let i=0;i<60;i++){const a=i/60*TAU;pts.push(brgRP(brgRingR(a),a,brgRingZ(a)))}
    brgTube(g,pts,t=>brgRingT(t*TAU),9,(t,i)=>brgShade(i%3===0?C.FD:mixC(C.FL,C.FL2,pfHash(Math.round(t*60),i,3)),.9+.2*pfHash(Math.round(t*60),i,4)),.1,{closed:true,ref:[0,0,1]})}
  // two sinew cords wound round the muscle in opposite hands
  for(const[w,ph0,rr,col]of[[7,0,8,C.SN],[-5,2.1,9.5,C.FL2]]){const pts=[],N=100;for(let i=0;i<N;i++){const a=i/N*TAU;pts.push(brgSkin(a,w*a+ph0,3))}
    brgTube(g,pts,t=>rr*(.85+.3*Math.sin(t*TAU*9)),4,(t,i)=>brgShade(col,.8+.35*pfHash(Math.round(t*N),i,7)),.08,{closed:true,ref:[0,0,1]})}
  // chitin plates lapped over the outer rim like a carapace, each lifting at its trailing edge and drawn out to a point
  for(let k=0;k<NP;k++){const a0=k/NP*TAU-.03,da=TAU/NP*1.2,NA=5,NH=4,V=[];
    for(let i=0;i<=NA;i++){const u=i/NA,row=[],w=1.5*(1-.5*u*u),lift=6+20*u+(i===NA?8:0);for(let j=0;j<=NH;j++){const v=j/NH*2-1;row.push(brgSkin(a0+da*u,v*w-.12,lift+8*(1-v*v)))}V.push(row)}
    g.T=null;for(let i=0;i<NA;i++)for(let j=0;j<NH;j++){const mid=j===1||j===2,cc=brgShade(i===NA-1?mixC(C.CH3,C.BT,.5):mid?C.CH3:C.CH2,.85+.3*pfHash(k,i*7+j,11)),ctr=brgRP(brgRingR(a0+da*(i+.5)/NA),a0+da*(i+.5)/NA,0);g.quad(V[i][j],V[i][j+1],V[i+1][j+1],V[i+1][j],cc,.03,ctr)}
    // the plate's underside lip, so the lifted edge has thickness
    {const i=NA,ctr=brgRP(brgRingR(a0+da)+80,a0+da,0);for(let j=0;j<NH;j++){const v0=j/NH*2-1,v1=(j+1)/NH*2-1,w=1.5*.5;g.quad(V[i][j],V[i][j+1],brgSkin(a0+da,v1*w-.12,2),brgSkin(a0+da,v0*w-.12,2),C.FD,0,ctr)}}
    // a glowing seam under each plate's lifted edge, and the sacs in the gap behind it: a big one on the approach face,
    // one on the back, a pustule
    {const pts=[];for(let j=0;j<=4;j++){const v=j/4*2-1;pts.push(brgSkin(a0+da*.99,v*.7-.12,7))}brgTube(gl,pts,t=>4.5*(1-.5*Math.abs(t*2-1)),3,C.GL,1)}
    {const a=(k+.62)/NP*TAU-.03;brgBlob(gl,brgSkin(a,-PI*.45,3),22+6*r(),15,22+6*r(),4,7,(u,j,h)=>mixC(C.GL,C.GP,h*.7),1,k+1,.2);
      brgBlob(gl,brgSkin(a+.2,PI*.5,2),14,10,14,3,6,C.GP,1,k+40,.2);
      const p=brgSkin(a-.14,-PI*(.2+.4*r()),2);brgBlob(gl,p,7+3*r(),6,7+3*r(),3,5,C.GL,1,k*3,0)}
    cuts.push(gl.d.length/10)}
  // bone claws raking outward and toward the ship coming in (-z), a great one from each plate's point and lesser ones beside it
  for(let k=0;k<NP;k++){const a=(k+1.2)/NP*TAU-.03,big=k%2===0,L=(big?250:170)*(.85+.3*r()),sw=(r()-.5)*.4,zd=k%4===3?.6:-1,pts=[],b0=brgSkin(a,-.12,10);
    for(let i=0;i<=7;i++){const t=i/7,rr=hyp(b0[0],b0[1])+L*(t*.95-.18*t*t);pts.push(brgRP(rr,a+sw*t*t,b0[2]+zd*L*.62*t*t))}
    brgTube(g,pts,t=>(big?19:13)*Math.pow(1-t,.75)+.4,5,(t,i)=>brgShade(mixC(C.BN,C.BT,clamp(t*1.25-.1,0,1)),i%2?1:.86),.06)
    for(const s of[-1,1]){const a2=a+s*.1,L2=60+50*r(),q=[],c0=brgSkin(a2,s*.5,3);for(let i=0;i<=3;i++){const t=i/3;q.push(brgRP(hyp(c0[0],c0[1])+L2*t,a2+s*.1*t*t,c0[2]+(-.5+s*.3)*L2*t*t))}
      brgTube(g,q,t=>7*Math.pow(1-t,.8)+.3,4,(t,i)=>mixC(C.BN,C.BT,t),.06)}}
  // fangs round the opening, leaning out toward the approach side like a lamprey's mouth (they stay outside 388 m), fewer behind
  for(let k=0;k<26;k++){const front=k<18,m=front?18:8,a=((front?k:k-18)+.5)/m*TAU,zs=front?-1:1,L=(front?80:54)*(.8+.4*pfHash(k,1,5)),pts=[],b0=brgSkin(a,PI-zs*.8,0);
    const r0=Math.max(400,hyp(b0[0],b0[1]));for(let i=0;i<=3;i++){const t=i/3;pts.push(brgRP(r0-11*t*t,a,b0[2]*.7+zs*(6+L*t)))}
    brgTube(g,pts,t=>9.5*Math.pow(1-t,.8)+.3,4,(t,i)=>mixC(C.BN,C.BT,clamp(t*1.3-.25,0,1)),.06)}
  // a glowing vein round the inside of the opening
  {const pts=[];for(let i=0;i<64;i++){const a=i/64*TAU;pts.push(brgSkin(a,PI+.45*Math.sin(a*9),2))}
    brgTube(gl,pts,3.4,3,C.GL,1,{closed:true,ref:[0,0,1]});cuts.push(gl.d.length/10)}
  brgMinR('ring',g,gl);BRG.tris.ring=(g.d.length+gl.d.length)/30;return MESH.brgRing={body:g.upload(),glow:gl.upload(),cuts}}
// ---- the jaws: chitin mandibles standing round the ring and closing toward the ship coming in, like the fingers of a hand.
// Ribbed dark flesh on the inside with a lit vein down the middle, armour on the back, a row of bone teeth down each edge and
// a hooked bone claw at the tip. Six great jaws stand in the gaps between the hive masses, three rake back, six small ones
// between.
const BRG_A=[.55,2.72,4.62],BRG_S=[1,.8,.9];
function brgPetalMesh(){if(MESH.brgPetal)return MESH.brgPetal;const C=BRC,g=new GB(),gl=new GB(),r=brgRng('petal'),PI=Math.PI,L0=[];
  for(let m=0;m<3;m++){const a0=BRG_A[m],a1=BRG_A[(m+1)%3]+(m===2?TAU:0),d=a1-a0;L0.push({a:a0+d*.34,L:600,W:112,zc:.6});L0.push({a:a0+d*.68,L:460,W:96,zc:.72});L0.push({a:a0+.04,L:470,W:92,zc:-.42,back:1});
    // an inner whorl of short petals between the great ones, cupped tighter
    L0.push({a:a0+d*.51,L:250,W:62,zc:1.05,small:1});L0.push({a:a0+d*.2,L:210,W:54,zc:1.15,small:1})}
  for(const P of L0){const a=P.a,L=P.L*(.9+.2*r()),W=P.W,zs=P.back?1:-1,tw=(r()-.5)*.3,NT=7,NS=4,ca=Math.cos(a),sa=Math.sin(a),F=[],B=[],ctr=[];
    const cen=t=>{const rr=486+L*(t-.14*t*t-.2*t*t*t*t),aa=a+tw*t*t;return[Math.cos(aa)*rr,Math.sin(aa)*rr,(P.back?46:-10)-P.zc*L*t*t*(1-.1*t)]};
    for(let i=0;i<=NT;i++){const t=i/NT,c=cen(t),c2=cen(t+.02),w=W*Math.pow(Math.sin(PI*Math.pow(t*.94+.04,.62)),.9)*(i===NT?0:1),th=(20*(1-t)+5),fr=[],bk=[];
      let ax=c2[0]-c[0],ay=c2[1]-c[1],az=c2[2]-c[2];const al=hyp(ax,ay,az);ax/=al;ay/=al;az/=al;
      // across the petal runs round the ring; nrm is the petal's back
      const tx=-sa,ty=ca,nx=ay*0-az*ty,ny=az*tx-ax*0,nz=ax*ty-ay*tx;
      for(let j=0;j<=NS;j++){const s=j/NS*2-1,cup=s*s*w*.3,k=1-s*s;fr.push([c[0]+tx*s*w-nx*cup,c[1]+ty*s*w-ny*cup,c[2]-nz*cup]);bk.push([c[0]+tx*s*w-nx*(cup-th*k),c[1]+ty*s*w-ny*(cup-th*k),c[2]-nz*(cup-th*k)])}
      F.push(fr);B.push(bk);ctr.push([c[0]+nx*th*.5,c[1]+ny*th*.5,c[2]+nz*th*.5,nx,ny,nz])}
    g.T=null;for(let i=0;i<NT;i++)for(let j=0;j<NS;j++){const t=(i+.5)/NT,h=pfHash(i,j,(a*100)|0),c=ctr[i],mid=j===1||j===2;
      // the inside: dark at the root, flushed in the middle, pale toward the tip; the back: armour, lighter down the keel
      const inner=brgShade(mixC(mixC(C.FD,C.FL,clamp(t*1.6,0,1)*(mid?.9:.35)),C.BT,clamp(t*2-1.1,0,1)*.7),(i%2?.62:1)+.16*h);
      g.quad(F[i][j],F[i][j+1],F[i+1][j+1],F[i+1][j],inner,.04,[c[0]+c[3]*200,c[1]+c[4]*200,c[2]+c[5]*200]);
      g.quad(B[i][j],B[i][j+1],B[i+1][j+1],B[i+1][j],brgShade(i%2?C.CH:mid?C.CH3:C.CH2,.8+.3*h),.03,[c[0]-c[3]*200,c[1]-c[4]*200,c[2]-c[5]*200])}
    // the lit midrib and two side veins on the inside
    {const pts=[];for(let i=0;i<NT;i++){const p=F[i][2],c=ctr[i];pts.push([p[0]-c[3]*3,p[1]-c[4]*3,p[2]-c[5]*3])}brgTube(gl,pts,t=>5.5*(1-t)+1.2,3,P.back?C.GP:C.GL,1)}
    if(!P.back&&!P.small)for(const j of[1,3]){const pts=[];for(let i=1;i<NT-1;i++){const p=F[i][j],c=ctr[i];pts.push([p[0]-c[3]*2.5,p[1]-c[4]*2.5,p[2]-c[5]*2.5])}brgTube(gl,pts,t=>2.6*(1-t)+.8,3,C.GP,1)}
    // bone teeth down both edges, leaning in over the flesh and toward the tip
    if(!P.small)for(let i=1;i<NT;i++)for(const j of[0,NS]){const e=F[i][j],m=F[i][2],n2=F[i+1]?F[i+1][j]:e,c=ctr[i],tl=(P.back?26:38)*(1-.5*i/NT)*(.8+.4*r()),ix=m[0]-e[0],iy=m[1]-e[1],iz=m[2]-e[2],il=hyp(ix,iy,iz)||1,fx=n2[0]-e[0],fy=n2[1]-e[1],fz=n2[2]-e[2],fl=hyp(fx,fy,fz)||1;
      const d=[-c[3]*.75+ix/il*.35+fx/fl*.45,-c[4]*.75+iy/il*.35+fy/fl*.45,-c[5]*.75+iz/il*.35+fz/fl*.45];
      brgTube(g,[[e[0]+c[3]*4,e[1]+c[4]*4,e[2]+c[5]*4],[e[0]+d[0]*tl*.55,e[1]+d[1]*tl*.55,e[2]+d[2]*tl*.55],[e[0]+d[0]*tl+fx/fl*tl*.2,e[1]+d[1]*tl+fy/fl*tl*.2,e[2]+d[2]*tl+fz/fl*tl*.2]],t=>(P.back?6:8)*(1-t)+.3,4,(t,i2)=>mixC(C.BN,C.BT,t*.8),.06)}
    // a hooked bone claw at the tip
    {const p=F[NT][2],q=F[NT-1][2],c=ctr[NT-1],d=[p[0]-q[0],p[1]-q[1],p[2]-q[2]],k=P.small?.7:1.5;brgTube(g,[q,p,[p[0]+d[0]*k*.6-c[3]*8*k,p[1]+d[1]*k*.6-c[4]*8*k,p[2]+d[2]*k*.6-c[5]*8*k],[p[0]+d[0]*k-c[3]*30*k,p[1]+d[1]*k-c[4]*30*k,p[2]+d[2]*k-c[5]*30*k]],t=>(P.small?9:15)*(1-t)+.3,5,(t,i)=>mixC(C.BN,C.BT,t),.06)}}
  brgMinR('petal',g,gl);BRG.tris.petal=(g.d.length+gl.d.length)/30;return MESH.brgPetal={body:g.upload(),glow:gl.upload()}}
// ---- the growth where the station stood
function brgHiveMesh(){if(MESH.brgHive)return MESH.brgHive;const C=BRC,g=new GB(),gl=new GB(),r=brgRng('hive'),PI=Math.PI,gc=hexRGB(FACTIONS.brood.col);
  // hide: flesh banded with chitin, like the segments of a grub
  const mott=sd=>(u,j,h)=>{const band=Math.sin(u*PI*6+sd+.6*Math.sin(j*.9))>.35;return brgShade(band?(h>.5?C.CH3:C.CH2):mixC(C.FL,C.FL2,h),.88+.24*h)};
  // three hive masses, each a lumpy body with lobes budding off it, vents that glow, and horns
  for(let m=0;m<3;m++){const A=BRG_A[m],s=BRG_S[m],c=brgRP(665,A,(m-1)*22+10),ct=[-Math.sin(A),Math.cos(A),0],cr=[Math.cos(A),Math.sin(A),0];
    brgBlob(g,c,150*s,215*s,150*s,11,14,mott(m),.08,m*13+2,.2,ct);
    for(let i=0;i<5;i++){const u=(i/4-.5)*2.1,zz=(i%2?1:-1)*(70+50*r())*s,rr=(50+60*r())*s,p=[c[0]+ct[0]*u*150*s+cr[0]*rr,c[1]+ct[1]*u*150*s+cr[1]*rr,c[2]+zz],R0=(62+30*r())*s;
      brgBlob(g,p,R0,R0*(.8+.4*r()),R0*.9,5,8,mott(i+m),.08,m*31+i,.22,ct)
      brgBlob(gl,[p[0]+cr[0]*R0*.45,p[1]+cr[1]*R0*.45,p[2]+Math.sign(zz)*R0*.72],R0*.27,R0*.27,R0*.2,3,5,i%3===0?gc:C.GL,1,i,.15)}
    // vents on the face toward the approach and the back: dark craters with a lit throat
    for(let i=0;i<3;i++){const u=(i-1)*.85,zs=i===1?1:-1,p=[c[0]+ct[0]*u*120*s-cr[0]*30*s,c[1]+ct[1]*u*120*s-cr[1]*30*s,c[2]+zs*132*s];
      brgTube(g,[[p[0],p[1],p[2]-zs*20],[p[0],p[1],p[2]+zs*22*s]],t=>(40-12*t)*s,7,C.CH,0);brgBlob(gl,[p[0],p[1],p[2]+zs*8],25*s,25*s,14*s,3,7,(u2,j,h)=>mixC(C.GL,[1,.75,1],h*.5),1,i+m*5,.1)}
    // horns: long bone spurs from the mass's outer shoulder, the middle one raking back
    for(let i=0;i<3;i++){const u=(i-1)*.9,L=(330+170*r())*s,zs=i===1?.9:-.5+(r()-.5)*.5,pts=[],b=[c[0]+ct[0]*u*150*s+cr[0]*95*s,c[1]+ct[1]*u*150*s+cr[1]*95*s,c[2]+zs*50];
      for(let k=0;k<=7;k++){const t=k/7,o=L*(t-.15*t*t);pts.push([b[0]+cr[0]*o+ct[0]*u*L*.3*t*t,b[1]+cr[1]*o+ct[1]*u*L*.3*t*t,b[2]+zs*L*.55*t*t])}
      brgTube(g,pts,t=>26*s*Math.pow(1-t,.7)+.5,5,(t,i2)=>brgShade(mixC(C.BN,C.BT,clamp(t*1.2-.1,0,1)),i2%2?1:.85),.06)}}
  // root trunks from mass to mass round the ring, where the deck ran, behind the petals: they rise and fall and thin in the middle
  const trunk=(a0,a1,r0,z0,th,seed)=>{const pts=[],N=18;for(let k=0;k<=N;k++){const t=k/N,a=a0+(a1-a0)*t;pts.push(brgRP(r0+60*Math.sin(t*PI)*Math.sin(seed+t*5)+30*Math.sin(t*PI),a,z0+60*Math.sin(t*PI)+40*Math.sin(t*PI*3+seed)))}
    brgTube(g,pts,t=>th*(1-.4*Math.sin(t*PI))*(.9+.2*Math.sin(t*40+seed)),5,(t,i)=>brgShade(i%2?C.FL:C.FD,.9+.25*pfHash(Math.round(t*N),i,seed|0)),.08);return pts};
  const TR=[];for(let m=0;m<3;m++){const a0=BRG_A[m]+.2,a1=BRG_A[(m+1)%3]+(m===2?TAU:0)-.2;TR.push(trunk(a0,a1,650,40,28,m*2.1+1));TR.push(trunk(a0+.05,a1-.05,570,30,16,m*3.3+2))}
  // sinew stays from the ring's back out to the trunks, sagging
  for(let k=0;k<18;k++){const a=k/18*TAU+.07,b0=brgSkin(a,.9,0),r1=570+70*r(),a1=a+(r()-.5)*.25,z1=60+(r()-.5)*70,pts=[];for(let i=0;i<=4;i++){const t=i/4,rb=hyp(b0[0],b0[1]);pts.push(brgRP(rb+(r1-rb)*t,a+(a1-a)*t,b0[2]+(z1-b0[2])*t+30*Math.sin(t*PI)))}
    brgTube(g,pts,t=>5.5-2.6*Math.sin(t*PI),3,C.SN,.08)}
  // egg pods on stalks along the trunks, lit from inside at the tip, each with a glowing crown
  let np=0;for(const T of TR){const thin=TR.indexOf(T)%2;for(let k=2;k<T.length-2;k+=(thin?4:3)){const p=T[k],a=Math.atan2(p[1],p[0]),zs=(np%3===2?-1:1),out=thin?-.2+r()*.4:.3+r()*.8,d=[Math.cos(a)*out,Math.sin(a)*out,zs*(.8+.4*r())],dl=hyp(d[0],d[1],d[2]),L=50+40*r(),R0=20+11*r();d[0]/=dl;d[1]/=dl;d[2]/=dl;
    const e=[p[0]+d[0]*L,p[1]+d[1]*L,p[2]+d[2]*L];if(hyp(e[0],e[1])<530){continue}
    brgTube(g,[p,[p[0]+d[0]*L*.5+6,p[1]+d[1]*L*.5,p[2]+d[2]*L*.5],e],t=>5-1.5*t,3,C.SN,.08);
    brgBlob(g,[e[0]+d[0]*R0,e[1]+d[1]*R0,e[2]+d[2]*R0],R0*.8,R0*1.3,R0*.8,4,6,(u,j,h)=>u<.45?mixC(C.PT,C.SN,h):mixC(C.CH2,C.FL,h),(u)=>u<.45?.35:.06,np+3,.12,d);
    brgBlob(gl,[e[0]+d[0]*R0*2.2,e[1]+d[1]*R0*2.2,e[2]+d[2]*R0*2.2],R0*.36,R0*.3,R0*.36,3,5,np%5===0?gc:C.GL,1,np,0,d);np++}}
  // egg clusters on the approach face, at the foot of the great petals
  for(let m=0;m<3;m++){const a0=BRG_A[m],d=BRG_A[(m+1)%3]+(m===2?TAU:0)-a0;for(const f of[.34,.68])for(let i=0;i<3;i++){const a=a0+d*f+(i-1)*.085+(r()-.5)*.03,rr=512+(i===1?26:0)+12*r(),R0=17+9*r(),b=brgRP(rr,a,-34),dv=[Math.cos(a)*.35,Math.sin(a)*.35,-1],e=[b[0]+dv[0]*30,b[1]+dv[1]*30,b[2]-30];
    brgTube(g,[brgSkin(a,-.5,0),b,e],t=>5-1.5*t,3,C.SN,.08);brgBlob(g,[e[0]+dv[0]*R0,e[1]+dv[1]*R0,e[2]-R0],R0*.8,R0*1.3,R0*.8,4,6,(u,j,h)=>u<.45?mixC(C.PT,C.SN,h):mixC(C.CH2,C.FL,h),(u)=>u<.45?.35:.06,i+m*9,.12,dv);
    brgBlob(gl,[e[0]+dv[0]*R0*2.1,e[1]+dv[1]*R0*2.1,e[2]-R0*2.1],R0*.36,R0*.3,R0*.36,3,5,(i+m)%4===0?gc:C.GL,1,i,0,dv)}}
  // tentacles: long, tapering, curling at the tip, from the masses out past where the station's rim was, fore and aft
  for(let k=0;k<11;k++){const m=k%3,A=k<9?BRG_A[m]+(Math.floor(k/3)-1)*.36:BRG_A[m]+1.05,zs=(k%2?1:-1)*(k%5===0?.4:1),L=(520+300*r())*(k<9?BRG_S[m]:.75),curl=(r()<.5?1:-1)*(1.6+1.6*r()),pts=[],N=14;
    let x=Math.cos(A)*(k<9?720:660),y=Math.sin(A)*(k<9?720:660),z=zs*60,dx=Math.cos(A)*.7,dy=Math.sin(A)*.7,dz=zs*.85;const tx=-Math.sin(A),ty=Math.cos(A);
    for(let i=0;i<=N;i++){const t=i/N;pts.push([x,y,z]);const st=L/N*(1-.45*t),cu=curl*t*t*t*.7,l=hyp(dx,dy,dz);dx/=l;dy/=l;dz/=l;x+=dx*st;y+=dy*st;z+=dz*st;
      // bend: outward early, then curl hard at the tip
      dx+=tx*cu+Math.cos(A)*.05;dy+=ty*cu+Math.sin(A)*.05;dz+=-zs*.5*cu+.06*Math.sin(t*9+k)}
    brgTube(g,pts,t=>(21*(1-t)+1.4)*(k<9?1:.7)*(.92+.16*Math.sin(t*50)),5,(t,i)=>i===0?brgShade(C.SN,.75+.25*Math.sin(t*60)):brgShade(mixC(C.FL2,C.FD,t),.9+.2*pfHash(Math.round(t*N),i,k)),.08);
    // suckers of light toward the tip
    for(let i=N-5;i<N;i+=2){const p=pts[i];brgBlob(gl,[p[0],p[1],p[2]-zs*6],5,5,5,3,5,C.GP,1,i,0)}}
  // what is left of the station: slabs of deck and a few girders caught in the growth, dark and dead
  for(let k=0;k<9;k++){const a=BRG_A[k%3]+(k<3?1.15:k<6?-.95:1.9)+(r()-.5)*.2,rr=680+90*r(),q=qMul(qAxis(0,0,1,a+r()*.8,q0()),qAxis(r(),r(),0,.4+r()*.7,q0()),q0());
    g.set(Math.cos(a)*rr,Math.sin(a)*rr,70+(r()-.5)*90,q).box(k%3?120+90*r():36,k%3?7:30,k%3?44+40*r():150,k%2?C.WR:C.WR2,0)}
  brgMinR('hive',g,gl);BRG.tris.hive=(g.d.length+gl.d.length)/30;return MESH.brgHive={body:g.upload(),glow:gl.upload()}}
// ---- the surface ring's roots: hanging from the lower rim toward the ground (the ring leans 20 degrees, so "down" is
// mostly back along its axis and a little toward local -y; only the lower rim has them, so none crosses the way in)
function brgRootMesh(){if(MESH.brgRoot)return MESH.brgRoot;const C=BRC,g=new GB(),gl=new GB(),r=brgRng('root'),PI=Math.PI;
  for(let k=0;k<13;k++){const a=PI+.25+(k+.5)/13*(PI-.5),big=k%3===1,L=(big?760:330)*(.75+.5*r()),b0=brgSkin(a,-.9,0),pts=[],N=big?14:9,sw=(r()-.5)*160,ph=r()*6;
    for(let i=0;i<=N;i++){const t=i/N;pts.push([b0[0]+Math.cos(a)*L*.16*t+sw*t*t+22*Math.sin(t*7+ph)*t,b0[1]-.34*L*t+Math.sin(a)*L*.1*t,b0[2]-.94*L*t+18*Math.sin(t*5+ph)*t])}
    brgTube(g,pts,t=>(big?17:9)*(1-t)+1,5,(t,i)=>brgShade(i%2?C.FL:C.FD,.9+.2*pfHash(Math.round(t*N),i,k)),.05);
    const e=pts[N];brgBlob(gl,e,big?10:6,big?14:8,big?10:6,4,6,C.GL,1,k,.1,[0,-.34,-.94]);
    if(big){const p=pts[6];brgBlob(g,[p[0],p[1],p[2]],24,34,24,5,7,(u,j,h)=>mixC(C.FL2,C.CH2,h),.08,k+9,.15,[0,-.34,-.94]);brgBlob(gl,[p[0],p[1]-13,p[2]-34],8,8,8,3,6,C.GP,1,k,0)}}
  brgMinR('root',g,gl);BRG.tris.root=(g.d.length+gl.d.length)/30;return MESH.brgRoot={body:g.upload(),glow:gl.upload()}}
// ---- the growth on a gate that is not yet the Brood's: vines round the steel ring (they turn with it), then flesh spreading
// in patches over the station's deck, sinew stays from ring to deck, three young hive masses budding where the grown ones
// will stand, their pods and their first tentacles. Built in the order it grows (every stage on all three sites at once), so
// drawing the first part of the buffer draws that stage. The vines keep to the outside of the ring: none inside 386 m.
function brgGrowMesh(){if(MESH.brgGrow)return MESH.brgGrow;const C=BRC,v=new GB(),g=new GB(),r=brgRng('grow'),PI=Math.PI;
  const sk=(a,ph,l)=>brgRP(Math.max(402,420+Math.cos(ph)*(29+l)),a,Math.sin(ph)*(29+l));
  for(let k=0;k<10;k++){const a0=k/10*TAU+r()*.5,span=1.2+r()*1.3,w=(k%2?1:-1)*(5+3*r()),pts=[],N=30;for(let i=0;i<=N;i++){const t=i/N;pts.push(sk(a0+span*t,w*span*t+k,8))}
    brgTube(v,pts,t=>14*Math.sin(t*PI)+2,5,(t,i)=>brgShade(i%2?C.FL:i===0?C.SN:C.FD,.95),.05);
    for(let i=5;i<N;i+=7){const p=pts[i];if(hyp(p[0],p[1])>425)brgBlob(v,p,15,15,15,3,6,i%2?C.GL:C.GP,1,i+k,.1)}}
  // flesh patches on both faces of the deck and the tiers, thickest near the three sites
  const hide=sd=>(u,j,h)=>brgShade(h>.8?C.CH3:h<.18?C.PT:mixC(C.FL,C.FL2,h),.95+.25*h);
  const sites=BRG_A.map(A=>({A,ct:[-Math.sin(A),Math.cos(A),0],cr:[Math.cos(A),Math.sin(A),0],sec:Math.abs(Math.sin(A))<.7}));
  for(let i=0;i<30;i++){const S0=sites[i%3],a=S0.A+(r()-.5)*(i<12?.9:2),rr=i%2?705+75*r():480+200*r(),inSec=Math.abs(Math.sin(a))<.7,zs=i%4===3?1:-1,h=rr>700?(inSec?40:13):inSec?clamp((rr-448)/252,0,1)*80+14:8,R0=38+40*r();
    brgBlob(g,brgRP(rr,a,zs*h),R0,R0*(1.3+r()),16+10*r(),5,9,hide(i),.1,i+50,.3,[-Math.sin(a),Math.cos(a),0]);
    if(i%3===0)brgBlob(g,brgRP(rr,a,zs*(h+15)),9,9,9,3,5,C.GL,1,i,0)}
  // stays from the ring out to the three sites
  for(const S0 of sites)for(let i=0;i<6;i++){const a=S0.A+(i-2.5)*.15,pts=[];for(let j=0;j<=6;j++){const t=j/6;pts.push(brgRP(452+200*t,a+(S0.A-a)*t*.5,-(100*t+36*Math.sin(t*PI))))}brgTube(g,pts,t=>7-3*Math.sin(t*PI),4,(t,i2)=>i2%2?C.SN:C.FL2,.05)}
  // the young masses: a banded body with two lobes and a lit vent, standing proud of the tiers on the approach side
  for(let m=0;m<3;m++){const S0=sites[m],c=brgRP(655,S0.A,-(S0.sec?92:50)),ct=S0.ct,cr=S0.cr;
    brgBlob(g,c,105,150,92,8,11,(u,j,h)=>{const band=Math.sin(u*PI*5+m)>.4;return brgShade(band?(h>.5?C.CH3:C.CH2):mixC(C.FL,C.FL2,h),.9+.2*h)},.06,m*7+3,.22,ct);
    for(const s of[-1,1]){const p=[c[0]+ct[0]*s*120-cr[0]*30,c[1]+ct[1]*s*120-cr[1]*30,c[2]+20];brgBlob(g,p,58,70,54,5,8,hide(m),.06,m*5+s+9,.22,ct)}
    brgTube(g,[[c[0],c[1],c[2]-70],[c[0],c[1],c[2]-104]],t=>32-9*t,7,C.CH,0);brgBlob(g,[c[0],c[1],c[2]-96],20,20,12,3,7,C.GL,1,m,.1)}
  // egg pods round each mass
  for(let m=0;m<3;m++){const S0=sites[m],c=brgRP(655,S0.A,-(S0.sec?92:50));for(let i=0;i<6;i++){const u=(i-2.5)*62,o=i%2?95:-85,p=[c[0]+S0.ct[0]*u+S0.cr[0]*o,c[1]+S0.ct[1]*u+S0.cr[1]*o,c[2]-52-20*r()],R0=20+8*r();
    brgBlob(g,p,R0,R0*1.45,R0,4,6,(u2,j,h)=>u2<.45?mixC(C.PT,C.SN,h):mixC(C.CH2,C.FL,h),u2=>u2<.45?.35:.06,i+m,.12,[0,0,-1]);brgBlob(g,[p[0],p[1],p[2]-R0*1.6],7,7,7,3,5,C.GL,1,i,0)}}
  // the first tentacles, feeling outward past the station's rim, and the first horn
  for(let m=0;m<3;m++){const S0=sites[m],A=S0.A,z0=-(S0.sec?92:50);for(const s of[-1,1]){const pts=[];for(let j=0;j<=12;j++){const t=j/12;pts.push(brgRP(660+330*t-90*t*t*t,A+s*(.14+.4*t+.25*t*t*t),z0-60*t-150*t*t+120*t*t*t*t+20*Math.sin(t*6+m)))}brgTube(g,pts,t=>17*(1-t)+1.2,5,(t,i2)=>brgShade(i2===0?C.SN:mixC(C.FL2,C.FD,t),1),.05)}
    {const pts=[];for(let j=0;j<=6;j++){const t=j/6;pts.push(brgRP(720+260*(t-.15*t*t),A,z0+20-130*t*t))}brgTube(g,pts,t=>20*Math.pow(1-t,.7)+.5,5,(t,i2)=>brgShade(mixC(C.BN,C.BT,clamp(t*1.2-.1,0,1)),i2%2?1:.85),.06)}}
  brgMinR('grow',v,g);BRG.tris.grow=(v.d.length+g.d.length)/30;return MESH.brgGrow={vine:v.upload(),body:g.upload()}}
// ---- drawing
const _brgT=[1,1,1],_brgE=[0,0,0],_brgQ=q0();
function brgGlowT(k){_brgT[0]=_brgT[1]=_brgT[2]=k;return _brgT}
function brgDrawRing(x,y,z,q,t){const R=brgRingMesh(),p=.5+.5*Math.sin(t*1.6);mModel(MM,x,y,z,q,1,1,1);_brgE[0]=.03*p;_brgE[1]=0;_brgE[2]=.045*p;drawMesh(R.body,MM,ONE3,_brgE);
  // the pulse runs round the ring through the sacs; the veins breathe with the body
  const C=R.cuts,n=C.length-2;for(let k=0;k<n;k++){const w=Math.sin(t*2.1-k/n*TAU*2);drawMeshRange(R.glow,MM,brgGlowT(.5+.75*Math.max(0,w)*Math.max(0,w)+.15*p),ZERO3,1,C[k],C[k+1]-C[k])}
  drawMeshRange(R.glow,MM,brgGlowT(.55+.6*p),ZERO3,1,C[n],C[n+1]-C[n]);
  const P=brgPetalMesh(),b=.5+.5*Math.sin(t*1.6-1.2);drawMesh(P.body,MM,ONE3,_brgE);drawMesh(P.glow,MM,brgGlowT(.55+.7*b),ZERO3)}
function brgDrawSpace(g,t){const n=g.n,R=g.ring;qLook(n.x,n.y,n.z,0,1,0,_brgQ);brgDrawRing(R.x,R.y,R.z,_brgQ,t);const H=brgHiveMesh(),b=.5+.5*Math.sin(t*.9+1),s=1+.006*Math.sin(t*.9);
  mModel(MM,R.x,R.y,R.z,_brgQ,s,s,s);_brgE[0]=.025*b;_brgE[1]=0;_brgE[2]=.04*b;drawMesh(H.body,MM,ONE3,_brgE);drawMesh(H.glow,MM,brgGlowT(.6+.55*b),ZERO3)}
function brgDrawSurf(g,t){const A=g.sax;qLook(A.x,A.y,A.z,0,1,0,_brgQ);brgDrawRing(0,PF.Y+PF.RING,0,_brgQ,t);const M=brgRootMesh(),b=.5+.5*Math.sin(t*1.1);mModel(MM,0,PF.Y+PF.RING,0,_brgQ,1,1,1);drawMesh(M.body,MM);drawMesh(M.glow,MM,brgGlowT(.6+.6*b),ZERO3)}
function brgDrawGrow(g,k,surf,t){const M=brgGrowMesh(),b=.5+.5*Math.sin(t*1.3),em=brgGlowT(1);_brgE[0]=.02*b;_brgE[1]=0;_brgE[2]=.03*b;
  const part=(m,f)=>{const c=Math.floor(m.n*clamp(f,0,1)/3)*3;if(c>0)drawMeshRange(m,MM,em,_brgE,1,0,c)};
  if(surf){const A=g.sax;qLook(A.x,A.y,A.z,0,1,0,_brgQ);qMul(_brgQ,qAxis(0,0,1,t*.1,_pfq2),_pfq);mModel(MM,0,PF.Y+PF.RING,0,_pfq,1,1,1);part(M.vine,k*2);return}
  const n=g.n,R=g.ring;qLook(n.x,n.y,n.z,0,1,0,_brgQ);qMul(_brgQ,qAxis(0,0,1,t*.08,_pfq2),_pfq);mModel(MM,R.x,R.y,R.z,_pfq,1,1,1);part(M.vine,k*2);mModel(MM,R.x,R.y,R.z,_brgQ,1,1,1);part(M.body,(k-.12)/.88)}
// the Brood's gate takes the place of the steel ring and the station: while it holds, the standard ring and station draw nothing
{const o=pfGateStation;pfGateStation=function(fac){if(BRG.on)return brgEmpty();return o.apply(this,arguments)}}
{const o=pfScene;pfScene=function(){let on=false,k=0;const gate=GEN.gate;try{if(W&&PLANETS[W.sid]){k=pfBroodGrow(W.sid);on=k>=1}}catch(e){}
  if(on){BRG.on=true;GEN.gate=brgEmpty()}let r;try{r=o.apply(this,arguments)}finally{BRG.on=false;GEN.gate=gate}
  try{if(k>0&&W&&PLANETS[W.sid]){const g=pfGeo(W.sid),surf=cam.y<PF.Y/2;if(surf?(pfSurf(W.sid)&&W.pfLook):(g.ring&&inView(g.ring.x,g.ring.y,g.ring.z,1400))){useMesh();if(on){if(surf)brgDrawSurf(g,W.t);else brgDrawSpace(g,W.t)}else brgDrawGrow(g,k,surf,W.t)}}}catch(e){frameErr('brood gate',e)}
  return r}}
// the HUD names it for what it is
{const o=pfRingMark;pfRingMark=function(c,R,label){try{if(W&&pfBroodGate(W.sid))label=String(label).replace('PLANETARY GATE','BROOD GATE').replace('EXIT RING','BROOD GATE')}catch(e){}return o.call(this,c,R,label)}}
// ---- the Brood gate's swarm (user, 24 Nov 2026: "Brood gates don't scan ... they will launch defense fighters at any power trying
// to go through" and "Brood swarm should go after any ship attempting to go through the gate from either side"). Any ship not of
// the Brood that comes near the ring from space, or near the exit ring from the planet, gets a swarm of its own (five for a pilot,
// three for anyone else; at most twelve of the gate's swarm out at once). The swarm hunts it, and follows it through the ring.
const BRS={near:2200,nearS:1700,again:120,cap:12,pilot:5,npc:3,hunt:90,follow:3};
function pfBroodSwarm(t,surf){if(NET.cl||!W||!t||!t.alive)return 0;const g=pfGeo(W.sid);if(!g)return 0;const out=W.ents.filter(e=>e.pfGate&&e.side==='brood'&&e.alive).length;let n=Math.min(t.isPlayer||t.rp?BRS.pilot:BRS.npc,BRS.cap-out);if(n<=0)return 0;
  t._brSw=W.t;const R=surf?g.sring:g.ring,A=surf?g.sax:{x:-g.n.x,y:-g.n.y,z:-g.n.z},l=hyp(A.z,A.x)||1,ux=-A.z/l,uz=A.x/l;
  for(let i=0;i<n;i++){const e=makeNPC('patrol','brood',i<2?'striker':'mite',Math.min(3,factionTier('brood')),{},'stock:brood'),a=i/n*TAU+rnd(-.3,.3),c=Math.cos(a)*600,s=Math.sin(a)*600;
    e.x=R.x+ux*c+A.x*120;e.y=R.y+s+A.y*120;e.z=R.z+uz*c+A.z*120;e.vx=A.x*120;e.vy=A.y*120;e.vz=A.z*120;qLook(A.x,A.y,A.z,0,1,0,e.q);if(surf)e._pfZ=1;
    e.ai.tgt=t;e.ai.hunt=t;e.ai.huntUntil=W.t+BRS.hunt;e.ai.retireAt=W.t+BRS.hunt+60;e.pfGate=1;W.ents.push(e);if(!MUTE)try{fxWarp(e,sideCol('brood'))}catch(err){}}
  if(t.isPlayer&&W===LW)feed(`⚠ A Brood swarm poured out of the ${PLANETS[W.sid].name} gate${surf?"'s exit ring":''} at you.`,'bad');
  else if(W===LW&&d3(t,W.player)<6000&&pfIn(t)===pfIn(W.player))feed(`The ${PLANETS[W.sid].name} Brood gate sent a swarm at a ${sideName(t.side)} ship.`,'warn');return n}
function pfBroodSwarmTick(){if(NET.cl||!W||!pfSurf(W.sid)||!pfBroodGate(W.sid))return;const g=pfGeo(W.sid);if(!g)return;
  for(const e of W.ents){if(e.type!=='ship'||!e.alive||e.side==='brood'||e.pfGate||e.role==='frigate')continue;if(e._brSw&&W.t-e._brSw<BRS.again)continue;
    const surf=pfIn(e);let near=false;if(surf){near=g.sring&&d3(e,g.sring)<BRS.nearS&&pfSAx(g,e).al<0}else if(g.ring){const n=g.n,al=(e.x-g.ring.x)*n.x+(e.y-g.ring.y)*n.y+(e.z-g.ring.z)*n.z;near=al<0&&al>-BRS.near&&d3(e,g.ring)<BRS.near+400}
    if(near)pfBroodSwarm(e,surf)}
  // the swarm follows its quarry through the ring, a few seconds behind
  for(const e of W.ents){if(!e.pfGate||e.side!=='brood'||!e.alive||!e.ai)continue;const t=e.ai.hunt;if(!t||!t.alive||!W.ents.includes(t)||pfIn(t)===pfIn(e)){e._brF=0;continue}
    if(!e._brF){e._brF=W.t+BRS.follow+rnd(0,2);continue}if(W.t<e._brF)continue;e._brF=0;if(pfIn(t))pfToSurf(e);else pfToSpace(e);e.ai.tgt=t;e.ai.huntUntil=W.t+60;try{pfMark(e,t)}catch(err){}}}
{const o=worldUpdate;worldUpdate=function(dt){const r=o.apply(this,arguments);try{if(W&&PLANETS[W.sid])pfBroodSwarmTick()}catch(e){frameErr('brood swarm',e)}return r}}
