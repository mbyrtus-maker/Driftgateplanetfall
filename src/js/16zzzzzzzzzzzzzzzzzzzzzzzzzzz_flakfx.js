// ============================================================ the look of a flak burst (user, 4 Dec 2026)
// "WWII flak, but colour them according to the gas they are exploding with": a short sharp flash and a fiery core in the
// gas's colour, a few sparks, then a dark lumpy puff of smoke that hangs for a few seconds and swells a little, with a
// faint tint of the gas. Sized to the burst's damage radius (CUP.flak.ar).
// Smoke cannot be drawn as light (the game's particles are additive), so every particle of a burst rides in W.fx black
// (the ordinary pass adds nothing for it; it moves, ages and dies there like any other) and one extra pass after the scene
// draws them: the smoke blobs first darken what is behind them, then add their own dim tinted grey, and the burst's own
// light (f.lc) goes on top, so the fiery core shows through its smoke.
// Display only: nothing here touches the simulation. 31 particles a burst (the plain explosion it replaces was 47).
const FLAK_FX={blk:[0,0,0],n:9,max:400};
function fxFlak(lp,gas){if(!W)return;const R=CUP.flak.ar,col=hexRGB(ITEMS[gas]&&ITEMS[gas].col||'#ffcf8a'),hot=mixC(col,[1,1,1],.6),fire=mixC(col,[1,.55,.2],.25),K=FLAK_FX.blk;
  try{SFX.boom(26,vAt(lp))}catch(e){}
  W.fx.push({x:lp.x,y:lp.y,z:lp.z,vx:0,vy:0,vz:0,life:.22,max:.22,c:K,lc:hot,sz:R*.85,flash:true});
  W.fx.push({x:lp.x,y:lp.y,z:lp.z,vx:0,vy:0,vz:0,life:.8,max:.8,c:K,lc:fire,sz:R*.5,flash:true});
  for(let i=0;i<8;i++){const d=rdir(),v=rnd(8,R*.35);W.fx.push({x:lp.x+d.x*R*.08,y:lp.y+d.y*R*.08,z:lp.z+d.z*R*.08,vx:d.x*v,vy:d.y*v,vz:d.z*v,life:rnd(.5,1.1),max:1.1,c:K,lc:i&1?fire:col,sz:rnd(R*.1,R*.2)})}
  for(let i=0;i<12;i++){const d=rdir(),v=rnd(R,R*2.6);W.fx.push({x:lp.x,y:lp.y,z:lp.z,vx:d.x*v,vy:d.y*v,vz:d.z*v,life:rnd(.2,.55),max:.55,c:K,lc:hot,sz:rnd(2.5,5)})}
  // the puff: overlapping blobs, the middle ones densest; a lobe or two thrown further out makes it lumpy
  let live=0;for(const f of W.fx)if(f.sm)live++;if(live>FLAK_FX.max)return;
  const sm=mixC([.32,.32,.34],col,.3),dk=[1-col[0]*.3,1-col[1]*.3,1-col[2]*.3];
  for(let i=0;i<FLAK_FX.n;i++){const d=rdir(),far=i>=FLAK_FX.n-3,o=far?rnd(R*.4,R*.75):rnd(0,R*.32),v=rnd(4,far?26:14),L=rnd(3.2,5.2);
    W.fx.push({x:lp.x+d.x*o,y:lp.y+d.y*o,z:lp.z+d.z*o,vx:d.x*v,vy:d.y*v+3,vz:d.z*v,life:L,max:L,c:K,sz:far?rnd(R*.2,R*.32):rnd(R*.34,R*.52),gr:rnd(3,8),sm,dk,a0:far?.65:.9})}}
// the smoke pass
function flakSmokeDraw(){if(!W||!W.fx||!W.fx.length||!G)return;if(typeof HT!=='undefined'&&HT)return;let n=0;
  for(let pass=0;pass<3;pass++){for(const f of W.fx){if(pass<2?!f.sm:!f.lc)continue;const age=f.max-f.life;
      if(!n){n=1;G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL);G.depthMask(false);G.enable(G.BLEND)}
      if(pass===2){const a=f.life/f.max;if(f.flash)sprite(f.x,f.y,f.z,f.sz*(1.3-a*.6),f.lc,a*.8);else sprite(f.x,f.y,f.z,f.sz,f.lc,a);continue}
      const a=f.a0*Math.min(1,age/.3)*Math.min(1,f.life/(f.max*.55));if(a>.01)sprite(f.x,f.y,f.z,f.sz+f.gr*age,pass?f.sm:f.dk,pass?a*.24:a*1.8)}
    if(!n)return;G.blendFunc(pass?G.ONE:G.ZERO,pass?G.ONE:G.ONE_MINUS_SRC_COLOR);flushBB()}
  G.blendFunc(G.ONE,G.ONE);G.disable(G.BLEND);G.depthMask(true)}
{const o=draw3D;draw3D=function(){const r=o.apply(this,arguments);try{flakSmokeDraw()}catch(e){}return r}}
