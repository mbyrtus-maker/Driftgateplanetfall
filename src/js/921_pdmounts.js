//@src 921_pdmounts.js
// ============================================================ point-defence mounts (Matt, 10 Dec 2026)
// Matt: "Have fable add the visual for point defense and wire them up for sub targeting."
// Every capital ship, station, depot and outpost carries its point defence as live mounts drawn on its hull: a rotary gun
// under a radome on a turntable (the Brood grow a spore gland). A mount trains on the torpedo it is engaging, spins up and
// throws tracers when it fires, and stands wrecked and drooped when it is destroyed.
//   Capitals    one mount on each point-defence turret the ship already has (6; destroyers 4). The small fixed turret that
//               was part of the hull model there is cut out of the drawn hull, so the live mount takes its place. The
//               sub-target is the one capitals always had ('pd', "Point defence turret N").
//   Stations, depots, outposts   new mounts, set on the hull where a ray from outside first meets the model that is drawn.
//               They are a new sub-target, 'pdm' ("Point defence mount N"; the Brood's "Spore gland N"), each its own
//               target once the shield is down, like a turret mount. Outposts join the sub-target system for this.
// What the torpedo baseline (920_torpbase.js) reads, through its two hooks:
//   pdmFrac(E)   the share of E's point-defence mounts still working (pdWorkFrac for stations and outposts)
//   pdmFx(E,m)   the nearest working mount trains on missile m and fires: tracers, muzzle sparks, the burst at m (fxPdKill)
// Nothing here sets a point-defence %, a torpedo's damage or a count of torpedoes: those are the baseline's.
const PDM={hp:400,hit:16,sCap:.0044,sSt:.58,sOut:.72,piv:9,muz:23,calmRep:.1,far:9000,
  // how many mounts: outposts by level (1 to 5), depots by level (1 to 4), a forward depot, stations; + one per Defence module
  out:[2,2,3,3,4],dep:[3,3,4,4],fwd:2,st:{core:5,free:6,haven:5,hive:6},def:3,ls:null,hooked:0,err:0};
SUBT.st.pdm=PDM.hp;SUBT.nm.pdm='Point defence mount';SUBT.bnm.pdm='Spore gland';SUBT.hit.pdm=1;
function pdmIsOut(rec){return!!rec&&!rec.kind&&rec.cls===undefined&&rec.level!==undefined&&rec.fort!==undefined}
function pdmN(rec){if(!rec)return 0;if(pdmIsOut(rec))return PDM.out[clamp((rec.level||1)-1,0,4)];if(!rec.kind)return 0;let n;
  if(rec.kind==='depot'&&rec.owner!=='brood')n=rec.fwd?PDM.fwd:PDM.dep[clamp((typeof depotLevel==='function'?depotLevel(rec):1)-1,0,3)];
  else if(rec.kind==='depot')n=PDM.dep[1];else n=PDM.st[rec.kind]||PDM.st.core;
  if(rec.owner!=='brood'&&rec.kind!=='hive'&&!rec.fwd){let d=0;try{d=(rec.dev&&rec.dev.def)||0}catch(e){}n+=Math.min(PDM.def,d)}return n}
function pdmArr(rec){if(!rec)return null;if(!rec.sub)rec.sub={};const n=pdmN(rec),v=rec.sub.pdm;if(!Array.isArray(v))rec.sub.pdm=Array.from({length:n},()=>v===undefined?PDM.hp:v);while(rec.sub.pdm.length<n)rec.sub.pdm.push(PDM.hp);return rec.sub.pdm}
function pdmHp(rec,i){const v=rec&&rec.sub&&rec.sub.pdm;if(v===undefined||v===null)return PDM.hp;if(!Array.isArray(v))return v;return v[i]===undefined?PDM.hp:v[i]}
function pdmDown(rec){const n=pdmN(rec);let d=0;for(let i=0;i<n;i++)if(pdmHp(rec,i)<=0)d++;return d}
// the record a structure's mounts are kept on (a neutral freeport has mounts to look at, but is no sub-target)
function pdmRec(E){return!E?null:E.type==='station'?E.rec:E.type==='outpost'?E.o:E.tok||null}
function pdmDead(E,i){if(E.type==='ship'){const tu=E.turrets&&E.turrets[i];return!!(tu&&tu.dead)||!!(E.tok&&E.tok.sub&&subHp(E.tok,'pd',i)<=0)}const rec=pdmRec(E);return!!rec&&pdmHp(rec,i)<=0}
// the share of a target's point-defence mounts still working
function pdmFrac(E){if(!E)return 1;if(E.type==='ship'){const t=E.tok;if(!t||!E.turrets||!E.turrets.length)return 1;const n=E.turrets.length;let up=0;for(let i=0;i<n;i++)if(!pdmDead(E,i))up++;return up/n}
  const rec=pdmRec(E),n=pdmN(rec);if(!n)return 1;return(n-pdmDown(rec))/n}

// ---- where the mounts sit
// a ray against a drawn mesh's own triangles (10 floats a vertex: place, normal, colour): the nearest hit, its face normal
// turned to the ray's origin, and the face's area
function pdmRayMesh(D,nt,o,d){let bt=1e18,bi=-1;const ox=o[0],oy=o[1],oz=o[2],dx=d[0],dy=d[1],dz=d[2];
  for(let t=0;t<nt;t++){const a=t*30,ax=D[a],ay=D[a+1],az=D[a+2],e1x=D[a+10]-ax,e1y=D[a+11]-ay,e1z=D[a+12]-az,e2x=D[a+20]-ax,e2y=D[a+21]-ay,e2z=D[a+22]-az;
    const px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(det>-1e-9&&det<1e-9)continue;const inv=1/det,tx=ox-ax,ty=oy-ay,tz=oz-az,u=(tx*px+ty*py+tz*pz)*inv;if(u<0||u>1)continue;
    const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(dx*qx+dy*qy+dz*qz)*inv;if(v<0||u+v>1)continue;const tt=(e2x*qx+e2y*qy+e2z*qz)*inv;if(tt>1e-4&&tt<bt){bt=tt;bi=t}}
  if(bi<0)return null;const a=bi*30,e1x=D[a+10]-D[a],e1y=D[a+11]-D[a+1],e1z=D[a+12]-D[a+2],e2x=D[a+20]-D[a],e2y=D[a+21]-D[a+1],e2z=D[a+22]-D[a+2];
  let nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;if(nx*dx+ny*dy+nz*dz>0){nx=-nx;ny=-ny;nz=-nz}
  return{p:[ox+dx*bt,oy+dy*bt,oz+dz*bt],n:[nx,ny,nz],area:l/2}}
function pdmBounds(mesh){if(mesh._pdB)return mesh._pdB;const D=mesh.data,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<D.length;i+=10)for(let a=0;a<3;a++){const v=D[i+a];if(v<lo[a])lo[a]=v;if(v>hi[a])hi[a]=v}
  return mesh._pdB={c:[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2],r:Math.hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2}}
// n mounts round a structure, alternately above and below its waist: for each, the best of nine rays from outside (a broad
// face square to the ray, clear of the gun turrets and of the mounts already set)
function pdmCast(mesh,n,avoid,el0,gap,rad){const D=mesh.data,nt=Math.floor(mesh.n/3),B=pdmBounds(mesh),A0=Math.pow(B.r*.05,2),out=[];
  for(let i=0;i<n;i++){const C=[];
    for(const da of[0,.24,-.24])for(const de of[0,.22,-.22]){const a=i/n*TAU+.9+da,e=(i%2?-1:1)*el0+de,d=[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)];
      const h=pdmRayMesh(D,nt,[B.c[0]+d[0]*B.r*2.2,B.c[1]+d[1]*B.r*2.2,B.c[2]+d[2]*B.r*2.2],[-d[0],-d[1],-d[2]]);if(!h)continue;
      h.sc=Math.min(1,h.area/A0)+(h.n[0]*d[0]+h.n[1]*d[1]+h.n[2]*d[2])*1.3-Math.abs(da)-Math.abs(de);
      for(const p of avoid)if(Math.hypot(p[0]-h.p[0],p[1]-h.p[1],p[2]-h.p[2])<gap)h.sc-=3;for(const m of out)if(Math.hypot(m.p[0]-h.p[0],m.p[1]-h.p[1],m.p[2]-h.p[2])<gap*1.2)h.sc-=3;C.push(h)}
    // the four likeliest are tried for footing: hull under the whole turntable, and more than a thin plate or a spar behind it
    C.sort((a,b)=>b.sc-a.sc);let best=null;
    for(const h of C.slice(0,4)){const N=h.n;let tx,ty,tz;if(Math.abs(N[1])<.9){tx=N[2];ty=0;tz=-N[0]}else{tx=0;ty=-N[2];tz=N[1]}const l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;const ux=N[1]*tz-N[2]*ty,uy=N[2]*tx-N[0]*tz,uz=N[0]*ty-N[1]*tx;
      for(const[c,s]of[[1,0],[-1,0],[0,1],[0,-1]]){const ox=h.p[0]+(tx*c+ux*s)*rad+N[0]*rad*2,oy=h.p[1]+(ty*c+uy*s)*rad+N[1]*rad*2,oz=h.p[2]+(tz*c+uz*s)*rad+N[2]*rad*2,f=pdmRayMesh(D,nt,[ox,oy,oz],[-N[0],-N[1],-N[2]]);
        if(!f||Math.abs(Math.hypot(f.p[0]-ox,f.p[1]-oy,f.p[2]-oz)-rad*2)>rad*.5)h.sc-=1.1}
      const th=pdmRayMesh(D,nt,[h.p[0]-N[0]*.4,h.p[1]-N[1]*.4,h.p[2]-N[2]*.4],[-N[0],-N[1],-N[2]]);if(th&&Math.hypot(th.p[0]-h.p[0],th.p[1]-h.p[1],th.p[2]-h.p[2])<rad*1.6)h.sc-=2.2;
      if(!best||h.sc>best.sc)best=h}
    if(best)out.push(best)}
  return out}
// a capital's fixed model turret at a point-defence point (model units: a dome .034 across its half-width, .05 tall, its barrel
// out to +z .07): found by its own shape, read for the way it stands (upright or hung under the hull), then cut out of the drawn
// mesh so the live mount stands in its place. A hull with no such turret there (the Brood's) gives its surface's own normal.
function pdmBaked(mesh,mp){const C=mesh._pdC||(mesh._pdC={}),key=mp.map(v=>v.toFixed(3)).join(',');if(C[key])return C[key];const D=mesh.data,nt=Math.floor(mesh.n/3),hit=[];let up=0,dn=0;
  const inE=(x,y,z)=>{const dx=x-mp[0],dy=y-mp[1],dz=z-mp[2];if(dy>.052||dy<-.052)return false;return dx*dx+dz*dz<=.043*.043||(dx>-.015&&dx<.015&&dz>-.005&&dz<.08)};
  for(let t=0;t<nt;t++){const a=t*30;if(!inE(D[a],D[a+1],D[a+2])||!inE(D[a+10],D[a+11],D[a+12])||!inE(D[a+20],D[a+21],D[a+22]))continue;hit.push(t);for(let j=0;j<3;j++){const dy=D[a+j*10+1]-mp[1];if(dy>.012)up++;else if(dy<-.012)dn++}}
  let n=null,cut=0;
  if(hit.length>=60){n=[0,up>=dn?1:-1,0];for(const t of hit){const a=t*30;for(let j=1;j<3;j++)for(let k=0;k<3;k++)D[a+j*10+k]=D[a+k]}cut=hit.length;mesh._pdDirty=1}
  else{let sx=0,sy=0,sz=0;for(let t=0;t<nt;t++){const a=t*30,cx=(D[a]+D[a+10]+D[a+20])/3-mp[0],cy=(D[a+1]+D[a+11]+D[a+21])/3-mp[1],cz=(D[a+2]+D[a+12]+D[a+22])/3-mp[2];if(cx*cx+cy*cy+cz*cz>.07*.07)continue;
      const e1x=D[a+10]-D[a],e1y=D[a+11]-D[a+1],e1z=D[a+12]-D[a+2],e2x=D[a+20]-D[a],e2y=D[a+21]-D[a+1],e2z=D[a+22]-D[a+2];sx+=e1y*e2z-e1z*e2y;sy+=e1z*e2x-e1x*e2z;sz+=e1x*e2y-e1y*e2x}
    const l=Math.hypot(sx,sy,sz);if(l>1e-7)n=[sx/l,sy/l,sz/l]}
  return C[key]={n,cut}}
function pdmFlush(mesh){if(!mesh||!mesh._pdDirty)return;mesh._pdDirty=0;G.bindBuffer(G.ARRAY_BUFFER,mesh.buf);G.bufferSubData(G.ARRAY_BUFFER,0,mesh.data);curMesh=null}
function pdmCapSeats(e){let mesh=null;try{mesh=shipMesh(meshFac(e),e.cls,e).hull}catch(err){}const R=e.st.radius*1.1,key=e.turrets.length+':'+(e._mt?1:0);if(e._pdm&&e._pdm.mesh===mesh&&e._pdm.key===key)return e._pdm.L;
  const L=e.turrets.map(tu=>{const p=tu.p||[0,0,0],mp=[p[0]*1.1/1.25,p[1]*1.1/1.25,p[2]*1.1/1.25];let n=null;if(mesh&&mesh.data&&e._mt&&MDL.ready){const b=pdmBaked(mesh,mp);n=b.n}
    if(!n){const l=Math.hypot(p[0],p[1])||1;n=Math.abs(p[1])>Math.abs(p[0])*.6?[0,Math.sign(p[1])||1,0]:[p[0]/l,p[1]/l,0]}
    return{p:[p[0]*R,p[1]*R,p[2]*R],n,s:PDM.sCap*e.st.radius*1.25}});
  pdmFlush(mesh);e._pdm={mesh,key,L};e._pdA=null;return L}
function pdmSeats(E){if(!E)return[];if(E.type==='ship')return E.turrets&&E.st?pdmCapSeats(E):[];const st=E.type==='station',rec=pdmRec(E);if(!rec||!G)return[];let mesh=null;
  try{mesh=st?stationMesh(E.fac,E.kind).core:outpostMesh(opModel(E.o),E.o.owner)}catch(err){}if(!mesh||!mesh.data||mesh.mode!==G.TRIANGLES||mesh.n<12)return[];
  if(st&&typeof mdlStationTurrets==='function')try{mdlStationTurrets(E)}catch(err){}
  const n=pdmN(rec)||(st?PDM.st.core:2),k=st?(E.sc||1):1,key=n+':'+k+':'+(E.turrets?E.turrets.length:0);if(E._pdm&&E._pdm.mesh===mesh&&E._pdm.key===key)return E._pdm.L;
  const B=pdmBounds(mesh),avoid=st?(E.turrets||[]).map(t=>[t.p[0]/k,t.p[1]/k,t.p[2]/k]):[[0,40,0]],s=st?PDM.sSt*k:PDM.sOut;
  const L=pdmCast(mesh,n,avoid,st?.5:.42,Math.max(26,B.r*.16),10*s/k).map(h=>({p:[h.p[0]*k,h.p[1]*k,h.p[2]*k],n:h.n,s}));
  E._pdm={mesh,key,L};E._subL=null;E._pdA=null;return L}
// the frame a structure's mounts ride in: an outpost turns slowly about its own axis (as it is drawn)
const _pq=q0(),_pq2=q0(),_pqc=q0(),_pv={x:0,y:0,z:0},_pn={x:0,y:0,z:0},_pw={x:0,y:0,z:0},_pqb=q0(),_pqh=q0(),_pqg=q0(),_pqr=q0();
function pdmQ(E,o){if(E.type==='outpost')return qMul(E.q||Q_ID,qAxis(0,1,0,W.t*.03,_pq2),o);const q=E.q||Q_ID;o.x=q.x;o.y=q.y;o.z=q.z;o.w=q.w;return o}
// a mount's pivot in the world (the point a shot at it is judged against, and where its head turns)
function pdmPivot(E,m,q,o){const k=PDM.piv*m.s;qRot(q,m.p[0]+m.n[0]*k,m.p[1]+m.n[1]*k,m.p[2]+m.n[2]*k,o);o.x+=E.x;o.y+=E.y;o.z+=E.z;return o}

// ---- how a mount looks: a base that turns about the mount's own up, a head that follows the aim, a gun that spins
function pdmMesh(fac){const key='pdm:'+fac;if(MESH[key])return MESH[key];let P;try{P=mdlPal(fac)}catch(e){P=mdlPal('neutral')}
  const b=new GB(),h=new GB(),g=new GB(),qz=qAxis(1,0,0,Math.PI/2,q0()),qx=qAxis(0,0,1,-Math.PI/2,q0());
  if(fac==='brood'){const BN=P.c[0],FL=P.c[1],DK=P.c[2],RD=P.c[3],GW=P.c[5],WN=P.c[6];
    // a spore gland: a mound of flesh ringed with bone spurs, a swollen sac with lit blisters, a chitin nozzle with a lit throat
    b.set(0,1.2,0,q0(),1,.42,1).sphere(10.5,5,10,FL);b.set(0,3.6,0,q0(),1,.6,1).sphere(6.4,5,8,RD);
    for(let i=0;i<5;i++){const a=i/5*TAU+.3;b.set(Math.cos(a)*8.6,3.2,Math.sin(a)*8.6,qAxis(Math.sin(a),0,-Math.cos(a),.5,q0())).cyl(1.3,.1,6.5,5,BN)}
    h.set(0,0,-1.2,q0(),1,1,1.25).sphere(5.6,6,9,FL);h.set(0,0,5.4,qz).cyl(3.6,2.7,3.4,8,RD);h.set(0,0,9.6,qz).cyl(2.7,2,5.4,8,DK);
    h.set(0,0,12.5,qz).cyl(2.25,2.25,.7,8,BN);h.set(0,0,12.3,qz).cyl(1.5,1.5,.5,8,GW,.95);
    for(const[x,y,z,r]of[[3.4,3.4,-1,1.7],[-3.8,2.6,-3,1.5],[0,4.9,-4.4,1.4],[-2.6,3.9,1.8,1.1],[3.6,-2.2,-3.4,1.3]])h.set(x,y,z).sphere(r,4,6,WN,.75);
    for(let i=0;i<3;i++){const a=i/3*TAU;g.set(Math.cos(a)*3.1,Math.sin(a)*3.1,12,qz).cyl(.75,.08,9,4,BN)}
    return MESH[key]={base:b.upload(),head:h.upload(),gun:g.upload(),br:1}}
  const LI=scaleC(P.c[0],.86),MI=P.c[1],DK=P.c[2],AC=P.c[3],GW=P.c[5],RD=mixC(P.c[0],[.93,.94,.95],.6);
  // the base: a turntable on a deck ring with an accent band, a pedestal, two yoke cheeks up to the pivot
  b.set(0,.9,0).cyl(10,9.2,1.8,10,MI);b.set(0,1.95,0).cyl(9.3,9.3,.3,10,AC,.4,false);b.set(0,3.4,0).cyl(6.2,5.2,3,8,DK);
  for(const x of[-5.2,5.2]){b.set(x,7,0).box(1.5,6.4,5.6,LI);b.set(x,5,0).box(1.7,.8,5.8,DK);b.set(x+Math.sign(x)*1.05,9,0,qx).cyl(1.9,1.9,.6,6,MI);b.set(x+Math.sign(x)*1.4,9,0,qx).cyl(.8,.8,.25,6,AC,.45)}
  // the head: a narrow chamfered gun cradle, a tall white radome on its back, a lit sight, an ammunition drum and its feed
  h.set(0,0,0);tuPrism(h,[[-6.4,tuOct(3.1,3.4,1.2,0)],[-4.6,tuOct(4,4.2,1.4,0)],[3.2,tuOct(4,4.2,1.4,0)],[5.6,tuOct(3,3,1.1,-.3)]],LI);
  h.set(0,4.5,-1.6).cyl(3.5,3.3,1.1,8,DK);h.set(0,6.4,-1.6).cyl(3.3,3.3,3,8,RD);h.set(0,7.8,-1.6,q0(),1,.85,1).sphere(3.3,5,8,RD);h.set(0,5.25,-1.6).cyl(3.38,3.38,.35,8,AC,.4,false);
  h.set(0,2.2,5.35).box(2.2,1,.6,GW,.95);h.set(0,-3.2,-5.2,qx).cyl(2.9,2.9,6.6,8,DK);h.set(0,-3.2,-5.2,qx).cyl(3,3,.9,8,AC,.35,false);h.set(0,-3,-1.2).box(2.4,1.6,5.4,MI);
  for(const x of[-4.06,4.06])h.set(x,.6,-.8).box(.14,.7,6.2,AC,.4);h.set(0,-.2,-6.5).box(5,3,.4,DK);
  // the gun: six barrels round a hub, a clamp at mid length, a muzzle ring
  g.set(0,-.3,7,qz).cyl(2.3,2.1,3.4,8,MI);for(let i=0;i<6;i++){const a=i/6*TAU;g.set(Math.cos(a)*1.45,-.3+Math.sin(a)*1.45,14.6,qz).cyl(.52,.48,15.4,5,DK,0,false)}
  g.set(0,-.3,13.4,qz).cyl(2.25,2.25,.8,8,AC,.35);g.set(0,-.3,21.6,qz).cyl(2.4,2.3,1.5,8,MI);g.set(0,-.3,22.4,qz).cyl(1.7,1.7,.2,8,DK);
  return MESH[key]={base:b.upload(),head:h.upload(),gun:g.upload()}}
function pdmPalFac(E){if(E.type==='ship')return E.side==='pirate'?'pirate':E.side==='brood'?'brood':fmFac(E.fac);if(E.type==='station')return E.fac==='pirate'?'pirate':fmFac(E.fac)||'neutral';const ow=E.o&&E.o.owner;return ow?fmFac(ow):'neutral'}

// ---- aim: each mount trains on the torpedo it would engage (a capital's also on a fighter close in), else sweeps its sky
function pdmState(E,L){let A=E._pdA;const N=L.length;if(!A||A.aim.length!==N)A=E._pdA={aim:L.map(m=>({x:m.n[0],y:m.n[1],z:m.n[2]})),ang:new Array(N).fill(0),spn:new Array(N).fill(0),fx:new Array(N).fill(null),T:new Array(N).fill(null),pc:new Array(N).fill(0),tt:-9,lt:W.t};return A}
function pdmSide(E){return E.type==='ship'?E.side:E.type==='station'?E.fac:E.o&&E.o.owner}
function pdmAim(E,L,q){const A=pdmState(E,L),N=L.length,dt=clamp(W.t-A.lt,0,.1);A.lt=W.t;const side=pdmSide(E),ship=E.type==='ship';
  if(W.t-A.tt>.2){A.tt=W.t;const M=[];for(const m of W.missiles)if(m.kind==='torpedo'&&m.tgt===E)M.push(m);const F=[];
    if(ship&&side)for(const o of W.ents){if(o.type!=='ship'||!o.alive||o.role==='frigate'||o.role==='limpet'||o===E)continue;if(d3(o,E)>1500+E.st.radius)continue;try{if(hostE(side,o))F.push(o)}catch(e){}}
    for(let i=0;i<N;i++){const m=L[i];pdmPivot(E,m,q,_pv);qRot(q,m.n[0],m.n[1],m.n[2],_pn);let t=null,bd=1700;
      for(const c of M){const dx=c.x-_pv.x,dy=c.y-_pv.y,dz=c.z-_pv.z,d=Math.hypot(dx,dy,dz);if(d<bd&&(dx*_pn.x+dy*_pn.y+dz*_pn.z)>-.1*d){bd=d;t=c}}
      if(!t){bd=1150;for(const c of F){const dx=c.x-_pv.x,dy=c.y-_pv.y,dz=c.z-_pv.z,d=Math.hypot(dx,dy,dz);if(d<bd&&(dx*_pn.x+dy*_pn.y+dz*_pn.z)>-.1*d){bd=d;t=c}}}
      A.T[i]=t}}
  _pqc.x=-q.x;_pqc.y=-q.y;_pqc.z=-q.z;_pqc.w=q.w;
  for(let i=0;i<N;i++){const m=L[i],n=m.n,a=A.aim[i],dead=pdmDead(E,i);let wx,wy,wz;
    // the mount's own two level directions
    let t1x,t1y,t1z;if(Math.abs(n[1])<.9){t1x=n[2];t1y=0;t1z=-n[0]}else{t1x=0;t1y=-n[2];t1z=n[1]}{const l=Math.hypot(t1x,t1y,t1z)||1;t1x/=l;t1y/=l;t1z/=l}const t2x=n[1]*t1z-n[2]*t1y,t2y=n[2]*t1x-n[0]*t1z,t2z=n[0]*t1y-n[1]*t1x;
    const fx=A.fx[i]&&W.t<A.fx[i].until?A.fx[i]:null,T=fx||A.T[i];
    if(dead){wx=t1x*.95-n[0]*.3;wy=t1y*.95-n[1]*.3;wz=t1z*.95-n[2]*.3}
    else if(T&&(fx||T.alive!==false)){pdmPivot(E,m,q,_pv);qRot(_pqc,T.x-_pv.x,T.y-_pv.y,T.z-_pv.z,_pw);const l=Math.hypot(_pw.x,_pw.y,_pw.z)||1;wx=_pw.x/l;wy=_pw.y/l;wz=_pw.z/l}
    else{const ph=i*2.4+Math.sin(W.t*.23+i*1.7)*1.3,c=Math.cos(ph)*.84,s=Math.sin(ph)*.84;wx=n[0]*.54+t1x*c+t2x*s;wy=n[1]*.54+t1y*c+t2y*s;wz=n[2]*.54+t1z*c+t2z*s}
    const k=dead?Math.min(1,dt*2):Math.min(1,dt*(fx?22:7));a.x+=(wx-a.x)*k;a.y+=(wy-a.y)*k;a.z+=(wz-a.z)*k;
    // never through its own deck
    const lim=dead?-.4:-.12,dn=a.x*n[0]+a.y*n[1]+a.z*n[2];if(dn<lim){const f=lim-dn;a.x+=n[0]*f;a.y+=n[1]*f;a.z+=n[2]*f}
    const l=Math.hypot(a.x,a.y,a.z);if(l<1e-4){a.x=n[0];a.y=n[1];a.z=n[2]}else{a.x/=l;a.y/=l;a.z/=l}
    // a capital's turret has just fired (its cooldown jumped back up): spin up, and a spark at the muzzle when seen close
    if(ship&&!dead){const tu=E.turrets[i],c=tu?tu.cool:0;if(c>A.pc[i]+.05&&A.T[i]){A.spn[i]=Math.max(A.spn[i],34);if(Math.random()<.5&&vAt(E)>.03){pdmPivot(E,m,q,_pv);qRot(q,a.x,a.y,a.z,_pw);fxSpark({x:_pv.x+_pw.x*PDM.muz*m.s,y:_pv.y+_pw.y*PDM.muz*m.s,z:_pv.z+_pw.z*PDM.muz*m.s},'#ffe9b0',1)}}A.pc[i]=c}
    if(dead)A.spn[i]=0;else{A.ang[i]+=A.spn[i]*dt;A.spn[i]*=Math.max(0,1-dt*1.6)}}
  return A}
// the nearest working mount that can see missile m trains on it and fires: tracers up the line, sparks at the muzzle, a burst at m
function pdmFx(E,m){if(!W||!E||!m||!G)return false;let L;try{L=pdmSeats(E)}catch(e){return false}if(!L||!L.length)return false;const q=pdmQ(E,_pq),A=pdmState(E,L);let b=-1,bd=1e18;
  for(let i=0;i<L.length;i++){if(pdmDead(E,i))continue;pdmPivot(E,L[i],q,_pv);qRot(q,L[i].n[0],L[i].n[1],L[i].n[2],_pn);const dx=m.x-_pv.x,dy=m.y-_pv.y,dz=m.z-_pv.z;let d=Math.hypot(dx,dy,dz);if(dx*_pn.x+dy*_pn.y+dz*_pn.z<-.1*d)d+=1e6;if(d<bd){bd=d;b=i}}
  if(b<0)return false;const M=L[b];pdmPivot(E,M,q,_pv);let dx=m.x-_pv.x,dy=m.y-_pv.y,dz=m.z-_pv.z;const d=Math.hypot(dx,dy,dz)||1;dx/=d;dy/=d;dz/=d;
  A.fx[b]={x:m.x,y:m.y,z:m.z,until:W.t+.7};A.spn[b]=40;_pqc.x=-q.x;_pqc.y=-q.y;_pqc.z=-q.z;_pqc.w=q.w;qRot(_pqc,dx,dy,dz,_pw);A.aim[b].x=_pw.x;A.aim[b].y=_pw.y;A.aim[b].z=_pw.z;
  const mz={x:_pv.x+dx*PDM.muz*M.s,y:_pv.y+dy*PDM.muz*M.s,z:_pv.z+dz*PDM.muz*M.s},br=pdmSide(E)==='brood',c=br?[.72,1,.45]:[1,.92,.62],v=1500,L2=Math.max(1,d-PDM.muz*M.s),ev=E.vx||0,evy=E.vy||0,evz=E.vz||0;
  for(let i=0;i<14;i++){const f=i/14*.8,life=Math.min(.45,L2*(1-f)/v);if(life<.02)continue;W.fx.push({x:mz.x+dx*L2*f,y:mz.y+dy*L2*f,z:mz.z+dz*L2*f,vx:dx*v+ev,vy:dy*v+evy,vz:dz*v+evz,life,max:life,c,sz:br?7:5})}
  fxSpark(mz,br?'#c8ff8a':'#ffe9b0',3);fxSpark(m,br?'#d8ffa0':'#fff0c8',6);W.fx.push({x:m.x,y:m.y,z:m.z,vx:m.vx||0,vy:m.vy||0,vz:m.vz||0,life:.28,max:.28,c:[1,.95,.8],sz:70,flash:true});
  if(W.t-(E.pdSnd||0)>1.2&&W.t-(W.pdG||-9)>.7){const vv=vAt(E);if(vv>.04){E.pdSnd=W.t;W.pdG=W.t;try{SFX.pd(Math.min(1,vv*1.4))}catch(e){}}}
  return true}

// ---- drawing: with the ships, in the opaque pass
const PDM_DEAD=[.28,.25,.24],PDM_DARK=[.5,.45,.45];
function pdmDrawEnt(E){const L=pdmSeats(E);if(!L.length)return;const q=pdmQ(E,_pq),A=pdmAim(E,L,q),TM=pdmMesh(pdmPalFac(E)),hurt=E.type==='ship'&&W.t-E.lastHit<.08?[.35,.25,.15]:ZERO3,dark=E.type==='station'&&E.offline;
  for(let i=0;i<L.length;i++){const m=L[i],s=m.s,dead=pdmDead(E,i),tint=dead?PDM_DEAD:dark?PDM_DARK:ONE3;qRot(q,m.p[0],m.p[1],m.p[2],_pv);const bx=E.x+_pv.x,by=E.y+_pv.y,bz=E.z+_pv.z;if(!inView(bx,by,bz,40*s))continue;
    qRot(q,m.n[0],m.n[1],m.n[2],_pn);const nx=_pn.x,ny=_pn.y,nz=_pn.z;qRot(q,A.aim[i].x,A.aim[i].y,A.aim[i].z,_pw);const ax=_pw.x,ay=_pw.y,az=_pw.z,d=ax*nx+ay*ny+az*nz;
    let fx=ax-nx*d,fy=ay-ny*d,fz=az-nz*d;if(Math.hypot(fx,fy,fz)<1e-3){if(Math.abs(nx)<.9){fx=0;fy=-nz;fz=ny}else{fx=-nz;fy=0;fz=nx}}
    qLook(fx,fy,fz,nx,ny,nz,_pqb);mModel(MM,bx,by,bz,_pqb,s,s,s);drawMesh(TM.base,MM,tint,hurt);
    const px=bx+nx*PDM.piv*s,py=by+ny*PDM.piv*s,pz=bz+nz*PDM.piv*s;if(Math.abs(d)>.995)qLook(ax,ay,az,fx,fy,fz,_pqh);else qLook(ax,ay,az,nx,ny,nz,_pqh);
    mModel(MM,px,py,pz,_pqh,s,s,s);drawMesh(TM.head,MM,tint,hurt);qMul(_pqh,qAxis(0,0,1,A.ang[i],_pqr),_pqg);
    // the gun's hub sits a little under the pivot: carry that offset round with the head so the spin stays on the hub
    if(TM.br){mModel(MM,px,py,pz,_pqg,s,s,s)}else{qRot(_pqh,0,-.3*s,0,_pv);qRot(_pqg,0,.3*s,0,_pw);mModel(MM,px+_pv.x+_pw.x,py+_pv.y+_pw.y,pz+_pv.z+_pw.z,_pqg,s,s,s)}
    drawMesh(TM.gun,MM,tint,hurt);
    // an outpost's wrecked mount smokes (a capital's and a station's do through the sub-target system)
    if(dead&&E.type==='outpost'&&Math.random()<.05){const r=rdir();W.fx.push({x:px,y:py,z:pz,vx:r.x*8,vy:r.y*8+14,vz:r.z*8,life:rnd(1,1.8),max:1.8,c:[.32,.31,.3],sz:rnd(9,16)})}}}
function pdmDrawAll(){if(!W||!G||!S)return;pdmHook();useMesh();const hideP=(cam.mode==='cockpit'&&!W.cvBr)||S.player.docked||W.dead;
  for(const e of W.ents){if(e.type!=='ship'||!e.alive||e.role!=='frigate'||!e.turrets||!e.st||(e.isPlayer&&hideP))continue;const sc=e.st.radius*1.25;if(!inView(e.x,e.y,e.z,sc*2)||Math.hypot(e.x-cam.x,e.y-cam.y,e.z-cam.z)>PDM.far)continue;pdmDrawEnt(e)}
  for(const E of[W.stationEnt,W.outpostEnt]){if(!E||Math.hypot(E.x-cam.x,E.y-cam.y,E.z-cam.z)>PDM.far)continue;if(E.type==='outpost'&&(!E.o||E.o.breached))continue;pdmDrawEnt(E)}
  useMesh()}
{const o=drawBerthed;drawBerthed=function(){try{pdmDrawAll()}catch(err){if(!PDM.err++)console.error(err)}return o.apply(this,arguments)}}

// ---- the torpedo baseline's hooks: its two functions answer from the mounts (put on once, whichever file loads first)
function pdmHook(){if(PDM.hooked)return;PDM.hooked=1;
  if(typeof pdWorkFrac==='function'){const o=pdWorkFrac;pdWorkFrac=function(E){try{if(E&&(E.type==='station'||E.type==='outpost'))return pdmFrac(E)}catch(e){}return o.apply(this,arguments)}}
  if(typeof fxPdKill==='function'){const o=fxPdKill;fxPdKill=function(E,m){try{if(pdmFx(E,m))return}catch(e){}return o.apply(this,arguments)}}}

// ---- sub-targets: stations and depots gain 'pdm' beside their turret mounts; outposts join the system with it alone
{const o=subRecOf;subRecOf=function(E){if(E&&E.type==='outpost'){const r=E.o;return r&&r.owner&&!r.breached&&!r.train?r:null}return o.apply(this,arguments)}}
{const o=subOpen;subOpen=function(E){if(E&&E.type==='outpost')return!!E.o&&!E.o.breached&&!(E.o.shield>0);return o.apply(this,arguments)}}
{const o=subKeys;subKeys=function(rec){if(pdmIsOut(rec))return['pdm'];const K=o.apply(this,arguments);if(rec&&rec.kind&&pdmN(rec)>0&&!K.includes('pdm'))return[K[0],'pdm',...K.slice(1)];return K}}
{const o=subInit;subInit=function(rec){const r=o.apply(this,arguments);if(rec&&(pdmIsOut(rec)||rec.kind)&&pdmN(rec)>0)pdmArr(rec);return rec.sub||r}}
{const o=subName;subName=function(rec,k,i){if(k==='pdm'){const br=rec&&rec.owner==='brood';return`${(br?SUBT.bnm:SUBT.nm).pdm} ${(i||0)+1}`}return o.apply(this,arguments)}}
{const o=subLocal;subLocal=function(E){if(E&&E.type==='outpost'){if(!subRecOf(E))return[];let L=[];try{L=pdmSeats(E)}catch(e){}return L.map((m,i)=>({k:'pdm',i,p:[m.p[0]+m.n[0]*PDM.piv*m.s,m.p[1]+m.n[1]*PDM.piv*m.s,m.p[2]+m.n[2]*PDM.piv*m.s],r:PDM.hit}))}
  if(E&&E.type==='station')try{pdmSeats(E)}catch(e){}const a=o.apply(this,arguments);
  try{if(E&&E.type==='station'&&subRecOf(E)&&!a.some(s=>s.k==='pdm')){const L=pdmSeats(E),k=Math.max(1,E.sc||1);L.forEach((m,i)=>a.push({k:'pdm',i,p:[m.p[0]+m.n[0]*PDM.piv*m.s,m.p[1]+m.n[1]*PDM.piv*m.s,m.p[2]+m.n[2]*PDM.piv*m.s],r:PDM.hit*Math.min(1.5,k)}))}}catch(e){}return a}}
{const o=subWorldPts;subWorldPts=function(E){if(E&&E.type==='outpost'){const q=pdmQ(E,_pq),out=[];for(const s of subLocal(E)){qRot(q,s.p[0],s.p[1],s.p[2],_pv);out.push({k:s.k,i:s.i,r:s.r,x:E.x+_pv.x,y:E.y+_pv.y,z:E.z+_pv.z})}return out}return o.apply(this,arguments)}}
// an outpost's mounts against a ray (as subRay: the first working one the ray crosses; the far side is screened by the hull)
{const o=subRay;subRay=function(E,ox,oy,oz,dx,dy,dz,L){if(!E||E.type!=='outpost')return o.apply(this,arguments);const rec=subRecOf(E);if(!rec)return null;let best=null,bt=L;
  for(const s of subWorldPts(E)){if(pdmHp(rec,s.i)<=0)continue;const lx=s.x-ox,ly=s.y-oy,lz=s.z-oz,t=lx*dx+ly*dy+lz*dz;if(t<0||t>=bt)continue;const d2=lx*lx+ly*ly+lz*lz-t*t;if(d2>s.r*s.r)continue;
    const cx=s.x-E.x,cy=s.y-E.y,cz=s.z-E.z,cl=Math.hypot(cx,cy,cz);if(cl>40&&(cx*dx+cy*dy+cz*dz)/cl>.25)continue;bt=t;best=s}
  return best?Object.assign(best,{t:bt}):null}}
function pdmOutDamage(E,s,dmg,side,src){if(NET.cl)return;const rec=subRecOf(E);if(!rec||!(dmg>0))return;const A=pdmArr(rec),mx=PDM.hp,was=A[s.i]===undefined?mx:A[s.i],v=Math.max(0,was-dmg);A[s.i]=v;rec.subHit=S.T;E.lastHit=W.t;
  if(rec.owner)try{distressCall(W.sid,rec.name,rec.owner,null)}catch(e){}fxSpark(s,'#ffd9a0',2);const nm=subName(rec,'pdm',s.i);
  if(was>0&&v<=0){fxBoom(s,28,'#ffb070');subTell(src,`${rec.name}: ${nm} disabled.`);if(friendSide(rec.owner))feed(`⚠ ${rec.name}: ${nm.toLowerCase()} disabled.`,'bad')}else if(was>=mx*.5&&v<mx*.5)subTell(src,`${rec.name}: ${nm} damaged.`)}
{const o=subDamage;subDamage=function(E,s,dmg,side,src){if(E&&E.type==='outpost')return pdmOutDamage(E,s,dmg,side,src);if(s&&s.k==='pdm'){const rec=subRecOf(E);if(rec){subInit(rec);pdmArr(rec)}}return o.apply(this,arguments)}}
// kinetic shots: an outpost's mounts, and a station's out to its real size (the first test stops 175 m from its middle)
{const o=subShot;subShot=function(b,ox,oy,oz){if(o.apply(this,arguments))return true;if(!W||b.cap||b.jam||!b.src)return false;const sx=b.x-ox,sy=b.y-oy,sz=b.z-oz,sl=Math.hypot(sx,sy,sz)||1,dx=sx/sl,dy=sy/sl,dz=sz/sl;
  const tryE=(E,R)=>{if(!segHit(ox,oy,oz,b.x,b.y,b.z,E,R))return false;const s=subRay(E,ox,oy,oz,dx,dy,dz,R*2.2);if(!s)return false;subDamage(E,s,b.dmg,b.side,b.src);return true};
  const SE=W.stationEnt;if(SE&&(SE.r||0)>120&&subOpen(SE)&&subRecOf(SE)&&hostile(b.side,SE.fac)&&tryE(SE,SE.r*1.5))return true;
  const OE=W.outpostEnt;if(OE&&subOpen(OE)&&subRecOf(OE)&&hostile(b.side,OE.o.owner)&&tryE(OE,(OE.r||95)*1.5))return true;return false}}
// lasers: the beam stops on an outpost's mount (shield down), and that shot's damage goes to the mount
{const o=laserRay;laserRay=function(e,range){const r=o.apply(this,arguments);PDM.ls=null;try{const OE=W&&W.outpostEnt;if(OE&&subOpen(OE)&&subRecOf(OE)&&hostile(e.side,OE.o.owner)&&d3(OE,e)<range+400){qRot(e.q,0,0,1,_pw);const fx=_pw.x,fy=_pw.y,fz=_pw.z,R0=e.st.radius,ox=e.x+fx*R0,oy=e.y+fy*R0,oz=e.z+fz*R0,s=subRay(OE,ox,oy,oz,fx,fy,fz,range);
      if(s&&(!(r&&r.hit)||r.hit.ref===OE||s.t<=r.d)){PDM.ls={E:OE,s,src:e,t:W.t};return{hit:{kind:'outpost',ref:OE},x:s.x,y:s.y,z:s.z,d:s.t,sub:s}}}}catch(err){}return r}}
{const o=damageOutpost;damageOutpost=function(E,dmg,by){const P=PDM.ls;if(P&&P.E===E&&P.t===W.t&&by===undefined){PDM.ls=null;return pdmOutDamage(E,P.s,dmg,P.src.side,P.src)}return o.apply(this,arguments)}}
// the panel and the map line count mounts as turrets are counted
{const o=subPanel;subPanel=function(T){let h=o.apply(this,arguments);try{const rec=subRecOf(T);if(h&&rec&&!subCapOf(rec)){const n=pdmN(rec);if(n){const d=pdmDown(rec),nm=subName(rec,'pdm',0).replace(/ 1$/,''),re=new RegExp('<span style="color:[^"]*">'+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?: 1)? (?:out|\\d+%)</span>');
    h=h.replace(re,`<span style="color:${d>=n?'#8a8a8a':d?'var(--amber)':'#9fd28a'}">${rec.owner==='brood'?'Spore glands':'PD'} ${n-d}/${n}</span>`)}}}catch(e){}return h}}
{const o=subSummary;subSummary=function(rec){const s=o.apply(this,arguments);try{if(!rec||!rec.sub||rec.sub.pdm===undefined||subCapOf(rec))return s;const nm=subName(rec,'pdm',0).replace(/ 1$/,'').toLowerCase(),P=s?s.split(' · ').filter(x=>!x.startsWith(nm)):[],d=pdmDown(rec);if(d)P.push(`${d}/${pdmN(rec)} point defence down`);return P.join(' · ')}catch(e){return s}}}
// an outpost's mounts on the HUD (as subHud draws a station's) and in its target panel
{const o=subHud;subHud=function(c,p){const T=W.tgt&&validTgt(W.tgt)?W.tgt.ref:null;if(!T||T.type!=='outpost')return o.apply(this,arguments);const rec=subRecOf(T);if(!rec||!hostile('player',rec.owner)||d3(T,p)>3000)return;const open=subOpen(T),pk=subPick(T);
  c.lineWidth=1.5;for(const s of subWorldPts(T)){const L=proj(s.x,s.y,s.z);if(L.behind)continue;const off=pdmHp(rec,s.i)<=0,sel=pk&&s.i===pk.i;
    if(off){c.strokeStyle='rgba(150,150,150,.75)';c.beginPath();c.moveTo(L.x-4,L.y-4);c.lineTo(L.x+4,L.y+4);c.moveTo(L.x+4,L.y-4);c.lineTo(L.x-4,L.y+4);c.stroke();continue}
    if(!open)continue;c.strokeStyle=sel?'#ffd27a':'rgba(255,120,100,.55)';c.beginPath();c.arc(L.x,L.y,sel?7:4,0,TAU);c.stroke()}
  if(pk&&open){const L=proj(pk.x,pk.y,pk.z);if(!L.behind){c.fillStyle='#ffd27a';c.textAlign='center';c.fillText(subName(rec,pk.k,pk.i),L.x,L.y-12)}}}}
HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const t=W&&W.tgt;if(t&&t.kind==='outpost'&&validTgt(t)&&subRecOf(t.ref)&&hostile('player',t.ref.o.owner)){const el=$('hTgt'),sp=subPanel(t.ref);if(el&&sp&&el.innerHTML.indexOf('Systems')<0)el.innerHTML=el.innerHTML.replace(/<\/div>$/,sp+'</div>')}}catch(e){}return r},'921_pdmounts');
// AI fighters on a shield-down station or outpost go for its point defence first (so the bombers' torpedoes land), the most
// damaged mount first; the sub-target code that follows flies the attack on the part picked here
{const o=fight;fight=function(e,t,dt){try{const ai=e&&e.ai;if(ai&&t&&(t.type==='station'||t.type==='outpost')&&e.role!=='frigate'&&!isBmb(e.cls)&&!e.isPlayer&&subOpen(t)){const rec=subRecOf(t);
    if(rec&&pdmN(rec)){if(ai.sub&&ai.sub.E===t&&ai.sub.k==='pdm'&&pdmHp(rec,ai.sub.i)>0)ai.sub.until=W.t+4;
      else{let b=null,bd=1e9;for(const s of subWorldPts(t)){if(s.k!=='pdm')continue;const h=pdmHp(rec,s.i);if(h<=0)continue;const d=h+d3(s,e)*.15;if(d<bd){bd=d;b=s}}
        if(b){ai.sub={E:t,k:'pdm',i:b.i,until:W.t+4,px:ai.sub&&ai.sub.E===t&&ai.sub.px?ai.sub.px:Object.create(t)};ai.lt=ai.sub.px;ai.lead=rnd(.92,1.08)}}}}}catch(err){}return o.apply(this,arguments)}}
// ---- repair, every strategic tick: a station's mounts mend with its other systems (from its stores); an outpost's mend
// out of combat for 30 s, a tenth a tick, as a capital's turrets do (no stores spent: an outpost keeps none of its own)
function pdmOutTick(){for(const id in S.outposts){const r=S.outposts[id];if(!r||!r.sub)continue;if(!r.owner||r.breached){delete r.sub;delete r.subHit;continue}const A=r.sub.pdm;if(!Array.isArray(A)){delete r.sub;delete r.subHit;continue}
    if(S.T-(r.subHit||-99)<SUBT.calm)continue;let full=true;for(let i=0;i<A.length;i++){if(A[i]<PDM.hp)A[i]=Math.min(PDM.hp,A[i]+PDM.hp*PDM.calmRep);if(A[i]<PDM.hp)full=false}if(full){delete r.sub;delete r.subHit}}}
TICK_H.on(null,o=>function(){try{pdmHook();pdmOutTick()}catch(e){frameErr('point-defence mounts',e)}return o.apply(this,arguments)},'921_pdmounts');
