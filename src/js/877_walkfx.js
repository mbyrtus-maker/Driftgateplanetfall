// ---- Walk visuals (graphics, 9 Dec 2026): PROTOTYPE, awaiting the user's review. A polish pass on every on-foot place
// (the Lair, Depots and Stations, power stations and freeports, colony streets, boarding decks, the hotel). Nothing here
// touches where you stand, what blocks you, a store or a message: it changes only how the frame is lit and where the eye sits.
//  - the grade: the mesh shader's walk uniforms (12_render.js: uHS, uHG, uUp, uKey, uRoll, uFog, uFogD) are set round the
//    room's drawing and put back to zero after it, so flight draws exactly as before
//  - contact shadows: soft dark patches under people, robots, ships on their cradles and every solid prop, multiplied in
//  - the eye: it follows your feet with a short lag (an eased start and stop), the head bob fades in and out, a slight lean
//    on a sidestep, a little more field of view at a run
//  - a short fade up from black when a walk starts or ends, on a tram ride, and between the hotel and the street
// WKFX.on=false turns the whole pass off (the frame is then drawn as it was).
const WKFX={on:true,
  // ambient: added to 1 on faces that look up (sky) and down (ground); the key light's gain; the highlight knee (0 off)
  sky:[-.16,-.13,-.07],ground:[-.34,-.38,-.44],key:1.5,roll:.72,
  // under the open sky (colony streets): the sun is already strong there
  skyOut:[-.24,-.2,-.1],groundOut:[-.42,-.44,-.46],keyOut:.3,rollOut:.66,
  // haze: per metre and the most it hides, indoors and out; how much of the lamp colour tints it indoors; dark sites (wrecks)
  fogIn:.015,fogInMax:.52,fogOut:.0034,fogOutMax:.62,fogLamp:.3,fogLum:.68,fogDark:.3,
  // shadows: darkness under props, people, robots and hulls; the soft edge (m); how fast they fade with distance (per metre)
  sh:{on:true,prop:.46,person:.52,bot:.4,hull:.55,soft:.38,fade:.028,max:14},
  // the eye: lag (s), bob gain, sway (m), lean (rad at walking pace), run FOV lift (degrees), the jump that snaps (m)
  cam:{lag:.06,bob:1,run:1.4,sway:.011,lean:.02,fov:5,snap:1.6},
  // the fade up from black (ms)
  fade:420};
const WKFS={H:null,f:[0,0,0],d:0,a:0,o:0,t:0,rm:null,n:-1,mesh:null,blob:null,up:{x:0,y:1,z:0}};
function wkStyleFog(H){const Pl=H.Pl,S0=Pl&&Pl.S,w=S0&&S0.wall||[.24,.26,.3],l=S0&&S0.lightC||[.85,.92,1];let k=WKFX.fogLum;try{if(typeof BD_WRK!=='undefined'&&H.site===BD_WRK)k=WKFX.fogDark}catch(e){}
  return[(w[0]*(1-WKFX.fogLamp)+l[0]*WKFX.fogLamp)*k,(w[1]*(1-WKFX.fogLamp)+l[1]*WKFX.fogLamp)*k,(w[2]*(1-WKFX.fogLamp)+l[2]*WKFX.fogLamp)*k]}
function wkFogU(){G.uniform4f(PM.u.uFog,WKFS.f[0],WKFS.f[1],WKFS.f[2],WKFS.a);G.uniform1f(PM.u.uFogD,WKFS.d)}
// the grade for this frame: by the room you stand in (under the sky or under a roof), eased as you pass a door
function wkGradeOn(H,hotel){if(!WKFX.on||!PM.u.uFog)return;const now=performance.now(),dt=clamp((now-WKFS.t)/1000,0,.1);WKFS.t=now;
  let out=0,fc;if(hotel){const Lk=W.pfLook,h=Lk&&Lk.hor||[.4,.44,.5];fc=[h[0]*.5+.06,h[1]*.5+.06,h[2]*.5+.07]}
  else{const R=H.Pl&&H.Pl.rooms&&H.Pl.rooms[H.room];out=R&&R.sky?1:0;if(out){const Lk=W.pfLook;fc=Lk&&Lk.hor?Lk.hor:[.5,.55,.62]}else fc=wkStyleFog(H)}
  const k=WKFS.H===H?Math.min(1,dt*3.5):1;WKFS.H=H;WKFS.o+=(out-WKFS.o)*k;for(let i=0;i<3;i++)WKFS.f[i]+=(fc[i]-WKFS.f[i])*k;
  const o=WKFS.o,m=(a,b)=>a+(b-a)*o;WKFS.d=hotel?WKFX.fogIn*.6:m(WKFX.fogIn,WKFX.fogOut);WKFS.a=hotel?WKFX.fogInMax*.6:m(WKFX.fogInMax,WKFX.fogOutMax);
  qRot(H.q,0,1,0,WKFS.up);G.useProgram(PM.p);G.uniform3f(PM.u.uUp,WKFS.up.x,WKFS.up.y,WKFS.up.z);
  G.uniform3f(PM.u.uHS,m(WKFX.sky[0],WKFX.skyOut[0]),m(WKFX.sky[1],WKFX.skyOut[1]),m(WKFX.sky[2],WKFX.skyOut[2]));
  G.uniform3f(PM.u.uHG,m(WKFX.ground[0],WKFX.groundOut[0]),m(WKFX.ground[1],WKFX.groundOut[1]),m(WKFX.ground[2],WKFX.groundOut[2]));
  G.uniform1f(PM.u.uKey,hotel?WKFX.keyOut:m(WKFX.key,WKFX.keyOut));G.uniform1f(PM.u.uRoll,m(WKFX.roll,WKFX.rollOut));wkFogU()}
function wkGradeOff(){try{if(!PM.u.uFog)return;G.useProgram(PM.p);G.uniform3f(PM.u.uHS,0,0,0);G.uniform3f(PM.u.uHG,0,0,0);G.uniform1f(PM.u.uKey,0);G.uniform1f(PM.u.uRoll,0);G.uniform4f(PM.u.uFog,0,0,0,0)}catch(e){}}
{const o=lrDrawRoom;lrDrawRoom=function(){try{wkGradeOn(LR,false)}catch(e){}try{return o.apply(this,arguments)}finally{wkGradeOff()}}}
{const o=htDrawRoom;htDrawRoom=function(){try{wkGradeOn(HT,true)}catch(e){}try{return o.apply(this,arguments)}finally{wkGradeOff()}}}
// ---- contact shadows. The meshes are unlit greys (0 at the heart, 1 at the rim) drawn with a multiply blend; the tint
// and the added light set how dark the heart is (1-k), and a white haze fades them out with distance
function wkShV(d,x,y,z,c){d.push(x,y,z,0,1,0,c,c,c,1)}
function wkShMesh(d){const arr=new Float32Array(d),buf=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,buf);G.bufferData(G.ARRAY_BUFFER,arr,G.STATIC_DRAW);curMesh=null;return{buf,n:arr.length/10,mode:G.TRIANGLES}}
function wkBlob(){if(WKFS.blob)return WKFS.blob;const d=[],N=20,R=[[0,0],[.45,.12],[.75,.6],[1,1]];
  for(let i=0;i<N;i++){const a0=i/N*TAU,a1=(i+1)/N*TAU,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
    for(let j=0;j<3;j++){const A=R[j],B=R[j+1];if(j)(wkShV(d,c0*A[0],0,s0*A[0],A[1]),wkShV(d,c1*B[0],0,s1*B[0],B[1]),wkShV(d,c1*A[0],0,s1*A[0],A[1]));wkShV(d,c0*A[0],0,s0*A[0],A[1]);wkShV(d,c0*B[0],0,s0*B[0],B[1]);wkShV(d,c1*B[0],0,s1*B[0],B[1])}}
  return WKFS.blob=wkShMesh(d)}
// every solid on the floor: a dark rectangle under it with a soft skirt (rebuilt when the room or its solids change)
function wkPropShadows(H){const Pl=H.Pl,sol=Pl&&Pl.sol||[];if(WKFS.rm===H.rm&&WKFS.n===sol.length)return WKFS.mesh;if(WKFS.mesh)try{G.deleteBuffer(WKFS.mesh.buf)}catch(e){}WKFS.rm=H.rm;WKFS.n=sol.length;WKFS.mesh=null;
  const d=[],sk=WKFX.sh.soft,M=WKFX.sh.max;for(const s of sol){const hw=s[2],hd=s[3];if(!(hw>0&&hd>0)||hw>M||hd>M)continue;const x=s[0],z=s[1],y=(s[4]||0)+.022,k=Math.min(sk,.1+Math.min(hw,hd)*.9),c=Math.min(hw,hd)<.14?.45:.08;
    const I=[[x-hw,z-hd],[x+hw,z-hd],[x+hw,z+hd],[x-hw,z+hd]],Nn=[[0,-1],[1,0],[0,1],[-1,0]];
    wkShV(d,I[0][0],y,I[0][1],c);wkShV(d,I[2][0],y,I[2][1],c);wkShV(d,I[1][0],y,I[1][1],c);wkShV(d,I[0][0],y,I[0][1],c);wkShV(d,I[3][0],y,I[3][1],c);wkShV(d,I[2][0],y,I[2][1],c);
    // the skirt: a strip along each side, a quarter fan round each corner (so the soft edge has no spikes)
    for(let i=0;i<4;i++){const j=(i+1)%4,n=Nn[i],A=I[i],B=I[j];wkShV(d,A[0],y,A[1],c);wkShV(d,A[0]+n[0]*k,y,A[1]+n[1]*k,1);wkShV(d,B[0]+n[0]*k,y,B[1]+n[1]*k,1);wkShV(d,A[0],y,A[1],c);wkShV(d,B[0]+n[0]*k,y,B[1]+n[1]*k,1);wkShV(d,B[0],y,B[1],c);
      const a0=Math.atan2(Nn[(i+3)%4][1],Nn[(i+3)%4][0]);for(let q=0;q<4;q++){const u0=a0+q*Math.PI/8,u1=a0+(q+1)*Math.PI/8;wkShV(d,A[0],y,A[1],c);wkShV(d,A[0]+Math.cos(u0)*k,y,A[1]+Math.sin(u0)*k,1);wkShV(d,A[0]+Math.cos(u1)*k,y,A[1]+Math.sin(u1)*k,1)}}}
  if(d.length)WKFS.mesh=wkShMesh(d);return WKFS.mesh}
const _wkT=new Float32Array(3),_wkE=new Float32Array(3);
function wkShK(k){_wkT[0]=_wkT[1]=_wkT[2]=k;_wkE[0]=_wkE[1]=_wkE[2]=1-k}
function wkShadows(H,rel){const C=WKFX.sh;if(!WKFX.on||!C.on||!PM.u.uFog||!H.Pl)return;
  G.enable(G.BLEND);G.blendFunc(G.DST_COLOR,G.ZERO);G.depthMask(false);G.enable(G.POLYGON_OFFSET_FILL);G.polygonOffset(-1,-2);G.uniform4f(PM.u.uFog,1,1,1,1);G.uniform1f(PM.u.uFogD,C.fade);
  try{const pm=wkPropShadows(H);if(pm){wkShK(C.prop);rel(0,0,0);drawMesh(pm,MM,_wkT,_wkE)}
    const b=wkBlob();
    // the hulls on their cradles
    wkShK(C.hull);const hull=(sp,h)=>{if(!sp||!h)return;const w=(h.lw||h.hw||2)*1.15+.6,l=(h.ll||h.hl||4)*1.1+.6;rel(sp.x,(sp.y||0)+.03,sp.z,H.q,w,1,l);drawMesh(b,MM,_wkT,_wkE)};
    if(H.site){if(H.site.hulls)for(const e of H.site.hulls(H))hull(e.sp,e.h)}else{hull(H.Pl.ship,H.me);if(H.Pl.berth)hull(H.Pl.berth,H.bs)}
    // people (where iwPeople put them this frame), then the robots (where iwBots put them)
    wkShK(C.person);const L=H.Pl.npc||[],Gs=H.guests||[];for(let i=0,n=L.length+Gs.length;i<n;i++){const p=i<L.length?L[i]:Gs[i-L.length];if(p._x===undefined)continue;const dx=p._x-H.x,dz=p._z-H.z;if(dx*dx+dz*dz>2500||Math.abs((p._y||0)-H.y)>9)continue;
      const r=p.fall||(p.fig&&(p.fig.act==='die'||p.fig.act==='knockdown'))?.8:.46;rel(p._x,(p._y||0)+.026,p._z,H.q,r,1,r);drawMesh(b,MM,_wkT,_wkE)}
    for(const q of H.bots||[]){if(q._sx===undefined||q._st!==W.t)continue;const hgt=Math.max(0,q._sy-q.y),kk=C.bot/(1+hgt*.45),r=(q.kind?.5:.42)+hgt*.08;wkShK(kk);rel(q._sx,q.y+.026,q._sz,H.q,r,1,r);drawMesh(b,MM,_wkT,_wkE)}
  }finally{G.disable(G.POLYGON_OFFSET_FILL);G.disable(G.BLEND);G.depthMask(true);wkFogU()}}
// ---- the eye. cam has just been put at your eyes by the walk; here it lags a little behind your feet, bobs only while
// you move, leans on a sidestep and widens at a run
const WKEYE={H:null,x:0,y:0,z:0,px:0,pz:0,sp:0,lat:0,bobA:0,roll:0,fov:0,key:'',first:true};
const _wkv={x:0,y:0,z:0},_wkq={x:0,y:0,z:0,w:1},_wkq2={x:0,y:0,z:0,w:1};
function wkCam(dt){const H=LR||HT;
  // the cut: a new walk, the end of one, another district by tram
  {const key=H?(LR?'L':'H')+(H._wkId||(H._wkId=1+Math.random()))+':'+(H.dist||''):'';if(key!==WKEYE.key){if(!WKEYE.first||key)wkDip();WKEYE.key=key}WKEYE.first=false}
  if(!H||!W||!WKFX.on){WKEYE.H=null;return}const C=WKFX.cam;dt=clamp(dt||0,.001,.1);
  const walk=H.mode==='walk',jump=WKEYE.H!==H||!walk||H.x>1e8||hyp(H.x-WKEYE.px,H.z-WKEYE.pz)>C.snap||Math.abs(H.y-WKEYE.y)>2.5;
  if(jump){WKEYE.H=H;WKEYE.x=H.x;WKEYE.y=H.y;WKEYE.z=H.z;WKEYE.px=H.x;WKEYE.pz=H.z;WKEYE.sp=0;WKEYE.lat=0;WKEYE.bobA=0;if(!walk){WKEYE.roll=0;WKEYE.fov=0;return}}
  const vx=(H.x-WKEYE.px)/dt,vz=(H.z-WKEYE.pz)/dt,sp=hyp(vx,vz),sy=Math.sin(H.yaw),cy=Math.cos(H.yaw),lat=-cy*vx+sy*vz;WKEYE.px=H.x;WKEYE.pz=H.z;
  const e=Math.min(1,dt*9);WKEYE.sp+=(sp-WKEYE.sp)*e;WKEYE.lat+=(lat-WKEYE.lat)*e;
  const fight=!!(H.bd||(H.site&&H.site.def&&H.site.def.combat)),lag=fight?0:C.lag,kf=lag>0?1-Math.exp(-dt/lag):1;WKEYE.x+=(H.x-WKEYE.x)*kf;WKEYE.z+=(H.z-WKEYE.z)*kf;WKEYE.y+=(H.y-WKEYE.y)*(lag>0?1-Math.exp(-dt/(lag*1.3)):1);
  const base=(HT===H&&!LR?HTL.walk:LRM.walk),run=clamp((WKEYE.sp-base*1.12)/(base*.25),0,1);WKEYE.bobA+=((WKEYE.sp>.5?1:0)-WKEYE.bobA)*Math.min(1,dt*(WKEYE.sp>.5?7:5));
  const bob=H.bob||0,ba=WKEYE.bobA*C.bob*(1+(C.run-1)*run),sw=Math.cos(bob*.5)*C.sway*ba;
  qRot(H.q,WKEYE.x-H.x-cy*sw,WKEYE.y-H.y+Math.sin(bob)*.025*(ba-1),WKEYE.z-H.z+sy*sw,_wkv);cam.x+=_wkv.x;cam.y+=_wkv.y;cam.z+=_wkv.z;
  WKEYE.roll+=(clamp(-WKEYE.lat/base,-1.6,1.6)*C.lean-WKEYE.roll)*Math.min(1,dt*7);if(Math.abs(WKEYE.roll)>1e-4){qMul(cam.q,qAxis(0,0,1,WKEYE.roll,_wkq),_wkq2);cam.q.x=_wkq2.x;cam.q.y=_wkq2.y;cam.q.z=_wkq2.z;cam.q.w=_wkq2.w}
  WKEYE.fov+=(C.fov*run-WKEYE.fov)*Math.min(1,dt*5);cam.fov+=WKEYE.fov}
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{wkCam(dt)}catch(e){}return r}}
// ---- the fade up from black on a cut (an overlay over the 3D view only; nothing waits for it)
function wkDip(){try{if(!WKFX.on||!WKFX.fade)return;if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;let el=document.getElementById('wkFade');
    if(!el){const f=$('fade');if(!f||!f.parentNode)return;el=document.createElement('div');el.id='wkFade';el.style.cssText='position:absolute;inset:0;background:#000;opacity:0;pointer-events:none';f.parentNode.insertBefore(el,f.nextSibling)}
    el.style.transition='none';el.style.opacity=1;void el.offsetWidth;el.style.transition=`opacity ${WKFX.fade}ms ease-out`;el.style.opacity=0}catch(e){}}
