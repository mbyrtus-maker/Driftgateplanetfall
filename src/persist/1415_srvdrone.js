//@src persist/1415_srvdrone.js
// ==== Your drone shows on your own screen in a run the galaxy server works (Matt, 13 Dec 2026: "I chose a shield drone and it
// isn't with my on boarding action"; persistent test copy only)
// On the server a guest's boarding, wreck walk or stealth run is worked by the server (936_srvruns.js), and the guest leads a
// co-op copy of it. The server's run is built from the pilot's own loadout, so the drone they picked flies there and their drone
// keys (Z, B) already reach it. But the co-op copy was made for a guest following a host, who brings no drone (700_bdcoop.js sets
// its drone to none), and the server's snapshot never carried one: the leader saw no drone, no drone panel and no storage.
// Now the server's snapshot carries the drone (kind, place, health, offline, what it is doing, its storage), and the leader's copy
// draws it where the server has it (eased, as the guards are) with its panel; its work stays the server's.
function sdrOut(D,B){return[D.k||'combat',bdcR(D.x),bdcR(D.y),bdcR(D.z),bdcR(D.hp),D.offT?1:0,String(D.mode||''),(B.dst||[]).slice(0,4),D.charges|0,D.pool|0]}
{const o=bdcSnap;bdcSnap=function(H,M){const out=o.apply(this,arguments);try{if(srvOn()&&M&&M.c&&H&&H.bd)out.dr=H.bd.drone?sdrOut(H.bd.drone,H.bd):0}catch(e){lrErr(e)}return out}}
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{if(m&&m.srv&&H&&H.mirror&&H.bd&&m.dr!==undefined){const B=H.bd;
      if(!m.dr){B.drone=null;H.srvDr=0}else{const[k,x,y,z,hp,off,mode,dst,ch,pool]=m.dr;let D=B.drone;
        if(!D||D.k!==k){D=B.drone={k,x,y,z,vx:0,vz:0,ax:0,az:0,hp,free:k==='combat',charges:ch,pool,revived:false}}
        D.tx=x;D.ty=y;D.tz=z;D.hp=hp;D.offT=off?W.t+3600:0;D.mode=mode;D.charges=ch;D.pool=pool;if(Array.isArray(dst))B.dst=dst.slice();H.srvDr=1}}}catch(e){lrErr(e)}return r}}
// the leader's copy steps its mirror (bdcMirrorTick) in place of the solo game's drone work: the drone eases to where the server
// has it there; nothing of its own work runs here
function sdrEase(H,dt){const D=H.bd&&H.bd.drone;if(!D||D.tx==null)return;
  const ax=(D.tx-D.x)*9-(D.vx||0)*5.2,az=(D.tz-D.z)*9-(D.vz||0)*5.2;D.ax=ax;D.az=az;D.vx=(D.vx||0)+ax*dt;D.vz=(D.vz||0)+az*dt;D.x+=D.vx*dt;D.z+=D.vz*dt;
  if(Math.hypot(D.tx-D.x,D.tz-D.z)>6){D.x=D.tx;D.z=D.tz;D.vx=D.vz=0}D.y+=(D.ty-D.y)*Math.min(1,dt*6)}
{const o=bdcMirrorTick;bdcMirrorTick=function(H,dt){const r=o.apply(this,arguments);try{if(H&&H.srvDr)sdrEase(H,dt)}catch(e){lrErr(e)}return r}}
