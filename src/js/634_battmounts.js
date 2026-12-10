//@src 634_battmounts.js
// ============================================================ main batteries on the models (user, 2 Dec 2026)
// The user: "show me the designs with the main batteries added to each factions style and ship. So all Destroyers, Escorts,
// and the Corvette with a main battery module. Keep the original designs but lets fit these main batteries on to them."
// Nothing in the model pack changes: every hull is the approved one. Each main battery is a live turret drawn on the hull at a
// mount found on the model's own surface, in its side's style, and it trains on what the battery would fire at:
//   Halcyon  twin rail lance   a low faired lens housing, two long slim rails with lit coil rings
//   Varkesh  twin hammer gun   a slab-sided armoured gunhouse, bolted cheek plates, two fat barrels with muzzle brakes
//   Ostrova  prism lance       a faceted crystal housing, one lit crystal lance between three focusing prongs
//   Unbound  scrap battery     a welded lopsided box, one long shrouded barrel and one short fat one, an ammunition drum
//   Brood    spine cannon      a mound of flesh, a chitin hood with a glowing gland, a long bone spine barrel and two tusks
//   Freehold and freeports     a plain works gun: a boxed housing and one heavy sleeved barrel
// Escorts carry two, destroyers and the Ravager three, a corvette one on each Weapons Bay set to "Main battery"; a station
// carries its batteries on the Defence platform (or on its own hull when it has no platform works).
// What the rest of the game reads (the order is the same every frame):
//   battMounts(e)         a ship's battery muzzles, world space: [{x,y,z},...] (a corvette's carry .sock, the socket's index)
//   battMountsLocal(e)    the same batteries' pivots in the ship's own frame, model points x e.st.radius*1.25: [[x,y,z],...]
//   stBattMounts(SE)      a station's battery muzzles, world space
//   stBattMountsLocal(SE) the same batteries' pivots in the station's own frame (as SE.turrets[i].p)
// Nothing here changes what a battery does: only where it stands, how it looks and where its shot leaves from.

// ---- the mounts: for each model, a point and the way the mount faces (model units, nose +z); the turret stands where a ray
// from outside, straight down that way, first meets the hull. r: the way it rests (1 trained forward, -1 aft). s: its size. c: seated on the hull right under its
// middle (a keel narrower than the mount).
const BATT_MT={
  dz_shrike:{sty:'halcyon',s:.075,m:[{o:[0,0,.45],n:[0,1,0],r:1},{o:[0,0,-.64],n:[0,1,0],r:-1}]},
  dz_vanguard:{sty:'varkesh',s:.075,m:[{o:[0,0,.42],n:[0,1,0],r:1},{o:[0,0,-.6],n:[0,1,0],r:-1}]},
  dz_lantern:{sty:'ostrova',s:.08,m:[{o:[0,0,.52],n:[0,1,0],r:1},{o:[0,0,-.62],n:[0,1,0],r:-1}]},
  b_prowler:{sty:'brood',s:.08,m:[{o:[0,0,.62],n:[0,1,0],r:1},{o:[0,0,-.62],n:[0,1,0],r:-1}]},
  dz_peregrine:{sty:'halcyon',s:.07,m:[{o:[0,0,.24],n:[0,1,0],r:1},{o:[0,0,-.2],n:[0,1,0],r:1},{o:[0,0,-.87],n:[0,1,0],r:-1}]},
  dz_ironclad:{sty:'varkesh',s:.07,m:[{o:[.135,0,.44],n:[0,1,0],r:1},{o:[-.135,0,.44],n:[0,1,0],r:1},{o:[0,0,-.8],n:[0,1,0],r:-1}]},
  // (2 Dec 2026, the user: the Ostrova batteries "should either all be on pylons or all on hull") the Prism's three ride its
  // three spars, one each, between the spar's two point-defence turrets; two stood on the hull's back and one on the keel spar
  dz_prism:{sty:'ostrova',s:.078,m:[{o:[0,0,0],n:[.866,.5,0],r:1,c:1},{o:[0,0,0],n:[-.866,.5,0],r:1,c:1},{o:[0,0,0],n:[0,-1,0],r:1,c:1}]},
  // (2 Dec 2026) the Ravager's third stood under the prow, across the way out of its hangar's jaw: it hangs under the hangar
  // hull now, between the jaw and the drop bay
  dz_ravager:{sty:'pirate',s:.07,m:[{o:[.27,0,0],n:[0,1,0],r:1},{o:[-.25,0,0],n:[0,1,0],r:1},{o:[-.006,0,.15],n:[0,-1,0],r:1}]},
  // (2 Dec 2026) the Gullet's ventral cannon stood on the rim of its belly membrane (its bay): it grows further aft now
  b_gullet:{sty:'brood',s:.088,m:[{o:[0,0,-.35],n:[.6,.8,0],r:1},{o:[0,0,-.35],n:[-.6,.8,0],r:1},{o:[0,0,-.5],n:[0,-1,0],r:1}]},
  // (Matt, 10 Dec 2026: "I like the carrier cannon, you can just reuse the graphics of main battery and add one to each carrier
  // design") every carrier's one carrier cannon: a single main-battery turret in its side's style, on the hull's back, trained
  // forward, clear of the flight deck's landing spots and the hangar mouths
  dz_sovereign:{sty:'halcyon',s:.075,m:[{o:[0,0,.8],n:[0,1,0],r:1}]},
  dz_bastille:{sty:'varkesh',s:.075,m:[{o:[0,0,.8],n:[0,1,0],r:1}]},
  dz_cathedral:{sty:'ostrova',s:.075,m:[{o:[0,0,.75],n:[0,1,0],r:1}]},
  b_hive:{sty:'brood',s:.08,m:[{o:[0,0,.5],n:[0,1,0],r:1,c:1}]},
  dz_homestead:{sty:'freehold',s:.075,m:[{o:[0,0,.42],n:[0,1,0],r:1}]}};
// the turret's own measures, in turret units (the mount's s turns them into model units): the deck lies BATT_G.deck under
// the pivot, the muzzle BATT_G.len ahead of it
const BATT_G={deck:.6,len:3.5,slew:1.6,low:-.04,rec:.45};
// the Ravager is the Unbound's destroyer-class ship (a carrier token): it is drawn with three batteries. Whether they fire is
// 631_battery.js's BATT.n, which this file does not touch.
const BATT_SHOW={pirate:{carrier:3}};

// ---- a ray against a triangle list (10 floats a vertex, as GB packs them): the nearest hit along it
function battRay(d,ox,oy,oz,dx,dy,dz){let bt=1e9,hit=null;const n=d.length/30|0;
  for(let i=0;i<n;i++){const o=i*30,ax=d[o],ay=d[o+1],az=d[o+2],e1x=d[o+10]-ax,e1y=d[o+11]-ay,e1z=d[o+12]-az,e2x=d[o+20]-ax,e2y=d[o+21]-ay,e2z=d[o+22]-az;
    const px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-12)continue;
    const inv=1/det,tx=ox-ax,ty=oy-ay,tz=oz-az,u=(tx*px+ty*py+tz*pz)*inv;if(u<-1e-6||u>1+1e-6)continue;
    const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(dx*qx+dy*qy+dz*qz)*inv;if(v<-1e-6||u+v>1+1e-6)continue;
    const t=(e2x*qx+e2y*qy+e2z*qz)*inv;if(t>1e-6&&t<bt){bt=t;hit=[ox+dx*t,oy+dy*t,oz+dz*t]}}
  return hit}
// a mount seated on a triangle list: rays down the mount's facing at its middle and round its barbette's rim; the turret
// stands at their middle height and its barbette runs on down into the hull, so its foot never floats over a slope
function battSeat(d,o,n,rim,far,mid){let l=Math.hypot(n[0],n[1],n[2])||1;const nx=n[0]/l,ny=n[1]/l,nz=n[2]/l;
  let ax=Math.abs(ny)<.9?0:1,ay=Math.abs(ny)<.9?1:0,az=0,ux=ay*nz-az*ny,uy=az*nx-ax*nz,uz=ax*ny-ay*nx;l=Math.hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;
  const vx=ny*uz-nz*uy,vy=nz*ux-nx*uz,vz=nx*uy-ny*ux,H=[];
  for(let k=0;k<7;k++){const a=k/6*TAU,r=k<6?rim:0,cx=o[0]+(ux*Math.cos(a)+vx*Math.sin(a))*r,cy=o[1]+(uy*Math.cos(a)+vy*Math.sin(a))*r,cz=o[2]+(uz*Math.cos(a)+vz*Math.sin(a))*r;
    const h=battRay(d,cx+nx*far,cy+ny*far,cz+nz*far,-nx,-ny,-nz);H.push(h?(h[0]-o[0])*nx+(h[1]-o[1])*ny+(h[2]-o[2])*nz:null)}
  // the middle height of the seven: a mast or a rail under one ray does not lift the turret, a step under half of them does
  const R=H.filter(v=>v!==null).sort((p,q)=>p-q);if(!R.length)return null;const c=mid&&H[6]!==null?H[6]:R[R.length>>1];
  return{p:[o[0]+nx*c,o[1]+ny*c,o[2]+nz*c],n:[nx,ny,nz]}}
// a ship model's mounts, found once: each {p: the pivot, n: the mount's up, r: its rest, s: its size}, in model units
const BATT_SEATS={};
function battSeats(name){if(name in BATT_SEATS)return BATT_SEATS[name];const D=BATT_MT[name];if(!D||!MDL.ready||!MDL.i[name])return null;
  const g=mdlTris(name,'neutral',1,new GB()),out=[];
  for(const m of D.m){const s=m.s||D.s,S0=battSeat(g.d,m.o,m.n,s*.9,3,m.c);if(!S0)continue;const lift=(m.lift||0)+BATT_G.deck*s;
    out.push({p:[S0.p[0]+S0.n[0]*lift,S0.p[1]+S0.n[1]*lift,S0.p[2]+S0.n[2]*lift],n:S0.n,r:m.r||1,s})}
  return BATT_SEATS[name]=out}
// which model a capital ship is drawn from, and how many batteries it shows
function battMdl(e){const t=e&&e.tok;if(!t||e.role!=='frigate'||e.type!=='ship')return null;if(e.side==='brood')return BROOD_MDL[e.cls]||null;
  if(e.side==='pirate')return isCar(t)?DST.mdl.pirate:null;const F=fmFac(e.fac);return isDst(t)?DST.mdl[F]||null:isEsc(t)?(FAC_MDL[F]&&FAC_MDL[F].escort)||null:isCar(t)?(FAC_MDL[F]&&FAC_MDL[F].carrier)||null:null}
function battShown(e){const t=e&&e.tok;if(!t)return 0;return battCnt(e.side,t.cls)||(BATT_SHOW[e.side]&&BATT_SHOW[e.side][t.cls])||0}
// a corvette's battery sockets: every Weapons Bay set to Main battery. The bay's pod keeps its cradle and body; its own small
// turret (every face of the pod that reaches above BATT_CV.top, in the pod's units) gives way to the battery, which stands on the pod's roof.
const BATT_CV={s:.2,top:.118};
function battCvMask(e){const X=battCvX(e),F=cvFit(X.cvm);return[0,1,2].map(i=>F[i]==='weapons'&&cvOpt(X,i,'weapons')==='mbc')}
function battCvPod(g,pal,R,s,o){const M=MDL.i.cvp_weapons;if(!M)return;const n=M.n,P=new Int16Array(MDL.b,M.o,n*9),RL=new Uint8Array(MDL.b,M.o+n*18,n),SH=new Uint8Array(MDL.b,M.o+n*19,n),h=(M.h||1)/32767,c=M.c||[0,0,0],v=new Float32Array(9);
  for(let t=0;t<n;t++){const q=t*9;let my=-9;for(let j=0;j<3;j++){const x=P[q+j*3]*h+c[0],y=P[q+j*3+1]*h+c[1],z=P[q+j*3+2]*h+c[2];my=Math.max(my,y);v[j*3]=(R[0]*x+R[1]*y+R[2]*z)*s+o[0];v[j*3+1]=(R[3]*x+R[4]*y+R[5]*z)*s+o[1];v[j*3+2]=(R[6]*x+R[7]*y+R[8]*z)*s+o[2]}
    if(my>BATT_CV.top)continue;const ux=v[3]-v[0],uy=v[4]-v[1],uz=v[5]-v[2],wx=v[6]-v[0],wy=v[7]-v[1],wz=v[8]-v[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const r=RL[t],col=pal.c[r],sh=SH[t]/100,em=pal.e[r];for(let j=0;j<3;j++)g.d.push(v[j*3],v[j*3+1],v[j*3+2],nx,ny,nz,col[0]*sh,col[1]*sh,col[2]*sh,em)}}
function battCvMesh(fac,e){const mk=battCvMask(e);if(!mk.some(Boolean))return null;const F=fmFac(fac),m=CV.mdl[F]||(FAC_MDL[F]&&FAC_MDL[F].corvette);if(!m||!mdlHas(m)||!mdlHas('cvp_weapons'))return null;
  const H=MDL.i[m];if(!H.so||!H.sn)return null;const f=cvFit(battCvX(e).cvm),key='cvb'+F+m+f.join(',')+mk.map(x=>x?1:0).join('');if(MESH[key])return MESH[key];
  const pal=mdlPal(F==='wraith'?'wraith':F),g=mdlTris(m,F,1,new GB());
  H.so.forEach((p,i)=>{const k=f[i],sn=H.sn[i];if(!k||!sn||!mdlHas('cvp_'+k))return;const n=[sn[0],sn[1],sn[2]],s=sn[3],o=[p[0]+n[0]*.03*s,p[1]+n[1]*.03*s,p[2]+n[2]*.03*s];if(mk[i])battCvPod(g,pal,cvRot(n),s,o);else cvPart(g,'cvp_'+k,pal,cvRot(n),s,o)});
  const L=new GB();L.seg([0,0,0],[0,0,0],[0,0,0]);return MESH[key]={hull:g.upload(),rim:L.upload(true),eng:engFix(m).map(x=>x.slice()),mdl:true}}
{const o=shipMesh;shipMesh=function(fac,cls,e){if(cls==='corvette'&&e&&fac!=='brood'){try{const M=battCvMesh(fac,e);if(M)return M}catch(err){}}return o.apply(this,arguments)}}
function battCvX(e){return e.isPlayer&&S&&S.player?S.player:e}
function battCvSocks(e){if(!e||e.cls!=='corvette'||typeof cvMdlOf!=='function')return null;const M=cvMdlOf(e);if(!M||!M.so||!M.sn)return null;const X=battCvX(e),F=cvFit(X.cvm),out=[];
  for(let i=0;i<3;i++)if(F[i]==='weapons'&&cvOpt(X,i,'weapons')==='mbc'&&M.so[i]&&M.sn[i]){const p=M.so[i],n=M.sn[i],s=n[3]*BATT_CV.s,h=(BATT_CV.top+.03)*n[3]+BATT_G.deck*s;
    out.push({p:[p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h],n:[n[0],n[1],n[2]],r:1,s,sock:i})}
  return out}
// every battery a ship shows: its seats (model units) and its style
function battOf(e){if(!e||e.type!=='ship')return null;if(e.cls==='corvette'){const L=battCvSocks(e);if(!L||!L.length)return null;const F=e.side==='pirate'?'pirate':fmFac(e.fac);return{L,sty:BATT_STY[F]?F:'neutral'}}
  const m=battMdl(e),n=battShown(e);if(!m||!n)return null;const L=battSeats(m);if(!L||!L.length)return null;return{L:L.length>n?L.slice(0,n):L,sty:BATT_MT[m].sty}}

// ---- where each battery points. The aim is kept on the ship (e._ba), slewed toward the battery's target each frame, and
// held above the mount's own deck; with no target it comes back to rest along the hull.
const _bw={x:0,y:0,z:0},_bn={x:0,y:0,z:0},_bd={x:0,y:0,z:0};
function battRest(E,m,out){qRot(E.q,m.n[0],m.n[1],m.n[2],_bn);let fx=0,fy=0,fz=m.r<0?-1:1;const d=fx*m.n[0]+fy*m.n[1]+fz*m.n[2];fx-=m.n[0]*d;fy-=m.n[1]*d;fz-=m.n[2]*d;
  if(Math.hypot(fx,fy,fz)<.05){fx=0;fy=1;fz=0}qRot(E.q,fx,fy,fz,out);const l=Math.hypot(out.x,out.y,out.z)||1;out.x/=l;out.y/=l;out.z/=l;return out}
function battState0(E,n){let A=E._ba;if(!A||A.aim.length!==n){A=E._ba={aim:[],rec:new Array(n).fill(0),cd:new Array(n).fill(0),T:null,tt:-9,t:-9};for(let i=0;i<n;i++)A.aim.push(null)}return A}
// pivots in the world: scale k turns the seats' units into metres
function battPivot(E,m,k,out){qRot(E.q,m.p[0]*k,m.p[1]*k,m.p[2]*k,out);out.x+=E.x;out.y+=E.y;out.z+=E.z;return out}
function battAimUpd(E,L,k,T,cds){const A=battState0(E,L.length),now=W.t,dt=clamp(now-A.t,0,.1);A.t=now;
  for(let i=0;i<L.length;i++){const m=L[i];battRest(E,m,_bd);if(!A.aim[i])A.aim[i]={x:_bd.x,y:_bd.y,z:_bd.z};
    let wx=_bd.x,wy=_bd.y,wz=_bd.z;if(T){battPivot(E,m,k,_bw);let dx=T.x-_bw.x,dy=T.y-_bw.y,dz=T.z-_bw.z;const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;
      const up=dx*_bn.x+dy*_bn.y+dz*_bn.z;if(up<BATT_G.low){const c=BATT_G.low-up;dx+=_bn.x*c;dy+=_bn.y*c;dz+=_bn.z*c;const l2=Math.hypot(dx,dy,dz)||1;dx/=l2;dy/=l2;dz/=l2}
      if(Math.hypot(dx,dy,dz)>.5){wx=dx;wy=dy;wz=dz}}
    const a=A.aim[i],dot=clamp(a.x*wx+a.y*wy+a.z*wz,-1,1),ang=Math.acos(dot),f=ang<1e-4?1:Math.min(1,BATT_G.slew*dt/ang);
    if(dot<-.98&&f<1){a.x+=_bn.x*.2+wx*.02;a.y+=_bn.y*.2+wy*.02;a.z+=_bn.z*.2+wz*.02}else{a.x+=(wx-a.x)*f;a.y+=(wy-a.y)*f;a.z+=(wz-a.z)*f}
    const l=Math.hypot(a.x,a.y,a.z)||1;a.x/=l;a.y/=l;a.z/=l;
    // a battery that has just fired kicks back (its cooldown jumped up)
    const c=cds?cds(i):0;if(c>A.cd[i]+1)A.rec[i]=1;A.cd[i]=c;A.rec[i]=Math.max(0,A.rec[i]-dt*1.6)}
  return A}
function battMuzzle(E,m,k,a,out){battPivot(E,m,k,out);const l=BATT_G.len*m.s*k;out.x+=a.x*l;out.y+=a.y*l;out.z+=a.z*l;return out}
// ---- what the rest of the game reads
function battMounts(e){try{const B=battOf(e);if(!B)return null;const k=e.st.radius*1.25,A=e._ba&&e._ba.aim.length===B.L.length?e._ba:null,out=[];
    for(let i=0;i<B.L.length;i++){const m=B.L[i];let a=A&&A.aim[i];if(!a)a=battRest(e,m,_bd);const p=battMuzzle(e,m,k,a,{x:0,y:0,z:0});if(m.sock!=null)p.sock=m.sock;out.push(p)}
    return out}catch(err){return null}}
function battMountsLocal(e){try{const B=battOf(e);if(!B)return null;const k=e.st.radius*1.25;return B.L.map(m=>{const p=[m.p[0]*k,m.p[1]*k,m.p[2]*k];if(m.sock!=null)p.sock=m.sock;return p})}catch(err){return null}}

// ---- stations. The batteries stand on the Defence platform's gun deck, one at a corner each, outside the ring of
// point-defence turrets round the fire-control block; a station with batteries and no platform works carries them on its hull.
function battStN(SE){if(typeof stBattN==='function')return stBattN(SE);const R=SE&&SE.rec;if(!R||SE.fac==='brood'||SE.kind==='hive')return 0;let n=0;try{n=devOf(R).def||0}catch(e){}
  if(typeof hasB==='function'&&hasB(R,'defence'))n=Math.max(n,2);return Math.min(3,n)}
const BATT_ST={s:10.5,c:.64,hull:10,q:[[1,1],[-1,-1],[1,-1]]};
function battStSty(SE){const f=SE.fac==='pirate'?'pirate':fmFac(SE.fac);return BATT_STY[f]?f:'neutral'}
// the seats in the station's own frame (metres), found once per layout: {p,n,r,s}
function battStSeats(SE){const n=battStN(SE);if(!n||!MDL.ready||!SE.q)return null;const w=(W.works||[]).find(x=>x.k==='def'&&x.parts&&x.parts.length&&!x.hide),sig=n+'|'+(w?w.sig:'hull')+'|'+SE.kind+'|'+(SE._bmShape||'');
  if(SE._bs&&SE._bs.sig===sig)return SE._bs.L;const L=[],qi={x:-SE.q.x,y:-SE.q.y,z:-SE.q.z,w:SE.q.w},s=BATT_ST.s;
  if(w&&mdlHas('wk_def')){const d=battStSeats.d||(battStSeats.d=mdlTris('wk_def','neutral',MDL.i.wk_def.s,new GB()).d),sc=w.sc||1,u=WKU.def,P=w.parts[0];
    for(let i=0;i<n;i++){const c=BATT_ST.q[i%3],o=[c[0]*u*BATT_ST.c,0,c[1]*u*BATT_ST.c],S0=battSeat(d,o,[0,1,0],s*.9,u*3);if(!S0)continue;
      const y=S0.p[1]+BATT_G.deck*s;qRot(w.q,S0.p[0]*sc,y*sc,S0.p[2]*sc,_bw);qRot(qi,P.x+_bw.x-SE.x,P.y+_bw.y-SE.y,P.z+_bw.z-SE.z,_bd);const p=[_bd.x,_bd.y,_bd.z];
      qRot(w.q,0,1,0,_bw);qRot(qi,_bw.x,_bw.y,_bw.z,_bd);L.push({p,n:[_bd.x,_bd.y,_bd.z],r:1,s:s*sc})}}
  else{const M=stationMesh(SE.fac,SE.kind),d=M&&M.core&&M.core.data,k=SE.sc||1,s2=BATT_ST.hull;if(!d)return null;let R=0;for(let i=0;i<d.length;i+=10)R=Math.max(R,Math.hypot(d[i],d[i+2]));
    for(let i=0;i<n;i++){const up=i%2?-1:1,a=i*2.1+.6,o=[Math.cos(a)*R*.16,0,Math.sin(a)*R*.16],S0=battSeat(d,o,[0,up,0],s2/k*.9,R*4+500);if(!S0)continue;
      L.push({p:[S0.p[0]*k,(S0.p[1]+up*BATT_G.deck*s2/k)*k,S0.p[2]*k],n:[0,up,0],r:1,s:s2})}}
  SE._bs={sig,L};return L}
function stBattTgt(SE){let T=null,bd=BATT.range;for(const o of W.ents)if(o.role==='frigate'&&o.alive&&hostE(SE.fac,o)){const d=d3(o,SE);if(d<bd){bd=d;T=o}}return T}
function stBattMounts(SE){try{const L=battStSeats(SE);if(!L||!L.length)return null;const A=SE._ba&&SE._ba.aim.length===L.length?SE._ba:null,out=[];
    for(let i=0;i<L.length;i++){const m=L[i];let a=A&&A.aim[i];if(!a)a=battRest(SE,m,_bd);out.push(battMuzzle(SE,m,1,a,{x:0,y:0,z:0}))}return out}catch(err){return null}}
function stBattMountsLocal(SE){try{const L=battStSeats(SE);return L&&L.length?L.map(m=>m.p.slice()):null}catch(err){return null}}

// ---- the turrets themselves, one mesh per style and palette: {head, base}. Turret units: the pivot at 0, guns along +z, the
// deck BATT_G.deck below, the muzzles BATT_G.len ahead. The base turns about the mount's up; the head trains and elevates.
function battHex(r,ry,y){const P=[];for(let i=0;i<6;i++){const a=i/6*TAU+Math.PI/6;P.push([Math.cos(a)*r,(y||0)+Math.sin(a)*(ry===undefined?r:ry)])}return P}
function battRnd(r,ry,y,n){const P=[];for(let i=0;i<n;i++){const a=i/n*TAU;P.push([Math.cos(a)*r,(y||0)+Math.sin(a)*ry])}return P}
const BATT_STY={
  halcyon(h,b,C,qz){
    // the housing: a low lens, faired fore and aft, a keel fairing under it
    tuPrism(h.set(0,0,0),[[-1.5,tuOct(.3,.14,.08,.05)],[-1.05,tuOct(.78,.3,.16,.08)],[-.2,tuOct(.98,.38,.2,.1)],[.6,tuOct(.9,.36,.2,.08)],[1.25,tuOct(.5,.22,.12,.02)]],C.LI);
    tuPrism(h.set(0,0,0),[[-.9,tuOct(.5,.1,.05,.5)],[-.1,tuOct(.56,.13,.06,.52)],[.5,tuOct(.3,.07,.03,.46)]],C.MI);
    for(const x of[-.99,.99])h.set(x,.1,-.1).box(.05,.1,1.3,C.AC,.3);
    h.set(0,.66,-.2).box(.5,.04,.34,C.GL,.2);h.set(0,.52,.42).box(.34,.07,.05,C.WN,.9);
    // two long slim rails: a breech sleeve, the rail, three lit coil rings, a lit muzzle
    for(const x of[-.4,.4]){h.set(x,.06,1.45,qz).cyl(.2,.17,.8,8,C.MI);h.set(x,.06,2.55,qz).cyl(.105,.09,1.8,8,C.DK,0,false);
      for(const z of[1.95,2.4,2.85])h.set(x,.06,z,qz).cyl(.15,.15,.09,8,C.AC,.55,false);
      h.set(x,.06,3.4,qz).cyl(.14,.12,.2,8,C.LI);h.set(x,.06,3.51,qz).cyl(.08,.08,.02,8,C.GW,1)}
    h.set(0,.06,1.7).box(.5,.06,.5,C.MI);
    // the mount: a broad low ring with a lit accent band
    b.set(0,-.95,0).cyl(1.3,1.18,.9,14,C.MI);b.set(0,-.5,0).cyl(1.2,1.2,.07,14,C.AC,.45,false);b.set(0,-.38,0).cyl(1.05,.8,.24,14,C.LI)},
  varkesh(h,b,C,qz){
    // the gunhouse: slab sides, a sloped glacis, a bustle behind
    tuPrism(h.set(0,0,0),[[-1.25,tuOct(1.02,.5,.1,.1)],[.45,tuOct(1.02,.5,.1,.1)],[1.15,tuOct(.86,.3,.08,-.02)]],C.MI);
    h.set(0,.16,-1.5).box(1.5,.6,.5,C.DK);h.set(0,.16,-1.77).box(1.2,.36,.06,C.GW,.5);
    // bolted cheek and roof plates
    for(const x of[-1.07,1.07]){h.set(x,.1,-.4).box(.1,.74,1.5,C.LI);for(const z of[-1,-.4,.2])for(const y of[-.16,.36])h.set(x+Math.sign(x)*.05,y,z).box(.05,.09,.09,C.DK)}
    h.set(0,.63,-.4).box(1.5,.08,1.2,C.LI);for(const x of[-.6,.6])for(const z of[-.85,.05])h.set(x,.68,z).box(.1,.04,.1,C.DK);
    h.set(0,.34,.62).box(2.1,.1,.1,C.AC,.3);
    // rangefinder ears across the roof, a cupola
    h.set(0,.74,-.75).box(2.7,.16,.2,C.DK);for(const x of[-1.36,1.36])h.set(x,.74,-.7).box(.06,.2,.24,C.WN,.8);h.set(.5,.74,-.15).cyl(.22,.18,.16,6,C.MI);
    // two fat barrels: a mantlet, recoil sleeves, the barrels, an amber band and a slotted muzzle brake each
    h.set(0,.08,1.2).box(1.56,.56,.3,C.DK);
    for(const x of[-.42,.42]){h.set(x,.08,1.65,qz).cyl(.3,.27,.7,8,C.MI);h.set(x,.08,2.5,qz).cyl(.19,.18,1.4,8,C.DK,0,false);h.set(x,.08,2.05,qz).cyl(.225,.225,.12,8,C.AC,.35,false);
      h.set(x,.08,3.27).box(.52,.4,.4,C.MI);h.set(x,.08,3.27).box(.56,.1,.2,C.DK);h.set(x,.08,3.48).box(.2,.2,.03,C.DK)}
    // the mount: a six-sided armoured barbette with an amber collar
    b.set(0,-.95,0).cyl(1.4,1.3,.9,6,C.MI);b.set(0,-.48,0).cyl(1.32,1.32,.1,6,C.AC,.35,false);b.set(0,-.4,0).cyl(1.16,1.04,.2,6,C.DK);
    for(let i=0;i<6;i++){const a=(i+.5)/6*TAU;b.set(Math.cos(a)*1.2,-.8,Math.sin(a)*1.2,qAxis(0,1,0,-a,q0())).box(.12,.5,.5,C.LI)}},
  ostrova(h,b,C,qz){
    // the housing: a cut crystal, six facets, pointed fore and aft
    tuPrism(h.set(0,0,0),[[-1.45,battHex(.14,.12,.1)],[-.9,battHex(.8,.52,.1)],[.1,battHex(.96,.6,.1)],[.8,battHex(.62,.4,.08)],[1.25,battHex(.3,.22,.06)]],C.LI);
    tuPrism(h.set(0,0,0),[[-.5,battHex(.99,.1,.1)],[.3,battHex(.93,.09,.1)]],C.AC,.3);
    h.set(0,.62,-.3).box(.2,.2,.5,C.WN,.8);h.set(0,.1,-1.5).box(.16,.16,.12,C.GW,1);
    // one crystal lance, lit, between three focusing prongs joined by two rings
    h.set(0,.06,2.3,qz).cyl(.2,.07,2.4,6,C.GW,1);h.set(0,.06,3.5).box(.07,.07,.07,C.GW,1);
    for(let k=0;k<3;k++){const a=k/3*TAU+Math.PI/2,cx=Math.cos(a),cy=Math.sin(a);
      tuPrism(h.set(0,0,0),[[.9,[[cx*.5-cy*.1,.06+cy*.5+cx*.1],[cx*.5+cy*.1,.06+cy*.5-cx*.1],[cx*.3,.06+cy*.3]]],[2.2,[[cx*.44-cy*.07,.06+cy*.44+cx*.07],[cx*.44+cy*.07,.06+cy*.44-cx*.07],[cx*.3,.06+cy*.3]]],[3.15,[[cx*.25-cy*.02,.06+cy*.25+cx*.02],[cx*.25+cy*.02,.06+cy*.25-cx*.02],[cx*.2,.06+cy*.2]]]],C.LI)}
    for(const[z,r]of[[1.5,.5],[2.3,.44]])tuPrism(h.set(0,0,0),[[z-.05,battHex(r,r,.06)],[z+.05,battHex(r,r,.06)]],C.AC,.4);
    // the mount: a faceted crown
    b.set(0,-.95,0).cyl(1.25,1.0,.9,6,C.MI);b.set(0,-.46,0).cyl(1.02,1.02,.08,6,C.WN,.7,false);b.set(0,-.36,0).cyl(.98,.7,.2,6,C.LI);
    for(let i=0;i<6;i++){const a=i/6*TAU;b.set(Math.cos(a)*1.14,-.7,Math.sin(a)*1.14,qAxis(0,1,0,-a,q0())).cyl(.12,.02,.6,4,C.AC,.3)}},
  pirate(h,b,C,qz){
    // the housing: a welded box, lopsided, patched with plate
    h.set(.08,.08,-.3).box(1.8,.9,1.9,C.MI);h.set(-.3,.2,.75).box(1.1,.6,.5,C.DK);
    h.set(-1.02,.16,-.2,qAxis(0,0,1,.14,q0())).box(.1,1.0,1.5,C.LI);h.set(.3,.58,-.5,qAxis(1,0,0,.08,q0())).box(1.1,.08,1.1,C.AC,.1);h.set(.5,.2,.68).box(.7,.5,.08,C.LI);
    for(const[x,y,z]of[[-.6,.55,.4],[.9,.5,.5],[.95,-.2,-1.1],[-.7,-.25,-1.2]])h.set(x,y,z).box(.14,.14,.14,C.DK);
    // an ammunition drum on its right side, a feed chute, a bent mast
    h.set(1.2,.05,-.5,qAxis(0,0,1,Math.PI/2,q0())).cyl(.5,.5,.5,8,C.DK);h.set(1.46,.05,-.5,qAxis(0,0,1,Math.PI/2,q0())).cyl(.3,.3,.06,8,C.AC,.4);h.set(1.0,.3,.2).box(.3,.2,.9,C.MI);
    h.set(-.6,.95,-.9,qAxis(0,0,1,.2,q0())).box(.05,.9,.05,C.DK);h.set(-.7,1.4,-.9).box(.1,.1,.1,C.GW,1);
    // one long barrel in a slotted shroud, one short fat one
    h.set(-.36,.16,2.2,qz).cyl(.14,.12,2.5,6,C.DK,0,false);h.set(-.36,.16,1.5).box(.44,.44,.9,C.MI);
    for(const z of[1.2,1.5,1.8])h.set(-.36,.16,z).box(.48,.1,.14,C.DK);
    h.set(-.36,.16,3.38,qz).cyl(.2,.24,.24,6,C.AC,.2);
    h.set(.46,0,1.6,qz).cyl(.3,.27,1.5,7,C.DK);h.set(.46,0,2.4,qz).cyl(.36,.36,.2,7,C.LI);h.set(.46,0,1.3,qz).cyl(.34,.34,.14,7,C.AC,.2,false);
    // the mount: a cut-down drum on a frame of girders
    b.set(0,-.95,0).cyl(1.25,1.25,.9,8,C.DK);b.set(0,-.46,0).cyl(1.3,1.3,.08,8,C.AC,.2,false);
    for(let i=0;i<4;i++){const a=i/4*TAU+.5;b.set(Math.cos(a)*1.3,-.8,Math.sin(a)*1.3,qAxis(0,1,0,-a,q0())).box(.5,.5,.16,C.MI)}},
  brood(h,b,C,qz){
    // the hood: a hump of chitin plates over the gland
    tuPrism(h.set(0,0,0),[[-1.3,battRnd(.3,.22,.1,9)],[-.85,battRnd(.82,.52,.14,9)],[-.1,battRnd(.94,.6,.16,9)],[.6,battRnd(.7,.46,.12,9)],[1.1,battRnd(.4,.3,.08,9)]],C.MI);
    for(const z of[-.75,-.2,.35])tuPrism(h.set(0,0,0),[[z-.16,battRnd(.84,.55,.22,9).slice(0,5)],[z+.2,battRnd(.98,.66,.24,9).slice(0,5)]],C.DK);
    // the gland: a lit sac at the breech and two along the flanks, veined to the spine
    h.set(0,.34,-1.0,null,.52,.46,.6).sphere(1,6,9,C.WN,.75);for(const x of[-.86,.86])h.set(x,.02,-.2,null,.26,.3,.46).sphere(1,5,8,C.WN,.75);
    for(const x of[-.5,.5])h.set(x,.3,.5,qz).cyl(.05,.04,1.3,5,C.GW,.9,false);
    // a row of bone spines down the hood
    for(const z of[-.6,-.1,.4])h.set(0,.82,z,qAxis(1,0,0,-.5,q0())).cyl(.09,.01,.5,5,C.LI);
    // the barrel: one long bone spine in ribbed segments, a lit vent at each joint, a toothed muzzle; two tusks beside it
    {const Z=[.9,1.5,2.05,2.55,3.0,3.42],R=[.34,.27,.22,.18,.145,.11];
      for(let k=0;k+1<Z.length;k++){h.set(0,.06,(Z[k]+Z[k+1])/2,qz).cyl(R[k],R[k+1]*.94,Z[k+1]-Z[k],8,C.LI);h.set(0,.06,Z[k],qz).cyl(R[k]*1.2,R[k]*1.12,.1,8,C.MI);if(k>0)h.set(0,.06,Z[k]+.09,qz).cyl(R[k]*1.02,R[k]*1.02,.05,8,C.GW,.9,false)}
      for(let k=0;k<5;k++){const a=k/5*TAU;h.set(Math.cos(a)*.11,.06+Math.sin(a)*.11,3.5,qz).cyl(.035,.004,.2,4,C.LI)}
      h.set(0,.06,3.4,qz).cyl(.07,.07,.02,6,C.GW,1)}
    for(const x of[-.5,.5])h.set(x,-.06,1.5,qAxis(0,1,0,-x*.24,qAxis(1,0,0,Math.PI/2,q0()))).cyl(.13,.015,1.5,5,C.LI);
    // the mount: a mound of flesh with a ring of chitin knuckles and roots into the hull
    b.set(0,-.82,0,null,1.34,.56,1.34).sphere(1,6,12,C.FL,.04);b.set(0,-.46,0).cyl(1.06,.9,.2,10,C.MI);
    for(let i=0;i<7;i++){const a=i/7*TAU+.2;b.set(Math.cos(a)*1.14,-.7,Math.sin(a)*1.14,null,.26,.3,.26).sphere(1,4,6,C.DK);
      b.set(Math.cos(a+.45)*1.3,-1.0,Math.sin(a+.45)*1.3,qAxis(Math.sin(a+.45),0,-Math.cos(a+.45),1.0,q0())).cyl(.1,.03,.9,5,C.FL,.04)}},
  neutral(h,b,C,qz){
    // the housing: a plain boxed works gun, a sloped front, a railed roof
    tuPrism(h.set(0,0,0),[[-1.2,tuOct(.85,.46,.12,.08)],[.4,tuOct(.85,.46,.12,.08)],[1.05,tuOct(.6,.3,.1,.02)]],C.LI);
    h.set(0,.58,-.4).box(1.2,.06,1.1,C.MI);for(const x of[-.87,.87])h.set(x,.1,-.4).box(.05,.5,1.2,C.AC,.25);h.set(0,.1,-1.24).box(1.2,.5,.08,C.DK);
    h.set(.45,.68,-.6).box(.3,.16,.3,C.MI);h.set(.45,.68,-.44).box(.2,.08,.03,C.WN,.8);
    for(const x of[-.7,.7])h.set(x,.72,-.4).box(.04,.04,1.1,C.DK);
    // one heavy barrel: a sleeve, the barrel, two bands and a collar at the muzzle
    h.set(0,.08,1.5,qz).cyl(.36,.32,1.0,8,C.MI);h.set(0,.08,2.6,qz).cyl(.22,.2,1.5,8,C.DK,0,false);
    for(const z of[2.1,2.7])h.set(0,.08,z,qz).cyl(.26,.26,.1,8,C.AC,.3,false);h.set(0,.08,3.38,qz).cyl(.3,.27,.26,8,C.MI);
    // the mount: a round turntable with a painted band
    b.set(0,-.95,0).cyl(1.25,1.2,.9,12,C.MI);b.set(0,-.47,0).cyl(1.22,1.22,.08,12,C.AC,.3,false);b.set(0,-.38,0).cyl(1.0,.86,.2,12,C.DK)}};
BATT_STY.freehold=BATT_STY.neutral;
function battMesh(sty,fac){const key='batt'+sty+':'+fac;if(MESH[key])return MESH[key];let P;try{P=mdlPal(fac)}catch(e){P=mdlPal('neutral')}
  const br=sty==='brood',C=br?{LI:P.c[0],MI:P.c[1],DK:P.c[2],FL:P.c[3],AC:P.c[3],GL:P.c[4],GW:P.c[5],WN:P.c[6]}:{LI:scaleC(P.c[0],.9),MI:P.c[1],DK:P.c[2],AC:P.c[3],GL:P.c[4],GW:P.c[5],WN:P.c[6]};
  const h=new GB(),b=new GB();(BATT_STY[sty]||BATT_STY.neutral)(h,b,C,qAxis(1,0,0,Math.PI/2,q0()));return MESH[key]={head:h.upload(),base:b.upload()}}

// ---- drawing: the base about the mount's up, the head along the aim (as drawTurret), the head set back by its recoil
const _bqb=q0(),_bqh=q0(),BATT_DEAD=[.3,.27,.26];
function battDraw(TM,x,y,z,nx,ny,nz,aim,s,rec,tint,em){const d=aim.x*nx+aim.y*ny+aim.z*nz;let fx=aim.x-nx*d,fy=aim.y-ny*d,fz=aim.z-nz*d;if(Math.hypot(fx,fy,fz)<1e-3){if(Math.abs(nx)<.9){fx=0;fy=-nz;fz=ny}else{fx=-nz;fy=0;fz=nx}}
  qLook(fx,fy,fz,nx,ny,nz,_bqb);mModel(MM,x,y,z,_bqb,s,s,s);drawMesh(TM.base,MM,tint,em);
  if(Math.abs(d)>.995)qLook(aim.x,aim.y,aim.z,fx,fy,fz,_bqh);else qLook(aim.x,aim.y,aim.z,nx,ny,nz,_bqh);const k=rec*BATT_G.rec*s;mModel(MM,x-aim.x*k,y-aim.y*k,z-aim.z*k,_bqh,s,s,s);drawMesh(TM.head,MM,tint,em)}
function battDead(rec,i){try{return typeof battState==='function'&&rec&&battState(rec,i)===0}catch(e){return false}}
function battPalFac(e){return e.side==='pirate'?'pirate':e.side==='brood'?'brood':fmFac(e.fac)}
function battDrawShip(e){const B=battOf(e);if(!B)return;const k=e.st.radius*1.25;if(!inView(e.x,e.y,e.z,k*2))return;
  let A=e._ba;if(!A||A.aim.length!==B.L.length||W.t-A.tt>.25){const T=e._bT||(typeof battTarget==='function'?battTarget(e,battRng(e)):null);A=battState0(e,B.L.length);A.T=T;A.tt=W.t}
  const cv=e.cls==='corvette';A=battAimUpd(e,B.L,k,A.T,i=>cv?(e.cvg&&e.cvg[B.L[i].sock]?e.cvg[B.L[i].sock].cd:0):(e.batt&&e.batt[i]?e.batt[i].cd:0));
  const TM=battMesh(B.sty,battPalFac(e)),hurt=W.t-e.lastHit<.08?[.35,.25,.15]:ZERO3;
  for(let i=0;i<B.L.length;i++){const m=B.L[i];battPivot(e,m,k,_bw);qRot(e.q,m.n[0],m.n[1],m.n[2],_bn);battDraw(TM,_bw.x,_bw.y,_bw.z,_bn.x,_bn.y,_bn.z,A.aim[i],m.s*k,A.rec[i],battDead(e.tok,i)?BATT_DEAD:ONE3,hurt)}}
function battDrawStation(SE){const L=battStSeats(SE);if(!L||!L.length)return;
  let A=SE._ba;if(!A||A.aim.length!==L.length||W.t-A.tt>.25){const T=SE._bT||(SE.offline?null:stBattTgt(SE));A=battState0(SE,L.length);A.T=T;A.tt=W.t}
  A=battAimUpd(SE,L,1,A.T,i=>SE.batt&&SE.batt[i]?SE.batt[i].cd:0);const TM=battMesh(battStSty(SE),SE.fac==='pirate'?'pirate':fmFac(SE.fac));
  for(let i=0;i<L.length;i++){const m=L[i];battPivot(SE,m,1,_bw);if(!inView(_bw.x,_bw.y,_bw.z,60))continue;qRot(SE.q,m.n[0],m.n[1],m.n[2],_bn);
    battDraw(TM,_bw.x,_bw.y,_bw.z,_bn.x,_bn.y,_bn.z,A.aim[i],m.s,A.rec[i],SE.offline||battDead(SE.rec,i)?BATT_DEAD:ONE3,ZERO3)}}
// drawn with the ships, in the opaque pass (drawBerthed follows the ships there)
function battDrawAll(){if(!W||!MDL.ready||!G)return;useMesh();const hideP=(cam.mode==='cockpit'&&!W.cvBr)||S.player.docked||W.dead;
  for(const e of W.ents){if(e.type!=='ship'||!e.alive||(e.isPlayer&&hideP))continue;if(e.role==='frigate'||e.cls==='corvette')battDrawShip(e)}
  const SE=W.stationEnt;if(SE&&SE.q)battDrawStation(SE);useMesh()}
battDrawAll.err=0;
{const o=drawBerthed;drawBerthed=function(){try{battDrawAll()}catch(err){if(!battDrawAll.err++)console.error(err)}return o.apply(this,arguments)}}
