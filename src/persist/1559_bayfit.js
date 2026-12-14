//@src persist/1559_bayfit.js
// ============================================================ capital bays fit their hulls (Matt, 14 Dec 2026; persistent galaxy only, looks only)
// Matt: "Make the bays on the capital ships fit their hulls, I'm not worried about clipping on them. The stations are where most
// of the docking takes place." 1355_baypass.js made every capital bay 1.45 times larger (carriers up to 2) so a corvette's wings
// would clear the frame; on many hulls the frame then hung past the hull's edge (a Freehold Escort's spine, a Halcyon carrier's
// bow, the Peregrine's stern) or stood off a sloping face on a long skirt, and Ostrova's halo ring (1.22 times the mouth's width,
// as a circle) stood far outside every Ostrova hull.
// Now each capital bay is fitted to the face it sits on, once per model: the hull under the bay is rasterised into a height map
// (model units, along the bay's way out), and the bay takes the largest size, up to 1355's, at which every point of its whole
// frame (collar, lamps, pylons, the bay number) lies over hull, with the hull under it no deeper from its highest to its lowest
// point than the mouth's height (so no long skirt standing off a sloping face). A bay may slide up to one mouth-height off its old
// centre to find a better seat (a bay alone on its face, along its length up to 1.2 mouth-widths), never overlaps another bay on
// the same face, and mirror twins either side of the keel keep the same size, mirrored. A face too small for any of that keeps
// 0.5 of 1355's size. Fitted sizes (of 1355's) are in each spec's 'fit'.
// Ostrova capital bays get their halo as an ellipse round the frame instead of a circle (stations keep theirs). Stations',
// depots' and outposts' bays, the Brood's membranes, docking rules and timings are unchanged; the docking point follows the
// bay as before (646_baydock.js).
const BFIT={min:.3,floor:.5,step:.05,slide:1,slideW:1.2,skirt:1,res:48,cache:{}};
BAY.sty.ostcap=BAY.sty.ostrova;
// the points of a bay's frame as drawn (1355 included), in the bay's plane: x along its right, y along its up
function bfitPts(sty,w,h){const S=sty==='ostcap'?'ostrova':sty,t=h*(S==='varkesh'?.42:S==='ostrova'?.2:.3),f2=S==='halcyon'?2.1:S==='varkesh'?1.25:1.45,O=bayGrow(bayOutline(S,w,h),t*f2),P=[[0,0]];
  for(let i=0;i<O.length;i++){const a=O[i],b=O[(i+1)%O.length];P.push(a,[(a[0]+b[0])/2,(a[1]+b[1])/2],[a[0]*.5,a[1]*.5])}
  if(sty==='ostcap'){const R=bfitRing(w,h);for(let i=0;i<16;i++){const a=i/16*TAU;P.push([Math.cos(a)*(R.x+h*.05),h*.1+Math.sin(a)*(R.y+h*.05)])}for(const s of[-1,1])for(const y of[-.35,.15])P.push([s*(w+h*.73),y*h])}
  return P}
// the halo of an Ostrova capital bay: an ellipse just outside the frame
function bfitRing(w,h){return{x:w+h*.32,y:h*1.2}}
// the hull under a bay, as a height map: for each cell the highest hull surface along the bay's way out (z, model units, from the
// spec's centre), or -1e9 where no hull lies under it within a model unit
function bfitMap(mk,o,n,u,r,G,N){const M=MDL.i[mk],P=new Int16Array(MDL.b,M.o,M.n*9),k=(M.k==='ship'?1:(M.h||1))/32767,c=M.k==='ship'?[0,0,0]:(M.c||[0,0,0]),Z=new Float32Array(N*N).fill(-1e9),cs=2*G/N,V=[[0,0,0],[0,0,0],[0,0,0]];
  for(let t=0;t<M.n;t++){let bx0=1e9,bx1=-1e9,by0=1e9,by1=-1e9;
    for(let j=0;j<3;j++){const q=t*9+j*3,x=P[q]*k+c[0]-o[0],y=P[q+1]*k+c[1]-o[1],z=P[q+2]*k+c[2]-o[2],v=V[j];v[0]=(x*r[0]+y*r[1]+z*r[2]+G)/cs;v[1]=(x*u[0]+y*u[1]+z*u[2]+G)/cs;v[2]=x*n[0]+y*n[1]+z*n[2];
      if(v[0]<bx0)bx0=v[0];if(v[0]>bx1)bx1=v[0];if(v[1]<by0)by0=v[1];if(v[1]>by1)by1=v[1]}
    if(bx1<0||by1<0||bx0>N||by0>N)continue;const A=V[0],B=V[1],C=V[2],den=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1]);if(Math.abs(den)<1e-12)continue;
    for(let iy=Math.max(0,Math.floor(by0)),y1=Math.min(N-1,Math.ceil(by1));iy<=y1;iy++)for(let ix=Math.max(0,Math.floor(bx0)),x1=Math.min(N-1,Math.ceil(bx1));ix<=x1;ix++){const px=ix+.5,py=iy+.5,
      l1=((B[1]-C[1])*(px-C[0])+(C[0]-B[0])*(py-C[1]))/den,l2=((C[1]-A[1])*(px-C[0])+(A[0]-C[0])*(py-C[1]))/den,l3=1-l1-l2;if(l1<-1e-6||l2<-1e-6||l3<-1e-6)continue;
      const z=l1*A[2]+l2*B[2]+l3*C[2];if(z<1&&z>Z[iy*N+ix])Z[iy*N+ix]=z}}
  return Z}
// fit a model's bays (1355's specs) to its hull
function bfitSpecs(mk,L,sty){const out=[],placed=[];
  for(const sp of L){const n=sp.n,u=sp.u,r=bayCross(u,n),D=sp.h*BFIT.slide,alone=!L.some(q=>q!==sp&&Math.abs(q.n[0]-sp.n[0])+Math.abs(q.n[1]-sp.n[1])+Math.abs(q.n[2]-sp.n[2])<.1),DW=alone?Math.max(D,sp.w*BFIT.slideW):D,P1=bfitPts(sty,sp.w,sp.h);let ex=0;for(const p of P1)ex=Math.max(ex,Math.abs(p[0]),Math.abs(p[1]));
    const G=ex+DW+.01,N=BFIT.res*2,Z=bfitMap(mk,sp.o,n,u,r,G,N),cs=2*G/N,at=(x,y)=>{const ix=Math.floor((x+G)/cs),iy=Math.floor((y+G)/cs);return ix<0||iy<0||ix>=N||iy>=N?-1e9:Z[iy*N+ix]};
    let best=null;
    for(let s=1;s>=BFIT.min-1e-9&&!best;s-=BFIT.step){const w=sp.w*s,h=sp.h*s,P=bfitPts(sty,w,h);let xe=0,ye=0;for(const p of P){xe=Math.max(xe,Math.abs(p[0]));ye=Math.max(ye,Math.abs(p[1]))}
      const C=[];for(let i=-6;i<=6;i++)for(let j=-3;j<=3;j++)C.push([i*DW/6,j*D/3]);C.sort((a,b)=>Math.hypot(a[0],a[1])-Math.hypot(b[0],b[1]));
      for(const[a,b]of C){let lo=1e9,hi=-1e9,ok=true;for(const p of P){const z=at(p[0]+a,p[1]+b);if(z<-1e8){ok=false;break}if(z<lo)lo=z;if(z>hi)hi=z}
        if(!ok||hi-lo>h*BFIT.skirt)continue;
        const c=[sp.o[0]+r[0]*a+u[0]*b,sp.o[1]+r[1]*a+u[1]*b,sp.o[2]+r[2]*a+u[2]*b];
        if(placed.some(q=>Math.abs(q.n[0]-n[0])+Math.abs(q.n[1]-n[1])+Math.abs(q.n[2]-n[2])<.1&&(()=>{const v=[c[0]-q.c[0],c[1]-q.c[1],c[2]-q.c[2]];return Math.abs(v[0]*r[0]+v[1]*r[1]+v[2]*r[2])<xe+q.xe&&Math.abs(v[0]*u[0]+v[1]*u[1]+v[2]*u[2])<ye+q.ye})()))continue;
        best={s,c,xe,ye};break}}
    if(!best){const s=BFIT.floor,P=bfitPts(sty,sp.w*s,sp.h*s);let xe=0,ye=0;for(const p of P){xe=Math.max(xe,Math.abs(p[0]));ye=Math.max(ye,Math.abs(p[1]))}best={s,c:sp.o.slice(),xe,ye,fb:1}}
    placed.push({n,c:best.c,xe:best.xe,ye:best.ye});
    out.push(Object.assign({},sp,{o:best.c,w:sp.w*best.s,h:sp.h*best.s,d:sp.d*Math.max(.7,best.s),fit:+best.s.toFixed(2),fb:best.fb||0}))}
  // mirror twins (the same bay on either side of the keel) take the smaller fit, mirrored
  for(let i=0;i<out.length;i++)for(let j=i+1;j<out.length;j++){const A=L[i],B=L[j];if(Math.abs(A.o[0]+B.o[0])>.02||Math.abs(A.o[1]-B.o[1])>.02||Math.abs(A.o[2]-B.o[2])>.02||Math.abs(A.n[0]+B.n[0])>.05||Math.abs(A.n[1]-B.n[1])>.05||Math.abs(A.n[2]-B.n[2])>.05||Math.abs(A.o[0])<.01)continue;
    const[s,d]=out[i].fit<=out[j].fit?[out[i],out[j]]:[out[j],out[i]],src=s===out[i]?A:B,dst=s===out[i]?B:A;d.o=[-s.o[0],s.o[1],s.o[2]];d.w=dst.w/src.w*s.w;d.h=dst.h/src.h*s.h;d.d=s.d;d.fit=s.fit}
  out._bps=1;out._fit=1;return out}
// the capitals' bays, fitted (after 1355's sizes; the Brood's membranes are left as they are)
{const o=baySpecs;baySpecs=function(mk,e){const L=o.apply(this,arguments);if(!L||!L.length||L._fit||e&&e.side==='brood')return L;let sty='free';try{sty=bayStyOf(e&&e.side==='pirate'?'pirate':e&&e.fac)}catch(x){}
  if(sty==='ostrova')sty='ostcap';const key=mk+':'+sty;let R=BFIT.cache[key];
  if(!R){try{R=bfitSpecs(mk,L,sty)}catch(x){console.error(x);R=L}BFIT.cache[key]=R;if(BAY.seat)delete BAY.seat[mk]}
  return R}}
// an Ostrova capital's bays draw as 'ostcap': Ostrova's bay in every way but the halo
{const o=bayDescs;bayDescs=function(E){const D=o.apply(this,arguments);try{if(D&&D.length&&!D._ostc&&E&&E.type==='ship'&&E.role==='frigate'){for(const b of D)if(b.sty==='ostrova')b.sty='ostcap';D._ostc=1}}catch(e){}return D}}
{const o=bayOutline;bayOutline=function(sty){if(sty==='ostcap')arguments[0]='ostrova';return o.apply(this,arguments)}}
{const o=bayPal;bayPal=function(sty){if(sty==='ostcap')arguments[0]='ostrova';return o.apply(this,arguments)}}
{const o=bayMouthMesh;bayMouthMesh=function(sty){if(sty==='ostcap')arguments[0]='ostrova';return o.apply(this,arguments)}}
{const o=bayInteriorMesh;bayInteriorMesh=function(sty){if(sty==='ostcap')arguments[0]='ostrova';return o.apply(this,arguments)}}
// the parked craft in the hangar is drawn as the line's own fighter
{const o=shipMesh;shipMesh=function(fac){if(fac==='ostcap')arguments[0]='ostrova';return o.apply(this,arguments)}}
// the frame: built as Ostrova's, its halo drawn as an ellipse round the frame, cached under its own key so stations' frames of the
// same size keep their ring
{const o=bayFrameMesh;bayFrameMesh=function(sty,w,h,zb){if(sty!=='ostcap')return o.apply(this,arguments);const tail=Math.round(w*8)+'_'+Math.round(h*8)+'_'+Math.round(zb*8),key='byfC'+tail;if(MESH[key])return MESH[key];
  const ks=['byfostrova'+tail,'byf2ostrova'+tail],sv=ks.map(k=>MESH[k]),R0=1.22*Math.max(w,h),Rg=bfitRing(w,h),tor=GB.prototype.torus;let m;
  for(const k of ks)delete MESH[k];
  GB.prototype.torus=function(R){if(Math.abs(R-R0)<1e-6&&this.T){this.T.sx=Rg.x/R;this.T.sz=Rg.y/R;this.T.sy=1}return tor.apply(this,arguments)};
  try{m=o.call(this,'ostrova',w,h,zb)}finally{GB.prototype.torus=tor;ks.forEach((k,i)=>{if(sv[i])MESH[k]=sv[i];else delete MESH[k]})}
  return MESH[key]=m}}
