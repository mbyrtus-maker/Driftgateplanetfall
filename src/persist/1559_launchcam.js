// ============================================================ Launching from a bay: the camera waits outside the mouth (Matt, 14 Dec 2026; persistent galaxy only)
// Matt: "something is flaring my shields like 3 times when I launch from my station". Nothing hits the ship (no shot, no
// damage, no shield change on the server or the pilot's screen); what flashes is the station itself. A launch starts the ship
// inside its bay (643_bays.js), and the chase camera rides six of the ship's lengths behind it, so for a corvette (radius 53)
// it starts about 430 m behind the bay field, deep inside the station: on Matt's Truss cluster Station it flew out through the
// core's frame, the habitat drum's blue panels and the bay field, two to four full-screen blue flashes in the first 4 s.
// Now, in the chase view, while the chase camera would still be behind the bay's mouth, the camera holds a spot outside the
// mouth (off to one side and above) and watches the ship come out; once the chase spot is clear of the mouth it eases back
// into the chase view (the game's own smoothing). Cockpit view, the bridges and every other camera are left alone.
const LCAM={clear:15,max:10};
function lcamSpot(L,p,o){const w=bayWorld(L.E,L.i);if(!w)return null;const sc=p.st.radius*1.25,sx=w.ny*w.uz-w.nz*w.uy,sy=w.nz*w.ux-w.nx*w.uz,sz=w.nx*w.uy-w.ny*w.ux,
    a=sc*2.2+60,b=sc*1.1+20,c=sc*1.6+30;
  o.x=w.x+w.nx*a+w.ux*b+sx*c;o.y=w.y+w.ny*a+w.uy*b+sy*c;o.z=w.z+w.nz*a+w.uz*b+sz*c;o.w=w;return o}
// where the game's chase camera wants to be this frame (updateCamera's own formula)
function lcamChase(p,o){const r=p.st.radius,spd=hyp(p.vx,p.vy,p.vz),k=r*1.25*cam.dist*(1+Math.min(.35,spd/1400));qRot(p.q,0,0,1,_f);qRot(p.q,0,1,0,_u);
  o.x=p.x-_f.x*k*6+_u.x*k*CAM_UP;o.y=p.y-_f.y*k*6+_u.y*k*CAM_UP;o.z=p.z-_f.z*k*6+_u.z*k*CAM_UP;return o}
const _lcS={x:0,y:0,z:0},_lcC={x:0,y:0,z:0},_lcQ=q0();
{const o=undock;undock=function(){const P=S&&S.player,k=P&&P.docked,E=W&&(k==='station'?W.stationEnt:k==='outpost'?W.outpostEnt:null);const r=o.apply(this,arguments);
  try{if(W){W.lcam=null;const p=W.player;if(E&&p&&!S.player.docked&&bayDescs(E)){const i=nearestPort(E,p);if(i>=0)W.lcam={E,i,t:0}}}}catch(e){W.lcam=null}return r}}
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{const L=W&&W.lcam,p=W&&W.player;if(!L)return r;
    L.t+=dt||0;const E=L.E;
    if(!p||!p.alive||W.dead||S.player.docked||W.bridge||W.cvBr||W.gunseat||W.cvSeat||W.jump||L.t>LCAM.max||(E!==W.stationEnt&&E!==W.outpostEnt)){W.lcam=null;return r}
    if(cam.mode==='cockpit')return r;
    const s=lcamSpot(L,p,_lcS);if(!s){W.lcam=null;return r}const w=s.w;lcamChase(p,_lcC);
    // the chase spot is clear of the mouth: hand back (the game's smoothing eases the camera over from the held spot)
    if((_lcC.x-w.x)*w.nx+(_lcC.y-w.y)*w.ny+(_lcC.z-w.z)*w.nz>LCAM.clear){W.lcam=null;return r}
    cam.x=s.x;cam.y=s.y;cam.z=s.z;qLook(p.x-cam.x,p.y-cam.y,p.z-cam.z,w.ux,w.uy,w.uz,_lcQ);
    // the held view keeps its own facing (the chase camera's smoothing would otherwise pull it back toward the chase view each frame)
    if(!L.q)L.q=qCopy(q0(),_lcQ);else qSlerp(L.q,_lcQ,1-Math.exp(-(dt||0)*8));qCopy(cam.q,L.q);cam.snap=false}catch(e){if(W)W.lcam=null}
  return r}}
