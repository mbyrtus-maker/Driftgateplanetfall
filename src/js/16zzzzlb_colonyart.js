//@src 16zzzzlb_colonyart.js
// ============================================================ Planetfall: colonies on screen (23 Nov 2026)
// The user: "They are bleeding through the terrain and they aren't very big, even the outpost needs to be pretty massive in
// size." "A metropolis will cover nearly all of the terrain." "You'll need aircraft traffic moving around. Most people use high
// altitude aircraft to move around at this point." "Also need a landing animation and a take off animation."
//
//  - A colony is laid out once on a jittered grid of lots around its centre. Each lot has a fixed rank, so a colony fills in
//    and grows outward as it moves up a stage, and its buildings get taller: Outpost about 1.6 km across, Town 3.5 km in
//    radius, City 6.5 km, Metropolis 10.5 km (nearly the whole surface, which is 24 km square).
//  - Districts: a core of megatowers (City and Metropolis) with sky-bridges, a midtown ring, residential wedges, industrial
//    wedges (tanks, stacks, cooling towers, refineries), farms on jungle and ocean worlds, a low spaceport quarter round the
//    pad, a spire at the centre, arcologies and satellite centres further out. Avenues on pylons radiate from the centre and
//    ring it; over water and over a gas giant the lots are joined by causeways.
//  - No building floats or sinks: every body runs down to below the lowest ground under its footprint (the height of the
//    terrain's own triangles, cell by cell), so slopes can't show through. Low, flat things are left off steep lots.
//    Over water (ocean worlds) buildings stand on decks at sea level. Over a gas giant every lot is a floating platform.
//  - The mesh is cut into tiles 1.3 km square, each with its walls and its lights. Tiles behind the camera aren't drawn, each
//    takes the haze of its distance (the terrain's own fog), and the lights are dark glass by day and lit at night.
//  - The ground the colony covers is tinted by district (the terrain mesh is rebuilt when the colony changes stage).
//  - Towers are solid: you can't fly through them (you're pushed out and lose speed).
//  - Air traffic: high circuits, straight lanes across the colony and shuttles climbing out of the spaceport.
//  - Docking at a colony lands you on its spaceport pad (a few seconds' approach, gear down) and launching takes off
//    vertically from the pad, then noses over into flight.
const CO_R=[1500,3500,6500,10500],CO_HMAX=[60,170,380,760],CO_SP=260,CO_TRAF=[6,16,34,64],CO_CH=1300;
const CO_PAD={d:420,w:150};
const CO_L={},CO_K={};
const CO_SEC=['res','ind','res','agri','res','ind','agri','res'];
// walls, green, tiled roofs, share of green roofs, share of dome habitats, foundations
const CO_WPAL={rock:{w:[[.74,.75,.78],[.62,.64,.69],[.78,.73,.66]],g:[.42,.5,.34],rf:[.66,.5,.42],gr:.08,dome:.4,fd:[.44,.42,.41]},
  ice:{w:[[.82,.85,.89],[.68,.72,.78],[.74,.78,.83]],g:[.5,.62,.66],rf:[.5,.56,.64],gr:.05,dome:.7,fd:[.46,.49,.54]},
  jungle:{w:[[.8,.8,.75],[.64,.66,.66],[.74,.76,.7]],g:[.27,.4,.25],rf:[.6,.56,.46],gr:.45,dome:.1,fd:[.42,.43,.42]},
  ocean:{w:[[.84,.85,.86],[.66,.7,.74],[.76,.8,.82]],g:[.32,.52,.36],rf:[.5,.6,.68],gr:.3,dome:.15,fd:[.47,.49,.52]},
  gas:{w:[[.74,.76,.8],[.58,.62,.68],[.68,.7,.76]],g:[.4,.55,.5],rf:[.5,.54,.62],gr:.1,dome:.45,fd:[.38,.4,.44]}};
// the style a colony is built in: its owner's (a pilot's colony keeps the plain build in the company's colour)
function coFacSty(o){return o==='halcyon'||o==='varkesh'||o==='ostrova'?o:o==='neutral'?'freeport':o==='pirate'?'unbound':''}
const CO_FPAL={halcyon:{to:[.95,.97,.98],k:.82,rf:[.55,.8,.82]},varkesh:{to:[.3,.25,.23],k:.88,rf:[.3,.22,.18],fd:.7},ostrova:{to:[.24,.22,.32],k:.88,rf:[.62,.48,.24],fd:.75},unbound:{to:[.45,.3,.2],k:.85,rf:[.4,.25,.16],fd:.8}};
function coFacPal(P,FS){if(!FS)return P;const o=Object.assign({},P);if(FS==='freeport'){const T=[[.74,.5,.36],[.42,.56,.62],[.76,.7,.44]];o.w=P.w.map((c,i)=>mixC(c,T[i%3],.78));return o}
  const F=CO_FPAL[FS];if(!F)return P;o.w=P.w.map(c=>mixC(c,F.to,F.k));o.rf=F.rf;if(F.fd)o.fd=scaleC(P.fd,F.fd);return o}
function coRnd(id,i,k){let h=Math.imul(id*2654435761^i*40503^k*2246822519,1597334677)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return(h>>>0)/4294967296}
function coSea(sid){return PLANETS[sid].type==='ocean'}
// the ground as the terrain mesh draws it: two flat triangles a cell (the diagonal runs from +x to +z)
function coGround(sid,x,z){try{const g=pfGrid(sid),n=g.n1,H=g.h,fx=clamp((x+PF.HALF)/g.cell,0,g.N-.001),fz=clamp((z+PF.HALF)/g.cell,0,g.N-.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,a=H[j*n+i],b=H[j*n+i+1],c=H[(j+1)*n+i],d=H[(j+1)*n+i+1];
  return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}catch(e){return 0}}
// the level a gas giant's platforms ride at over a point: 25 m clear of the cloud tops
function coDeck(sid,x,z){return Math.max(40,coGround(sid,x,z)+25)}
// the pad: a fixed spot 420 m from the centre, levelled on a foundation
function coPadSpot(c){const a=coRnd(c.id,7,7)*TAU;return{x:c.x+Math.cos(a)*CO_PAD.d,z:c.z+Math.sin(a)*CO_PAD.d}}
// the ground under a footprint: lo is under every corner of every terrain cell it touches (a foundation from lo can't show
// daylight), hi the highest ground inside it, mn the lowest ground inside it
function coFoot(sid,x,z,w,d){const gas=pfGas(sid);let lo=1e9,hi=-1e9,mn=1e9;
  try{const g=pfGrid(sid),cl=g.cell,n=g.n1,H=g.h,x0=x-w/2,z0=z-d/2,i0=clamp(Math.floor((x0+PF.HALF)/cl),0,g.N-1),i1=clamp(Math.floor((x0+w+PF.HALF)/cl),0,g.N-1),j0=clamp(Math.floor((z0+PF.HALF)/cl),0,g.N-1),j1=clamp(Math.floor((z0+d+PF.HALF)/cl),0,g.N-1);
    for(let j=j0;j<=j1+1;j++)for(let i=i0;i<=i1+1;i++){const h=H[j*n+i];if(h<lo)lo=h;if(i>i0&&i<=i1&&j>j0&&j<=j1){if(h>hi)hi=h;if(h<mn)mn=h}}
    const sx=Math.max(1,Math.ceil(w/32)),sz=Math.max(1,Math.ceil(d/32));for(let j=0;j<=sz;j++)for(let i=0;i<=sx;i++){const h=coGround(sid,x0+w*i/sx,z0+d*j/sz);if(h>hi)hi=h;if(h<mn)mn=h}}catch(e){lo=hi=mn=0}
  if(gas){hi=Math.max(40,Math.ceil((hi+25)/6)*6);return{lo:hi-10,hi,mn:hi}}if(coSea(sid))hi=Math.max(hi,4);return{lo:lo-8,hi,mn}}
function coPad(c){if(!c||!PLANETS[c.sid])return null;const s=coPadSpot(c),f=coFoot(c.sid,s.x,s.z,CO_PAD.w,CO_PAD.w);return{x:s.x,y:PF.Y+f.hi+6,z:s.z}}
// where a colony's biodomes stand: just outside its built-up radius where the surface allows (inside it on a crowded
// Metropolis), away from the pad, evenly spread from a fixed start angle
function coDomeSpots(c,K){const n=Math.min(c.domes||0,8),out=[];if(!n)return out;const r=110+25*c.stage,a0=coRnd(c.id,31,31)*TAU,pad=K.pad||coPadSpot(c);
  // the flattest of a dozen spots near its share of the ring (a dome on a slope would stand on a tall plinth)
  for(let i=0;i<n;i++){let ok=null,best=1e9;for(let t=0;t<12;t++){const a=a0+i*TAU/n+(t%6-2.5)*.09,R=K.R+r*(t<6?1.25:-1.4);const x=c.x+Math.cos(a)*R,z=c.z+Math.sin(a)*R;
      if(!(Math.abs(x)<PF.EDGE-r-200&&Math.abs(z)<PF.EDGE-r-200&&hyp(x-pad.x,z-pad.z)>r+CO_PAD.w))continue;let sp=0;try{const f=coFoot(c.sid,x,z,r*2,r*2);sp=f.hi-f.lo}catch(e){}if(sp<best){best=sp;ok={x,z,r,a,i}}}if(ok)out.push(ok)}return out}
function coTop(c){return c.stage?CO_HMAX[c.stage]*1.6+70:190}
// the plan of a colony at its stage: where the pad, the avenues, the arcologies and the satellite centres are
function coCfg(c){const key=c.id+':'+c.stage+':'+c.x+':'+c.z,K0=CO_K[c.id];if(K0&&K0.key===key)return K0;
  const st=c.stage,R=CO_R[st],ty=PLANETS[c.sid].type,gas=ty==='gas',pad=coPadSpot(c),pa=Math.atan2(pad.z-c.z,pad.x-c.x);
  const K={key,id:c.id,sid:c.sid,x:c.x,z:c.z,st,R,ty,gas,sea:ty==='ocean',agri:ty==='jungle'||ty==='ocean',pad,pa,rot:pa+TAU/12,rad:[],rings:[],arcs:[],hubs:[]};
  // six avenues out from the centre (the pad sits between two of them) and one to three ring avenues
  if(st>=1){for(let k=0;k<6;k++)K.rad.push(K.rot+k*TAU/6);K.rings=st===1?[.5*R]:st===2?[.2*R,.6*R]:[.2*R,.45*R,.75*R]}
  // arcologies between the avenues, each on the flattest of a few spots about 3 km out
  if(st>=2)for(let k=0;k<(st===3?3:1);k++){let best=null;for(const da of[0,-.13,.13])for(const dd of[2950,2700,3200]){const a=pa+(2*k+1)*TAU/6+da,x=c.x+Math.cos(a)*dd,z=c.z+Math.sin(a)*dd;if(Math.abs(x)>PF.EDGE-500||Math.abs(z)>PF.EDGE-500)continue;
      const f=coFoot(c.sid,x,z,520,520),s=f.hi-f.mn+(coSea(c.sid)&&f.hi<=4.01?400:0);if(!best||s<best.s)best={x,z,s,w:500,h:300+40*k,li:7000+k}}
    if(best)K.arcs.push(best)}
  // satellite centres
  if(st>=2)for(const m of st===3?[2,4,0]:[2]){const a=pa+m*TAU/6,x=c.x+Math.cos(a)*R*.6,z=c.z+Math.sin(a)*R*.6;if(Math.abs(x)<PF.EDGE-900&&Math.abs(z)<PF.EDGE-900)K.hubs.push({x,z,r:st===3?800:600})}
  return CO_K[c.id]=K}
// how far a point is from the nearest avenue
function coWayD(K,x,z){let m=1e9;const dx=x-K.x,dz=z-K.z,d=hyp(dx,dz);for(const r of K.rings)m=Math.min(m,Math.abs(d-r));
  for(const a of K.rad){const ux=Math.cos(a),uz=Math.sin(a),al=dx*ux+dz*uz;if(al>120&&al<K.R)m=Math.min(m,Math.abs(dx*uz-dz*ux))}return m}
// the district at a point
function coZone(K,x,z){const d=hyp(x-K.x,z-K.z),t=d/K.R,dp=hyp(x-K.pad.x,z-K.pad.z),st=K.st;let zn='res',hb=0;
  if(dp<(st?430:300))zn='port';else if(st===0)zn='out';else if(st>=2&&t<.2)zn='core';else if(t<(st===1?.3:.42))zn='mid';
  else{for(const h of K.hubs){const dh=hyp(x-h.x,z-h.z);if(dh<h.r){zn='mid';hb=Math.max(hb,1-dh/h.r)}}
    if(!hb){const a=Math.atan2(z-K.z,x-K.x)-K.rot+(pfVN(x/1100,z/1100,K.id%1000)-.5)*.8,s=((Math.floor(a/TAU*8)%8)+8)%8,k=CO_SEC[s];
      zn=k==='ind'?(t>.38?'ind':'res'):k==='agri'?(K.agri?(t>.5?'agri':'res'):s===3&&t>.38?'ind':'res'):'res'}}
  return{zn,t,d,dp,hb}}
// the layout: lots on a jittered grid; a lot is built when its rank is under the density of its district
function coLay(c){const key=c.id+':'+c.stage+':'+c.x+':'+c.z+':'+(c.domes||0)+':'+coFacSty(c.owner);const L0=CO_L[c.id];if(L0&&L0.key===key)return L0;const WILD=(typeof prSites==='function'?prSites(c.sid):[]);if(L0&&L0.mesh){try{G.deleteBuffer(L0.mesh.buf)}catch(e){}}
  const K=coCfg(c),st=c.stage,R=CO_R[st],HM=CO_HMAX[st],id=c.id,B=[];
  const n=Math.ceil(CO_R[3]/CO_SP),N=2*n+1;for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const li=(j+n)*N+(i+n),x=c.x+(i+(coRnd(id,li,1)-.5)*.24)*CO_SP,z=c.z+(j+(coRnd(id,li,2)-.5)*.24)*CO_SP;
    if(Math.abs(x)>PF.EDGE-200||Math.abs(z)>PF.EDGE-200)continue;const Z=coZone(K,x,z),t=Z.t,zn=Z.zn;if(Z.d>R)continue;if(Z.dp<CO_PAD.w*1.1)continue;if(Z.d<(st?245:165))continue;
    let skip=false;for(const A of K.arcs)if(Math.max(Math.abs(x-A.x),Math.abs(z-A.z))<A.w/2+110)skip=true;if(skip)continue;
    const rank=coRnd(id,li,3),dens=zn==='core'?1:zn==='mid'?.97:zn==='res'?.97-.13*t:zn==='ind'?.9:zn==='agri'?.9:zn==='port'?.85:.92-.3*t;if(rank>dens*(K.gas&&st>=2?.74:K.sea&&st===3?.9:1))continue;
    const k=coRnd(id,li,4),r5=coRnd(id,li,5),r6=coRnd(id,li,6);let h,w=150+coRnd(id,li,8)*40,d=150+coRnd(id,li,9)*40;
    if(zn==='core'){const u=t/.2;h=HM*(.3+.7*Math.pow(r5,1.4))*(1-.4*u*u);if(r6<.1)h=Math.max(h,HM*(.8+.2*k));w=125+coRnd(id,li,8)*55;d=125+coRnd(id,li,9)*55}
    else if(zn==='mid'){if(Z.hb)h=HM*(.1+.3*r5)*(.4+.6*Z.hb);else if(st===1)h=HM*(.28+.6*r5)*(1-.6*t/.3);else h=HM*(.09+.26*r5)*(1-.5*(t-.2)/.22);if(r6<.07)h*=1.7;h=Math.max(h,26);w=105+coRnd(id,li,8)*65;d=105+coRnd(id,li,9)*65}
    else if(zn==='res'){h=(16+r5*38)*(1.5-.7*t)*(st>=2?1.15:1);w=128+coRnd(id,li,8)*52;d=128+coRnd(id,li,9)*52}else if(zn==='ind')h=16+r5*26;else if(zn==='agri'){h=8;w=176+coRnd(id,li,8)*20;d=176+coRnd(id,li,9)*20}else if(zn==='port'){h=14+r5*14;w=120+coRnd(id,li,8)*50;d=120+coRnd(id,li,9)*50}else h=12+r5*26;
    // the spaceport sits in a bowl: nothing tall near the pad, so the approach and the docked camera stay clear
    if(Z.dp<1100)h=Math.min(h,25+Math.max(0,Z.dp-180)*.42);
    // prospecting grounds stay open even in a Metropolis: nothing is built within 550 m of a deposit or well (user, 23 Nov)
    if(WILD.some(s=>hyp(s.x-x,s.z-z)<550))continue;
    if(K.rad.length){const dw=coWayD(K,x,z);if(dw<50)continue;w=Math.min(w,2*(dw-22));d=Math.min(d,2*(dw-22))}
    B.push({x,z,w,d,h,zn,li,t,k,i,j})}
  return CO_L[c.id]={key,B,mesh:null,grid:null,cfg:K,tr:null,N,n}}
// the mesh, in world x/z with y relative to the surface datum (PF.Y): tiles, each with its walls (S) and its lights (Q)
function coBuild(c){const L=coLay(c);if(L.mesh)return L.mesh;const K=L.cfg,sid=c.sid,id=c.id,st=c.stage,gas=K.gas,sea=K.sea,HM=CO_HMAX[st];
  const fc=rgb(sideCol(c.owner==='player'?'player':c.owner)||'#8c91a5'),fa=mixC(fc,[.72,.72,.74],.42);
  const FS=coFacSty(c.owner),PAL=coFacPal(CO_WPAL[K.ty]||CO_WPAL.rock,FS),WA=PAL.w,FD=PAL.fd,GRN=PAL.g,GLS=[.4,.52,.64],DK=[.3,.32,.36],MT=[.46,.48,.52],RF=[.56,.57,.6],TK=[.8,.8,.77],RD=[1,.22,.16],AM=[1,.78,.42],WW=[1,.84,.54],WC=[.74,.87,1],WP=[1,.95,.84],PK=[1,.5,.82],OR=[1,.55,.2],CY=[.5,.85,1],ROAD=[.34,.35,.38];
  const grid=new Map(),CH=new Map();let S=null,Q=null,cur=null;
  const use=(x,z)=>{const cx=Math.floor((x+PF.HALF)/CO_CH),cz=Math.floor((z+PF.HALF)/CO_CH),k=cx+cz*64;let h=CH.get(k);if(!h)CH.set(k,h={S:{a:new Float32Array(16384),n:0},Q:{a:new Float32Array(8192),n:0},x:(cx+.5)*CO_CH-PF.HALF,z:(cz+.5)*CO_CH-PF.HALF,y0:1e9,y1:-1e9,r:CO_CH*.71,B:[]});S=h.S;Q=h.Q;cur=h};
  const ext=(x,z,y0,y1,rad)=>{if(y0<cur.y0)cur.y0=y0;if(y1>cur.y1)cur.y1=y1;const r=hyp(x-cur.x,z-cur.z)+rad;if(r>cur.r)cur.r=r};
  const put=(x0,x1,z0,z1,y0,y1)=>{ext((x0+x1)/2,(z0+z1)/2,y0,y1,hyp(x1-x0,z1-z0)/2);cur.B.push([x0,x1,z0,z1,y0,y1]);for(let gx=Math.floor(x0/200);gx<=Math.floor(x1/200);gx++)for(let gz=Math.floor(z0/200);gz<=Math.floor(z1/200);gz++){const k=gx+','+gz;let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push({x0,x1,z0,z1,y0,y1})}};
  const V=(W,x,y,z,nx,ny,nz,r,g,b,e)=>{let a=W.a;const n=W.n;if(n+10>a.length){const t=new Float32Array(a.length*2);t.set(a);W.a=a=t}a[n]=x;a[n+1]=y;a[n+2]=z;a[n+3]=nx;a[n+4]=ny;a[n+5]=nz;a[n+6]=r;a[n+7]=g;a[n+8]=b;a[n+9]=e;W.n=n+10};
  // a quad: corners a,b shaded k0 and c,d shaded k1 (walls are darker at the foot), one normal
  const Qd=(W,ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,nx,ny,nz,col,k0,k1,e)=>{const r0=col[0]*k0,g0=col[1]*k0,b0=col[2]*k0,r1=col[0]*k1,g1=col[1]*k1,b1=col[2]*k1;
    V(W,ax,ay,az,nx,ny,nz,r0,g0,b0,e);V(W,bx,by,bz,nx,ny,nz,r0,g0,b0,e);V(W,cx,cy,cz,nx,ny,nz,r1,g1,b1,e);V(W,ax,ay,az,nx,ny,nz,r0,g0,b0,e);V(W,cx,cy,cz,nx,ny,nz,r1,g1,b1,e);V(W,dx,dy,dz,nx,ny,nz,r1,g1,b1,e)};
  const T3=(W,ax,ay,az,bx,by,bz,cx,cy,cz,nx,ny,nz,col,e)=>{V(W,ax,ay,az,nx,ny,nz,col[0],col[1],col[2],e);V(W,bx,by,bz,nx,ny,nz,col[0],col[1],col[2],e);V(W,cx,cy,cz,nx,ny,nz,col[0],col[1],col[2],e)};
  // a box that may taper (w0 x d0 at y0, w1 x d1 at y1); no underside; roof: 0 for none, a colour, or the wall colour
  const fr=(W,x,z,w0,d0,w1,d1,y0,y1,col,e,kb,roof)=>{const a=w0/2,b=d0/2,p=w1/2,q=d1/2,h=y1-y0;if(kb===undefined)kb=.7;let l=hyp(h,b-q)||1,ny=(b-q)/l,nn=h/l;
    Qd(W,x-a,y0,z-b,x+a,y0,z-b,x+p,y1,z-q,x-p,y1,z-q,0,ny,-nn,col,kb,1,e);Qd(W,x+a,y0,z+b,x-a,y0,z+b,x-p,y1,z+q,x+p,y1,z+q,0,ny,nn,col,kb,1,e);l=hyp(h,a-p)||1;ny=(a-p)/l;nn=h/l;
    Qd(W,x-a,y0,z+b,x-a,y0,z-b,x-p,y1,z-q,x-p,y1,z+q,-nn,ny,0,col,kb,1,e);Qd(W,x+a,y0,z-b,x+a,y0,z+b,x+p,y1,z+q,x+p,y1,z-q,nn,ny,0,col,kb,1,e);
    if(roof!==0&&p>.5&&q>.5)Qd(W,x-p,y1,z-q,x+p,y1,z-q,x+p,y1,z+q,x-p,y1,z+q,0,1,0,roof||col,1,1,e)};
  const box=(W,x,z,w,d,y0,y1,col,e,kb,roof)=>fr(W,x,z,w,d,w,d,y0,y1,col,e,kb,roof);
  // a round body (r0 at y0, r1 at y1); cap: 0 none, 1 the wall colour, or a colour
  const cyl=(W,x,z,r0,r1,y0,y1,n,col,e,kb,cap)=>{const h=y1-y0,l=hyp(h,r0-r1)||1,ny=(r0-r1)/l,nn=h/l;if(kb===undefined)kb=.72;
    for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,m=(a+b)/2,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
      Qd(W,x+ca*r0,y0,z+sa*r0,x+cb*r0,y0,z+sb*r0,x+cb*r1,y1,z+sb*r1,x+ca*r1,y1,z+sa*r1,Math.cos(m)*nn,ny,Math.sin(m)*nn,col,kb,1,e);
      if(cap)T3(W,x,y1,z,x+ca*r1,y1,z+sa*r1,x+cb*r1,y1,z+sb*r1,0,1,0,cap===1?col:cap,e)}};
  // a flat ring (or a disc when r0 is 0)
  const ann=(W,x,y,z,r0,r1,n,col,e)=>{for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
    if(r0>0)Qd(W,x+ca*r0,y,z+sa*r0,x+cb*r0,y,z+sb*r0,x+cb*r1,y,z+sb*r1,x+ca*r1,y,z+sa*r1,0,1,0,col,1,1,e);else T3(W,x,y,z,x+ca*r1,y,z+sa*r1,x+cb*r1,y,z+sb*r1,0,1,0,col,e)}};
  const dome=(W,x,y,z,r,nl,nm,col,e,sy)=>{sy=sy||1;for(let i=0;i<nl;i++){const t0=i/nl*Math.PI/2,t1=(i+1)/nl*Math.PI/2,r0=Math.cos(t0)*r,r1=Math.cos(t1)*r,y0=y+Math.sin(t0)*r*sy,y1=y+Math.sin(t1)*r*sy,tm=(t0+t1)/2,ct=Math.cos(tm),sn=Math.sin(tm);
    for(let j=0;j<nm;j++){const a=j/nm*TAU,b=(j+1)/nm*TAU,m=(a+b)/2;Qd(W,x+Math.cos(a)*r0,y0,z+Math.sin(a)*r0,x+Math.cos(b)*r0,y0,z+Math.sin(b)*r0,x+Math.cos(b)*r1,y1,z+Math.sin(b)*r1,x+Math.cos(a)*r1,y1,z+Math.sin(a)*r1,Math.cos(m)*ct,sn,Math.sin(m)*ct,col,.78+.22*i/nl,.78+.22*(i+1)/nl,e)}}};
  // a beam from a to b (near level): top, underside and two sides
  const beam=(W,ax,ay,az,bx,by,bz,w,h,col,e,top,open)=>{const dx=bx-ax,dz=bz-az,l=hyp(dx,dz)||1,nx=dz/l,nz=-dx/l,sx=nx*w/2,sz=nz*w/2,t=h/2;
    Qd(W,ax-sx,ay+t,az-sz,ax+sx,ay+t,az+sz,bx+sx,by+t,bz+sz,bx-sx,by+t,bz-sz,0,1,0,top||col,1,1,e);if(!open)Qd(W,ax-sx,ay-t,az-sz,ax+sx,ay-t,az+sz,bx+sx,by-t,bz+sz,bx-sx,by-t,bz-sz,0,-1,0,col,.7,.7,e);
    Qd(W,ax+sx,ay-t,az+sz,bx+sx,by-t,bz+sz,bx+sx,by+t,bz+sz,ax+sx,ay+t,az+sz,nx,0,nz,col,.8,1,e);Qd(W,ax-sx,ay-t,az-sz,bx-sx,by-t,bz-sz,bx-sx,by+t,bz-sz,ax-sx,ay+t,az-sz,-nx,0,-nz,col,.8,1,e)};
  // a flat strip of light from a to b
  const line=(W,ax,ay,az,bx,by,bz,w,col,e)=>{const dx=bx-ax,dz=bz-az,l=hyp(dx,dz)||1,sx=dz/l*w/2,sz=-dx/l*w/2;Qd(W,ax-sx,ay,az-sz,ax+sx,ay,az+sz,bx+sx,by,bz+sz,bx-sx,by,bz-sz,0,1,0,col,1,1,e)};
  const lamp=(x,y,z,s,col)=>fr(Q,x,z,s,s,s,s,y,y+s,col,1,1,col);
  const mast=(x,z,y0,hh)=>{fr(S,x,z,3.4,3.4,.9,.9,y0,y0+hh,MT,0,.9,0);lamp(x,y0+hh,z,4.5,RD)};
  const wcol=r=>r<.42?WW:r<.6?AM:r<.86?WC:WP;
  const R1=(li,k)=>coRnd(id,li,k);
  // lit floors round a box
  const bands=(x,z,w,d,y0,y1,li,k,max)=>{const H=y1-y0;if(H<10)return;const nb=Math.max(1,Math.min(max||6,Math.floor(H/20))),sp=H/nb,bh=Math.min(9,sp*.42);
    for(let i=0;i<nb;i++){const r=R1(li,k+i);if(r<.1)continue;const yb=y0+sp*(i+.5)-bh/2;fr(Q,x,z,w+1.6,d+1.6,w+1.6,d+1.6,yb,yb+bh,wcol(R1(li,k+i+50)),.32+.6*r*r,.85,0)}};
  // lit strips up the four faces of a tower that may taper (w0 x d0 at y0, w1 x d1 at y1)
  const strips=(x,z,w0,d0,w1,d1,y0,y1,li,k,ns)=>{if(y1-y0<8)return;const o=.9,a=w0/2,b=d0/2,p=w1/2,q=d1/2,F=[[x-a,z-b-o,x+a,z-b-o,x-p,z-q-o,x+p,z-q-o,0,-1],[x+a,z+b+o,x-a,z+b+o,x+p,z+q+o,x-p,z+q+o,0,1],[x-a-o,z+b,x-a-o,z-b,x-p-o,z+q,x-p-o,z-q,-1,0],[x+a+o,z-b,x+a+o,z+b,x+p+o,z-q,x+p+o,z+q,1,0]];
    for(let f=0;f<4;f++){const A=F[f];for(let j=0;j<ns;j++){const r=R1(li,k+f*5+j);if(r<.08)continue;const u0=(j+.25)/ns,u1=(j+.75)/ns,cl=wcol(R1(li,k+f*5+j+60));
      Qd(Q,A[0]+(A[2]-A[0])*u0,y0,A[1]+(A[3]-A[1])*u0,A[0]+(A[2]-A[0])*u1,y0,A[1]+(A[3]-A[1])*u1,A[4]+(A[6]-A[4])*u1,y1,A[5]+(A[7]-A[5])*u1,A[4]+(A[6]-A[4])*u0,y1,A[5]+(A[7]-A[5])*u0,A[8],0,A[9],cl,.7,1,.28+.6*r*r)}}};
  // ---- towers of the core, the midtown and the satellite centres
  const tower=(b,f,y)=>{const x=b.x,z=b.z,w=b.w,d=b.d,h=b.h,li=b.li,yb=f.lo,r=R1(li,11),wc=scaleC(WA[Math.floor(R1(li,13)*3)%3],.9+.18*R1(li,12)),gl=scaleC(GLS,.85+.3*R1(li,14)),top=y+h;
    if(h<70){// a mid-rise: a block, an L, or a slab on a podium
      if(r<.45){const h1=h*.58,ox=(R1(li,15)-.5)*w*.2,oz=(R1(li,16)-.5)*d*.2;box(S,x,z,w,d,yb,y+h1,wc,.08,.68,R1(li,17)<PAL.gr?GRN:RF);bands(x,z,w,d,y+3,y+h1-2,li,100,2);box(S,x+ox,z+oz,w*.66,d*.66,y+h1,top,gl,.1,.85,RF);strips(x+ox,z+oz,w*.66,d*.66,w*.66,d*.66,y+h1+2,top-2,li,110,3);box(S,x+ox,z+oz,w*.22,d*.22,top,top+5,DK,.04,1);
        put(x-w/2,x+w/2,z-d/2,z+d/2,yb,y+h1);put(x+ox-w*.33,x+ox+w*.33,z+oz-d*.33,z+oz+d*.33,y+h1,top+5)}
      else if(r<.75){const d1=d*.45,w2=w*.45,h2=h*.68;box(S,x,z-d*.275,w,d1,yb,top,wc,.08,.68,RF);bands(x,z-d*.275,w,d1,y+3,top-2,li,100,3);box(S,x-w*.275,z+d*.225,w2,d*.55,yb,y+h2,scaleC(wc,.93),.08,.7,R1(li,17)<PAL.gr+.2?GRN:RF);bands(x-w*.275,z+d*.225,w2,d*.55,y+3,y+h2-2,li,110,2);
        put(x-w/2,x+w/2,z-d/2,z-d*.05,yb,top);put(x-w/2,x-w*.05,z-d*.05,z+d/2,yb,y+h2)}
      else{box(S,x,z,w,d,yb,y+11,scaleC(wc,.9),.07,.75,R1(li,17)<PAL.gr+.15?GRN:RF);fr(Q,x,z,w+1.6,d+1.6,w+1.6,d+1.6,y+3.5,y+7.5,WW,.75,.85,0);const sw=w*.46;box(S,x,z,sw,d*.84,y+11,top,gl,.1,.85,RF);strips(x,z,sw,d*.84,sw,d*.84,y+14,top-3,li,100,3);put(x-w/2,x+w/2,z-d/2,z+d/2,yb,y+11);put(x-sw/2,x+sw/2,z-d*.42,z+d*.42,yb,top)}
      return}
    if(r<.3){// stepped: two or three tiers, a crown and a mast
      const n=h>200?3:2,ox=(R1(li,15)-.5)*w*.14,oz=(R1(li,16)-.5)*d*.14;let y0=yb,ww=w,dd=d,cx=x,cz=z;
      for(let k=0;k<n;k++){const y1=y+h*(n===3?[.48,.78,1][k]:[.62,1][k]),ys=Math.max(y0,y);box(S,cx,cz,ww,dd,y0,y1,k%2?gl:wc,.08,k?.85:.66,RF);if(k%2)strips(cx,cz,ww,dd,ww,dd,ys+3,y1-3,li,100+k*30,3);else bands(cx,cz,ww,dd,ys+4,y1-2,li,100+k*30,k?4:7);
        put(cx-ww/2,cx+ww/2,cz-dd/2,cz+dd/2,y0,y1);if(!k)b.br={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,yf:y,yt:y1};y0=y1;ww*=.7;dd*=.7;cx+=ox;cz+=oz}
      cx-=ox;cz-=oz;box(S,cx,cz,ww*.6,dd*.6,top,top+6,DK,.04,1);if(R1(li,18)<.4)fr(S,cx,cz,ww/.7+1.4,dd/.7+1.4,ww/.7+1.4,dd/.7+1.4,top-6,top-1.5,fc,.45,1,0);if(h>160)mast(cx,cz,top+6,16+h*.09);return}
    if(r<.5){// a tapered glass tower: strips of light, dark belts, a lit crown in the owner's colour
      const k=.5+.25*R1(li,15),H=top-yb,ka=1-(1-k)*(y+4-yb)/H;fr(S,x,z,w,d,w*k,d*k,yb,top,gl,.1,.6,RF);strips(x,z,w*ka,d*ka,w*k,d*k,y+4,top-3,li,100,h>300?4:3);
      for(let i=1;i<=(h>300?3:2);i++){const yy=y+h*i/(h>300?4:3),q0=1-(1-k)*(yy-yb)/H,q1=1-(1-k)*(yy+7-yb)/H;fr(S,x,z,w*q0+2.6,d*q0+2.6,w*q1+2.6,d*q1+2.6,yy,yy+7,DK,.03,1,0)}
      box(S,x,z,w*k*.5,d*k*.5,top,top+7,fc,.55,1);if(h>220)mast(x,z,top+9,20+h*.1);put(x-w/2,x+w/2,z-d/2,z+d/2,yb,top+9);return}
    if(r<.65){// a round tower: rings of light and a glass cap
      const rr=Math.min(w,d)*.47,k=.8,H=top-yb,nb=Math.min(5,Math.max(2,Math.floor(h/45)));cyl(S,x,z,rr,rr*k,yb,top,10,wc,.08,.62,0);
      for(let i=0;i<nb;i++){const yy=y+h*(i+.5)/nb,ra=rr*(1-(1-k)*(yy-yb)/H)+1,e=R1(li,100+i);if(e>.1)cyl(Q,x,z,ra,ra-.3,yy-4,yy+4,10,wcol(R1(li,150+i)),.45+.5*e,.8,0)}
      dome(S,x,top,z,rr*k,2,10,gl,.14,.55);if(h>160)mast(x,z,top+rr*k*.5,14+h*.08);put(x-rr,x+rr,z-rr,z+rr,yb,top+rr*k*.55);return}
    if(r<.82){// twin slabs joined by bridges
      const ax=w>=d,sw=(ax?w:d)*.4,o=(ax?w:d)*.3,h2=h*(.76+.18*R1(li,15));for(let s=-1;s<=1;s+=2){const sx=ax?x+s*o:x,sz=ax?z:z+s*o,ww=ax?sw:w,dd=ax?d:sw,hh=s<0?h:h2,cl=s<0?wc:scaleC(wc,.92);
        box(S,sx,sz,ww,dd,yb,y+hh,cl,.08,.66,RF);bands(sx,sz,ww,dd,y+4,y+hh-2,li,100+(s+1)*20,6);put(sx-ww/2,sx+ww/2,sz-dd/2,sz+dd/2,yb,y+hh)}
      for(const q of h>200?[.42,.78]:[.6]){const yy=y+h2*q,bw=ax?(o*2-sw)+2:w*.5,bd=ax?d*.5:(o*2-sw)+2;box(S,x,z,bw,bd,yy,yy+11,MT,.05,.9);fr(Q,x,z,ax?bw-2:bw+1.6,ax?bd+1.6:bd-2,ax?bw-2:bw+1.6,ax?bd+1.6:bd-2,yy+3.5,yy+7.5,WC,.85,1,0)}
      box(S,ax?x-o:x,ax?z:z-o,(ax?sw:w)*.5,(ax?d:sw)*.5,top,top+6,DK,.04,1);if(h>200)mast(ax?x-o:x,ax?z:z-o,top+6,14+h*.08);return}
    // a slab between two fins that rise past the roof
    {const ax=R1(li,15)<.5,bw=ax?w*.78:w,bd=ax?d:d*.78,fh=top+h*.1+6;box(S,x,z,bw,bd,yb,top,gl,.1,.62,RF);if(R1(li,16)<.5)strips(x,z,bw,bd,bw,bd,y+4,top-3,li,100,4);else bands(x,z,bw,bd,y+4,top-2,li,100,7);
      for(let s=-1;s<=1;s+=2)box(S,ax?x+s*w*.445:x,ax?z:z+s*d*.445,ax?w*.11:w*.7,ax?d*.7:d*.11,yb,fh,s<0?wc:scaleC(wc,.92),.08,.66,fa);
      b.br={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,yf:y,yt:top};box(S,x,z,bw*.4,bd*.4,top,top+5,DK,.04,1);if(h>260)mast(x,z,top+5,18+h*.08);put(x-w/2,x+w/2,z-d/2,z+d/2,yb,fh)}};
  // ---- homes: rows of slabs, a slab on a garden podium, point towers, a dome habitat or a terrace
  const habdome=(b,f,y)=>{const r=Math.min(b.w,b.d)*.44,wc=WA[Math.floor(R1(b.li,13)*3)%3];cyl(S,b.x,b.z,r,r,f.lo,y+6,10,wc,.07,.7,0);dome(S,b.x,y+6,b.z,r,3,10,[.62,.72,.8],.12,.62);cyl(Q,b.x,b.z,r+.9,r+.9,y+1.5,y+4.8,10,WW,.5+.4*R1(b.li,30),.85,0);
    cyl(S,b.x,b.z,r*.16,r*.16,y+6+r*.6,y+6+r*.62+4,6,fa,.3,1,1);put(b.x-r,b.x+r,b.z-r,b.z+r,f.lo,y+6+r*.62)};
  const resi=(b,f,y,v)=>{const x=b.x,z=b.z,w=b.w,d=b.d,h=b.h,li=b.li,yb=f.lo,wc=scaleC(WA[Math.floor(R1(li,13)*3)%3],.92+.16*R1(li,12)),rr=R1(li,17),rf=rr<PAL.gr?GRN:rr<PAL.gr+.22?PAL.rf:rr>.94?fa:RF;
    if(v<.42){const n=(b.t<.62?3:2)+(R1(li,18)<.5?1:0),ax=R1(li,19)<.5;for(let i=0;i<n;i++){const o=(i+.5)/n-.5,hh=h*(.7+.5*R1(li,20+i)),sx=ax?x:x+o*w,sz=ax?z+o*d:z,sw=ax?w:w/n*.56,sd=ax?d/n*.56:d;
        box(S,sx,sz,sw,sd,yb,y+hh,wc,.07,.7,rf);bands(sx,sz,sw,sd,y+3,y+hh-2,li,30+i*8,2);put(sx-sw/2,sx+sw/2,sz-sd/2,sz+sd/2,yb,y+hh)}}
    else if(v<.66){const sw=w*.34,sx=x+(R1(li,18)<.5?-1:1)*w*.3,hh=h*1.25+9;box(S,x,z,w,d,yb,y+9,scaleC(wc,.9),.06,.75,rr<PAL.gr+.15?GRN:RF);fr(Q,x,z,w+1.6,d+1.6,w+1.6,d+1.6,y+3,y+6.5,WW,.5+.4*rr,.85,0);box(S,sx,z,sw,d*.9,y+9,y+hh,wc,.07,.85,rf);bands(sx,z,sw,d*.9,y+11,y+hh-2,li,30,3);
      put(x-w/2,x+w/2,z-d/2,z+d/2,yb,y+9);put(sx-sw/2,sx+sw/2,z-d*.45,z+d*.45,yb,y+hh)}
    else if(v<.86){const n=2+(rr<.4?1:0),s=Math.min(w,d)*.3;for(let i=0;i<n;i++){const px=x+[-.3,.3,.3][i]*w,pz=z+[-.28,.28,-.28][i]*d,hh=h*(1.3+.7*R1(li,20+i));box(S,px,pz,s,s,yb,y+hh,i===1?scaleC(wc,.93):wc,.07,.68,rf);bands(px,pz,s,s,y+3,y+hh-2,li,30+i*8,3);put(px-s/2,px+s/2,pz-s/2,pz+s/2,yb,y+hh)}}
    else if(R1(li,21)<PAL.dome)habdome(b,f,y);
    else{const nx=b.t<.62?3:2;for(let i=0;i<nx;i++)for(let j=0;j<2;j++){const q=i*2+j,px=x+((i+.5)/nx-.5)*w,pz=z+(j-.5)*d*.5,sw=w/nx*(.5+.3*R1(li,40+q)),sd=d*.5*(.5+.3*R1(li,46+q)),hh=Math.max(9,h*(.35+.8*R1(li,52+q))),r2=R1(li,58+q);
        box(S,px,pz,sw,sd,yb,y+hh,q%3?wc:scaleC(wc,.92),.07,.72,r2<PAL.gr?GRN:r2<PAL.gr+.3?PAL.rf:RF);if(hh>14)fr(Q,px,pz,sw+1.6,sd+1.6,sw+1.6,sd+1.6,y+hh*.45,y+hh*.45+4,wcol(r2),.45+.5*R1(li,64+q),.85,0);put(px-sw/2,px+sw/2,pz-sd/2,pz+sd/2,yb,y+hh)}}};
  // ---- industry
  const tanks=(b,f,y)=>{const x=b.x,z=b.z,w=b.w,d=b.d,li=b.li,r=Math.min(w*.15,d*.3);box(S,x,z,w,d,f.lo,y,FD,.04,.75,scaleC(FD,1.08));
    for(let i=0;i<3;i++){const tx=x+(i-1)*w*.33,tz=z-d*.12+(R1(li,20+i)-.5)*d*.1,hh=b.h*(.8+.5*R1(li,24+i));cyl(S,tx,tz,r,r,y,y+hh,8,TK,.05,.78,scaleC(TK,1.06));if(i===1)cyl(S,tx,tz,r+.6,r+.6,y+hh*.62,y+hh*.62+3.5,8,fc,.3,1,0);put(tx-r,tx+r,tz-r,tz+r,f.lo,y+hh)}
    beam(S,x-w*.42,y+5,z+d*.3,x+w*.42,y+5,z+d*.3,3.2,3.2,MT,.03);box(S,x+w*.28,z+d*.36,w*.3,d*.18,y,y+9,WA[1],.06,.8,RF);lamp(x-w*.4,y+7,z+d*.3,3,AM);lamp(x,y+7,z+d*.3,3,AM)};
  const factory=(b,f,y)=>{const x=b.x,z=b.z,w=b.w,d=b.d,li=b.li,hh=b.h,wc=scaleC(WA[1],.86),sd=d*.66,sz=z-d*.14;box(S,x,z,w,d,f.lo,y,FD,.04,.75,scaleC(FD,1.05));box(S,x,sz,w*.94,sd,y,y+hh,wc,.06,.75,RF);
    for(let i=0;i<3;i++)fr(S,x+(i-1)*w*.31,sz,w*.3,sd,.6,sd,y+hh,y+hh+7,RF,.05,.85,0);fr(Q,x,sz,w*.94+1.6,sd+1.6,w*.94+1.6,sd+1.6,y+3,y+6.5,WW,.55+.4*R1(li,30),.85,0);put(x-w*.47,x+w*.47,sz-sd/2,sz+sd/2,f.lo,y+hh+7);
    for(let i=0;i<2;i++){const tx=x+(i?.24:-.2)*w,tz=z+d*.4,sh=70+60*R1(li,20+i);cyl(S,tx,tz,4.6,3,y,y+sh,6,[.72,.7,.68],.04,.7,0);cyl(S,tx,tz,3.7,3.5,y+sh-16,y+sh-9,6,[.8,.2,.16],.2,1,0);lamp(tx,y+sh,tz,3.6,RD);put(tx-5,tx+5,tz-5,tz+5,f.lo,y+sh)}};
  const cooling=(b,f,y)=>{const x=b.x,z=b.z,w=b.w,d=b.d,li=b.li,r=Math.min(w*.23,d*.3),cl=[.8,.79,.76];box(S,x,z,w,d,f.lo,y,FD,.04,.75,scaleC(FD,1.05));
    for(let s=-1;s<=1;s+=2){const tx=x+s*w*.25,tz=z-d*.1,H=58+b.h*1.3*(s<0?1:.88);cyl(S,tx,tz,r,r*.6,y,y+H*.7,10,cl,.05,.68,0);cyl(S,tx,tz,r*.6,r*.7,y+H*.7,y+H,10,cl,.05,.92,0);ann(Q,tx,y+H-5,tz,0,r*.66,10,OR,.55);put(tx-r,tx+r,tz-r,tz+r,f.lo,y+H)}
    box(S,x,z+d*.36,w*.8,d*.2,y,y+12,scaleC(WA[1],.85),.06,.8,RF);fr(Q,x,z+d*.36,w*.8+1.6,d*.2+1.6,w*.8+1.6,d*.2+1.6,y+4,y+7,WW,.7,.85,0)};
  const refinery=(b,f,y)=>{const x=b.x,z=b.z,w=b.w,d=b.d,li=b.li;box(S,x,z,w,d,f.lo,y,FD,.04,.75,scaleC(FD,1.05));let px=0,py=0;
    for(let i=0;i<3;i++){const tx=x+(i-1)*w*.24,tz=z-d*.2,hh=45+40*R1(li,20+i);cyl(S,tx,tz,5.5,5,y,y+hh,6,i===1?TK:MT,.05,.72,1);cyl(S,tx,tz,7.5,7.5,y+hh*.55,y+hh*.55+2,6,DK,.03,1,1);cyl(Q,tx,tz,5.9,5.9,y+hh*.55+3,y+hh*.55+6,6,AM,.9,1,0);if(i)beam(S,px,Math.min(py,y+hh)-8,tz,tx,Math.min(py,y+hh)-8,tz,2.4,2.4,MT,.03);px=tx;py=y+hh;put(tx-6,tx+6,tz-6,tz+6,f.lo,y+hh)}
    const fx=x+w*.4,fz=z+d*.38,fh=95+40*R1(li,26);cyl(S,fx,fz,2.4,1.6,y,y+fh,5,MT,.03,.75,0);fr(Q,fx,fz,5.5,5.5,.6,.6,y+fh,y+fh+13,OR,1,1,0);put(fx-3,fx+3,fz-3,fz+3,f.lo,y+fh);
    const sr=Math.min(w,d)*.15,sx=x-w*.26,sz=z+d*.24;cyl(S,sx,sz,sr*.7,sr,y,y+sr*.6,8,MT,.04,.8,0);dome(S,sx,y+sr*.6,sz,sr,2,8,TK,.06);dome(S,sx+sr*2.3,y,sz,sr*.9,2,8,TK,.06);cyl(S,sx,sz,sr+.4,sr+.4,y+sr*.6,y+sr*.6+3,8,fc,.3,1,0);put(sx-sr,sx+sr*3.2,sz-sr,sz+sr,f.lo,y+sr*1.6)};
  const yard=(b,f,y)=>{const x=b.x,z=b.z,w=b.w,d=b.d,li=b.li,CC=[fa,[.72,.46,.26],[.3,.46,.62],TK,[.5,.56,.4]];box(S,x,z,w,d,f.lo,y,FD,.04,.75,scaleC(FD,1.05));
    for(let s=-1;s<=1;s+=2){const sz=z+s*d*.27,hh=13+8*R1(li,20+s);box(S,x-w*.1,sz,w*.74,d*.36,y,y+hh,scaleC(WA[1],.88),.06,.78,s<0&&R1(li,29)<.4?fa:RF);Qd(Q,x-w*.47-.7,y+1,sz+d*.1,x-w*.47-.7,y+1,sz-d*.1,x-w*.47-.7,y+hh*.7,sz-d*.1,x-w*.47-.7,y+hh*.7,sz+d*.1,-1,0,0,WW,.8,1,.75);put(x-w*.47,x+w*.27,sz-d*.18,sz+d*.18,f.lo,y+hh)}
    for(let i=0;i<4;i++){const cz=z+(i-1.5)*d*.2,n=1+Math.floor(R1(li,30+i)*3);box(S,x+w*.39,cz,w*.16,d*.14,y,y+n*5,CC[Math.floor(R1(li,34+i)*5)%5],.05,.85)}};
  // ---- the spaceport quarter
  const hangar=(b,f,y)=>{const x=b.x,z=b.z,w=b.w,d=b.d,li=b.li,r=d*.42,l=w*.86,hh=r*.72,cl=scaleC(WA[1],.95),x0=x-l/2,x1=x+l/2;box(S,x,z,w,d,f.lo,y,FD,.04,.75,scaleC(FD,1.05));
    for(let i=0;i<6;i++){const a=i/6*Math.PI,a2=(i+1)/6*Math.PI,m=(a+a2)/2,ya=y+Math.sin(a)*hh,y2=y+Math.sin(a2)*hh,za=z+Math.cos(a)*r,z2=z+Math.cos(a2)*r;Qd(S,x0,ya,za,x1,ya,za,x1,y2,z2,x0,y2,z2,0,Math.sin(m),Math.cos(m),(i===2||i===3)&&b.k<.2?fa:i%2?cl:scaleC(cl,.93),1,1,.06);
      T3(S,x1,y,z,x1,ya,za,x1,y2,z2,1,0,0,scaleC(cl,.8),.06);T3(S,x0,y,z,x0,ya,za,x0,y2,z2,-1,0,0,scaleC(cl,.8),.06)}
    Qd(Q,x1+.7,y+.5,z-r*.6,x1+.7,y+.5,z+r*.6,x1+.7,y+hh*.62,z+r*.6,x1+.7,y+hh*.62,z-r*.6,1,0,0,WW,.7,1,.8);put(x0,x1,z-r,z+r,f.lo,y+hh)};
  const apron=(b,f,y)=>{const x=b.x,z=b.z,li=b.li,r=Math.min(b.w,b.d)*.44;cyl(S,x,z,r+4,r,f.lo,y+2.5,8,FD,.04,.75,DK);ann(S,x,y+3.3,z,r*.5,r*.58,8,fa,.3);ann(Q,x,y+3.3,z,r*.84,r*.93,8,AM,.9);ext(x,z,f.lo,y+12,r);
    if(R1(li,20)<.65){const a=R1(li,21)<.5,yy=y+5;box(S,x,z,a?30:8,a?8:30,yy-2,yy+5,TK,.05,.8);box(S,x,z,a?9:36,a?36:9,yy,yy+1.4,scaleC(TK,.9),.05,1);box(S,a?x-13:x,a?z:z-13,a?6:1.4,a?1.4:6,yy+5,yy+12,fa,.2,1);lamp(a?x+15:x,yy,a?z:z+15,1.6,WC)}};
  const terminal=(b,f,y)=>{const x=b.x,z=b.z,w=b.w,d=b.d,li=b.li,hh=b.h;box(S,x,z,w,d,f.lo,y,FD,.04,.75,scaleC(FD,1.05));box(S,x,z-d*.2,w*.9,d*.5,y,y+hh,GLS,.1,.75,RF);bands(x,z-d*.2,w*.9,d*.5,y+2,y+hh-1,li,30,2);box(S,x,z+d*.22,w*.22,d*.5,y,y+hh*.55,WA[0],.07,.8,fa);
    put(x-w*.45,x+w*.45,z-d*.45,z+d*.05,f.lo,y+hh);mast(x+w*.36,z-d*.2,y+hh,22)};
  // ---- farms: fields (or solar arrays), greenhouses with grow lights, farm towers, and fish pens on the water
  const fields=(b,f,y,solar)=>{const x=b.x,z=b.z,w=b.w,d=b.d,li=b.li,ax=R1(li,19)<.5,C=solar?[[.14,.2,.36],[.18,.25,.42]]:[[.3,.46,.2],[.5,.47,.24],[.24,.38,.2],[.42,.52,.26]],n=solar?6:5;box(S,x,z,w,d,f.lo,y,solar?FD:[.4,.34,.26],.03,.72,solar?scaleC(FD,1.05):[.34,.3,.22]);
    for(let i=0;i<n;i++){const o=(i+.5)/n-.5,cl=C[Math.floor(R1(li,20+i)*C.length)%C.length],sw=(ax?d:w)/n*(solar?.62:.9);if(ax)Qd(S,x-w*.47,y+.5,z+o*d-sw/2,x+w*.47,y+.5,z+o*d-sw/2,x+w*.47,y+(solar?3:.5),z+o*d+sw/2,x-w*.47,y+(solar?3:.5),z+o*d+sw/2,0,1,0,cl,1,1,solar?.12:.05);
      else Qd(S,x+o*w-sw/2,y+.5,z-d*.47,x+o*w-sw/2,y+.5,z+d*.47,x+o*w+sw/2,y+(solar?3:.5),z+d*.47,x+o*w+sw/2,y+(solar?3:.5),z-d*.47,0,1,0,cl,1,1,solar?.12:.05)}
    if(!solar&&R1(li,27)<.5){cyl(S,x+w*.4,z+d*.4,6,6,y,y+17,6,TK,.05,.8,1);box(S,x+w*.3,z+d*.4,14,10,y,y+8,[.66,.4,.32],.05,.8,RF)}ext(x,z,f.lo,y+18,w*.7)};
  const green=(b,f,y)=>{const x=b.x,z=b.z,w=b.w,d=b.d,li=b.li,gc=R1(li,20)<.6?PK:[.72,1,.78];box(S,x,z,w,d,f.lo,y,FD,.03,.72,[.36,.38,.32]);
    for(let i=0;i<3;i++){const gx=x+(i-1)*w*.31,gw=w*.26,gd=d*.88;box(S,gx,z,gw,gd,y,y+4.5,[.78,.82,.82],.06,.9,0);fr(Q,gx,z,gw,gd,.5,gd,y+4.5,y+10,gc,.5+.35*R1(li,21+i),1,0)}ext(x,z,f.lo,y+10,w*.7)};
  const vfarm=(b,f,y)=>{const x=b.x,z=b.z,li=b.li,r=Math.min(b.w,b.d)*.2,H=62+40*R1(li,20);cyl(S,x,z,r,r*.92,f.lo,y+H,8,WA[0],.07,.66,GRN);
    for(let i=0;i<4;i++){const yy=y+H*(i+.7)/4.4;cyl(S,x,z,r+5,r+5,yy,yy+2.4,8,scaleC(GRN,1.25),.22,1,scaleC(GRN,1.25));cyl(Q,x,z,r+.9,r+.9,yy-8,yy-2,8,PK,.5+.4*R1(li,22+i),.85,0)}put(x-r-5,x+r+5,z-r-5,z+r+5,f.lo,y+H);
    box(S,x+b.w*.3,z+b.d*.3,b.w*.3,b.d*.3,f.lo,y+8,WA[1],.06,.8,RF)};
  const pens=(b)=>{const x=b.x,z=b.z,w=b.w,d=b.d,li=b.li,r=Math.min(w,d)*.21;for(let i=0;i<3;i++){const px=x+[-.26,.26,0][i]*w,pz=z+[-.24,-.24,.25][i]*d;cyl(S,px,pz,r,r,-8,2.4,10,[.76,.76,.72],.05,.8,0);ann(S,px,2.4,pz,r*.84,r,10,[.8,.8,.76],.05);ann(S,px,.8,pz,0,r*.84,10,[.1,.4,.42],.12);lamp(px,2.4,pz+r,2.2,i?AM:CY)}
    beam(S,x-.26*w,1.8,z-.24*d,x+.26*w,1.8,z-.24*d,5,1.6,FD,.04);beam(S,x,1.8,z-.24*d,x,1.8,z+.25*d,5,1.6,FD,.04);ext(x,z,-8,8,w*.7)};
  // ---- every lot
  const flatZ={ind:1,agri:1,port:1,out:1};
  // ---- (5 Dec 2026, user: colony exteriors follow their owner's style in architecture, not just colour) each power builds
  // its own silhouette on the same lots: Halcyon white drums under glass domes with a teal ring; Varkesh corner bastions, a
  // battered plinth, stacks with a furnace light; Ostrova dark spires with brass collars and a violet lamp; the freeports
  // roof billboards in neon, containers and aerials; the Unbound welded hull plates, lean-tos and hung lamps. Nothing here
  // is solid or moves a lot, so pads, tower bays, avenues and collision are as they were.
  const facTop=(b,f,y)=>{if(!FS)return;const zn=b.zn,tall=zn==='core'||zn==='mid';if(!(tall||zn==='res'||zn==='out'||zn==='port'))return;const li=b.li,r=R1(li,71);if(!tall&&r>(zn==='res'?.4:.6))return;if(gas&&!tall)return;
    const x=b.x,z=b.z,w=b.w,d=b.d,h=b.h,top=y+h,m=Math.min(w,d),big=tall&&h>=70;
    if(FS==='halcyon'){const rr=m*(tall?.34:.27),dy=tall?4:1.5;if(tall)cyl(S,x,z,rr,rr,top-3,top+dy,12,[.93,.95,.97],.08,.8,0);dome(S,x,top+dy,z,rr,tall?3:2,tall?12:8,[.5,.84,.86],.18,.7);if(tall)cyl(Q,x,z,rr+1.2,rr+1.2,top+.6,top+2.4,12,[.4,1,.95],.8,1,0);
      if(big)for(const sx of[-1,1])cyl(S,x+sx*w*.36,z,m*.07,m*.07,top-2,top+h*.08+6,8,[.93,.95,.97],.08,.85,[.5,.84,.86])}
    else if(FS==='varkesh'){const t=tall?Math.min(16,8+h*.04):7,DKI=[.2,.16,.15];for(const sx of[-1,1])for(const sz of[-1,1])box(S,x+sx*w*.4,z+sz*d*.4,w*.22,d*.22,top-t,top+t*.8,DKI,.03,.8);
      fr(S,x,z,w*1.16,d*1.16,w*1.02,d*1.02,f.lo,y+Math.min(16,h*.3),[.31,.27,.25],.03,.7,0);
      if(r<.3||big){const sx=x+w*.2,sz=z-d*.2,sh=t*2.4+12;cyl(S,sx,sz,m*.08,m*.055,top-2,top+sh,8,[.18,.15,.14],.03,.8,1);lamp(sx,top+sh,sz,Math.max(4,m*.07),OR)}
      if(tall)fr(Q,x,z,w+1.8,d+1.8,w+1.8,d+1.8,top-t-3,top-t-1.4,OR,.7,1,0)}
    else if(FS==='ostrova'){const sh=Math.max(38,h*(tall?.6:.9)),bw=w*(tall?.34:.3),bd=d*(tall?.34:.3),ST=[.21,.2,.26],BR=[.72,.54,.22];
      fr(S,x,z,bw*1.3,bd*1.3,bw*1.3,bd*1.3,top-3,top+2,BR,.1,.9,BR);fr(S,x,z,bw,bd,.6,.6,top+2,top+2+sh,ST,.04,.8,0);lamp(x,top+2+sh,z,Math.max(2.5,m*.03),[.75,.55,1]);
      if(tall){for(const sx of[-1,1])for(const sz of[-1,1])fr(S,x+sx*w*.42,z+sz*d*.42,w*.1,d*.1,.4,.4,top-2,top+sh*.45,ST,.04,.8,0);fr(Q,x,z,w+1.6,d+1.6,w+1.6,d+1.6,top-6,top-4.8,[.7,.5,1],.7,1,0)}}
    else if(FS==='freeport'){const c1=[PK,CY,AM,[.5,1,.45]][Math.floor(R1(li,72)*4)%4],bh=Math.max(13,Math.min(26,h*.2));box(S,x,z-d*.46,w*.7,1.2,top,top+bh+2,DK,.03,.9);fr(Q,x,z-d*.46-.9,w*.64,.5,w*.64,.5,top+1.5,top+bh+1,c1,.85,1,0);fr(Q,x,z-d*.46+.9,w*.64,.5,w*.64,.5,top+1.5,top+bh+1,c1,.85,1,0);
      for(let i=0;i<3;i++)box(S,x+(R1(li,73+i)-.5)*w*.6,z+R1(li,76+i)*d*.3,m*.2,m*.1,top,top+m*.09*(1+i%2),[[.75,.32,.2],[.2,.5,.6],[.8,.65,.2]][(i+Math.floor(r*9))%3],.05,.85);
      if(tall)mast(x+w*.3,z+d*.3,top,10+h*.05)}
    else if(FS==='unbound'){const RU=[.44,.27,.16],RU2=[.3,.22,.17];
      for(let i=0;i<(tall?4:2);i++){const sd=Math.floor(R1(li,80+i)*4),ox=sd===0?w*.52:sd===1?-w*.52:(R1(li,84+i)-.5)*w*.5,oz=sd===2?d*.52:sd===3?-d*.52:(R1(li,88+i)-.5)*d*.5,pw=sd<2?6:w*(.3+.3*R1(li,90+i)),pd=sd<2?d*(.3+.3*R1(li,90+i)):6,y0=y+h*(.15+.5*R1(li,92+i));box(S,x+ox,z+oz,pw,pd,y0,y0+h*(.18+.2*R1(li,94+i)),i%2?RU:RU2,.03,.85)}
      fr(S,x-w*.2,z+d*.1,w*.5,d*.5,w*.36,d*.54,top,top+Math.max(9,h*.2),RU2,.04,.85,RU);box(S,x+w*.3,z-d*.3,.8,.8,top,top+3,DK,.03,.9);lamp(x+w*.3,top+3,z-d*.3,Math.max(2.4,m*.025),AM)}};
  for(const b of L.B){const f=coFoot(sid,b.x,b.z,b.w,b.d),wet=sea&&f.hi<=4.01,zn=b.zn,k=b.k;let steep=gas?0:f.hi-f.mn;b.wet=wet;b.py=f.hi;
    if(flatZ[zn]&&steep>48){b.w*=.6;b.d*=.6;const f2=coFoot(sid,b.x,b.z,b.w,b.d);f.lo=f2.lo;f.hi=f2.hi;f.mn=f2.mn;steep=f.hi-f.mn;b.py=f.hi;if(steep>48){b.skip=1;continue}}
    if(!flatZ[zn]&&steep>64){const tall=zn==='core'||zn==='mid';for(const q of tall?[.78]:[.56,.6]){b.w*=q;b.d*=q;const f2=coFoot(sid,b.x,b.z,b.w,b.d);f.lo=f2.lo;f.hi=f2.hi;f.mn=f2.mn;steep=f.hi-f.mn;b.py=f.hi;if(steep<=64)break}if(steep>(tall?190:130)){b.skip=1;continue}}
    use(b.x,b.z);let y=f.hi+1;if(!flatZ[zn]&&!wet&&!gas)y=f.hi-Math.min(.7*steep,.5*b.h)+1;
    if(gas){// a floating platform: a deck, a keel and the glow of its lifters
      const P=f.hi;fr(S,b.x,b.z,b.w*.3,b.d*.3,b.w+8,b.d+8,P-36,P,DK,.05,.5,FD);fr(Q,b.x,b.z,b.w*.16,b.d*.16,b.w*.3,b.d*.3,P-44,P-36,CY,.9,1,0);put(b.x-b.w/2-4,b.x+b.w/2+4,b.z-b.d/2-4,b.z+b.d/2+4,P-36,P);f.lo=P-2;y=P+.6}
    else if(wet&&zn!=='agri'){// a deck on the water with a lit waterline
      box(S,b.x,b.z,b.w+8,b.d+8,-9,3.6,FD,.04,.8,scaleC(FD,1.12));if(b.t<.6)fr(Q,b.x,b.z,b.w+9.4,b.d+9.4,b.w+9.4,b.d+9.4,1.4,2.9,AM,.75,1,0);y=4.2}
    facTop(b,f,y);
    if(zn==='core'||zn==='mid')tower(b,f,y);
    else if(zn==='res')resi(b,f,y,k);
    else if(zn==='ind'){if(k<.28)tanks(b,f,y);else if(k<.5)factory(b,f,y);else if(k<.64)cooling(b,f,y);else if(k<.8)refinery(b,f,y);else yard(b,f,y)}
    else if(zn==='agri'){if(wet)pens(b);else if(k<.5)fields(b,f,y);else if(k<.85)green(b,f,y);else vfarm(b,f,y)}
    else if(zn==='port'){if(k<.4)hangar(b,f,y);else if(k<.72)apron(b,f,y);else terminal(b,f,y)}
    else{// an outpost: dome habitats, prefab rows, tanks, hangars, greenhouses or solar arrays
      if(k<.3)habdome(b,f,y);else if(k<.52)resi(b,f,y,.2);else if(k<.66)tanks(b,f,y);else if(k<.8)hangar(b,f,y);else if(K.agri)green(b,f,y);else fields(b,f,y,1)}}
  // ---- sky-bridges between neighbouring towers of the core; causeways between lots over water and between platforms
  {const M=new Map();for(const b of L.B)if(!b.skip)M.set(b.li,b);for(const a of L.B){if(a.skip)continue;for(let s=0;s<2;s++){if(s===0&&a.i>=L.n)continue;const b=M.get(a.li+(s?L.N:1));if(!b)continue;
      if(a.br&&b.br){const A=a.br,Bb=b.br,yy=Math.min(A.yt,Bb.yt)-16;if(yy>Math.max(A.yf,Bb.yf)+50){use((a.x+b.x)/2,(a.z+b.z)/2);for(const q of yy-Math.max(A.yf,Bb.yf)>190?[1,.55]:[1]){const yq=Math.max(A.yf,Bb.yf)+(yy-Math.max(A.yf,Bb.yf))*q;
          if(s===0){const lo=Math.max(A.z0,Bb.z0)+8,hi=Math.min(A.z1,Bb.z1)-8;if(hi-lo>12&&Bb.x0>A.x1){const zc=(lo+hi)/2;beam(S,A.x1-1,yq,zc,Bb.x0+1,yq,zc,12,9,MT,.06);beam(Q,A.x1,yq,zc,Bb.x0,yq,zc,13.4,3.4,WC,.85);put(A.x1,Bb.x0,zc-6,zc+6,yq-5,yq+5)}}
          else{const lo=Math.max(A.x0,Bb.x0)+8,hi=Math.min(A.x1,Bb.x1)-8;if(hi-lo>12&&Bb.z0>A.z1){const xc=(lo+hi)/2;beam(S,xc,yq,A.z1-1,xc,yq,Bb.z0+1,12,9,MT,.06);beam(Q,xc,yq,A.z1,xc,yq,Bb.z0,13.4,3.4,WC,.85);put(xc-6,xc+6,A.z1,Bb.z0,yq-5,yq+5)}}}}}
      if(gas||((a.wet||b.wet)&&a.zn!=='agri'&&b.zn!=='agri')){const ya=gas?a.py-1.6:2.2,yb=gas?b.py-1.6:2.2;use((a.x+b.x)/2,(a.z+b.z)/2);beam(S,a.x,ya,a.z,b.x,yb,b.z,16,2.4,FD,.04,ROAD,1);line(Q,a.x,ya+2,a.z,b.x,yb+2,b.z,4,AM,.9);ext((a.x+b.x)/2,(a.z+b.z)/2,Math.min(ya,yb)-2,Math.max(ya,yb)+2,160)}}}}
  // ---- avenues on pylons: out from the centre and round it, a line of lamps down each
  const way=(P,closed)=>{const n=P.length;if(n<2)return;const H=[];for(let i=0;i<n;i++){const p=P[i];let g=coGround(sid,p.x,p.z);
      {for(const q of[P[closed?(i+1)%n:Math.min(n-1,i+1)],P[closed?(i+n-1)%n:Math.max(0,i-1)]])for(const u of[.25,.5])g=Math.max(g,coGround(sid,p.x+(q.x-p.x)*u,p.z+(q.z-p.z)*u));for(const[u,v]of[[40,0],[-40,0],[0,40],[0,-40]])g=Math.max(g,coGround(sid,p.x+u,p.z+v))}
      p.g=g;H.push(gas?Math.max(40,g+25)+3:sea&&g<=.01?12:Math.max(g,sea?4:-1e9)+(sea?16:26))}
    for(let q=0;q<4;q++)for(let i=closed?0:1;i<(closed?n:n-1);i++){const m=(H[(i+n-1)%n]+H[(i+1)%n])/2;if(H[i]<m)H[i]=m}
    for(let i=0;i<(closed?n:n-1);i++){const j=(i+1)%n,a=P[i],b=P[j];if(!a.ok||!b.ok)continue;const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;use(mx,mz);beam(S,a.x,H[i],a.z,b.x,H[j],b.z,gas?22:18,3,ROAD,.03,scaleC(ROAD,1.25));line(Q,a.x,H[i]+2.3,a.z,b.x,H[j]+2.3,b.z,4.5,AM,.9);
      let lo=Math.min(H[i],H[j])-2;if(!gas&&H[i]-a.g>7){const fl=coFoot(sid,a.x,a.z,8,8).lo;box(S,a.x,a.z,7,7,fl,H[i]-1.4,MT,.03,.7,0);lo=fl}ext(mx,mz,lo,Math.max(H[i],H[j])+3,hyp(b.x-a.x,b.z-a.z)/2+10)}};
  {const okP=(x,z)=>Math.abs(x)<PF.EDGE-300&&Math.abs(z)<PF.EDGE-300&&hyp(x-K.pad.x,z-K.pad.z)>CO_PAD.w;
    for(const a of K.rad){const P=[];for(let r=175;r<=K.R*.97;r+=150){const x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;if(!okP(x,z))break;P.push({x,z,ok:1})}way(P,false)}
    for(const r of K.rings){const n=Math.max(12,Math.round(TAU*r/150)),P=[];for(let i=0;i<n;i++){const a=i/n*TAU,x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;P.push({x,z,ok:okP(x,z)})}way(P,true)}}
  // ---- arcologies: a stepped pyramid with garden terraces (a great dome on a cold world)
  for(const A of K.arcs){const f=coFoot(sid,A.x,A.z,A.w,A.w),y=f.hi+2,x=A.x,z=A.z;use(x,z);
    if(gas){const P=f.hi;cyl(S,x,z,A.w*.74,A.w*.78,P-14,P,16,DK,.05,.8,FD);cyl(S,x,z,A.w*.2,A.w*.74,P-80,P-14,10,MT,.04,.55,0);cyl(Q,x,z,A.w*.12,A.w*.2,P-92,P-80,10,CY,.9,1,0);put(x-A.w*.78,x+A.w*.78,z-A.w*.78,z+A.w*.78,P-80,P)}
    else if(sea&&f.hi<=4.01){box(S,x,z,A.w+60,A.w+60,-9,3.6,FD,.04,.8,scaleC(FD,1.12));fr(Q,x,z,A.w+61,A.w+61,A.w+61,A.w+61,1.6,2.8,AM,.75,1,0)}
    if(PAL.dome>.6){const r=A.w*.5;cyl(S,x,z,r+8,r+8,f.lo,y+18,16,WA[0],.08,.7,FD);cyl(Q,x,z,r+9,r+9,y+5,y+12,16,WW,.7,.85,0);dome(S,x,y+18,z,r,5,16,[.52,.68,.8],.16,.66);
      for(const t of[.35,.75,1.1]){const rr=Math.cos(t)*r+1.2,yy=y+18+Math.sin(t)*r*.66;cyl(Q,x,z,rr+2,rr-2,yy-2.5,yy+2.5,16,WC,.7,1,0)}
      cyl(S,x,z,14,10,y+18+r*.64,y+18+r*.66+22,8,fc,.5,1,1);mast(x,z,y+40+r*.66,40);for(const[q,hh]of[[1,.3],[.8,.5],[.5,.62]])put(x-r*q,x+r*q,z-r*q,z+r*q,f.lo,y+18+r*hh*1.06+(q<.6?24:0))}
    else{const n=5,th=A.h/n;let w=A.w;for(let k=0;k<n;k++){const y0=k?y+th*k:f.lo,y1=y+th*(k+1),w1=w*.91,ys=k?y0:y,q=1-(1-.91)*(ys+5-y0)/(y1-y0);fr(S,x,z,w,w,w1,w1,y0,y1,k%2?WA[1]:WA[0],.08,k?.82:.66,GRN);
        fr(Q,x,z,w1+1.6,w1+1.6,w1+1.6,w1+1.6,y1-8,y1-2,WW,.75,.85,0);strips(x,z,w*q,w*q,w1,w1,ys+5,y1-12,A.li,k*40,7-k);put(x-w/2,x+w/2,z-w/2,z+w/2,y0,y1);w=w1-A.w*.13}
      fr(S,x,z,w,w,3,3,y+A.h,y+A.h+w*.75,GLS,.2,.8,0);fr(S,x,z,w+6,w+6,w+6,w+6,y+A.h,y+A.h+5,fc,.5,1,0);put(x-w/2,x+w/2,z-w/2,z+w/2,y+A.h,y+A.h+w*.75);mast(x,z,y+A.h+w*.75-2,30);
      for(const[u,v]of[[-1,-1],[1,-1],[-1,1],[1,1]])lamp(x+u*A.w*.49,y+th+1,z+v*A.w*.49,6,AM)}}
  // ---- the spaceport: a lit pad on a foundation, with a control tower beside it
  {const s=coPadSpot(c),f=coFoot(sid,s.x,s.z,CO_PAD.w,CO_PAD.w),w=CO_PAD.w,y=f.hi+6;use(s.x,s.z);
    if(gas){cyl(S,s.x,s.z,w*.74,w*.78,y-16,y-2,16,DK,.05,.8,0);cyl(S,s.x,s.z,w*.2,w*.74,y-46,y-16,10,MT,.04,.55,0);cyl(Q,s.x,s.z,w*.12,w*.2,y-55,y-46,10,CY,.9,1,0);cyl(S,s.x,s.z,w*.72,w*.72,y-2,y,16,RF,.04,1,RF)}
    else{fr(S,s.x,s.z,w+12+(y-f.lo)*.3,w+12+(y-f.lo)*.3,w+12,w+12,f.lo,y-2,FD,.04,.62,scaleC(FD,.9));box(S,s.x,s.z,w,w,y-2,y,RF,.04,1,[.4,.41,.44])}
    ann(S,s.x,y+.9,s.z,w*.3,w*.36,24,fc,.4);ann(S,s.x,y+.9,s.z,0,w*.1,12,fa,.3);for(let k=0;k<4;k++){const a=k/4*TAU+TAU/8;line(S,s.x+Math.cos(a)*w*.12,y+.9,s.z+Math.sin(a)*w*.12,s.x+Math.cos(a)*w*.29,y+.9,s.z+Math.sin(a)*w*.29,4,[.82,.82,.8],.15)}
    ann(Q,s.x,y+.9,s.z,w*.42,w*.455,24,AM,.95);for(let k=0;k<12;k++){const a=k/12*TAU;lamp(s.x+Math.cos(a)*w*.47,y,s.z+Math.sin(a)*w*.47,2.6,k%3?AM:CY)}ext(s.x,s.z,f.lo,y+4,w);
    // the control tower: a stem, a glass cab, a mast
    const tx=s.x+w*.7,tz=s.z,tf=coFoot(sid,tx,tz,26,26),ty=tf.hi+1,tb=gas?ty-3:tf.lo;if(gas)cyl(S,tx,tz,8,24,ty-30,ty-1,8,DK,.05,.6,FD);
    fr(S,tx,tz,18,18,11,11,tb,ty+74,WA[0],.08,.66,0);fr(S,tx,tz,13,13,27,27,ty+74,ty+82,DK,.04,.9,0);fr(S,tx,tz,27,27,24,24,ty+82,ty+91,GLS,.2,1,RF);fr(Q,tx,tz,28,28,26,26,ty+84,ty+89,WC,.85,1,0);box(S,tx,tz,12,12,ty+91,ty+94,fc,.4,1);mast(tx,tz,ty+94,14);put(tx-13.5,tx+13.5,tz-13.5,tz+13.5,tb,ty+108)}
  // ---- the colony's heart: a command keep with a mast at an Outpost, a spire from Town up
  {const x=c.x,z=c.z,f=coFoot(sid,x,z,st?290:130,st?290:130),y=f.hi+1;use(x,z);
    if(st===0){if(gas){cyl(S,x,z,74,78,y-10,y-1,10,DK,.05,.8,FD);cyl(S,x,z,16,74,y-36,y-10,8,MT,.04,.55,0);cyl(Q,x,z,10,16,y-44,y-36,8,CY,.9,1,0)}
      cyl(S,x,z,56,50,gas?y-1:f.lo,y+24,8,WA[0],.08,.66,RF);cyl(Q,x,z,54.6,53,y+9,y+15,8,WW,.8,.85,0);cyl(S,x,z,51,51,y+24,y+27,8,fc,.35,1,0);fr(S,x,z,16,16,5,5,y+24,y+96,MT,.04,.8,0);cyl(S,x,z,5,13,y+96,y+104,8,WA[1],.08,.9,GLS);cyl(Q,x,z,12,13.6,y+99,y+103,8,WC,.85,1,0);mast(x,z,y+104,22);put(x-56,x+56,z-56,z+56,gas?y-36:f.lo,y+27);put(x-13,x+13,z-13,z+13,y+27,y+126)}
    else{const hs=HM*1.4,r0=st===3?78:st===2?58:42,pr=132;if(gas){cyl(S,x,z,pr+14,pr+20,y-13,y-1,16,DK,.05,.8,FD);cyl(S,x,z,pr*.25,pr+14,y-61,y-13,10,MT,.04,.55,0);cyl(Q,x,z,pr*.15,pr*.25,y-73,y-61,10,CY,.9,1,0)}
      cyl(S,x,z,pr+6,pr,gas?y-1:f.lo,y+14,12,FD,.05,.68,scaleC(FD,1.15));cyl(S,x,z,pr+1,pr+1,y+14,y+16.5,12,fc,.4,1,0);cyl(Q,x,z,pr+7,pr+2,y+4,y+9,12,WW,.75,.85,0);
      cyl(S,x,z,r0,r0*.3,y+14,y+hs,12,[.9,.91,.94],.12,.6,0);cyl(S,x,z,r0*1.55,r0*.84,y+14,y+hs*.2,6,WA[1],.09,.6,0);for(const u of[.36,.56]){const rr=r0*(1-.7*u)+1.6;cyl(S,x,z,rr,rr-.4,y+hs*u,y+hs*u+hs*.02,12,fc,.5,1,0)}for(let k=2;k<12;k++){const u=k/12,rr=r0*(1-.7*u)+1.2,yy=y+14+(hs-14)*u;cyl(Q,x,z,rr,rr-.3,yy-4-r0*.05,yy+4+r0*.05,12,k%3?WW:WC,.9,1,0)}
      // the sky deck near the top, the needle and the beacon
      const yd=y+hs*.8,rd=r0*.9;cyl(S,x,z,r0*.4,rd,yd-rd*.5,yd,12,WA[1],.08,.8,0);cyl(S,x,z,rd,rd,yd,yd+10,12,GLS,.2,1,0);cyl(Q,x,z,rd+1,rd+1,yd+2.5,yd+7.5,12,WC,.9,1,0);cyl(S,x,z,rd,r0*.3,yd+10,yd+10+rd*.4,12,WA[0],.08,.9,1);
      cyl(S,x,z,r0*.3,r0*.05,y+hs,y+hs*1.12,8,MT,.04,.9,0);cyl(S,x,z,r0*.34,r0*.34,y+hs-9,y+hs,12,fc,.6,1,1);dome(S,x,y+hs*1.12-2,z,r0*.14,3,8,fc,.7);lamp(x,y+hs*1.12+r0*.12,z,7,RD);
      put(x-pr,x+pr,z-pr,z+pr,gas?y-61:f.lo,y+16);put(x-r0*1.4,x+r0*1.4,z-r0*1.4,z+r0*1.4,y+16,y+hs*.2);put(x-r0*.86,x+r0*.86,z-r0*.86,z+r0*.86,y+hs*.2,y+hs*.6);put(x-rd,x+rd,z-rd,z+rd,y+hs*.6,y+hs*1.12+14)}}
  // ---- biodomes (user, 4 Dec 2026): great glass domes on the colony's edge, green inside, lit ribs; on a gas giant a floating
  // platform under each, at sea a deck. Spots are fixed per colony (coDomeSpots), so a new dome never moves the old ones.
  for(const D of coDomeSpots(c,K)){const x=D.x,z=D.z,r=D.r,f=coFoot(sid,x,z,r*2,r*2),y=gas?coDeck(sid,x,z):sea&&f.hi<=4.01?4:f.hi+2;use(x,z);
    if(gas){cyl(S,x,z,r*1.05,r*1.1,y-16,y,20,DK,.05,.8,FD);cyl(S,x,z,r*.25,r*1.05,y-70,y-16,12,MT,.04,.55,0);cyl(Q,x,z,r*.15,r*.25,y-82,y-70,10,CY,.9,1,0)}
    else if(sea&&f.hi<=4.01)cyl(S,x,z,r*1.08,r*1.12,-9,y,20,FD,.04,.8,scaleC(FD,1.12));
    else cyl(S,x,z,r*1.06,r*1.06,f.lo,y,20,FD,.05,.66,scaleC(FD,1.1));
    // glass on a geodesic frame (user, 4 Dec 2026, "more transparent and slicker"): a metal base ring with airlocks, the garden
    // on its floor (lawn, a ring path, a pond, a lit pavilion, trees), light struts, and clear panes. The panes go to the
    // tile's glass list (cur.G), which coDraw blends over the opaque tiles; a tile with a dome keeps its near version far off.
    {const yb=y+9,yf=yb+.6,sy=.8,Rn=(i,k)=>coRnd(c.id,60+D.i*9+i,k),LM=[.8,.82,.86],PTH=[.8,.76,.66],GL=cur.G||(cur.G={a:new Float32Array(4096),n:0});cur.keep=1;
      cyl(S,x,z,r*1.05,r*1.03,y,yb,24,LM,.1,.8,0);ann(S,x,yb,z,r*.95,r*1.03,24,scaleC(LM,1.08),.1);cyl(Q,x,z,r*1.056,r*1.046,y+3,y+6,24,[.7,1,.85],.8,1,0);
      for(let k=0;k<4;k++){const a=D.a+k*TAU/4+.4;fr(S,x+Math.cos(a)*r*1.06,z+Math.sin(a)*r*1.06,r*.14,r*.14,r*.12,r*.12,y,yb+r*.07,LM,.1,.8,scaleC(LM,.9))}
      ann(S,x,yf,z,0,r*.95,24,mixC(GRN,[.3,.62,.26],.6),.3);ann(S,x,yf+.5,z,r*.5,r*.56,24,PTH,.3);
      const pa=D.a+2.1,px=x+Math.cos(pa)*r*.27,pz=z+Math.sin(pa)*r*.27,va=D.a-1,vx=x+Math.cos(va)*r*.28,vz=z+Math.sin(va)*r*.28;
      ann(S,px,yf+.8,pz,0,r*.17,14,[.25,.52,.72],.45);ann(S,px,yf+.6,pz,r*.17,r*.2,14,PTH,.3);
      box(S,vx,vz,r*.2,r*.14,yf,yf+r*.07,[.92,.92,.9],.15,.85,0);box(Q,vx,vz,r*.2+1,r*.14+1,yf+r*.02,yf+r*.05,WW,.85,1,0);box(S,vx,vz,r*.24,r*.18,yf+r*.07,yf+r*.08,LM,.1,1,LM);
      for(let k=0;k<8;k++){const a=D.a+k*TAU/8;lamp(x+Math.cos(a)*r*.53,yf+5,z+Math.sin(a)*r*.53,3,WP)}
      for(let k=0;k<26;k++){const a=Rn(k,1)*TAU,rr=r*(.1+.8*Math.sqrt(Rn(k,2))),tx=x+Math.cos(a)*rr,tz=z+Math.sin(a)*rr;
        if(hyp(tx-px,tz-pz)<r*.25||hyp(tx-vx,tz-vz)<r*.2||Math.abs(rr-r*.53)<r*.06)continue;
        const h=Math.min(Math.sqrt(Math.max(0,r*r-rr*rr))*sy*.8,r*(.1+.22*Rn(k,3))),w=h*(.3+.2*Rn(k,4)),gc=scaleC(mixC(GRN,[.16,.5,.2],.75),.75+.5*Rn(k,5));
        cyl(S,tx,tz,w*.14,w*.1,yf,yf+h*.4,5,[.36,.27,.2],.2,.8,0);
        if(Rn(k,6)<.35)cyl(S,tx,tz,w*.8,0,yf+h*.25,yf+h,6,gc,.3,.7,0);
        else{cyl(S,tx,tz,w*.6,w,yf+h*.35,yf+h*.62,6,gc,.3,.7,0);cyl(S,tx,tz,w,w*.25,yf+h*.62,yf+h,6,scaleC(gc,1.12),.3,.85,1)}}
      // the frame: rings of points, each ring half a step round from the one below, stitched into triangles
      const nl=5,RG=[];for(let i=0;i<nl;i++){const t=i/nl*Math.PI/2,m=Math.max(5,Math.round(18*Math.cos(t))),ring=[];for(let j=0;j<m;j++){const a=D.a+(j+(i%2)*.5)/m*TAU;ring.push([x+Math.cos(a)*Math.cos(t)*r,yb+Math.sin(t)*r*sy,z+Math.sin(a)*Math.cos(t)*r])}RG.push(ring)}
      const top=[x,yb+r*sy,z],sw=r*.0055,strut=(A,B)=>{const mx=(A[0]+B[0])/2-x,my=((A[1]+B[1])/2-yb)/sy,mz=(A[2]+B[2])/2-z,ml=hyp(mx,my,mz)||1,nx=mx/ml,ny=my/ml,nz=mz/ml,dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2];
          let sx=dy*nz-dz*ny,s2=dz*nx-dx*nz,s3=dx*ny-dy*nx;const sl=hyp(sx,s2,s3)||1;sx*=sw/sl;s2*=sw/sl;s3*=sw/sl;const ox=nx*sw,oy=ny*sw,oz=nz*sw;
          Qd(S,A[0]-sx+ox,A[1]-s2+oy,A[2]-s3+oz,A[0]+sx+ox,A[1]+s2+oy,A[2]+s3+oz,B[0]+sx+ox,B[1]+s2+oy,B[2]+s3+oz,B[0]-sx+ox,B[1]-s2+oy,B[2]-s3+oz,nx,ny,nz,LM,1,1,.3);
          Qd(S,A[0]-ox,A[1]-oy,A[2]-oz,A[0]+ox,A[1]+oy,A[2]+oz,B[0]+ox,B[1]+oy,B[2]+oz,B[0]-ox,B[1]-oy,B[2]-oz,sx/sw,s2/sw,s3/sw,LM,.9,.9,.3)},
        pane=(A,B,C)=>{let nx=(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),ny=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),nz=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);const l=hyp(nx,ny,nz)||1,s=(nx*(A[0]-x)+ny*(A[1]-yb)+nz*(A[2]-z)<0?-1:1)/l;
          T3(GL,A[0],A[1],A[2],B[0],B[1],B[2],C[0],C[1],C[2],nx*s,ny*s,nz*s,scaleC([.72,.88,.94],.8+.35*coRnd(c.id,GL.n,D.i)),0)};
      for(let i=0;i<nl;i++){const A=RG[i],m=A.length;for(let j=0;j<m;j++)if(i)strut(A[j],A[(j+1)%m]);
        if(i===nl-1){for(let j=0;j<m;j++){pane(A[j],A[(j+1)%m],top);strut(A[j],top)}break}
        const B=RG[i+1],n=B.length,oa=(i%2)*.5,ob=((i+1)%2)*.5;let a=0,b=0;while(a<m||b<n){if(a<m&&(b>=n||(a+1+oa)/m<=(b+1+ob)/n)){pane(A[a%m],A[(a+1)%m],B[b%n]);a++}else{pane(B[b%n],B[(b+1)%n],A[a%m]);b++}strut(A[a%m],B[b%n])}}
      cyl(S,x,z,r*.03,r*.02,top[1]-1,top[1]+8,8,fc,.5,1,1);lamp(x,top[1]+8,z,4,[.6,1,.7])}
    for(const[q,hh]of[[1,.25],[.8,.5],[.5,.78]])put(x-r*q,x+r*q,z-r*q,z+r*q,gas?y-70:f.lo,y+10+r*hh)}
  // ---- the far version of each tile (optimisation pass, 23 Nov): one box per solid block, a lit band on the tall ones
  for(const h of CH.values()){h.FS={a:new Float32Array(4096),n:0};h.FQ={a:new Float32Array(2048),n:0};if(h.keep)continue;for(const b of h.B){const w=b[1]-b[0],d=b[3]-b[2],ht=b[5]-b[4];if(ht<6||w<4||d<4)continue;const cx=(b[0]+b[1])/2,cz=(b[2]+b[3])/2,hh=((cx*13.1+cz*7.7)|0)&3;
    box(h.FS,cx,cz,w,d,b[4],b[5],WA[hh%WA.length]||WA[0],.06,.72,RF);if(ht>45){const n=ht>200?3:ht>100?2:1;for(let k=1;k<=n;k++){const yy=b[4]+ht*(k/(n+1));box(h.FQ,cx,cz,w+1.2,d+1.2,yy-Math.min(6,ht*.03),yy+Math.min(6,ht*.03),k%2?WW:WC,.85,1,0)}}}}
  // ---- one buffer: each tile's walls, then its lights
  let tot=0;for(const h of CH.values())tot+=h.S.n+h.Q.n+h.FS.n+h.FQ.n+(h.G?h.G.n:0);const arr=new Float32Array(tot),ch=[];let o=0;
  for(const h of CH.values()){if(!(h.S.n+h.Q.n))continue;arr.set(h.S.a.subarray(0,h.S.n),o);const s0=o/10;o+=h.S.n;arr.set(h.Q.a.subarray(0,h.Q.n),o);const q0=o/10;o+=h.Q.n;if(h.y0>h.y1){h.y0=0;h.y1=100}
    arr.set(h.FS.a.subarray(0,h.FS.n),o);const f0=o/10;o+=h.FS.n;arr.set(h.FQ.a.subarray(0,h.FQ.n),o);const fq0=o/10;o+=h.FQ.n;const g0=o/10,gn=h.G?h.G.n/10:0;if(gn){arr.set(h.G.a.subarray(0,h.G.n),o);o+=h.G.n}
    const kp=h.keep;ch.push({x:h.x,y:(h.y0+h.y1)/2,z:h.z,r:hyp(h.r,(h.y1-h.y0)/2)+30,s0,sn:h.S.n/10,q0,qn:h.Q.n/10,f0:kp?s0:f0,fn:kp?h.S.n/10:h.FS.n/10,fq0:kp?q0:fq0,fqn:kp?h.Q.n/10:h.FQ.n/10,g0,gn})}
  const buf=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,buf);G.bufferData(G.ARRAY_BUFFER,arr,G.STATIC_DRAW);curMesh=null;
  L.grid=grid;L.mesh={buf,n:tot/10,mode:G.TRIANGLES,ch};return L.mesh}
// drawn tile by tile: each takes the haze of its distance (the terrain's fog), and its lights are dark glass by day
const CO_GLASS=[.17,.24,.34],_coFw={x:0,y:0,z:1};
// in front of the camera? (from the camera's own orientation: the docked camera doesn't refresh the renderer's view axes)
function coSee(x,y,z,r){return(x-cam.x)*_coFw.x+(y-cam.y)*_coFw.y+(z-cam.z)*_coFw.z>-r}
function coFogAt(x,y,z){const Lk=W&&W.pfLook;return Lk?Math.min(.94,1-Math.exp(-hyp(x-cam.x,y-cam.y,z-cam.z)*Lk.fog)):0}
let CO_LOD=3200;const CO_DOME_A=.22;
function coDraw(c){const M=coBuild(c),Lk=W.pfLook,hz=Lk?Lk.hor:ZERO3,lk=pfSm(.3,.8,Lk?Lk.night:0),u=PM.u;qRot(cam.q,0,0,1,_coFw);useMesh();mModel(MM,0,PF.Y,0,_coq0,1,1,1);G.uniformMatrix4fv(u.uM,false,typeof crM==='function'?crM(MM):MM);G.uniform1f(u.uA,1);G.bindBuffer(G.ARRAY_BUFFER,M.buf);attribs([3,3,4],10);
  const tk=.12+.88*lk,gk=(1-lk)*(Lk?.4+.6*(1-clamp(Lk.night,0,1)):1),g0=CO_GLASS[0]*gk,g1=CO_GLASS[1]*gk,g2=CO_GLASS[2]*gk;
  for(const h0 of M.ch){if(!coSee(h0.x,PF.Y+h0.y,h0.z,h0.r))continue;const F=coFogAt(h0.x,PF.Y+h0.y,h0.z),k=1-F,far=hyp(h0.x-cam.x,PF.Y+h0.y-cam.y,h0.z-cam.z)-h0.r>CO_LOD,h=far?{sn:h0.fn,s0:h0.f0,qn:h0.fqn,q0:h0.fq0}:h0;
    if(h.sn){G.uniform3f(u.uEm,hz[0]*F,hz[1]*F,hz[2]*F);G.uniform3f(u.uTint,k,k,k);G.drawArrays(G.TRIANGLES,h.s0,h.sn)}if(h.qn){const Fq=F*(1-.6*lk),kq=(1-Fq)*tk*(1+.7*lk*F);G.uniform3f(u.uEm,hz[0]*Fq+g0*k,hz[1]*Fq+g1*k,hz[2]*Fq+g2*k);G.uniform3f(u.uTint,kq,kq,kq);G.enable(G.POLYGON_OFFSET_FILL);G.polygonOffset(-1.5,-6);G.drawArrays(G.TRIANGLES,h.q0,h.qn);G.disable(G.POLYGON_OFFSET_FILL)}}
  // the biodomes' glass: blended over the opaque tiles, no depth written (the shader's colour is premultiplied by uA)
  let gl=0;for(const h of M.ch){if(!h.gn||!coSee(h.x,PF.Y+h.y,h.z,h.r))continue;if(!gl){gl=1;G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE_MINUS_SRC_ALPHA);G.depthMask(false);G.uniform1f(u.uA,CO_DOME_A)}
    const F=coFogAt(h.x,PF.Y+h.y,h.z),k=1-F,s=F+.35*k;G.uniform3f(u.uEm,hz[0]*s,hz[1]*s,hz[2]*s);G.uniform3f(u.uTint,k,k,k);G.drawArrays(G.TRIANGLES,h.g0,h.gn)}
  if(gl){G.disable(G.BLEND);G.depthMask(true);G.uniform1f(u.uA,1)}
  curMesh=null}
// the ground it covers is tinted by district (and the terrain mesh is rebuilt when the colony's footprint changes)
const CO_URB={};
{const o=pfCol;pfCol=function(ty,h,sl,w,x,z,s,sid){const r=o.apply(this,arguments);try{const U=CO_URB[sid];if(U&&r&&!w){const d=hyp(x-U.x,z-U.z);if(d<U.R*1.06){const c=coById(U.id);if(!c||c.stage!==U.st)return r;
  const Z=coZone(coCfg(c),x,z),n=pfVN(x/90,z/90,77),n2=pfVN(x/260,z/260,91),zn=Z.zn;let k=clamp((U.R*1.06-d)/(U.R*.1),0,1)*.92*(1-.65*pfSm(.42,.8,sl)),g;
  if(zn==='core'||zn==='mid'){const v=.34+n*.07;g=[v,v*1.06,v*1.2]}else if(zn==='ind'){const v=.27+n*.07;g=[v*1.02,v,v*1.04]}else if(zn==='port'){const v=.25+n*.05;g=[v,v*1.05,v*1.2]}
  else if(zn==='agri'){g=n2<.5?[.3,.43,.2]:[.48,.45,.25];k*=.9}else if(zn==='out'){const v=.36+n*.08;g=[v,v*1.04,v*1.14];k*=.8}else{const v=.37+n*.09;g=[v,v*1.05,v*1.16];if(n2>.66){g=pfMix(g,r,.5)}}
  return[r[0]+(g[0]-r[0])*k,r[1]+(g[1]-r[1])*k,r[2]+(g[2]-r[2])*k]}}}catch(e){}return r}}
function coUrbSync(sid){const c=coOf(sid),want=c&&!pfGas(sid)?{x:c.x,z:c.z,R:CO_R[c.stage],id:c.id,st:c.stage}:null,have=CO_URB[sid];
  if(JSON.stringify(want)===JSON.stringify(have||null))return;if(want)CO_URB[sid]=want;else delete CO_URB[sid];const M=PFM[sid];if(M){try{G.deleteBuffer(M.vb);G.deleteBuffer(M.ib)}catch(e){}delete PFM[sid]}}
// ---- air traffic: liners on high circuits and on straight lanes across the colony, shuttles climbing out of the spaceport
function coPlaneMesh(){if(MESH.coPlane)return MESH.coPlane;const g=new GB(),Wt=[.88,.89,.92],D=[.3,.32,.36],Gl=[.16,.24,.34],Rd=[1,.25,.2],Gr=[.3,1,.45],Wn=[1,.93,.74],qz=qAxis(1,0,0,Math.PI/2,q0()),up=[0,-50,0];
  // the fuselage along z (nose at +z), nose and tail cones, a dark belly keel
  g.set(0,0,0,qz);g.cyl(3.1,3.1,40,8,Wt,0,false);g.set(0,0,25,qz);g.cyl(3.1,.7,10,8,Wt,0);g.set(0,.5,-26,qz);g.cyl(1.1,3.1,12,8,Wt,0);g.set(0,1.1,24);g.box(3.6,1.5,5,Gl,.35);g.set(0,-2.6,0);g.box(3.2,1.2,30,D,0);
  // swept wings, tailplanes and the fin
  g.T=null;for(const s of[-1,1]){g.quad([s*2.6,-.6,7],[s*2.6,-.6,-5],[s*27,.9,-12],[s*27,.9,-7.5],Wt,0,up);g.quad([s*2.6,-1.3,7],[s*2.6,-1.3,-5],[s*27,.5,-12],[s*27,.5,-7.5],D,0,[0,50,0]);g.quad([s*1.5,1,-21],[s*1.5,1,-27],[s*10,1.6,-30],[s*10,1.6,-27],Wt,0,up)}
  g.quad([0,2.5,-19],[0,2.5,-28],[0,11,-31],[0,11,-27],D,0,[50,0,0]);g.quad([.3,2.5,-19],[.3,2.5,-28],[.3,11,-31],[.3,11,-27],D,0,[-50,0,0]);
  for(const s of[-1,1]){g.set(s*10,-2.6,2,qz);g.cyl(1.7,2,8,8,D,0);g.set(s*10,-2.6,-2.2,qz);g.cyl(1.2,1.2,.6,8,[1,.7,.4],.9)}
  // lights: wingtips, tail, a belly strobe and the cabin's two rows of windows
  g.set(-27,.8,-9.5);g.box(1.5,1.5,1.5,Rd,1);g.set(27,.8,-9.5);g.box(1.5,1.5,1.5,Gr,1);g.set(0,11.4,-29);g.box(1.2,1.2,1.2,Wn,1);g.set(0,-3.5,2);g.box(1.3,1,1.3,Rd,1);
  for(const s of[-1,1]){g.set(s*3,.9,2);g.box(.5,.9,30,Wn,.85)}
  return MESH.coPlane=g.upload()}
const _coqa={x:0,y:0,z:0,w:1},_coqb={x:0,y:0,z:0,w:1},_coP={x:0,y:0,z:0},_coP2={x:0,y:0,z:0},_coq0={x:0,y:0,z:0,w:1},_coTn=new Float32Array(3),_coEm=new Float32Array(3);
// a colony's flight plan, worked out once per layout: every route clears the ground and the towers under it
function coTrafPlan(c,L){if(L.tr)return L.tr;const K=L.cfg,R=Math.max(1600,K.R),n=CO_TRAF[c.stage],T=[],lim=PF.EDGE-700,top=PF.Y+PF.CEIL-500,gy=(x,z)=>K.gas?coDeck(c.sid,x,z):coGround(c.sid,x,z),pad=coPad(c),cy=gy(c.x,c.z)+coTop(c)+200,nl=Math.max(1,Math.round(n/9));
  for(let i=0;i<n;i++){const r=k=>coRnd(c.id,900+i,k),m=i%8;
    if(m<3){// a circuit
      let cx=c.x+(r(6)-.5)*R*.6,cz=c.z+(r(7)-.5)*R*.6,rr=R*(.3+.55*r(2));rr=Math.max(500,Math.min(rr,lim-Math.abs(cx),lim-Math.abs(cz)));let g=cy;for(let q=0;q<16;q++)g=Math.max(g,gy(cx+Math.cos(q/16*TAU)*rr,cz+Math.sin(q/16*TAU)*rr)+450);
      T.push({k:0,cx,cz,rr,alt:Math.min(top,PF.Y+g+r(3)*1600),w:(r(5)<.5?1:-1)*(150+r(4)*150)/rr,ph:r(1)*TAU,sc:1.8})}
    else if(m<7){// a lane: a straight line across the colony, flown one way, several liners in trail
      const ln=i%nl,q=k=>coRnd(c.id,960+ln,k),a=q(1)*Math.PI,o=(q(2)-.5)*R*1.2,hl=Math.sqrt(Math.max(1e5,R*R*1.1-o*o)),ux=Math.cos(a),uz=Math.sin(a),mx=c.x-uz*o,mz=c.z+ux*o,cl=v=>clamp(v,-lim,lim);
      let ax=cl(mx-ux*hl),az=cl(mz-uz*hl),bx=cl(mx+ux*hl),bz=cl(mz+uz*hl);if(q(3)<.5){const t1=ax,t2=az;ax=bx;az=bz;bx=t1;bz=t2}let g=cy;for(let s=0;s<=24;s++)g=Math.max(g,gy(ax+(bx-ax)*s/24,az+(bz-az)*s/24)+500);
      T.push({k:1,ax,az,bx,bz,len:hyp(bx-ax,bz-az)||1,alt:Math.min(top,PF.Y+g+q(4)*900),sp:190+q(5)*90,ph:r(1),sc:1.8})}
    else{// a shuttle: straight up beside the pad, then away and up (every other one flies it in reverse, an arrival)
      const a=K.pa+(r(1)-.5)*2.4;T.push({k:2,x0:pad.x,z0:pad.z,dx:Math.cos(a),dz:Math.sin(a),s0:230,R:R*.8,y0:pad.y+30,alt:1500+r(3)*900,T:46+r(4)*30,ph:r(2),rev:(i>>3)&1,sc:.85})}}
  return L.tr=T}
function coTrafPos(o,t,P){if(o.k===0){const a=o.ph+o.w*t;P.x=o.cx+Math.cos(a)*o.rr;P.z=o.cz+Math.sin(a)*o.rr;P.y=o.alt+Math.sin(t*.05+o.ph)*60}
  else if(o.k===1){const u=(t*o.sp/o.len+o.ph)%1;P.x=o.ax+(o.bx-o.ax)*u;P.z=o.az+(o.bz-o.az)*u;P.y=o.alt}
  else{let u=(t/o.T+o.ph)%1;if(o.rev)u=1-u;const s=o.s0+o.R*Math.pow(u,2.2);P.x=o.x0+o.dx*s;P.z=o.z0+o.dz*s;P.y=o.y0+o.alt*(1-(1-u)*(1-u))}return P}
function coTraffic(c){const L=coLay(c),T=coTrafPlan(c,L),M=coPlaneMesh(),t=W.t,Lk=W.pfLook,hz=Lk?Lk.hor:ZERO3;
  for(const o of T){const P=coTrafPos(o,t,_coP);if(!coSee(P.x,P.y,P.z,60))continue;const N=coTrafPos(o,t+.4,_coP2),dx=N.x-P.x,dy=N.y-P.y,dz=N.z-P.z,hl=hyp(dx,dz);if(hl<1e-3&&Math.abs(dy)<1e-3)continue;
    qAxis(0,1,0,hl>1e-3?Math.atan2(dx,dz):Math.atan2(o.dx||0,o.dz||1),_coqa);qMul(_coqa,qAxis(1,0,0,-clamp(Math.atan2(dy,hl+1e-6),-.5,.5),_coqb),_coqa);if(o.k===0)qMul(_coqa,qAxis(0,0,1,-Math.sign(o.w)*.3,_coqb),_coqa);
    const F=coFogAt(P.x,P.y,P.z),k=1-F;_coTn[0]=_coTn[1]=_coTn[2]=k;_coEm[0]=hz[0]*F;_coEm[1]=hz[1]*F;_coEm[2]=hz[2]*F;mModel(MM,P.x,P.y,P.z,_coqa,o.sc,o.sc,o.sc);drawMesh(M,MM,_coTn,_coEm)}}
{const o=pfScene;pfScene=function(){const r=o.apply(this,arguments);try{if(W&&pfSurf(W.sid)&&cam.y<PF.Y/2){coUrbSync(W.sid);const c=coOf(W.sid);if(c){coDraw(c);useMesh();coTraffic(c)}}}catch(e){console.error(e)}return r}}
// ---- towers are solid
function coCollide(p){const c=coOf(W.sid);if(!c)return;const L=CO_L[c.id];if(!L||!L.grid)return;const r=(p.st&&p.st.radius)||12,y=p.y-PF.Y,a=L.grid.get(Math.floor(p.x/200)+','+Math.floor(p.z/200));if(!a)return;
  for(const b of a){if(p.x<b.x0-r||p.x>b.x1+r||p.z<b.z0-r||p.z>b.z1+r||y<b.y0||y>b.y1+r)continue;if(hyp(p.vx,p.vy,p.vz)>PF.BOOM&&pfCrash(p,'a building'))return;const pen=[[b.y1+r-y,'up'],[p.x-(b.x0-r),'-x'],[b.x1+r-p.x,'+x'],[p.z-(b.z0-r),'-z'],[b.z1+r-p.z,'+z']].sort((u,v)=>u[0]-v[0])[0];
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
