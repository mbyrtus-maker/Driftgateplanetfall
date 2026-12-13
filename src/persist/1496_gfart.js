//@src persist/1496_gfart.js
// ============================================================ Gas fields in flight: the art (graphics only, 13 Dec 2026)
// A deep-space gas field (the rules are in 1493_gasfields.js: S.gf[sid], or gfIn(sid)) is drawn as a slowly turning cloud:
// a few curling arms of big soft puffs, a faint veil that fills the field out to its radius, soft strands along the arms
// and small bright knots. Everything is additive billboards through the game's own sprite batch (PB), drawn inside the
// flight pass by a layer on gateFx, so it costs no new program or buffer. Each field's layout is worked out once from
// its id and kept; a frame allocates nothing.
//  - Tint: every puff belongs to one of the field's gases (ITEMS[k].col) and fades with that gas (m[k]/m0[k]), and the
//    whole cloud thins as the field is worked out (sum(m)/sum(m0)): fewer puffs, fainter, a little smaller.
//  - From far off (several km) only the big puffs and a broad halo are drawn, brightened with distance so a pilot can find it; strands and knots
//    join as you close.
//  - From inside, a puff fades as the camera nears it, so the gas stands around the ship as walls and wisps and never as
//    a flat fog over ships, rocks or the HUD; fine motes drift past the canopy.
//  - A ship that is siphoning (e.gfOn) pulls faint motes of gas in toward its hull.
const GFA={arms:6,perArm:8,core:6,veil:10,wisp:72,knot:44,mote:130,spin:.005,far:30000};
const GFA_K=new Map();
const _gfaC=[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]],_gfaH=[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]],_gfaF=[0,0,0,0,0],_gfaT=[0,0,0],_gfaW=[1,1,1];
let GFA_M=null,GFA_MS=0;
function gfaHash(v){const s=String(v);let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function gfaRng(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gfaFields(sid){try{if(typeof gfIn==='function')return gfIn(sid)||[]}catch(e){}return(S&&S.gf&&S.gf[sid])||[]}
function gfaFull(f){let a=0,b=0;const m=f.m||{},m0=f.m0||m;for(const k in m0){a+=Math.max(0,m[k]||0);b+=Math.max(0,m0[k]||0)}return b>0?clamp(a/b,0,1):1}
// a field's layout, in units of its radius: sprites are rows of 8 (x,y,z,size,alpha,gas,thin,phase), strands rows of 11
// (x,y,z, half-length vector, width, alpha, gas, thin, phase). "thin" is the fullness below which the row is gone.
function gfaBuild(f){
  const R=gfaRng(gfaHash(f.id)^0x5bd1e995),m0=f.m0||f.m||{};let keys=Object.keys(m0).filter(k=>m0[k]>0).sort((a,b)=>m0[b]-m0[a]).slice(0,5);if(!keys.length)keys=['hy'];
  let tw=0;for(const k of keys)tw+=m0[k]||1;const wt=keys.map(k=>(m0[k]||1)/tw);
  const wpick=()=>{let u=R();for(let i=0;i<wt.length;i++){u-=wt[i];if(u<=0)return i}return 0};
  const nA=GFA.arms,arm=[];
  for(let a=0;a<nA;a++){
    // an arm leaves the middle along d (the cloud is flattened to about half its width) and curls on two sines
    let dx=R()*2-1,dy=(R()*2-1)*.5,dz=R()*2-1,l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;
    let px=dy*0-dz*1,py=dz*0-dx*0,pz=dx*1-dy*0;if(Math.hypot(px,py,pz)<.2){px=1;py=0;pz=0}l=Math.hypot(px,py,pz);px/=l;py/=l;pz/=l;
    const qx=dy*pz-dz*py,qy=dz*px-dx*pz,qz=dx*py-dy*px;
    arm.push({dx,dy,dz,px,py,pz,qx,qy,qz,len:.72+R()*.32,f1:1.8+R()*1.6,f2:1.2+R()*1.4,h1:R()*6.28,h2:R()*6.28,c1:.22+R()*.14,c2:.1+R()*.12,g:a<keys.length&&wt[a]>.1?a:wpick()})}
  const _p=[0,0,0],at=(A,s)=>{const r=(.2+.76*s)*A.len,u=Math.sin(s*A.f1*1.6+A.h1)*A.c1*s,v=Math.sin(s*A.f2*1.6+A.h2)*A.c2*s;_p[0]=A.dx*r+A.px*u+A.qx*v;_p[1]=A.dy*r+A.py*u+A.qy*v;_p[2]=A.dz*r+A.pz*u+A.qz*v;return _p};
  const gasOf=A=>R()<.68?A.g:wpick();
  const nBig=GFA.core+GFA.veil+nA*GFA.perArm,big=new Float32Array(nBig*8);let n=0;
  const put=(B,i,x,y,z,s,a,g,th)=>{const o=i*8;B[o]=x;B[o+1]=y;B[o+2]=z;B[o+3]=s;B[o+4]=a;B[o+5]=g;B[o+6]=th;B[o+7]=R()*6.28};
  for(let i=0;i<GFA.core;i++){const r=.05+R()*.2,th=R()*6.28,y=(R()*2-1)*.1;put(big,n++,Math.cos(th)*r,y,Math.sin(th)*r,.3+R()*.2,.02+R()*.012,wpick(),0)}
  for(let i=0;i<GFA.veil;i++){let x=R()*2-1,y=(R()*2-1)*.55,z=R()*2-1,l=Math.hypot(x,y,z)||1;const r=.4+R()*.45;put(big,n++,x/l*r,y/l*r,z/l*r,.4+R()*.22,.04+R()*.025,wpick(),R()*.55)}
  for(const A of arm)for(let j=0;j<GFA.perArm;j++){const s=(j+R()*.6)/GFA.perArm,p=at(A,s),k=.07;
    put(big,n++,p[0]+(R()*2-1)*k,p[1]+(R()*2-1)*k*.6,p[2]+(R()*2-1)*k,(.34-.16*s)*(.75+R()*.5),(.012+.066*Math.pow(Math.sin(s*3.1416),1.5))*(.75+R()*.5),gasOf(A),s>.25?(s-.25)*.9+R()*.15:0)}
  const wisp=new Float32Array(GFA.wisp*11);
  for(let i=0;i<GFA.wisp;i++){const A=arm[i%nA],s=.08+R()*.92,p=at(A,s),x=p[0],y=p[1],z=p[2],q=at(A,Math.min(1,s+.06));
    // a strand lies roughly along its arm, thrown a little off it
    let tx=q[0]-x+(R()*2-1)*.03,ty=q[1]-y+(R()*2-1)*.02,tz=q[2]-z+(R()*2-1)*.03,l=Math.hypot(tx,ty,tz)||1;const hl=.05+R()*.11,j=.05+.1*s,o=i*11;
    wisp[o]=x+(R()*2-1)*j;wisp[o+1]=y+(R()*2-1)*j*.6;wisp[o+2]=z+(R()*2-1)*j;wisp[o+3]=tx/l*hl;wisp[o+4]=ty/l*hl;wisp[o+5]=tz/l*hl;wisp[o+6]=.012+R()*.024;wisp[o+7]=.05+R()*.06;wisp[o+8]=gasOf(A);wisp[o+9]=R()*.8;wisp[o+10]=R()*6.28}
  const knot=new Float32Array(GFA.knot*8);
  for(let i=0;i<GFA.knot;i++){const A=arm[i%nA],s=.05+R()*.9,p=at(A,s),j=.04+.05*s;put(knot,i,p[0]+(R()*2-1)*j,p[1]+(R()*2-1)*j*.6,p[2]+(R()*2-1)*j,.018+R()*.03,.12+R()*.14,gasOf(A),R()*.75)}
  // the cloud's own frame: a tilted axis it turns about
  let ux=(R()*2-1)*.35,uy=1,uz=(R()*2-1)*.35,l=Math.hypot(ux,uy,uz);ux/=l;uy/=l;uz/=l;let ax=uy,ay=-ux,az=0;l=Math.hypot(ax,ay,az)||1;ax/=l;ay/=l;az/=l;
  return{id:f.id,r:f.r,sig:keys.join(','),keys,big,nBig,wisp,knot,U:[ux,uy,uz],A:[ax,ay,az],B:[uy*az-uz*ay,uz*ax-ux*az,ux*ay-uy*ax],ph:R()*6.28,dir:R()<.5?-1:1}}
function gfaGet(f){const m0=f.m0||f.m||{};let c=GFA_K.get(f.id);
  if(!c||c.r!==f.r||c.n0!==Object.keys(m0).length){if(GFA_K.size>48)GFA_K.clear();c=gfaBuild(f);c.n0=Object.keys(m0).length;GFA_K.set(f.id,c)}return c}
// this frame's colours for a field: each gas's tint (deepened for the big puffs, lifted toward white for knots), how much
// of that gas is left (the puffs' tint is kept deep, so puffs piled along the line of sight stay the gas's colour and do not burn out to white), and the field's mean tint (_gfaT)
function gfaTints(f,c){const m=f.m||{},m0=f.m0||m;let tr=0,tg=0,tb=0,tw=0;
  for(let i=0;i<c.keys.length;i++){const k=c.keys[i],it=ITEMS[k],b=it&&it.col?rgb(it.col):_gfaW,C=_gfaC[i],H=_gfaH[i],fr=m0[k]>0?clamp((m[k]||0)/m0[k],0,1):1;
    C[0]=b[0]*b[0]*(.5+.5*b[0])*1.15;C[1]=b[1]*b[1]*(.5+.5*b[1])*1.15;C[2]=b[2]*b[2]*(.5+.5*b[2])*1.15;H[0]=.5+.5*b[0];H[1]=.5+.5*b[1];H[2]=.5+.5*b[2];_gfaF[i]=.35+.65*Math.sqrt(fr);
    const w=(m[k]||0)+.02*(m0[k]||1);tr+=C[0]*w;tg+=C[1]*w;tb+=C[2]*w;tw+=w}
  if(tw>0){_gfaT[0]=tr/tw;_gfaT[1]=tg/tw;_gfaT[2]=tb/tw}else{_gfaT[0]=.7;_gfaT[1]=.8;_gfaT[2]=1}}
function gfaDrawField(f,t){
  const r=f.r||650,dx=f.x-cam.x,dy=f.y-cam.y,dz=f.z-cam.z,dc=Math.hypot(dx,dy,dz);if(dc>GFA.far||!inView(f.x,f.y,f.z,r*1.7))return;
  const c=gfaGet(f),full=gfaFull(f);gfaTints(f,c);
  const an=c.ph+c.dir*t*GFA.spin,cs=Math.cos(an),sn=Math.sin(an),U=c.U,A=c.A,B=c.B,k=r*(.84+.16*full),glob=.45+.55*full,fb=.9*clamp((dc-r*2)/(r*4),0,1),th0=.42+.7*full;
  // a broad halo and a core glow: what you see first from several km off
  {const fo=clamp((dc-r*1.5)/(r*2),0,1);if(fo>0){sprite(f.x,f.y,f.z,r*1.6,_gfaT,.12*glob*fo*(1+fb));sprite(f.x,f.y,f.z,r*.7,_gfaT,.03*glob*fo)}}
  const S8=(D,n,sz0,hot,tw)=>{for(let i=0;i<n;i++){const o=i*8,th=clamp((th0-D[o+6])*8,0,1);if(th<=0)continue;const ph=D[o+7],g=D[o+5]|0,
      lx=D[o]+.03*Math.sin(t*.05+ph),ly=D[o+1]+.02*Math.sin(t*.041+ph*1.7),lz=D[o+2]+.03*Math.cos(t*.047+ph*.6),rx=lx*cs+lz*sn,rz=lz*cs-lx*sn,
      x=f.x+(A[0]*rx+U[0]*ly+B[0]*rz)*k,y=f.y+(A[1]*rx+U[1]*ly+B[1]*rz)*k,z=f.z+(A[2]*rx+U[2]*ly+B[2]*rz)*k,s=D[o+3]*k*sz0*(1+.07*Math.sin(t*.13+ph));
    if(!inView(x,y,z,s))continue;
    // a puff fades out as the camera nears it, so there is never a flat fog around the ship
    let nf=clamp((Math.hypot(x-cam.x,y-cam.y,z-cam.z)-s*.9)/(s*1.6),0,1);nf=nf*nf*(3-2*nf);
    const a=D[o+4]*_gfaF[g]*th*nf*glob*(1+fb*Math.min(1,(lx*lx+ly*ly+lz*lz)*4))*(tw?.7+.3*Math.sin(t*1.3+ph*5):1);if(a<.006)continue;sprite(x,y,z,s,hot?_gfaH[g]:_gfaC[g],a)}};
  S8(c.big,c.nBig,1,0,0);
  if(dc<r*5.5){const D=c.wisp,lod=clamp((r*5.5-dc)/(r*1.5),0,1);for(let i=0;i<GFA.wisp;i++){const o=i*11,th=clamp((th0-D[o+9])*8,0,1);if(th<=0)continue;const ph=D[o+10],g=D[o+8]|0,
      lx=D[o]+.025*Math.sin(t*.06+ph),ly=D[o+1]+.018*Math.sin(t*.05+ph*1.7),lz=D[o+2]+.025*Math.cos(t*.055+ph*.6),rx=lx*cs+lz*sn,rz=lz*cs-lx*sn,
      x=f.x+(A[0]*rx+U[0]*ly+B[0]*rz)*k,y=f.y+(A[1]*rx+U[1]*ly+B[1]*rz)*k,z=f.z+(A[2]*rx+U[2]*ly+B[2]*rz)*k,
      hx0=D[o+3],hz0=D[o+5],hrx=hx0*cs+hz0*sn,hrz=hz0*cs-hx0*sn,hy0=D[o+4],
      hx=(A[0]*hrx+U[0]*hy0+B[0]*hrz)*k,hy=(A[1]*hrx+U[1]*hy0+B[1]*hrz)*k,hz=(A[2]*hrx+U[2]*hy0+B[2]*hrz)*k,w=D[o+6]*k,L=Math.hypot(hx,hy,hz);
    if(!inView(x,y,z,L*2))continue;const s=L*.85+w*2;let nf=clamp((Math.hypot(x-cam.x,y-cam.y,z-cam.z)-L-s*.9)/(s*1.6),0,1);nf=nf*nf*(3-2*nf);
    const a=D[o+7]*_gfaF[g]*th*nf*glob*lod;if(a<.004)continue;const C=_gfaC[g];sprite(x-hx,y-hy,z-hz,s*.8,C,a*.8);sprite(x,y,z,s,C,a);sprite(x+hx,y+hy,z+hz,s*.8,C,a*.8)}}
  if(dc<r*7)S8(c.knot,GFA.knot,1,1,1);
}
// fine motes around the camera while it is inside a field: a fixed set of points wrapped into a 600 m box about the
// camera (as the space dust is), lit by how deep in the gas each one lies
function gfaMotes(F,t){
  if(!GFA_M){const R=gfaRng(77131);GFA_M=new Float32Array(GFA.mote*6);for(let i=0;i<GFA.mote*6;i++)GFA_M[i]=R()}
  const M=GFA_M,BX=600;
  for(let i=0;i<GFA.mote;i++){const o=i*6,ph=M[o+3]*6.28,
      x=((M[o]*BX+t*(M[o+3]-.5)*5-cam.x)%BX+BX)%BX-BX/2+cam.x,y=((M[o+1]*BX+t*(M[o+4]-.5)*3-cam.y)%BX+BX)%BX-BX/2+cam.y,z=((M[o+2]*BX+t*(M[o+5]-.5)*5-cam.z)%BX+BX)%BX-BX/2+cam.z;
    if(!inView(x,y,z,6))continue;let best=0,bf=null;
    for(let j=0;j<F.length;j++){const f=F[j],r=f.r||650,q=1-((x-f.x)*(x-f.x)+(y-f.y)*(y-f.y)+(z-f.z)*(z-f.z))/(r*r);if(q>best){best=q;bf=f}}
    if(!bf)continue;const c=gfaGet(bf),g=i%c.keys.length,it=ITEMS[c.keys[g]],b=it&&it.col?rgb(it.col):_gfaW,d=Math.hypot(x-cam.x,y-cam.y,z-cam.z),
      a=Math.min(1,best*2.2)*(.25+.75*gfaFull(bf))*(.45+.3*Math.sin(t*.9+ph*3))*clamp(d/25,0,1)*clamp((BX/2-d)/80,0,1);
    if(a>.01)sprite(x,y,z,1.3+2.6*M[o+4],b,a)}}
// a siphoning ship (e.gfOn) draws faint motes of gas in from all round, and wears a soft glow of the field's tint
function gfaSiphon(e,F,t){
  let bf=null,bd=1e18;for(let j=0;j<F.length;j++){const f=F[j],d=(e.x-f.x)*(e.x-f.x)+(e.y-f.y)*(e.y-f.y)+(e.z-f.z)*(e.z-f.z);if(d<bd){bd=d;bf=f}}
  const R=(e.st&&e.st.radius||12)*1.25,N=26,id=typeof e.id==='number'?e.id*.731:(gfaHash(e.id)%997)*.731;if(!inView(e.x,e.y,e.z,R*10))return;
  let nk=0;if(bf){const c=gfaGet(bf);gfaTints(bf,c);nk=c.keys.length}
  for(let i=0;i<N;i++){const k=(t*.6+i*.618+id)%1,h=1-2*((i+.5)/N),rr=Math.sqrt(1-h*h),th=i*2.39996+id+Math.floor(t*.6+i*.618+id)*1.7,
      ux=Math.cos(th)*rr,uy=h,uz=Math.sin(th)*rr,q=1-k,d0=R*(.8+q*q*6.5),dl=R*(.12+.5*q),b=nk?_gfaH[i%nk]:_gfaW,a=.65*Math.sin(k*3.1416),sz=.8+R*.035;
    // a mote and two fainter ones behind it as its tail
    sprite(e.x+ux*d0,e.y+uy*d0,e.z+uz*d0,sz,b,a);sprite(e.x+ux*(d0+dl),e.y+uy*(d0+dl),e.z+uz*(d0+dl),sz*.8,b,a*.5);sprite(e.x+ux*(d0+dl*2),e.y+uy*(d0+dl*2),e.z+uz*(d0+dl*2),sz*.6,b,a*.25)}
  if(bf)sprite(e.x,e.y,e.z,R*2.8,_gfaT,.14+.05*Math.sin(t*3+id))}
function gfaDraw(t){
  if(!W||!S||!W.sid||cam.y<-100000)return;const F=gfaFields(W.sid);if(!F||!F.length)return;
  if(GFA_MS!==W.sid){GFA_MS=W.sid;GFA_K.clear()}
  let inside=false;for(let j=0;j<F.length;j++){const f=F[j];if(!f||!(f.r>0))continue;gfaDrawField(f,t);if(Math.hypot(f.x-cam.x,f.y-cam.y,f.z-cam.z)<f.r*1.1+300)inside=true}
  if(inside)gfaMotes(F,t);
  for(const e of W.ents){if(e.type!=='ship'||!e.alive||!e.gfOn)continue;if(e.isPlayer&&(S.player.docked||W.dead))continue;gfaSiphon(e,F,t)}}
// drawn in the flight pass's additive part (blend on, depth written off), with the gate effects; flushed with them
{const o=gateFx;gateFx=function(t){try{gfaDraw(t)}catch(e){if(typeof frameErr==='function')frameErr('gfart',e)}return o.apply(this,arguments)}}
