// ==== Doorways keep their approach clear (Matt, 11 Dec 2026; the persistent test copy only: normal galaxies are retired)
// Matt's screenshot: a planter stood in the doorway from a Station's concourse into its market wing. The concourse garden's
// planters, the Lift lobby's, colony street benches and lampposts and the like were placed by hand or by layout without
// regard to the doors. This pass runs when any walk-around plan is built (iwBuild), so it covers every interior at once.
// Every doorway keeps its approach clear. A
// door's keep-clear box runs IW_DCLR.side past each jamb along the wall and IW_DCLR.deep into the room on both sides. When a
// plan is built, a loose prop (a planter, a bench, a crate, a vending machine: what can stand anywhere) that reaches into the
// box slides along its wall past the nearer jamb (or the far one) to the nearest spot that is free; failing that it goes.
// (Never back from the door: that only stands it in the middle of the way in.)
// Props you use at a station, and the place's fixtures (bars, stalls, consoles), stay where their room put them.
const IW_DCLR={side:.6,deep:2.6,move:{planter:1,bench:1,tree:1,statue:1,lamppost:1,flag:1,sofa:1,lowtable:1,crates:1,barrels:1,kegs:1,drinkcrates:1,vend:1,infopost:1,chg:1,cabinet:1,servers:1,toolcart:1,cyls:1,genset:1,reel:1,lockers:1,locker:1,worklight:1,toolrack:1,shelf:1,cones:1,booth:1}};
// the keep-clear boxes of a plan's doors: [x0, x1, z0, z1, y, door]
function iwDoorBoxes(P){const o=[],C=IW_DCLR;for(const D of P.doors||[]){if(!D.A||!D.B)continue;const hz=D.ax==='n'||D.ax==='s',a=D.w/2+C.side,b=C.deep;o.push(hz?[D.c-a,D.c+a,D.z-b,D.z+b,D.y,D]:[D.x-b,D.x+b,D.c-a,D.c+a,D.y,D])}return o}
// a prop's floor boxes: its own solid blocks, or a small square where it has none
function iwPropBoxes(p){if(p.sl&&p.sl.length)return p.sl.map(q=>[q[0]-q[2],q[0]+q[2],q[1]-q[3],q[1]+q[3]]);const s=IW_SOL[p.k]||[.5,.5],sw=Math.abs(Math.sin(p.yaw||0))>.7,hw=sw?s[1]:s[0],hd=sw?s[0]:s[1];return[[p.x-hw,p.x+hw,p.z-hd,p.z+hd]]}
const iwOvl=(a,b,m)=>a[0]<b[1]+(m||0)&&a[1]>b[0]-(m||0)&&a[2]<b[3]+(m||0)&&a[3]>b[2]-(m||0);
// a test's check, and the clearing pass's own: the props that reach into a doorway's keep-clear box
function iwDoorProps(P){const B=iwDoorBoxes(P),out=[];for(const p of P.props||[]){if(IW_FLAT[p.k]||p.k==='pillar')continue;const pb=iwPropBoxes(p);for(const d of B){if(Math.abs((p.y||0)-d[4])>1)continue;if(pb.some(q=>iwOvl(q,d))){out.push({p,d:d[5]});break}}}return out}
function iwDoorClear(P){if(!P||IW_DCLR.off||P._dclr||!P.doors||!P.doors.length||!P.props)return 0;P._dclr=1;const C=IW_DCLR,B=iwDoorBoxes(P);let n=0;
  for(const{p,d:D}of iwDoorProps(P)){if(!C.move[p.k])continue;const pb=iwPropBoxes(p),y=p.y||0;
    // tied to a station: the spot you face sits on the prop
    if((P.st||[]).some(s=>Math.abs((s.y||0)-y)<1&&pb.some(q=>s.a[0]>q[0]-.4&&s.a[0]<q[1]+.4&&s.a[1]>q[2]-.4&&s.a[1]<q[3]+.4)))continue;
    const own=new Set(p.sl||[]),hz=D.ax==='n'||D.ax==='s',ha=pb.reduce((m,q)=>Math.max(m,hz?Math.max(p.x-q[0],q[1]-p.x):Math.max(p.z-q[2],q[3]-p.z)),0);
    const pa=hz?p.x:p.z,pbv=hz?p.z:p.x,sa=pa>=D.c?1:-1,ea=D.w/2+C.side+ha+.1,cand=[];
    for(let k=0;k<8;k++){cand.push([D.c+sa*(ea+k*.8),pbv]);cand.push([D.c-sa*(ea+k*.8),pbv])}
    cand.sort((u,w)=>Math.hypot(u[0]-pa,u[1]-pbv)-Math.hypot(w[0]-pa,w[1]-pbv));
    const free=(dx,dz)=>{const nb=pb.map(q=>[q[0]+dx,q[1]+dx,q[2]+dz,q[3]+dz]);
      // whole on one room's floor at its height
      if(!nb.every(q=>P.rl.some(R=>Math.abs((R.y||0)-y)<.3&&!R.stair&&q[0]>R.x0+.15&&q[1]<R.x1-.15&&q[2]>R.z0+.15&&q[3]<R.z1-.15)))return false;
      for(const d of B)if(Math.abs(d[4]-y)<1&&nb.some(q=>iwOvl(q,d)))return false;
      for(const q of P.sol)if(!own.has(q)&&Math.abs((q[4]||0)-y)<.6&&nb.some(b=>iwOvl(b,[q[0]-q[2],q[0]+q[2],q[1]-q[3],q[1]+q[3]],.3)))return false;
      for(const o of P.props)if(o!==p&&!IW_FLAT[o.k]&&!(o.sl&&o.sl.length)&&Math.abs((o.y||0)-y)<1&&nb.some(b=>iwOvl(b,[o.x-.5,o.x+.5,o.z-.5,o.z+.5],.2)))return false;
      for(const s of P.st||[])if(Math.abs((s.y||0)-y)<1&&nb.some(b=>iwOvl(b,[s.x,s.x,s.z,s.z],1.1)||iwOvl(b,[s.a[0],s.a[0],s.a[1],s.a[1]],.8)))return false;
      for(const q of P.stairs||[])if(nb.some(b=>iwOvl(b,[q.x0,q.x1,Math.min(q.zf,q.zt),Math.max(q.zf,q.zt)],.6)))return false;return true};
    let done=false;for(const c of cand){const dx=hz?c[0]-p.x:c[1]-p.x,dz=hz?c[1]-p.z:c[0]-p.z;if(!free(dx,dz))continue;p.x+=dx;p.z+=dz;for(const q of p.sl||[]){q[0]+=dx;q[1]+=dz}done=true;break}
    if(!done){P.props=P.props.filter(o=>o!==p);if(own.size)P.sol=P.sol.filter(q=>!own.has(q))}(P._dclrLog=P._dclrLog||[]).push(p.k+(done?' moved':' gone'));n++}
  return n}

// every prop placed through P.prop remembers its own solid blocks, so the pass can slide them with it or take them away
{const o=iwPlan;iwPlan=function(){const P=o.apply(this,arguments),pr=P.prop;P.prop=function(){const n0=P.sol.length,r=pr.apply(this,arguments),q=P.props[P.props.length-1];if(q)q.sl=P.sol.slice(n0);return r};return P}}
{const o=iwBuild;iwBuild=function(P){try{iwDoorClear(P)}catch(e){lrErr(e)}return o.apply(this,arguments)}}
