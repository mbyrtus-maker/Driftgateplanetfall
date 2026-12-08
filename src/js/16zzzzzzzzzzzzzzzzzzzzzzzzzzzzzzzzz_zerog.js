//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_zerog.js
// ============================================================ zero-g compartments in breached wrecks (the user, 7 Dec 2026)
// A space wreck (not a ruin) has a compartment or two where the gravity plating is dead (seeded per site). In one:
// - You float. Space pushes you off a wall, the deck or the ceiling when you are within reach of one (along where you look); your
//   suit's small jets (W, A, S, D, along where you look) nudge you, slowly and only up to a drift speed. You bounce off the walls,
//   losing most of your speed. Walking in from a compartment with gravity you lift off; drifting low out through a doorway into
//   gravity you land.
// - Recoil: every shot you fire while floating pushes you back (heavier guns harder).
// - Mag-boots (X): on, you walk the deck as anywhere else, slower (no recoil push, no floating); they only take hold within
//   1.5 m of the deck. Off, you float again.
// - Debris drifts in the room (a few pieces, seeded; where each one is comes from the clock, so co-op pilots see it alike).
// - Everyone else (guards, scavengers, rivals, your soldiers) walks a zero-g deck on mag-boots, slower; scavengers and rivals aboard
//   such a wreck wear zero-g gear (the art's flag). Grenades you throw in zero-g fly straight, with no drop, and bounce off what they hit.
// - Co-op: the rooms and the debris come from the site's seed and the clock, so every pilot has the same; each pilot floats on
//   their own machine (a guest's figure is shown on the deck to the others: the host has its position, not its height).
// UNTUNED: WZ. Hooks for Fable: the plan's P.zg (the zero-g rooms' ids) and P.zgDeb [{room,k,i}] with wzDebAt(H,d,t)
// {x,y,z,rx,ry} for each piece; IW_ART.zgDeb(H,rel,list,t) draws them (stand-in cubes otherwise); H.zg {f (floating),h (height of
// your feet above the deck),vx,vy,vz,mag}; each unit's .zg (on mag-boots in zero-g) and n.zgGear (a scavenger's zero-g suit);
// IW_ART.zgFx(H,ev,info) on 'float' (lift off), 'land', 'push' (off a surface), 'mag' ({on}), 'bump' (a wall).
const WZ={p:.4,max:2,push:3.6,jet:.9,jetMax:2.2,bounce:.35,reach:.8,magR:1.5,magSpd:.6,aiSpd:.65,head:1.85,
  recoil:{carbine:.25,rifle:.35,pistols:.18,shotgun:.9,smg:.2,lmg:.4,emp:.3,def:.3},deb:[3,7],debV:.35,force:0};
// ---- the layout: which compartments are dead (space wrecks only; not stairwells, holes, crawlspaces, slopes or debris lines)
function wzLay(L,t){if(!L||!t||!t.wr)return;const r=wkRng('zg|'+wkTgtKey(t)),C=L.rooms.filter((q,i)=>i>0&&!q.par&&!q.stair&&!q.drop&&!q.crawl&&!q.climb&&!q.vault&&!q.lift);L.zg=[];
  for(const q of C){if(L.zg.length>=WZ.max)break;if(WZ.force||r()<WZ.p){q.zg=1;L.zg.push(q.id)}}}
{const o=wkLay;wkLay=function(t,M){const L=o.apply(this,arguments);try{wzLay(L,t)}catch(e){lrErr(e)}return L}}
// ---- the plan: the rooms, and the drifting debris in them
function wzPlan(P,L){P.zg=(L&&L.zg)||[];P.zgDeb=[];if(!P.zg.length)return;const r=prRng(prHash('zgdeb|'+P.zg.join(',')+'|'+(L.seed||0)+'|'+galSeed()));
  for(const id of P.zg){const R=P.rooms[id];if(!R)continue;const n=WZ.deb[0]+Math.floor(r()*(WZ.deb[1]-WZ.deb[0]+1));
    for(let i=0;i<n;i++){const v=()=>(r()-.5)*2*WZ.debV;P.zgDeb.push({room:id,i,k:['panel','crate','cable','shard','pipe'][Math.floor(r()*5)],x:R.x0+1+r()*(R.x1-R.x0-2),z:R.z0+1+r()*(R.z1-R.z0-2),h:.4+r()*((R.h||3.6)-1),vx:v(),vz:v(),vh:v()*.5,sx:r()*TAU,sy:r()*TAU,w:.3+r()*.6})}}}
{const o=bdShipPlan;bdShipPlan=function(H){const P=o.apply(this,arguments);try{wzPlan(P,P.lay)}catch(e){lrErr(e)}return P}}
// where a piece of debris is at time t: a straight drift folded back at the room's walls (the same on every machine)
function wzFold(p,lo,hi){const s=hi-lo;if(s<=0)return lo;let u=((p-lo)%(2*s)+2*s)%(2*s);return lo+(u>s?2*s-u:u)}
function wzDebAt(H,d,t){const R=H.Pl.rooms[d.room],y0=R.y||0;return{x:wzFold(d.x+d.vx*t,R.x0+.4,R.x1-.4),z:wzFold(d.z+d.vz*t,R.z0+.4,R.z1-.4),y:y0+wzFold(d.h+d.vh*t,.2,(R.h||3.6)-.3),rx:d.sx+t*.3*(1+d.i%3),ry:d.sy+t*.2,w:d.w}}
function wzIn(H,room){return!!(H.Pl&&H.Pl.zg&&H.Pl.zg.includes(room))}
function wzFx(H,ev,info){try{if(typeof IW_ART==='object'&&IW_ART&&IW_ART.zgFx)IW_ART.zgFx(H,ev,info)}catch(e){lrErr(e)}}
function wzS(H){return H.zg||(H.zg={f:0,h:0,vx:0,vy:0,vz:0,mag:0})}
// ---- the pilot
function wzTouch(H){const Z=H.zg,R=H.Pl.rooms[bdRoomAt(H,H.x,H.z)];if(!R)return false;const rc=WZ.reach+LRM.body;return Z.h<WZ.reach||Z.h>(R.h||3.6)-WZ.head-WZ.reach||H.x-R.x0<rc||R.x1-H.x<rc||H.z-R.z0<rc||R.z1-H.z<rc}
function wzPush(H){const Z=wzS(H);if(!Z.f)return false;if(!wzTouch(H)){bdSay(H.bd,'Nothing in reach to push off');return true}const d=bdAim(H);Z.vx=d[0]*WZ.push;Z.vy=d[1]*WZ.push;Z.vz=d[2]*WZ.push;bdSnd('swapIn',.3);wzFx(H,'push',{});return true}
function wzMag(H){const Z=wzS(H);if(Z.mag){Z.mag=0;wzFx(H,'mag',{on:0});if(wzIn(H,bdRoomAt(H,H.x,H.z))&&!Z.f){Z.f=1;Z.vx=Z.vy=Z.vz=0;Z.h=Math.max(Z.h,.05);wzFx(H,'float',{})}bdSay(H.bd,'Mag-boots off');return}
  if(Z.f&&Z.h>WZ.magR){bdSay(H.bd,'Too far from the deck for the mag-boots');return}Z.mag=1;if(Z.f){Z.f=0;Z.vx=Z.vy=Z.vz=0;wzFx(H,'land',{mag:1})}Z.h=0;wzFx(H,'mag',{on:1});bdSay(H.bd,'Mag-boots on')}
// a step of floating: the jets, the drift, the walls; out through a doorway low down into gravity, you land
function wzFloat(H,dt){const Z=H.zg,K=H.keys||{},Pl=H.Pl,room=bdRoomAt(H,H.x,H.z),R=Pl.rooms[room];if(!R)return;dt=Math.min(dt,.1);
  const f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0),s=(K.KeyD?1:0)-(K.KeyA?1:0);if(f||s){const d=bdAim(H),rx=Math.cos(H.yaw),rz=-Math.sin(H.yaw),ax=(d[0]*f+rx*s)*WZ.jet*dt,ay=d[1]*f*WZ.jet*dt,az=(d[2]*f+rz*s)*WZ.jet*dt;
    const sp=Math.hypot(Z.vx,Z.vy,Z.vz),sp2=Math.hypot(Z.vx+ax,Z.vy+ay,Z.vz+az);if(sp2<WZ.jetMax||sp2<sp){Z.vx+=ax;Z.vy+=ay;Z.vz+=az}}
  const b=LRM.body,top=(R.h||3.6)-WZ.head;let bump=0;
  // up and down: the deck and the ceiling
  let nh=Z.h+Z.vy*dt;if(nh<0){nh=0;Z.vy=Math.abs(Z.vy)<.25?0:-Z.vy*WZ.bounce;bump=1}else if(nh>top){nh=Math.max(0,top);Z.vy=-Math.abs(Z.vy)*WZ.bounce;bump=1}Z.h=nh;
  // across: within the zero-g rooms (the floor zones there); low down through a doorway into a room with gravity, you land
  const ok=(x,z)=>{const f0=lrFloorAt(Pl,x,z,R.y||0)||lrFloorAt(Pl,x,z,H.y);if(!f0)return false;if(Z.h<.6&&!lrFreeAt(H,x,z,f0.y))return false;if(wzIn(H,f0.room))return f0;return Z.h<.6?f0:false};
  const nx=H.x+Z.vx*dt,nz=H.z+Z.vz*dt;let g=ok(nx,H.z);if(g){H.x=nx}else{Z.vx=-Z.vx*WZ.bounce;bump=1}g=ok(H.x,nz);if(g){H.z=nz}else{Z.vz=-Z.vz*WZ.bounce;bump=1}
  const f1=lrFloorAt(Pl,H.x,H.z,R.y||0)||lrFloorAt(Pl,H.x,H.z,H.y);if(f1){H.room=f1.room;H.y=f1.y;if(!wzIn(H,f1.room)){Z.f=0;Z.h=0;Z.vx=Z.vy=Z.vz=0;wzFx(H,'land',{});return}}
  if(bump&&Math.hypot(Z.vx,Z.vy,Z.vz)>.6)wzFx(H,'bump',{})}
function wzTick(H,dt){if(!H.bd||!H.Pl||!H.Pl.zg||!H.Pl.zg.length){if(H.zg)H.zg.f=0;return}const Z=wzS(H),room=bdRoomAt(H,H.x,H.z),inZ=wzIn(H,room);
  if(inZ&&!Z.f&&!Z.mag&&!H.lad&&!H.vlt){Z.f=1;Z.h=Math.max(Z.h,.05);const v=H.zgV||[0,0];Z.vx=v[0];Z.vz=v[1];Z.vy=.15;wzFx(H,'float',{})}
  if(!inZ&&Z.f&&Z.h<.6){Z.f=0;Z.h=0}
  if(Z.f&&!H.panel&&!(H.bd&&H.bd.down))wzFloat(H,dt);
  H.trav=Z.f?'float':H.trav==='float'?null:H.trav}
// the pilot's walking is the floating while afloat (the keys are the jets); mag-boots walk slower
{const o=lrTick;lrTick=function(dt){const H=LR;let sv=null;try{if(H&&H.bd&&H.zg&&H.zg.f&&H.keys){sv={};for(const k of['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown']){sv[k]=H.keys[k];H.keys[k]=false}}}catch(e){}
  const x0=H&&H.x,z0=H&&H.z;let r;try{r=o.apply(this,arguments)}finally{if(sv&&LR===H)for(const k in sv)H.keys[k]=sv[k]}
  try{if(LR&&LR===H&&H.bd){if(dt>0)H.zgV=[(H.x-x0)/Math.max(dt,1e-3),(H.z-z0)/Math.max(dt,1e-3)];if(!sv)wzTick(H,dt);else{wzTick(H,dt)}if(H.zg&&H.zg.f)H.ey=(H.ey||0)+H.zg.h}}catch(e){lrErr(e)}return r}}
{const o=bdTick;bdTick=function(H){const r=o.apply(this,arguments);try{if(H&&H.bd&&H.Pl&&H.Pl.zg&&H.Pl.zg.length)wzUnits(H)}catch(e){lrErr(e)}try{if(H&&H.zg&&H.zg.mag&&wzIn(H,bdRoomAt(H,H.x,H.z)))H.spd=(H.spd===undefined?1:H.spd)*WZ.magSpd}catch(e){}return r}}
// everyone else: mag-boots on a zero-g deck (slower), scavengers in zero-g gear
function wzUnits(H){const B=H.bd;for(const u of B.foes.concat(B.allies)){if(!u||u.dead)continue;const z=wzIn(H,bdRoomAt(H,u.x,u.z))?1:0;u.zg=z;if(u.n){u.n.zg=z;if(H.mis&&H.mis.wreck&&B.foes.includes(u)&&u.k!=='robot')u.n.zgGear=1}}}
{const o=bdWalk;bdWalk=function(H,u,x,z,spd,dt,thru){return o.call(this,H,u,x,z,u&&u.zg?spd*WZ.aiSpd:spd,dt,thru)}}
// recoil: a shot fired afloat pushes you back along your aim
{const o=bdShoot;bdShoot=function(H){const r=o.apply(this,arguments);try{const Z=H.zg;if(Z&&Z.f){const k=WZ.recoil[H.bd.wpn]||WZ.recoil.def,d=bdAim(H);Z.vx-=d[0]*k;Z.vy-=d[1]*k;Z.vz-=d[2]*k}}catch(e){lrErr(e)}return r}}
// grenades thrown in zero-g: no drop and no lob; straight, bouncing off what they hit, until the fuse
{const o=bdThrowPath;bdThrowPath=function(H){if(!(H.zg&&H.zg.f)&&!wzIn(H,bdRoomAt(H,H.x,H.z)))return o.apply(this,arguments);const K=BRD.gren,e=bdEye(H),d=bdAim(H),pts=[];let x=e[0]+d[0]*.4,y=e[1]-.15,z=e[2]+d[2]*.4,vx=d[0]*K.spd,vy=d[1]*K.spd,vz=d[2]*K.spd,tt=0;const dt=.04;pts.push([x,y,z,0]);
  for(let i=0;i<Math.ceil(K.fuse/dt)+5;i++){tt+=dt;let nx=x+vx*dt,ny=y+vy*dt,nz=z+vz*dt;const fl=bdFY0(H,nx,nz)+.08;if(ny<=fl){vy=Math.abs(vy)*.6;ny=fl}
    if(bdBlocked(H,nx,ny,nz)){if(bdBlocked(H,nx,ny,z))vx=-vx*.6;if(bdBlocked(H,x,ny,nz))vz=-vz*.6;if(bdBlocked(H,x,ny,z))vy=-vy*.6;nx=x;ny=y;nz=z}x=nx;y=ny;z=nz;pts.push([x,y,z,tt])}return pts}}
// ---- the keys: Space pushes off (afloat), X the mag-boots
for(const ST of[BD_WRK,BD_SHIP]){const d=ST.def,o=d.onKey;d.onKey=function(H,c){try{if(H.bd&&!H.bd.down&&H.Pl&&H.Pl.zg&&H.Pl.zg.length){if(c==='KeyX'){wzMag(H);return}if(c==='Space'&&H.zg&&H.zg.f){wzPush(H);return}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// ---- the HUD line, and the debris (Fable's, or stand-in cubes)
for(const ST of[BD_WRK,BD_SHIP]){const d=ST.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o.apply(this,arguments);try{if(H.panel||!H.Pl||!H.Pl.zg||!H.Pl.zg.length)return r;const Z=H.zg,inZ=wzIn(H,bdRoomAt(H,H.x,H.z));if(!inZ&&!(Z&&Z.f))return r;
    const m=Z&&Z.mag?'ZERO-G · MAG-BOOTS ON · X to float':Z&&Z.f?`ZERO-G · ${wzTouch(H)?'SPACE push off · ':''}W A S D jets · X mag-boots`:'ZERO-G';c.textAlign='center';c.font=`600 13px ${SF}`;c.fillStyle='#9fd8ff';c.fillText(m,VW/2,VH*.66)}catch(e){}return r}}
for(const ST of[BD_WRK,BD_SHIP]){const d=ST.def,o=d.live;d.live=function(H,rel,t){const r=o?o.apply(this,arguments):undefined;try{const L=H.Pl&&H.Pl.zgDeb;if(L&&L.length){const tt=W.t;if(typeof IW_ART==='object'&&IW_ART.on&&IW_ART.zgDeb){if(IW_ART.zgDeb(H,rel,L,tt))return r}
      const cube=htUnit('cube');for(const q of L){const p=wzDebAt(H,q,tt);rel(p.x,p.y,p.z,H.q,p.w,p.w*.35,p.w*.7);drawMesh(cube,MM,[.34,.35,.37])}}}catch(e){lrErr(e)}return r}}
// ---- the playtest menu: a wreck with its zero-g compartments, standing at the edge of one
if(typeof PT_J!=='undefined')PT_J.push(['zerog','Ruins and wrecks','Zero-g: a breached wreck\'s dead compartment','float (Space pushes off a wall, W A S D the suit jets), recoil pushes you back, debris drifts; X: mag-boots',()=>{WZ.force=1;let m;try{m=ptWreck(2,false)}finally{WZ.force=0}if(m)return m;const H=LR;if(!H||!H.Pl||!H.Pl.zg||!H.Pl.zg.length)return'This wreck has no zero-g compartment.';
  for(const k in H.gates||{})H.gates[k].open=true;H.Pl._nav=null;const R=H.Pl.rooms[H.Pl.zg[0]];H.x=(R.x0+R.x1)/2;H.z=(R.z0+R.z1)/2;H.y=R.y||0;H.room=H.Pl.zg[0];return''}]);
