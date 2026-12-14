// ============================================================ the corvette's Weapons Bay guns: each its own look and sound, live turrets (Matt, 14 Dec 2026; persistent galaxy only)
// Matt, of the guns in his corvette's Weapons Bays (the gunner seats he can man): "There's no visual or sound difference between
// the guns in the weapons bay and the guns don't move visually as I am. Flak isn't exploding, main guns don't sound powerful etc."
// What was wrong:
//  - In a gunner's seat, cvSeatFire (571_cvcrew.js) knew only the cannon, the laser and point defence: the flak battery and the
//    main battery fired the cannon's ordinary round at the cannon's rate. Flak never burst, the main battery never fired.
//  - An AI gunner's flak burst (flakBurst, 670_capup.js) drew its explosion only on the screen that ran it (the server), and only
//    near the server's own pilot: a guest never saw a burst, from a corvette or a capital ship.
//  - Every gun played the same small kinetic or laser click; the main battery played the cannon's.
//  - The Weapons Bay pod's turret is part of the hull's mesh, so it never turned.
// Now (display and sound, plus the two seat guns that did not work):
//  - Each gun has its own muzzle flash, round, impact and sound. Cannon: a heavy tracer slug, a flash with a cone, a deep crack,
//    a burst of sparks where it lands. Point defence machine gun: a stream of thin tracers and a quick rattle. Laser: a thick
//    pulsing beam and a sweeping zap. Point defence laser: a thin needle beam and a high snap. Flak: a shell you can see, fired
//    with a hollow thump, that bursts in the air (proximity fuse, or at its target's range) with the gas-coloured flak burst and a
//    crump. Main battery: a long capital shell, a big flash and smoke at the muzzle, a ground-shaking boom, a shake of your own
//    ship, and a big blast where it lands.
//  - Flak is a real shell now, from an AI gunner or from you in the seat: it flies (1,400 m/s) and bursts at the lead point, or
//    early when a hostile small craft passes within 55 m of it; the burst hurts hostile small craft within 120 m (CUP.flak: 70
//    each, one every 2 s), as before. From the seat it bursts at the range of the hostile nearest your sight line, or at 1.5 km.
//  - The main battery fires from the seat: 300 a hit (the side's damage trait), one every 7 s, the battery's shell along your
//    aim, as the battery does (BATT).
//  - The server sends every corvette gun shot, beam, flak shell and burst (capital ships' flak bursts too) to the pilots in that
//    system, tagged with its gun, so each pilot sees and hears it; the shots that pilot fired from a seat are not drawn twice.
//  - Each Weapons Bay's turret (the pod's own turret, taken off the static hull) turns on its socket: to your aim while you sit
//    in its seat, to where its gunner last fired, back to rest after 2.5 s. A main battery turret trains on your aim the same way.
// Nothing changes what a gun hits or when, except: flak's damage now lands when its shell bursts (about a second later), and
// the two seat guns above now fire as their guns do.
const CVGN={rest:2.5,slew:3.2,fuseR:55,flash:{cannon:.09,pdg:.05,laser:.12,pdl:.06,flak:.14,mbc:.4},snd:{},fid:0,cur:null,err:0,big:3};
SHOT_STY.cvcan=[32,4.6];SHOT_STY.cvpd=[13,1.45];
function cvgnErr(e){if(!CVGN.err++)console.error(e)}
function cvgnId(e){return!e?0:e.isPlayer?'p_'+NET.me:e.id}
function cvgnEv(a){if(!NET.host||!W)return;const q=W.netEv||(W.netEv=[]);if(q.length<500)q.push(a)}
const _cgv={x:0,y:0,z:0},_cgq=q0(),_cgq2=q0(),_cgMM=new Float32Array(16);

// ---- sounds: one per gun, from the game's own synth and clips (thump, rumble, hiss, smp), each rate-limited
function cvgnOk(k,gap){if(MUTE||!AU||!AU.ctx)return false;const n=AU.ctx.currentTime;if(n-(CVGN.snd[k]||-9)<gap)return false;CVGN.snd[k]=n;return true}
const CVGN_SND={
  cannon(v){if(!cvgnOk('cannon',.07))return;if(!smp(['tur1','tur2'],.34*v,.78))rumble(420,.12,.12*v);thump(118,34,.26,.2*v);thump(260,90,.05,.07*v,'square');rumble(900,.08,.05*v,1.4,300)},
  pdg(v){if(!cvgnOk('pdg',.075))return;if(!smp(['kin1','kin2','kin3'],.15*v,1.55,0,.12))thump(240,120,.035,.05*v,'square');thump(180,95,.04,.05*v,'square');rumble(2200,.035,.035*v,2,900)},
  laser(v){if(!cvgnOk('laser',.12))return;smp(['npc1','npc2','npc3'],.22*v,.62);thump(1100,160,.32,.07*v,'sawtooth');thump(70,48,.25,.08*v,'sine');hiss(.18,.012*v)},
  pdl(v){if(!cvgnOk('pdl',.08))return;smp(['npc1','npc2','npc3'],.12*v,1.45,0,.1);thump(2200,900,.07,.035*v,'triangle')},
  flak(v){if(!cvgnOk('flak',.1))return;thump(150,52,.22,.17*v,'triangle');rumble(620,.16,.12*v,1,160);smp('clk1',.08*v,1.6,0,.05)},
  burst(v){if(!cvgnOk('burst',.06))return;if(!smp(['ex2','ex3','ex1'],.36*v,1.3,0,.1))rumble(1200,.25,.2*v,1,240);thump(130,38,.32,.2*v);hiss(.22,.03*v)},
  mbc(v){if(!cvgnOk('mbc',.25))return;if(smp('lance',.42*v,.42))smp(['sub1','sub2'],1.1*v,.75);else rumble(150,1.4,.42*v,.8,38);smp('exB',.32*v,.6,.02,.04);thump(52,16,1.7,.42*v);thump(140,40,.35,.18*v,'triangle');rumble(260,1.6,.3*v,.7,40)}};
function cvgnSnd(k,v){try{if(v>.02&&CVGN_SND[k])CVGN_SND[k](Math.min(1.2,v))}catch(e){}}
// while a gun fires through the old code, its old click is silenced (the gun's own sound plays instead)
function cvgnHush(fn){const a=SFX.kinetic,b=SFX.laserNpc;SFX.kinetic=()=>{};SFX.laserNpc=()=>{};try{return fn()}finally{SFX.kinetic=a;SFX.laserNpc=b}}

// ---- the look: muzzle flashes, beams, flak shells and impacts (lists on the world; drawn in their own additive pass)
function cvgnL(k){return W[k]||(W[k]=[])}
function cvgnFlash(k,x,y,z,dx,dy,dz,col){if(!W||MUTE&&NET.host)return;const L=cvgnL('cvgM');if(L.length>80)L.shift();L.push({k,x,y,z,dx,dy,dz,c:rgb(col||'#ffd9a0'),t:W.t,T:CVGN.flash[k]||.08});
  if(k==='mbc'){for(let i=0;i<10;i++){const d=rdir(),v=rnd(30,120);W.fx.push({x:x+dx*10,y:y+dy*10,z:z+dz*10,vx:d.x*v+dx*rnd(60,220),vy:d.y*v+dy*rnd(60,220),vz:d.z*v+dz*rnd(60,220),life:rnd(.3,.8),max:.8,c:[1,.75,.4],sz:rnd(4,9)})}
    try{const p=W.player;if(p&&(Math.hypot(p.x-x,p.y-y,p.z-z)<p.st.radius*3))W.shake=Math.max(W.shake||0,.5)}catch(e){}}
  else if(k==='cannon'||k==='flak')fxSpark({x:x+dx*6,y:y+dy*6,z:z+dz*6},k==='flak'?'#ffb070':'#ffd9a0',k==='flak'?3:2)}
function cvgnImpact(k,x,y,z,col){if(!W||MUTE&&NET.host)return;const L=cvgnL('cvgI');if(L.length>60)L.shift();L.push({k,x,y,z,c:rgb(col||'#ffd9a0'),t:W.t,T:k==='mbc'?.6:k==='cannon'?.22:.1});
  const P={x,y,z};if(k==='cannon'){fxSpark(P,'#ffc890',6);fxSpark(P,col||'#ffffff',2)}else if(k==='pdg')fxSpark(P,'#fff0c0',2);else if(k==='mbc'){fxSpark(P,'#ffe0b0',14);W.fx.push({x,y,z,vx:0,vy:0,vz:0,life:.5,max:.5,c:[1,.8,.5],sz:70,flash:true})}}
function cvgnBeam(k,src,ox,oy,oz,x,y,z,col){if(!W)return;const L=cvgnL('cvgB');L.push({k,src,ox,oy,oz,x,y,z,c:rgb(col||'#ffffff'),t:W.t,T:k==='laser'?.16:k==='pdl'?.08:.06,ph:Math.random()*9})}
function cvgnTick(dt){if(!W)return;const t=W.t;
  for(const k of['cvgM','cvgI','cvgB']){const L=W[k];if(!L||!L.length)continue;for(let i=L.length-1;i>=0;i--)if(t-L[i].t>L[i].T)L.splice(i,1)}
  const F=W.cvgF;if(F&&F.length)for(let i=F.length-1;i>=0;i--){const s=F[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.fuse-=dt;
    if(NET.cl||s.ghost){if(s.fuse<-.6)F.splice(i,1);continue}
    let pop=s.fuse<=0;if(!pop)for(const o of W.ents){if(!cvgnFlakFoe(s,o))continue;const d=hyp(o.x-s.x,o.y-s.y,o.z-s.z);if(d<CVGN.fuseR+o.st.radius){pop=true;break}}
    if(pop){F.splice(i,1);cvgnBurst(s)}}}
function cvgnDraw(){if(!W||!G)return;const M=W.cvgM,I=W.cvgI,B=W.cvgB,F=W.cvgF;if(!(M&&M.length||I&&I.length||B&&B.length||F&&F.length))return;
  G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL);G.depthMask(false);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);const t=W.t,WH=[1,1,1];
  for(const f of M||[]){const a=1-(t-f.t)/f.T;if(a<=0)continue;const s=f.k==='mbc'?3.2:f.k==='flak'?1.5:f.k==='cannon'?1.2:f.k==='laser'?.9:.55,hot=mixC(f.c,WH,.55);
    sprite(f.x,f.y,f.z,14*s*(.6+.4*a),hot,a);sprite(f.x,f.y,f.z,30*s*(.7+.3*a),f.k==='laser'||f.k==='pdl'?f.c:[1,.62,.28],.5*a);
    if(f.k!=='laser'&&f.k!=='pdl'){const L=(f.k==='mbc'?70:f.k==='flak'?26:f.k==='cannon'?20:9)*(.5+.5*a);capsule(f.x,f.y,f.z,f.x+f.dx*L,f.y+f.dy*L,f.z+f.dz*L,(f.k==='mbc'?11:4)*a,[1,.7,.35],.8*a);
      capsule(f.x,f.y,f.z,f.x+f.dx*L*.6,f.y+f.dy*L*.6,f.z+f.dz*L*.6,(f.k==='mbc'?4:1.6)*a,WH,.9*a)}
    if(f.k==='mbc')sprite(f.x,f.y,f.z,120*(1.4-a),[1,.55,.25],.35*a)}
  for(const b of B||[]){const a=1-(t-b.t)/b.T;if(a<=0)continue;const fl=.75+.25*Math.sin(t*90+b.ph);
    if(b.k==='laser'){capsule(b.ox,b.oy,b.oz,b.x,b.y,b.z,11*fl*a,b.c,.22);capsule(b.ox,b.oy,b.oz,b.x,b.y,b.z,4.4*fl,b.c,.8*a);capsule(b.ox,b.oy,b.oz,b.x,b.y,b.z,1.8,WH,.95*a);sprite(b.x,b.y,b.z,22*fl,b.c,.9*a);sprite(b.x,b.y,b.z,8,WH,.8*a);sprite(b.ox,b.oy,b.oz,14*fl,b.c,.8*a)}
    else if(b.k==='pdl'){const c=mixC(b.c,[.75,.95,1],.5);capsule(b.ox,b.oy,b.oz,b.x,b.y,b.z,3.2*a,c,.35);capsule(b.ox,b.oy,b.oz,b.x,b.y,b.z,.7,WH,.95*a);sprite(b.x,b.y,b.z,7,c,.8*a)}
    else{const dx=b.x-b.ox,dy=b.y-b.oy,dz=b.z-b.oz;for(let i=0;i<4;i++){const u=((t*7+i*.25+b.ph)%1),v2=Math.min(1,u+.06);streak(b.ox+dx*u,b.oy+dy*u,b.oz+dz*u,b.ox+dx*v2,b.oy+dy*v2,b.oz+dz*v2,1.4,[1,.9,.55],.9*a)}sprite(b.x,b.y,b.z,6,[1,.9,.6],.7*a)}}
  for(const s of F||[]){const sp=hyp(s.vx,s.vy,s.vz)||1,L=18,blink=s.fuse<.25&&((t*30)%1)<.5;streak(s.x-s.vx/sp*L,s.y-s.vy/sp*L,s.z-s.vz/sp*L,s.x,s.y,s.z,2.6,[1,.62,.3],.85);sprite(s.x,s.y,s.z,blink?11:7,blink?[1,.95,.8]:[1,.7,.4],.95)}
  for(const f of I||[]){const a=1-(t-f.t)/f.T;if(a<=0)continue;const s=f.k==='mbc'?6:f.k==='cannon'?1.3:.6;sprite(f.x,f.y,f.z,18*s*(1.3-a*.5),mixC(f.c,[1,.75,.4],.5),a);sprite(f.x,f.y,f.z,7*s,WH,a)}
  flushBB();G.blendFunc(G.ONE,G.ONE);G.disable(G.BLEND);G.depthMask(true)}
{const o=draw3D;draw3D=function(){CVGN.w3d=1;let r;try{r=o.apply(this,arguments)}finally{CVGN.w3d=0}try{cvgnDraw()}catch(e){cvgnErr(e)}return r}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{cvgnTick(dt)}catch(err){cvgnErr(err)}return r},'1565_cvguns');}

// ---- a shot, beam or shell of a corvette gun: tagged with its gun and socket, given its look, sound, flash and turret aim, and sent
// to the pilots in the system
function cvgnAim(e,i,dx,dy,dz){if(!e)return;const A=e._cvgL||(e._cvgL=[null,null,null]);A[i]={x:dx,y:dy,z:dz,t:W.t}}
function cvgnVol(e,seat){return seat?1:e===W.player?.6:(typeof vAt==='function'?vAt(e)*.7:.5)}
function cvgnShotLook(b,k){b.cvk=k;if(k==='cannon'){b.sty='cvcan';b.col=hexOf(mixC(rgb(b.col||'#ffffff'),[1,.62,.3],.45))}else if(k==='pdg'){b.sty='cvpd';b.col='#ffe7a8';b.ttl=Math.min(b.ttl,SHOT_TTL*.7)}}
function hexOf(c){const h=v=>('0'+Math.round(clamp(v,0,1)*255).toString(16)).slice(-2);return'#'+h(c[0])+h(c[1])+h(c[2])}
function cvgnTagShot(e,i,k,b,seat){cvgnShotLook(b,k);b.cvi=i;b._n=1;const sp=hyp(b.vx-e.vx,b.vy-e.vy,b.vz-e.vz)||1,dx=(b.vx-e.vx)/sp,dy=(b.vy-e.vy)/sp,dz=(b.vz-e.vz)/sp;cvgnAim(e,i,dx,dy,dz);
  cvgnFlash(k,b.x,b.y,b.z,dx,dy,dz,b.col);cvgnSnd(k,cvgnVol(e,seat));
  cvgnEv(['cvs',cvgnId(e),i,k,r1(b.x),r1(b.y),r1(b.z),Math.round(b.vx),Math.round(b.vy),Math.round(b.vz),Math.round(b.ttl*100),b.col,b.side==='player'?(S.player.sworn||'neutral'):b.side,S.T])}
function cvgnTagBeam(e,i,k,b,seat){const ox=b.o?b.o.x:e.x,oy=b.o?b.o.y:e.y,oz=b.o?b.o.z:e.z,d=hyp(b.x-ox,b.y-oy,b.z-oz)||1;cvgnAim(e,i,(b.x-ox)/d,(b.y-oy)/d,(b.z-oz)/d);
  cvgnBeam(k,e,ox,oy,oz,b.x,b.y,b.z,b.col);cvgnFlash(k,ox,oy,oz,(b.x-ox)/d,(b.y-oy)/d,(b.z-oz)/d,b.col);cvgnSnd(k,cvgnVol(e,seat));
  cvgnEv(['cvb',cvgnId(e),i,k,r1(ox),r1(oy),r1(oz),r1(b.x),r1(b.y),r1(b.z),b.col,S.T])}
// whatever a gun call added to W.shots and W.beams is that gun's: tag it (beams move to this file's own list)
function cvgnAfter(e,i,k,s0,b0,seat){if(!W||!e)return;for(let j=s0;j<W.shots.length;j++){const b=W.shots[j];if(b&&b.src===e&&!b.cvk)cvgnTagShot(e,i,b.cap?'mbc':k,b,seat)}
  if(W.beams.length>b0){const nb=W.beams.splice(b0);for(const b of nb){if(b.src===e)cvgnTagBeam(e,i,k==='pdg'||k==='pdl'||k==='laser'?k:'laser',b,seat);else W.beams.push(b)}}}

// ---- flak: a shell that bursts in the air
function cvgnFlakFoe(s,o){if(!o||!o.alive||o.type!=='ship'||o.tok||o.role==='frigate'||o===s.src)return false;if(o.isPlayer&&(S.player.docked||W.dead))return false;
  return hostE(s.side,o)||!!(s.src&&(s.src.isPlayer||s.src.rp)&&typeof hostAt==='function'&&hostAt(s.side,s.src,o))}
function cvgnFlakFire(e,i,S0,dir,fuse,gas,seat){const F=CUP.flak,spd=F.spd,s={id:++CVGN.fid,x:S0.x+dir.x*8,y:S0.y+dir.y*8,z:S0.z+dir.z*8,vx:e.vx+dir.x*spd,vy:e.vy+dir.y*spd,vz:e.vz+dir.z*spd,fuse:clamp(fuse,.08,F.r/spd*1.05),side:e.side,src:e,gas:gas||'hy',dmg:F.dmg};
  cvgnL('cvgF').push(s);cvgnAim(e,i,dir.x,dir.y,dir.z);cvgnFlash('flak',S0.x,S0.y,S0.z,dir.x,dir.y,dir.z,'#ffb070');cvgnSnd('flak',cvgnVol(e,seat));
  cvgnEv(['cvf',cvgnId(e),i,s.id,r1(s.x),r1(s.y),r1(s.z),Math.round(s.vx),Math.round(s.vy),Math.round(s.vz),Math.round(s.fuse*100),s.gas,S.T]);return s}
// the gas a corvette's flak bursts with: the most plentiful in its pilot's hold (the pilot is S.player under runAs on the server)
function cvgnGas(e){try{return e&&(e.isPlayer||e.rp)?cupGas(S.player.cargo):flakGasOf(e)}catch(x){return'hy'}}
// the burst: every hostile small craft within the burst's radius takes the flak's damage (as flakBurst did)
function cvgnBurst(s){const F=CUP.flak,P={x:s.x,y:s.y,z:s.z,src:s.src};let n=0;
  for(const o of W.ents.slice()){if(!cvgnFlakFoe(s,o))continue;if(hyp(o.x-s.x,o.y-s.y,o.z-s.z)<F.ar){damageShip(o,s.dmg,s.side,P,'flak');n++}}
  cvgnBurstFx(P,s.gas,s.id);return n}
function cvgnBurstFx(p,gas,id){cvgnEv(['cvx',id||0,r1(p.x),r1(p.y),r1(p.z),gas||'hy',S.T]);if(MUTE)return;try{fxFlak(p,gas||'hy')}catch(e){}cvgnSnd('burst',vAt(p))}
// a corvette gunner's flak fires a shell; a capital ship's flak bursts as before, and every pilot in the system now sees it
{const o0=flakBurst;flakBurst=function(e,T){const C=CVGN.cur;
  if(C&&C.e===e&&e.cls==='corvette'){const S0=cvSock(e,C.i)||e,lp=leadPoint({x:S0.x,y:S0.y,z:S0.z,vx:0,vy:0,vz:0},T,CUP.flak.spd),d=hyp(lp.x-S0.x,lp.y-S0.y,lp.z-S0.z)||1;
    cvgnFlakFire(e,C.i,S0,{x:(lp.x-S0.x)/d,y:(lp.y-S0.y)/d,z:(lp.z-S0.z)/d},d/CUP.flak.spd,cvgnGas(e),false);C.done=1;return 0}
  const F=CUP.flak,lp=leadPoint({x:e.x,y:e.y,z:e.z,vx:0,vy:0,vz:0},T,F.spd);let n=0;
  for(const o of W.ents){if(!o.alive||o.type!=='ship'||o.tok||o.role==='frigate'||!hostE(e.side,o))continue;if(hyp(o.x-lp.x,o.y-lp.y,o.z-lp.z)<F.ar){damageShip(o,F.dmg,e.side,{x:lp.x,y:lp.y,z:lp.z,src:e},'flak');n++}}
  const gas=flakGasOf(e);cvgnEv(['cvx',0,r1(lp.x),r1(lp.y),r1(lp.z),gas,S.T]);if(!MUTE&&W.player&&d3(e,W.player)<6000){try{flakFx(lp,gas)}catch(err){}}return n}}

// ---- the main battery: its shell, and a sound with weight (a capital ship's batteries get the sound too)
{const o=battShot;battShot=function(e,from,T){const s0=W.shots.length,r=cvgnHush(()=>o.apply(this,arguments));try{const C=CVGN.cur;
    if(C&&C.e===e){cvgnAfter(e,C.i,'mbc',s0,W.beams.length,false);C.done=1}
    else if(!MUTE){const b=W.shots[W.shots.length-1];if(b&&b.src===e&&b.cap){const sp=hyp(b.vx,b.vy,b.vz)||1;cvgnFlash('mbc',from.x,from.y,from.z,b.vx/sp,b.vy/sp,b.vz/sp,b.col)}cvgnSnd('mbc',Math.min(1,vAt(e)*1.3))}}catch(err){cvgnErr(err)}return r}}
function cvgnMbcFire(e,i,from,dir,seat){const spd=BATT.spd,k=typeof capTrait==='function'?capTrait(e.side,'dmg'):1,col=e.isPlayer?FAC(S.player.faction).col:sideCol(e.side);
  const b={x:from.x,y:from.y,z:from.z,vx:e.vx+dir.x*spd,vy:e.vy+dir.y*spd,vz:e.vz+dir.z*spd,dmg:BATT.dmg*k,side:e.side,src:e,ttl:3.4,col,sty:'capital',cap:true,mg:1,tur:1};
  W.shots.push(b);cvgnTagShot(e,i,'mbc',b,seat);return b}

// ---- the AI gunners: whatever a Weapons Bay's gunner fires is tagged with the gun it picked (919_cvtwogun.js's G.pk)
{const o=cvGun;cvGun=function(e,i,S0,G,dt){if(!W||!e)return o.apply(this,arguments);const s0=W.shots.length,b0=W.beams.length,was=CVGN.cur,C=CVGN.cur={e,i};
  try{return cvgnHush(()=>o.apply(this,arguments))}finally{CVGN.cur=was;try{if(!C.done){const X=e.isPlayer?S.player:e;const k=G&&G.pk||cvOpt(X,i,'weapons');cvgnAfter(e,i,k,s0,b0,false)}}catch(err){cvgnErr(err)}}}}

// ---- the gunner's seat: the flak battery and the main battery fire as they should; every gun gets its look and sound
function cvgnSeatGun(G){const X=S.player;try{return typeof cvSeatGun==='function'?cvSeatGun(X,G):cvOpt(X,G.i,'weapons')}catch(e){return cvOpt(X,G.i,'weapons')}}
// the flak's fuse from the seat: the range of the hostile small craft nearest the sight line (within about 7 degrees), else 1.5 km
function cvgnSeatFuse(p,S0,f){const F=CUP.flak;let best=null,bs=1e9;for(const o of W.ents){if(!cvgnFlakFoe({side:p.side,src:p},o))continue;const dx=o.x-S0.x,dy=o.y-S0.y,dz=o.z-S0.z,d=hyp(dx,dy,dz);if(d>F.r*1.05)continue;
    const c=(dx*f.x+dy*f.y+dz*f.z)/d;if(c<Math.cos(.12))continue;const sc=d*(2-c);if(sc<bs){bs=sc;best=d}}return(best||F.r)/F.spd}
function cvgnSeatHeavy(p,G,dt,k){G.cd-=dt;const firing=keys.Space||mouse.l||(typeof touch!=='undefined'&&touch.fire);if(!firing||G.cd>0)return;const S0=cvSock(p,G.i);if(!S0)return;
  const a=cvSeatAim(p,G),f={x:a.x,y:a.y,z:a.z};
  if(!cvArc(S0,S0.x+f.x*100,S0.y+f.y*100,S0.z+f.z*100)){if(!NET.host&&W.t-(G.msg||-9)>1.5){G.msg=W.t;flash('Blocked by the hull: this seat covers the half-sky its module faces.',true)}G.cd=.2;return}
  if(p.stealth&&typeof stealthOff==='function')stealthOff(true);
  if(k==='mbc'){G.cd=BATT.cd;const M=typeof battMounts==='function'?battMounts(p):null,m=M&&M.find(q=>q.sock===G.i),from=m||{x:S0.x+f.x*8,y:S0.y+f.y*8,z:S0.z+f.z*8};
    if(NET.cl){cvgnAim(p,G.i,f.x,f.y,f.z);cvgnFlash('mbc',from.x,from.y,from.z,f.x,f.y,f.z,FAC(S.player.faction).col);cvgnSnd('mbc',1);if(!G.toldMbc){G.toldMbc=1;flash(`Main battery: one shell every ${BATT.cd} s.`)}}
    else cvgnMbcFire(p,G.i,from,f,true)}
  else{G.cd=CUP.flak.cd;if(NET.cl){cvgnAim(p,G.i,f.x,f.y,f.z);cvgnFlash('flak',S0.x,S0.y,S0.z,f.x,f.y,f.z,'#ffb070');cvgnSnd('flak',1)}
    else cvgnFlakFire(p,G.i,S0,f,cvgnSeatFuse(p,S0,f),cvgnGas(p),true)}
  // a guest's seat shot goes to the server (997_cvgunners.js sends it only for the guns that run through the old seat code)
  if(NET.cl)try{netSend({t:'cvsf',i:G.i,alt:G.alt?1:0,yaw:+G.yaw.toFixed(4),pitch:+G.pitch.toFixed(4)})}catch(e){}}
{const o=cvSeatFire;cvSeatFire=function(p,G,dt){if(!G||G.k!=='weapons'||!W||!p)return o.apply(this,arguments);const k=cvgnSeatGun(G);
  if(k==='flak'||k==='mbc')return cvgnSeatHeavy(p,G,dt,k);
  const s0=W.shots.length,b0=W.beams.length;try{return cvgnHush(()=>o.apply(this,arguments))}finally{try{cvgnAfter(p,G.i,k,s0,b0,true)}catch(err){cvgnErr(err)}}}}

// ---- a pilot's screen: the server's gun events
function cvgnOwnSeat(src,i){return src===W.player&&W.cvSeat&&W.cvSeat.i===i}
function cvgnEvApply(w,m){const me='p_'+NET.me,T0=m.T||0;
  for(const v of m.ev||[]){const t=v[0];if(t!=='cvs'&&t!=='cvb'&&t!=='cvf'&&t!=='cvx')continue;if(T0-(v[v.length-1]||0)>2)continue;
    if(t==='cvx'){const id=v[1];if(id&&w.cvgF){const j=w.cvgF.findIndex(s=>s.id===id);if(j>=0)w.cvgF.splice(j,1)}const p={x:v[2],y:v[3],z:v[4]};try{fxFlak(p,v[5])}catch(e){}cvgnSnd('burst',vAt(p));continue}
    const src=v[1]===me?w.player:(w.pup&&w.pup[v[1]])||null,i=v[2],k=v[3],mine=!!src&&cvgnOwnSeat(src,i);
    if(t==='cvs'){if(mine&&k!=='mbc')continue;const b={x:v[4],y:v[5],z:v[6],vx:v[7],vy:v[8],vz:v[9],ttl:v[10]/100,col:v[11],side:v[12],src,dmg:0,tur:1};if(k==='mbc'){b.sty='capital';b.cvk='mbc'}else cvgnShotLook(b,k);
      w.shots.push(b);if(mine)continue;const sp=hyp(b.vx-(src?src.vx:0),b.vy-(src?src.vy:0),b.vz-(src?src.vz:0))||1,dx=(b.vx-(src?src.vx:0))/sp,dy=(b.vy-(src?src.vy:0))/sp,dz=(b.vz-(src?src.vz:0))/sp;
      if(src)cvgnAim(src,i,dx,dy,dz);cvgnFlash(k,b.x,b.y,b.z,dx,dy,dz,b.col);cvgnSnd(k,src?cvgnVol(src,false):vAt(b));continue}
    if(t==='cvb'){if(mine)continue;const ox=v[4],oy=v[5],oz=v[6],x=v[7],y=v[8],z=v[9],d=hyp(x-ox,y-oy,z-oz)||1;if(src)cvgnAim(src,i,(x-ox)/d,(y-oy)/d,(z-oz)/d);cvgnBeam(k,src,ox,oy,oz,x,y,z,v[10]);cvgnFlash(k,ox,oy,oz,(x-ox)/d,(y-oy)/d,(z-oz)/d,v[10]);cvgnSnd(k,src?cvgnVol(src,false):vAt({x:ox,y:oy,z:oz}));continue}
    if(t==='cvf'){const s={id:v[3],x:v[4],y:v[5],z:v[6],vx:v[7],vy:v[8],vz:v[9],fuse:v[10]/100,gas:v[11],ghost:1};cvgnL('cvgF').push(s);if(mine)continue;const sp=hyp(s.vx,s.vy,s.vz)||1;
      if(src)cvgnAim(src,i,s.vx/sp,s.vy/sp,s.vz/sp);cvgnFlash('flak',s.x,s.y,s.z,s.vx/sp,s.vy/sp,s.vz/sp,'#ffb070');cvgnSnd('flak',src?cvgnVol(src,false):vAt(s))}}}
{const o=applySnap;applySnap=function(m){const r=o.apply(this,arguments);try{const w=LW;if(w&&m&&m.sid===w.sid&&m.ev&&m.ev.length&&NET.cl)inW(w,()=>cvgnEvApply(w,m))}catch(err){cvgnErr(err)}return r}}

// ---- impacts: a tagged shot that ends before its time has hit something
{const o=shotsUpdate;shotsUpdate=function(dt){if(!W||!W.shots.length)return o.apply(this,arguments);const mine=[];for(const b of W.shots)if(b.cvk)mine.push(b);const r=o.apply(this,arguments);
  try{if(mine.length){const left=new Set(W.shots);for(const b of mine)if(!left.has(b)&&b.ttl>0)cvgnImpact(b.cvk,b.x,b.y,b.z,b.col)}}catch(err){cvgnErr(err)}return r}}

// ---- the turrets: each Weapons Bay pod's own turret, taken off the hull and turned on its socket
// The pod (cvp_weapons, pod units: base on y=0, nose +z) carries its turret above CVGN_T.top (as battCvPod reads it). In the
// world pass the hull is built without those faces, and the turret is drawn on its own, trained on its aim.
const CVGN_T={top:BATT_CV.top,lo:-.12,hi:1.45};
function cvgnHead(F){const key='cvgnhd|'+F;if(MESH[key])return MESH[key];const M=MDL.i.cvp_weapons;if(!M)return null;const pal=mdlPal(F==='wraith'?'wraith':F);
  const n=M.n,P=new Int16Array(MDL.b,M.o,n*9),RL=new Uint8Array(MDL.b,M.o+n*18,n),SH=new Uint8Array(MDL.b,M.o+n*19,n),h=(M.h||1)/32767,c=M.c||[0,0,0],T=[];
  let cx=0,cz=0,cn=0;for(let t=0;t<n;t++){const q=t*9;let my=-9;const v=[];for(let j=0;j<3;j++){const x=P[q+j*3]*h+c[0],y=P[q+j*3+1]*h+c[1],z=P[q+j*3+2]*h+c[2];my=Math.max(my,y);v.push(x,y,z)}
    if(my<=CVGN_T.top)continue;T.push([t,v]);for(let j=0;j<3;j++){cx+=v[j*3];cz+=v[j*3+2];cn++}}
  if(!cn)return null;cx/=cn;cz/=cn;const g=new GB();
  for(const[t,v]of T){for(let j=0;j<3;j++){v[j*3]-=cx;v[j*3+1]-=CVGN_T.top;v[j*3+2]-=cz}const ux=v[3]-v[0],uy=v[4]-v[1],uz=v[5]-v[2],wx=v[6]-v[0],wy=v[7]-v[1],wz=v[8]-v[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const r=RL[t],col=pal.c[r],sh=SH[t]/100,em=pal.e[r];for(let j=0;j<3;j++)g.d.push(v[j*3],v[j*3+1],v[j*3+2],nx,ny,nz,col[0]*sh,col[1]*sh,col[2]*sh,em)}
  return MESH[key]={m:g.upload(),cx,cz}}
// the hull without the pods' turrets, in the world pass only (hangars, previews and walk-around views keep the whole pod);
// every inner layer's corvette meshes are built afresh under this flag and kept apart from the ordinary ones
{const o=cvPart;cvPart=function(g,name,pal,R,s,o2){if(CVGN.strip&&name==='cvp_weapons')return battCvPod(g,pal,R,s,o2);return o.apply(this,arguments)}}
function cvgnHasPod(e){if(!e||e.cls!=='corvette'||e.side==='brood'||e.fac==='brood'||!MDL.ready||!MDL.i.cvp_weapons)return false;const X=battCvX(e);return cvFit(X.cvm).includes('weapons')}
{const o=shipMesh;shipMesh=function(fac,cls,e){if(!(CVGN.w3d&&e&&cls==='corvette'&&fac!=='brood'&&W&&!(W.cvBr&&e===W.player)))return o.apply(this,arguments);
  try{if(!cvgnHasPod(e))return o.apply(this,arguments);const X=battCvX(e),key='cvgn|'+fac+'|'+cvFit(X.cvm).join(',')+'|'+battCvMask(e).map(x=>x?1:0).join('');if(MESH[key])return MESH[key];
    const save={};for(const k of Object.keys(MESH))if(k.startsWith('cv')&&!k.startsWith('cvgn')){save[k]=MESH[k];delete MESH[k]}let M;CVGN.strip=1;
    try{M=o.apply(this,arguments)}finally{CVGN.strip=0;for(const k of Object.keys(MESH))if(k.startsWith('cv')&&!k.startsWith('cvgn'))delete MESH[k];Object.assign(MESH,save)}
    if(M)MESH[key]=M;return M}catch(err){cvgnErr(err);return o.apply(this,arguments)}}}
// where a socket's turret turns, and where it points
function cvgnSockTur(e,i,M){const p=M.so[i],n=M.sn[i],s3=n[3],R=cvRot([n[0],n[1],n[2]]),H=cvgnHead(cvgnPalF(e));if(!H)return null;const o=[p[0]+n[0]*.03*s3,p[1]+n[1]*.03*s3,p[2]+n[2]*.03*s3];
  const lx=H.cx,ly=CVGN_T.top,lz=H.cz,px=(R[0]*lx+R[1]*ly+R[2]*lz)*s3+o[0],py=(R[3]*lx+R[4]*ly+R[5]*lz)*s3+o[1],pz=(R[6]*lx+R[7]*ly+R[8]*lz)*s3+o[2];return{p:[px,py,pz],n:[n[0],n[1],n[2]],z:[R[2],R[5],R[8]],s3,H}}
function cvgnPalF(e){return e.side==='pirate'?'pirate':fmFac(e.fac)}
function cvgnWant(e,i,nw,zw,out){const G=W.cvSeat;if(e===W.player&&G&&G.i===i&&G.k==='weapons'){const a=cvSeatAim(e,G);out.x=a.x;out.y=a.y;out.z=a.z}
  else{const L=e._cvgL&&e._cvgL[i];if(L&&W.t-L.t<CVGN.rest){out.x=L.x;out.y=L.y;out.z=L.z}else{out.x=zw.x;out.y=zw.y;out.z=zw.z}}
  // held within the pod's arc: a little below its horizon at most
  let up=out.x*nw.x+out.y*nw.y+out.z*nw.z;const lo=Math.sin(CVGN_T.lo);if(up<lo){const c=lo-up;out.x+=nw.x*c;out.y+=nw.y*c;out.z+=nw.z*c;const l=hyp(out.x,out.y,out.z)||1;out.x/=l;out.y/=l;out.z/=l}return out}
const _cgn={x:0,y:0,z:0},_cgz={x:0,y:0,z:0},_cgw={x:0,y:0,z:0},_cgp={x:0,y:0,z:0};
function cvgnDrawTur(e,hideP){if(e.isPlayer&&hideP)return;if(!cvgnHasPod(e))return;const Md=cvMdlOf(e);if(!Md||!Md.so||!Md.sn)return;const sc=e.st.radius*1.25;if(!inView(e.x,e.y,e.z,sc*2))return;
  const X=battCvX(e),Fi=cvFit(X.cvm),mk=battCvMask(e),now=W.t,dt=clamp(now-(e._cvgT||now),0,.1);e._cvgT=now;e._cvgA=e._cvgA||[null,null,null];
  for(let i=0;i<3;i++){if(Fi[i]!=='weapons'||mk[i]||!Md.so[i]||!Md.sn[i])continue;const T=cvgnSockTur(e,i,Md);if(!T)continue;
    qRot(e.q,T.n[0],T.n[1],T.n[2],_cgn);qRot(e.q,T.z[0],T.z[1],T.z[2],_cgz);cvgnWant(e,i,_cgn,_cgz,_cgw);
    let a=e._cvgA[i];if(!a)a=e._cvgA[i]={x:_cgz.x,y:_cgz.y,z:_cgz.z};const dot=clamp(a.x*_cgw.x+a.y*_cgw.y+a.z*_cgw.z,-1,1),ang=Math.acos(dot),f=ang<1e-4?1:Math.min(1,CVGN.slew*dt/ang);
    if(dot<-.98&&f<1){a.x+=_cgn.x*.2;a.y+=_cgn.y*.2;a.z+=_cgn.z*.2}else{a.x+=(_cgw.x-a.x)*f;a.y+=(_cgw.y-a.y)*f;a.z+=(_cgw.z-a.z)*f}const l=hyp(a.x,a.y,a.z)||1;a.x/=l;a.y/=l;a.z/=l;
    qRot(e.q,T.p[0]*sc,T.p[1]*sc,T.p[2]*sc,_cgp);qLook(a.x,a.y,a.z,_cgn.x,_cgn.y,_cgn.z,_cgq);const s=T.s3*sc;
    mModel(MM,e.x+_cgp.x,e.y+_cgp.y,e.z+_cgp.z,_cgq,s,s,s);drawMesh(T.H.m,MM,ONE3,W.t-e.lastHit<.08?[.35,.25,.15]:ZERO3)}}
// a main battery on a corvette trains on the seat's aim or its last shot (634_battmounts.js reads e._bT)
function cvgnBattAim(e){const mk=battCvMask(e);let set=null;for(let i=0;i<3;i++){if(!mk[i])continue;const G=W.cvSeat;let d=null;
    if(e===W.player&&G&&G.i===i&&G.k==='weapons')d=cvSeatAim(e,G);else{const L=e._cvgL&&e._cvgL[i];if(L&&W.t-L.t<CVGN.rest+2)d=L}
    if(d){set={x:e.x+d.x*3000,y:e.y+d.y*3000,z:e.z+d.z*3000};break}}
  if(set){e._bT=set;if(e._ba)e._ba.tt=-9;e._cvgB=1}else if(e._cvgB){e._bT=null;e._cvgB=0}}
{const o=drawBerthed;drawBerthed=function(){try{if(W&&MDL.ready&&G){const hideP=(cam.mode==='cockpit'&&!W.cvBr)||S.player.docked||W.dead;useMesh();
    for(const e of W.ents){if(e.type!=='ship'||!e.alive||e.cls!=='corvette')continue;if(!(e.isPlayer&&hideP))cvgnBattAim(e);cvgnDrawTur(e,hideP)}useMesh()}}catch(err){cvgnErr(err)}return o.apply(this,arguments)}}
