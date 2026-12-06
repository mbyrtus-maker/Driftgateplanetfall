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
// the carbine: one shot along the sight. Returns what it struck
function bdShoot(H){const B=H.bd,e=bdEye(H),d=bdAim(H),sp=BRD.spread+(BRD.spreadHot-BRD.spread)*B.heat/BRD.heatMax;d[0]+=(Math.random()-.5)*2*sp;d[1]+=(Math.random()-.5)*2*sp;d[2]+=(Math.random()-.5)*2*sp;
  let best=BRD.range,hit=null;for(const f of B.foes){if(f.dead)continue;const fx=f.x-e[0],fz=f.z-e[2],t=(fx*d[0]+fz*d[2])/Math.max(1e-6,d[0]*d[0]+d[2]*d[2]);if(t<=0||t>best)continue;const px=e[0]+d[0]*t,pz=e[2]+d[2]*t,py=e[1]+d[1]*t;if(Math.hypot(px-f.x,pz-f.z)>f.r||py<f.y||py>f.y+f.h)continue;best=t;hit=f}
  // how far the beam gets before a wall or cover
  let L=best;{const n=Math.ceil(best/.22);for(let i=2;i<n;i++){const u=i*.22;if(bdBlocked(H,e[0]+d[0]*u,e[1]+d[1]*u,e[2]+d[2]*u)){L=u;hit=null;break}}}
  const r=[-Math.cos(H.yaw),0,Math.sin(H.yaw)],m=[e[0]+r[0]*.16+d[0]*.5,e[1]-.14+d[1]*.5,e[2]+r[2]*.16+d[2]*.5];B.fx.push({a:m,b:[e[0]+d[0]*L,e[1]+d[1]*L,e[2]+d[2]*L],t:W.t,c:[1,.45,.2]});
  B.heat+=BRD.heatShot;B.lastShot=W.t;B.kick=1;B.shots++;try{SFX.laser&&SFX.laser()}catch(x){}
  if(hit){bdHurtFoe(H,hit,BRD.dmg);B.hit=W.t}
  if(B.heat>=BRD.heatMax){B.heat=BRD.heatMax;B.lock=BRD.overheatT;B.trig=false;bdSay(B,'OVERHEAT: the carbine is venting')}
  return hit}
function bdHurtFoe(H,f,dmg){const a=Math.min(f.armor,dmg*.6);f.armor-=a;f.hp-=dmg-a;f.seen=true;f.alertT=Math.min(f.alertT,W.t+.25);if(f.hp<=0){f.dead=true;f.deadT=W.t;H.bd.kills++;if(f.n&&f.n.fig)f.n.fig.act='idle'}}
function bdHurtMe(H,dmg){const B=H.bd;if(B.down)return;const a=Math.min(B.armor,dmg);B.armor-=a;B.hp-=dmg-a;B.lastHurt=B.hurt=W.t;if(B.hp<=0){B.hp=0;B.down=true;B.downT=W.t;B.trig=false}}
function bdSwap(H){const B=H.bd;if(B.swap>0||B.down)return false;if(B.cells<=0){bdSay(B,'No spare cells: let it vent');return false}B.cells--;B.swap=BRD.swapT;B.trig=false;try{SFX.clunk&&SFX.clunk()}catch(e){}return true}
function bdMed(H){const B=H.bd;if(B.medT>0||B.down||B.med<=0||B.hp>=BRD.hp)return false;B.med--;B.medT=BRD.medT;return true}
// a guard
function bdGuard(H,x,z,yaw,o){const G0=BRD.g,n={x,z,y:H.Pl.rooms[o&&o.room||H.room]?H.Pl.rooms[o&&o.room||H.room].y:0,yaw,role:'guard',act:'idle',sp:1,ph:x*.7+z,room:o&&o.room||''};
  const f=Object.assign({x,z,y:n.y,yaw,hp:G0.hp,armor:G0.armor,r:G0.r,h:G0.h,dead:false,seen:false,alertT:1e9,nextShot:0,burst:0,n,k:'guard',home:[x,z]},o||{});H.Pl.npc.push(n);H.bd.foes.push(f);return f}
function bdFoeTick(H,f,dt){const B=H.bd,G0=BRD.g,n=f.n,t=W.t;if(f.dead){n.fall=clamp((t-f.deadT)/.5,0,1);return}
  const e=bdEye(H),mz=[f.x,f.y+1.45,f.z],dx=e[0]-f.x,dz=e[2]-f.z,d=Math.hypot(dx,dz),to=Math.atan2(dx,dz);let dy=to-f.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;
  const can=!B.down&&d<G0.see&&bdLOS(H,mz,e),sees=can&&(f.seen||Math.cos(dy)>G0.fov||d<G0.hear&&!H.bdQuiet);
  if(sees){if(!f.seen||f.alertT>1e8){f.seen=true;f.alertT=t+G0.react;f.burst=G0.burst}f.lost=t;f.yaw+=clamp(dy,-4*dt,4*dt);n.fig&&(n.fig.act='aim');
    if(t>f.alertT&&t>f.nextShot){const p=G0.acc*(B.crouch>.5?G0.accCrouch:1)*clamp(1.2-d/G0.accFar*.6,.25,1),hit=Math.random()<p,o=hit?[0,0,0]:[(Math.random()-.5)*1.4,(Math.random()-.2)*.9,(Math.random()-.5)*1.4];
      B.fx.push({a:mz,b:[e[0]+o[0],e[1]-.25+o[1],e[2]+o[2]],t,c:[1,.25,.2]});if(hit)bdHurtMe(H,G0.dmg);f.burst--;f.nextShot=t+(f.burst>0?1/G0.rof:G0.rest);
      if(f.burst<=0){f.burst=G0.burst;
        // bad at cover: now and then a step to one side in the open
        if(Math.random()<G0.step){const a=to+(Math.random()<.5?1:-1)*Math.PI/2,nx=f.x+Math.sin(a)*1.6,nz=f.z+Math.cos(a)*1.6;if(lrFloorAt(H.Pl,nx,nz,H.y)&&lrFreeAt(H,nx,nz,H.y)){f.x=nx;f.z=nz}}}}}
  else{if(f.seen&&t-(f.lost||0)>4){f.seen=false;f.alertT=1e9}if(n.fig)n.fig.act=f.seen?'aim':'idle'}
  n.x=f.x;n.z=f.z;n.yaw=f.yaw}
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
  for(const f of B.foes)bdFoeTick(H,f,dt);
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
  for(const q of B.fx){const dx=q.b[0]-q.a[0],dy=q.b[1]-q.a[1],dz=q.b[2]-q.a[2],L=Math.hypot(dx,dy,dz)||1,k=1-(t-q.t)/BRD.beamT;qMul(H.q,qLook(dx,dy,dz,0,1,0,_bgq),_bgq2);_bgc[0]=q.c[0];_bgc[1]=q.c[1];_bgc[2]=q.c[2];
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
  bdHud:(H,c,SF)=>{c.textAlign='center';c.font=`600 12px ${SF}`;c.fillStyle='rgba(236,228,207,.8)';c.fillText(`guards put down ${H.bd.kills}`,VW/2,48)},
  hud:bdHud,post:bdView});
function bdDrill(){const P=S.player;if(LR||HT)return'';if(!P||P.docked!=='station'||!W||!W.player)return'The boarding drill is run at a station.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The drill is for the pilot at the dock.';
  const R=S.stations[P.sector],fr=drFrame(R);return iwEnter(BD_DRILL,{dk:'station',O:fr.O,q:fr.q,sid:R.sid,hello:'Boarding drill: the carbine heats as it fires; R swaps the cell, C crouches, Q and E lean.'})}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(c&&c.kind==='station'&&!LR&&P===S.player&&drOpenOK()&&!(CTX&&CTX!==NET.me))h+=`<div class="rcard" style="margin-top:12px"><div class="rt"><span>Boarding drill</span><span class="rv">on foot · no stakes</span></div><div class="note" style="margin:0">A range with a basic guard: try the carbine (heat, venting, cell swaps), cover, crouching and leaning before you go across with your companies.</div><div class="act"><button class="btn" type="button" data-act="bddrill">Run the boarding drill</button></div></div>`}catch(e){lrErr(e)}return h}}
{const o=dockClick;dockClick=function(act,arg){if(act==='bddrill'){dockErr='';let m='';try{m=bdDrill()}catch(e){lrErr(e);LR=null;m='The range is closed just now.'}if(m){dockErr=m;try{renderDock()}catch(e){}}return}return o.apply(this,arguments)}}
