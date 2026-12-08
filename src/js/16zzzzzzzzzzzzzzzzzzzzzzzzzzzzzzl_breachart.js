//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzl_breachart.js
// ============================================================ the breach: troop bay, charges, the blast, the hole (graphics, 7 Dec 2026)
// The user: every capture opens in your troop bay, docked against the target's hull; breaching charges are set, they blow a
// hole, and the squad charges in. The flow is the boarding's (Opus); these are its looks, to be called from its hooks:
//   IW_ART.breachSet(H,{x,z,y,ns,dir,w,h,set,blow})  the hull plate stands at x,z (ns: it faces north/south, i.e. its normal is
//        along z; dir: +1/-1, the way INTO the target along that normal), w wide, h high; the charges go on at time `set` and
//        blow at `blow` (W.t; blow may be set later: until then the lamps blink slowly). IW_ART.breachAtDoor(H,D,bayRoomId,set,
//        blow) fills it in from a plan's door. H.brx holds it; IW_ART.breachClear(H) takes it away.
//   Drawn from it, by time: the plate with six charges, their lamps (quicker as the moment comes) and the cord to a detonator;
//   the blast (a flash, a fireball rolling into the target, sparks, plate thrown both ways, smoke that hangs for a while,
//   the camera shaken, the bay lit orange); then the hole, its torn edge glowing and cooling, dripping sparks.
//   The squad: allies within BRX.squadR of the plate are posed braced (act 'brace') from `set` until just after the blast, then
//   'charge' while they move, for BRX.chargeT s. Poses only: where they stand and go is the boarding's.
//   The bay: a room of a boarding layout marked bay (r.bay, use 'bay', or id bay/troopbay/asbay) is dressed as the Assault
//   Bay's troop bay (the corvette bay's look on the walls: fold-down seats and harness bars, rifle racks, grab rails and a
//   static line, jump lamps over the hull end, stack marks on the deck). Nothing here is solid or changes the plan.
// BRX: every size and time in one place. UNTUNED.
const BRX={squadR:9,chargeT:5,flashT:.14,fireT:.75,smokeT:16,smokeN:12,burstN:12,burstT:2.2,debN:18,sparkN:28,sparkT:1.4,shakeT:1.3,shake:.055,glowT:10,cool:9,keep:240};
const _bxq={x:0,y:0,z:0,w:1},_bxq2={x:0,y:0,z:0,w:1},_bxq3={x:0,y:0,z:0,w:1},_bxc=new Float32Array(3),_bxv={x:0,y:0,z:0};
IW_ART.breachSet=(H,o)=>{H.brx=Object.assign({y:0,ns:1,dir:-1,w:2.4,h:2.7,set:W.t,blow:null},o);return H.brx};
IW_ART.breachClear=H=>{if(H)H.brx=null};
IW_ART.breachAtDoor=(H,D,bay,set,blow)=>{const ns=D.ax==='n'||D.ax==='s',R=H.Pl.rooms[bay],c=R?(ns?(R.z0+R.z1)/2:(R.x0+R.x1)/2):0,at=ns?D.z:D.x;
  return IW_ART.breachSet(H,{x:D.x,z:D.z,y:D.y||0,ns:ns?1:0,dir:at>=c?1:-1,w:D.w||2.4,h:Math.min(2.7,(D.top||2.7)-(D.y||0)),set:set==null?W.t:set,blow:blow==null?null:blow})};
// the boarding's hook (16…q_breach.js): 'set' (the charges go on), 'blow' (info.t), 'after' (each frame for a moment after)
IW_ART.breachFx=(H,stage,info)=>{if(!H||!H.Pl)return;const D=(H.Pl.doors||[]).find(d=>d.gate==='hull');if(stage==='set'){if(D)IW_ART.breachAtDoor(H,D,'bay',W.t,null);return}
  if(stage==='blow'){if(!H.brx&&D)IW_ART.breachAtDoor(H,D,'bay',W.t-9,null);if(H.brx&&H.brx.blow==null)H.brx.blow=info&&info.t!=null?info.t:W.t}};
// how long until they blow, if it is known (the boarding's countdown; a guest's comes with the host's word)
function brxLeft(H,o,t){if(o.blow!=null)return o.blow-t;const C=H.mirror?(H.cg&&H.cg.brc):H.brc;if(C&&C.s==='count'&&typeof BRH==='object')return C.left!=null?C.left:BRH.count-(t-C.t0);return 99}
function brxYaw(o){return o.ns?(o.dir>0?0:Math.PI):(o.dir>0?Math.PI/2:-Math.PI/2)}
function brxFr(i,k){const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)}
function brxPuff(){if(MESH.brx_puff)return MESH.brx_puff;const g=new GB();g.set(0,0,0).sphere(.5,6,9,[1,1,1],1);g.T=null;return MESH.brx_puff=g.upload()}
function brxPts(o){const sx=o.w/2.4,sy=o.h/2.7;return[[-.72*sx,.5*sy],[-.84*sx,1.35*sy],[-.5*sx,2.15*sy],[.5*sx,2.15*sy],[.84*sx,1.35*sy],[.72*sx,.5*sy]]}
function brxMesh(k,o){const key='brx_'+k+'_'+Math.round(o.w*10)+'_'+Math.round(o.h*10);if(MESH[key])return MESH[key];const g=new GB(),B0=GB.prototype.box0||GB.prototype.box,w=o.w,h=o.h,HP=[.2,.22,.25],DK=[.07,.075,.09],SC=[.04,.04,.045],
    bx=(x,y,z,ww,hh,d,c,em,q)=>{B0.call(g.set(x,y,z,q),ww,hh,d,c,em)};
  if(k==='plate'){   // the target's hull, seen from inside your bay's docking collar: plate, frames, a weld seam, rivets
    bx(0,h/2,-.03,w,h,.24,HP);for(const s of[-1,1])bx(s*w*.33,h/2,-.17,.1,h,.06,scaleC(HP,.75));bx(0,h*.62,-.165,w,.05,.04,scaleC(HP,1.3));bx(0,.1,-.17,w,.2,.06,scaleC(HP,.7));bx(0,h-.08,-.17,w,.16,.06,scaleC(HP,.7));
    for(let i=0;i<9;i++)for(const y of[.3,h-.26])bx(-w/2+.15+i*(w-.3)/8,y,-.16,.04,.04,.03,[.42,.44,.48]);for(let i=0;i<5;i++)bx(-w*.2+i*.1,h*.8,-.155,.06,.1,.012,i%2?DK:[.6,.6,.58]);bx(w*.2,h*.3,-.155,.5,.36,.012,scaleC(HP,1.15))}
  else if(k==='rig'){   // six charges, strapped on in a ring, the cord from one to the next and down to the detonator, its lead back into the bay
    const P=brxPts(o),CH=[.3,.33,.24];P.forEach(([x,y],i)=>{const q=qAxis(0,0,1,(i-2.5)*.2,q0());bx(x,y,-.1,.24,.16,.08,CH,0,q);bx(x,y,-.145,.26,.03,.012,DK,0,q);bx(x,y+.05,-.145,.1,.05,.012,[.9,.72,.1],.25,q);bx(x,y,-.06,.3,.2,.02,DK,0,q);
      const[nx,ny]=P[(i+1)%P.length];if(i<P.length-1){const dx=nx-x,dy=ny-y,l=Math.hypot(dx,dy);bx((x+nx)/2,(y+ny)/2-.04,-.12,l,.02,.02,[.95,.55,.1],.15,qAxis(0,0,1,Math.atan2(dy,dx),q0()))}});
    const[lx,ly]=P[P.length-1];bx(lx+.05,ly/2+.1,-.12,.02,ly-.2,.02,[.95,.55,.1],.15);bx(lx+.08,.12,-.2,.22,.2,.16,DK);bx(lx+.08,.24,-.2,.16,.03,.1,[.5,.5,.52]);bx(lx+.08,.02,-1.5,.02,.02,2.6,[.95,.55,.1],.1,cvRy(.06))}
  else if(k==='hole'){   // what is left round the opening: the plate torn and bent the way the blast went (into the target), scorched
    const T=(x,y,a,l,t)=>bx(x,y,.03+l*.2,l,.16+brxFr(x*7+y,3)*.2,.05,brxFr(x+y,5)<.5?SC:scaleC(HP,.45),0,qMul(qAxis(0,0,1,a,q0()),qAxis(0,1,0,-(.5+t*.8)*(Math.cos(a)>=0?1:-1),_bxq3),q0()));
    for(let i=0;i<10;i++){const y=.2+i*(h-.4)/9,l=.16+brxFr(i,1)*.2;T(-w/2+l/2,y,(brxFr(i,2)-.5)*.5,l,brxFr(i,4));T(w/2-l/2,y,Math.PI+(brxFr(i,6)-.5)*.5,l,brxFr(i,7))}
    for(let i=0;i<8;i++){const x=-w/2+.2+i*(w-.4)/7,l=.14+brxFr(i,8)*.2;bx(x,h-l/2,.03+l*.2,.2+brxFr(i,9)*.2,l,.05,i%2?SC:scaleC(HP,.45),0,qMul(qAxis(0,0,1,(brxFr(i,10)-.5)*.5,q0()),qAxis(1,0,0,.5+brxFr(i,11)*.6,_bxq3),q0()));
      if(i<7)bx(x+.1,.03,.05+brxFr(i,12)*.1,.26,.05,.12,SC,0,cvRy(brxFr(i,13)-.5))}
    for(const s of[-1,1])bx(s*(w/2+.05),h/2,.02,.1,h,.16,SC);bx(0,h+.05,.02,w+.2,.1,.16,SC)}
  else if(k==='chunk'){bx(0,0,0,1,.14,.7,scaleC(HP,.6));bx(.2,.08,.1,.5,.05,.3,SC)}
  g.T=null;return MESH[key]=g.upload()}
// each frame, in the room: rel(x,y,z,q,sx,sy,sz) places a mesh
IW_ART.breachDraw=(H,rel,t)=>{const o=H.brx;if(!o)return;const cube=htUnit('cube'),yw=brxYaw(o),sn=Math.sin(yw),cs=Math.cos(yw),u=o.blow==null?-1e9:t-o.blow,gone=u>=0,ZP=-.14;
  const at=(a,v,n)=>[o.x+a*cs+n*sn,o.y+v,o.z-a*sn+n*cs];qAxis(0,1,0,yw,_bxq);qMul(H.q,_bxq,_bxq2);const put=(m,a,v,n,sc,c,em,al)=>{const p=at(a,v,n);rel(p[0],p[1],p[2],_bxq2,sc||1);drawMesh(m,MM,c||ONE3,em||ZERO3,al)};
  G.disable(G.BLEND);G.depthMask(true);
  if(!gone){put(brxMesh('plate',o),0,0,0);if(t>=o.set){put(brxMesh('rig',o),0,0,ZP);
      // the lamps: one after another, quicker as the moment comes; all lit in the last half second
      const left=brxLeft(H,o,t),rate=left>6?1.2:left>2?3:left>.5?7:0,P=brxPts(o);P.forEach(([x,y],i)=>{const on=rate?((t*rate+i/6)%1)<.35:true,p=at(x+.07,y+.05,-.16+ZP);rel(p[0],p[1],p[2],_bxq2,.035);_bxc[0]=1;_bxc[1]=on?.25:.05;_bxc[2]=on?.15:.03;drawMesh(cube,MM,on?_bxc:[.25,.05,.04],on?_bxc:ZERO3)});
      {const[lx]=P[P.length-1],on=(t*(rate||9)%1)<.5,p=at(lx+.08,.27,-.2+ZP);rel(p[0],p[1],p[2],_bxq2,.04);drawMesh(cube,MM,on?[.3,1,.4]:[.05,.2,.08],on?[.3,1,.4]:ZERO3)}}
    return}
  put(brxMesh('hole',o),0,0,0);
  // plate thrown both ways, tumbling, then lying where it fell
  for(let i=0;i<BRX.debN;i++){const back=i%3===0,vn=back?-(1.5+brxFr(i,1)*3):3+brxFr(i,1)*6,va=(brxFr(i,2)-.5)*2.4,vy=1+brxFr(i,3)*3.5,a0=(brxFr(i,4)-.5)*o.w*.7,y0=.4+brxFr(i,5)*(o.h-.8),tf=(vy+Math.sqrt(vy*vy+19.6*y0))/9.8,tt=Math.min(u,tf+.35),tr=Math.min(u,tf),
      y=u<tf?y0+vy*u-4.9*u*u:.05,sz=.14+brxFr(i,6)*.3,p=at(a0+va*tt,y,vn*tt*(u<tf?1:1-.3*(tt-tf)/.35));qAxis(0,1,0,yw+brxFr(i,7)*6+tr*4,_bxq);qMul(_bxq,qAxis(1,0,0,u<tf?tr*(6+brxFr(i,8)*8):(brxFr(i,9)-.5)*.3,_bxq3),_bxq);qMul(H.q,_bxq,_bxq3);rel(p[0],p[1],p[2],_bxq3,sz);drawMesh(brxMesh('chunk',o),MM)}
  // smoke: soft puffs (each three nested balls, the outer the faintest, so the edge fades), paler as they thin; a thick burst
  // of dust in the first seconds, then what hangs under the deckhead and drifts
  G.enable(G.BLEND);G.depthMask(false);if(u<BRX.smokeT+6){G.blendFunc(G.ONE,G.ONE_MINUS_SRC_ALPHA);   /* the mesh shader's colour is already multiplied by its alpha */const pm=brxPuff(),puff=(p,sz,sq,k,gr,warm)=>{for(let l=0;l<3;l++){rel(p[0],p[1],p[2],H.q,sz*[1,.72,.46][l],sz*sq*[1,.72,.46][l],sz*[1,.72,.46][l]);_bxc[0]=gr+warm;_bxc[1]=gr+warm*.5;_bxc[2]=gr;drawMesh(pm,MM,_bxc,ZERO3,k*[.3,.42,.55][l])}};
    for(let i=0;i<BRX.burstN;i++){const a=u-brxFr(i,81)*.15;if(a<0||a>BRX.burstT)continue;const q=a/BRX.burstT,e=1-Math.exp(-a*2.6),dn=(brxFr(i,82)-.42)*5*e,p=at((brxFr(i,83)-.5)*(o.w+1.6*e),.5+brxFr(i,84)*(o.h-.6)+.5*a,dn);puff(p,.5+1.1*e+brxFr(i,85)*.3,.85,.42*(1-q)*(1-q)*Math.min(1,a*12),.5+.25*q,.1*(1-q))}
    for(let i=0;i<BRX.smokeN;i++){const b=brxFr(i,21)*1.2,a=u-b;if(a<0)continue;const dn=(brxFr(i,22)-.35)*2.6*(1-Math.exp(-a*.7)),y=Math.min(o.h+.45,.9+brxFr(i,23)*1.4+.75*a),thin=1-Math.exp(-a/(BRX.smokeT*.45)),k=.2*(1-thin)*Math.min(1,a*4);if(k<.012)continue;
      puff(at((brxFr(i,25)-.5)*(o.w+1)+Math.sin(a*.4+i)*.4,y,dn),.55+Math.min(1.1,a*.3)+brxFr(i,24)*.3,.7,k,.42+.3*thin+.06*brxFr(i,26),0)}}
  G.blendFunc(G.ONE,G.ONE);
  // the torn edge, glowing and cooling
  {const heat=Math.max(.16,Math.exp(-u/BRX.cool)),fl=heat*(.85+.15*Math.sin(t*23)),qx=_bxq2;_bxc[0]=1;_bxc[1]=.32+.4*heat;_bxc[2]=.06+.3*heat*heat;
    for(const s of[-1,1]){const p=at(s*(o.w/2-.1),o.h/2,.05);rel(p[0],p[1],p[2],qx,.07,o.h-.1,.06);drawMesh(cube,MM,_bxc,ZERO3,fl)}{const p=at(0,o.h-.1,.05);rel(p[0],p[1],p[2],qx,o.w-.1,.07,.06);drawMesh(cube,MM,_bxc,ZERO3,fl)}
    for(let i=0;i<16;i++){const side=i%3,e=brxFr(i,31),p=side===2?at((e-.5)*(o.w-.3),o.h-.16-brxFr(i,32)*.1,.08):at((side?1:-1)*(o.w/2-.16-brxFr(i,32)*.1),.2+e*(o.h-.4),.08);rel(p[0],p[1],p[2],qx,.1+brxFr(i,33)*.12);drawMesh(cube,MM,_bxc,ZERO3,fl*(.5+.5*Math.sin(t*(5+i)+i)))}
    // drips of metal off the top edge
    if(u<BRX.glowT)for(let i=0;i<6;i++){const c=(u*(.7+i*.13)+i*.37)%1,p=at((brxFr(i+Math.floor(u*(.7+i*.13)),41)-.5)*(o.w-.4),o.h-.15-c*c*o.h,.06);rel(p[0],p[1],p[2],H.q,.03,.07,.03);drawMesh(cube,MM,_bxc,ZERO3,(1-c)*heat)}}
  // sparks: thrown out, falling
  if(u<BRX.sparkT)for(let i=0;i<BRX.sparkN;i++){const vn=(brxFr(i,51)-.4)*14,va=(brxFr(i,52)-.5)*7,vy=brxFr(i,53)*6,p=at(va*u,Math.max(.03,1.3+vy*u-4.9*u*u),vn*u*(1-u*.3));rel(p[0],p[1],p[2],H.q,.045*(1-u/BRX.sparkT)+.012);_bxc[0]=1;_bxc[1]=.75;_bxc[2]=.35;drawMesh(cube,MM,_bxc,ZERO3,1-u/BRX.sparkT)}
  // the fireball: rolls into the target, a lick of it back into the bay
  if(u<BRX.fireT){const k=u/BRX.fireT;for(let i=0;i<9;i++){const dn=(i<6?1:-1)*(.3+brxFr(i,61)*(i<6?3.2:1.2))*Math.sqrt(k),p=at((brxFr(i,62)-.5)*o.w*.8,o.h*.5+(brxFr(i,63)-.4)*1.4+k*.5,dn),sz=(.6+brxFr(i,64)*.9)*(.4+k);qAxis(0,1,0,i*1.3+u*3,_bxq);qMul(H.q,_bxq,_bxq3);rel(p[0],p[1],p[2],_bxq3,sz);_bxc[0]=1;_bxc[1]=.55-.35*k;_bxc[2]=.12*(1-k);drawMesh(cube,MM,_bxc,ZERO3,(1-k)*(1-k)*.9)}}
  // the flash: the plate's whole face white, and the air in front of you
  if(u<BRX.flashT){const k=1-u/BRX.flashT,p=at(0,o.h/2,-.2);rel(p[0],p[1],p[2],_bxq2,o.w*1.6,o.h*1.3,.6);drawMesh(cube,MM,ONE3,ZERO3,k)}
  if(u>.2&&u<4&&typeof iwFxSparks==='function'){const p=at((brxFr(Math.floor(u*2),71)-.5)*o.w,o.h*.8,.05);iwFxSparks(H,rel,p[0],p[1],p[2],u,5)}
  G.disable(G.BLEND);G.depthMask(true)};
// the light of it on the room (set with the site's light, before the room is drawn), and the squad's poses
IW_ART.breachLight=(H,fl)=>{if(typeof IW_ART!=='object'||!IW_ART.on)return;const t=W.t;
  // a boarding joined or resumed past the breach: the hole as it is by now (or the charges, if they are still on)
  if(!H.brx&&H.Pl&&H.Pl.rooms&&H.Pl.rooms.bay&&H.gates&&H.gates.hull){const D=H.Pl.doors.find(d=>d.gate==='hull');if(D)IW_ART.breachAtDoor(H,D,'bay',t-9,H.gates.hull.open?t-60:null)}
  const o=H.brx;if(!o)return;const u=o.blow==null?-1e9:t-o.blow,left=brxLeft(H,o,t);
  try{const B=H.bd;if(B&&B.allies)for(const a of B.allies){const F=a.n&&a.n.fig;if(!F||a.dead||F.act==='die')continue;const d=Math.hypot(a.x-o.x,a.z-o.z);if(u<.45){if(t>=o.set)F.act='brace';continue}if(d>BRX.squadR)continue;
        if(false);else if(u>=.45&&u<BRX.chargeT&&(o.force||F.act==='walk'||a.mvd))F.act='charge'}}catch(e){}
  if(u<0||u>BRX.glowT+BRX.cool)return;
  if(u<.6){const k=(1-u/.6);G.uniform3f(PM.u.uAmb,.78*fl+2.6*k*k,.77*fl+1.7*k*k,.76*fl+.9*k*k)}
  if(PM.u.uTC2){const yw=brxYaw(o),k=Math.exp(-u/BRX.cool)*(.85+.15*Math.sin(t*19));qRot(H.q,o.x,o.y+o.h*.55,o.z,_bxv);G.uniform3f(PM.u.uTP2,H.O.x+_bxv.x-cam.x,H.O.y+_bxv.y-cam.y,H.O.z+_bxv.z-cam.z);qRot(H.q,-Math.sin(yw),-.15,-Math.cos(yw),_bxv);const l=Math.hypot(_bxv.x,_bxv.y,_bxv.z);G.uniform3f(PM.u.uTD2,_bxv.x/l,_bxv.y/l,_bxv.z/l);G.uniform3f(PM.u.uTC2,2.6*k,1.1*k,.35*k)}};
for(const ST of[BD_SHIP,typeof BD_DRILL==='object'?BD_DRILL:null]){if(!ST)continue;const o=ST.light;ST.light=function(H,fl){if(o)o.apply(this,arguments);try{IW_ART.breachLight(H,fl)}catch(e){}};
  const p=ST.def.post;ST.def.post=function(H,rel,t){const r=p?p.apply(this,arguments):undefined;try{if(IW_ART.on)IW_ART.breachDraw(H,rel,t)}catch(e){lrErr(e)}return r}}
// the camera, shaken (after the walk has set it)
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{const H=LR,b=H&&H.brx;if(b&&b.blow!=null&&typeof IW_ART==='object'&&IW_ART.on){const u=W.t-b.blow;if(u>=0&&u<BRX.shakeT){const d=Math.hypot(H.x-b.x,H.z-b.z),a=BRX.shake*Math.exp(-u/.32)/(1+d/7),t=W.t;
        qMul(cam.q,qAxis(1,0,0,a*Math.sin(t*61),_bxq),cam.q);qMul(cam.q,qAxis(0,0,1,a*1.3*Math.sin(t*47+1),_bxq),cam.q);qMul(cam.q,qAxis(0,1,0,a*.7*Math.sin(t*53+2),_bxq),cam.q);cam.y+=a*.5*Math.sin(t*71)}}}catch(e){}return r}}
// the squad's two poses
{const o=iwPose;iwPose=function(act,t,ph){if(act==='brace'){const P=o.call(this,'crouch',t,ph);P.hp=.22;P.lean+=.06;P.dy+=.006*Math.sin((t+ph)*9);return P}
  if(act==='charge'){const P=o.call(this,'walk',t*1.7,ph);P.lean=.3;P.dy-=.05;P.sL=.95+.08*Math.sin(t*9);P.sR=.9;P.eL=1.05;P.eR=.9;P.aL=-.2;P.aR=-.05;P.hp=-.2;return P}return o.apply(this,arguments)}}
// ---- the Assault Bay's troop bay: the room of a boarding layout marked as the bay
IW_ART.bayIs=r=>!!r&&(r.bay||r.use==='bay'||/^(bay|troopbay|asbay)$/.test(r.id)||(IW_ART.bayDemo&&r.id==='breach'));
// (the boarding's own hook, IW_ART.bayDress(g,K,S0,R,via), is answered by the plan's build below, which knows the doors)
IW_ART.bayDress=function(){};
IW_ART.bayDressP=(P,g,glow,K)=>{const L=P.lay,cv=!!(L.bay&&L.bay.via==='cv'),S0=P.S,B0=GB.prototype.box0,MT=S0.metal,D=[.07,.075,.09],LE=scaleC(S0.acc,.45),HZ=[.95,.72,.1],lit=IW_ART.lit(S0),rx=cvRx(Math.PI/2),bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(g.set(x,y,z,q),w,h,d,c,em)};
  for(const r of L.rooms){if(!IW_ART.bayIs(r))continue;const R=P.rooms[r.id];if(!R)continue;const x0=R.x0,x1=R.x1,z0=R.z0,z1=R.z1,y=R.y||0,h=R.h||3.6,len=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,Wl=s=>s>0?x1:x0;
    const free=(s,z,rad)=>!(P.doors||[]).some(d=>Math.abs(d.x-Wl(s))<.8&&Math.abs(d.z-z)<(d.w||2.4)/2+rad+1)&&!(P.props||[]).some(p=>Math.abs(p.x-Wl(s))<1.8&&Math.abs(p.z-z)<rad+1.1)&&!(P.st||[]).some(q=>Math.abs(q.x-Wl(s))<1.6&&Math.abs(q.z-z)<rad+.8);
    // the hull end: the wall with the door out of the bay (north or south); the other end is your own ship
    const Dr=(P.doors||[]).find(d=>(d.A&&d.A.id===r.id||d.B&&d.B.id===r.id)&&(d.ax==='n'||d.ax==='s')),hz=Dr?Dr.z:z0,sg=Math.abs(hz-z0)<Math.abs(hz-z1)?1:-1,dx=Dr?Dr.x:cx;
    // seats folded to the wall with their harness bars, a helmet shelf over them; rifle racks between
    for(const s of[-1,1]){const i=-s;let k=0;for(let z=z1-1.2;z>z0+1;z-=.78,k++){if(!free(s,z,.3))continue;const wx=Wl(s);
        if(k%6===5){bx(wx+i*.05,y+1.05,z,.08,1.8,.66,scaleC(MT,.6));for(let j=0;j<3;j++){const zz=z-.2+j*.2;bx(wx+i*.13,y+.95,zz,.05,1,.045,[.1,.1,.12]);bx(wx+i*.13,y+.42,zz,.07,.3,.06,[.2,.17,.13]);bx(wx+i*.16,y+1.02,zz,.03,.2,.03,HZ,.2)}continue}
        bx(wx+i*.06,y+.72,z,.1,.56,.6,LE);bx(wx+i*.14,y+.98,z,.06,.5,.56,scaleC(LE,1.2));bx(wx+i*.05,y+1.42,z,.08,.18,.3,scaleC(LE,.85));for(const d of[-1,1]){bx(wx+i*.2,y+1.2,z+d*.2,.035,.8,.035,MT,0,qAxis(0,0,1,s*.16,q0()));bx(wx+i*.1,y+.44,z+d*.26,.16,.04,.04,MT)}
        bx(wx+i*.26,y+1.62,z,.035,.035,.44,MT);if(cv&&k%2)bx(wx+i*.2,y+.2,z,.36,.3,.5,[[.3,.33,.24],[.36,.31,.22]][k%4>>1]);if(k%3!==1){g.set(wx+i*.17,y+2.12,z).sphere(.13,4,7,scaleC(MT,.6));bx(wx+i*.285,y+2.11,z,.03,.05,.16,lit,.5)}}
      bx(Wl(s)+i*.16,y+2.0,cz,.3,.04,len-1.6,scaleC(MT,.7));bx(Wl(s)+i*.04,y+2.5,cz,.04,.05,len-1.6,lit,.8);
      // grab rail on hangers
      g.set(cx+s*1.3,y+h-.5,cz,rx).cyl(.03,.03,len-.8,6,MT,0,false);for(let z=z0+.8;z<z1-.4;z+=1.3)bx(cx+s*1.3,y+h-.25,z,.03,.5,.03,MT)}
    // the static line down the middle, clips on it; deck: the lane to the hull end, chevrons, stack marks two by two
    g.set(cx,y+h-.32,cz,rx).cyl(.016,.016,len-.5,5,HZ,.2,false);for(let z=z0+.9;z<z1-.5;z+=.8)bx(cx,y+h-.4,z,.03,.14,.05,MT);
    bx(dx,y+.012,cz,1.7,.016,len-.6,scaleC(S0.floor,.7));for(const s of[-1,1])bx(dx+s*.86,y+.014,cz,.06,.016,len-.6,HZ,.45);
    for(let k=0;k<5;k++){const z=hz+sg*(1.6+k*1.5);if(z<z0+.6||z>z1-.6)continue;for(const s of[-1,1]){bx(dx+s*.3,y+.016,z+sg*.12*0,.5,.016,.08,[.9,.9,.85],.4,cvRy(s*sg*.6));for(const o of[-.12,.12])bx(dx+s*.45+o,y+.016,z+sg*.6,.1,.016,.24,[.5,.52,.5],.1)}}
    // the hull end: the docking collar's frame round the plate, hazard bands, the jump lamps (red until the way is open)
    const fz=hz+sg*.12,dw=(Dr&&Dr.w)||2.4;for(const s of[-1,1]){bx(dx+s*(dw/2+.22),y+1.45,fz,.3,2.9,.2,scaleC(MT,.6));for(let k=0;k<7;k++)bx(dx+s*(dw/2+.22),y+.3+k*.38,fz+sg*.105,.3,.19,.012,k%2?D:HZ,k%2?0:.35);
      g.set(dx+s*(dw/2+.22),y+1.5,fz+sg*.3,qAxis(1,0,0,sg*.25,q0())).cyl(.05,.05,2.2,6,MT)}
    bx(dx,y+2.98,fz,dw+.9,.26,.24,scaleC(MT,.6));bx(dx,y+3.18,fz+sg*.06,.7,.22,.1,D);g.set(dx-.17,y+3.18,fz+sg*.13).sphere(.07,4,6,[1,.25,.2],1);g.set(dx+.17,y+3.18,fz+sg*.13).sphere(.07,4,6,[.1,.3,.12],.1);
    glow.push([dx,y+2.4,hz+sg*1.2,[1,.3,.2],.3,3.2]);
    // the target's side of the plate: its compartment reads lit from the bay once the hole is open
    for(const[d,k,rr]of[[2.2,.75,6],[6.5,.65,7.5],[10.5,.5,7]])glow.push([dx,y+2,hz-sg*d,S0.lightC||[1,.95,.85],k,rr])}
  g.T=null};
{const o=iwBuild;iwBuild=function(P){try{if(typeof IW_ART==='object'&&IW_ART.on&&P.lay&&P.lay.rooms&&!P._bayX&&P.lay.rooms.some(IW_ART.bayIs)){P._bayX=1;const e0=P.extra;P.extra=function(g,gl,glow,fires,K){if(e0)e0.apply(this,arguments);try{IW_ART.bayDressP(P,g,glow,K)}catch(e){lrErr(e)}}}}catch(e){}return o.apply(this,arguments)}}
// ============================================================ the alarm panel and the guard who runs for it (graphics, 7 Dec 2026)
// A wall panel near a door in a compartment: an unlit red button under a cover. Hit, the cover is up, the button flashes and
// a beacon turns over it; hacked or dead it is dark with a blue-grey glyph; when a running alarm is shut off its beacon winds
// down and the compartment's red light fades back. In the owner's style; in a derelict it hangs askew, its cover gone, and
// flickers when it runs; a builders' ruin has none (nothing is drawn there).
// HOOKS for the boarding's logic (nothing here decides anything):
//   H.almP = [{x,z,y,yaw,s,t}]   one per panel: x,z on the wall, yaw the way it faces (into the room), s 'idle' | 'on' |
//        'off' (a running alarm just shut off: winds down, then reads as dead) | 'dead' (hacked or broken), t = W.t when s
//        was set (IW_ART.alarmSet(p,s) does both). A station with .almPanel is read the same way (its .a the wall spot,
//        .alm the state, .almT the time).
//   f.alm = {s,t} on the guard who runs: s 'reel' (the blast has him: the boarding's own stagger is left alone) | 'go' (he
//        recovers: shakes it off, looks for the panel, drops and pushes off (IW_ALM.rally s), then sprints) | 'slap' (at the
//        panel: lunge, palm on the button, sags against the wall). Dropped while 'go', he pitches forward out of his run.
//        The acts can also be set directly on n.fig.act: 'rally', 'sprint', 'slap'.
//   The compartment's red wash follows H.bd.alarm (and stops with H.bd.alarmOff), fading in and out over IW_ALM.fade s.
const IW_ALM={rally:.6,fade:1.5,wind:1.4,h:1.32,beaconY:2.42};
IW_ART.alarmSet=(p,s)=>{if(p&&p.s!==s){p.s=s;p.t=W.t}return p};
function almMesh(S0,wk){const sk=(S0.key||'x')+(wk?'w':''),key='almp2_'+sk;if(MESH[key])return MESH[key];const g=new GB(),B0=GB.prototype.box0||GB.prototype.box,bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(g.set(x,y,z,q),w,h,d,c,em)},
    k=S0.key,MT=S0.metal,TR=S0.trim,D=[.07,.075,.09],HZ=[.95,.72,.1],Y=IW_ALM.h,BY=IW_ALM.beaconY,FR=k==='halcyon'?[.82,.85,.87]:k==='ostrova'?scaleC(TR,1.1):k==='varkesh'?scaleC(MT,.7):scaleC(MT,.85);
  // origin: on the wall at the deck, +z out into the room
  bx(0,Y,.04,.42,.6,.08,FR);bx(0,Y,.085,.34,.5,.02,D);bx(0,Y-.14,.1,.2,.14,.02,[.2,.05,.05]);for(let i=0;i<5;i++)bx(-.14+i*.07,Y+.21,.098,.045,.05,.012,i%2?D:HZ,i%2?0:.3);bx(0,Y+.1,.098,.2,.03,.012,[.75,.72,.6]);bx(0,Y+.05,.098,.14,.02,.012,[.75,.72,.6]);
  bx(.15,(Y+.3+BY)/2,.03,.04,BY-Y-.3,.04,D);bx(0,BY-.08,.1,.3,.06,.24,FR);g.set(0,BY-.02,.14).cyl(.1,.12,.06,8,D);
  if(k==='varkesh'){for(const s of[-1,1]){bx(s*.24,Y,.06,.07,.7,.12,scaleC(MT,.5));bx(s*.12,BY+.1,.14,.02,.24,.02,D)}bx(0,BY+.1,.26,.02,.24,.02,D);bx(0,BY+.1,.02,.02,.24,.02,D);bx(0,BY+.22,.14,.28,.02,.28,D)}
  else if(k==='halcyon'){g.set(0,Y+.33,.06,cvRx(Math.PI/2)).cyl(.2,.2,.06,12,FR);g.set(0,Y-.33,.06,cvRx(Math.PI/2)).cyl(.2,.2,.06,12,FR);g.set(0,BY-.04,.14,null).torus(.14,.012,12,3,S0.acc)}
  else if(k==='ostrova'){bx(0,Y+.4,.05,.26,.2,.06,FR,0,qAxis(0,0,1,Math.PI/4,q0()));for(const s of[-1,1])bx(s*.2,Y,.07,.03,.7,.03,[.62,.48,.22])}
  else{bx(.1,Y-.34,.06,.2,.1,.05,[.42,.3,.2]);for(const[px,py]of[[-.18,.26],[.18,.26],[-.18,-.26],[.18,-.26]])bx(px,Y+py,.085,.03,.03,.02,[.5,.5,.52])}
  if(wk){bx(-.1,Y-.5,.06,.02,.4,.02,[.5,.3,.15],0,qAxis(0,0,1,.3,q0()));bx(.05,Y-.45,.07,.02,.3,.02,D,0,qAxis(0,0,1,-.2,q0()));bx(-.2,.04,.2,.3,.03,.22,scaleC(FR,.6),0,cvRy(.5))}
  g.T=null;return MESH[key]=g.upload()}
// the boarding's own panels (16…r_alarm.js: H.Pl.alarmPanels, one a compartment) with the state kept here from its calls; a
// derelict gets a dead one in each compartment as dressing
IW_ART.alarmPanels=H=>{const L=(H.almP||[]).slice(),P=H.Pl,St=H._almS||(H._almS={});for(const q of(P&&P.alarmPanels)||[]){const a=St[q.room]||(St[q.room]={s:'idle',t:0});L.push({x:q.x,z:q.z,y:(P.rooms[q.room]&&P.rooms[q.room].y)||0,yaw:q.yaw||0,s:a.s,t:a.t})}
  if(P&&P.wk&&!P.wk.ruin&&!(P.alarmPanels&&P.alarmPanels.length)){if(!P._almW){P._almW=[];for(const id of P.ord||[]){const R=P.rooms[id];if(!R)continue;const x=R.x1-1.3,z=R.z0;if((P.props||[]).some(q=>Math.hypot(q.x-x,q.z-z)<1.8)||(P.doors||[]).some(d=>Math.hypot(d.x-x,d.z-z)<1.9))continue;P._almW.push({x,z,y:R.y||0,yaw:0,s:'dead',t:0,broke:1})}}for(const q of P._almW)L.push(q)}
  return L};
IW_ART.alarmFx=(H,ev,info)=>{if(!H||!H.Pl)return;const St=H._almS||(H._almS={}),t=W.t,set=(room,s)=>{const a=St[room]||(St[room]={s:'idle',t:0});if(a.s!==s){a.s=s;a.t=t}};info=info||{};
  if(ev==='pull'){set(info.room,'on');const q=info.panel,B=H.bd;if(q&&B){let best=null,bd=2.2;for(const f of B.foes){if(f.dead||!f.n)continue;const d=Math.hypot(f.x-q.x,f.z-q.z);if(d<bd){bd=d;best=f}}if(best)best.alm={s:'slap',t}}}
  else if(ev==='dead'){const a=St[info.room];set(info.room,a&&a.s==='on'?'off':'dead')}
  else if(ev==='off'){for(const k in St)if(St[k].s==='on')set(k,'off')}};
IW_ART.alarmDraw=(H,rel,t)=>{const P=H.Pl;if(!P||(P.wk&&P.wk.ruin))return;const L=IW_ART.alarmPanels(H);if(!L.length)return;const cube=htUnit('cube'),S0=P.S,wk=!!P.wk,k=S0.key,Y=IW_ALM.h,BY=IW_ALM.beaconY;
  for(const p of L){const y0=p.y||0,sn=Math.sin(p.yaw),cs=Math.cos(p.yaw),at=(a,v,n)=>[p.x+a*cs+n*sn,y0+v,p.z-a*sn+n*cs],age=t-(p.t||0);
    let on=p.s==='on'?1:p.s==='off'?Math.max(0,1-age/IW_ALM.wind):0;const dead=p.s==='dead'||p.s==='off'&&on<=0;if(on&&wk)on*=(Math.sin(t*31)*Math.sin(t*7.3)>-.3)?1:.15;
    qAxis(0,1,0,p.yaw,_bxq);if(wk)qMul(_bxq,qAxis(0,0,1,.14,_bxq3),_bxq);qMul(H.q,_bxq,_bxq2);G.disable(G.BLEND);G.depthMask(true);rel(p.x,y0,p.z,_bxq2,1);drawMesh(almMesh(S0,wk),MM);
    const put=(a,v,n,sx,sy,sz,c,em,al,q)=>{const w=at(a,v,n);rel(w[0],w[1],w[2],q||_bxq2,sx,sy,sz);drawMesh(cube,MM,c,em||ZERO3,al)};
    // the button: dark red; lit and flashing when hit; and its cover, down over it or thrown up
    const fl=on?(.5+.5*Math.sin(t*14))*on:0;_bxc[0]=dead?.1:.32+.68*fl;_bxc[1]=dead?.1:.05+.2*fl;_bxc[2]=dead?.12:.04+.12*fl;put(0,Y-.14,.125,.12,.09,.04,_bxc,fl?_bxc:ZERO3);
    if(!wk){const up=p.s!=='idle';qMul(_bxq,qAxis(1,0,0,up?-2.2:0,_bxq3),_bxq3);qMul(H.q,_bxq3,_bxq3);const w=up?at(0,Y+.02,.2):at(0,Y-.14,.16);rel(w[0],w[1],w[2],_bxq3,.2,.16,.02);drawMesh(cube,MM,[.55,.75,.8])}
    if(p.s==='idle'){const b=(t*.7+p.x)%1<.08?1:.15;put(.12,Y+.1,.1,.025,.025,.012,[.3,.9,.4],[.3*b,.9*b,.4*b])}
    G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
    if(on>0){   // the beacon: its lamp, two beams turning (winding down when shut off), red on the wall and the deck
      const sp=t*7*(p.s==='off'?on:1)+p.x,c=[1,.16,.1];put(0,BY+.08,.14,.13,.16,.13,c,null,on);for(let i=0;i<2;i++){qAxis(0,1,0,sp+i*Math.PI,_bxq3);qMul(H.q,_bxq3,_bxq3);const w=at(0,BY+.08,.14);rel(w[0]+Math.sin(sp+i*Math.PI)*.55,w[1],w[2]+Math.cos(sp+i*Math.PI)*.55,_bxq3,.07,.06,1.1);drawMesh(cube,MM,c,ZERO3,.3*on);rel(w[0]+Math.sin(sp+i*Math.PI)*1.3,w[1],w[2]+Math.cos(sp+i*Math.PI)*1.3,_bxq3,.16,.12,1.6);drawMesh(cube,MM,c,ZERO3,.08*on)}
      const pu=(.5+.5*Math.sin(sp))*on;put(0,Y+.5,.015,1.1,1.5,.012,c,null,.04+.07*pu);put(0,.012,.8,1.4,.012,1.4,c,null,.04+.06*pu)}
    if(dead&&!p.broke){   // the hack's mark: a small glyph where the button's label was, and one slow pip
      const c=[.35,.6,.95],a=.55+.2*Math.sin(t*1.7+p.x);for(const[gx,gy,gw,gh]of[[-.08,.12,.02,.12],[-.05,.17,.06,.02],[-.05,.07,.06,.02],[.08,.12,.02,.12],[.05,.17,.06,.02],[.05,.07,.06,.02]])put(gx,Y+gy-.02,.11,gw,gh,.012,c,null,a);
      qMul(_bxq,qAxis(0,0,1,.7,_bxq3),_bxq3);qMul(H.q,_bxq3,_bxq3);put(0,Y+.1,.112,.02,.2,.012,c,null,a,_bxq3);put(.12,Y-.2,.1,.02,.02,.012,c,null,(t*.5+p.z)%1<.5?.7:.1)}
    G.disable(G.BLEND);G.depthMask(true)}};
// the red wash of a running alarm, eased in and out; and the runner's acts, from f.alm
IW_ART.alarmLight=(H,fl)=>{const B=H.bd;if(!B||typeof IW_ART!=='object'||!IW_ART.on)return;const t=W.t,dt=clamp(t-(H._almT||t),0,.1);H._almT=t;const want=B.alarm&&!B.alarmOff?1:0;H._almK=clamp((H._almK||0)+(want?1:-1)*dt/IW_ALM.fade,0,1);
  // the boarding's runner (f.alrRun: he breaks for the panel at .start): the rally straddles the moment he starts, then the sprint
  for(const f of B.foes||[]){const R=f.alrRun,F=f.n&&f.n.fig;if(!F)continue;if(f.dead){if(f._almGo&&t-f._almGo<.4&&!F._almD){F._almD=1;if(F.variant===undefined)F.variant='fwd';if(F.kdir===undefined)F.kdir=F.an&&F.an.mv!==undefined?F.an.mv:f.yaw}continue}
    if(!R)continue;let down=false;try{down=t>=R.start&&alrDowned(H,f)}catch(e){}if(down)continue;if(t>=R.start-.35&&t<R.start+.25)F.act='rally';else if(t>=R.start+.25){F.act='sprint';f._almGo=t}}
  for(const f of B.foes||[]){const A=f.alm,F=f.n&&f.n.fig;if(!A||!F)continue;if(A.s==='slap'&&t-A.t>1.1){f.alm=null;continue}if(f.dead){if(A.s==='go'&&!F._almD){F._almD=1;if(F.variant===undefined)F.variant='fwd';if(F.kdir===undefined)F.kdir=F.an&&F.an.mv!==undefined?F.an.mv:f.yaw;F.cause=F.cause||'shot'}continue}
    if(A.s==='go')F.act=t-A.t<IW_ALM.rally?'rally':'sprint';else if(A.s==='slap')F.act='slap'}
  if(H._almK>0&&PM.u.uAmb){try{const a=G.getUniform(PM.p,PM.u.uAmb),k=H._almK*(.45+.55*(.5+.5*Math.sin(t*4.4)));G.uniform3f(PM.u.uAmb,a[0]+.34*k,a[1]*(1-.25*k)+.02*k,a[2]*(1-.3*k)+.02*k)}catch(e){}}};
for(const ST of[BD_SHIP,typeof BD_WRK==='object'?BD_WRK:null,typeof BD_DRILL==='object'?BD_DRILL:null]){if(!ST)continue;const o=ST.light;ST.light=function(H,fl){if(o)o.apply(this,arguments);try{IW_ART.alarmLight(H,fl)}catch(e){}};
  const p=ST.def.post;ST.def.post=function(H,rel,t){const r=p?p.apply(this,arguments):undefined;try{if(IW_ART.on)IW_ART.alarmDraw(H,rel,t)}catch(e){lrErr(e)}return r}}
// the runner's poses: rally and slap run from when the act began; the sprint is a hard, low run
let _almF=null;{const o=iwAnim;iwAnim=function(n,F){_almF=F;return o.apply(this,arguments)}}
{const o=iwPose;iwPose=function(act,t,ph){if(act!=='rally'&&act!=='sprint'&&act!=='slap')return o.apply(this,arguments);const S=Math.sin,A=_almF&&_almF.an,u=A&&A.act===act?Math.max(0,t-A.t0):0,sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  if(act==='sprint'){const w=t*13.5+(ph||0),a=S(w),P=o.call(this,'still',t,ph);P.hL=.85*a+.25;P.hR=-.85*a+.25;P.kL=.25+Math.max(0,-S(w+.8))*1.7;P.kR=.25+Math.max(0,S(w+.8))*1.7;P.dy=-.1+.06*Math.abs(Math.cos(w));P.lean=.46;P.tw=.2*a;P.sway=.05*Math.cos(w);
    P.sL=-1.05*a;P.sR=1.05*a;P.eL=1.5;P.eR=1.5;P.aL=P.aR=.16;P.hp=-.34;P.hy=0;return P}
  if(act==='rally'){   // shakes it off (head down, a hand to it), finds the panel (the head comes up and round), drops and drives off the back foot
    const P=o.call(this,'still',t,ph),k1=sm(u/.3),k2=sm((u-.3)/.14),k3=sm((u-.42)/.18);P.lean=.3*(1-k1)+.5*k3;P.dy=-.1*(1-k1)-.28*k3;P.hp=.45*(1-k2)-.3*k3;P.hy=.5*S(u*26)*(1-k1)+.7*k2*(1-k3);P.sR=1.9*(1-k2)+.9*k3;P.eR=2.2*(1-k2)+1.5*k3;P.aR=-.3*(1-k2);P.sL=.3-1.1*k3;P.eL=.8+.7*k3;P.aL=.3*(1-k1)+.15;
    P.hL=.2+.9*k3;P.kL=.5+.9*k3;P.hR=.1-.5*k3;P.kR=.3+.5*k3;P.sway=.12*S(u*9)*(1-k1);P.tw=.3*k2*(1-k3);return P}
  // slap: the lunge, the palm on the button, then against the wall, spent
  const P=o.call(this,'still',t,ph),k1=sm(u/.16),k2=sm((u-.5)/.5);P.lean=.55*k1-.3*k2;P.dy=-.12*k1-.1*k2;P.sR=1.75*k1-.5*k2;P.eR=1.4*(1-k1)+.25*k2;P.aR=-.1;P.sL=-.5*k1+.9*k2;P.eL=.9+.6*k2;P.aL=.25;P.hL=.75*k1-.5*k2;P.kL=.5*k1+.3*k2;P.hR=-.4*k1+.3*k2;P.kR=.25+.3*k2;
  P.hp=-.2*k1+.5*k2+.05*S(u*11)*k2;P.hy=0;P.tw=-.3*k1+.2*k2;return P}}
// ============================================================ lockdown (graphics, 7 Dec 2026): an alarm shuts and locks every door
// A door under lockdown (its gate shut while the alarm runs, or gate.sealed): a red light bar across the lintel on both faces
// with LOCKDOWN on it, the lock lamps on the jambs red, a strobe at each top corner of the frame, hazard bars across the slab.
// Jammed open (gate.jam truthy: a body or a company holds it; the boarding sets it): the two leaves stand well back (about
// 1.6 m clear, plainly a way through), grinding (they shudder), one knocked out of true, amber lamps and an amber lintel
// bar that flickers, sparks off the edges. Lift landings are doors like any other, and the
// lift's own landing lamps go red (16…v_deckart.js reads IW_ART.lockdownOn). Drawn over the boarding's own door slab.
IW_ART.lockFont={L:[4,4,4,4,7],O:[7,5,5,5,7],C:[7,4,4,4,7],K:[5,6,4,6,5],D:[6,5,5,5,6],W:[5,5,7,7,5],N:[7,5,5,5,5]};
IW_ART.lockdownOn=H=>!!(H&&H.bd&&H.bd.alarm&&!H.bd.alarmOff);
// (8 Dec 2026, the user's screenshot of a jammed door) Every shut, sealed or jammed gate is drawn here as two sliding leaves in
// the door's own plane, in the owner's metal with a lit edge strip; the hazard band is on the leaves and moves with them. The
// boarding's stand-in slab is left out for these (it was not turned to a door in a side wall, so it stood out into the room).
// Solid parts are drawn with the room's depth (the site's live pass); only the strobes and the red wash are added in post.
IW_ART.doorGeo=(H,Dr)=>{const ns=Dr.ax==='n'||Dr.ax==='s',yw=ns?0:Math.PI/2,sn=Math.sin(yw),cs=Math.cos(yw),y0=Dr.y||0,w=Dr.w||2.4,top=Math.min(2.7,(Dr.top||2.7)-y0);return{yw,w,top,at:(a,v,n)=>[Dr.x+a*cs+n*sn,y0+v,Dr.z-a*sn+n*cs]}};
IW_ART.doorLeaves=(H,rel,t,skip)=>{const P=H.Pl,B=H.bd;if(!P||!B||!H.gates)return;const cube=htUnit('cube'),lock=IW_ART.lockdownOn(H),S0=P.S,D=[.07,.075,.09],HZ=[.95,.72,.1],lum=(S0.metal[0]+S0.metal[1]+S0.metal[2])/3,LF=scaleC(S0.metal,lum>.5?.78:.9),PN=scaleC(LF,.72),ED=S0.acc||[.8,.5,.2];
  G.disable(G.BLEND);G.depthMask(true);
  for(const Dr of P.doors||[]){const g=Dr.gate&&H.gates[Dr.gate];if(!g||Dr.gate===skip)continue;const jam=!!g.jam;if(g.open&&!jam)continue;if(Math.abs((Dr.y||0)-H.y)>7||Math.hypot(Dr.x-H.x,Dr.z-H.z)>60)continue;
    const Gm=IW_ART.doorGeo(H,Dr),w=Gm.w,top=Gm.top,at=Gm.at,red=!jam&&(g.sealed||g.ld||lock),ld=red||jam&&lock;qAxis(0,1,0,Gm.yw,_bxq);qMul(H.q,_bxq,_bxq2);
    const put=(a,v,n,sx,sy,sz,c,em)=>{const p=at(a,v,n);rel(p[0],p[1],p[2],_bxq2,sx,sy,sz);drawMesh(cube,MM,c,em||ZERO3)};
    // the leaves: shut they meet. Jammed (8 Dec 2026: pilots took a jammed door for a shut one) they stand well back, about
    // 1.6 m clear between them, shuddering; one leaf is knocked out of true (it leans on its outer foot), its edge strips and
    // the lintel's bar flicker amber (no red, no LOCKDOWN on a door you can walk through), sparks off both edges.
    const gap=jam?Math.max(.55,Math.min(.82,w/2-.3))+.02*Math.sin(t*37)*Math.sin(t*5.3):0,lw=w/2-gap,fl=jam?(Math.sin(t*23)*Math.sin(t*7.1)>-.25?1:.12):1;
    for(const s of[-1,1]){const th=jam?(s>0?.06:-.012)+.004*Math.sin(t*41+s):0,a0=s*w/2,cT=Math.cos(th),sT=Math.sin(th);if(th){qAxis(0,0,1,th,_bxq3);qMul(_bxq2,_bxq3,_bxq3)}
      const pl=(a,v,n,sx,sy,sz,c,em)=>{const da=a-a0,p=at(a0+da*cT-v*sT,da*sT+v*cT,n);rel(p[0],p[1],p[2],th?_bxq3:_bxq2,sx,sy,sz);drawMesh(cube,MM,c,em||ZERO3)};
      const cx=s*(gap+lw/2);pl(cx,top/2,0,lw,top,.2,LF);if(jam){_bxc[0]=.5*fl;_bxc[1]=.3*fl;_bxc[2]=.05*fl}pl(s*(gap+.035),top/2,0,.07,top,.23,jam?[.85,.55,.14]:ED,jam?_bxc:red?[.3,.05,.03]:[.1,.08,.03]);
      for(const fc of[-1,1]){const n=fc*.105;pl(cx+s*.02,top*.72,n,Math.max(.06,lw-.22),top*.36,.02,PN);pl(cx+s*.02,.36,n,Math.max(.06,lw-.22),.5,.02,PN);pl(cx,top*.985,n,lw,.04,.02,D);
        // the hazard band, on the leaf
        const nb=Math.max(2,Math.round(lw/.17));for(let k=0;k<nb;k++)pl(s*(gap+(k+.5)*lw/nb),top*.46,n+fc*.006,lw/nb*.62,.24,.02,k%2?D:HZ,k%2?ZERO3:[.22,.15,.02]);
        if(red)pl(cx,top*.46+.19,n+fc*.006,lw-.12,.05,.02,[.6,.12,.09],[.35,.05,.04])}}
    // lock lamps on the jambs, the lintel's bar; under lockdown its stencil
    const lc=jam?((t*4%1)<.5?[1,.7,.2]:[.25,.17,.05]):red?[1,.16,.1]:[1,.7,.2];
    for(const fc of[-1,1]){for(const s of[-1,1])put(s*(w/2+.12),1.4,fc*.26,.13,.14,.16,lc,lc);
      if(jam){   // amber on the lintel: the bar in two halves, one failing, and a lit sill line through the gap (the way is open)
        const bw=Math.min(w*.75,2.8);put(0,top+.12,fc*.3,bw,.26,.06,D);for(const s of[-1,1]){const k=s>0?fl:(.75+.25*Math.sin(t*6));_bxc[0]=k;_bxc[1]=.62*k;_bxc[2]=.12*k;put(s*bw*.25,top+.12,fc*.335,bw*.42,.07,.02,_bxc,_bxc)}
        _bxc[0]=.55;_bxc[1]=.36;_bxc[2]=.07;put(0,.012,fc*.16,gap*2-.1,.012,.05,_bxc,_bxc)}
      else if(ld){put(0,top+.12,fc*.3,Math.min(w*.75,2.8),.26,.06,D);const pu=.55+.45*Math.sin(t*6);_bxc[0]=pu;_bxc[1]=.14*pu;_bxc[2]=.09*pu;put(0,top+.03,fc*.335,Math.min(w*.7,2.6),.035,.02,_bxc,_bxc);
        if(Math.hypot(Dr.x-H.x,Dr.z-H.z)<16){const F=IW_ART.lockFont,px=.034,n=8,x0=-(n*4-1)*px/2;for(let i=0;i<n;i++){const gl=F['LOCKDOWN'[i]];for(let r=0;r<5;r++)for(let c2=0;c2<3;c2++)if(gl[r]>>(2-c2)&1)put(fc*(x0+(i*4+c2+.5)*px),top+.2-r*px,fc*.335,px*.9,px*.9,.012,[1,.3,.22],[1,.3,.22])}}}
      else put(0,top*.985,fc*.12,w*.4,.05,.02,lc,lc)}
    if(jam&&typeof iwFxSparks==='function')for(const s of[-1,1]){const v=top*.3+((t*.7+s)%1)*top*.5,p=at(s*gap-(s>0?v*.06:0),v,0);iwFxSparks(H,rel,p[0],p[1],p[2],t,s>0?5:3)}}};
// added light only (post): the strobes at the frame's corners and the red on the deck, for the door faces you can see
IW_ART.lockdownDraw=(H,rel,t)=>{const P=H.Pl,B=H.bd;if(!P||!B||!H.gates)return;const cube=htUnit('cube'),lock=IW_ART.lockdownOn(H),R=[1,.16,.1];
  for(const Dr of P.doors||[]){const g=Dr.gate&&H.gates[Dr.gate];if(!g||g.jam||g.open||!(g.sealed||g.ld||lock))continue;if(Math.abs((Dr.y||0)-H.y)>6||Math.hypot(Dr.x-H.x,Dr.z-H.z)>45)continue;const Gm=IW_ART.doorGeo(H,Dr),w=Gm.w,top=Gm.top,at=Gm.at;qAxis(0,1,0,Gm.yw,_bxq);qMul(H.q,_bxq,_bxq2);
    const eye=[H.x,(H.y||0)+1.6,H.z],vis={};for(const fc of[-1,1]){let ok=false;try{ok=bdLOS(H,eye,at(0,1.5,fc*.6))||bdLOS(H,eye,at(w*.3,1.5,fc*.6))||bdLOS(H,eye,at(-w*.3,1.5,fc*.6))}catch(e){ok=true}vis[fc]=ok}if(!vis[1]&&!vis[-1])continue;
    const put=(a,v,n,sx,sy,sz,c,em,al)=>{if(n>0&&!vis[1]||n<0&&!vis[-1])return;const p=at(a,v,n);rel(p[0],p[1],p[2],_bxq2,sx,sy,sz);drawMesh(cube,MM,c,em||ZERO3,al)};
    G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);const st=(t*2.4+Dr.x*.1)%1<.12?1:0;for(const fc of[-1,1])for(const s of[-1,1]){put(s*(w/2+.2),top+.12,fc*.27,.14,.14,.1,R,null,.35+.65*st);if(st)put(s*(w/2+.2),top-.4,fc*.26,.7,1.1,.02,R,null,.14)}
    for(const fc of[-1,1])put(0,.012,fc*.9,w+.4,.012,1.4,R,null,.05+.05*Math.sin(t*6));G.disable(G.BLEND);G.depthMask(true)}};
// the live pass: the stand-in slabs are left out (their gates read open for that one draw; the door being cut keeps the stand-in and its cut line), then the leaves
for(const ST of[BD_SHIP,typeof BD_WRK==='object'?BD_WRK:null]){if(!ST)continue;const o=ST.def.live;ST.def.live=function(H,rel,t){if(typeof IW_ART!=='object'||!IW_ART.on||!H||!H.gates||!H.bd)return o?o.apply(this,arguments):undefined;
    const cut=H.bd.cut&&H.bd.cut.id,hid=[];for(const id in H.gates){const g=H.gates[id];if(!g.open&&id!==cut){g.open=true;hid.push(g)}}let r;try{r=o?o.apply(this,arguments):undefined}finally{for(const g of hid)g.open=false}
    try{IW_ART.doorLeaves(H,rel,t,cut)}catch(e){lrErr(e)}return r}}
for(const ST of[BD_SHIP,typeof BD_DRILL==='object'?BD_DRILL:null]){if(!ST)continue;const p=ST.def.post;ST.def.post=function(H,rel,t){const r=p?p.apply(this,arguments):undefined;try{if(IW_ART.on)IW_ART.lockdownDraw(H,rel,t)}catch(e){lrErr(e)}return r}}
