//@src persist/933_queenart.js
// Boarding the Brood Queen on foot: the art (graphics, 9 Dec 2026; test copy only). The fight is 930_queenboard.js; this file
// only draws it, in place of that file's stand-ins (QB_ART.draw returns true), from the approved sheets (tools/queen_foot.py,
// packed by tools/queen_foot_pack.py into src/js/905_broodfootmdl.js: QFM, models in metres with named rigid parts).
// Nothing here moves a creature, changes what blocks you or a shot, or touches a number of the fight.
//  - Her defenders (mite, spitter, warrior, Royal Guard): the approved models, their parts swung about their pivots: a walk
//    cycle while f.mv, a lunge on f.bite (a spitter: on its shot, read from the fight's beams), a collapse from f.deadAt.
//  - The Queen: the approved Queen on foot, rooted on the block across the far end of the throne chamber (qf_mound, exactly
//    the boarding's cover). She stands QA.lift up on it so that the glow in the throat of her Great Maw is where the fight
//    keeps her heart; her jaws shut over it while it is sealed, open to spray acid, and are thrown wide in the last phase.
//    Her four crown sacs are drawn where the fight keeps them, held out from her crown on stalks. Her cisterns swell, then
//    tear and pour when the chamber floods. Sealed organs are dull, open ones glow and pulse.
//  - The chamber: her two ribs (qf_ridge, the walkable top exactly the fight's), the guard cells against the walls (shut and
//    glowing until the Royal Guard step out), acid from her Maw (a spray and a warning ring, then the pool), the flood.
//  - Her insides, for a queen mission only: a style set of flesh and chitin (IW_SETS.queen, picked only while her plan is
//    made), every compartment dressed with rib arches, skin, a roof spine, veins and hanging sacs that light it (the room
//    models' lamps), cover as cysts, the torn bladder you came in by; no wall panels, no deck plates, no door signs.
//  - Membranes: the shut doors of a queen mission are living membranes in a rib frame; cut by the torch or blown they stay
//    as the cut or the torn one. The stand-in slabs and the modelled door leaves are left out for her.
// QA: every size and time of the art in one place.
const QA={lift:2,far:75,dieT:.7,M:{},st:new WeakMap(),fr:0,sty:0,
  amb:[.5,.56,.48],sun:[.34,.36,.3],
  set:{nm:'the Queen',wall:[.3,.13,.17],trim:[.6,.56,.45],floor:[.27,.12,.16],ceil:[.2,.09,.12],metal:[.19,.23,.16],dark:[.06,.07,.05],lightC:[.74,1,.6],lightK:.36,amb:.4,hK:1,vary:.2,dado:1.1,wood:[.5,.45,.36]}};
const _qaq={x:0,y:0,z:0,w:1},_qaq2={x:0,y:0,z:0,w:1},_qaq3={x:0,y:0,z:0,w:1},_qav={x:0,y:0,z:0},_qac=new Float32Array(3),_qae=new Float32Array(3),_qaI={x:0,y:0,z:0,w:1};
function qaOK(){return typeof QFM==='object'&&QFM.ready&&!!QFM.i}
function qaPal(){return QA.pal||(QA.pal=broodPal(hexRGB(sideCol('brood'))))}
// a model's triangles into a mesh builder, in metres, placed (x,y,z), turned (yaw) and stretched (sx,sy,sz)
function qaTris(name,g,x,y,z,yaw,sx,sy,sz){const M=QFM.i[name];if(!M)return g;const n=M.n,P=new Int16Array(QFM.b,M.o,n*9),R=new Uint8Array(QFM.b,M.o+n*18,n),SH=new Uint8Array(QFM.b,M.o+n*19,n),Q=qaPal(),k=M.h/32767,c=M.c,
    sn=Math.sin(yaw||0),cs=Math.cos(yaw||0),X=sx===undefined?1:sx,Y=sy===undefined?X:sy,Z=sz===undefined?X:sz,v=[0,0,0,0,0,0,0,0,0],d=g.d;x=x||0;y=y||0;z=z||0;
  for(let t=0;t<n;t++){const o=t*9;for(let j=0;j<3;j++){const lx=(P[o+j*3]*k+c[0])*X,ly=(P[o+j*3+1]*k+c[1])*Y,lz=(P[o+j*3+2]*k+c[2])*Z;v[j*3]=x+lx*cs+lz*sn;v[j*3+1]=y+ly;v[j*3+2]=z-lx*sn+lz*cs}
    const ux=v[3]-v[0],uy=v[4]-v[1],uz=v[5]-v[2],wx=v[6]-v[0],wy=v[7]-v[1],wz=v[8]-v[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const r=R[t],col=Q.c[r]||Q.c[0],sh=SH[t]/100,em=Q.e[r]||0,cr=col[0]*sh,cg=col[1]*sh,cb=col[2]*sh;
    for(let j=0;j<3;j++)d.push(v[j*3],v[j*3+1],v[j*3+2],nx,ny,nz,cr,cg,cb,em)}
  return g}
// a model as its own mesh, with its parts in parent-first order
function qaModel(name){let C=QA.M[name];if(C)return C;const I=QFM.i[name];if(!I)return null;const m=qaTris(name,new GB()).upload(),N=[],by={};
  const add=k=>{if(by[k]!==undefined)return by[k];const p=I.parts[k],par=p.par?add(p.par):-1,nd={name:k,p:p.p,par,r:p.r,q:{x:0,y:0,z:0,w:1},s:1,o:[0,0,0],ps:null};by[k]=N.length;N.push(nd);return by[k]};
  if(I.parts)for(const k in I.parts)add(k);
  return QA.M[name]=C={m,I,N,by,r:I.parts?I.r:[[0,I.n]],ps:{},rq:{x:0,y:0,z:0,w:1},ro:[0,0,0]}}
// ---- poses: a part's swing about its pivot this frame (reset when another figure is posed)
function qaP(C,n){let p=C.ps[n];if(!p)p=C.ps[n]={q:{x:0,y:0,z:0,w:1},s:1,t:[0,0,0],c:null,e:null,fr:-1};if(p.fr!==QA.fr){p.fr=QA.fr;p.q.x=p.q.y=p.q.z=0;p.q.w=1;p.s=1;p.t[0]=p.t[1]=p.t[2]=0;p.c=null;p.e=null}return p}
function qaR(C,n,ax,ay,az,ang){const p=qaP(C,n);qMul(p.q,qAxis(ax,ay,az,ang,_qaq3),p.q);return p}
// a leg that stands out from the body along (dx,dz): swung round, and lifted
function qaLeg(C,n,dx,dz,sw,lift){const p=qaP(C,n);qMul(p.q,qAxis(0,1,0,sw,_qaq3),p.q);qMul(p.q,qAxis(-dz,0,dx,lift,_qaq3),p.q);return p}
// draw a model at (x,y,z) turned yaw, its parts posed; root: the whole figure's own swing {q,s,t,piv}; tint, em: for every part without its own
function qaDraw(H,rel,C,x,y,z,yaw,root,tint,em){const N=C.N,m=C.m,qy=qAxis(0,1,0,yaw||0,_qaq);let rq=_qaI,rs=1,ro=C.ro;ro[0]=ro[1]=ro[2]=0;
  if(root){rq=root.q||_qaI;rs=root.s||1;const pv=root.piv||ro,t=root.t;qRot(rq,pv[0]*rs,pv[1]*rs,pv[2]*rs,_qav);ro[0]=pv[0]-_qav.x+(t?t[0]:0);ro[1]=pv[1]-_qav.y+(t?t[1]:0);ro[2]=pv[2]-_qav.z+(t?t[2]:0)}
  const put=(q,s,o,r,c,e)=>{qRot(qy,o[0],o[1],o[2],_qav);qMul(qy,q,_qaq2);qMul(H.q,_qaq2,_qaq2);rel(x+_qav.x,y+_qav.y,z+_qav.z,_qaq2,s,s,s);for(let i=0;i<r.length;i++)drawMeshRange(m,MM,c||tint,e||em,1,r[i][0]*3,r[i][1]*3)};
  if(C.r.length)put(rq,rs,ro,C.r,null,null);
  for(let i=0;i<N.length;i++){const nd=N[i],Pq=nd.par<0?rq:N[nd.par].q,Ps=nd.par<0?rs:N[nd.par].s,Po=nd.par<0?ro:N[nd.par].o,p=C.ps[nd.name],v=nd.p,o=nd.o;
    if(p&&p.fr===QA.fr){qRot(p.q,v[0]*p.s,v[1]*p.s,v[2]*p.s,_qav);const ax=v[0]+p.t[0]-_qav.x,ay=v[1]+p.t[1]-_qav.y,az=v[2]+p.t[2]-_qav.z;qRot(Pq,ax*Ps,ay*Ps,az*Ps,_qav);o[0]=_qav.x+Po[0];o[1]=_qav.y+Po[1];o[2]=_qav.z+Po[2];qMul(Pq,p.q,nd.q);nd.s=Ps*p.s;nd.ps=p}
    else{o[0]=Po[0];o[1]=Po[1];o[2]=Po[2];nd.q.x=Pq.x;nd.q.y=Pq.y;nd.q.z=Pq.z;nd.q.w=Pq.w;nd.s=Ps;nd.ps=nd.par<0?null:N[nd.par].ps}
    if(nd.r.length&&nd.s>.02)put(nd.q,nd.s,o,nd.r,nd.ps&&nd.ps.c,nd.ps&&nd.ps.e)}}
const qaSm=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
function qaCol(o,r,g,b){o[0]=r;o[1]=g;o[2]=b;return o}
// ---- her defenders
const QA_LEG={mite:[30,150,270],spitter:[45,135,225,315],guard:[52,128,232,308]},QA_ROOT={q:{x:0,y:0,z:0,w:1},s:1,t:[0,0,0],piv:[0,0,0]},QA_MDL={mite:'qf_mite',spitter:'qf_spitter',warrior:'qf_warrior',guard:'qf_guard'};
function qaFoe(H,rel,f,t,B){const C=qaModel(QA_MDL[f.bk]);if(!C)return;let s=QA.st.get(f);if(!s){s={g:f.ph||0,mv:0,lt:t,shot:-9};QA.st.set(f,s)}
  const dt=clamp(t-s.lt,0,.1);s.lt=t;const K=QB.k[f.bk],mvT=f.mv&&!f.dead?1:0;s.mv+=(mvT-s.mv)*Math.min(1,dt*8);s.g+=dt*(f.bk==='mite'?17:f.bk==='spitter'?8:f.bk==='warrior'?7.5:9)*(.25+.75*s.mv);
  QA.fr++;const R=QA_ROOT,g=s.g,mv=s.mv,k=f.dead?(f.deadAt?qaSm((t-f.deadAt)/QA.dieT):1):0,live=1-k,ph=f.ph||0,bu=f.bite?t-f.bite:9,sh=t-s.shot;
  R.q.x=R.q.y=R.q.z=0;R.q.w=1;R.s=1;R.t[0]=R.t[1]=R.t[2]=0;const tint=qaCol(_qac,1-.6*k,1-.6*k,1-.6*k);
  if(f.bk==='mite'){R.piv[0]=0;R.piv[1]=.34;R.piv[2]=0;const e=bu<.35?Math.sin(Math.PI*bu/.35):0;
    R.t[1]=.03*Math.abs(Math.sin(g))*mv+.22*e-.2*k;R.t[2]=.25*e;qMul(R.q,qAxis(1,0,0,-.45*e,_qaq3),R.q);qMul(R.q,qAxis(0,0,1,.06*Math.sin(g)*mv+.6*k,_qaq3),R.q);
    QA_LEG.mite.forEach((a,i)=>{const r=a*Math.PI/180,p=g+i*2.094;qaLeg(C,'leg'+i,Math.cos(r),Math.sin(r),(.5*Math.sin(p)*mv)*live,(.4*Math.max(0,Math.cos(p))*mv+.06*Math.sin(t*2+ph+i))*live+1.05*k-.5*e)});
    [90,210,330].forEach((a,i)=>{const r=a*Math.PI/180;qaR(C,'jaw'+i,-Math.sin(r),Math.cos(r),0,(.95*e+.1*Math.sin(t*5+ph+i))*live+.5*k)});
    qaP(C,'sac').s=(1+.05*Math.sin(t*3+ph))*live+.25*k}
  else if(f.bk==='spitter'){R.piv[0]=0;R.piv[1]=.5;R.piv[2]=0;const e=sh<.45?Math.sin(Math.PI*sh/.45):0;R.t[1]=.02*Math.abs(Math.sin(g))*mv-.3*k;
    QA_LEG.spitter.forEach((a,i)=>{const r=a*Math.PI/180,p=g+(i%2)*Math.PI;qaLeg(C,'leg'+i,Math.cos(r),Math.sin(r),.3*Math.sin(p)*mv*live,(.26*Math.max(0,Math.cos(p))*mv)*live+.5*k)});
    const T=qaR(C,'trunk',0,0,1,(.06*Math.sin(t*1.3+ph)+.05*Math.sin(g)*mv)*live+.25*k);qMul(T.q,qAxis(1,0,0,.3*e-.1*clamp(sh/2,0,1)*live+1.35*k,_qaq3),T.q);
    qaP(C,'sac').s=(.8+.24*clamp(sh/2,0,1)+.025*Math.sin(t*4+ph))*live+.2*k;qaR(C,'snout',1,0,0,(.45*e+.08*Math.sin(t*1.7+ph))*live+.5*k)}
  else if(f.bk==='warrior'){R.piv[0]=0;R.piv[1]=1.1;R.piv[2]=-.4;const op=bu<.12?bu/.12:0,cl=bu>=.12&&bu<.5?Math.sin((bu-.12)/.38*Math.PI):0,e=bu<.5?Math.sin(Math.PI*bu/.5):0;
    R.t[1]=.04*Math.abs(Math.sin(g))*mv-.62*k;R.t[2]=.45*e;qMul(R.q,qAxis(0,0,1,.035*Math.sin(g)*mv,_qaq3),R.q);qMul(R.q,qAxis(1,0,0,.07*e+.2*k,_qaq3),R.q);
    for(const[n,p,sx]of[['legFL',0,1],['legRR',0,-1],['legFR',Math.PI,-1],['legRL',Math.PI,1]]){const L=qaR(C,n,1,0,0,.34*Math.sin(g+p)*mv*live);qMul(L.q,qAxis(0,0,1,sx*(.1*Math.max(0,Math.cos(g+p))*mv*live+.95*k),_qaq3),L.q)}
    qaR(C,'hood',1,0,0,(.05*Math.sin(t*1.6+ph)+.4*cl-.2*op)*live-.5*k);
    for(const[n,sx]of[['scytheL',-1],['scytheR',1]]){const S1=qaR(C,n,0,1,0,-sx*((.7*cl-.4*op+.05*Math.sin(t*1.1+ph+sx))*live-.5*k));qMul(S1.q,qAxis(1,0,0,.35*k,_qaq3),S1.q)}}
  else{R.piv[0]=0;R.piv[1]=1.25;R.piv[2]=0;const e=bu<.5?Math.sin(Math.PI*bu/.5):0,arm=Math.floor((f.bite||0)*7)%2,back=f.backT>t&&!f.dead?1:0;
    R.t[1]=.02*Math.sin(g*2)*mv-1.0*k;R.t[2]=.3*e;qMul(R.q,qAxis(1,0,0,.06*mv*live+.1*e-.32*k,_qaq3),R.q);qMul(R.q,qAxis(0,0,1,.25*k,_qaq3),R.q);
    QA_LEG.guard.forEach((a,i)=>{const r=a*Math.PI/180,p=g+(i%2?Math.PI:0)+(i>1?.6:0);qaLeg(C,'leg'+i,Math.cos(r),Math.sin(r),.3*Math.sin(p)*mv*live,(.24*Math.max(0,Math.cos(p))*mv)*live+1.0*k)});
    for(const[n,ln,i,sx]of[['armL','lanceL',0,1],['armR','lanceR',1,-1]]){const on=arm===i?e:0,A=qaR(C,n,1,0,0,(-1.05*on+.05*Math.sin(t*1.4+ph+i)-.35*back)*live+.7*k);qMul(A.q,qAxis(0,1,0,-sx*.5*back*live,_qaq3),A.q);qaR(C,ln,1,0,0,(-.35*on+.2*back)*live+.3*k)}
    if(back)qaCol(tint,.72,.72,.72)}
  qaDraw(H,rel,C,f.x,f.y||0,f.z,f.yaw||0,R,tint,null)}
// ---- the Queen
const QA_JAW=[[1,0,0,-1],[-.5,.866,0,1],[-.5,-.866,0,-1]],QA_QR={q:{x:0,y:0,z:0,w:1},s:1,t:[0,0,0],piv:[0,0,0]};
// a heartbeat: two quick swells, quicker as she is hurt
function qaBeat(t,hurt){const u=(t*(1.1+1.4*hurt))%1;return Math.max(0,Math.sin(u*Math.PI*5))*(u<.2?1:u<.4?.6:0)}
function qaQueen(H,rel,t,B,X){const C=qaModel('qf_queen');if(!C)return;const R=X.R,bx=X.cx,by=QA.lift,bz=R.z0+5,I=C.I.parts,hf=X.heart,dead=X.won?qaSm((t-(X.won-2.2))/2.2):0,live=1-dead;QA.fr++;
  const spray=X.pools.some(p=>t<p.at)?1:0;X.qaJ=(X.qaJ===undefined?0:X.qaJ);const jt=dead?.95:X.ph>=3?.78+.04*Math.sin(t*7):spray?.6:X.ph===2?-.2:.06+.05*Math.sin(t*.8);X.qaJ+=(jt-X.qaJ)*.12;
  QA_JAW.forEach((a,i)=>qaR(C,'jaw'+i,a[0],a[1],a[2],a[3]*X.qaJ*(i?1:1.15)));
  // her crown sacs, where the fight keeps them
  const sacs=B.foes.filter(f=>f.bk==='sac');
  for(const f of sacs){const i=(f.x>bx?0:1)+(f.z>R.z0+7.5?0:2),n='sac'+i,pv=I[n].p,p=qaP(C,n),k=f.dead?(f.deadAt?qaSm((t-f.deadAt)/.45):1):0,hurt=1-clamp(f.hp/f.hp0,0,1);
    p.t[0]=f.x-bx-pv[0];p.t[1]=(f.y||0)+QB.k.sac.h/2-by-pv[1];p.t[2]=f.z-bz-pv[2];p.s=f.dead?1.1-.75*k:1.1*(1+.045*Math.sin(t*2.2+f.ph)+hurt*.05*Math.sin(t*11+f.ph));
    const c=f.dead?.22:f.off?.42:1,gl=f.dead||f.off?0:.06+.05*Math.sin(t*2.2+f.ph)+.12*hurt;p.c=[c,c,c];p.e=[gl*.5,gl,gl*.2]}
  // the glow in her throat: her heart
  {const p=qaP(C,'throat'),hurt=1-clamp(hf.hp/hf.hp0,0,1),b=qaBeat(t,hurt),bare=!hf.off&&!hf.dead,k=hf.dead?qaSm((t-(hf.deadAt||t))/.5):0;X.qaH=(X.qaH===undefined?1:X.qaH);X.qaH+=((bare?1.62:1)-X.qaH)*.05;
    // where the fight keeps her heart high, it is the glow in her throat; kept at the floor, the sac at her foot, out in front of her root
    const hi=(hf.y||0)>2.5,q=qaP(C,'heart'),m=hi?p:q,o=hi?q:p,pv=I[hi?'throat':'heart'].p,c=hf.dead?.15:bare?1:.36;
    m.t[0]=hf.x-bx-pv[0];m.t[1]=(hf.y||0)+(hi?QB.k.heart.h/2:1.4)-by-pv[1];m.t[2]=hf.z+(hi?0:1.5)-bz-pv[2];
    m.s=(hf.dead?1-.6*k:1+(bare?.1:.02)*b)*(hi?X.qaH:1+(X.qaH-1)*.6);m.c=[c,c,c];m.e=bare?[.25*b+.1*hurt,.2*b,.02]:null;
    o.s=hf.dead?.6:1+(bare?.08:.03)*b;o.c=[c,c,c];o.e=bare?[.1*b,.16*b,.02]:null}
  for(let i=0;i<12;i++){const p=qaR(C,'spit'+i,0,1,0,.22*Math.sin(t*1.7+i*1.9)*live);p.s=1+.07*Math.sin(t*3.1+i)*live;if(dead)p.c=[1-.7*dead,1-.7*dead,1-.7*dead]}
  // her cisterns: swelling, then torn
  for(const[n,s]of[['cisternL',1],['cisternR',-1]]){const p=qaP(C,n),torn=X.ph>=3?qaSm((t-(X.t3||t))/1.6):0;p.s=(1+(X.ph===2?.1:.04)*Math.sin(t*1.5+s)+(X.ph===2?.08:0))*(1-.42*torn);const c=1-.68*torn;p.c=[c,c,c]}
  const Rt=QA_QR;qAxis(1,0,0,.1*dead,Rt.q);Rt.piv[1]=1;const tn=1-.62*dead;
  qaDraw(H,rel,C,bx,by,bz,0,Rt,qaCol(_qac,tn,tn,tn),null);
  // the stalks that hold her sacs out from her crown
  const St=qaModel('qf_stalk');if(St)for(const f of sacs){const i=(f.x>bx?0:1)+(f.z>R.z0+7.5?0:2),pv=I['sac'+i].p,ax=bx+pv[0]*.8,ay=by+pv[1]-.5,az=bz+pv[2]*.8,dx=f.x-ax,dy=(f.y||0)+QB.k.sac.h/2-ay,dz=f.z-az,L=Math.hypot(dx,dy,dz);if(L<.3)continue;
    qLook(dx,dy,dz,0,1,0,_qaq);qMul(H.q,_qaq,_qaq2);const c=f.dead?.5:1;rel(ax,ay,az,_qaq2,.62,.62,L);drawMesh(St.m,MM,qaCol(_qac,c,c,c))}}
// ---- the chamber: the guard cells, acid from her Maw, the flood
function qaGlowOn(){G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false)}
function qaGlowOff(){G.disable(G.BLEND);G.depthMask(true)}
function qaChamber(H,rel,t,B,X){const R=X.R,K=QB.boss,cube=htUnit('cube'),disc=htUnit('disc');
  // the cells the Royal Guard step out of
  {const A=qaModel('qf_pod'),O=qaModel('qf_pod_open');if(A&&O)for(let i=0;i<K.guards;i++){const s=i%2?1:-1,z=R.z0+12+Math.floor(i/2)*9,open=X.ph>=2&&t>(X.t2||0)+.5+i*.4,pu=.05+.04*Math.sin(t*1.6+i);
    qMul(H.q,qAxis(0,1,0,s>0?-Math.PI/2:Math.PI/2,_qaq),_qaq2);rel(s>0?R.x1-.95:R.x0+.95,0,z,_qaq2,1.12,1.12,1.12);if(open)drawMesh(O.m,MM,qaCol(_qac,.8,.8,.8));else drawMesh(A.m,MM,ONE3,qaCol(_qae,pu*.5,pu,pu*.2))}}
  // the pools, once they have landed
  const Pm=qaModel('qf_pool');if(Pm)for(const p of X.pools){if(t<p.at)continue;const a=qaSm((t-p.at)/.25)*qaSm((p.until-t)/.6),r=p.r*a,pu=.08+.05*Math.sin(t*5+p.x);if(r<.05)continue;
    qMul(H.q,qAxis(0,1,0,p.x*1.3+p.z,_qaq),_qaq2);rel(p.x,.085,p.z,_qaq2,r,1+.5*Math.sin(t*3+p.z),r);drawMesh(Pm.m,MM,ONE3,qaCol(_qae,pu*.5,pu,pu*.15))}
  // the flood
  const lv=X.flood*K.flood.y*.9,Fm=qaModel('qf_flood');if(X.flood>0&&Fm){const pu=.05+.03*Math.sin(t*1.3);rel(X.cx,lv+.012*Math.sin(t*1.1),(R.z0+R.z1)/2,H.q,R.x1-R.x0-.1,1,R.z1-R.z0-.1);drawMesh(Fm.m,MM,qaCol(_qac,.82,.82,.82),qaCol(_qae,pu*.4,pu,pu*.1))}
  // light without substance: the warning where her spray will land, the spray, the cisterns pouring, the bursts
  qaGlowOn();
  for(const p of X.pools){if(t>=p.at){for(let j=0;j<4;j++){const u=(t*.8+j*.37+p.x)%1,an=j*2.4+p.z;rel(p.x+Math.cos(an)*p.r*.55,.1+u*.5,p.z+Math.sin(an)*p.r*.55,H.q,.07*(1-u));drawMesh(cube,MM,ZERO3,qaCol(_qae,.3,.7,.1),1-u)}continue}
    const u=clamp(1-(p.at-t)/K.acid.warn,0,1),fl=.35+.65*Math.abs(Math.sin(t*(10+14*u)));rel(p.x,.11,p.z,H.q,p.r*(.35+.65*u),1,p.r*(.35+.65*u));drawMesh(disc,MM,ZERO3,qaCol(_qae,.16*fl,.42*fl,.05*fl),.5);
    for(let j=0;j<10;j++){const a=j/10*TAU+t*2;rel(p.x+Math.cos(a)*p.r,.14,p.z+Math.sin(a)*p.r,H.q,.16,.05,.16);drawMesh(cube,MM,ZERO3,qaCol(_qae,.5*fl,1*fl,.15*fl),1)}
    // the spray, from her Maw
    const mx=X.cx,my=QA.lift+3.7,mz=R.z0+5+3.3;for(let j=0;j<9;j++){const v=(j+((t*3)%1))/9*u;if(v>1)continue;const x=mx+(p.x-mx)*v,z=mz+(p.z-mz)*v,y=my+(0-my)*v+3.2*v*(1-v),s=.2-.09*v;rel(x,y,z,H.q,s);drawMesh(cube,MM,ZERO3,qaCol(_qae,.14,.4,.05),1)}}
  if(X.ph>=3&&X.flood<1)for(const s of[-1,1])for(let j=0;j<16;j++){const u=((t*1.4+j*.0625)%1),x=X.cx+s*(4.1+u*1.6)+.12*Math.sin(j*5),y=QA.lift+1-u*u*(QA.lift+1-lv),z=R.z0+8.4+u*1.2;rel(x,y,z,H.q,.2-.08*u);drawMesh(cube,MM,ZERO3,qaCol(_qae,.1,.34,.04),1)}
  for(const f of B.foes)if(f.bk==='sac'&&f.dead&&f.deadAt&&t-f.deadAt<.5){const u=(t-f.deadAt)/.5;for(let j=0;j<8;j++){const a=j*2.4,b=j*1.3,d=u*2.6;rel(f.x+Math.cos(a)*Math.cos(b)*d,(f.y||0)+.8+Math.sin(b)*d-u*u*1.5,f.z+Math.sin(a)*Math.cos(b)*d,H.q,.3*(1-u));drawMesh(cube,MM,ZERO3,qaCol(_qae,.5,1,.2),1-u)}}
  qaGlowOff()}
QB_ART={draw(H,rel,t){const B=H.bd;if(!B||!qaOK())return false;if(PM.u.uTx){G.uniform4f(PM.u.uTx,0,0,0,0);if(typeof WKLS==='object')WKLS.cur=0}G.uniform3fv(PM.u.uSun,QA.sun);G.uniform3fv(PM.u.uAmb,QA.amb);const X=B.qb;
  for(const f of B.foes){if(!f.bk||f.zz||!QA_MDL[f.bk])continue;if(Math.hypot(f.x-H.x,f.z-H.z)>QA.far)continue;qaFoe(H,rel,f,t,B)}
  // a spitter's shot is read from the fight's beams
  for(const q of B.fx||[])if(q.src&&q.src.bk==='spitter'){const s=QA.st.get(q.src);if(s&&q.t>s.shot)s.shot=q.t}
  if(X&&X.R&&X.heart){qaQueen(H,rel,t,B,X);qaChamber(H,rel,t,B,X)}
  G.uniform3f(PM.u.uSun,.3,.28,.25);G.uniform3f(PM.u.uAmb,.6,.6,.6);return true}};
// ---- membranes: the shut doors of a queen mission, and what is left of them once cut or blown
{const o=bdGateOpen;bdGateOpen=function(H,id){try{if(qbIs(H)&&H.gates&&H.gates[id]&&!H.gates[id].open){const c=H.bd&&H.bd.cut;H.gates[id].qaHow=c&&c.id===id?'cut':'blown';H.gates[id].qaT=W.t}}catch(e){}return o.apply(this,arguments)}}
function qaMembranes(H,rel,t){const B=H.bd,cube=htUnit('cube');G.uniform3fv(PM.u.uSun,QA.sun);G.uniform3fv(PM.u.uAmb,QA.amb);
  for(const D of H.Pl.doors){if(!D.gate||bdGK(H,D.gate)!=='membrane')continue;const g=H.gates[D.gate];if(!g)continue;if(Math.hypot(D.x-H.x,D.z-H.z)>QA.far)continue;
    const ns=D.ax==='n'||D.ax==='s',C=qaModel(g.open?(g.qaHow==='cut'?'qf_door_cut':'qf_door_blown'):'qf_door');if(!C)continue;const top=(D.top||2.7)-(D.y||0),pu=g.open?0:.03+.025*Math.sin(t*1.7+D.x),sd=ns?(Math.sign(H.z-D.z)||1):(Math.sign(H.x-D.x)||1);
    // the torn flaps of a blown one hang away from the side it was blown from: the model's own -z
    qMul(H.q,qAxis(0,1,0,ns?0:Math.PI/2,_qaq),_qaq2);rel(D.x,D.y||0,D.z,_qaq2,((D.w||2.4)/2+.42)/1.7,(top+.5)/3.3,1.7);drawMesh(C.m,MM,ONE3,qaCol(_qae,pu*.5,pu,pu*.2));
    const c=B.cut;if(c&&c.id===D.gate&&!g.open){const off=c.sd*.16,at=(u,v,sx,sy,col,em)=>{if(c.ns)rel(D.x+u,D.y+v,D.z+off,H.q,sx,sy,.02);else rel(D.x+off,D.y+v,D.z+u,H.q,.02,sy,sx);drawMesh(cube,MM,col,em)};
      for(let i=1;i<c.P.length;i++){const a=c.P[i-1],b=c.P[i],hz=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1]),L0=c.L[i-1],L1=c.L[i],k=clamp((c.d-L0)/(L1-L0),0,1);
        for(let j=0;j<8;j++){const u0=(j+.25)/8,u1=(j+.75)/8;if(u1<=k)continue;const m=(Math.max(u0,k)+u1)/2,ln=(u1-Math.max(u0,k))*(L1-L0);at(a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,hz?ln:.035,hz?.035:ln,[.8,1,.5],[.3,.5,.12])}
        if(k>0){const m=k/2,ln=k*(L1-L0);at(a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,hz?ln:.07,hz?.07:ln,[.1,.05,.04],[.5,.9,.2])}}
      const p=bdCutAt(c,c.d),f=c.on?1+.5*Math.sin(t*40):.5;at(p[0],p[1],.1*f,.1*f,[1,1,.8],[1,.9,.6]);if(c.on)for(let j=0;j<5;j++){const a=(t*13+j*1.7)%1,an=j*2.4+t*3;at(p[0]+Math.cos(an)*a*.35,p[1]-a*.5+Math.sin(an)*a*.15,.025,.025,[1,.8,.4],[1,.7,.3])}}}
  G.uniform3f(PM.u.uSun,.3,.28,.25);G.uniform3f(PM.u.uAmb,.6,.6,.6)}
// the live pass of a queen mission: the membranes read open for the stand-in's and the door leaves' draw, then are drawn here
{const d=BD_SHIP.def,o=d.live;d.live=function(H,rel,t){if(!qbIs(H)||!qaOK()||!H.gates||!H.Pl)return o.apply(this,arguments);const hid=[];
  for(const D of H.Pl.doors){const g=D.gate&&H.gates[D.gate];if(g&&!g.open&&bdGK(H,D.gate)==='membrane'){g.open=true;hid.push(g)}}let r;try{r=o.apply(this,arguments)}finally{for(const g of hid)g.open=false}
  try{qaMembranes(H,rel,t)}catch(e){lrErr(e)}return r}}
// ---- her insides: the style set (picked only while a queen mission's plan is made), the dressing, no panels and no plates
IW_SETS.queen=QA.set;
{const o=iwStyle;iwStyle=function(owner){if(QA.sty&&owner==='brood'){let acc=[.6,.9,.35];try{acc=hexRGB(sideCol('brood'))}catch(e){}return Object.assign({},QA.set,{key:'queen',acc,rich:0})}return o.apply(this,arguments)}}
function qaExtra(P,L){return(g,gl,glow,fires,K)=>{const{bx}=K,S0=P.S;g.T=null;
  // each compartment's dressing, stretched to the compartment as it was laid out; its sacs are its lamps
  for(const R of P.rl){const n='qf_room_'+R.id,I=QFM.i[n];if(!I)continue;const w=R.x1-R.x0,d=R.z1-R.z0,cx=(R.x0+R.x1)/2;
    // the model's own box tells its size: x is centred, z runs from 0, y from the floor
    const mw=qaExt(n),sx=w/mw[0],sy=R.h/mw[1],sz=d/mw[2];qaTris(n,g,cx,R.y||0,R.z0,0,sx,sy,sz);
    for(const q of I.lamps||[])glow.push([cx+q[0]*sx,(R.y||0)+q[1]*sy,R.z0+q[2]*sz,S0.lightC,q[3]*S0.lightK,q[4]])}
  // cover: her root across the far end of the throne chamber, cysts for the rest
  for(const c of P.cv||[]){const[x,z,w,d,h,y0]=c;if(w>12)qaTris('qf_mound',g,x,y0||0,z,0,w/18,h/3.4,d/6);else qaTris('qf_cyst',g,x,y0||0,z,0,w*1.06,h,d*1.06)}
  for(const b of P.qbRibs||[]){qaTris('qf_ridge',g,b.x,0,b.z0,0,b.w/3,b.h/1.6,(b.z1-b.z0)/16);glow.push([b.x,b.h+1.2,(b.z0+b.z1)/2,S0.lightC,.12,6])}
  // her own light: the Maw, the cisterns, the cells
  {const R=P.rooms.throne;if(R){const cx=(R.x0+R.x1)/2;glow.push([cx,6,R.z0+10,S0.lightC,.5,12]);for(const s of[-1,1]){glow.push([cx+s*5.5,3,R.z0+10,S0.lightC,.35,7]);for(let j=0;j<3;j++)glow.push([s>0?R.x1-2.4:R.x0+2.4,2.2,R.z0+12+j*9,S0.lightC,.25,5])}}}
  // every doorway: a heavy collar of bone over the frame
  for(const D of P.doors){const hz=D.ax==='n'||D.ax==='s',h=D.top-D.y,w=D.w,C=[.5,.47,.38];for(const s of[-1,1]){if(hz)bx(D.c+s*(w/2+.13),D.y+h/2,D.z,.42,h,.68,C);else bx(D.x,D.y+h/2,D.c+s*(w/2+.13),.68,h,.42,C)}
    if(hz)bx(D.c,D.top+.16,D.z,w+.68,.36,.68,C);else bx(D.x,D.top+.16,D.c,.68,.36,w+.68,C)}
  // the way in: the torn bladder wall, your boarding tube's light beyond it
  {const r=L&&L.ring||[0,0];qaTris('qf_tear',g,r[0],0,r[1]-.1,0,1,1,1);g.set(r[0],1.5,r[1]-.03,cvRx(Math.PI/2)).cyl(1.42,1.42,.04,14,[.02,.02,.03]);g.T=null;bx(r[0],1.5,r[1]-.02,.9,1.9,.02,[1,.6,.25],1);glow.push([r[0],1.6,r[1]-1.2,[1,.5,.2],.9,5])}}}
function qaExt(n){const I=QFM.i[n];if(I.ext)return I.ext;const k=I.h/32767,P=new Int16Array(QFM.b,I.o,I.n*9);let x=0,y=0,z=0;for(let i=0;i<P.length;i+=3){x=Math.max(x,Math.abs(P[i]*k+I.c[0]));y=Math.max(y,P[i+1]*k+I.c[1]);z=Math.max(z,P[i+2]*k+I.c[2])}return I.ext=[Math.round(x*2),Math.round(y*2)/2,Math.round(z)]}
{const o=bdShipPlan;bdShipPlan=function(H){if(!qbIs(H)||!qaOK())return o.apply(this,arguments);let P;QA.sty=1;try{P=o.apply(this,arguments)}finally{QA.sty=0}
  try{P.qa=1;for(const R of P.rl){R.bare=1;R.nolamp=1;R.dcol=P.S.metal}
    // no lettered signs over a membrane, no holo pane for a dead alarm panel or over her heart; no console in front of her
    for(const D of P.doors){D.la=null;D.lb=null}for(const s of P.st)if(s.alrPanel||s.helm)s.nolabel=1;
    P.props=P.props.filter(p=>p.k!=='console');P.extra=qaExtra(P,P.lay)}catch(e){lrErr(e)}return P}}
// the room mesh of her insides: no prop art, no wall forms, no painted plates
{const o=iwBuild;iwBuild=function(P){if(!P||!P.qa||typeof IW_ART!=='object')return o.apply(this,arguments);const on=IW_ART.on;IW_ART.on=false;try{return o.apply(this,arguments)}finally{IW_ART.on=on}}}
{const o=lrDrawRoom;lrDrawRoom=function(){if(!(LR&&LR.Pl&&LR.Pl.qa&&typeof WKLOOK==='object'))return o.apply(this,arguments);const k=WKLOOK.tx,a=k[0];k[0]=0;try{return o.apply(this,arguments)}finally{k[0]=a}}}
