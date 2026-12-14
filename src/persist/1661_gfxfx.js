// ============================================================ Graphics overhaul, phase 2: effects (Matt, 14 Dec 2026)
// "I think we're ready for phase 2". The game's particles (W.fx: sparks, blast debris, flashes, muzzle flashes, missile and
// torpedo smoke, flak bursts, shield breaks) were plain round additive dots. On Medium and High, once the art pack is in, they
// are drawn from the pack's effects atlas instead (test/art/pack1.json 'fx', made by tools/art/make_pack.py):
//  - a flash is a burst flare over a soft glow (a short-lived one, a muzzle flash, a sharper star), from Binbun's CC0 flashes;
//  - a fast particle is a spark streak stretched along its motion;
//  - a grey particle (missile and torpedo trails, wreck smoke) and a flak burst's smoke are real smoke: noisy puffs that cover
//    what is behind them, turn and swell as they age;
//  - anything else is a noisy ember;
//  - every blast (fxBoom) also throws out a shockwave ring (Binbun's flare ring), and a shield hit shows a hexagon ripple where it struck.
// How it is done without touching the frozen 12_render.js: for the frame, each particle's colour is swapped for black (the
// game's own additive pass then adds nothing for it, as 673_flakfx.js does for flak), and this pass draws them all from the
// atlas after the 3D view, before the bloom, depth-tested against the scene. Low, the walk views and a page without the art
// pack draw exactly as before. Display only: nothing here touches the simulation or what the server sends.
// See "Graphics overhaul, phase 2: effects" in PLANETFALL_DESIGN.md.
const RFX={extra:[],on:false,prog:null,buf:null,arr:new Float32Array(4096*6*9),cell:{},rings:[],n:0,err:null,
  // a particle at least this fast (m/s) is drawn as a streak
  fast:70};
function rfxReady(){if(RGX.q==='low'||!RART.ok||!RART.info.fx||!W||!W.fx)return false;if(typeof HT!=='undefined'&&HT)return false;return !!rgxArtTex('fx')}
function rfxCells(){if(RFX.cell.flare)return;const L=RART.info.fx.cells||[],g=(RART.info.fx.grid||[4,4])[0];L.forEach((nm,i)=>{RFX.cell[nm]=[(i%g)/g,Math.floor(i/g)/g,1/g]})}
function rfxGrow(n){if(RFX.arr.length>=n*9)return;let m=RFX.arr.length;while(m<n*9)m*=2;RFX.arr=new Float32Array(m)}
// a card: centre p, half-axes (r) and (u) in world space, the atlas cell, colour (premultiplied by the shader) and alpha
let _rfxN=0;
function rfxQuad(px,py,pz,rx,ry,rz,ux,uy,uz,cl,c0,c1,c2,a){rfxGrow((_rfxN+6));const A=RFX.arr,u0=cl[0]+cl[2]*.01,v0=cl[1]+cl[2]*.01,s=cl[2]*.98;
  const P=(sx,sy,tu,tv)=>{const o=_rfxN*9;A[o]=px+rx*sx+ux*sy;A[o+1]=py+ry*sx+uy*sy;A[o+2]=pz+rz*sx+uz*sy;A[o+3]=u0+tu*s;A[o+4]=v0+tv*s;A[o+5]=c0;A[o+6]=c1;A[o+7]=c2;A[o+8]=a;_rfxN++};
  P(-1,-1,0,1);P(1,-1,1,1);P(1,1,1,0);P(-1,-1,0,1);P(1,1,1,0);P(-1,1,0,0)}
// a camera-facing card turned by ang
function rfxCard(x,y,z,s,ang,cl,c,k,a){const ca=Math.cos(ang)*s,sa=Math.sin(ang)*s;
  rfxQuad(x,y,z,-cX.x*ca+cY.x*sa,-cX.y*ca+cY.y*sa,-cX.z*ca+cY.z*sa,cX.x*sa+cY.x*ca,cX.y*sa+cY.y*ca,cX.z*sa+cY.z*ca,cl,c[0]*k,c[1]*k,c[2]*k,a)}
// a streak from tail (x1) to head (x2), w wide, facing the camera
function rfxStreak(x1,y1,z1,x2,y2,z2,w,cl,c,k,a){const dx=x2-x1,dy=y2-y1,dz=z2-z1,mx=(x1+x2)/2,my=(y1+y2)/2,mz=(z1+z2)/2,vx=mx-cam.x,vy=my-cam.y,vz=mz-cam.z;
  let sx=dy*vz-dz*vy,sy=dz*vx-dx*vz,sz=dx*vy-dy*vx;const l=Math.hypot(sx,sy,sz)||1;sx=sx/l*w;sy=sy/l*w;sz=sz/l*w;
  rfxQuad(mx,my,mz,dx/2,dy/2,dz/2,sx,sy,sz,cl,c[0]*k,c[1]*k,c[2]*k,a)}
function rfxIsSmoke(c){const m=Math.max(c[0],c[1],c[2]),n=Math.min(c[0],c[1],c[2]);return m>.05&&m<.62&&(m-n)/m<.45}
function rfxDraw(){_rfxN=0;if(!RFX.on)return;rfxCells();const C=RFX.cell,t=W.t,sm=[],li=[];
  for(const f of W.fx){const c=f._rc;if(!c&&!f.sm&&!f.lc)continue;if(f._rr===undefined)f._rr=Math.random();(f.sm||(c&&!f.flash&&rfxIsSmoke(c))?sm:li).push(f)}
  // smoke, far to near, so nearer puffs cover farther ones
  for(const f of sm)f._rd=(f.x-cam.x)**2+(f.y-cam.y)**2+(f.z-cam.z)**2;sm.sort((a,b)=>b._rd-a._rd);
  for(const f of sm){const age=f.max-f.life,r=f._rr,cl=C['smoke'+(Math.floor(r*4)%4)],ang=r*6.283+age*(r<.5?.35:-.3);
    if(f.sm){const a=f.a0*Math.min(1,age/.3)*Math.min(1,f.life/(f.max*.55));if(a>.01)rfxCard(f.x,f.y,f.z,(f.sz+f.gr*age)*1.15,ang,cl,f.sm,1.25,a*.85)}
    else{const k=f.life/f.max,a=Math.min(1,k*1.6)*Math.min(1,age*8+.3)*.75;rfxCard(f.x,f.y,f.z,f.sz*(1.4+age*1.8),ang,cl,f._rc,2.1,a)}}
  const sN=_rfxN;
  for(const f of li){const a=f.life/f.max,c=f.lc||f._rc,age=f.max-f.life;
    if(f.flash){const s=f.sz*(1.3-a*.6),cl=f.max<=.35?(C.bfront||C.star):(C.bflash||C.flare);rfxCard(f.x,f.y,f.z,s*.45,0,C.glow,c,.3*a,0);rfxCard(f.x,f.y,f.z,s*.9,f._rr*.6,cl,c,.85*a,0);continue}
    const v=Math.hypot(f.vx,f.vy,f.vz);
    if(v>RFX.fast){const L=Math.min(f.sz*9,Math.max(f.sz*2.5,v*.045)),ux=f.vx/v,uy=f.vy/v,uz=f.vz/v;rfxStreak(f.x-ux*L,f.y-uy*L,f.z-uz*L,f.x+ux*f.sz*.4,f.y+uy*f.sz*.4,f.z+uz*f.sz*.4,f.sz*.55,C.spark,c,1.35*a,0)}
    else rfxCard(f.x,f.y,f.z,f.sz*1.35,f._rr*6.283+age,C.ember,c,1.15*a,0)}
  // blast shockwaves
  RFX.rings=RFX.rings.filter(b=>t-b.t0<b.life&&t>=b.t0);
  for(const b of RFX.rings){const k=(t-b.t0)/b.life,s=b.r*(.5+2.8*Math.pow(k,.6)),a=(1-k)*(1-k);rfxCard(b.x,b.y,b.z,s,b.sd,C.bring||C.ring,b.c,1.0*a,0)}
  // shield hits: a hexagon ripple on the shield, square to the line from the ship's centre to the hit
  for(const e of W.ents){if(e.type!=='ship'||!e.alive||!e.hitPt)continue;const ha=t-e.shHitT;if(!(ha>=0&&ha<.45))continue;
    const hp=e.hitPt,l=Math.hypot(hp.x,hp.y,hp.z)||1,nx=hp.x/l,ny=hp.y/l,nz=hp.z/l;let ax=Math.abs(ny)<.9?0:1,ay=Math.abs(ny)<.9?1:0,az=0;
    let rx=ay*nz-az*ny,ry=az*nx-ax*nz,rz=ax*ny-ay*nx;const rl=Math.hypot(rx,ry,rz)||1;rx/=rl;ry/=rl;rz/=rl;const ux=ny*rz-nz*ry,uy=nz*rx-nx*rz,uz=nx*ry-ny*rx;
    const s=e.st.radius*(1+ha*2.2),a=1-ha/.45;rfxQuad(e.x+hp.x,e.y+hp.y,e.z+hp.z,rx*s,ry*s,rz*s,ux*s,uy*s,uz*s,C.hex,.55*a*1.3,.85*a*1.3,1*a*1.3,0)}
  // later passes (1670_gfxfx2.js) add their own cards here: muzzle flashes, beams, spores, fires
  for(const fn of RFX.extra){try{fn(C,t)}catch(e){if(!RFX.err2){RFX.err2=String(e&&e.message||e);console.warn('effects extra:',e)}}}
  if(!_rfxN)return;
  if(!RFX.prog){RFX.prog=program('attribute vec3 aP;attribute vec2 aU;attribute vec4 aC;uniform mat4 uVP;varying vec2 vU;varying vec4 vC;void main(){vU=aU;vC=aC;gl_Position=uVP*vec4(aP,1.);}',
    'precision mediump float;uniform sampler2D uT;varying vec2 vU;varying vec4 vC;void main(){vec4 t=texture2D(uT,vU);gl_FragColor=vec4(t.rgb*vC.rgb,t.a*vC.a);}',['aP','aU','aC']);RFX.buf=G.createBuffer()}
  // light cards carry alpha 0 (they only add); smoke cards carry their alpha, and their rgb tint is scaled by it
  const A=RFX.arr;for(let i=0;i<sN;i++){const o=i*9,a=A[o+8];A[o+5]*=a;A[o+6]*=a;A[o+7]*=a}
  const pr=RFX.prog;G.useProgram(pr.p);G.uniformMatrix4fv(pr.u.uVP,false,VP);G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,rgxArtTex('fx'));G.uniform1i(pr.u.uT,0);
  G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL);G.depthMask(false);G.enable(G.BLEND);G.blendFuncSeparate(G.ONE,G.ONE_MINUS_SRC_ALPHA,G.ZERO,G.ONE);G.disable(G.CULL_FACE);
  G.bindBuffer(G.ARRAY_BUFFER,RFX.buf);G.bufferData(G.ARRAY_BUFFER,A.subarray(0,_rfxN*9),G.DYNAMIC_DRAW);attribs([3,2,4],9);G.drawArrays(G.TRIANGLES,0,_rfxN);
  G.disable(G.BLEND);G.depthMask(true);G.bindTexture(G.TEXTURE_2D,null);curMesh=null;RFX.n++}

// the textured particles are drawn with phase 1's fireball, before the bloom
{const o=rgxBoomDraw;rgxBoomDraw=function(){const r=o.apply(this,arguments);try{rfxDraw()}catch(e){if(!RFX.err){RFX.err=String(e&&e.message||e);console.warn('effects layer:',e)}}return r}}
// flak's own smoke pass stands down while this one draws its puffs
{const o=flakSmokeDraw;flakSmokeDraw=function(){if(RFX.on)return;return o.apply(this,arguments)}}
// for the frame: colours to black, so the game's own additive dots add nothing; put back after
{const o=draw3D;draw3D=function(){let on=false;try{on=rfxReady()}catch(e){}RFX.on=on;if(!on)return o.apply(this,arguments);
  const L=W.fx;for(const f of L){f._rc=f.c;f.c=FLAK_FX.blk}
  try{return o.apply(this,arguments)}finally{for(const f of L)if(f._rc){f.c=f._rc;f._rc=null}RFX.on=false}}}
// every blast throws out a shockwave ring
{const o=fxBoom;fxBoom=function(p,r,col){const res=o.apply(this,arguments);try{if(RGX.q!=='low'&&W&&p){if(RFX.rings.length>=16)RFX.rings.shift();
  RFX.rings.push({x:p.x,y:p.y,z:p.z,r:Math.max(6,r||20),t0:W.t,life:.55+Math.min(.5,(r||20)/200),sd:Math.random()*6.28,c:mixC(hexRGB(col||'#ffb060'),[1,.95,.85],.55)})}}catch(e){}return res}}
