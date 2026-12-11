//@src persist/999_spitters.js
// ==== Brood spitter turrets (Matt, 11 Dec 2026: "The guns on Bloom nodes and Hive etc should look like spitters not like guns").
// Graphics only, the persistent test copy only. A Brood structure's live turret (a Bloom Node, the Hive, a Brood-held outpost) is
// drawn as a grown spitter instead of the powers' twin-barrel gun: a mound of flesh rooted to the hull with bone spurs and scutes,
// and on it a swollen pod under chitin plates, a venom sac at its back, and a puckered maw (a ring of lips and teeth round a lit
// throat) where the barrels were. The throat pulses. Its shots are spat globs with a dripping trail, not bolts.
// Nothing gameplay reads is touched: the same seats, scale, aim, counts, sub-targets, and the shots keep sty 'turret'.
// The mesh keeps drawTurret's contract: head pivot at the origin, +z the way it spits, the base rooted at about y = -13.
const SPIT={thr:14.8,key:'tur:spit'};
// a patch of a sphere (pole along the builder's local y): polar angle t0..t1, azimuth p0..p1
function spitPatch(g,r,t0,t1,p0,p1,nt,np,col,em){const P=(t,p)=>[Math.sin(t)*Math.cos(p)*r,Math.cos(t)*r,Math.sin(t)*Math.sin(p)*r];
  for(let i=0;i<nt;i++){const a=t0+(t1-t0)*i/nt,b=t0+(t1-t0)*(i+1)/nt;for(let j=0;j<np;j++){const u=p0+(p1-p0)*j/np,v=p0+(p1-p0)*(j+1)/np;g.quad(P(a,u),P(a,v),P(b,v),P(b,u),col,em,[0,0,0])}}return g}
function spitMesh(){if(MESH[SPIT.key])return MESH[SPIT.key];const P=mdlPal('brood'),BN=P.c[0],FL=P.c[1],DK=P.c[2],RD=P.c[3],GW=P.c[5],WN=P.c[6],BN2=scaleC(BN,.8),FL2=mixC(FL,RD,.45);
  const h=new GB(),b=new GB(),qz=qAxis(1,0,0,Math.PI/2,q0()),TOP=Math.PI*1.5;
  // ---- the head. Built along the maw's axis (the builder's y turned onto +z), so "top" is azimuth 3pi/2
  // the pod: dark flesh, swollen, a little longer than it is wide
  h.set(0,0,-.5,qz,1,1.18,.96).sphere(8.4,7,12,FL);
  // the lit seams under the plates, then three overlapping chitin plates over the back (the gaps between them glow)
  spitPatch(h.set(0,0,-.5,qz,1,1.18,.96),8.75,.8,2.55,TOP-.95,TOP+.95,6,6,GW,.8);
  {const pl=[[.62,1.2,9.75,1.22],[1.3,1.84,9.95,1.3],[1.94,2.62,9.6,1.12]];
    for(let i=0;i<pl.length;i++){const[t0,t1,r,w]=pl[i];for(const sgn of[-1,1]){const p0=sgn<0?TOP-w:TOP+.05,p1=sgn<0?TOP-.05:TOP+w;spitPatch(h.set(0,0,-.5,qz,1,1.18,.96),r,t0,t1,p0,p1,3,4,i%2?BN2:BN,0);
      // the plate's skirt, so it reads as a thick shell and not a sheet
      spitPatch(h.set(0,0,-.5,qz,1,1.18,.96),r-.5,t0-.03,t1+.03,sgn<0?p0-.05:p1-.02,sgn<0?p0+.02:p1+.05,3,1,DK,0)}}
    // a ridge of short bone spines along the crest
    for(const[z,l]of[[4.6,3.6],[.2,4.6],[-4.4,4],[-8,3]])h.set(0,8.6+l*.42-Math.abs(z)*.22,z,qAxis(1,0,0,-.35,q0())).cyl(1.05,.08,l,5,BN)}
  // veins down each flank and lit blisters low on the pod
  for(const p of[.12,Math.PI-.12])spitPatch(h.set(0,0,-.5,qz,1,1.18,.96),8.55,.75,2.5,p-.07,p+.07,6,1,GW,.7);
  for(const[x,y,z,r]of[[7.2,-2.6,2.4,1.9],[-7.4,-1.8,-1.6,2.1],[6.6,-3.4,-4.6,1.6],[-6.4,-4.2,3.4,1.5],[7.6,1.2,-2.2,1.3],[-7.5,1.6,2.6,1.2],[2.6,-7,-2,1.7],[-3,-6.8,1.5,1.4]])h.set(x,y,z).sphere(r,4,6,WN,.75);
  // the venom sac at the back, ribbed with bone
  h.set(0,-.4,-10.4,q0(),1,.92,1).sphere(5.2,5,8,mixC(GW,FL,.25),.6);
  for(const a of[-.9,0,.9])h.set(Math.sin(a)*4.6,3.1,-11.2,qAxis(0,0,1,-a*.8,qAxis(1,0,0,-1.25,q0()))).cyl(.9,.1,6.4,4,BN);
  // the neck and the maw: a muscular collar, a ring of seven swollen lips puckered round the throat, a tooth between each pair
  h.set(0,0,8.2,qz).cyl(8.3,6.3,3.6,10,FL2,0,false);h.set(0,0,10.9,qz).cyl(6.3,5.3,2.2,10,RD,0,false);
  h.set(0,0,11.6,qz).cyl(5,5,.6,10,DK);h.set(0,0,12.5,qz).cyl(3.7,3.7,.5,10,GW,.95);h.set(0,0,12.95,qz).cyl(1.9,1.9,.5,8,WN,1);
  for(let i=0;i<7;i++){const a=i/7*TAU+.2,c=Math.cos(a),s=Math.sin(a),qa=qAxis(-s,c,0,-.5,q0());
    h.set(c*4.7,s*4.7,13.2,qa,1,1,1.55).sphere(2.2,4,6,i%2?RD:mixC(RD,[.75,.42,.46],.5));
    const a2=a+TAU/14,c2=Math.cos(a2),s2=Math.sin(a2);h.set(c2*5.5,s2*5.5,14.8,qMul(qAxis(-s2,c2,0,-.42,q0()),qz,q0())).cyl(.8,.06,4.6,4,BN)}
  // ---- the base: a mound of flesh (the upper half of a ball, so nothing hangs below the mount), a puckered socket the pod
  // turns in, bone spurs leaning out, scutes between them, lit blisters, and roots that run down into the hull
  spitPatch(b.set(0,-13.6,0,q0(),1,.66,1),13,0,Math.PI/2,0,TAU,4,12,FL);spitPatch(b.set(0,-13.6,0,q0(),1,.42,1),13,Math.PI/2,Math.PI,0,TAU,3,12,scaleC(FL,.8));
  b.set(0,-7.2,0).torus(8.3,1.7,10,5,RD,0,true);
  for(let i=0;i<6;i++){const a=i/6*TAU+.26,c=Math.cos(a),s=Math.sin(a);
    b.set(c*11.6,-9.6,s*11.6,qAxis(s,0,-c,.5,q0())).cyl(1.7,.1,8,5,BN);
    spitPatch(b.set(0,-13.6,0,qAxis(0,1,0,-(a+TAU/12),q0()),1,.66,1),13.5,.62,1.32,-.3,.3,2,3,i%2?BN2:BN,0);
    if(i%2===0)b.set(Math.cos(a+.5)*9.6,-9.2,Math.sin(a+.5)*9.6).sphere(1.6,4,6,WN,.75);
    const a3=a+.2,c3=Math.cos(a3),s3=Math.sin(a3),RC=i%2?FL:FL2;b.set(c3*12.6,-14.6,s3*12.6,qAxis(s3,0,-c3,1.8,q0())).cyl(2.1,1.3,5.6,5,RC,0,false);b.set(c3*16,-17.4,s3*16,qAxis(s3,0,-c3,2.6,q0())).cyl(1.3,.15,5.4,5,RC,0,false)}
  return MESH[SPIT.key]={head:h.upload(),base:b.upload(),spit:1}}
{const o=turretMesh;turretMesh=function(fac){if(fac==='brood'){try{return spitMesh()}catch(e){}}return o.apply(this,arguments)}}
// the throat's pulse: each spitter drawn this frame leaves its throat's place here; the glow is drawn with the other sprites
const _spitG=[];
{const o=drawTurret;drawTurret=function(TM,x,y,z,nx,ny,nz,aim,s,tint){if(TM&&TM.spit&&tint===ONE3&&_spitG.length<96){const l=Math.hypot(aim.x,aim.y,aim.z)||1,k=SPIT.thr*s/l;_spitG.push(x+aim.x*k,y+aim.y*k,z+aim.z*k,s)}return o.apply(this,arguments)}}
{const o=gateFx;gateFx=function(t){if(_spitG.length){const c=rgb(sideCol('brood')),hot=mixC(c,[1,1,.7],.5);
    for(let i=0;i<_spitG.length;i+=4){const x=_spitG[i],y=_spitG[i+1],z=_spitG[i+2],s=_spitG[i+3],k=.5+.5*Math.sin(t*2.6+x*.013+z*.017);
      sprite(x,y,z,s*(6+3*k),c,.16+.3*k);sprite(x,y,z,s*(2.4+1.2*k),hot,.3+.45*k)}_spitG.length=0}return o.apply(this,arguments)}}
// ---- the spit: a Brood structure's turret shot is drawn as a wobbling glob with a dripping trail in place of a bolt
let _spitB=null;
{const o=gfxShotPos;gfxShotPos=function(b){_spitB=b&&b.sty==='turret'&&b.side==='brood'?b:null;return o.apply(this,arguments)}}
{const o=bolt;bolt=function(x1,y1,z1,x2,y2,z2,w,c,a){const b=_spitB;if(!b)return o.apply(this,arguments);_spitB=null;
    let dx=x1-x2,dy=y1-y2,dz=z1-z2;const L=Math.hypot(dx,dy,dz)||1;dx/=L;dy/=L;dz/=L;
    // two directions across the flight, and a phase of the shot's own so no two globs wobble together
    let sx=dy*cZ.z-dz*cZ.y,sy=dz*cZ.x-dx*cZ.z,sz=dx*cZ.y-dy*cZ.x;let sl=Math.hypot(sx,sy,sz);if(sl<.05){sx=dz;sy=0;sz=-dx;sl=Math.hypot(sx,sy,sz)||1}sx/=sl;sy/=sl;sz/=sl;
    const tx=dy*sz-dz*sy,ty=dz*sx-dx*sz,tz=dx*sy-dy*sx,ph=(b.vx*.37+b.vy*.61+b.vz*.83)%TAU,t=W.t,R=w*1.9,far=Math.min(1,L/26);
    const G1=mixC(c,[.8,1,.2],.55),G2=mixC(c,[1,1,.55],.6),G0=scaleC(c,.9);
    // the trail first: droplets that fall behind, swing off the line, shrink and fade
    for(let i=1;i<=7;i++){const f=i/7,d=L*1.7*f*f*far+R*.5*f,wb=Math.sin(t*9+ph+i*1.7)*R*.55*f,wc=Math.cos(t*7+ph*1.3+i*2.3)*R*.55*f;
      sprite(x2+dx*d+sx*wb+tx*wc,y2+dy*d+sy*wb+ty*wc,z2+dz*d+sz*wb+tz*wc,R*(.85-.6*f)*(1+.25*Math.sin(t*14+i+ph)),i%2?G1:G0,(.8-.6*f)*a)}
    // the glob: a soft halo, three lobes that roll round the middle, a bright core
    sprite(x2,y2,z2,R*2.3,G0,.3*a);
    for(let i=0;i<3;i++){const an=t*6+ph+i*TAU/3,r=R*.42,ca=Math.cos(an)*r,sa=Math.sin(an)*r*.8,st=Math.sin(t*5+ph+i)*R*.25;
      sprite(x2+sx*ca+tx*sa+dx*st,y2+sy*ca+ty*sa+dy*st,z2+sz*ca+tz*sa+dz*st,R*(.95+.18*Math.sin(t*11+i*2+ph)),G1,.7*a)}
    sprite(x2,y2,z2,R*.75,G2,.8*a);sprite(x2,y2,z2,R*.3,[1,1,.85],.55*a)}}
