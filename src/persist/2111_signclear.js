//@src persist/2111_signclear.js
// ==== Nothing crosses a door's sign (Matt, 26 Dec 2026; the persistent test copy only, graphics only)
// Matt's screenshot of a Station's concourse: "There's lines in front of the signs at stations and colonies". The dark slanted
// lines are the props under the railed gallery (682_interior.js, iwRoomTop), one every 2.5 m along the wall, doorway or not.
// The same check found the rest of what hung or stood in front of a door's sign:
//  - a gallery whose own deck covered the sign over a tall door (a colony's trading floor), and a ceiling duct doing the same
//    (a freeport's shipyard overlook, a Depot's tavern), a cable tray's hanging cables (command centres), a ceiling beam's cap;
//  - the slanted props under the hangar's walkways (iwHangarShell), over the bay doors;
//  - a colony street's lampposts, standing in front of a sign wider than its door.
// The rule: a doorway's sign counts as part of the doorway. Ducts, trays and galleries already leave out a wall whose doorway
// reaches up to them, so they are shown each doorway up to the top of its sign; any other short piece of a room's head or of
// the hangar's shell that would cross a sign is left out; and a lamppost or flag slides along the wall past the sign's end.
// Nothing here changes a door, a sign or where you can walk. IW_SGC.off=1 puts it all back (for a before-and-after).
const IW_SGC={off:0,pad:.4,deep:2,tall:{lamppost:1,flag:1}};
// the signs of a plan's doors, as iwBuild letters them: the wall's axis (hz), the span along it, bottom and top, the wall's
// plane (f) and which way the sign faces (o)
function iwDoorSigns(P){if(P._sgc)return P._sgc;const out=[];for(const D of P.doors||[]){if(!D.A||!D.B)continue;const hz=D.ax==='n'||D.ax==='s',by=D.top+.62,aLow=D.ax==='s'||D.ax==='e';
    for(const R of[D.A,D.B]){let lab=R===D.A?D.la:D.lb;if(!lab||by+.4>R.y+R.h&&!R.sky)continue;if(D.lock)lab+=' · PRIVATE';
      const lo=(hz?R.x0:R.z0)+.15,hi=(hz?R.x1:R.z1)-.15,w=Math.min(Math.max(2.6,Math.min(D.w+.4,5),Math.min(6.4,String(lab).length*.26+.5)),hi-lo),c=Math.max(lo+w/2,Math.min(hi-w/2,D.c));
      out.push({R,sd:R===D.A?D.ax:{e:'w',w:'e',s:'n',n:'s'}[D.ax],D,hz,lo:c-w/2,hi:c+w/2,y0:by-.32,y1:by+.32,f:hz?D.z:D.x,o:(R===D.A)===aLow?-1:1})}}
  return P._sgc=out}
// does a box [x0,x1,y0,y1,z0,z1] stand in front of a sign?
function iwSignHit(S,b){const p=IW_SGC.pad;return S.find(s=>{const a0=s.hz?b[0]:b[4],a1=s.hz?b[1]:b[5],q0=((s.hz?b[4]:b[0])-s.f)*s.o,q1=((s.hz?b[5]:b[1])-s.f)*s.o;return a1>s.lo-p&&a0<s.hi+p&&b[3]>s.y0&&b[2]<s.y1&&Math.max(q0,q1)>0&&Math.min(q0,q1)<IW_SGC.deep})}
// run fn with the mesh builder g leaving out every short box that would cross a sign (long ones follow the doorway rule)
const _sgv={x:0,y:0,z:0};
function iwSignGuard(g,S,fn){if(IW_SGC.off||!S.length||!g||Object.prototype.hasOwnProperty.call(g,'box'))return fn();const o=g.box;
  g.box=function(w,h,d){const T=this.T;if(T&&Math.max(w,h,d)<3){let X=0,Y=0,Z=0;for(const[a,b,c]of[[w/2,0,0],[0,h/2,0],[0,0,d/2]]){qRot(T.q,a*T.sx,b*T.sy,c*T.sz,_sgv);X+=Math.abs(_sgv.x);Y+=Math.abs(_sgv.y);Z+=Math.abs(_sgv.z)}
      if(iwSignHit(S,[T.px-X,T.px+X,T.py-Y,T.py+Y,T.pz-Z,T.pz+Z]))return this}
    return o.apply(this,arguments)};
  try{return fn()}finally{delete g.box}}
{const o=iwRoomTop;iwRoomTop=function(R,K){const P=IW_CURP,S=P&&!IW_SGC.off?iwDoorSigns(P).filter(s=>s.R===R):[];if(!S.length)return o.apply(this,arguments);
  // each doorway up to the top of its sign; one that ends under a gallery's deck (4.39 m) leaves the gallery up
  const g0=R.gaps,top=s=>s.y1+.08<=R.y+4.38&&R.h>=7?Math.min(s.y1+.08,R.y+4.1):s.y1+.08;R.gaps={};
  for(const sd in g0)R.gaps[sd]=g0[sd].map(q=>{const s=S.find(s=>s.sd===sd&&Math.abs((q[0]+q[1])/2-s.D.c)<.01&&q[3]===s.D.top);if(!s)return q;const r=q.slice();r[3]=Math.max(q[3],top(s));return r});
  try{return iwSignGuard(K.g,S,()=>o.apply(this,arguments))}finally{R.gaps=g0}}}
{const o=iwHangarShell;iwHangarShell=function(g){const P=IW_CURP,a=arguments;return P?iwSignGuard(g,iwDoorSigns(P),()=>o.apply(this,a)):o.apply(this,a)}}
// the other pilots' bays (2033_hangarbays.js) draw their own shells
{const o=hbDraw;hbDraw=function(g,gl,glow,K,P){const a=arguments;return iwSignGuard(g,iwDoorSigns(P),()=>o.apply(this,a))}}
// lampposts and flags: past the nearer end of the sign (or the far one), where the floor is free; failing that they go
function iwSignTall(P){if(IW_SGC.off||!P||P._sgt||!P.props)return;P._sgt=1;const S=iwDoorSigns(P);if(!S.length)return;
  const bx=(p,x,z)=>[x-.12,x+.12,p.y,p.y+(p.a.h||5),z-.12,z+.12];
  for(const p of P.props.slice()){if(!IW_SGC.tall[p.k])continue;const s=iwSignHit(S,bx(p,p.x,p.z));if(!s)continue;const own=new Set(p.sl||[]),D=iwDoorBoxes(P),a=s.hz?p.x:p.z,e=IW_SGC.pad+.2,c=[];
    for(let k=0;k<8;k++)c.push(s.lo-e-k*.6,s.hi+e+k*.6);c.sort((u,v)=>Math.abs(u-a)-Math.abs(v-a));
    const free=(x,z)=>{const b=[x-.25,x+.25,z-.25,z+.25];return !iwSignHit(S,bx(p,x,z))&&P.rl.some(R=>Math.abs((R.y||0)-p.y)<.3&&b[0]>R.x0&&b[1]<R.x1&&b[2]>R.z0&&b[3]<R.z1)&&!D.some(d=>Math.abs(d[4]-p.y)<1&&iwOvl(b,d))
      &&!P.sol.some(q=>!own.has(q)&&Math.abs((q[4]||0)-p.y)<.6&&iwOvl(b,[q[0]-q[2],q[0]+q[2],q[1]-q[3],q[1]+q[3]],.3))&&!(P.st||[]).some(t=>Math.abs((t.y||0)-p.y)<1&&(iwOvl(b,[t.x,t.x,t.z,t.z],1.1)||iwOvl(b,[t.a[0],t.a[0],t.a[1],t.a[1]],.8)))};
    const v=c.find(v=>s.hz?free(v,p.z):free(p.x,v));
    if(v===undefined){P.props=P.props.filter(q=>q!==p);P.sol=P.sol.filter(q=>!own.has(q));continue}
    const dx=s.hz?v-p.x:0,dz=s.hz?0:v-p.z;p.x+=dx;p.z+=dz;for(const q of own){q[0]+=dx;q[1]+=dz}}}
{const o=iwBuild;iwBuild=function(P){if(P){P._sgc=null;try{iwDoorClear(P);iwSignTall(P)}catch(e){lrErr(e)}}return o.apply(this,arguments)}}
