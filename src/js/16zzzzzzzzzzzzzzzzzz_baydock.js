//@src 16zzzzzzzzzzzzzzzzzz_baydock.js
// ============================================================ the bay mouths are the docking points (Planetfall, 2 Dec 2026)
// The user: "These are the docking points for ships to land on these vessels and stations." Everything that decides where
// a ship docks or lands goes by the nearest bay mouth of its host (src/js/16zzzzzzzzzzzzzzzzz_bays.js), not by the host's
// middle: the dock prompt and the range you must be in (a capital ship you may board, a station, an outpost, your own or
// a host's corvette), which bay the docking takes (any of a carrier's, not the first four), the autopilot's way in (it comes
// round to stand off the mouth), a carrier's craft coming home, and a marker on the HUD at the mouth. The docking itself
// (the game's 5 s, its speed limits, who may dock where) is untouched, and so is a host that has no bay.
//   BAYDOCK.cap  how near a capital ship's bay mouth you must be to dock (it was 320 m off the hull, any side)
//   BAYDOCK.st   the same at a station's or an outpost's bay (it was 290 m from the station's middle)
//   BAYDOCK.cv   the same at a corvette's Hangar Bay (it was 400 m from the corvette's middle)
//   BAYDOCK.stow how near a bay mouth a carrier's craft is taken aboard (it was 110 m off the hull, any side)
const BAYDOCK={cap:320,st:260,cv:340,stow:110,off:60,mark:2600};
const _bdw={x:0,y:0,z:0,nx:0,ny:0,nz:1,ux:0,uy:1,uz:0,q:q0(),b:null},_bdn={i:0,d:0,w:_bdw};
// the nearest bay mouth of host E to pos: {i, d, w} (one shared object), or null when E has no bay
function bayNearD(E,pos){let D=null;try{D=E&&bayDescs(E)}catch(e){D=null}if(!D||!D.length)return null;const i=bayNearest(E,pos),w=bayWorld(E,i,_bdw);if(!w)return null;_bdn.i=i;_bdn.d=hyp(w.x-pos.x,w.y-pos.y,w.z-pos.z);return _bdn}
// ---- in range to dock: at a bay
{const o=myFrigNear;myFrigNear=function(){const p=W&&W.player;if(!p)return null;let b=null,bd=1e9,bare=false;
  for(const e of W.ents)if(e.role==='frigate'&&e.tok&&fBoard(e.tok)&&e.alive){const n=bayNearD(e,p);if(!n){bare=true;continue}if(n.d<BAYDOCK.cap&&n.d<bd){bd=n.d;b=e}}
  if(b||!bare)return b;const r=o.apply(this,arguments);return r&&!bayNearD(r,p)?r:null}}
{const o=dockTarget;dockTarget=function(){const p=W&&W.player;if(!p)return o.apply(this,arguments);for(const E of[W.stationEnt,W.outpostEnt]){if(!E)continue;const n=bayNearD(E,p);if(n&&n.d<BAYDOCK.st)return E}
  const r=o.apply(this,arguments);return r&&bayNearD(r,p)?null:r}}
// the bay a capital ship takes you in by: the nearest of all it has
{const o=nearestBerth;nearestBerth=function(F,pos,cls){try{if(bayCapHas(F)){const i=bayNearest(F,pos);if(i>=0)return i}}catch(e){}return o.apply(this,arguments)}}
// a corvette's Hangar Bay: your own fighter, or you as a guest
{const o=cvLandOwn;cvLandOwn=function(){try{const P=S.player,p=W.player,e=cvOwnEnt();if(e&&p&&!P.docked&&!W.dead&&cvOutRec(P)&&d3(e,p)<=CVB.R){const n=bayNearD(e,p);if(n&&n.d>BAYDOCK.cv)return`Come round to your corvette's Hangar Bay to land (within ${BAYDOCK.cv} m of its door).`}}catch(err){}return o.apply(this,arguments)}}
{const o=cvGuestEnter;cvGuestEnter=function(e){try{const p=W.player,n=e&&p&&bayNearD(e,p);if(n&&n.d>BAYDOCK.cv){flash(`Come round to the corvette's Hangar Bay to land (within ${BAYDOCK.cv} m of its door).`,true);return false}}catch(err){}return o.apply(this,arguments)}}
// ---- the autopilot's way in: to a point standing off the nearest bay mouth; from behind the mouth it comes round the hull
function bayApOk(T){const R=T&&T.ref;if(!R)return false;if(T.kind==='station'||T.kind==='outpost')return true;return T.kind==='ship'&&R.role==='frigate'&&!!R.tok&&R.alive&&fBoard(R.tok)}
{const o=autopilot;autopilot=function(p,dt){let T=null,n=null;try{T=apTarget();n=T&&bayApOk(T)?bayNearD(T.ref,p):null}catch(e){n=null}if(!n)return o.apply(this,arguments);
  const R=T.ref,w=n.w,sc=p.st.radius*1.25,so=BAYDOCK.off+sc*1.6,HR=(R.type==='ship'?R.st.radius*1.25:(R.r||95))+sc+70;W.tgt=T;W.apSet=T;
  let ax=w.x+w.nx*so,ay=w.y+w.ny*so,az=w.z+w.nz*so,last=true;const fx=p.x-w.x,fy=p.y-w.y,fz=p.z-w.z,front=fx*w.nx+fy*w.ny+fz*w.nz;
  if(front<so*.4){let lx=fx-w.nx*front,ly=fy-w.ny*front,lz=fz-w.nz*front,l=hyp(lx,ly,lz);if(l<1){lx=w.ux;ly=w.uy;lz=w.uz;l=1}ax+=lx/l*HR;ay+=ly/l*HR;az+=lz/l*HR;last=false}
  const dx=ax-p.x,dy=ay-p.y,dz=az-p.z,d=hyp(dx,dy,dz)||1,err=faceDir(p,dx,dy,dz,dt);if(err<.6)steer(p,ax,ay,az,dt,last,1);else brake(p,dt*.4);p.thrusting=err<.6;
  if(last&&d<45&&hyp(p.vx-(R.vx||0),p.vy-(R.vy||0),p.vz-(R.vz||0))<40){apOn=false;flash('Arrived at the bay. Press F to dock.')}return true}}
// ---- a carrier's craft come home to a bay mouth
{const o=carHome;carHome=function(e,M,dt){let n=null;try{n=bayNearD(M,e)}catch(err){n=null}if(!n)return o.apply(this,arguments);
  if(n.d<BAYDOCK.stow||d3(e,M)<M.st.radius*.5){carStow(M,e);return}const w=n.w,k=BAYDOCK.off,tx=w.x+w.nx*k,ty=w.y+w.ny*k,tz=w.z+w.nz*k;steer(e,tx,ty,tz,dt,true);faceDir(e,tx-e.x,ty-e.y,tz-e.z,dt);e.thrusting=true}}
// ---- the HUD: a marker at the bay you would dock by (your target's, or the nearest host you may dock with)
function bayMarkHost(){const p=W.player,T=W.tgt,ok=E=>E&&(E.type==='ship'?E.role==='frigate'&&E.tok&&E.alive&&fBoard(E.tok):(E===W.stationEnt||E===W.outpostEnt)&&canDock(E));
  if(T&&T.ref&&ok(T.ref)&&bayNearD(T.ref,p))return T.ref;let b=null,bd=BAYDOCK.mark;
  for(const E of[W.stationEnt,W.outpostEnt,...W.ents.filter(e=>e.role==='frigate'&&e.tok)]){if(!ok(E))continue;const n=bayNearD(E,p);if(n&&n.d<bd){bd=n.d;b=E}}return b}
function bayMarkDraw(c){if(!W||!W.player||W.dead||W.docking||W.bridge||W.gunseat||S.player.docked||W.player.landed||!MDL.ready)return;const p=W.player,E=bayMarkHost();if(!E)return;const n=bayNearD(E,p);if(!n||n.d>BAYDOCK.mark)return;
  const w=n.w,lim=E.type==='ship'?BAYDOCK.cap:BAYDOCK.st,inr=n.d<lim,P=proj(w.x+w.nx*8,w.y+w.ny*8,w.z+w.nz*8);if(P.behind)return;const x=clamp(P.x,24,VW-24),y=clamp(P.y,24,VH-24),s=inr?9:7,col=inr?'#8ff0c0':'#6fb7ff';
  c.save();c.strokeStyle=col;c.lineWidth=1.6;c.globalAlpha=.9;c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s,y);c.lineTo(x,y+s);c.lineTo(x-s,y);c.closePath();c.stroke();
  c.font='700 11px "Saira Semi Condensed",sans-serif';c.textAlign='center';c.fillStyle=col;c.fillText(inr?`BAY · ${Math.round(n.d)} m · IN RANGE`:`BAY · ${Math.round(n.d)} m`,x,y-s-6);c.restore()}
{const o=drawDocking;drawDocking=function(c){try{bayMarkDraw(c)}catch(e){if(!bayMarkDraw.err){bayMarkDraw.err=1;console.error(e)}}return o.apply(this,arguments)}}
// ---- the Annihilator's charge shows in the gun itself: light gathers in the Prism's held crystal (and at the Ironclad's
// muzzle) as it charges. A drawing only: mgTick's charge is read, never changed.
const _bdv={x:0,y:0,z:0};
function mgChargeDraw(){if(!W||!MDL.ready)return;for(const e of W.ents){const m=e.mg;if(!m||!(m.ch>0)||e.type!=='ship'||!e.alive)continue;const mk=mgMdl(e);if(!mk)continue;const G=mgSpec(e);if(!G)continue;
    const k=clamp(1-m.ch/G.charge,0,1),g=MDL.i[mk].g[0],sc=e.st.radius*1.25,col=hexRGB(sideCol(e.side)),pl=.85+.15*Math.sin(W.t*30);if(!inView(e.x,e.y,e.z,sc*1.5))continue;
    if(mk==='dz_prism'){const hot=mixC(col,[1,1,1],.55);for(const[bz,sz,al,c2]of[[.3,.5,.55,col],[.3,.24,.9,hot],[.2,.4,.5,col],[.2,.2,.9,hot],[.1,.26,.6,col],[.1,.12,.9,hot],[0,.1,.9,hot]]){qRot(e.q,g[0]*sc,g[1]*sc,(g[2]-bz)*sc,_bdv);sprite(e.x+_bdv.x,e.y+_bdv.y,e.z+_bdv.z,sc*sz*(.45+.75*k)*pl,c2,al*(.2+.8*k))}}
    else{qRot(e.q,g[0]*sc,g[1]*sc,g[2]*sc,_bdv);sprite(e.x+_bdv.x,e.y+_bdv.y,e.z+_bdv.z,sc*.1*(.4+1.2*k)*pl,col,.3+.6*k)}}}
{const o=drawBerthed;drawBerthed=function(){const r=o.apply(this,arguments);try{mgChargeDraw()}catch(e){if(!mgChargeDraw.err){mgChargeDraw.err=1;console.error(e)}}return r}}
