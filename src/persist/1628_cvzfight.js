//@src persist/1628_cvzfight.js
// The corvette's rooms without flicker (Matt, 14 Dec 2026: "There's some flickering textures in the ten berths and captains
// rooms" and "some flickering texture along the ceiling of the corvette"). Persistent test copy only, graphics only. See
// "The corvette's bridge and upper deck stop flickering" in PLANETFALL_DESIGN.md.
// The cause: z-fighting. Many parts of the bridge (583_cvbridge.js) and the upper deck (1450_cvupdeck.js) share a face with
// the part they sit on, in the same plane (a door jamb against the partition's edge, the window sill and head on the wall's
// cut, the hatch shaft against the deck plates round it, bunk posts against the bunk's top and back, the bridge's hoop beams
// against the deckhead and walls), so the two faces took turns being drawn as you moved.
// The fix runs once on each built room mesh (it is cached), every line alike: every pair of faces that lie in one plane (within
// 2.2 mm), overlap and differ in colour is found, and the smaller of the two parts (the trim, the fitting) is moved 4.5 mm out
// along that face, so it sits proud of what it is mounted on. A part is one box, cylinder, sphere, ring or panel as it was drawn.
// A part pushed out two opposite ways along one line (a trim exactly as wide as what it sits on) grows 4.5 mm on each side
// instead. The pass repeats, up to six times, for parts a move brought into another plane, and a part moves at most twice
// each way. Nothing else moves. 4.5 mm stays clear of the rounding at the ship's distance from the system's centre.
const CVZF={eps:.0045,tol:.0022,max:2};
function cvZfFix(d,pid,used){used=used||new Map();const n=d.length/30|0;if(!n||!pid||pid.length!==n)return{pairs:0,moved:0};const fd=t=>pid[t],T=[];
  for(let t=0;t<n;t++){const i=t*30,ax=d[i],ay=d[i+1],az=d[i+2],ux=d[i+10]-ax,uy=d[i+11]-ay,uz=d[i+12]-az,vx=d[i+20]-ax,vy=d[i+21]-ay,vz=d[i+22]-az;let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz);
    if(l<1e-9){T.push(null);continue}nx/=l;ny/=l;nz/=l;const m=Math.abs(nx)>=Math.abs(ny)&&Math.abs(nx)>=Math.abs(nz)?0:Math.abs(ny)>=Math.abs(nz)?1:2,sg=[nx,ny,nz][m]<0?-1:1;
    T.push({t,n:[nx*sg,ny*sg,nz*sg],m,pd:(nx*ax+ny*ay+nz*az)*sg,ar:l/2,c:[d[i+6],d[i+7],d[i+8]],e:d[i+9]})}
  const gA=new Map();for(const q of T)if(q){const g=fd(q.t);gA.set(g,(gA.get(g)||0)+q.ar)}
  const B=new Map();for(const q of T)if(q){const k=Math.round(q.n[0]*50)+','+Math.round(q.n[1]*50)+','+Math.round(q.n[2]*50);let L=B.get(k);if(!L)B.set(k,L=[]);L.push(q)}
  const P=(t,j,a)=>d[t*30+j*10+a],ar2=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2};
  const clip=(S,C)=>{let out=S;const ca=ar2(C)>0?1:-1;for(let i=0;i<C.length&&out.length;i++){const a=C[i],b=C[(i+1)%C.length],inn=p=>ca*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))>=-1e-12,I=out;out=[];
    for(let j=0;j<I.length;j++){const p=I[j],q=I[(j+1)%I.length],pi=inn(p),qi=inn(q);if(pi)out.push(p);if(pi!==qi){const dx=q[0]-p[0],dy=q[1]-p[1],ex=b[0]-a[0],ey=b[1]-a[1],den=dx*ey-dy*ex;if(Math.abs(den)>1e-14){const s=((a[0]-p[0])*ey-(a[1]-p[1])*ex)/den;out.push([p[0]+dx*s,p[1]+dy*s])}}}}return out};
  const fights=[];
  for(const L of B.values()){L.sort((a,b)=>a.pd-b.pd);for(let i=0;i<L.length;i++){const a=L[i];for(let j=i+1;j<L.length&&L[j].pd-a.pd<CVZF.tol;j++){const b=L[j];
    if(Math.abs(a.c[0]-b.c[0])+Math.abs(a.c[1]-b.c[1])+Math.abs(a.c[2]-b.c[2])<.015&&Math.abs(a.e-b.e)<.02)continue;if(a.n[0]*b.n[0]+a.n[1]*b.n[1]+a.n[2]*b.n[2]<.9995)continue;
    let ok=true;for(let k=0;k<3&&ok;k++){if(k===a.m)continue;const a0=Math.min(P(a.t,0,k),P(a.t,1,k),P(a.t,2,k)),a1=Math.max(P(a.t,0,k),P(a.t,1,k),P(a.t,2,k)),b0=Math.min(P(b.t,0,k),P(b.t,1,k),P(b.t,2,k)),b1=Math.max(P(b.t,0,k),P(b.t,1,k),P(b.t,2,k));if(a1<b0-1e-4||b1<a0-1e-4)ok=false}if(!ok)continue;
    const ax=[0,1,2].filter(k=>k!==a.m),pr=(t,j)=>[P(t,j,ax[0]),P(t,j,ax[1])],o=clip([pr(a.t,0),pr(a.t,1),pr(a.t,2)],[pr(b.t,0),pr(b.t,1),pr(b.t,2)]);
    if(o.length<3||Math.abs(ar2(o))/Math.abs(a.n[a.m])<2e-4)continue;const ga=fd(a.t),gb=fd(b.t);if(ga!==gb)fights.push([a,b,ga,gb])}}}
  // the smaller part moves out along its own face (the face's stored normal points out of its part)
  // a part moves at most twice each way over all the passes, so it never walks step by step into another plane
  const mv=new Map(),dir=q=>{const i=q.t*30;let x=d[i+3],y=d[i+4],z=d[i+5];if(!(x||y||z)){x=q.n[0];y=q.n[1];z=q.n[2]}const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]},
    was=(g,v)=>(used.get(g)||[]).filter(w=>w[0]*v[0]+w[1]*v[1]+w[2]*v[2]>.98).length>=CVZF.max,
    add=(g,v)=>{let L=mv.get(g);if(!L)mv.set(g,L=[]);if(!L.some(w=>w[0]*v[0]+w[1]*v[1]+w[2]*v[2]>.98))L.push(v)};
  for(const[a,b,ga,gb]of fights){const sa=gA.get(ga),sb=gA.get(gb),A=sa<sb||(sa===sb&&ga>gb),c=A?[ga,a,gb,b]:[gb,b,ga,a],v0=dir(c[1]),v1=dir(c[3]);
    if(!was(c[0],v0))add(c[0],v0)}
  for(const[g,L]of mv){let U=used.get(g);if(!U)used.set(g,U=[]);for(const v of L)U.push(v)}
  // a part pushed out both ways along one line (a trim as wide as what it sits on) grows by the same amount on each side instead
  let moved=0;const off=new Map();for(const[g,L]of mv){let x=0,y=0,z=0;const ax=[];for(const v of L){if(L.some(w=>w!==v&&v[0]*w[0]+v[1]*w[1]+v[2]*w[2]<-.9)){if(!ax.some(w=>Math.abs(w[0]*v[0]+w[1]*v[1]+w[2]*v[2])>.9))ax.push(v);continue}x+=v[0];y+=v[1];z+=v[2]}
    if(x||y||z||ax.length){off.set(g,{t:[x*CVZF.eps,y*CVZF.eps,z*CVZF.eps],ax,lo:ax.map(()=>1e9),hi:ax.map(()=>-1e9)});moved++}}
  if(off.size){for(let t=0;t<n;t++){const o=off.get(fd(t));if(!o||!o.ax.length)continue;const i=t*30;for(let j=0;j<3;j++)o.ax.forEach((v,k)=>{const q=d[i+j*10]*v[0]+d[i+j*10+1]*v[1]+d[i+j*10+2]*v[2];if(q<o.lo[k])o.lo[k]=q;if(q>o.hi[k])o.hi[k]=q})}
    for(let t=0;t<n;t++){const o=off.get(fd(t));if(!o)continue;const i=t*30;for(let j=0;j<3;j++){let x=o.t[0],y=o.t[1],z=o.t[2];
      o.ax.forEach((v,k)=>{const h=(o.hi[k]-o.lo[k])/2;if(h<1e-4)return;const q=d[i+j*10]*v[0]+d[i+j*10+1]*v[1]+d[i+j*10+2]*v[2]-(o.hi[k]+o.lo[k])/2,s=q*CVZF.eps/h;x+=v[0]*s;y+=v[1]*s;z+=v[2]*s});
      d[i+j*10]+=x;d[i+j*10+1]+=y;d[i+j*10+2]+=z}}}
  return{pairs:fights.length,moved}}
// every corvette bridge mesh (both decks, every line) is cleaned as it is built
// While a room is built each drawn part gets a number (CVZF.pid, one per triangle); the deckhead cut at the hatch (cvUpCut)
// splits triangles, so it carries the numbers along.
{const W0=['box','cyl','sphere','torus','quad','tri'];for(const k of W0){const o=GB.prototype[k];GB.prototype[k]=function(){const Z=CVZF.rec;if(!Z||Z.g!==this)return o.apply(this,arguments);
    if(!Z.dp++)Z.p++;try{if(k==='tri')Z.pid.push(Z.p);return o.apply(this,arguments)}finally{Z.dp--}}}}
{const o=cvUpCut;cvUpCut=function(d){const Z=CVZF.rec;if(!Z||Z.pid.length!==d.length/30)return o.apply(this,arguments);const out=[],pid=[];
  for(let i=0;i<d.length;i+=30){const r=o.call(this,d.slice(i,i+30));for(let j=0;j<r.length;j++)out.push(r[j]);for(let j=0;j<r.length;j+=30)pid.push(Z.pid[i/30])}Z.pid=pid;return out}}
{const o=cvBrBuild;cvBrBuild=function(g){if(CVZF.off||CVZF.rec)return o.apply(this,arguments);const Z=CVZF.rec={g,p:0,dp:0,pid:[]};let T;
  try{T=o.apply(this,arguments)}finally{CVZF.rec=null}
  try{const t0=performance.now(),R=[],U=new Map();for(let k=0;k<6;k++){const r=cvZfFix(g.d,Z.pid,U);R.push(r.pairs);if(!r.moved)break}CVZF.last={pairs:R,ms:Math.round(performance.now()-t0)}}catch(e){console.error(e)}return T}}
