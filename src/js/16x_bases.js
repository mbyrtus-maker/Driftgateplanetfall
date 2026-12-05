//@src 16x_bases.js
// ============================================================ your bases drawn in the company style (Beyond, after stage 14)
// The approved models from tools/previews/beyond_stations.py, in the model pack as by_*: a Lair (level 1 or 2) set into its
// rock, a Depot by level (1 storage; 2 production and hangar; 3 turrets, armour and the life-support ring), and a Station: the
// core with five hardpoints, each built-on hardpoint carrying its building (shipyard, external storage, defence platform,
// hangar, forge, market wing) in the order you built them. The pack keeps each model's centre and half-extent (c, h) so the
// buildings go back on the core at the right size; each base is assembled once into one mesh and cached by its shape.
const BM={K:{lair:38,depot:48,station:40},hpR:4.6,hpY:-.9,bS:.8,bld:{yard:'by_yard',storage:'by_storage',defence:'by_defence',hangar:'by_hangar',forge:'by_forge',market:'by_market'}};
// (10 Nov 2026) a Station draws at 40 (was 32), so even bare it stands well over its Depot (each design's core also has its
// own Station feature: two rings and a bridge, twin wheels, lesser spires, a command tower, stacked saucers, a moonlet)
const BM_HP=[0,1,2,3,4].map(k=>Math.PI/2+k*2*Math.PI/5);
// (8 Nov 2026) six base designs, picked on your company profile (looks only: stats, turrets and buildings are the same). Each
// has a Depot at levels 1-3 and a Station core with the same five hardpoints, so the buildings attach unchanged. Designs 2-6
// are tools/previews/beyond_base_designs.py, in the pack as by_d<N>_depot1-3 and by_d<N>_core with their turret seats as tp.
const BM_DESIGNS=[{id:1,name:'Company standard',note:'a drum hub with a docking arm; the Station a tall spine and habitat ring',depot:n=>'by_depot'+n,core:'by_core'},
  {id:2,name:'Wheel',note:'a standing habitat wheel on an axle',depot:n=>'by_d2_depot'+n,core:'by_d2_core'},
  {id:3,name:'Spire',note:'a tall stepped tower with balconies and a needle',depot:n=>'by_d3_depot'+n,core:'by_d3_core'},
  {id:4,name:'Truss cluster',note:'modules bolted into open cube frames',depot:n=>'by_d4_depot'+n,core:'by_d4_core'},
  {id:5,name:'Disc',note:'a flat lens with a lit rim and docking slots',depot:n=>'by_d5_depot'+n,core:'by_d5_core'},
  {id:6,name:'Asteroid',note:'built into a large rock: hab domes, docking arms, lights',depot:n=>'by_d6_depot'+n,core:'by_d6_core'}];
// the design a base is drawn in (the main session wraps this to read the owner's company profile)
function bmDesignOf(R){return R&&R.design||1}
// the design record for a base, falling back to the standard set when its models aren't in the pack
function bmDesign(R){const D=BM_DESIGNS.find(x=>x.id===bmDesignOf(R));return D&&mdlHas(D.core)&&mdlHas(D.depot(1))?D:BM_DESIGNS[0]}
function bmModel(R){const D=bmDesign(R);return R.pst?D.core:D.depot(Math.min(3,depLvl(R)))}
function bmShape(R){return bmDesign(R).id+(R.pst?'s'+(R.bld||[]).length:'d'+depLvl(R))}
// copy a packed model into a mesh builder in its original model space, turned about +y, scaled and moved
function bmPart(g,name,fac,yaw,s,ox,oy,oz){const M=MDL.i[name];if(!M)return;const n=M.n,P=new Int16Array(MDL.b,M.o,n*9),R=new Uint8Array(MDL.b,M.o+n*18,n),SH=new Uint8Array(MDL.b,M.o+n*19,n),Q=mdlPal(fac),h=(M.h||1)/32767,c=M.c||[0,0,0],cs=Math.cos(yaw),sn=Math.sin(yaw),v=new Float32Array(9);
  for(let t=0;t<n;t++){const o=t*9;for(let j=0;j<3;j++){const x=P[o+j*3]*h+c[0],y=P[o+j*3+1]*h+c[1],z=P[o+j*3+2]*h+c[2];v[j*3]=(cs*x+sn*z)*s+ox;v[j*3+1]=y*s+oy;v[j*3+2]=(-sn*x+cs*z)*s+oz}
    const ux=v[3]-v[0],uy=v[4]-v[1],uz=v[5]-v[2],wx=v[6]-v[0],wy=v[7]-v[1],wz=v[8]-v[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const r=R[t],col=Q.c[r],sh=SH[t]/100,em=Q.e[r];for(let j=0;j<3;j++)g.d.push(v[j*3],v[j*3+1],v[j*3+2],nx,ny,nz,col[0]*sh,col[1]*sh,col[2]*sh,em)}}
function bmSpin(){if(MESH.bmSpin)return MESH.bmSpin;const e=new GB();e.seg([0,0,0],[0,0,0],[0,0,0]);return MESH.bmSpin=e.upload(true)}
function bmReady(){return MDL.ready&&mdlHas('by_core')}
// the mesh for a player depot or Station record
function bmBase(R,fac){const st=!!R.pst,lv=st?(R.bld||[]).join(','):String(depLvl(R)),D=bmDesign(R),key='bm'+D.id+(st?'s':'d')+lv+fac;if(MESH[key])return MESH[key];const g=new GB();
  if(st){const K=BM.K.station;bmPart(g,D.core,fac,0,K,0,0,0);(R.bld||[]).slice(0,5).forEach((b,i)=>{const a=BM_HP[i];if(BM.bld[b])bmPart(g,BM.bld[b],fac,Math.PI/2-a,BM.bS*K,Math.cos(a)*BM.hpR*K,BM.hpY*K,Math.sin(a)*BM.hpR*K)})}
  else bmPart(g,D.depot(Math.min(3,depLvl(R))),fac,0,BM.K.depot,0,0,0);
  return MESH[key]={core:g.upload(),spin:bmSpin()}}
function bmLair(lvl,fac){const key='bml'+lvl+fac;if(MESH[key])return MESH[key];const g=new GB();bmPart(g,'by_lair'+(lvl>=2?2:1),fac,0,BM.K.lair,0,0,0);return MESH[key]=g.upload()}
function bmOwned(R){return!!R&&R.owner==='player'&&R.kind==='depot'}
{const o=stationMesh;stationMesh=function(fac,kind){const SE=W&&W.stationEnt,R=SE&&SE.rec;if(fac==='player'&&kind==='depot'&&bmOwned(R)&&bmReady())return bmBase(R,fac);return o.apply(this,arguments)}}
// turrets sit on the model: a Depot's on its dome rim, keel and docking arm; a Station's round its habitat ring and crown.
// (10 Nov 2026) Every design's models carry their seats in the pack: tp, the top of a turret plinth (in the model's packed frame,
// unpacked with its centre and half-extent), and tn, the hull's outward normal there. The live turret stands on the plinth
// along the normal: its origin (where the head pitches) sits BM.tuLift above the plinth, so the turntable rests on it. Before,
// the turret's origin sat on the seat (its turntable sunk 15 m into the hull) and its mount faced straight out from the base's
// centre (on a flat Disc deck it lay on its side), and the Depot 3 models had guns of their own on the same seats.
BM.tuS=1.15;BM.tuLift=13.2*BM.tuS
function bmSeats(R){const M=MDL.i[bmModel(R)],K=R.pst?BM.K.station:BM.K.depot;if(!M||!M.tp||!M.tp.length)return null;const c=M.c||[0,0,0],h=M.h||1;
  return M.tp.map((p,i)=>{const n=M.tn&&M.tn[i]||(()=>{const v=[p[0]*h+c[0],p[1]*h+c[1],p[2]*h+c[2]],l=Math.hypot(...v)||1;return v.map(x=>x/l)})();
    return{p:[(p[0]*h+c[0])*K+n[0]*BM.tuLift,(p[1]*h+c[1])*K+n[1]*BM.tuLift,(p[2]*h+c[2])*K+n[2]*BM.tuLift],n:n.slice()}})}
function bmTurrets(R){const T=bmSeats(R);if(T)return T.map(t=>t.p);
  if(R.pst){const K=BM.K.station,out=[];for(let i=0;i<6;i++){const a=i/6*TAU+.3;out.push([Math.cos(a)*3.1*K,.45*K,Math.sin(a)*3.1*K])}out.push([0,2.75*K,0],[0,-3.3*K,0]);return out}
  const K=BM.K.depot;return[...[Math.PI/4,-Math.PI/4,Math.PI*.6].map(a=>[Math.cos(a)*.45*K,1.2*K,Math.sin(a)*.45*K]),[0,-1.65*K,0],[1.4*K,.4*K,0],[-.2*K,.25*K,-1.35*K]]}
{const o=mdlStationTurrets;mdlStationTurrets=function(SE){const R=SE&&SE.rec;if(!SE._mt&&bmOwned(R)&&bmReady()){SE._mt=1;devEnt(SE);const T=bmSeats(R),P=T?T.map(t=>t.p):bmTurrets(R);
  SE.turrets.filter(t=>!t.mod).forEach((tu,i)=>{tu.p=P[i%P.length].slice();if(T)tu.n=T[i%T.length].n.slice();else delete tu.n});SE._bmShape=bmShape(R);SE._subL=null;return}return o.apply(this,arguments)}}
// a base that changes shape (a new level or building, or a new design) re-seats its turrets
{const o=worldUpdate;worldUpdate=function(dt){const r=o.apply(this,arguments);try{const SE=W&&W.stationEnt,R=SE&&SE.rec;if(SE&&SE._bmShape&&bmOwned(R)){const sh=bmShape(R);if(sh!==SE._bmShape)SE._mt=0}}catch(err){}return r}}
// Lairs: the rock with the hangar cut into it, and its beacon above
// (4 Dec 2026) the docking bay is part of the Lair's model now (rock_bay in tools/previews/beyond_stations.py: the mouth is
// cut level for the turn below, so keep the two in step). The pack keeps the bay's points in model units (MDL.i.by_lairN.bay:
// m mouth, d facing, st lead-in lamps from the outermost pair in, in the hangar's middle, fg the level 2 forge). Drawn on
// top of the model here: the lead-in lamps flash in turn toward the mouth, a soft light stands in the hangar, and a level 2
// Lair's forge flickers warm deep in. (5 Dec 2026) One mouth for both levels now, 61 m by 32 m (the pack's bay.dp is how deep
// the hangar runs); a docking ship flies in along the bay's axis and launches out of it (16zzzzzzzzzzzzzzzzzzzzzzzzzzzzz_lairroom.js).
const _lairBv={x:0,y:0,z:0};
function lairBayFx(L,q){const M=MDL.i['by_lair'+((L.lvl||1)>=2?2:1)],B=M&&M.bay;if(!B||!B.st)return;const K=BM.K.lair,t=W.t,n=B.st.length>>1,up=!(L.build>S.T);
  for(let i=0;i<B.st.length;i++){const p=B.st[i],on=up&&((t*1.3-(i>>1)/n)%1+1)%1<.24;qRot(q,p[0]*K,p[1]*K,p[2]*K,_lairBv);sprite(L.x+_lairBv.x,L.y+_lairBv.y,L.z+_lairBv.z,on?7.5:3,[.78,.95,1],on?.95:.45)}
  if(!up)return;
  if(B.in){qRot(q,B.in[0]*K,B.in[1]*K,B.in[2]*K,_lairBv);sprite(L.x+_lairBv.x,L.y+_lairBv.y,L.z+_lairBv.z,30,[.5,.66,.78],.34)}
  if(B.fg){const f=.8+.12*Math.sin(t*9.1)+.08*Math.sin(t*23.7+1.3);qRot(q,B.fg[0]*K,B.fg[1]*K,B.fg[2]*K,_lairBv);
    sprite(L.x+_lairBv.x,L.y+_lairBv.y,L.z+_lairBv.z,13*f,[1,.5,.14],.8);sprite(L.x+_lairBv.x,L.y+_lairBv.y,L.z+_lairBv.z,34,[1,.42,.1],.2*f)}}
{const o=lairDrawB;lairDrawB=function(){if(!bmReady())return o.apply(this,arguments);const k=curPid()||'me';for(const L of(S.lairs||[])){if(L.sid!==W.sid||L.hull<=0||L.pid!==k||!inView(L.x,L.y,L.z,140))continue;
  qAxis(.2,1,.1,.6,_xq);qNorm(_xq);mModel(MM,L.x,L.y,L.z,_xq,1,1,1);drawMesh(bmLair(L.lvl||1,'player'),MM);lairBayFx(L,_xq);sprite(L.x,L.y+100,L.z,10+3*Math.sin(W.t*3),L.build>S.T?[.9,.6,.3]:[.85,.8,.55],.6)}}}
