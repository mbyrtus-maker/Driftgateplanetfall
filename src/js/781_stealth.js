// ============================================================ STEP 6 STAGE 1: the stealth core (Walk around design, 7 Dec 2026; Opus)
// The user's decisions are in PLANETFALL_DESIGN.md, "Walk around step 6: sabotage and heists, the user's decisions". This stage is
// the engine every sabotage and heist run is built on. It acts only on a STEALTH run (H.mis.stealth): boardings, wreck walks and
// every test of them are unchanged, except two things that work on every boarding: X switches your weapon between lethal and
// stun, and right-click knocks out an unaware guard from behind with any weapon (it was the sword's alone).
//   SIGHT     every guard, robot and camera sees in a cone (STL.g, STL.r, STL.cam), out to a range, through nothing solid. What
//             it sees of you fills its SUSPICION (0 to 1): faster close in, in the middle of its cone, the more of you shows (the
//             boarding's six body points), slower crouched, still, or on its edge. Within STL.g.near it knows you at once. Out of
//             sight its suspicion drains.
//   THE LADDER  each guard: unaware (at his post, glancing about, or walking a beat), SUSPICIOUS (past STL.sus.susp: he stops,
//             turns, then walks over to look), SEARCHING (a body, a loud noise, a camera's report, or you lost after a fight: he
//             works through a few points round it), SPOTTED (full: the boarding's own fight takes him over, and he calls his
//             compartment); the run's level is the highest of them, and ALARM once the alarm is raised (a runner at a panel,
//             a failed hack, the robot: the boarding's own alarm and lockdown).
//   PATROLS   a share of the guards (STL.patrol.p) walk a beat round their compartment, pausing to look about.
//   NOISE     your footsteps by the floor underfoot (carpet quiet, plate, tile, grating loud; Shift runs louder, C crouched
//             near silent), your shots (silenced: a whisper), the torch, a door you open. A guard who hears it within its reach
//             (less through a shut door, nothing beyond the next compartment) grows suspicious and comes to look where it was;
//             a loud one (a shot) sends him searching there.
//   BODIES    anyone down (dead, or knocked out) is a body. The first guard or camera to see one sends that compartment
//             searching; the second body found starts that compartment's alarm clock (its runner: the boarding's own).
//   NON-LETHAL  X: the stun setting (your shots put a man down unconscious instead of dead; a little less damage, robots
//             barely feel it); right-click: a knockout from behind (any weapon) or the sword's takedown on the stun setting. A man knocked
//             out wakes after STL.ko.wake s and goes searching.
//   CAMERAS   on the walls of some compartments (STL.cam.p by guard tier), sweeping. One that fills on you records you and sends
//             the nearest guards to where you were; one that sees a body does the same. Hack its junction box (F, or a hacker
//             drone's Z), EMP it (STL.cam.empT s), or loop every camera and wipe what they recorded at the security console.
//   WITNESSES  a guard who spots you unmasked is a witness for as long as he lives (knocked out still counts); a robot or a
//             camera records you. stlIdent(H): identified if a witness is left alive or a recording is left unwiped. (Stage 2
//             turns that into heat and standing; stage 5 adds the mask and uniforms.)
// Graphics hooks for Fable: IW_ART.camDraw(H,rel,cam,t) draws a camera in place of the stand-in (cam.yaw is its sweep now, cam.st
// 0 idle, 1 suspicious, 2 recording, -1 off); IW_ART.stlFx(H,ev,info) on 'spot', 'body', 'ko', 'wake', 'camOff'. A guard's
// f.n.stl mirrors his state (0 to 3) and f.n.ko is set while he is out cold, for poses.
// UNTUNED: every number in STL (no simulated fights: the user tunes these live).
const STL={on:true,
  // sight: cos of the cone's half-angle, range, at-once range, the edge of the eye (a slow fill within 'peri' m), how far a calm guard glances either side
  g:{fov:.7,see:30,near:1.8,periCos:-.05,peri:5,peripK:.15,glance:.35},
  r:{fov:.5,see:24,near:1.5,sweep:.6,sweepSpd:.32},
  // suspicion: a second's fill at point blank in full view, the share left at the edge of range, crouched, still, moving fast,
  // searching; drain a second unseen; the suspicious mark; seconds he stands and stares before walking over; seconds he looks
  // round once there; seconds he stays wary afterwards (fills x wary)
  sus:{rate:1.1,far:.25,crouch:.5,still:.6,fast:1.35,search:1.2,decay:.18,susp:.35,hold:1.2,look:4,wary:40,waryK:1.1,robot:1.2,lookAmp:.5},
  patrol:{p:.4,spd:1.25,pause:[3,7],pts:3},
  search:{t:22,look:2.5,spd:2,r:5,pts:3,dispatch:2,lookAmp:.6},
  // noise: a step's reach (m) by floor, x for running and for crouching; shots, silenced shots, the torch (each cut second),
  // a door opened; through an open doorway / a shut door; what a heard step adds to suspicion (at the source, falling off)
  noise:{floor:{carpet:3.5,tile:5.5,plate:6.5,grate:9},run:1.9,crouch:.25,shot:24,silent:4,torch:9,door:6,open:.75,shut:.4,stepSus:.12,runSus:2.5,max:17},
  body:{see:14,near:1.5,t:1.6,alarmAt:2},
  ko:{wake:240,reach:1.9,cone:.5,cd:.8},
  stun:{dmg:.85,robot:.3,heat:1.15},
  cam:{p:[.3,.4,.5,.6],box:[2.4,3,3.8,4.8],fov:.8,see:17,rate:1.1,sweep:.65,sweepSpd:.4,empT:30,cool:6,send:2},
  hud:{range:45},
  // the map's picture of the guards (the deck map, and the boarding planning screen when it calls stlMapDraw): a guard is shown,
  // with his sight cone, his beat and where he is headed, while you or your drone have seen him within 'mem' s; a camera once seen
  plan:{mem:20,look:.3,reach:45}};
// what each room's floor is, for the noise you make on it
function stlFloor(R){const u=R&&R.use;if(R&&R.stair)return'grate';return u==='office'||u==='bed'||u==='cc'||u==='tavern'?'carpet':u==='conc'||u==='market'?'tile':u==='hangar'||u==='store'||u==='shop'||u==='defence'||u==='yard'?'grate':'plate'}
function stlOn(H){return!!(STL.on&&H&&H.mis&&H.mis.stealth&&H.bd&&H.bd.stl&&!H.mirror)}
function stlFx(H,ev,info){try{if(typeof IW_ART==='object'&&IW_ART&&IW_ART.stlFx)IW_ART.stlFx(H,ev,info)}catch(e){lrErr(e)}}
// a seeded draw for a run's patrols and cameras (the same ship for everyone who walks it)
function stlRng(seed){let a=prHash(String(seed))||1;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function stlAng(a){while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a}
// ---- the cameras, placed when the plan is built: in the far corner from the way in, high, looking back at it
{const o=bdShipPlan;bdShipPlan=function(H){const P=o.apply(this,arguments);try{if(H&&H.mis&&H.mis.stealth&&!H.mis.wreck)stlCamPlace(H,P)}catch(e){lrErr(e)}return P}}
function stlCamPlace(H,P){const M=H.mis,r=stlRng('cam'+(P.lay&&P.lay.seed||M.name)+M.kind),pk=(typeof PLT!=='undefined'&&PLT.on&&PLT.cams)?1:STL.cam.p[clamp(M.tier|0,0,3)];P.cams=[];
  P.ord.forEach((id,i)=>{const R=P.rooms[id];if(!R||i===0||R.stair||R.lift||id==='bay')return;if(r()>=pk)return;const D=bdDoorIn(P,id),dx=D?D.x:(R.x0+R.x1)/2,dz=D?D.z:R.z0,y0=R.y||0;
    let best=null,bd=-1;for(const cx of[R.x0+.3,R.x1-.3])for(const cz of[R.z0+.3,R.z1-.3]){const d=Math.hypot(cx-dx,cz-dz);if(d>bd){bd=d;best=[cx,cz]}}if(!best)return;
    const[x,z]=best,ax=(dx+(R.x0+R.x1)/2)/2,az=(dz+(R.z0+R.z1)/2)/2,yaw0=Math.atan2(ax-x,az-z),k=P.cams.length,ix=Math.sign((R.x0+R.x1)/2-x),iz=Math.sign((R.z0+R.z1)/2-z);
    P.cams.push({i:k,room:id,x,z,y:y0+Math.min(3,(R.h||3.4)-.35),yaw0,ph:r()*TAU});
    // its junction box: the first clear place to stand near the corner (diagonally in, then along either wall)
    const free=(px,pz)=>lrFloorAt(P,px,pz,y0)&&!P.sol.some(q=>Math.abs(q[0]-px)<q[2]+.3&&Math.abs(q[1]-pz)<q[3]+.3&&Math.abs((q[4]||0)-y0)<1);
    // (8 Dec 2026, the user: "A camera's junction box should not be directly underneath the camera") it stands in the room BEFORE
    // the camera's door, on the wall beside the doorway on the camera's side (out of the camera's sight through the door), so you
    // loop it before you step in; a room with no door in falls back to the far wall of its own room, away from the camera
    const A=D&&D.A&&P.rooms[D.A.id]?D.A:null;let placed=false;
    if(A){const ns=D.ax==='n'||D.ax==='s',ya=A.y||0,fa=(px,pz)=>lrFloorAt(P,px,pz,ya)&&!P.sol.some(q=>Math.abs(q[0]-px)<q[2]+.3&&Math.abs(q[1]-pz)<q[3]+.3&&Math.abs((q[4]||0)-ya)<1),
        side=Math.sign(ns?x-D.x:z-D.z)||1,inA=ns?Math.sign((A.z0+A.z1)/2-D.z)||1:Math.sign((A.x0+A.x1)/2-D.x)||1;
      jb:for(const sd of[side,-side])for(const u of STL.cam.box)for(const dp of[.6,.9]){const sx=ns?D.x+sd*u:D.x+inA*dp,sz=ns?D.z+inA*dp:D.z+sd*u,wx=ns?sx:D.x,wz=ns?D.z:sz;
          if(!fa(sx,sz)||(P.doors||[]).some(o=>o!==D&&Math.hypot(o.x-sx,o.z-sz)<1.8)||(P.st||[]).some(o=>Math.hypot(o.x-sx,o.z-sz)<1.2))continue;
          P.stn('cam_'+k,sx,sz,ya,wx,wz,'Camera junction box',`F: hack it (loops the camera in the ${(R.name||'next room').toLowerCase()})`,{stlCam:k,ly:2,room:D.A.id});placed=true;break jb}}
    if(!placed){let fb=null,fd=-1;for(const u of[1.2,2.4,3.6,4.8])for(const[sx,sz]of[[x+ix*u,z+iz*(R.z1-R.z0-1)],[x+ix*(R.x1-R.x0-1),z+iz*u]]){if(!free(sx,sz))continue;const d=Math.hypot(sx-x,sz-z);if(d>fd){fd=d;fb=[sx,sz]}}
      if(fb)P.stn('cam_'+k,fb[0],fb[1],y0,fb[0]-ix*.3,fb[1]-iz*.3,'Camera junction box','F: hack it (loops this camera)',{stlCam:k,ly:2})}})}
// ---- the run starts: no soldiers, the garrison at ease (some walking beats), the cameras live
{const d=BD_SHIP.def,o=d.tick;d.tick=function(H){const fresh=!H.bd;const r=o.apply(this,arguments);try{if(fresh&&H.bd&&H.mis&&H.mis.stealth&&!H.mirror)stlInit(H)}catch(e){lrErr(e)}return r}}
// (9 Dec 2026) the run's first frame is the boarding's own tick, before this: a guard near the way in could 'see' you by the
// boarding's open-fight rules (within earshot) and start the run spotted, and your companies (taken off here) could fire.
// Nobody has seen you yet when the stealth run begins.
function stlInit(H){const B=H.bd,Pl=H.Pl,t=W.t,r=stlRng('pat'+(Pl.lay&&Pl.lay.seed||H.mis.name));
  for(const a of B.allies||[])if(a.n){const i=Pl.npc.indexOf(a.n);if(i>=0)Pl.npc.splice(i,1)}B.allies=[];B.A=0;
  // (9 Dec 2026) and nobody has fired: the first frame's allies (taken off above) may have shot, which would start the first
  // compartment's alarm clock (alarm.js counts any beam), so a runner pulled the alarm about 15 s into every run
  B.fx.length=0;if(H.alr)for(const id in H.alr.rooms){const C=H.alr.rooms[id];C.t0=null;C.runner=null}for(const f of B.foes){if(f.alrRun){f.alrRun=null;if(f.n)f.n.alrRun=0}}
  B.stl={wit:0,rec:0,wiped:false,ko:0,kill:0,bodies:0,obj:0,spots:0,noise:0,noiseT:0,lvl:0,t0:t,stepD:0,sx:H.x,sz:H.z};B.stun=!!bdFoot().stun;
  for(const f of B.foes){f.st=0;f.sus=0;f.ph0=r()*TAU;if(!f.dead){f.seen=false;f.alertT=1e9;f.tg=null;f.burst=0}if(f.emp)continue;if(f.k==='robot'){f.yaw0=f.yaw;continue}
    const R=Pl.rooms[f.room];f.crouch=0;f.h=BRD.g.h;if(f.n){f.n.act='ready';if(f.n.fig)f.n.fig.act='ready'}
    // at ease: facing into the room rather than at the way in
    if(f.post&&R){f.post.low=false;f.post.yaw=Math.atan2((R.x0+R.x1)/2-f.x,(R.z0+R.z1)/2-f.z)+(r()-.5)*1.6;f.yaw=f.post.yaw}
    // a beat: his post and a few free places in his compartment
    if(R&&!f.key&&r()<STL.patrol.p){const p=[[f.x,f.z]];for(let k=0;k<40&&p.length<STL.patrol.pts;k++){const x=R.x0+1.2+r()*(R.x1-R.x0-2.4),z=R.z0+1.2+r()*(R.z1-R.z0-2.4);if(bdNavFree(H,x,z)&&p.every(q=>Math.hypot(q[0]-x,q[1]-z)>3))p.push([x,z])}if(p.length>1)f.beat={p,i:1,w:t+r()*3,ly:f.yaw}}}
  H.cams=(Pl.cams||[]).map(c=>Object.assign({},c,{sus:0,off:false,offT:0,cool:0,st:0,yaw:c.yaw0}))}
// ---- what a guard sees of you: null, or how far and how much of you shows, and whether only at the edge of his eye
function stlSees(H,f,K,from){const B=H.bd;if(B.down)return null;const e=bdEye(H),dx=e[0]-f.x,dz=e[2]-f.z,d=Math.hypot(dx,dz);if(d>K.see)return null;
  const c=Math.cos(stlAng(Math.atan2(dx,dz)-f.yaw)),inC=c>K.fov,per=!inC&&K.periCos!==undefined&&c>K.periCos&&d<K.peri,behind=!inC&&!per;if(behind&&d>K.near)return null;
  const v=bdVis(H,from,null,1);if(!v.pts.length)return null;return{d,frac:v.frac,per,behind,near:d<K.near}}
function stlFill(H,f,K,s,dtp,rb){const B=H.bd,Q=STL.sus,mv=B.stl.spd||0;
  // right behind him: crouched or standing still he does not know you are there; walking up, he feels it quickly
  if(s.behind)return B.crouch>.5||mv<.3?0:Q.rate*2*dtp;if(s.near)return 1;
  // a disguise: guards (not robots) know you only up close
  if(!rb&&bdHas(B,'disguise')&&!B.blown&&s.d>BRD.util.disguise.near)return 0;
  let k=Q.rate*(1-(1-Q.far)*clamp(s.d/K.see,0,1))*Math.sqrt(s.frac)*(s.per?STL.g.peripK:1)*(B.crouch>.5?Q.crouch:1)*(mv<.3?Q.still:mv>4?Q.fast:1);
  if(f.st===2)k*=Q.search;if(W.t<(f.wary||0))k*=Q.waryK;if(rb)k*=Q.robot;return k*dtp}
// ---- one look (a few times a second): you, then the bodies
function stlPerceive(H,f){const B=H.bd,t=W.t,rb=f.k==='robot',K=rb?STL.r:STL.g,dtp=clamp(t-(f.pT||t),0,.5);f.pT=t;
  const up=[f.x,(f.y||0)+(rb?1.5:1.45),f.z],s=stlSees(H,f,K,up);
  if(s){const g=stlFill(H,f,K,s,dtp,rb);f.sus=Math.min(1,f.sus+g);f.saw=t;f.lx=H.x;f.lz=H.z}else f.sus=Math.max(0,f.sus-STL.sus.decay*dtp);
  if(f.sus>=1){stlSpot(H,f);return}
  if(s&&f.sus>=STL.sus.susp){if(f.st<1){f.st=1;f.stT=t;f.atInv=0;f.path=null;stlNote(H,f,'?')}if(f.st===1)f.inv={x:f.lx,z:f.lz,until:t+30}}
  // the bodies he can see
  stlBodyLook(H,f,f,K.fov,STL.body.see,up,dtp)}
// a body in view takes a moment to make out: STL.body.t s up close, longer further off (x(0.5 + d/see)); within STL.body.near any way he faces.
// Out of view again, what he had made out fades at the same pace.
function stlBodyLook(H,o,f,fov,see,from,dtp){const B=H.bd,K=STL.body;let hit=null,hd=0;
  for(const b of B.foes){if(b===o||!b.dead||b.found||b.k==='robot')continue;const dx=b.x-f.x,dz=b.z-f.z,d=Math.hypot(dx,dz);if(d>see)continue;if(Math.cos(stlAng(Math.atan2(dx,dz)-f.yaw))<fov&&d>K.near)continue;
    if(bdLOS(H,from,[b.x,(b.y||0)+.35,b.z])){hit=b;hd=d;break}}
  if(!hit){o.bodyA=Math.max(0,(o.bodyA||0)-dtp/K.t);return}if(o.bodyB!==hit){o.bodyB=hit;o.bodyA=0}
  o.bodyA+=dtp/(K.t*(.5+hd/see));if(o.bodyA>=1){o.bodyA=0;o.bodyB=null;stlBody(H,hit,o)}}
// he has you
function stlSpot(H,f){const B=H.bd,t=W.t,rb=f.k==='robot',G0=rb?BRD.r:BRD.g;f.seen=true;f.alertT=Math.min(f.alertT,t+G0.react);f.burst=G0.burst;f.lost=t;f.thr=bdEye(H);f.st=3;f.sus=1;f.inv=null;f.srch=null;f.beat=null;f.path=null;
  if(!rb&&!f.called&&!f.callT)f.callT=t+BRD.stir.call;B.stl.spots++;if(rb)B.stl.rec++;else if(!f.wit){f.wit=1;B.stl.wit++}if(bdHas(B,'disguise'))B.blown=true;
  bdSnd(rb?'robotSee':'hackBad',rb?bdVol(f.x,f.z):.45);bdSay(B,rb?'The robot has you: it is recording':'You have been spotted');stlFx(H,'spot',{f})}
function stlNote(H,f,ch){f.note=ch;f.noteT=W.t}
// a body is found: the finder and his compartment go searching round it; the second body found starts that compartment's alarm clock
function stlBody(H,b,by){const B=H.bd;if(b.found)return;b.found=1;B.stl.bodies++;const cam=!!(by&&by.yaw0!==undefined&&by.i!==undefined&&!by.k);
  stlDispatch(H,b.x,b.z,cam?STL.cam.send:9,by&&!cam?by:null,true);bdSay(B,cam?'A camera has seen a body: guards are on their way':'A body has been found: they are searching');stlFx(H,'body',{b,by});
  if(B.stl.bodies>=STL.body.alarmAt)try{alrActivity(H,b.x,b.z)}catch(e){}}
// guards sent to search a place: 'by' first, then the nearest of those with a way there (n of them; all in that compartment with 'room')
function stlDispatch(H,x,z,n,by,room){const B=H.bd,rm=bdRoomAt(H,x,z),L=[];if(by&&!by.seen&&!by.dead)L.push(by);
  const C=B.foes.filter(f=>f!==by&&!f.dead&&!f.off&&!f.seen&&f.k!=='robot'&&!f.emp&&!f.alrRun).map(f=>({f,d:Math.hypot(f.x-x,f.z-z),same:(bdRoomAt(H,f.x,f.z)||f.room)===rm})).sort((a,b)=>(b.same-a.same)||a.d-b.d);
  for(const c of C){if(L.length>=n+(by?1:0)&&!(room&&c.same))continue;if(c.d>40)continue;L.push(c.f)}for(const f of L)stlSearch(H,f,x,z);return L.length}
function stlSearch(H,f,x,z){const t=W.t,r=stlRng('s'+t+f.x),K=STL.search,pts=[[x,z]];for(let k=0;k<30&&pts.length<K.pts;k++){const a=r()*TAU,d=1.5+r()*K.r,px=x+Math.sin(a)*d,pz=z+Math.cos(a)*d;if(bdNavFree(H,px,pz))pts.push([px,pz])}
  f.st=2;f.srch={x,z,pts,i:0,wait:0,until:t+K.t};f.inv={x,z,until:t+K.t};f.beat0=f.beat0||f.beat;f.beat=null;f.path=null;f.sus=Math.max(f.sus,STL.sus.susp);stlNote(H,f,'?')}
function stlCalm(H,f){f.st=0;f.sus=Math.min(f.sus,.1);f.inv=null;f.srch=null;f.atInv=0;f.path=null;f.wary=W.t+STL.sus.wary;if(f.beat0&&!f.beat){f.beat=f.beat0;f.beat.w=W.t}}
// ---- the guard's own legs while he does not know you are there
function stlMove(H,f,dt){const t=W.t,n=f.n,rb=f.k==='robot',G0=rb?BRD.r:BRD.g;let look=null,act='ready',mv=false;
  if(rb){const p=f.st===1?f.inv:f.st===2?f.srch:null;const want=p?Math.atan2(p.x-f.x,p.z-f.z):(f.yaw0===undefined?f.yaw:f.yaw0)+Math.sin(t*STL.r.sweepSpd+(f.ph0||0))*STL.r.sweep;f.yaw+=clamp(stlAng(want-f.yaw),-G0.turn*dt,G0.turn*dt);
    if(f.st===1&&t-f.stT>STL.sus.hold+STL.sus.look&&f.sus<.15)stlCalm(H,f);if(f.st===2&&t>f.srch.until)stlCalm(H,f);if(n){n.yaw=f.yaw}return}
  if(f.st===1&&f.inv){const q=f.inv;if(t<f.stT+STL.sus.hold){look=Math.atan2(q.x-f.x,q.z-f.z);act='raise'}
    else if(!f.atInv){if(bdGoTo(H,f,q.x,q.z,dt,STL.patrol.spd*1.15)||Math.hypot(q.x-f.x,q.z-f.z)<1.2){f.atInv=t;f.lookB=f.yaw}mv=true}
    else{look=f.lookB+Math.sin((t-f.atInv)*1.4)*STL.sus.lookAmp;act='raise';if(t-f.atInv>STL.sus.look&&f.sus<.15)stlCalm(H,f)}}
  else if(f.st===2&&f.srch){const S0=f.srch;if(t>S0.until)stlCalm(H,f);else{const p=S0.pts[S0.i];if(!S0.wait){if(bdGoTo(H,f,p[0],p[1],dt,STL.search.spd)||Math.hypot(p[0]-f.x,p[1]-f.z)<1){S0.wait=t+STL.search.look;S0.ly=f.yaw}mv=true}
      else{look=S0.ly+Math.sin((t-S0.wait)*1.6)*STL.search.lookAmp;act='raise';if(t>S0.wait){S0.wait=0;S0.i=(S0.i+1)%S0.pts.length}}}}
  else if(f.beat){const b=f.beat,p=b.p[b.i];if(t<b.w)look=b.ly+Math.sin(t*.7+(f.ph0||0))*STL.g.glance;else if(bdGoTo(H,f,p[0],p[1],dt,STL.patrol.spd)||Math.hypot(p[0]-f.x,p[1]-f.z)<.4){const K=STL.patrol.pause;b.w=t+K[0]+Math.random()*(K[1]-K[0]);b.ly=f.yaw;b.i=(b.i+1)%b.p.length}else mv=true}
  else if(f.post){const q=f.post;if(Math.hypot(f.x-q.x,f.z-q.z)>.3){bdGoTo(H,f,q.x,q.z,dt,STL.patrol.spd);mv=true}else look=q.yaw+Math.sin(t*.35+(f.ph0||0))*STL.g.glance}
  f.crouch=0;f.h=G0.h;const mvg=bdGait(f,n,dt,mv?null:look);if(n){n.stl=f.st;if(n.fig)n.fig.act=mvg?'walk':act}}
// ---- the foe's tick on a stealth run: perception and legs until he has you, then the boarding's fight
{const o=bdFoeTick;bdFoeTick=function(H,f,dt){if(!stlOn(H)||f.emp||f.rival)return o.apply(this,arguments);const B=H.bd,t=W.t;
  if(f.dead||f.off||f.alrRun||B.alarm||f.turned>t){if(f.st!==3&&!f.dead&&B.alarm)f.st=3;return o.apply(this,arguments)}
  if(f.seen){const r=o.apply(this,arguments);if(!f.seen&&!B.alarm){const q=f.thr||[H.x,0,H.z];stlSearch(H,f,q[0],q[2])}return r}
  if(bdReactTick(H,f,dt))return;if(t<(f.stunT||0))return o.apply(this,arguments);
  if(t-(f.pT||0)>.15)stlPerceive(H,f);if(f.seen)return o.apply(this,arguments);stlMove(H,f,dt)}}
// ---- noise: who hears it, by how far and what lies between
function stlReach(H,ra,rb){if(!ra||!rb||ra===rb)return 1;let k=0;for(const D of H.Pl.doors){if(!(D.A&&D.B))continue;if(!((D.A.id===ra&&D.B.id===rb)||(D.A.id===rb&&D.B.id===ra)))continue;const g=D.gate&&H.gates[D.gate];k=Math.max(k,g&&!g.open?STL.noise.shut:STL.noise.open)}return k}
function stlHear(H,x,z,R,loud,sk){const B=H.bd,t=W.t,rm=bdRoomAt(H,x,z);B.stl.noise=Math.max(B.stl.noise,R);B.stl.noiseT=t;
  for(const f of B.foes){if(f.dead||f.off||f.seen||f.emp||f.alrRun)continue;const fr=bdRoomAt(H,f.x,f.z)||f.room,k=stlReach(H,rm,fr),d=Math.hypot(f.x-x,f.z-z);if(!k||d>R*k)continue;f.zz=false;
    if(loud){stlSearch(H,f,x,z);continue}const a=STL.noise.stepSus*(sk||1)*(1-d/(R*k));f.sus=Math.min(.95,f.sus+a);
    if(f.sus>=STL.sus.susp&&f.st<1){f.st=1;f.stT=t;f.atInv=0;f.path=null;stlNote(H,f,'?')}if(f.st===1)f.inv={x,z,until:t+30}}}
// ---- the run's own tick: your steps, the torch, the cameras, the knocked out coming round, the ladder
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{if(stlOn(H))stlTick(H,dt)}catch(e){lrErr(e)}return r}}
function stlTick(H,dt){const B=H.bd,X=B.stl,t=W.t,K=H.keys||{},N=STL.noise;
  // your footsteps
  {const dd=Math.hypot(H.x-X.sx,H.z-X.sz);X.sx=H.x;X.sz=H.z;if(dt>0)X.spd=(X.spd||0)+(clamp(dd/dt,0,12)-(X.spd||0))*Math.min(1,dt*8);if(dd<3&&!B.down)X.stepD+=dd;if(X.stepD>BRD.stepLen*.5){X.stepD=0;const R=H.Pl.rooms[bdRoomAt(H,H.x,H.z)||H.room],run=(K.ShiftLeft||K.ShiftRight)&&B.crouch<.5;
      const rr=N.floor[stlFloor(R)]*(B.crouch>.5?N.crouch:run?N.run:1);stlHear(H,H.x,H.z,rr,false,run&&!(B.crouch>.5)?N.runSus:1)}}
  if(t-X.noiseT>.6)X.noise=Math.max(0,X.noise-dt*20);
  // the torch is heard while it cuts
  if(B.cut&&B.cut.on&&t>(X.torchT||0)){X.torchT=t+1;stlHear(H,B.cut.x,B.cut.z,N.torch,false)}
  // the knocked out come round, and go looking for whoever did it
  for(const f of B.foes)if(f.ko&&t>f.wakeT){const G0=BRD.g;f.dead=false;f.ko=false;f.found=0;f.hp=G0.hp*.5;f.armor=0;f.seen=false;f.alertT=1e9;f.woke=1;f.rx={k:'getup',t0:t,until:t+BRD.blast.getT};
    if(f.n){f.n.fall=0;f.n.act='ready';f.n.ko=0;if(f.n.fig){f.n.fig.act='getup';f.n.fig.dieT=undefined}}B.G=bdGarG(B);stlSearch(H,f,f.x,f.z);B.stl.bodies++;if(B.stl.bodies>=STL.body.alarmAt)try{alrActivity(H,f.x,f.z)}catch(e){}bdSay(B,'A guard you knocked out has come round');stlFx(H,'wake',{f})}
  // the security console: every camera looped, what they recorded wiped
  if(H.secDone&&!X.sec){X.sec=1;X.wiped=true;for(const c of H.cams||[])c.off=true;bdSay(B,(H.cams||[]).length?'Security console: the cameras are looped and their recordings wiped':'Security console: the recordings are wiped');stlFx(H,'camOff',{all:1})}
  // an EMP kills a camera for a while
  for(const Nd of B.nades)if(Nd.done&&!Nd.stlS){Nd.stlS=1;if(Nd.k==='emp')for(const c of H.cams||[])if(!c.off&&Math.hypot(c.x-Nd.x,c.z-Nd.z)<BRD.gren.empR){c.offT=t+STL.cam.empT;stlFx(H,'camOff',{c})}}
  stlCams(H,dt);
  // the ladder: the highest of anyone's
  let lv=0;if(B.alarm)lv=4;else for(const f of B.foes){if(f.dead||f.off)continue;if(f.seen){lv=Math.max(lv,3);break}lv=Math.max(lv,f.st===2?2:f.st===1||f.sus>.15?1:0)}
  if(lv<3)for(const c of H.cams||[])if(!c.off&&!(c.offT>t))lv=Math.max(lv,c.sus>.15?1:0);X.lvl=lv}
// ---- the cameras: a sweep, a cone, a fill; full: recorded, and guards sent to where you were
function stlCams(H,dt){const B=H.bd,t=W.t,K=STL.cam;for(const c of H.cams||[]){if(c.off||c.offT>t){c.st=-1;c.sus=0;continue}
  c.yaw=c.yaw0+Math.sin(t*K.sweepSpd+c.ph)*K.sweep;if(t-(c.pT||0)<.15)continue;const dtp=clamp(t-(c.pT||t),0,.5);c.pT=t;const from=[c.x,c.y,c.z],f={x:c.x,y:c.y-1.45,z:c.z,yaw:c.yaw,st:c.sus>.3?2:0},C={fov:K.fov,see:K.see,near:0};
  const s=B.alarm?null:stlSees(H,f,C,from);if(s&&t>c.cool){c.sus=Math.min(1,c.sus+stlFill(H,f,C,s,dtp,true)*K.rate/STL.sus.robot);c.lx=H.x;c.lz=H.z}else c.sus=Math.max(0,c.sus-STL.sus.decay*dtp);
  c.st=c.sus>=1?2:c.sus>.15?1:0;
  if(c.sus>=1){c.sus=.5;c.cool=t+K.cool;B.stl.rec++;bdSnd('hackBad',.4);bdSay(B,'A camera has you: recorded, and guards are coming to look');stlDispatch(H,c.lx,c.lz,K.send,null,false);stlFx(H,'spot',{cam:c})}
  stlBodyLook(H,c,f,K.fov,K.see,from,dtp)}}
// ---- non-lethal: the stun setting and knockouts
let STL_NL=null;
function stlKO(H,f,cause){const B=H.bd,t=W.t;f.dead=true;f.ko=true;f.deadT=t;f.hp=0;f.cv=null;f.crouch=0;f.path=null;f.wakeT=t+STL.ko.wake;f.st=0;f.sus=0;f.inv=null;f.srch=null;
  BD_HIT={cause:cause==='melee'?'melee':'stun',x:H.x,z:H.z};try{bdDie(f,H)}finally{BD_HIT=null}if(f.n)f.n.ko=1;bdSnd('fall',bdVol(f.x,f.z));if(H.mis&&H.gates)B.G=bdGarG(B);if(f.key)B.drop={x:f.x,z:f.z};if(B.stl)B.stl.ko++;else B.kos=(B.kos||0)+1;stlFx(H,'ko',{f,cause})}
{const o=bdHurtFoe;bdHurtFoe=function(H,f,dmg){if(!f||f.dead)return o.apply(this,arguments);const B=H&&H.bd;
  if(STL_NL&&B){if(f.k==='robot'||f.emp)return o.call(this,H,f,STL_NL==='stun'?dmg*STL.stun.robot:dmg);if(STL_NL==='stun')dmg*=STL.stun.dmg;const a=Math.min(f.armor,dmg*.6);
    if(f.hp-(dmg-a)<=0){if(f.n&&f.n.fig)f.n.fig.flinch=W.t;try{bdStir(H,f.x,f.z,f)}catch(e){}f.armor-=a;stlKO(H,f,STL_NL);return}return o.call(this,H,f,dmg)}
  const r=o.apply(this,arguments);if(f.dead&&!f.ko&&f.k!=='robot'&&B&&B.stl)B.stl.kill++;return r}}
// your shots on the stun setting: the stun flag while they land, a cold blue beam, a little more heat
{const o=bdShoot;bdShoot=function(H){const B=H.bd;if(!B||!B.stun)return o.apply(this,arguments);const h0=B.heat,n0=B.fx.length;STL_NL='stun';let r;try{r=o.apply(this,arguments)}finally{STL_NL=null}
  if(B.heat>h0)B.heat=h0+(B.heat-h0)*STL.stun.heat;for(let i=n0;i<B.fx.length;i++)if(B.fx[i].me)B.fx[i].c=[.45,.75,1];return r}}
// noise of your shots on a stealth run (the boarding's own rule rouses those in the same compartment)
{const o=bdShoot;bdShoot=function(H){const B=H.bd,s0=B&&B.shots;const r=o.apply(this,arguments);try{if(stlOn(H)&&B.shots>s0){const W0=bdW(B);stlHear(H,H.x,H.z,W0.silent?STL.noise.silent:STL.noise.shot,!W0.silent)}}catch(e){lrErr(e)}return r}}
// right mouse (Matt, 9 Dec 2026: "Knockout should just be right click so it's either sword or knockout"; it was J): the sword's takedown (unconscious on the stun setting); with any other weapon, a knockout from behind
{const o=bdSword;bdSword=function(H){const B=H.bd;if(!B)return o.apply(this,arguments);if(!bdW(B).sword)return stlStrike(H);if(!B.stun)return o.apply(this,arguments);STL_NL='melee';try{return o.apply(this,arguments)}finally{STL_NL=null}}}
function stlStrike(H){const B=H.bd,t=W.t,K=STL.ko;if(B.down||t-(B.swing||-9)<K.cd)return null;const d=bdAim(H);let tg=null,bd=K.reach;
  for(const f of B.foes){if(f.dead||f.k==='robot'||f.emp)continue;const dx=f.x-H.x,dz=f.z-H.z,L=Math.hypot(dx,dz);if(L<bd&&(dx*d[0]+dz*d[2])/Math.max(.01,L)>K.cone){bd=L;tg=f}}
  if(!tg)return null;B.swing=t;bdSnd('sword',.6);const back=Math.sin(tg.yaw)*(H.x-tg.x)+Math.cos(tg.yaw)*(H.z-tg.z)<-.2*bd,how=!tg.seen?'unaware':t<(tg.stunT||0)?'stunned':back?'from behind':null;
  if(!how){bdSay(B,'He sees it coming: a knockout needs him unaware or his back to you');return null}BD_LOUD=false;try{bdStir(H,tg.x,tg.z,tg)}catch(e){}try{stlKO(H,tg,'melee')}finally{BD_LOUD=true}B.takedowns=(B.takedowns||0)+1;B.hit=t;bdSay(B,'Knocked out ('+how+')');return tg}
// X switches lethal and stun (kept with your kit); the site's own key handler is the one captured when it was made
{const d=BD_SHIP.def,o=d.onKey;d.onKey=function(H,c){if(c==='KeyX'&&H&&H.bd&&!H.bd.down){const B=H.bd;B.stun=!B.stun;try{bdFoot().stun=B.stun}catch(e){}bdSnd(B.stun?'swapIn':'swapOut',.5);bdSay(B,B.stun?'Weapon on STUN: they go down unconscious, not dead':'Weapon on LETHAL');return}return o.apply(this,arguments)}}
// ---- hacking a camera (F at its junction box; a hacker drone's Z from range): the camera is looped
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){if(s&&s.stlCam!==undefined&&!H.mirror){const c=(H.cams||[])[s.stlCam];if(!c)return true;if(c.off){bdSay(H.bd,'That camera is already looped');return true}const what='cam:'+s.stlCam;if(!H.hack||H.hack.what!==what)bdHackStart(H,what,Math.min(2,(H.mis&&H.mis.tier)|0));else lrPanel('hack');return true}
  if(s&&stlOn(H)){const B=H.bd;
    // the objective on a stealth run: use it unseen; then out the way you came
    if(s.helm){if(B.stl.obj){bdSay(B,'Done here: get out the way you came');return true}B.stl.obj=1;bdSnd('hackOk');bdSay(B,'Done. Now get out the way you came, unseen');stlFx(H,'obj',{});return true}
    if(s.retreat){bdEnd(H,B.stl.obj?'win':'retreat');return true}}
  return o.apply(this,arguments)}}
{const o=bdGateOpen;bdGateOpen=function(H,id,why){if(typeof id==='string'&&id.startsWith('cam:')){const c=(H.cams||[])[+id.slice(4)];if(c){c.off=true;bdSay(H.bd,'Camera looped: it shows an empty room');stlFx(H,'camOff',{c})}return}
  const g=H&&H.gates&&H.gates[id],was=g&&g.open;const r=o.apply(this,arguments);try{if(stlOn(H)&&g&&!was&&g.open){const D=H.Pl.doors.find(q=>q.gate===id);if(D)stlHear(H,D.x,D.z,STL.noise.door,false)}}catch(e){}return r}}
{const o=bdHackHtml;bdHackHtml=function(H){const h=o.apply(this,arguments);return H&&H.hack&&String(H.hack.what).startsWith('cam:')?h.replace('Door lock','Camera junction box'):h}}
{const o=bdDroneKey;bdDroneKey=function(H,c){try{const B=H.bd,D=B&&B.drone;if(c==='KeyZ'&&D&&D.k==='hacker'&&!D.offT&&!B.down&&H.cams&&H.cams.length){const K=bdDKof(B),p=bdAimPoint(H),st=bdAimStation(H,K.reach,s=>s.stlCam!==undefined&&!(H.cams[s.stlCam]||{}).off);
    if(st){const what='cam:'+st.stlCam;if(!H.hack||H.hack.what!==what)bdHackStart(H,what,Math.min(2,(H.mis&&H.mis.tier)|0));else lrPanel('hack');bdSay(B,`${K.name}: hacking the camera from here`);return}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// the title over a stealth run
{const d=BD_SHIP.def,o=d.title;d.title=function(H){if(H&&H.mis&&H.mis.stealth)return`${H.mis.name} · ${H.mis.ex?'stealth exercise':'on the quiet'}`;return o.apply(this,arguments)}}
// ---- a stealth run's bulkheads are locks (no room to clear by force), and its objective line
{const o=bdGK;bdGK=function(H,id){const k=o.apply(this,arguments);return k==='bulk'&&H&&H.mis&&H.mis.stealth?'lock':k}}
{const o=bdObjective;bdObjective=function(H){const r=o.apply(this,arguments);try{if(stlOn(H)){const B=H.bd,O=H.Pl.obj||{},nm=(H.Pl.names[O.room]||'objective').toLowerCase();if(B.stl.obj)return'Done: get out the way you came, unseen';if(/^Clear the|^Take the helm/.test(r)||r===O.useTxt||r===O.clearObj)return`Reach the ${nm} and use its console, unseen`}}catch(e){}return r}}
// who could name you: a witness still alive (out cold counts), or a recording nobody wiped
function stlIdent(H){const B=H&&H.bd,X=B&&B.stl;if(!X)return false;if(X.rec>0&&!X.wiped)return true;return B.foes.some(f=>f.wit&&(!f.dead||f.ko))}
function stlSummary(H){const B=H.bd,X=B.stl;return{ident:stlIdent(H),wit:B.foes.filter(f=>f.wit&&(!f.dead||f.ko)).length,rec:X.wiped?0:X.rec,ko:X.ko,kill:X.kill,bodies:X.bodies,obj:!!X.obj,alarm:!!B.alarm,spots:X.spots}}
{const o=bdEnd;bdEnd=function(H,res,keep){try{if(stlOn(H))H.mis.stlOut=stlSummary(H)}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// ---- the stealth exercise: any hull or base the boarding exercise offers, on your own, the garrison at ease
function stlExercise(kind,tier){const xk=BD_EXK[kind]?kind:'depot',K=BD_EXK[xk],P=S.player;if(LR||HT)return'';if(!P||P.docked!=='station'||!W||!W.player)return'The exercise is run at a station.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The exercise is for the pilot at the dock.';
  const R=S.stations[P.sector],fr=drFrame(R),own=['varkesh','ostrova','halcyon','pirate'][Math.floor(S.T/60)%4],mis={ex:1,stealth:1,noBay:1,kind:K.kind,lvl:K.lvl||0,owner:own,name:(K.lvl!==undefined?'Training base ':'Training hulk ')+(FACTIONS[own]?FACTIONS[own].short:'Unbound'),tier:clamp(tier|0,0,3),A:0,G:K.g()*.8,
    alive:H=>S.player.docked==='station'&&S.player.sector===H.sid,
    done:o=>{try{if($('dock').hidden)openDock('home')}catch(e){}const X=mis.stlOut||{},win=o.res==='win';if(win&&!X.ident)try{stEv(S.player,'stclean')}catch(e){}
      flash(o.res==='down'?'Stealth exercise over: you went down. On a real run you would wake in a cell.':`Stealth exercise ${win?'done: in and out':'ended'} · ${X.ident?`IDENTIFIED (${X.wit?X.wit+' witness'+(X.wit===1?'':'es'):''}${X.wit&&X.rec?', ':''}${X.rec?'on camera':''})`:'unidentified'} · ${X.ko|0} knocked out, ${X.kill|0} killed`)}};
  return iwEnter(BD_SHIP,{dk:'station',O:fr.O,q:fr.q,sid:R.sid,x:{mis},hello:'Stealth exercise: on your own, the garrison at ease. Reach the console and get back out unseen. C crouches (quiet), Shift runs (loud), right-click knocks out from behind, X switches stun and lethal.'})}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(c&&c.kind==='station'&&!LR&&P===S.player&&drOpenOK()&&!(CTX&&CTX!==NET.me))h=h.replace('<button class="btn" type="button" data-act="bdexk"','<button class="btn" type="button" data-act="stlex" title="On your own, the garrison at ease: in and out unseen">Stealth exercise: '+BD_EXK[bdExKind()].a+'</button><button class="btn" type="button" data-act="bdexk"')}catch(e){lrErr(e)}return h}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='stlex'){dockErr='';let m='';try{m=stlExercise(bdExKind(),0)}catch(e){lrErr(e);LR=null;m='The exercise is not rigged just now.'}if(m){dockErr=m;try{renderDock()}catch(e){}}return}return o.apply(this,arguments)},'778_planart');}
// ---- the HUD on a stealth run (bdShipHud hands over to this): the ladder, who has noticed you, your noise, the witnesses
const STL_LV=[['UNAWARE','#7fe3a0'],['SUSPICIOUS','#ffd27a'],['SEARCHING','#ffae5a'],['SPOTTED','#ff7a5a'],['ALARM','#ff4d3f']];
function stlHud(H,c,SF){const B=H.bd,X=B.stl,t=W.t;if(!X)return;const L=STL_LV[X.lvl]||STL_LV[0];c.textAlign='center';
  c.font=`700 13px ${SF}`;c.fillStyle=L[1];c.fillText(L[0],VW/2,92);for(let i=0;i<5;i++){c.fillStyle=i<=X.lvl?STL_LV[i][1]:'rgba(236,228,207,.18)';c.fillRect(VW/2-44+i*18,98,14,3)}
  c.font=`600 13px ${SF}`;c.fillStyle='#f0d28c';c.fillText(bdObjective(H),VW/2,116);
  if(B.alarm){c.fillStyle=(t*2%1)<.5?'#ff5d4f':'#ff9a8a';c.font=`700 13px ${SF}`;c.fillText(LR&&LR.ld&&LR.ld.on?'ALARM · every door locked':'ALARM · doors sealed',VW/2,134)}
  // who has noticed you: a mark over each (it fills as they grow sure), an arrow at the edge for those out of view
  const mark=(x,y,z,sus,st,lab)=>{const q={};lrProj(H,x,y,z,q);const col=st>=3?'#ff5d4f':st===2?'#ffae5a':'#ffd27a';
    if(!q.behind&&q.x>0&&q.x<VW&&q.y>0&&q.y<VH){if(q.d>STL.hud.range)return;c.lineWidth=3;c.strokeStyle='rgba(8,10,16,.6)';c.beginPath();c.arc(q.x,q.y,9,0,TAU);c.stroke();c.strokeStyle=col;c.beginPath();c.arc(q.x,q.y,9,-Math.PI/2,-Math.PI/2+TAU*clamp(sus,0,1));c.stroke();c.fillStyle=col;c.font=`700 11px ${SF}`;c.fillText(lab,q.x,q.y+4);return}
    const dx=x-H.x,dz=z-H.z,rx=dx*-Math.cos(H.yaw)+dz*Math.sin(H.yaw),fz=dx*Math.sin(H.yaw)+dz*Math.cos(H.yaw),a=Math.atan2(rx,fz),R=Math.min(VW,VH)*.36,px=VW/2+Math.sin(a)*R,py=VH/2-Math.cos(a)*R;
    c.save();c.translate(px,py);c.rotate(a);c.fillStyle=col;c.globalAlpha=.4+.6*clamp(sus,0,1);c.beginPath();c.moveTo(0,-9);c.lineTo(7,5);c.lineTo(-7,5);c.closePath();c.fill();c.restore()};
  for(const f of B.foes){if(f.dead||f.off||f.emp)continue;const on=f.seen||f.st>0||f.sus>.03;if(!on||Math.hypot(f.x-H.x,f.z-H.z)>STL.hud.range)continue;mark(f.x,(f.y||0)+(f.h||1.8)+.45,f.z,f.seen?1:f.sus,f.seen?3:f.st,f.seen?'!':'?')}
  for(const cm of H.cams||[])if(cm.sus>.03&&!cm.off)mark(cm.x,cm.y+.3,cm.z,cm.sus,cm.st===2?3:1,'◉');
  // your noise, under the sight
  {const w=120,k=clamp(X.noise/STL.noise.max,0,1);c.fillStyle='rgba(8,10,16,.55)';c.fillRect(VW/2-w/2-2,VH-92,w+4,8);c.fillStyle=k>.55?'#ff9a6a':k>.3?'#ffd27a':'#7fe3a0';c.fillRect(VW/2-w/2,VH-90,w*k,4);c.font=`600 10px ${SF}`;c.fillStyle='rgba(236,228,207,.75)';c.fillText(B.crouch>.5?'NOISE · crouched':'NOISE',VW/2,VH-96)}
  // the run so far, and the keys
  {const x=28;let y=150;c.textAlign='left';c.font=`700 11px ${SF}`;c.fillStyle=B.stun?'#9fd0ff':'rgba(236,228,207,.9)';c.fillText(`WEAPON · ${B.stun?'STUN':'LETHAL'}`,x,y);y+=16;c.font=`500 11px ${SF}`;
    const wit=B.foes.filter(f=>f.wit&&(!f.dead||f.ko)).length,rec=X.wiped?0:X.rec;c.fillStyle=wit||rec?'#ffae5a':'#7fe3a0';c.fillText(wit||rec?`IDENTIFIABLE · ${wit?wit+' witness'+(wit===1?'':'es'):''}${wit&&rec?' · ':''}${rec?'on camera':''}`:'NOT IDENTIFIED',x,y);y+=15;
    c.fillStyle='rgba(236,228,207,.8)';c.fillText(`Knocked out ${X.ko} · killed ${X.kill} · bodies found ${X.bodies}`,x,y);y+=20;c.fillStyle='rgba(207,214,228,.7)';
    ['C crouch (quiet) · Shift run (loud)','Right-click knock out from behind · X stun / lethal','F at a junction box: loop its camera','G drags a body out of sight','The security console loops them all'].forEach(l=>{c.fillText(l,x,y);y+=14})}}
// ---- the stand-in cameras (Fable's IW_ART.camDraw replaces them): a housing, a lens, a light by its state
{const d=BD_SHIP.def,o=d.live;d.live=function(H,rel,t){const r=o.apply(this,arguments);try{if(H.cams&&H.cams.length){const cube=htUnit('cube');for(const c of H.cams){c.st=c.off||c.offT>W.t?-1:c.st;
    if(typeof IW_ART==='object'&&IW_ART&&IW_ART.on&&IW_ART.camDraw){try{IW_ART.camDraw(H,rel,c,t)}catch(e){lrErr(e)}continue}
    const q=qAxis(0,1,0,c.yaw,{x:0,y:0,z:0,w:1}),q2={x:0,y:0,z:0,w:1};qMul(H.q,q,q2);const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw),col=c.st<0?[.25,.25,.27]:c.st===2?[1,.2,.15]:c.st===1?[1,.75,.2]:[.3,1,.45];
    rel(c.x,c.y+.12,c.z,H.q,.12,.24,.12);drawMesh(cube,MM,[.2,.21,.24]);rel(c.x+sn*.18,c.y,c.z+cs*.18,q2,.22,.18,.36);drawMesh(cube,MM,[.62,.64,.68]);rel(c.x+sn*.38,c.y,c.z+cs*.38,q2,.12,.12,.05);drawMesh(cube,MM,[.05,.05,.07],c.st<0?null:[.08,.1,.14]);
    rel(c.x+sn*.2,c.y+.12,c.z+cs*.2,q2,.05,.05,.05);drawMesh(cube,MM,col,c.st<0?null:col)}}}catch(e){lrErr(e)}return r}}
// ---- what you know of the guards and cameras (for the map): seen by you (a clear line from your eye), or marked by your drone
function stlKnow(H){const B=H.bd,t=W.t,K=STL.plan,e=bdEye(H);if(t<(B.stl.knT||0))return;B.stl.knT=t+K.look;
  for(const f of B.foes){if(f.dead&&!f.ko)continue;if(t-(f.mark||-9)<BRD.drone.markT){f.kn=t;continue}if(Math.hypot(f.x-H.x,f.z-H.z)>K.reach)continue;if(bdLOS(H,e,[f.x,(f.y||0)+1.4,f.z]))f.kn=t}
  for(const c of H.cams||[]){if(c.kn)continue;if(Math.hypot(c.x-H.x,c.z-H.z)<K.reach&&bdLOS(H,e,[c.x,c.y,c.z]))c.kn=t}}
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{if(stlOn(H))stlKnow(H)}catch(e){lrErr(e)}return r}}
// draw them on a map: X(z) and Y(x,deck) are the map's own transform, k its metres-to-pixels; one deck at a time
function stlMapDraw(H,c,X,Y,d,k,dOf,yAt,big){const B=H.bd;if(!stlOn(H))return;const t=W.t,K=STL.plan,col=['127,227,160','255,210,122','255,174,90','255,93,79'];
  const wedge=(x,z,yaw,R,cosF,rgb,a,room)=>{const Rm=room&&H.Pl.rooms[room];c.save();if(Rm){c.beginPath();c.rect(X(Rm.z1),Y(Rm.x0,d),(Rm.z1-Rm.z0)*k,(Rm.x1-Rm.x0)*k);c.clip()}
    const sx=X(z),sy=Y(x,d),ang=Math.atan2(Math.sin(yaw),-Math.cos(yaw)),half=Math.acos(clamp(cosF,-1,1));c.fillStyle=`rgba(${rgb},${a})`;c.beginPath();c.moveTo(sx,sy);c.arc(sx,sy,R*k,ang-half,ang+half);c.closePath();c.fill();c.restore()};
  for(const cm of H.cams||[]){if(!cm.kn)continue;const R=H.Pl.rooms[cm.room];if(!R||dOf(R.y||0)!==d)continue;const off=cm.off||cm.offT>t;if(!off)wedge(cm.x,cm.z,cm.yaw,STL.cam.see,STL.cam.fov,col[cm.st===2?3:cm.st===1?1:0],.16,cm.room);
    c.fillStyle=off?'#6f7787':cm.st===2?'#ff5d4f':cm.st===1?'#ffd27a':'#7fe3a0';c.fillRect(X(cm.z)-2,Y(cm.x,d)-2,4,4)}
  for(const f of B.foes){if(f.emp||t-(f.kn||-99)>K.mem)continue;if(dOf(yAt(f))!==d)continue;const sx=X(f.z),sy=Y(f.x,d);
    if(f.dead){c.strokeStyle=f.ko?'rgba(159,208,255,.8)':'rgba(200,120,110,.7)';c.lineWidth=1;c.beginPath();c.moveTo(sx-2.5,sy-2.5);c.lineTo(sx+2.5,sy+2.5);c.moveTo(sx+2.5,sy-2.5);c.lineTo(sx-2.5,sy+2.5);c.stroke();continue}
    const rb=f.k==='robot',st=f.seen?3:f.st|0,Kc=rb?STL.r:STL.g,room=bdRoomAt(H,f.x,f.z)||f.room;
    if(!f.off)wedge(f.x,f.z,f.yaw,Math.min(Kc.see,big?Kc.see:18),Kc.fov,col[st],st?.22:.13,room);
    // his beat, and where he is headed
    const b=f.beat||f.beat0;if(b&&b.p&&b.p.length>1&&!f.seen){c.strokeStyle='rgba(207,214,228,.45)';c.setLineDash([2,3]);c.lineWidth=1;c.beginPath();b.p.forEach((q,i)=>{const px=X(q[1]),py=Y(q[0],d);if(i)c.lineTo(px,py);else c.moveTo(px,py)});c.closePath();c.stroke();c.setLineDash([])}
    const go=f.st===2&&f.srch?f.srch:f.st===1&&f.inv?f.inv:null;if(go&&!f.seen){c.strokeStyle=`rgba(${col[st]},.8)`;c.lineWidth=1;c.beginPath();c.moveTo(sx,sy);c.lineTo(X(go.z),Y(go.x,d));c.stroke()}
    c.fillStyle=f.off?'#6f7787':`rgb(${col[st]})`;c.beginPath();if(rb)c.rect(sx-2.5,sy-2.5,5,5);else c.arc(sx,sy,2.6,0,TAU);c.fill();if(f.key){c.strokeStyle='#f0b24a';c.lineWidth=1;c.beginPath();c.arc(sx,sy,4.2,0,TAU);c.stroke()}}}
// the same on the boarding planning screen (P): cones laid on the floor of each compartment, cut at its walls, in the screen's own
// projection (H.planV.P, Fable's wireframe view or the plain one); only compartments the screen already shows
function stlPlanDraw(H,c,V){const B=H.bd;if(!stlOn(H)||!V||!V.P)return;const t=W.t,K=STL.plan,Pl=H.Pl,col=['127,227,160','255,210,122','255,174,90','255,93,79'],known=id=>{try{return bdPlanKnown(H,id)}catch(e){return true}};
  const cone=(x,y,z,yaw,R,cosF,room,rgb,a)=>{const Rm=Pl.rooms[room];if(!Rm)return;const half=Math.acos(clamp(cosF,-1,1)),pts=[V.P(x,y,z)];
    for(let i=0;i<=14;i++){const an=yaw-half+2*half*i/14,dx=Math.sin(an),dz=Math.cos(an);let r=R;if(dx>1e-4)r=Math.min(r,(Rm.x1-x)/dx);if(dx<-1e-4)r=Math.min(r,(Rm.x0-x)/dx);if(dz>1e-4)r=Math.min(r,(Rm.z1-z)/dz);if(dz<-1e-4)r=Math.min(r,(Rm.z0-z)/dz);r=Math.max(0,r);pts.push(V.P(x+dx*r,y,z+dz*r))}
    c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=`rgba(${rgb},${a})`;c.fill();c.strokeStyle=`rgba(${rgb},${Math.min(1,a*2.5)})`;c.lineWidth=1;c.stroke()};
  c.save();
  for(const cm of H.cams||[]){if(!cm.kn||!known(cm.room))continue;const R=Pl.rooms[cm.room],y=(R&&R.y||0)+.05,off=cm.off||cm.offT>t;if(!off)cone(cm.x,y,cm.z,cm.yaw,STL.cam.see,STL.cam.fov,cm.room,col[cm.st===2?3:cm.st===1?1:0],.14);const p=V.P(cm.x,cm.y,cm.z);c.fillStyle=off?'#6f7787':cm.st===2?'#ff5d4f':cm.st===1?'#ffd27a':'#7fe3a0';c.fillRect(p[0]-3,p[1]-3,6,6)}
  for(const f of B.foes){if(f.emp||f.dead||f.off||t-(f.kn||-99)>K.mem)continue;const room=bdRoomAt(H,f.x,f.z)||f.room;if(!known(room))continue;const rb=f.k==='robot',st=f.seen?3:f.st|0,Kc=rb?STL.r:STL.g,y=(f.y||0)+.05;
    cone(f.x,y,f.z,f.yaw,Kc.see,Kc.fov,room,col[st],st?.2:.12);
    const b=f.beat||f.beat0;if(b&&b.p&&b.p.length>1&&!f.seen){c.strokeStyle='rgba(220,230,245,.55)';c.setLineDash([3,4]);c.beginPath();b.p.forEach((q,i)=>{const p=V.P(q[0],y,q[1]);if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])});c.closePath();c.stroke();c.setLineDash([])}
    const go=f.st===2&&f.srch?f.srch:f.st===1&&f.inv?f.inv:null;if(go&&!f.seen){const a=V.P(f.x,y,f.z),b2=V.P(go.x,y,go.z);c.strokeStyle=`rgba(${col[st]},.9)`;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b2[0],b2[1]);c.stroke()}
    // which way he is moving
    if(Math.hypot(f.vx||0,f.vz||0)>.3){const a=V.P(f.x,y,f.z),b2=V.P(f.x+f.vx*.8,y,f.z+f.vz*.8);c.strokeStyle='#ffffff';c.lineWidth=1.5;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b2[0],b2[1]);c.stroke();c.lineWidth=1}}
  c.restore()}
{const o=bdPlanDraw;bdPlanDraw=function(H){const r=o.apply(this,arguments);try{if(stlOn(H)){const cv=document.getElementById('bdPlanCv');if(cv)stlPlanDraw(H,cv.getContext('2d'),H.planV)}}catch(e){lrErr(e)}return r}}
// ---- the playtest menu: the stealth jumps
function ptStl(kind,tier,place){ptDock('mw');let m='';try{m=stlExercise(kind,tier)}catch(e){lrErr(e)}if(!LR)return m||'The exercise would not start.';try{if(!LR.bd)LR.site.def.tick(LR);if(place)place(LR)}catch(e){lrErr(e)}return''}
if(typeof PT_J!=='undefined'){PT_J.push(
  ['s_ex','Stealth','Stealth exercise: a Depot, the garrison at ease (at the way in)','sight cones, patrols, noise by the floor, bodies; reach the console and get back out unseen',()=>ptStl('depot',0)],
  ['s_cam','Stealth','A camera sweeping a compartment (a level 2 Station, cameras everywhere)','its light: green, amber, red; F at its junction box loops it; an EMP; the security console loops them all',()=>{PLT.cams=1;const m=ptStl('station2',1,H=>{const c=(H.cams||[])[0];if(!c)return;const s=H.st.find(s=>s.stlCam===0);const R=H.Pl.rooms[c.room],D=bdDoorIn(H.Pl,c.room);for(const k in H.gates)H.gates[k].open=true;if(D){H.x=D.x;H.z=D.z+(D.z>(R.z0+R.z1)/2?1:-1)*1.2;H.y=R.y||0;H.room=c.room;ptFace(H,c.x,c.z)}else if(s)ptStand(s);
      for(const f of H.bd.foes)if(f.room===c.room&&f.k!=='robot'){f.hp=0;stlKO(H,f,'stun');f.found=1;f.wakeT=1e12}H.bd.stl.ko=0});PLT.cams=0;return m}],
  ['s_body','Stealth','A body in a patrol\'s path (an escort)','a guard knocked out where his mate will see him: the search, and the second body starts the alarm clock',()=>ptStl('escort',0,H=>{const B=H.bd,rm=H.Pl.ord.find(id=>B.foes.filter(f=>f.k!=='robot'&&f.room===id).length>=2);if(!rm)return;const L=B.foes.filter(f=>f.k!=='robot'&&f.room===rm),a=L[0],b=L[1],R=H.Pl.rooms[rm];
      // the rest of that compartment's watch moves on to the next one, so the body is his to find
      {const nx=H.Pl.ord[H.Pl.ord.indexOf(rm)+1],R2=nx&&H.Pl.rooms[nx];for(const o of L.slice(2)){if(R2){o.x=(R2.x0+R2.x1)/2+(Math.random()-.5)*3;o.z=(R2.z0+R2.z1)/2+(Math.random()-.5)*3;o.y=R2.y||0;o.room=nx;o.post={x:o.x,z:o.z,yaw:o.yaw};o.beat=o.beat0=null;if(o.n){o.n.x=o.x;o.n.z=o.z}}else{stlKO(H,o,'stun');o.found=1;o.wakeT=1e12}}}
      stlKO(H,a,'melee');B.stl.ko=0;a.wakeT=1e12;
      for(let k=5;k>=1.5;k-=.5){const x=b.x+Math.sin(b.yaw)*k,z=b.z+Math.cos(b.yaw)*k;if(x>R.x0+.6&&x<R.x1-.6&&z>R.z0+.6&&z<R.z1-.6&&bdNavFree(H,x,z)){a.x=x;a.z=z;break}}if(a.n){a.n.x=a.x;a.n.z=a.z}const by=b.yaw+Math.PI;b.yaw=b.gy=by;b.post={x:b.x,z:b.z,yaw:by};b.beat={p:[[b.x,b.z],[b.x+(a.x-b.x)*.5,b.z+(a.z-b.z)*.5]],i:1,w:W.t+8,ly:by};b.beat0=b.beat;
      // you: crouched beside the body, behind his back, watching him turn and come
      for(let k=2.5;k<=5;k+=.5){const x=a.x+Math.sin(by+Math.PI/2)*k*.6-Math.sin(by)*k*.4,z=a.z+Math.cos(by+Math.PI/2)*k*.6-Math.cos(by)*k*.4;if(bdNavFree(H,x,z)){H.x=x;H.z=z;break}}H.y=R.y||0;H.room=rm;ptFace(H,b.x,b.z);B.crouch=1;B.stl.sx=H.x;B.stl.sz=H.z})],
  ['s_ko','Stealth','Knockouts and the stun setting (a guard with his back to you)','Right-click knocks him out from behind; X switches your weapon to stun (blue beams: down, not dead); he wakes later and searches',()=>ptStl('escort',0,H=>{const B=H.bd,f=B.foes.filter(f=>f.k!=='robot'&&!f.emp).sort((a,b)=>H.Pl.ord.indexOf(a.room)-H.Pl.ord.indexOf(b.room))[0];if(!f)return;for(const k in H.gates)H.gates[k].open=true;for(const o of B.foes)if(o!==f&&o.k!=='robot'&&o.room===f.room){stlKO(H,o,'stun');o.found=1;o.wakeT=1e12}B.stl.ko=0;f.beat=null;f.post={x:f.x,z:f.z,yaw:f.yaw};H.x=f.x-Math.sin(f.yaw)*1.4;H.z=f.z-Math.cos(f.yaw)*1.4;H.room=f.room;ptFace(H,f.x,f.z)})]);
  if(typeof PT_STORY!=='undefined')PT_STORY.push(['iv_stealth','s_ex'])}
// ---- the storyline (CLAUDE.md's rule): Act IV, where a pilot with a company of their own first takes on quiet work
(function(){if(typeof ACTS==='undefined')return;const a=ACTS.find(a=>a.n===4);if(a&&!a.steps.some(s=>s[0]==='iv_stealth'))a.steps.push(['iv_stealth','Run a stealth exercise at a station: reach the console and get back out unidentified',600,P=>stCt(P,'stclean')>=1])})();
// ---- door labels that say what the door does (8 Dec 2026, the user's playtest: "my only option was to torch the bay door";
// "the door behind me was stuck partially open and I could not torch through it")
//  - on a quiet run a bulkhead is a lock (bdGK above): its label says so (F hacks it, T cuts it), not "opens when clear"
//  - a door jammed open by the lockdown (a body or one of your people in it) says it is open: walk through the gap. F or T
//    there tells you so too, instead of "stand at a door lock"
function stlDoorLabels(H){for(const s of H.st||[]){if(!s.gate||s.ld||!H.gates)continue;const g=H.gates[s.gate];if(!g)continue;if(s._n0===undefined){s._n0=s.name;s._s0=s.sub;
      if(H.mis&&H.mis.stealth&&H.Pl.gk&&H.Pl.gk[s.gate]==='bulk'){s._n0='Door lock';s._s0='F: hack it · T: cut it with the torch'}}
    if(g.open&&g.jam){s.name='Door (jammed open)';s.sub='something lies in the doorway and holds it: walk through the gap'}else{s.name=s._n0;s.sub=s._s0}}}
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{if(H&&H.bd&&!H.mirror)stlDoorLabels(H)}catch(e){lrErr(e)}return r}}
function stlJammedNear(H){const s=lrNear();return s&&s.gate&&H.gates&&H.gates[s.gate]&&H.gates[s.gate].open&&H.gates[s.gate].jam?s:null}
{const o=bdTorch;bdTorch=function(H){try{if(H&&H.bd&&!H.bd.cut&&stlJammedNear(H)){bdSay(H.bd,'Jammed open: no need to cut it. Walk through the gap');return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){if(s&&s.gate&&H&&H.gates&&H.gates[s.gate]&&H.gates[s.gate].open&&H.gates[s.gate].jam&&H.bd){bdSay(H.bd,'Jammed open by what lies in the doorway: walk through the gap');return true}return o.apply(this,arguments)}}
