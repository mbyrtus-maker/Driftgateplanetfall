//@src 16zzzzzzzzzzzzzzzzzzz_bays2.js
// ============================================================ bays on station hangar works and planetary gates (Planetfall, 2 Dec 2026)
// The user: "Did you update hangar bays for station works and hangar bays on planetary gates as well?" They were not covered
// by the docking bays (16zzzzzzzzzzzzzzzzz_bays.js). This file gives them the same bays, in their owner's style:
//  - a depot's Fighter hangar works: every hall has a bay. The outermost hall's bay is the mouth in its outward end, above
//    its launch deck: the hangar's fighters launch out through it and fly back in through it when they return. A hall whose
//    end is closed off by the next hall out has a bay on each flank instead. (On a player base the halls stand one above
//    the other, so each has its end bay.) No other station works launch or take in ships: a shipyard's hull leaves an open
//    slip, and miners and haulers use the station's own docking ports.
//  - a planetary gate station: three bays on each face of each of its two stadium hangar sections (twelve in all), set in
//    the top tier between its ribs. The gate's defence fighters launch out of the bays that face their quarry, one bay
//    each, not from a ring of open space round the gate.
//  - the Brood gate: a membrane across each vent of its three hive masses (two on the approach face of each mass, one on
//    its back). The swarm that wakes at a ship in space comes out through the membranes facing it. (The swarm that wakes at
//    the exit ring over a planet's surface is unchanged: there are no hive masses there.)
// Graphics and launch and landing positions only: how many launch, when, at whom, their speed and every rule are the
// game's own (hgLive, hgReturn, pfGateLaunch, pfBroodSwarm are called as they were; their ships are then moved to a bay).
// Nothing docks at a planetary gate station, so its bays are launch points only.
const BAY2={mute:0,
  // a hangar hall's bays, in units of the hall (WKU.hangar): the end mouth, and a flank mouth for a hall that is closed off
  end:{x:.9,w:.42,h:.17,d:1.15,zb:.05},flank:{x:.18,z:.67,w:.3,h:.14,d:.9,zb:.06},
  // the gate station's bays: radius and angles (off the middle of each hangar section), the face they stand on, their size
  gate:{r:670,a:[-.398,0,.398],z:93.5,w:30,h:13.8,d:80,zb:4.5},
  // the Brood gate's membranes at the hive masses' vents (sizes times the mass's own scale)
  hive:{w:31,h:25,d:75,zb:14,lift:5}};
const _b2q={x:0,y:0,z:0,w:1},_b2v={x:0,y:0,z:0},_b2w={x:0,y:0,z:0,nx:0,ny:0,nz:1,ux:0,uy:1,uz:0,q:q0(),b:null};
// ---- the hangar works' bays (the host is the works itself; index 0 is the outermost hall's end bay: the launch bay)
function bay2HgDescs(w){if(w.k!=='hangar'||!w.parts||!w.parts.length||w.hide||!w.q)return null;const sc=w.sc||1,u=WKU.hangar*sc,sty=bayStyOf(w.fac),key='hg'+w.sig+sty;if(w._bayK===key)return w._bayD;w._bayK=key;
  _b2q.x=-w.q.x;_b2q.y=-w.q.y;_b2q.z=-w.q.z;_b2q.w=w.q.w;const L=w.parts.map(p=>{qRot(_b2q,p.x-w.x,p.y-w.y,p.z-w.z,_b2v);return[_b2v.x,_b2v.y,_b2v.z]}),out=[],A=BAY2.end,F=BAY2.flank;
  for(let i=L.length-1;i>=0;i--){const c=L[i],shut=L.some((o,j)=>j!==i&&o[0]-c[0]>u*.5&&o[0]-c[0]<u*3.4&&Math.abs(o[1]-c[1])<u*.6&&Math.abs(o[2]-c[2])<u*1.2);
    if(!shut){const b=bayMk([c[0]+u*A.x,c[1],c[2]],[1,0,0],[0,1,0],u*A.w,u*A.h,u*A.d,sty,u*A.zb);b.hall=i;out.push(b)}
    else for(const s of[1,-1]){const b=bayMk([c[0]+u*F.x,c[1],c[2]+s*u*F.z],[0,0,s],[0,1,0],u*F.w,u*F.h,u*F.d,sty,u*F.zb);b.hall=i;b.flank=1;out.push(b)}}
  return w._bayD=out.length?out:null}
// ---- the planetary gate station as a host of bays: one per world, standing where the game draws the station
function bay2Gate(){if(!W||!PLANETS[W.sid])return null;const g=pfGeo(W.sid);if(!g||!g.ring)return null;let E=W._b2G;if(!E||E.sid!==W.sid)E=W._b2G={type:'pgate',sid:W.sid,x:0,y:0,z:0,vx:0,vy:0,vz:0,q:q0(),r:450,brood:false,fac:'neutral'};
  E.x=g.ring.x;E.y=g.ring.y;E.z=g.ring.z;qLook(g.n.x,g.n.y,g.n.z,0,1,0,E.q);let br=false;try{br=pfBroodGrow(W.sid)>=1}catch(e){br=false}E.brood=br;E.fac=br?'brood':(pfGateOwner(W.sid)||'neutral');return E}
function bay2GateDescs(E){const sty=bayStyOf(E.fac),key='pg'+(E.brood?'b':'s')+sty;if(E._bayK===key)return E._bayD;E._bayK=key;const out=[];
  if(E.brood){const H=BAY2.hive;for(let m=0;m<3;m++){const A=BRG_A[m],s=BRG_S[m],c=brgRP(665,A,(m-1)*22+10),ct=[-Math.sin(A),Math.cos(A),0],cr=[Math.cos(A),Math.sin(A),0];
      // the vents of brgHiveMesh: two toward the approach, one on the back
      for(let i=0;i<3;i++){const u=(i-1)*.85,zs=i===1?1:-1;out.push(bayMk([c[0]+ct[0]*u*120*s-cr[0]*30*s,c[1]+ct[1]*u*120*s-cr[1]*30*s,c[2]+zs*(154*s+H.lift)],[0,0,zs],cr,H.w*s,H.h*s,H.d*s,sty,H.zb*s))}}}
  else{const T=BAY2.gate;for(let s2=0;s2<2;s2++)for(const a of T.a)for(const zs of[-1,1]){const t=s2*Math.PI+a,cr=[Math.cos(t),Math.sin(t),0];out.push(bayMk([cr[0]*T.r,cr[1]*T.r,zs*T.z],[0,0,zs],cr,T.w,T.h,T.d,sty,T.zb))}}
  return E._bayD=out}
{const o=bayDescs;bayDescs=function(E){if(E&&MDL.ready){if(E.type==='works')return bay2HgDescs(E);if(E.type==='pgate')return bay2GateDescs(E)}return o.apply(this,arguments)}}
// drawn with the other bays: the hangar halls of the station in view, and the gate station while you are in space
{const o=bayHosts;bayHosts=function(){const L=o.apply(this,arguments);try{if(W&&MDL.ready){const SE=W.stationEnt;
      if(SE)for(const w of W.works||[])if(w.k==='hangar'&&w.parts&&!w.hide){w.bayOff=!!(SE.rec&&subOff(SE.rec,'bay'));L.push(w)}
      if(PLANETS[W.sid]&&!(cam.y<PF.Y/2)){const E=bay2Gate();if(E)L.push(E)}}}catch(e){if(!bay2Gate.err){bay2Gate.err=1;console.error(e)}}return L}}
// a drawing of a ship flying into one of these bays lasts while its host stands
function bay2Live(E){return!!E&&(E.type==='works'?!!(W.works&&W.works.includes(E)&&E.parts):E.type==='pgate'?W._b2G===E:false)}
// the jump flash the game gives a ship it sets down in open space is left off one that comes out of a bay instead
{const o=fxWarp;fxWarp=function(p,col){if(BAY2.mute>0)return;return o.apply(this,arguments)}}
// ---- the hangar's fighters: out through the launch bay
{const o=hgLive;hgLive=function(dt){const n0=W&&W.ents?W.ents.length:0,r=o.apply(this,arguments);
  try{if(W&&W.ents.length>n0&&MDL.ready){const w=hgWorks();if(w&&bayDescs(w))for(let k=n0;k<W.ents.length;k++){const e=W.ents[k];if(e&&e.type==='ship'&&e.hgSid===W.sid&&bayLaunch(w,e,90,0))e._byS=1}}}catch(e){if(!bay2HgDescs.err){bay2HgDescs.err=1;console.error(e)}}return r}}
// ... and back in through it: a returning fighter comes round to stand off the mouth, and from in front of it, as near as
// it had to come before (70 m), it is taken in: the drawing of it flies on through the field (it stands off 40 m out)
{const o=hgReturn;hgReturn=function(e,dt){let w=null,B=null;try{const SE=W.stationEnt;w=hgWorks();B=w&&SE&&!(SE.rec&&SE.rec.kind!=='depot')&&MDL.ready&&bayDescs(w)?bayWorld(w,0,_b2w):null}catch(err){B=null}if(!B)return o.apply(this,arguments);
  const t=findHostile(e,1800);if(t){e.role='patrol';e.ai.tgt=t;return}
  const sc=e.st.radius*1.25,so=40,fx=e.x-B.x,fy=e.y-B.y,fz=e.z-B.z,front=fx*B.nx+fy*B.ny+fz*B.nz,dm=hyp(fx,fy,fz);let tx=B.x+B.nx*so,ty=B.y+B.ny*so,tz=B.z+B.nz*so;
  if(front<so*.4){let lx=fx-B.nx*front,ly=fy-B.ny*front,lz=fz-B.nz*front,l=hyp(lx,ly,lz);if(l<1){lx=B.ux;ly=B.uy;lz=B.uz;l=1}const HR=WKU.hangar*(w.sc||1)*1.1+sc+40;tx+=lx/l*HR;ty+=ly/l*HR;tz+=lz/l*HR}
  const d=steer(e,tx,ty,tz,dt,true,.8);faceDir(e,tx-e.x,ty-e.y,tz-e.z,dt);e.thrusting=d>60;
  if(dm<70&&front>0){try{if(W===LW)bayGhost(w,e,meshFac(e),e.cls,e)}catch(err){}e._byWarp=W.t;despawn(e)}}}
// ---- the gate's fighters and the Brood gate's swarm: out through the bays that face their quarry, a bay each while there
// are bays enough (a second ship from the same bay starts further inside and follows the first out)
function bay2GateBays(E,t){const D=bayDescs(E);if(!D||!D.length)return null;const F=[],R=[];for(let i=0;i<D.length;i++){const w=bayWorld(E,i,_b2w),dx=t.x-w.x,dy=t.y-w.y,dz=t.z-w.z,d=hyp(dx,dy,dz)||1;(((dx*w.nx+dy*w.ny+dz*w.nz)/d>.08)?F:R).push({i,d})}
  const L=F.length?F:R;L.sort((a,b)=>a.d-b.d);return L.map(x=>x.i)}
function bay2GateOut(n0,t,spd){const E=bay2Gate();if(!E||!t)return;const N=[];for(let k=n0;k<W.ents.length;k++){const e=W.ents[k];if(e&&e.type==='ship'&&e.alive&&e.pfGate)N.push(e)}if(!N.length)return;const L=bay2GateBays(E,t);if(!L)return;
  N.forEach((e,j)=>{if(!bayLaunch(E,e,spd,L[j%L.length]))return;e._byS=1;const rep=Math.floor(j/L.length);if(rep){const k=e.st.radius*1.25*2.6*rep;e.x-=_byw.nx*k;e.y-=_byw.ny*k;e.z-=_byw.nz*k}if(W===LW&&!MUTE)fxSpark(e,sideCol(e.side),3)})}
function bay2GateOk(){try{return!NET.cl&&MDL.ready&&!!W&&!!bay2Gate()}catch(e){return false}}
{const o=pfGateLaunch;pfGateLaunch=function(f){const ok=bay2GateOk(),n0=ok?W.ents.length:0;if(ok)BAY2.mute++;let r;try{r=o.apply(this,arguments)}finally{if(ok)BAY2.mute--}
  try{if(ok&&W.ents.length>n0)bay2GateOut(n0,W.player,120)}catch(e){if(!bay2GateOut.err){bay2GateOut.err=1;console.error(e)}}return r}}
{const o=pfBroodSwarm;pfBroodSwarm=function(t,surf){const ok=!surf&&bay2GateOk(),n0=ok?W.ents.length:0;if(ok)BAY2.mute++;let r;try{r=o.apply(this,arguments)}finally{if(ok)BAY2.mute--}
  try{if(ok&&W.ents.length>n0)bay2GateOut(n0,t,120)}catch(e){if(!bay2GateOut.err){bay2GateOut.err=1;console.error(e)}}return r}}
