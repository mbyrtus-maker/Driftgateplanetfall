//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzd_boarding.js
// ============================================================ boarding on foot (Walk around design, first playable slice; 5 Dec 2026)
// STAGE 1: the combat core, in a drill room. First person on the walk engine (the Lair's walk, the interior kit):
//  - W A S D, Shift sprints, C crouches (hold), Q and E lean left and right (hold): the eye moves, so you shoot round a
//    corner or over a crate while the rest of you is behind it. F uses what you stand at. Esc leaves the drill.
//  - One weapon, the CARBINE laser. Firing builds heat; stop and it vents by itself (free, slow); R swaps the power cell
//    (heat to nothing at once, costs a spare cell; the spent dim cell drops out and a fresh humming one is slotted); at full
//    heat it locks for a long forced vent.
//  - Armour takes hits first; health mends slowly when nobody has hit you for a while; H uses a medkit.
//  - Enemies: a BASIC guard (light armour, a simple laser, slow to react, bad at cover). Sight and shots are traced through
//    the room: walls stop them, and so does cover taller than the line (BD cover boxes).
// Every number that wants tuning is in BRD (nothing here was tuned by simulated fights: the user sets up live test battles).
// Nothing of a fight is in S or W, and nothing here holds goods or credits.
const BRD={
  // you
  hp:100,armor:60,regen:4,regenWait:6,medkits:2,medHeal:55,medT:1.2,crouchEye:-.62,crouchSpd:.5,leanX:.55,leanRoll:.16,leanSpd:.55,sprint:1,
  // the carbine
  dmg:24,rof:5.5,heatShot:7.5,heatMax:100,ventWait:.7,vent:16,overheatT:4.5,cells:3,swapT:1.3,range:90,spread:.004,spreadHot:.02,
  // a basic guard
  g:{hp:60,armor:25,dmg:9,rof:1.6,burst:3,rest:1.7,react:1.1,acc:.55,accCrouch:.6,accFar:28,see:45,fov:.35,hear:14,step:.3,spd:1.6,r:.36,h:1.8},
  // STAGE 2 ---- the security robot (immune to stun and disguise when those exist; a hack at the security console shuts it down)
  r:{hp:170,armor:90,dmg:12,rof:3,burst:5,rest:1.3,react:.6,acc:.6,accCrouch:.7,accFar:30,see:45,fov:-.2,hear:20,step:0,spd:0,r:.6,h:2.1},
  // your companies on the deck: soldiers shown for the companies you brought, what each can take and deal
  ally:{per:1.5,max:6,hp:70,dmg:10,rof:1.1,acc:.45,see:40,spd:3.6},
  // the boarding battle: what each thing you do takes off the garrison's strength (a share of what is left)
  shift:{room:.15,robot:.2,alarm:-.1},
  // the garrison on an escort: guards in each compartment (breach, mess, engineering, bridge); the officer carries the key
  crew:{breach:2,mess:3,eng:2,bridge:3},
  // hacking: symbols, code length by tier, tries; the torch
  hack:{sym:4,len:[3,4,5],tries:[5,6,7]},torchT:9,torchR:2.8,downT:3,
  // drawing
  beamT:.09,hitT:.18,hurtT:.4};
let BD_LAST=null;
function bdNew(H){return{hp:BRD.hp,armor:BRD.armor,heat:0,lock:0,cells:BRD.cells,swap:0,med:BRD.medkits,medT:0,lastShot:-9,lastHurt:-9,fireT:0,trig:false,lean:0,crouch:0,fx:[],hit:-9,hurt:-9,kick:0,t:W.t,down:false,kills:0,shots:0,msg:'',msgT:0,foes:[]}}
function bdSay(B,m){B.msg=m;B.msgT=W.t}
// ---- seeing and shooting through the room: a wall (no floor there) or a cover box taller than the line stops it
function bdBlocked(H,x,y,z){const Pl=H.Pl;if(!lrFloorAt(Pl,x,z,H.y))return true;for(const c of Pl.cover||[])if(Math.abs(x-c.x)<c.hw&&Math.abs(z-c.z)<c.hd&&y<c.y+c.h&&y>c.y-.1)return true;return false}
function bdLOS(H,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz),n=Math.max(1,Math.ceil(L/.22));for(let i=1;i<n;i++){const u=i/n;if(bdBlocked(H,a[0]+dx*u,a[1]+dy*u,a[2]+dz*u))return false}return true}
function bdEye(H){const e=lrEye(H,{x:0,y:0,z:0});return[e.x,e.y,e.z]}
function bdAim(H){const cp=Math.cos(H.pitch);return[Math.sin(H.yaw)*cp,Math.sin(H.pitch),Math.cos(H.yaw)*cp]}
// (user: "the lasers lag behind me when I'm moving") a beam is drawn for a few frames, and its near end used to stay where the
// muzzle was when it was fired. Its near end is now wherever its shooter's muzzle is on the frame it is drawn (yours: the
// drawn carbine's own muzzle; a guard's, a soldier's or the robot's: where they stand now).
function bdMuzzle(H){const e=bdEye(H),d=bdAim(H),lx=Math.cos(H.yaw),lz=-Math.sin(H.yaw),k=H.bd?H.bd.kick:0;return[e[0]+lx*-.19+d[0]*(.98-k*.03),e[1]-.19+d[1]*.98,e[2]+lz*-.19+d[2]*(.98-k*.03)]}
function bdBeamFrom(H,q){if(q.me)return bdMuzzle(H);if(q.src)return[q.src.x,(q.src.y||0)+q.sh,q.src.z];return q.a}
// the carbine: one shot along the sight. Returns what it struck
function bdShoot(H){const B=H.bd,e=bdEye(H),d=bdAim(H),sp=BRD.spread+(BRD.spreadHot-BRD.spread)*B.heat/BRD.heatMax;d[0]+=(Math.random()-.5)*2*sp;d[1]+=(Math.random()-.5)*2*sp;d[2]+=(Math.random()-.5)*2*sp;
  let best=BRD.range,hit=null;for(const f of B.foes){if(f.dead||f.off)continue;const fx=f.x-e[0],fz=f.z-e[2],t=(fx*d[0]+fz*d[2])/Math.max(1e-6,d[0]*d[0]+d[2]*d[2]);if(t<=0||t>best)continue;const px=e[0]+d[0]*t,pz=e[2]+d[2]*t,py=e[1]+d[1]*t;if(Math.hypot(px-f.x,pz-f.z)>f.r||py<f.y||py>f.y+f.h)continue;best=t;hit=f}
  // how far the beam gets before a wall or cover
  let L=best;{const n=Math.ceil(best/.22);for(let i=2;i<n;i++){const u=i*.22;if(bdBlocked(H,e[0]+d[0]*u,e[1]+d[1]*u,e[2]+d[2]*u)){L=u;hit=null;break}}}
  B.fx.push({me:1,a:bdMuzzle(H),b:[e[0]+d[0]*L,e[1]+d[1]*L,e[2]+d[2]*L],t:W.t,c:[1,.45,.2]});
  B.heat+=BRD.heatShot;B.lastShot=W.t;B.kick=1;B.shots++;try{SFX.laser&&SFX.laser()}catch(x){}
  if(hit){bdHurtFoe(H,hit,BRD.dmg);B.hit=W.t}
  if(B.heat>=BRD.heatMax){B.heat=BRD.heatMax;B.lock=BRD.overheatT;B.trig=false;bdSay(B,'OVERHEAT: the carbine is venting')}
  return hit}
function bdHurtFoe(H,f,dmg){const a=Math.min(f.armor,dmg*.6);f.armor-=a;f.hp-=dmg-a;f.seen=true;f.alertT=Math.min(f.alertT,W.t+.25);if(f.hp<=0){f.dead=true;f.deadT=W.t;H.bd.kills++;if(f.n&&f.n.fig)f.n.fig.act='idle';if(f.key){H.bd.drop={x:f.x,z:f.z}}}}
function bdHurtMe(H,dmg){const B=H.bd;if(B.down)return;const a=Math.min(B.armor,dmg);B.armor-=a;B.hp-=dmg-a;B.lastHurt=B.hurt=W.t;if(B.hp<=0){B.hp=0;B.down=true;B.downT=W.t;B.trig=false}}
function bdSwap(H){const B=H.bd;if(B.swap>0||B.down)return false;if(B.cells<=0){bdSay(B,'No spare cells: let it vent');return false}B.cells--;B.swap=BRD.swapT;B.trig=false;try{SFX.clunk&&SFX.clunk()}catch(e){}return true}
function bdMed(H){const B=H.bd;if(B.medT>0||B.down||B.med<=0||B.hp>=BRD.hp)return false;B.med--;B.medT=BRD.medT;return true}
// a guard
function bdGuard(H,x,z,yaw,o){const G0=BRD.g,n={x,z,y:H.Pl.rooms[o&&o.room||H.room]?H.Pl.rooms[o&&o.room||H.room].y:0,yaw,role:'guard',act:'idle',sp:1,ph:x*.7+z,room:o&&o.room||''};
  const f=Object.assign({x,z,y:n.y,yaw,hp:G0.hp,armor:G0.armor,r:G0.r,h:G0.h,dead:false,seen:false,alertT:1e9,nextShot:0,burst:0,n,k:'guard',home:[x,z]},o||{});H.Pl.npc.push(n);H.bd.foes.push(f);return f}
function bdFoeTick(H,f,dt){const B=H.bd,G0=f.k==='robot'?BRD.r:BRD.g,n=f.n,t=W.t;if(f.dead){if(n)n.fall=clamp((t-f.deadT)/.5,0,1);return}if(f.off)return;
  const mz=[f.x,f.y+(f.k==='robot'?1.5:1.45),f.z];
  // who it shoots at: you, or one of your soldiers it can see (looked at afresh a few times a second)
  if(t>(f.pickT||0)){f.pickT=t+.4;f.tg=null;const C=[],e=bdEye(H),dx=e[0]-f.x,dz=e[2]-f.z,d=Math.hypot(dx,dz);let dy=Math.atan2(dx,dz)-f.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;
    if(!B.down&&d<G0.see&&(f.seen||B.alarm||Math.cos(dy)>G0.fov||d<G0.hear)&&bdLOS(H,mz,e))C.push({me:1,w:2});
    for(const a of B.allies||[])if(!a.dead&&Math.hypot(a.x-f.x,a.z-f.z)<G0.see&&bdLOS(H,mz,[a.x,a.y+1.4,a.z]))C.push({a,w:1});
    if(C.length){let w=0;for(const c of C)w+=c.w;let r=Math.random()*w;for(const c of C){r-=c.w;if(r<=0){f.tg=c;break}}}}
  const c=f.tg;
  if(c&&!(c.a&&c.a.dead)&&!(c.me&&B.down)){const p=c.me?bdEye(H):[c.a.x,c.a.y+1.4,c.a.z],dx=p[0]-f.x,dz=p[2]-f.z,d=Math.hypot(dx,dz),to=Math.atan2(dx,dz);let dy=to-f.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;
    if(!f.seen||f.alertT>1e8){f.seen=true;f.alertT=t+G0.react;f.burst=G0.burst}f.lost=t;f.yaw+=clamp(dy,-4*dt,4*dt);if(n&&n.fig)n.fig.act='aim';
    if(t>f.alertT&&t>f.nextShot){const pr=G0.acc*(c.me&&B.crouch>.5?G0.accCrouch:1)*clamp(1.2-d/G0.accFar*.6,.25,1),hit=Math.random()<pr,o=hit?[0,0,0]:[(Math.random()-.5)*1.4,(Math.random()-.2)*.9,(Math.random()-.5)*1.4];
      B.fx.push({src:f,sh:mz[1]-f.y,a:mz,b:[p[0]+o[0],p[1]-.25+o[1],p[2]+o[2]],t,c:f.k==='robot'?[1,.2,.5]:[1,.25,.2]});if(hit){if(c.me)bdHurtMe(H,G0.dmg);else bdHurtAlly(H,c.a,G0.dmg)}f.burst--;f.nextShot=t+(f.burst>0?1/G0.rof:G0.rest);
      if(f.burst<=0){f.burst=G0.burst;
        // bad at cover: now and then a step to one side in the open
        if(Math.random()<G0.step){const a=to+(Math.random()<.5?1:-1)*Math.PI/2,nx=f.x+Math.sin(a)*1.6,nz=f.z+Math.cos(a)*1.6;if(lrFloorAt(H.Pl,nx,nz,H.y)&&lrFreeAt(H,nx,nz,H.y)){f.x=nx;f.z=nz}}}}}
  else{if(f.seen&&t-(f.lost||0)>4&&!B.alarm){f.seen=false;f.alertT=1e9}if(n&&n.fig)n.fig.act=f.seen?'aim':'idle'}
  if(n){n.x=f.x;n.z=f.z;n.yaw=f.yaw}}
// ---- each frame
function bdTick(H){const B=H.bd;if(!B)return;const t=W.t,dt=clamp(t-B.t,0,.1);B.t=t;const K=H.keys||{};
  // stance: crouch and lean move the eye
  const cr=!B.down&&(K.KeyC||K.ControlLeft)?1:0,ln=B.down?0:(K.KeyE?1:0)-(K.KeyQ?1:0);B.crouch+=clamp(cr-B.crouch,-dt*7,dt*7);B.lean+=clamp(ln-B.lean,-dt*6,dt*6);
  {let lx=B.lean*BRD.leanX;const rx=-Math.cos(H.yaw),rz=Math.sin(H.yaw);
    // don't lean the eye through a wall
    for(let i=0;i<4&&lx!==0&&!lrFloorAt(H.Pl,H.x+rx*lx,H.z+rz*lx,H.y);i++)lx*=.6;
    H.ex=rx*lx;H.ez=rz*lx;H.ey=B.crouch*BRD.crouchEye-(B.down?clamp((t-B.downT)/.6,0,1)*1.2:0);H.roll=-B.lean*BRD.leanRoll;H.spd=B.down?0:(1-(1-BRD.crouchSpd)*B.crouch)*(1-(1-BRD.leanSpd)*Math.abs(B.lean))}
  // the carbine
  if(B.swap>0){B.swap-=dt;if(B.swap<=0){B.swap=0;B.heat=0;B.lock=0}}
  else if(B.lock>0){B.lock-=dt;B.heat=BRD.heatMax*clamp(B.lock/BRD.overheatT,0,1);if(B.lock<=0){B.lock=0;B.heat=0}}
  else{if(B.trig&&!B.down&&!H.panel&&B.medT<=0&&t-B.lastShot>=1/BRD.rof)bdShoot(H);if(t-B.lastShot>BRD.ventWait)B.heat=Math.max(0,B.heat-BRD.vent*dt)}
  B.kick=Math.max(0,B.kick-dt*9);
  if(B.medT>0){B.medT-=dt;if(B.medT<=0){B.medT=0;B.hp=Math.min(BRD.hp,B.hp+BRD.medHeal)}}
  if(!B.down&&t-B.lastHurt>BRD.regenWait&&B.hp<BRD.hp)B.hp=Math.min(BRD.hp,B.hp+BRD.regen*dt);
  for(const f of B.foes)bdFoeTick(H,f,dt);if(B.allies)bdAllyTick(H,dt);
  B.fx=B.fx.filter(q=>t-q.t<BRD.beamT);
  if(H.site.def.bdTick)H.site.def.bdTick(H,dt)}
function bdKey(H,c){const B=H.bd;if(c==='KeyR')bdSwap(H);else if(c==='KeyH')bdMed(H);else if(c==='KeyF'||c==='Enter'){const s=lrNear();if(s&&!B.down)lrUseS(s)}else if(c==='Escape'&&H.site.def.bdEsc)H.site.def.bdEsc(H)}
addEventListener('mouseup',ev=>{const H=LR;if(H&&H.bd&&ev.button===0)H.bd.trig=false},true);
addEventListener('blur',()=>{if(LR&&LR.bd)LR.bd.trig=false});
// ---- the view model: the carbine and your arms, drawn last over the room; the beams
function bdGunMesh(k){const key='bd_gun_'+k;if(MESH[key])return MESH[key];const g=new GB(),D=[.13,.14,.17],M=[.3,.32,.36],A=[.95,.6,.15];
  if(k==='gun'){g.set(0,0,.1).box(.07,.11,.5,M);g.set(0,.012,.5).box(.035,.035,.34,D);g.set(0,.012,.68).box(.05,.05,.04,A,.6);g.set(0,-.02,-.22).box(.06,.1,.2,D);g.set(0,-.1,-.02,cvRx(.3)).box(.05,.14,.07,D);g.set(0,.075,.08).box(.03,.03,.3,D);g.set(0,.1,-.04).box(.04,.035,.08,D);g.set(0,.1,.2).box(.04,.03,.04,D);
    for(const s of[-1,1])for(let i=0;i<4;i++)g.set(s*.037,.01,.2+i*.06).box(.004,.05,.035,D);g.set(0,-.075,.26).box(.05,.05,.1,M)}
  else if(k==='vent'){for(const s of[-1,1])for(let i=0;i<4;i++)g.set(s*.04,.01,.2+i*.06).box(.004,.04,.025,[1,1,1],1);g.set(0,.012,.71).box(.03,.03,.02,[1,1,1],1)}
  else if(k==='cell'){g.set(0,0,0).box(.045,.12,.07,[.2,.22,.26]);g.set(0,0,.037).box(.03,.09,.004,[1,1,1],1);g.set(0,.062,0).box(.05,.012,.075,A)}
  else if(k==='arm'){g.set(0,0,-.16).box(.085,.085,.34,[.8,.8,.82]);g.set(0,0,.04).box(.095,.1,.1,[.12,.12,.14]);g.set(0,0,-.3).box(.1,.1,.06,[.4,.42,.46])}
  g.T=null;return MESH[key]=g.upload()}
const _bgv={x:0,y:0,z:0},_bgq={x:0,y:0,z:0,w:1},_bgq2={x:0,y:0,z:0,w:1},_bgc=new Float32Array(3),BD_ARM=new Float32Array([.5,.54,.6]);
function bdView(H,rel,t){const B=H.bd;if(!B)return;const cube=htUnit('cube');
  // beams (light)
  G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  for(const q of B.fx){q.a=bdBeamFrom(H,q);const dx=q.b[0]-q.a[0],dy=q.b[1]-q.a[1],dz=q.b[2]-q.a[2],L=Math.hypot(dx,dy,dz)||1,k=1-(t-q.t)/BRD.beamT;qMul(H.q,qLook(dx,dy,dz,0,1,0,_bgq),_bgq2);_bgc[0]=q.c[0];_bgc[1]=q.c[1];_bgc[2]=q.c[2];
    rel((q.a[0]+q.b[0])/2,(q.a[1]+q.b[1])/2,(q.a[2]+q.b[2])/2,_bgq2,.035,.035,L);drawMesh(cube,MM,_bgc,ZERO3,.9*k);rel(q.b[0],q.b[1],q.b[2],_bgq2,.16*k);drawMesh(cube,MM,_bgc,ZERO3,.8*k)}
  G.disable(G.BLEND);G.depthMask(true);if(B.down)return;
  // the carbine and arms, in the eye's own frame, over everything
  G.clear(G.DEPTH_BUFFER_BIT);G.uniform3f(PM.u.uSun,.5,.48,.45);G.uniform3f(PM.u.uAmb,.55,.55,.57);
  const sw=B.swap>0?1-B.swap/BRD.swapT:-1,dip=sw>=0?Math.sin(Math.PI*clamp(sw*1.15,0,1))*.16:0,md=B.medT>0?Math.sin(Math.PI*(1-B.medT/BRD.medT))*.3:0,bob=Math.sin(H.bob||0)*.006,tilt=sw>=0?Math.sin(Math.PI*clamp(sw*1.15,0,1))*.5:0;
  const at=(x,y,z,q,sx,sy,sz)=>{qRot(cam.q,x,y,z,_bgv);mModel(MM,_bgv.x,_bgv.y,_bgv.z,q||cam.q,sx||1,sy||sx||1,sz||sx||1)};
  // in the eye's frame +z is ahead, +x to the left, +y up
  _bgq2.x=cam.q.x;_bgq2.y=cam.q.y;_bgq2.z=cam.q.z;_bgq2.w=cam.q.w;if(tilt)qMul(_bgq2,qAxis(0,0,1,-tilt,_bgq),_bgq2);if(B.kick)qMul(_bgq2,qAxis(1,0,0,-B.kick*.05,_bgq),_bgq2);
  const VS=.7,gx=-.19,gy=-.2-dip-md+bob,gz=.5-B.kick*.03;at(gx,gy,gz,_bgq2,VS);drawMesh(bdGunMesh('gun'),MM);
  at(gx-.015,gy-.07,gz-.09,_bgq2,VS);drawMesh(bdGunMesh('arm'),MM,BD_ARM);qMul(_bgq2,qAxis(0,1,0,-.55,_bgq),_bgq);at(gx+.09,gy-.065,gz+.11,_bgq,VS);drawMesh(bdGunMesh('arm'),MM,BD_ARM);
  // the cell: seated and humming; in a swap the spent one drops out dim and a fresh one comes up
  {let cy=-.13,cz=.26,glow=.55+.25*Math.sin(t*9),dim=1;if(sw>=0){if(sw<.4){cy-=sw/.4*.5;dim=.15;glow=.1}else{cy-=(1-(sw-.4)/.6)*.3;glow=1}}qRot(_bgq2,0,cy*VS,cz*VS,_bgv);const ox=_bgv.x,oy=_bgv.y,oz=_bgv.z;qRot(cam.q,gx,gy,gz,_bgv);mModel(MM,_bgv.x+ox,_bgv.y+oy,_bgv.z+oz,_bgq2,VS,VS,VS);_bgc[0]=.4*dim+.6*glow*.3;_bgc[1]=.9*glow;_bgc[2]=glow;drawMesh(bdGunMesh('cell'),MM,_bgc)}
  // heat on the vents (light)
  const h=B.heat/BRD.heatMax;if(h>.03){G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);at(gx,gy,gz,_bgq2,VS);_bgc[0]=1;_bgc[1]=.5-.3*h;_bgc[2]=.1;drawMesh(bdGunMesh('vent'),MM,_bgc,ZERO3,h*(B.lock>0?.7+.3*Math.sin(t*14):1));G.disable(G.BLEND);G.depthMask(true)}}
// ---- the HUD: sight, hit marker, armour and health, heat and cells, medkits
function bdHud(H,c,SF,near){const B=H.bd;if(!B)return;const t=W.t,cx=VW/2,cy=VH/2;
  if(t-B.hurt<BRD.hurtT){const k=1-(t-B.hurt)/BRD.hurtT,g=c.createRadialGradient(cx,cy,VH*.3,cx,cy,VH*.75);g.addColorStop(0,'rgba(255,40,30,0)');g.addColorStop(1,`rgba(255,40,30,${.5*k})`);c.fillStyle=g;c.fillRect(0,0,VW,VH)}
  if(B.down){c.fillStyle='rgba(0,0,0,.55)';c.fillRect(0,0,VW,VH);c.textAlign='center';c.fillStyle='#ff8f6b';c.font=`700 30px ${SF}`;c.fillText('YOU ARE DOWN',cx,cy-10);c.font=`500 14px ${SF}`;c.fillStyle='#ece4cf';c.fillText(H.site.def.downTxt||'',cx,cy+18);return}
  // the sight opens with heat; the hit marker
  const h=B.heat/BRD.heatMax,gap=5+h*9;c.strokeStyle=B.lock>0?'rgba(255,90,60,.9)':'rgba(240,240,240,.85)';c.lineWidth=1.5;c.beginPath();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){c.moveTo(cx+dx*gap,cy+dy*gap);c.lineTo(cx+dx*(gap+7),cy+dy*(gap+7))}c.stroke();
  if(t-B.hit<BRD.hitT){c.strokeStyle='#ffd27a';c.lineWidth=2;c.beginPath();for(const[dx,dy]of[[1,1],[-1,1],[1,-1],[-1,-1]]){c.moveTo(cx+dx*6,cy+dy*6);c.lineTo(cx+dx*13,cy+dy*13)}c.stroke()}
  // armour and health, bottom left
  const bar=(x,y,w,v,col,lab)=>{c.fillStyle='rgba(8,10,16,.7)';c.fillRect(x-2,y-2,w+4,14);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x,y,w,10);c.fillStyle=col;c.fillRect(x,y,w*clamp(v,0,1),10);c.fillStyle='rgba(236,228,207,.9)';c.font=`600 11px ${SF}`;c.textAlign='left';c.fillText(lab,x,y-6)};
  bar(28,VH-74,220,B.armor/BRD.armor,'#6fb7ff',`ARMOUR ${Math.ceil(B.armor)}`);bar(28,VH-44,220,B.hp/BRD.hp,B.hp<35?'#ff5d4f':'#7fe3a0',`HEALTH ${Math.ceil(B.hp)}${B.medT>0?' · medkit…':''}`);
  c.font=`600 12px ${SF}`;c.fillStyle='rgba(236,228,207,.9)';c.fillText(`MEDKITS ${B.med}  [H]`,262,VH-36);
  // heat and cells, bottom right
  const hx=VW-250;bar(hx,VH-74,220,h,B.lock>0?'#ff5d4f':h>.7?'#f0b24a':'#ffd27a',B.lock>0?`OVERHEAT · venting ${B.lock.toFixed(1)} s`:B.swap>0?'CELL SWAP…':`CARBINE HEAT ${Math.round(h*100)}%`);
  c.fillStyle='rgba(236,228,207,.9)';c.font=`600 12px ${SF}`;c.textAlign='left';c.fillText('CELLS',hx,VH-36);for(let i=0;i<Math.max(B.cells,BRD.cells);i++){c.fillStyle=i<B.cells?'#7fe9ff':'rgba(255,255,255,.14)';c.fillRect(hx+50+i*16,VH-46,11,12)}c.fillStyle='rgba(236,228,207,.9)';c.fillText('[R] swap',hx+50+Math.max(B.cells,BRD.cells)*16+8,VH-36);
  c.textAlign='center';if(B.msg&&t-B.msgT<2.5){c.fillStyle='#ffb07a';c.font=`700 14px ${SF}`;c.fillText(B.msg,cx,cy+70)}
  c.font=`500 12px ${SF}`;c.fillStyle='rgba(207,214,228,.85)';c.fillText(near&&!near.shut?`F — ${near.name.toLowerCase()}: ${near.sub}`:'W A S D · Shift sprint · C crouch · Q / E lean · hold the mouse to fire · R swap cell · H medkit · F use'+(H.site.def.bdEsc?' · Esc leave':''),cx,VH-14);
  if(H.site.def.bdHud)H.site.def.bdHud(H,c,SF)}
// a cover box: solid to walk into, and it stops sight and shots below its top
function bdCover(P,x,z,hw,hd,h,y){P.so(x,z,hw,hd,y||0);(P.cover=P.cover||[]).push({x,z,hw,hd,h,y:y||0})}
// ---- the drill room: a bay with crates and a pillar, one basic guard; leave by the door or Esc. No stakes.
function bdDrillPlan(H){const S0=iwStyle('player',0,pkeyOf(S.player)),P=iwPlan(S0,77);P.names={drill:'Boarding drill'};const R=P.room('drill','Boarding drill',-11,11,-30,0,0,5.5,{cell:2.2,lsp:8});R.use='shop';
  const crate=(x,z,w,d,h)=>{bdCover(P,x,z,w/2,d/2,h);P.cv=(P.cv||[]).concat([[x,z,w,d,h]])};
  crate(-3,-8,3,1.2,1.1);crate(4,-12,1.2,3,1.1);crate(-5,-17,1.3,1.3,2.4);crate(2.5,-20,3.4,1.2,1.1);crate(7,-6,1.3,1.3,2.4);crate(-8,-13,1.2,2.6,1.1);
  P.extra=(g,gl,glow,fires,K)=>{const{bx,v}=K,C=[[.42,.33,.2],[.24,.33,.3],[.36,.36,.38],[.2,.27,.4]];P.cv.forEach(([x,z,w,d,h],i)=>{bx(x,h/2,z,w,h,d,v(C[i%4],.08));bx(x,h-.03,z,w+.06,.06,d+.06,[.1,.1,.12]);bx(x,.05,z,w+.06,.08,d+.06,[.1,.1,.12]);if(h<1.5)bx(x,h+.02,z,w*.6,.02,d*.6,[.95,.72,.1],.3)});
    for(let z=-4;z>-28;z-=4)bx(0,.012,z,.12,.02,1.4,S0.lightC,.6);bx(0,2.6,-29.9,6,1.2,.06,[.05,.06,.08]);bx(0,2.6,-29.86,5.6,.9,.02,[.5,.2,.15],.5)};
  P.stn('exit',0,-1.4,0,0,0,'Way out','end the drill',{leave:1,ly:2.6});P.sign(0,3.4,-29.6,'Range',{t2:'a basic guard: light armour, slow to react',far:40,big:1});
  P.spawn=[0,-3,Math.PI,0];return P}
const BD_DRILL=iwSite({combat:1,names:{drill:'Boarding drill'},
  alive:H=>!!(S.player&&S.player.docked==='station'&&S.player.sector===H.sid),key:H=>'drill',plan:bdDrillPlan,role:H=>'owner',
  title:H=>'Boarding drill',status:H=>'',
  use:(H,s)=>{if(s.leave){lrLeave();return true}return false},
  onKey:bdKey,onMouse:(H,b,dn)=>{if(b===0&&H.bd)H.bd.trig=true},
  tick:H=>{if(!H.bd){H.bd=bdNew(H);bdGuard(H,-2,-25,0,{room:'drill'})}bdTick(H)},
  bdTick:(H,dt)=>{const B=H.bd;
    // the drill starts over: when you go down, or a few seconds after the guard does
    if(B.down&&W.t-B.downT>3||B.foes.every(f=>f.dead)&&W.t-B.foes[0].deadT>4){const k=B.kills;H.Pl.npc=H.Pl.npc.filter(n=>n.role!=='guard');H.bd=bdNew(H);H.bd.kills=k;bdGuard(H,(Math.random()-.5)*14,-23-Math.random()*4,0,{room:'drill'});if(B.down){const s=H.Pl.spawn;H.x=s[0];H.z=s[1];H.yaw=s[2]}}},
  bdEsc:H=>lrLeave(),downTxt:'A drill: you are back on your feet in a moment.',
  bdHud:(H,c,SF)=>{c.textAlign='center';c.font=`600 12px ${SF}`;c.fillStyle='rgba(236,228,207,.8)';c.fillText(`guards put down ${H.bd.kills}`,VW/2,92)},
  hud:bdHud,post:bdView});
function bdDrill(){const P=S.player;if(LR||HT)return'';if(!P||P.docked!=='station'||!W||!W.player)return'The boarding drill is run at a station.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The drill is for the pilot at the dock.';
  const R=S.stations[P.sector],fr=drFrame(R);return iwEnter(BD_DRILL,{dk:'station',O:fr.O,q:fr.q,sid:R.sid,hello:'Boarding drill: the carbine heats as it fires; R swaps the cell, C crouches, Q and E lean.'})}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(c&&c.kind==='station'&&!LR&&P===S.player&&drOpenOK()&&!(CTX&&CTX!==NET.me))h+=`<div class="rcard" style="margin-top:12px"><div class="rt"><span>Boarding drill</span><span class="rv">on foot · no stakes</span></div><div class="note" style="margin:0">A range with a basic guard: try the carbine (heat, venting, cell swaps), cover, crouching and leaning before you go across with your companies.</div><div class="act"><button class="btn" type="button" data-act="bddrill">Run the boarding drill</button></div></div>`}catch(e){lrErr(e)}return h}}
{const o=dockClick;dockClick=function(act,arg){if(act==='bddrill'){dockErr='';let m='';try{m=bdDrill()}catch(e){lrErr(e);LR=null;m='The range is closed just now.'}if(m){dockErr=m;try{renderDock()}catch(e){}}return}return o.apply(this,arguments)}}

// ============================================================ STAGE 2: an escort's interior, its garrison, your companies
// The route: the breach (your boarding tube through the hull) -> the mess -> engineering -> the bridge, each behind a
// checkpoint door. Door 0 is a bulkhead that opens when the breach compartment is clear; door 1 has a lock to hack; door 2
// wants the key the officer in engineering carries. Any shut door can be cut with the torch (slow; stay by it). A failed hack
// sets off the alarm: every guard knows where you are and every door still shut is sealed (torch only).
// The fight you see is the boarding battle: B.A is your companies (the soldiers with you each stand for a share of them;
// a soldier lost is that share lost), B.G the garrison's strength, and each compartment cleared and the robot put out of
// action takes a set share off B.G (BRD.shift). Take the bridge yourself and the ship is yours.
function bdHurtAlly(H,a,dmg){if(a.dead)return;a.hp-=dmg;if(a.hp<=0){a.dead=true;a.deadT=W.t;const B=H.bd;B.A=Math.max(0,B.A-a.share);bdSay(B,'A soldier is down')}}
function bdAllyTick(H,dt){const B=H.bd,t=W.t,A0=BRD.ally,tr=B.trail;if(!tr.length||Math.hypot(tr[tr.length-1][0]-H.x,tr[tr.length-1][1]-H.z)>.7){tr.push([H.x,H.z]);B.trN=(B.trN||0)+1;if(tr.length>80)tr.shift()}
  // each soldier walks your own path point by point (so never through a wall), stopping a little further back than the one ahead
  const base=(B.trN||0)-tr.length;let i=0;for(const a of B.allies){const n=a.n;if(a.dead){n.fall=clamp((t-a.deadT)/.5,0,1);continue}i++;const goal=(B.trN||0)-1-i*2;if(a.wi==null)a.wi=base;if(a.wi<base)a.wi=base;let moving=false;
    if(a.wi<=goal){const tg=tr[a.wi-base],dx=tg[0]-a.x,dz=tg[1]-a.z,d=Math.hypot(dx,dz);
      if(d<.4)a.wi++;
      else if(d>9||t-(a.mvT||t)>2.5){a.x=tg[0];a.z=tg[1];a.mvT=t}
      else{const st=Math.min(d,A0.spd*dt),ux=dx/d*st,uz=dz/d*st,ok=(x,z)=>lrFloorAt(H.Pl,x,z,H.y)&&!bdBlocked(H,x,.5,z);
        if(ok(a.x+ux,a.z+uz)){a.x+=ux;a.z+=uz;moving=true}else if(Math.abs(ux)>1e-4&&ok(a.x+ux,a.z)){a.x+=ux;moving=true}else if(Math.abs(uz)>1e-4&&ok(a.x,a.z+uz)){a.z+=uz;moving=true}
        if(moving){a.yaw=Math.atan2(dx,dz);a.mvT=t}}}
    else a.mvT=t;
    // fire on a guard it can see
    if(t>a.pickT){a.pickT=t+.5;a.tg=null;let bd=A0.see;for(const f of B.foes){if(f.dead||f.off)continue;const dd=Math.hypot(f.x-a.x,f.z-a.z);if(dd<bd&&bdLOS(H,[a.x,1.4,a.z],[f.x,f.y+1.2,f.z])){bd=dd;a.tg=f}}}
    const f=a.tg;if(f&&!f.dead&&!f.off){a.yaw=Math.atan2(f.x-a.x,f.z-a.z);if(t>a.next){a.next=t+1/A0.rof*(.7+Math.random()*.6);const hit=Math.random()<A0.acc;B.fx.push({src:a,sh:1.4,a:[a.x,1.4,a.z],b:[f.x+(hit?0:(Math.random()-.5)*1.2),f.y+1.2,f.z+(hit?0:(Math.random()-.5)*1.2)],t,c:[.4,.9,1]});if(hit)bdHurtFoe(H,f,A0.dmg)}}
    n.x=a.x;n.z=a.z;n.yaw=a.yaw;n.fig.act=f&&!f.dead&&!f.off?'aim':moving?'walk':'idle'}}
function bdRobotMesh(){const key='bd_robot';if(MESH[key])return MESH[key];const g=new GB(),B=[.3,.32,.36],D=[.12,.12,.14],R=[1,.2,.15];for(const s of[-1,1]){g.set(s*.34,.75,-.12,cvRx(.35)).box(.2,.8,.24,D);g.set(s*.34,.3,.08,cvRx(-.4)).box(.18,.7,.2,B);g.set(s*.34,.05,.16).box(.3,.1,.5,D);g.set(s*.62,1.45,.25).box(.2,.24,.9,D);g.set(s*.62,1.45,.75).box(.08,.08,.2,R,.6);g.set(s*.5,1.5,-.05).box(.16,.36,.4,B)}
  g.set(0,1.4,0).box(.8,.8,.6,B);g.set(0,1.05,0).box(.5,.3,.4,D);g.set(0,1.95,.05).box(.5,.3,.46,D);g.set(0,1.97,.29).box(.42,.1,.02,R,1);g.set(0,1.45,.31).box(.3,.3,.02,[.95,.72,.1],.4);g.set(.2,2.2,-.1).box(.03,.3,.03,D);g.T=null;return MESH[key]=g.upload()}
function bdCrate(P,x,z,w,d,h){bdCover(P,x,z,w/2,d/2,h);(P.cv=P.cv||[]).push([x,z,w,d,h])}
function bdShipPlan(H){const M=H.mis,S0=iwStyle(M.owner,0,'me'),P=iwPlan(S0,prHash('bd'+M.name)%997),nm=M.name;P.names={breach:'Boarding breach',mess:'Crew mess',eng:'Engineering',bridge:'Bridge'};
  P.room('breach','Boarding breach',-5,5,-12,0,0,3.6,{cell:2});P.room('mess','Crew mess',-7,7,-28.4,-12.4,0,3.6,{cell:2});P.room('eng','Engineering',-8,8,-46.8,-28.8,0,4.2,{cell:2});P.room('bridge','Bridge',-6,6,-59.2,-47.2,0,3.8,{cell:2});
  P.door('breach','mess',0,2.4,{gate:'g0',la:'Crew mess',lb:'Breach'});P.door('mess','eng',3,2.4,{gate:'g1',la:'Engineering',lb:'Crew mess'});P.door('eng','bridge',-3,2.4,{gate:'g2',la:'Bridge',lb:'Engineering'});
  for(const[id,u]of[['mess','tavern'],['eng','shop'],['bridge','cc'],['breach','store']])P.rooms[id].use=u;
  // cover
  bdCrate(P,-2.6,-5,1.6,1,1.1);bdCrate(P,2.8,-8,1.2,1.2,2.2);
  bdCrate(P,-3.5,-17,3,1,1.05);bdCrate(P,3.5,-21,3,1,1.05);bdCrate(P,-5.5,-24.5,1.2,1.2,2.2);bdCrate(P,1,-15.2,1.2,1.2,1.1);
  bdCrate(P,-4,-33,1.4,2.4,1.1);bdCrate(P,5.5,-32.4,1.6,1.2,2.4);bdCrate(P,0,-38,3.4,1.2,1.1);bdCrate(P,-6,-41,1.4,1.4,2.4);bdCrate(P,5,-42,2.6,1,1.1);
  bdCrate(P,-2.2,-51,2.6,.9,1.1);bdCrate(P,3,-52.5,2.2,.9,1.1);
  // the garrison
  P.foes=[];const C=BRD.crew,put=(room,x,z,yaw,o)=>P.foes.push(Object.assign({room,x,z,yaw},o||{}));
  [[3,-9.5],[-3,-10.5],[0,-6]].slice(0,C.breach).forEach(q=>put('breach',q[0],q[1],0));
  [[-4.5,-19],[4,-23.5],[-2,-26.5],[5.5,-17]].slice(0,C.mess).forEach(q=>put('mess',q[0],q[1],0));
  [[-5,-36],[6,-44]].slice(0,C.eng).forEach((q,i)=>put('eng',q[0],q[1],0,i===0?{key:1,role:'officer'}:null));put('eng',1,-43.5,0,{k:'robot'});
  [[-3,-54],[3.5,-55.5],[0,-57.5],[-4.5,-57]].slice(0,C.bridge).forEach(q=>put('bridge',q[0],q[1],0));
  // stations: the way back, the three doors, the security console, the helm
  P.stn('retreat',0,-1.5,0,0,0,'Boarding tube',M.ex?'end the exercise':'fall back to your ship',{retreat:1,ly:2.6});
  P.stn('g0',1.9,-10.9,0,1.9,-12,'Bulkhead','opens when this compartment is clear',{gate:'g0',ly:2.3});
  P.stn('g1',4.9,-27.3,0,4.9,-28.4,'Door lock','hack it · or cut the door',{gate:'g1',ly:2.3});
  P.stn('g2',-1.1,-45.7,0,-1.1,-46.8,'Bridge door','wants the officer\'s key · or cut the door',{gate:'g2',ly:2.3});
  P.prop('console',-7.2,-30.6,0,Math.PI/2,{c:[.9,.3,.3]});P.stn('sec',-6,-30.6,0,-7.2,-30.6,'Security console','hack it: shut the robot down',{sec:1,ly:2.3});
  P.prop('console',0,-58.4,0,0,{});P.stn('helm',0,-57.2,0,0,-58.4,'Helm','take the ship',{helm:1,ly:2.3});
  for(const x of[-4,4])P.prop('console',x,-58.5,0,0,{c:[.4,.7,1]});P.prop('bigscreen',0,-59.08,0,0,{w:8,h:1.6,y0:2.7});
  P.prop('longtable',-3.5,-21.5,0,Math.PI/2,{len:4});P.prop('machine',7,-37,0,-Math.PI/2,{t:1});P.prop('machine',-7,-37.5,0,Math.PI/2,{t:2});
  P.extra=(g,gl,glow,fires,K)=>{const{bx,v}=K,C2=[[.42,.33,.2],[.24,.33,.3],[.36,.36,.38],[.2,.27,.4]];P.cv.forEach(([x,z,w,d,h],i)=>{bx(x,h/2,z,w,h,d,v(i%3?S0.metal:C2[i%4],.08));bx(x,h-.03,z,w+.06,.06,d+.06,[.1,.1,.12]);bx(x,.05,z,w+.06,.08,d+.06,[.1,.1,.12]);if(h<1.5)bx(x,h+.02,z,w*.6,.02,d*.6,[.95,.72,.1],.3)});
    // the breach: a cut ring in the hull with your boarding tube beyond it
    g.set(0,1.5,-.08,cvRx(Math.PI/2)).torus(1.5,.14,14,5,[1,.5,.15],1);g.set(0,1.5,-.03,cvRx(Math.PI/2)).cyl(1.42,1.42,.04,14,[.02,.02,.03]);g.T=null;glow.push([0,1.6,-1.2,[1,.5,.2],.9,5]);for(let i=0;i<7;i++)bx(-1.4+i*.5+Math.sin(i*5)*.2,.05,-.5-((i*7)%4)*.2,.3,.08,.24,v(S0.metal,.2))};
  P.spawn=[0,-2.6,Math.PI,0];return P}
function bdGateOpen(H,id,why){const g=H.gates[id];if(!g||g.open)return;g.open=true;g.sealed=false;try{SFX.clunk&&SFX.clunk()}catch(e){}bdSay(H.bd,why||'Door open')}
function bdAlarm(H){const B=H.bd;if(B.alarm)return;B.alarm=true;for(const id in H.gates)if(!H.gates[id].open)H.gates[id].sealed=true;for(const f of B.foes)if(!f.dead&&!f.off){f.seen=true;f.alertT=Math.min(f.alertT,W.t+.4)}B.G*=1-BRD.shift.alarm;bdSay(B,'ALARM: the doors are sealed. Cut them with the torch.')}
function bdHackStart(H,what,tier){const K=BRD.hack,n=K.len[tier],code=[];for(let i=0;i<n;i++)code.push(1+Math.floor(Math.random()*K.sym));H.hack={what,tier,code,tries:K.tries[tier],guess:[],log:[]};lrPanel('hack')}
function bdHackKey(H,d){const Q=H.hack;if(!Q||d<1||d>BRD.hack.sym)return;Q.guess.push(d);if(Q.guess.length<Q.code.length){lrPanelDraw();return}
  const g=Q.guess,c=Q.code;let ex=0,inx=0;const cu=[],gu=[];for(let i=0;i<c.length;i++){if(g[i]===c[i])ex++;else{cu.push(c[i]);gu.push(g[i])}}for(const x of gu){const j=cu.indexOf(x);if(j>=0){inx++;cu.splice(j,1)}}Q.log.push({g:g.slice(),ex,inx});Q.guess=[];Q.tries--;
  if(ex===c.length){const w=Q.what;H.hack=null;lrPanel(null);if(w==='sec'){const r=H.bd.foes.find(f=>f.k==='robot'&&!f.dead);if(r){r.off=true;bdSay(H.bd,'The security robot is shut down')}H.secDone=true}else bdGateOpen(H,w,'Lock open');return}
  if(Q.tries<=0){H.hack=null;lrPanel(null);bdAlarm(H);return}lrPanelDraw()}
function bdHackHtml(H){const Q=H.hack;if(!Q)return'';const SY=['','▲','■','●','◆'],CO=['','#7fe9ff','#ffd27a','#ff8f6b','#9fe89f'],sym=d=>`<span style="color:${CO[d]};font-size:22px;margin:0 3px">${SY[d]}</span>`;
  let h=`<div class="c-title" style="font-size:19px">${Q.what==='sec'?'Security console':'Door lock'} · tier ${Q.tier+1}</div><div class="c-sub" style="margin:4px 0 10px">Find the ${Q.code.length}-symbol code. After each try: <b>✓</b> right symbol in the right place, <b>~</b> right symbol in the wrong place. Run out of tries and the alarm goes.</div>`;
  h+=`<div style="text-align:left;min-height:60px">${Q.log.map(l=>`<div>${l.g.map(sym).join('')} <span class="note" style="margin:0 0 0 10px">✓ ${l.ex} · ~ ${l.inx}</span></div>`).join('')}<div>${Q.guess.map(sym).join('')}${'<span style="opacity:.3;font-size:22px;margin:0 3px">_</span>'.repeat(Q.code.length-Q.guess.length)}</div></div>`;
  h+=`<div class="act" style="justify-content:center;gap:8px;margin-top:10px">${[1,2,3,4].slice(0,BRD.hack.sym).map(d=>`<button class="btn pri" type="button" data-lr="hk" data-arg="${d}">${sym(d)} <kbd>${d}</kbd></button>`).join('')}</div><div class="note" style="margin:10px 0 0">Tries left: <b>${Q.tries}</b> · the fight goes on round you · <kbd>Esc</kbd> steps back (the lock keeps what you learned)</div>`;return h}
function bdShipUse(H,s){const B=H.bd,M=H.mis;if(s.retreat){bdEnd(H,'retreat');return true}
  if(s.gate){const g=H.gates[s.gate];if(g.open){bdSay(B,'It is open');return true}
    if(g.sealed){B.cut={id:s.gate,t:0,x:s.a[0],z:s.a[1]};bdSay(B,'Cutting: stay by the door');return true}
    if(s.gate==='g0'){bdSay(B,'The bulkhead opens when this compartment is clear (or cut it: F again)');if(B.askCut===s.gate)B.cut={id:s.gate,t:0,x:s.a[0],z:s.a[1]};B.askCut=s.gate;return true}
    if(s.gate==='g1'){if(B.askCut===s.gate&&H.hackTried){B.cut={id:s.gate,t:0,x:s.a[0],z:s.a[1]};return true}H.hackTried=true;B.askCut=s.gate;if(!H.hack||H.hack.what!=='g1')bdHackStart(H,'g1',M.tier);else lrPanel('hack');return true}
    if(s.gate==='g2'){if(B.key){bdGateOpen(H,'g2','The key opens the bridge door');return true}if(B.askCut===s.gate){B.cut={id:s.gate,t:0,x:s.a[0],z:s.a[1]};bdSay(B,'Cutting: stay by the door');return true}B.askCut=s.gate;bdSay(B,'Locked: the officer in engineering carries the key. F again cuts it with the torch.');return true}}
  if(s.sec){if(H.secDone){bdSay(B,'The robot is already shut down');return true}if(!H.hack||H.hack.what!=='sec')bdHackStart(H,'sec',Math.min(2,M.tier+1));else lrPanel('hack');return true}
  if(s.helm){if(B.foes.some(f=>f.room==='bridge'&&!f.dead&&!f.off)){bdSay(B,'Clear the bridge first');return true}bdEnd(H,'win');return true}return false}
function bdShipTick(H,dt){const B=H.bd,t=W.t;
  // compartments cleared, the robot out of action: the garrison's strength falls
  for(const id of['breach','mess','eng','bridge']){if(B.clear[id])continue;if(!B.foes.some(f=>f.room===id&&f.k!=='robot'&&!f.dead)){B.clear[id]=1;B.G*=1-BRD.shift.room;bdSay(B,`${H.Pl.names[id]} clear`);if(id==='breach'&&!H.gates.g0.sealed)bdGateOpen(H,'g0','Breach clear: the bulkhead opens')}}
  {const r=B.foes.find(f=>f.k==='robot');if(r&&!B.robotOut&&(r.dead||r.off)){B.robotOut=1;B.G*=1-BRD.shift.robot}}
  if(B.drop&&Math.hypot(B.drop.x-H.x,B.drop.z-H.z)<1.6){B.drop=null;B.key=true;bdSay(B,'You have the officer\'s key')}
  // the torch
  if(B.cut){const c=B.cut,g=H.gates[c.id];if(g.open||B.down||Math.hypot(c.x-H.x,c.z-H.z)>BRD.torchR){B.cut=null}else{c.t+=dt;if(c.t>=BRD.torchT){B.cut=null;bdGateOpen(H,c.id,'Cut through')}}}
  if(B.down&&t-B.downT>BRD.downT)bdEnd(H,'down')}
function bdShipLive(H,rel,t){const B=H.bd;if(!B)return;const cube=htUnit('cube');G.uniform3f(PM.u.uSun,.3,.28,.25);G.uniform3f(PM.u.uAmb,.6,.6,.6);
  // the doors that are shut: a slab in the frame (red when sealed, amber when locked)
  for(const D of H.Pl.doors){const g=D.gate&&H.gates[D.gate];if(!g||g.open)continue;const c=g.sealed?[.5,.12,.1]:[.36,.3,.16];rel(D.x,D.y+1.35,D.z,H.q,D.w,2.7,.22);drawMesh(cube,MM,c);rel(D.x,D.y+1.5,D.z,H.q,D.w*.5,.16,.26);drawMesh(cube,MM,g.sealed?[1,.25,.2]:[1,.7,.2],[.3,.1,.05]);
    if(B.cut&&B.cut.id===D.gate){const k=B.cut.t/BRD.torchT;rel(D.x-D.w/2+D.w*k,D.y+1.2+.4*Math.sin(t*20),D.z+.14,H.q,.12);drawMesh(cube,MM,[1,.9,.6],[1,.7,.3])}}
  for(const f of B.foes)if(f.k==='robot'){const q={x:0,y:0,z:0,w:1},q2={x:0,y:0,z:0,w:1};qAxis(0,1,0,f.yaw,q);if(f.dead||f.off)qMul(q,qAxis(1,0,0,f.dead?.9:.35,q2),q);qMul(H.q,q,q2);rel(f.x,f.y-(f.dead?.5:0),f.z,q2,1);drawMesh(bdRobotMesh(),MM,f.dead||f.off?[.4,.4,.42]:ONE3)}
  if(B.drop){rel(B.drop.x,.25+.08*Math.sin(t*4),B.drop.z,H.q,.22,.08,.3);drawMesh(cube,MM,[1,.85,.3],[.5,.4,.1])}}
function bdShipHud(H,c,SF){const B=H.bd,M=H.mis,al=B.allies.filter(a=>!a.dead).length;c.textAlign='center';c.font=`600 12px ${SF}`;c.fillStyle='rgba(236,228,207,.9)';
  c.fillText(`YOUR COMPANIES ${B.A.toFixed(1)} (${al} soldier${al===1?'':'s'} with you)   ·   GARRISON ${Math.round(B.G/B.G0*100)}%${B.key?'   ·   KEY':''}`,VW/2,92);
  if(B.alarm){c.fillStyle=(W.t*2%1)<.5?'#ff5d4f':'#ff9a8a';c.font=`700 13px ${SF}`;c.fillText('ALARM · doors sealed',VW/2,128)}
  const ob=!B.clear.breach?'Clear the breach compartment':!H.gates.g0.open?'Open the bulkhead':!H.gates.g1.open?'Engineering: hack the door lock (or cut it)':!H.gates.g2.open?(B.key?'Open the bridge door with the key':'Bridge door: take the officer\'s key (or cut it) · the security console shuts the robot down'):!B.clear.bridge?'Clear the bridge':'Take the helm';
  c.font=`600 13px ${SF}`;c.fillStyle='#f0d28c';c.fillText(ob,VW/2,110);
  if(B.cut){const k=B.cut.t/BRD.torchT,w=260;c.fillStyle='rgba(8,10,16,.7)';c.fillRect(VW/2-w/2-2,VH/2+38,w+4,14);c.fillStyle='#ffb07a';c.fillRect(VW/2-w/2,VH/2+40,w*k,10);c.fillStyle='#ece4cf';c.font=`600 11px ${SF}`;c.fillText('CUTTING · stay by the door',VW/2,VH/2+34)}}
const BD_SHIP=iwSite({combat:1,alive:H=>!!H.mis&&H.mis.alive(H),key:H=>'ship',plan:bdShipPlan,role:H=>'owner',
  title:H=>`${H.mis.name} · ${H.mis.ex?'boarding exercise':'boarding'}`,status:H=>'',use:bdShipUse,onKey:bdKey,onMouse:(H,b,dn)=>{if(b===0&&H.bd)H.bd.trig=true},
  panelHtml:(H,k)=>k==='hack'?bdHackHtml(H):'',panelAct:(H,a,arg)=>{if(a==='hk')bdHackKey(H,+arg)},panelKey:(H,n)=>{if(H.panel==='hack')bdHackKey(H,n)},
  tick:H=>{if(!H.bd){const M=H.mis,B=H.bd=bdNew(H);B.A=M.A;B.G=B.G0=M.G;B.clear={};B.trail=[];B.allies=[];H.gates={g0:{},g1:{},g2:{}};
      for(const q of H.Pl.foes){if(q.k==='robot'){const R0=BRD.r;B.foes.push({x:q.x,z:q.z,y:0,yaw:q.yaw,hp:R0.hp,armor:R0.armor,r:R0.r,h:R0.h,dead:false,seen:false,alertT:1e9,nextShot:0,burst:0,k:'robot',room:q.room})}else{const f=bdGuard(H,q.x,q.z,q.yaw,{room:q.room});f.key=q.key;if(q.role)f.n.role=q.role}}
      const n=clamp(Math.ceil(M.A*BRD.ally.per),1,BRD.ally.max);let col=[.6,.7,.8];try{col=hexRGB(coCol(pkeyOf(S.player)))}catch(e){}
      for(let i=0;i<n;i++){const L=iwLivery('ally','pilot',i%2?2:0,col);L.A=mixC(col,[.45,.47,.52],.4);L.B=scaleC(col,.5);const x=(i%2?1:-1)*(1+.5*Math.floor(i/2)),z=-1.2-.9*Math.floor(i/2),nn={x,z,y:0,yaw:Math.PI,sp:1.1,ph:i*1.3,fig:{L,act:'idle',sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:i,sit:false}};H.Pl.npc.push(nn);B.allies.push({x,z,y:0,yaw:Math.PI,hp:BRD.ally.hp,dead:false,share:M.A/n,n:nn,next:0,pickT:0})}}
    bdTick(H)},
  bdTick:bdShipTick,live:bdShipLive,bdHud:bdShipHud,downTxt:'Your soldiers fight on without you…',hud:bdHud,post:bdView});
// how a boarding ends: 'win' (you took the helm), 'retreat' (back down the tube), 'down' (you fell). H.mis.done(result, B) settles it
function bdEnd(H,res){const M=H.mis,B=H.bd,out={res,A:B.A,G:B.G,alive:B.allies.filter(a=>!a.dead).length};BD_LAST=out;lrLeave(true);try{M.done(out)}catch(e){lrErr(e)}}
// the exercise: a training escort alongside the station, four companies of the station's own, no stakes
function bdExercise(){const P=S.player;if(LR||HT)return'';if(!P||P.docked!=='station'||!W||!W.player)return'The exercise is run at a station.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The exercise is for the pilot at the dock.';
  const R=S.stations[P.sector],fr=drFrame(R),own=['varkesh','ostrova','halcyon','pirate'][Math.floor(S.T/60)%4],mis={ex:1,owner:own,name:'Training hulk '+(FACTIONS[own]?FACTIONS[own].short:'Unbound'),tier:0,A:4,G:ASB.gar.frigate*(.4+.4),alive:H=>S.player.docked==='station'&&S.player.sector===H.sid,
    done:o=>{try{if($('dock').hidden)openDock('home')}catch(e){}flash(o.res==='win'?`Exercise over: you took the helm with ${o.A.toFixed(1)} of 4 companies left.`:o.res==='down'?'Exercise over: you went down. On a real boarding you would wake in a cell.':'Exercise ended.')}};
  return iwEnter(BD_SHIP,{dk:'station',O:fr.O,q:fr.q,sid:R.sid,x:{mis},hello:'Boarding exercise: clear the breach, get through the doors, take the helm.'})}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(c&&c.kind==='station'&&!LR&&P===S.player&&drOpenOK()&&!(CTX&&CTX!==NET.me))h=h.replace('<button class="btn" type="button" data-act="bddrill">Run the boarding drill</button>','<button class="btn" type="button" data-act="bddrill">Run the boarding drill</button><button class="btn" type="button" data-act="bdex">Boarding exercise: an escort</button>')}catch(e){lrErr(e)}return h}}
{const o=dockClick;dockClick=function(act,arg){if(act==='bdex'){dockErr='';let m='';try{m=bdExercise()}catch(e){lrErr(e);LR=null;m='The hulk is not rigged just now.'}if(m){dockErr=m;try{renderDock()}catch(e){}}return}return o.apply(this,arguments)}}
