// ============================================================ Security robots move to get a shot (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "you can cheese the droid they don't move much so you hide behind a wall and peak out to hit their legs and they can't
// shoot you. They should probably be smart enough to move". Two causes: a robot that could not see you stood still (it only ever
// walked inside its own compartment, to the point nearest you), and when it did walk, its turn toward you and its turn toward the
// way it walked undid each other each frame (a robot turns on the spot before it walks), so it barely moved.
// Now an alerted robot that has had no shot for RBM.wait s (RBM.hitWait s if it is being hit) works out where it can shoot from:
//  - FLANK: a spot RBM.rings metres from where it last saw you (or where the shots came from), on floor it can walk to, from which
//    it sees that spot; nearer spots first, spots off to the side of its line to you (round the corner) favoured. Any compartment.
//  - PUSH: if no such spot, it walks to where it last saw you.
//  - ANGLE: a robot that is being hit and firing back, but has not hurt anyone for RBM.miss s while it sees under RBM.frac of its
//    target (you peeking round a corner), goes for a spot from which it sees you square, as for a flank, and keeps going until it
//    does.
//  - HOLD: once it sees you it stops, turns and fires as before (it never fires on the move); with nobody in sight it faces the
//    corner where it last saw you, and keeps hunting for RBM.mem s after it last saw you or was hit.
// It stays fair: it walks at RBM.spd (a pilot walks 4.4 m/s), stops and turns before it fires (the reaction time is unchanged), and
// waits RBM.cool s between picks. Shots from where it cannot see tell it only where the shooter stands, not a free shot.
// The robots run where the run runs (the galaxy server for a guest), and a guest sees them walk from the snapshot, so their steps
// (1145_robotstep.js) keep time with the walk.
const RBM={on:true,wait:2.2,hitWait:.9,cool:1.5,mem:14,spd:1.4,rings:[4.5,7,9.5,12.5,16],ang:14,maxPath:34,goT:14,eye:1.5,miss:5,frac:.55};
function rbmOk(H,f){return!!(RBM.on&&H&&H.bd&&!H.mirror&&f&&f.k==='robot'&&!f.emp&&!f.dead&&!f.off&&!(f.turned>W.t)&&!f.rvE&&!f.bk)}
function rbmAng(a){while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a}
// where the robot thinks its target is: who it is fighting now, else where it last saw (or was shot from)
function rbmThreat(H,f){const c=f.tg,B=H.bd;if(c&&c.me&&!B.down)return bdEye(H);if(c&&c.a&&!c.a.dead)return[c.a.x,bdHead(c.a),c.a.z];return f.thr||null}
function rbmSees(H,f,p){return bdLOS(H,[f.x,(f.y||0)+RBM.eye,f.z],p)}
function rbmPathLen(f,P){let L=0,x=f.x,z=f.z;for(const q of P){L+=Math.hypot(q[0]-x,q[1]-z);x=q[0];z=q[1]}return L}
// the spot to shoot from (or null)
function rbmPick(H,f,th){const fy0=bdFY0(H,th[0],th[2]),C=[],lx=th[0]-f.x,lz=th[2]-f.z,ll=Math.hypot(lx,lz)||1;
  for(const r of RBM.rings)for(let i=0;i<RBM.ang;i++){const a=i/RBM.ang*TAU+r*.37,x=th[0]+Math.sin(a)*r,z=th[2]+Math.cos(a)*r;if(!bdNavFree(H,x,z))continue;
    const fy=bdFY0(H,x,z);if(Math.abs(fy-fy0)>.7&&Math.abs(fy-(f.y||0))>.7)continue;if(Math.hypot(x-f.x,z-f.z)<1.5)continue;
    if(!bdLOS(H,[x,fy+RBM.eye,z],th)||!bdLOS(H,[x,fy+RBM.eye,z],[th[0],th[1]-.75,th[2]]))continue;const side=Math.abs((x-f.x)*lz-(z-f.z)*lx)/ll;C.push({x,z,sc:Math.hypot(x-f.x,z-f.z)+Math.abs(r-8)*.35-Math.min(side,6)*.4})}
  C.sort((a,b)=>a.sc-b.sc);for(const q of C.slice(0,4)){const P=bdPath(H,f.x,f.z,q.x,q.z);if(P&&rbmPathLen(f,P)<=RBM.maxPath)return{x:q.x,z:q.z,k:'flank'}}
  const P=bdPath(H,f.x,f.z,th[0],th[2]);if(P&&rbmPathLen(f,P)<=RBM.maxPath*1.3)return{x:th[0],z:th[2],k:'push'};return null}
{const o=bdFoeTick;bdFoeTick=function(H,f,dt){if(!rbmOk(H,f))return o.apply(this,arguments);const t=W.t,B=H.bd;
  let M=f.rbm;if(!M)M=f.rbm={k:'hold',pickT:0,shotN:f.shotN|0,shotT:t,know:-99,hp:f.hp+f.armor,hitT:-99,dmgT:t};
  // hit: it knows roughly where the shot came from (the shooter's place, not a sight of them) and stays alert
  {const hp=f.hp+f.armor;if(hp<M.hp-.01){M.hitT=t;M.know=t;f.seen=true;f.lost=t;if(!(f.tg&&rbmSees(H,f,rbmThreat(H,f)||[0,0,0])))f.thr=bdEye(H)}M.hp=hp}
  const yaw0=f.yaw;f.noLos=t;
  const r=o.apply(this,arguments);if(f.dead||f.off)return r;
  try{if((f.shotN|0)!==M.shotN){M.shotN=f.shotN|0;M.shotT=t}const th=rbmThreat(H,f),sees=!!(th&&f.tg);if(sees)M.know=t;
    // when it last hurt anyone (you: your hurt time; one of yours: its own)
    {const c=f.tg,h=c&&c.me?B.hurt:c&&c.a?c.a.hurtT:null;if(h!=null&&h>M.dmgSeen){M.dmgT=t}if(h!=null)M.dmgSeen=h;else M.dmgSeen=-1e9}
    const poor=sees&&f.tg.me&&f.lastFrac!==undefined&&f.lastFrac<RBM.frac;
    if(!f.seen||!th){M.k='hold';return r}
    // still hunting: it does not stand down while it has seen you or been hit lately
    if(t-M.know<RBM.mem)f.lost=Math.max(f.lost||0,t-3);
    if(M.k==='go'){f.yaw=yaw0;
      if(sees&&!(M.kk==='angle'&&poor)){M.k='hold';M.shotT=Math.max(M.shotT,t-RBM.wait*.5);f.path=null;f.vx=(f.vx||0)*.3;f.vz=(f.vz||0)*.3;return r}
      const done=bdGoTo(H,f,M.x,M.z,dt,RBM.spd);const rm=bdRoomAt(H,f.x,f.z);if(rm)f.room=rm;
      if(done||t-M.t0>RBM.goT||M.kk==='push'&&Math.hypot(f.x-M.x,f.z-M.z)<1.2){M.k='hold';M.shotT=t;M.arrT=t;f.path=null}return r}
    // holding: facing the corner where it last saw you when it cannot see you now
    if(!sees){const to=Math.atan2(th[0]-f.x,th[2]-f.z),dy=rbmAng(to-f.yaw);f.yaw+=clamp(dy,-BRD.r.turn*dt,BRD.r.turn*dt)}
    const idle=t-Math.max(M.shotT,f.alertT||0),wait=t-M.hitT<1.5?RBM.hitWait:RBM.wait;
    const angle=poor&&t-M.hitT<3&&t-Math.max(M.dmgT,M.arrT||0,f.alertT||0)>RBM.miss;
    if((idle>wait||angle)&&t>M.pickT&&t>(f.alertT||0)){M.pickT=t+RBM.cool;const q=rbmPick(H,f,th);if(q){M.k='go';M.x=q.x;M.z=q.z;M.kk=angle&&q.k==='flank'?'angle':q.k;M.t0=t;f.path=null;M.n=(M.n||0)+1}}}
  catch(e){lrErr(e)}return r}}
