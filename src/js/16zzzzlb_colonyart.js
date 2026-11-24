//@src 16zzzzlb_colonyart.js
// ============================================================ Planetfall: colonies on screen (23 Nov 2026)
// The user: "They are bleeding through the terrain and they aren't very big, even the outpost needs to be pretty massive in
// size." "A metropolis will cover nearly all of the terrain." "You'll need aircraft traffic moving around. Most people use high
// altitude aircraft to move around at this point." "Also need a landing animation and a take off animation."
//
//  - A colony is laid out once on a jittered grid of lots around its centre. Each lot has a fixed rank, so a colony fills in
//    and grows outward as it moves up a stage, and its buildings get taller: Outpost about 1.6 km across, Town 3.5 km in
//    radius, City 6.5 km, Metropolis 10.5 km (nearly the whole surface, which is 24 km square).
//  - No building floats or sinks: each stands on a foundation that runs from below the lowest ground under its footprint, so
//    slopes can't show through. Over water (ocean worlds) buildings stand on piers at sea level. Over a gas giant the colony
//    is a field of floating platforms above the cloud tops.
//  - The ground the colony covers is tinted to built-up grey (the terrain mesh is rebuilt when the colony changes stage).
//  - Towers are solid: you can't fly through them (you're pushed out and lose speed).
//  - High-altitude air traffic circles and crosses the colony, more of it the bigger the colony.
//  - Docking at a colony lands you on its spaceport pad (a few seconds' approach, gear down) and launching takes off
//    vertically from the pad, then noses over into flight.
const CO_R=[1500,3500,6500,10500],CO_HMAX=[60,170,380,760],CO_SP=260,CO_TRAF=[5,14,30,60];
const CO_PAD={d:420,w:150};
const CO_L={};
function coRnd(id,i,k){let h=Math.imul(id*2654435761^i*40503^k*2246822519,1597334677)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return(h>>>0)/4294967296}
function coSea(sid){return PLANETS[sid].type==='ocean'}
function coGround(sid,x,z){try{return pfH(sid,x,z)}catch(e){return 0}}
// the pad: a fixed spot 420 m from the centre, levelled on a foundation
function coPadSpot(c){const a=coRnd(c.id,7,7)*TAU;return{x:c.x+Math.cos(a)*CO_PAD.d,z:c.z+Math.sin(a)*CO_PAD.d}}
function coFoot(sid,x,z,w,d){if(pfGas(sid))return{lo:30,hi:40};let lo=1e9,hi=-1e9;for(const[u,v]of[[0,0],[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0]]){const h=coGround(sid,x+u*w/2,z+v*d/2);lo=Math.min(lo,h);hi=Math.max(hi,h)}
  if(coSea(sid))hi=Math.max(hi,4);return{lo:lo-8,hi}}
function coPad(c){if(!c||!PLANETS[c.sid])return null;const s=coPadSpot(c),f=coFoot(c.sid,s.x,s.z,CO_PAD.w,CO_PAD.w);return{x:s.x,y:PF.Y+f.hi+6,z:s.z}}
function coTop(c){return CO_HMAX[c.stage]+60}
// the layout: lots on a jittered grid; a lot is built when its rank is under the density at that distance for this stage
function coLay(c){const key=c.id+':'+c.stage+':'+c.x+':'+c.z;const L0=CO_L[c.id];if(L0&&L0.key===key)return L0;if(L0&&L0.mesh){try{G.deleteBuffer(L0.mesh.buf)}catch(e){}}if(L0&&L0.mesh){try{G.deleteBuffer(L0.mesh.buf)}catch(e){}}const st=c.stage,R=CO_R[st],gas=pfGas(c.sid),B=[],pad=coPadSpot(c);
  const n=Math.ceil(CO_R[3]/CO_SP);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const li=(j+n)*(2*n+1)+(i+n),x=c.x+(i+(coRnd(c.id,li,1)-.5)*.5)*CO_SP,z=c.z+(j+(coRnd(c.id,li,2)-.5)*.5)*CO_SP;
    if(Math.abs(x)>PF.EDGE-200||Math.abs(z)>PF.EDGE-200)continue;const d=hyp(x-c.x,z-c.z);if(d>R)continue;if(hyp(x-pad.x,z-pad.z)<CO_PAD.w*1.1)continue;
    const t=d/R,rank=coRnd(c.id,li,3),dens=st===0?.95-.3*t:.97-.3*t;if(rank>dens)continue;
    const core=Math.pow(1-t,1.6),kind=coRnd(c.id,li,4),hf=.25+.75*coRnd(c.id,li,5);let h=Math.max(12,CO_HMAX[st]*core*hf+8+coRnd(c.id,li,6)*14);
    const w=80+coRnd(c.id,li,8)*(t<.3?110:90),dd=80+coRnd(c.id,li,9)*(t<.3?110:90);
    let ty='box';if(st===0)ty=kind<.35?'dome':kind<.55?'tank':kind<.75?'hangar':'box';else if(t>.7)ty=kind<.25?'tank':kind<.45?'hangar':kind<.6&&['jungle','ocean'].includes(PLANETS[c.sid].type)?'farm':'box';else if(t<.35&&kind<.3)ty='round';
    if(ty==='dome'||ty==='tank')h=Math.min(h,40+kind*30);if(ty==='hangar')h=Math.min(h,30);if(ty==='farm')h=4;
    B.push({x,z,w,d:dd,h,ty,li,t})}
  return CO_L[c.id]={key,B,mesh:null,grid:null}}
// the mesh, in world x/z with y relative to the surface datum (PF.Y)
function coBuild(c){const L=coLay(c);if(L.mesh)return L.mesh;const g=new GB(),gas=pfGas(c.sid),fc=rgb(sideCol(c.owner==='player'?'player':c.owner)||'#8c91a5');
  const H=[.7,.71,.74],H2=[.56,.59,.63],D=[.36,.37,.4],Gl=[.44,.57,.68],Wn=[1,.84,.56],Fm=[.36,.56,.28],Tk=[.62,.63,.6],Rd=[1,.2,.15];
  const grid=new Map(),put=(x0,x1,z0,z1,y0,y1)=>{for(let gx=Math.floor(x0/200);gx<=Math.floor(x1/200);gx++)for(let gz=Math.floor(z0/200);gz<=Math.floor(z1/200);gz++){const k=gx+','+gz;let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push({x0,x1,z0,z1,y0,y1})}};
  const tq=q0();
  for(const b of L.B){const f=coFoot(c.sid,b.x,b.z,b.w,b.d),base=f.lo,top0=f.hi;g.T=null;
    if(gas){g.set(b.x,top0-6,b.z);g.cyl(Math.max(b.w,b.d)*.75,Math.max(b.w,b.d)*.55,12,10,D,0);g.set(b.x,top0-22,b.z);g.cyl(Math.max(b.w,b.d)*.5,6,26,8,H2,0)}
    else{const fh=top0-base+2;if(fh>10){g.set(b.x,base+fh/2,b.z);g.box(b.w+6,fh,b.d+6,D,.06,1)}}
    if(coSea(c.sid)&&top0<=4.01&&!gas){for(const[u,v]of[[-1,-1],[1,-1],[-1,1],[1,1]]){g.set(b.x+u*b.w*.4,base/2,b.z+v*b.d*.4);g.box(6,Math.abs(base)+8,6,D)}}
    const y=top0+2;
    if(b.ty==='dome'){g.set(b.x,y,b.z);g.sphere(Math.min(b.w,b.d)*.55,8,14,H,0);g.set(b.x,y+Math.min(b.w,b.d)*.55,b.z);g.box(4,4,4,Wn,1);put(b.x-b.w*.5,b.x+b.w*.5,b.z-b.d*.5,b.z+b.d*.5,base,y+Math.min(b.w,b.d)*.5)}
    else if(b.ty==='tank'){for(let k=0;k<3;k++){const ox=(k-1)*b.w*.32;g.set(b.x+ox,y+b.h/2,b.z);g.cyl(b.w*.15,b.w*.15,b.h,10,Tk,0)}g.set(b.x,y+b.h*.6,b.z);g.box(b.w*.9,2,3,fc,.2);put(b.x-b.w*.5,b.x+b.w*.5,b.z-b.d*.3,b.z+b.d*.3,base,y+b.h)}
    else if(b.ty==='hangar'){g.set(b.x,y+b.h/2,b.z);g.box(b.w,b.h,b.d,H2,.08,1);g.set(b.x,y+b.h+1,b.z);g.box(b.w*.96,2,b.d*.96,fc,.12);g.set(b.x+b.w/2+.6,y+b.h*.35,b.z);g.box(1,b.h*.6,b.d*.6,Wn,.7);put(b.x-b.w/2,b.x+b.w/2,b.z-b.d/2,b.z+b.d/2,base,y+b.h)}
    else if(b.ty==='farm'){g.set(b.x,y+1.5,b.z);g.box(b.w,3,b.d,Fm,.08,1);for(let k=0;k<3;k++){g.set(b.x,y+3.2,b.z-b.d*.33+k*b.d*.33);g.box(b.w*.96,.6,2,Gl,.35)}}
    else if(b.ty==='round'){const r=Math.min(b.w,b.d)*.45;g.set(b.x,y+b.h/2,b.z);g.cyl(r,r*.82,b.h,12,H,.1);const nb=Math.min(3,Math.floor(b.h/80));for(let k=1;k<=nb;k++){g.set(b.x,y+b.h*k/(nb+1),b.z);g.cyl(r*1.02,r*1.02,3,12,Wn,.85)}
      g.set(b.x,y+b.h+6,b.z);g.cyl(r*.4,2,14,8,fc,.3);g.set(b.x,y+b.h+16,b.z);g.box(3,3,3,Rd,1);put(b.x-r,b.x+r,b.z-r,b.z+r,base,y+b.h+14)}
    else{// a block: a stepped tower in the core, a plain block outside
      const st2=b.h>90&&coRnd(c.id,b.li,11)<.6,h1=st2?b.h*.62:b.h;g.set(b.x,y+h1/2,b.z);g.box(b.w,h1,b.d,coRnd(c.id,b.li,12)<.5?H:H2,.1,1);
      if(st2){g.set(b.x,y+h1+(b.h-h1)/2,b.z);g.box(b.w*.62,b.h-h1,b.d*.62,Gl,0,1)}
      const nb=h1<45?0:Math.min(2,Math.floor(h1/70));for(let k=1;k<=nb;k++){g.set(b.x,y+h1*k/(nb+1),b.z);g.box(b.w+1,2.4,b.d+1,Wn,.85)}
      if(b.h>120){g.set(b.x,y+b.h+3,b.z);g.box(b.w*.3,6,b.d*.3,fc,.35);g.set(b.x,y+b.h+14,b.z);g.box(3,16,3,D);g.set(b.x,y+b.h+23,b.z);g.box(3.5,3.5,3.5,Rd,1)}
      put(b.x-b.w/2,b.x+b.w/2,b.z-b.d/2,b.z+b.d/2,base,y+b.h+(b.h>120?24:0))}}
  // the spaceport: a lit pad on a foundation, with a control tower
  {const s=coPadSpot(c),f=coFoot(c.sid,s.x,s.z,CO_PAD.w,CO_PAD.w),w=CO_PAD.w,y=f.hi+6;g.T=null;
    if(gas){g.set(s.x,y-8,s.z);g.cyl(w*.75,w*.5,16,16,D,0)}else{g.set(s.x,(f.lo+y)/2,s.z);g.box(w+10,y-f.lo,w+10,D,0,1)}
    g.set(s.x,y-1,s.z);g.box(w,2,w,H2,0,1);g.set(s.x,y+.3,s.z);g.cyl(w*.36,w*.36,.6,24,fc,.35);g.set(s.x,y+.5,s.z);g.cyl(w*.3,w*.3,.6,24,H2,0);
    for(let k=0;k<12;k++){const a=k/12*TAU;g.set(s.x+Math.cos(a)*w*.44,y+1,s.z+Math.sin(a)*w*.44);g.box(3,1.5,3,Wn,1)}
    g.set(s.x+w*.7,y+40,s.z);g.box(18,80,18,H,0,1);g.set(s.x+w*.7,y+84,s.z);g.box(26,10,26,Gl,.5);g.set(s.x+w*.7,y+96,s.z);g.box(3,3,3,Rd,1);put(s.x+w*.7-13,s.x+w*.7+13,s.z-13,s.z+13,f.lo,y+92)}
  // the colony's heart: a spire from Town up
  if(c.stage>=1&&!gas){const f=coFoot(c.sid,c.x,c.z,120,120),y=f.hi,hs=CO_HMAX[c.stage]*1.25;g.T=null;g.set(c.x,(f.lo+y)/2,c.z);g.box(140,y-f.lo+4,140,D,0,1);g.set(c.x,y+hs/2,c.z);g.cyl(34,10,hs,12,H,0);
    for(let k=1;k<6;k++){g.set(c.x,y+hs*k/6,c.z);g.cyl(36-k*4.4,36-k*4.4,4,12,Wn,.9)}g.set(c.x,y+hs+10,c.z);g.sphere(12,6,10,fc,.6);put(c.x-36,c.x+36,c.z-36,c.z+36,f.lo,y+hs+20)}
  L.grid=grid;L.mesh=g.upload();L.mesh.data=null;g.d=null;return L.mesh}
// the ground it covers turns built-up grey (and the terrain mesh is rebuilt when the colony's footprint changes)
const CO_URB={};
{const o=pfCol;pfCol=function(ty,h,sl,w,x,z,s,sid){const r=o.apply(this,arguments);try{const U=CO_URB[sid];if(U&&r&&!(w&&h<0)){const d=hyp(x-U.x,z-U.z);if(d<U.R*1.08){const k=clamp((U.R*1.08-d)/(U.R*.2),0,1)*.94,n=pfVN(x/90,z/90,77),gy=.44+n*.1;
  return[r[0]+(gy-r[0])*k,r[1]+(gy*1.02-r[1])*k,r[2]+(gy*1.08-r[2])*k]}}}catch(e){}return r}}
function coUrbSync(sid){const c=coOf(sid),want=c&&!pfGas(sid)?{x:c.x,z:c.z,R:CO_R[c.stage]}:null,have=CO_URB[sid];
  if(JSON.stringify(want)===JSON.stringify(have||null))return;if(want)CO_URB[sid]=want;else delete CO_URB[sid];const M=PFM[sid];if(M){try{G.deleteBuffer(M.vb);G.deleteBuffer(M.ib)}catch(e){}delete PFM[sid]}}
// ---- high-altitude air traffic: circuits and crossings over the colony, 900–3,400 m up
function coPlaneMesh(){if(MESH.coPlane)return MESH.coPlane;const g=new GB(),Wt=[.86,.87,.9],D=[.3,.32,.36],Gl=[.2,.3,.4],Rd=[1,.25,.2],Gr=[.3,1,.45],Wn=[1,.95,.8];
  g.set(0,0,0);g.cyl(3.2,3.2,44,10,Wt,0);g.T=null;g.set(0,0,0,qAxis(1,0,0,Math.PI/2,q0()));g.cyl(3.2,3.2,44,10,Wt,0);g.T=null;g.set(0,0,24);g.sphere(3.2,6,8,Wt,0);g.set(0,1.2,21);g.box(4,1.6,4,Gl,.4);
  g.set(0,-.5,2);g.box(48,1.2,9,Wt,0);g.set(0,4,-20);g.box(1.2,8,6,D,0);g.set(0,1,-20);g.box(16,1,4,Wt,0);for(const s of[-1,1]){g.set(s*11,-2.5,4);g.cyl(1.8,1.8,7,8,D,0)}
  g.set(-24,-.5,2);g.box(1.5,1.5,1.5,Rd,1);g.set(24,-.5,2);g.box(1.5,1.5,1.5,Gr,1);g.set(0,8.5,-20);g.box(1.2,1.2,1.2,Wn,1);
  for(let k=0;k<6;k++){g.set(3.25,1,14-k*5);g.box(.4,1,2,Wn,.8);g.set(-3.25,1,14-k*5);g.box(.4,1,2,Wn,.8)}
  return MESH.coPlane=g.upload()}
const _coqa={x:0,y:0,z:0,w:1},_coqb={x:0,y:0,z:0,w:1};
function coTraffic(c){const n=CO_TRAF[c.stage],R=Math.max(1600,CO_R[c.stage]),M=coPlaneMesh(),t=W.t,bt=PF.Y+(pfGas(c.sid)?0:120);
  for(let i=0;i<n;i++){const r0=coRnd(c.id,900+i,1),rr=R*(.35+.6*coRnd(c.id,900+i,2)),alt=bt+900+coRnd(c.id,900+i,3)*2500,sp=140+coRnd(c.id,900+i,4)*160,dir=coRnd(c.id,900+i,5)<.5?1:-1;
    const cx=c.x+(coRnd(c.id,900+i,6)-.5)*R*.6,cz=c.z+(coRnd(c.id,900+i,7)-.5)*R*.6,a=r0*TAU+dir*sp/rr*t,x=cx+Math.cos(a)*rr,z=cz+Math.sin(a)*rr,y=alt+Math.sin(t*.05+i)*60;
    if(!inView(x,y,z,40))continue;const hx=-Math.sin(a)*dir,hz=Math.cos(a)*dir;qAxis(0,1,0,Math.atan2(hx,hz),_coqa);qMul(_coqa,qAxis(0,0,1,-dir*.32,_coqb),_coqa);
    mModel(MM,x,y,z,_coqa,1.8,1.8,1.8);drawMesh(M,MM)}}
{const o=pfScene;pfScene=function(){const r=o.apply(this,arguments);try{if(W&&pfSurf(W.sid)&&cam.y<PF.Y/2){coUrbSync(W.sid);const c=coOf(W.sid);if(c){useMesh();const M=coBuild(c);mModel(MM,0,PF.Y,0,_coq0,1,1,1);drawMesh(M,MM);coTraffic(c)}}}catch(e){console.error(e)}return r}}
const _coq0={x:0,y:0,z:0,w:1};
// ---- towers are solid
function coCollide(p){const c=coOf(W.sid);if(!c)return;const L=CO_L[c.id];if(!L||!L.grid)return;const r=(p.st&&p.st.radius)||12,y=p.y-PF.Y,a=L.grid.get(Math.floor(p.x/200)+','+Math.floor(p.z/200));if(!a)return;
  for(const b of a){if(p.x<b.x0-r||p.x>b.x1+r||p.z<b.z0-r||p.z>b.z1+r||y<b.y0||y>b.y1+r)continue;const pen=[[b.y1+r-y,'up'],[p.x-(b.x0-r),'-x'],[b.x1+r-p.x,'+x'],[p.z-(b.z0-r),'-z'],[b.z1+r-p.z,'+z']].sort((u,v)=>u[0]-v[0])[0];
    if(pen[1]==='up'){p.y=PF.Y+b.y1+r;p.vy=Math.max(0,p.vy)}else if(pen[1]==='-x'){p.x=b.x0-r;p.vx=Math.min(0,p.vx)}else if(pen[1]==='+x'){p.x=b.x1+r;p.vx=Math.max(0,p.vx)}else if(pen[1]==='-z'){p.z=b.z0-r;p.vz=Math.min(0,p.vz)}else{p.z=b.z1+r;p.vz=Math.max(0,p.vz)}
    if(p.pfSpd)p.pfSpd*=.6;if(W.t-(W.coHit||-9)>1.5){W.coHit=W.t;cam.shake=Math.max(cam.shake||0,.5);flash('You scraped a tower!',true)}}}
// ---- landing on the pad, taking off from it
function coEase(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
function coBez(a,b,c2,d,t){const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c2+t*t*t*d}
function coLandStart(c){const p=W.player,q=coPos(c),r=(p.st.radius||12)+2,v=hyp(p.vx,p.vy,p.vz),dist=hyp(q.x-p.x,q.y-p.y,q.z-p.z);
  const hx=q.x-p.x,hz=q.z-p.z,hl=hyp(hx,hz)||1,dur=clamp(dist/170,4,10);
  W.coAnim={k:'land',c:c.id,t:0,dur,P0:{x:p.x,y:p.y,z:p.z},P1:{x:p.x+p.vx*1.6,y:p.y+p.vy*1.6,z:p.z+p.vz*1.6},P2:{x:q.x-hx/hl*60,y:q.y+r+140,z:q.z-hz/hl*60},P3:{x:q.x,y:q.y+r,z:q.z},q0:{...p.q},yaw:Math.atan2(hx,hz)};
  flash(`${c.name} approach: cleared to land on the pad.`);if(SFX.dock)SFX.dock()}
function coTakeoffStart(c){const p=W.player,q=coPos(c),r=(p.st.radius||12)+2,a=coRnd(c.id,8,8)*TAU;p.x=q.x;p.y=q.y+r;p.z=q.z;faceInstant(p,Math.sin(a),0,Math.cos(a));p.vx=p.vy=p.vz=0;
  W.coAnim={k:'off',c:c.id,t:0,dur:5.5,y0:q.y+r,yaw:a,x:q.x,z:q.z};cam.snap=true}
{const o=physics;physics=function(e,dt){if(W&&W.coAnim&&e===W.player)return;return o.apply(this,arguments)}}
{const o=playerUpdate;playerUpdate=function(dt){const A=W&&W.coAnim,p=W&&W.player;if(A&&p){try{coAnimStep(A,p,dt)}catch(e){console.error(e);W.coAnim=null}return}const r=o.apply(this,arguments);try{if(p&&pfIn(p)&&pfSurf(W.sid)&&!S.player.docked)coCollide(p)}catch(e){}return r}}
function coAnimStep(A,p,dt){A.t+=dt;const u=clamp(A.t/A.dur,0,1);p.thrusting=true;p.boosting=false;
  if(A.k==='land'){const e=coEase(u),x=coBez(A.P0.x,A.P1.x,A.P2.x,A.P3.x,e);let y=coBez(A.P0.y,A.P1.y,A.P2.y,A.P3.y,e),z=coBez(A.P0.z,A.P1.z,A.P2.z,A.P3.z,e);
    {const gy=PF.Y+coGround(W.sid,x,z)+((p.st&&p.st.radius)||12)+40*(1-e);if(e<.97&&y<gy)y=gy}
    p.vx=(x-p.x)/Math.max(dt,1e-3);p.vy=(y-p.y)/Math.max(dt,1e-3);p.vz=(z-p.z)/Math.max(dt,1e-3);p.x=x;p.y=y;p.z=z;
    // nose levels toward the pad's heading, the last stretch a vertical settle with a little flare
    qAxis(0,1,0,A.yaw,_coqa);qMul(_coqa,qAxis(1,0,0,-.12*(1-u),_coqb),_coqa);p.q=qSlerp({...A.q0},_coqa,Math.min(1,u*1.6));p.gear=u>.55;
    if(u>=1){if(!A.hold){A.hold=W.t;cam.shake=Math.max(cam.shake||0,.25);SFX.clunk&&SFX.clunk()}if(W.t-A.hold>.7){const c=coById(A.c);W.coAnim=null;p.vx=p.vy=p.vz=0;p.pfSpd=null;if(c)coDockNow(c)}}}
  else{// lift straight up off the pad, then nose over and fly out
    const A1=.55,sp=(pfAero(p.cls,p.st).stall||80)*1.6,fx=Math.sin(A.yaw),fz=Math.cos(A.yaw);
    if(u<A1){const k=coEase(u/A1),y=A.y0+k*260;p.vy=(y-p.y)/Math.max(dt,1e-3);p.vx=p.vz=0;p.y=y;p.x=A.x;p.z=A.z;qAxis(0,1,0,A.yaw,p.q);p.gear=u<.25}
    else{const k=(u-A1)/(1-A1),v=sp*coEase(k),ang=.18*Math.sin(k*Math.PI);qAxis(0,1,0,A.yaw,_coqa);qMul(_coqa,qAxis(1,0,0,-ang,_coqb),p.q);p.vx=fx*v;p.vz=fz*v;p.vy=12*Math.sin(k*Math.PI);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.gear=false}
    if(u>=1){W.coAnim=null;p.pfSpd=sp;faceInstant(p,fx,0,fz);p.vx=fx*sp;p.vy=0;p.vz=fz*sp}}}
// a launch or landing in progress can't be interrupted by the dock key
{const o=tryDock;tryDock=function(){if(W&&W.coAnim)return false;return o.apply(this,arguments)}}
// ---- stations and depots twice the size (user, 23 Nov: "200% the size of all stations and depots now with planetary objects
// in the background they seem relatively small"). The drawing, the collision bubble and the docking ports all follow e.sc;
// the dock radius and the turret mounts are doubled to match
const ST_SCALE=2;
{const o=addStationEnt;addStationEnt=function(R){const e=o.apply(this,arguments);try{if(e&&!e._x2){e._x2=1;e.sc=(e.sc||1)*ST_SCALE;e.r=(e.r||120)*ST_SCALE;for(const t of e.turrets||[])t.p=t.p.map(v=>v*ST_SCALE)}}catch(err){console.error(err)}return e}}
// the dock key's reach scales with the station (it was 290 m from the centre of a station of radius 120)
{const o=dockTarget;dockTarget=function(){const r=o.apply(this,arguments);if(r)return r;try{const p=W.player;for(const e of W.ents)if(e.type==='station'&&e._x2&&d3(e,p)<(e.r||240)*2.42)return e}catch(err){}return null}}
