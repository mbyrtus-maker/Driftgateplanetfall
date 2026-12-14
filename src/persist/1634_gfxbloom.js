//@src persist/1634_gfxbloom.js
// ============================================================ Graphics overhaul, phase 1: the renderer (Matt, 14 Dec 2026)
// "If I wanted to do a complete graphics update from the CC0 library" / "ok let's start I want to see what we can do".
// The renderer foundation for the CC0 art pass, as overrides only (the main game's 12_render.js is frozen):
//  - a graphics quality setting (Low, Medium, High), kept in the browser, in the Sound pop-up as "Graphics"; the galaxy
//    server's own headless page always runs Low (it is never looked at);
//  - a bloom pass after the 3D view: the finished frame is copied into a texture, its bright parts (glowing surfaces, engine
//    flares, bolts, beams, sprites) are picked out at half (High) or quarter (Medium) size, blurred at three widths and added
//    back over the frame. Nothing in the scene is drawn into a framebuffer of ours, so every view that copies the canvas (the
//    start screen's preview, the company preview) and every room walk keeps working as before;
//  - glowing surfaces: on Medium and High, model windows and running lights are lit (emissive) and engine nozzles and the
//    faction trim glow a little, so ships and stations show lights the bloom picks up.
// See "Graphics overhaul, phase 1: the renderer" in PLANETFALL_DESIGN.md.
const RGX={q:'high',srv:false,ok:false,err:null,
  // bloom dials, by quality: [scale of the first level, threshold, knee, strength of each of the three levels]
  Q:{low:null,medium:{d:4,th:.74,kn:.25,k:[.45,.5,.4]},high:{d:2,th:.72,kn:.25,k:[.5,.55,.4]}},
  T:{},F:{},w:0,h:0,prog:null,buf:null};
try{RGX.srv=new URLSearchParams(location.search).get('server')==='1'}catch(e){}
try{const v=localStorage.getItem('dgplanetfall.gfxq');if(v&&(v==='low'||v==='medium'||v==='high'))RGX.q=v}catch(e){}
if(RGX.srv)RGX.q='low';
function rgxQ(){return RGX.q}
function rgxGlowOn(){return RGX.q!=='low'}
function rgxSetQ(q){if(!(q in RGX.Q)||q===RGX.q)return;const g0=rgxGlowOn();RGX.q=q;try{localStorage.setItem('dgplanetfall.gfxq',q)}catch(e){}
  // glowing surfaces live in the cached meshes: rebuild them (the model pack's own reload does the same)
  if(rgxGlowOn()!==g0)rgxMeshReset();rgxSetUi()}
function rgxMeshReset(){for(const k in MESH)if(!k.startsWith('a'))delete MESH[k]}

// ---- glowing surfaces: the model palette's lit windows and running lights glow; nozzles and trim a little.
// Roles (12_render.js, mdlPal): 0 hull light, 1 hull mid, 2 dark metal, 3 faction accent, 4 canopy glass, 5 engine glow,
// 6 lit window, 7 and 8 the walk kits' wood and stone. The colours and how much of each face ignores the light change; the
// geometry does not.
{const o=mdlPal;mdlPal=function(fac){const P=o.apply(this,arguments);if(!rgxGlowOn()||fac==='brood'||!P||!P.c)return P;
  const F=hexRGB(sideCol(fac)),c=P.c.slice(),e=P.e.slice();
  c[6]=mixC([1,.86,.6],F,.18);e[6]=1;          // windows: warm interior light, fully lit
  c[5]=mixC(F,[1,1,1],.15);e[5]=1;              // engine nozzles and running lights: hot
  c[4]=mixC([.22,.42,.55],F,.15);e[4]=.35;      // canopy glass: a soft inner glow
  e[3]=Math.max(e[3]||0,.12);                   // faction trim catches a little light of its own
  return{c,e}}}

// ---- the bloom pass
function rgxInit(){if(RGX.ok||RGX.err||typeof G==='undefined'||!G)return RGX.ok;try{
  const VS='attribute vec2 aP;varying vec2 vU;void main(){vU=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}';
  // bright pass: a 4-tap average (the copy is bigger than the target), then what lies over the threshold, with a soft knee.
  // Saturated colours (engine flares, faction lights, bolts) count in full; white and grey a little less, so a sunlit pale hull
  // does not haze over while a white-hot core still blooms.
  RGX.prog={
    br:program(VS,'precision mediump float;uniform sampler2D uT;uniform vec2 uPx;uniform float uTh,uKn;varying vec2 vU;void main(){vec3 c=(texture2D(uT,vU+vec2(-uPx.x,-uPx.y)).rgb+texture2D(uT,vU+vec2(uPx.x,-uPx.y)).rgb+texture2D(uT,vU+vec2(-uPx.x,uPx.y)).rgb+texture2D(uT,vU+vec2(uPx.x,uPx.y)).rgb)*.25;float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b)),s=(m-n)/(m+1e-4);float k=smoothstep(uTh,uTh+uKn,m)*mix(.4,1.,s);gl_FragColor=vec4(c*k,1.);}',['aP']),
    // a 9-tap Gaussian along uD (texels)
    bl:program(VS,'precision mediump float;uniform sampler2D uT;uniform vec2 uD;varying vec2 vU;void main(){vec3 c=texture2D(uT,vU).rgb*.227;c+=(texture2D(uT,vU+uD*1.385).rgb+texture2D(uT,vU-uD*1.385).rgb)*.316;c+=(texture2D(uT,vU+uD*3.231).rgb+texture2D(uT,vU-uD*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}',['aP']),
    // a plain copy (down to the next level)
    cp:program(VS,'precision mediump float;uniform sampler2D uT;uniform vec2 uPx;varying vec2 vU;void main(){gl_FragColor=vec4((texture2D(uT,vU+uPx).rgb+texture2D(uT,vU-uPx).rgb+texture2D(uT,vU+vec2(uPx.x,-uPx.y)).rgb+texture2D(uT,vU-vec2(uPx.x,-uPx.y)).rgb)*.25,1.);}',['aP']),
    // the three levels added over the frame
    co:program(VS,'precision mediump float;uniform sampler2D uA,uB,uC;uniform vec3 uK;varying vec2 vU;void main(){vec3 c=texture2D(uA,vU).rgb*uK.x+texture2D(uB,vU).rgb*uK.y+texture2D(uC,vU).rgb*uK.z;gl_FragColor=vec4(c,1.);}',['aP'])};
  RGX.buf=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,RGX.buf);G.bufferData(G.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),G.STATIC_DRAW);
  RGX.ok=true}catch(e){RGX.err=String(e&&e.message||e);console.warn('bloom unavailable',e)}return RGX.ok}
function rgxTex(w,h,fmt){const t=G.createTexture();G.bindTexture(G.TEXTURE_2D,t);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MAG_FILTER,G.LINEAR);
  G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE);G.texImage2D(G.TEXTURE_2D,0,fmt||G.RGB,w,h,0,fmt||G.RGB,G.UNSIGNED_BYTE,null);return t}
function rgxFbo(w,h){const t=rgxTex(w,h),f=G.createFramebuffer();G.bindFramebuffer(G.FRAMEBUFFER,f);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,t,0);
  const ok=G.checkFramebufferStatus(G.FRAMEBUFFER)===G.FRAMEBUFFER_COMPLETE;G.bindFramebuffer(G.FRAMEBUFFER,null);if(!ok)throw new Error('bloom framebuffer incomplete');return{t,f,w,h}}
function rgxFree(){for(const k in RGX.F){const L=RGX.F[k];G.deleteFramebuffer(L.f);G.deleteTexture(L.t)}if(RGX.T.scene)G.deleteTexture(RGX.T.scene);RGX.F={};RGX.T={};RGX.w=RGX.h=0}
// the targets follow the canvas and the quality's first-level scale
function rgxTargets(Q){const w=glc.width,h=glc.height,key=w+'x'+h+'/'+Q.d;if(RGX.key===key)return;rgxFree();RGX.key=key;RGX.w=w;RGX.h=h;
  RGX.T.scene=rgxTex(w,h);const d=Q.d,s=(n,k)=>Math.max(1,Math.round(n/k));
  RGX.F.a1=rgxFbo(s(w,d),s(h,d));RGX.F.b1=rgxFbo(s(w,d),s(h,d));RGX.F.a2=rgxFbo(s(w,d*2),s(h,d*2));RGX.F.b2=rgxFbo(s(w,d*2),s(h,d*2));RGX.F.a3=rgxFbo(s(w,d*4),s(h,d*4));RGX.F.b3=rgxFbo(s(w,d*4),s(h,d*4))}
function rgxPass(P,dst,tex,set){G.useProgram(P.p);if(dst){G.bindFramebuffer(G.FRAMEBUFFER,dst.f);G.viewport(0,0,dst.w,dst.h)}else{G.bindFramebuffer(G.FRAMEBUFFER,null);G.viewport(0,0,glc.width,glc.height)}
  if(tex){G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,tex);G.uniform1i(P.u.uT,0)}if(set)set();G.bindBuffer(G.ARRAY_BUFFER,RGX.buf);attribs([2],2);G.drawArrays(G.TRIANGLES,0,3)}
function rgxBlur(a,b){const P=RGX.prog.bl;rgxPass(P,b,a.t,()=>G.uniform2f(P.u.uD,1/a.w,0));rgxPass(P,a,b.t,()=>G.uniform2f(P.u.uD,0,1/a.h))}
function rgxBloom(){const Q=RGX.Q[RGX.q];if(!Q||!W||!rgxInit())return;const w=glc.width,h=glc.height;if(w<16||h<16)return;
  const dep=G.isEnabled(G.DEPTH_TEST),cull=G.isEnabled(G.CULL_FACE),sc=G.isEnabled(G.SCISSOR_TEST);
  try{rgxTargets(Q);G.disable(G.DEPTH_TEST);G.disable(G.CULL_FACE);G.disable(G.SCISSOR_TEST);G.disable(G.BLEND);G.depthMask(false);
    // the finished frame, into a texture
    G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,RGX.T.scene);G.copyTexSubImage2D(G.TEXTURE_2D,0,0,0,0,0,w,h);
    const F=RGX.F,br=RGX.prog.br,cp=RGX.prog.cp;
    rgxPass(br,F.a1,RGX.T.scene,()=>{G.uniform1f(br.u.uTh,Q.th);G.uniform1f(br.u.uKn,Q.kn);G.uniform2f(br.u.uPx,.5/w,.5/h)});
    rgxBlur(F.a1,F.b1);
    rgxPass(cp,F.a2,F.a1.t,()=>G.uniform2f(cp.u.uPx,.5/F.a1.w,.5/F.a1.h));rgxBlur(F.a2,F.b2);
    rgxPass(cp,F.a3,F.a2.t,()=>G.uniform2f(cp.u.uPx,.5/F.a2.w,.5/F.a2.h));rgxBlur(F.a3,F.b3);
    // added over the frame
    const co=RGX.prog.co;G.useProgram(co.p);G.bindFramebuffer(G.FRAMEBUFFER,null);G.viewport(0,0,w,h);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);
    G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,F.a1.t);G.activeTexture(G.TEXTURE1);G.bindTexture(G.TEXTURE_2D,F.a2.t);G.activeTexture(G.TEXTURE2);G.bindTexture(G.TEXTURE_2D,F.a3.t);
    G.uniform1i(co.u.uA,0);G.uniform1i(co.u.uB,1);G.uniform1i(co.u.uC,2);G.uniform3f(co.u.uK,Q.k[0],Q.k[1],Q.k[2]);G.bindBuffer(G.ARRAY_BUFFER,RGX.buf);attribs([2],2);G.drawArrays(G.TRIANGLES,0,3);
    RGX.n=(RGX.n||0)+1}
  catch(e){RGX.err=String(e&&e.message||e);RGX.Q.medium=RGX.Q.high=null;console.warn('bloom off:',e)}
  finally{G.bindFramebuffer(G.FRAMEBUFFER,null);G.viewport(0,0,w,h);G.activeTexture(G.TEXTURE2);G.bindTexture(G.TEXTURE_2D,null);G.activeTexture(G.TEXTURE1);G.bindTexture(G.TEXTURE_2D,null);G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,null);
    G.disable(G.BLEND);G.depthMask(true);if(dep)G.enable(G.DEPTH_TEST);if(cull)G.enable(G.CULL_FACE);if(sc)G.enable(G.SCISSOR_TEST);curMesh=null}}
{const o=draw3D;draw3D=function(){const r=o.apply(this,arguments);try{rgxBoomDraw()}catch(e){if(!RGX.berr){RGX.berr=String(e&&e.message||e);console.warn('explosion layer:',e)}}try{rgxBloom()}catch(e){}return r}}

// ---- the setting: a Graphics row in the Sound pop-up
function rgxSetUi(){const s=$('gfxQ');if(s)s.value=RGX.q}
function rgxUi(){const pop=$('sndPop');if(!pop||$('gfxQ'))return;const row=document.createElement('div');row.className='sprow';
  row.innerHTML='<label for="gfxQ">Graphics</label><select id="gfxQ" aria-label="Graphics quality"><option value="low">Low: no glow</option><option value="medium">Medium: glow</option><option value="high">High: full glow</option></select>';
  pop.appendChild(row);const s=$('gfxQ');s.value=RGX.q;s.addEventListener('change',()=>rgxSetQ(s.value));s.addEventListener('keydown',e=>e.stopPropagation())}
try{rgxUi()}catch(e){}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{try{rgxUi()}catch(e){}});

// ---- the art pack: textures in a file beside the page (test/art/pack1.json, made by tools/art/make_pack.py), not inlined in it.
// Fetched once in the background; until it arrives (or if it can't be read, as from a file:// page) the game draws as before.
// The server's own page never loads it.
const RART={ok:false,err:null,img:{},info:{},gl:{}};
async function rgxArtLoad(){if(RGX.srv)return;try{const r=await fetch('art/pack1.json',{cache:'no-cache'});if(!r.ok)throw new Error('art pack '+r.status);const j=await r.json();
    for(const k in j.tex){const T=j.tex[k],im=new Image();im.src=T.png;await im.decode();RART.img[k]=im;RART.info[k]=T}RART.ok=true}
  catch(e){RART.err=String(e&&e.message||e);console.warn('art pack unavailable:',RART.err)}}
rgxArtLoad();
// a pack texture on the GPU (made on first use); null until the pack is in
function rgxArtTex(k){if(RART.gl[k])return RART.gl[k];if(!RART.ok||!RART.img[k]||typeof G==='undefined'||!G)return null;const T=RART.info[k],t=G.createTexture();G.bindTexture(G.TEXTURE_2D,t);
  G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,false);G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,RART.img[k]);
  const rep=T.wrap==='repeat';G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_S,rep?G.REPEAT:G.CLAMP_TO_EDGE);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_T,rep?G.REPEAT:G.CLAMP_TO_EDGE);
  if(rep){G.generateMipmap(G.TEXTURE_2D);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR)}else G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MAG_FILTER,G.LINEAR);G.bindTexture(G.TEXTURE_2D,null);
  return RART.gl[k]=t}

// ---- textured surfaces: ship, station and outpost hulls carry the pack's hull plates (Medium and High). The models have no
// texture coordinates of their own, so the plates are laid on from the model's own coordinates along each face's normal
// (triplanar), at a fixed size in metres whatever the hull's scale. Glowing faces stay plain. The model shader (12_render.js's
// PM) gets the lines below added as it is compiled; uHx (amount, tiles per model unit, the texture's mean) is zero on every
// other draw, so rooms, planets, suits and the rest draw as before.
const RTX={tile:24,amt:{medium:.4,high:.5},on:new WeakSet()};
{const o=program;program=function(vs,fs,at){if(typeof fs==='string'&&fs.indexOf('uniform vec4 uTx;')>=0&&fs.indexOf('vec3 c=vC.rgb*uTint;')>=0&&fs.indexOf('void main(){')>=0){
    fs=fs.replace('void main(){','uniform sampler2D uHT;uniform vec4 uHx;float rgxHull(){vec3 w=abs(vON);w/=w.x+w.y+w.z+1e-4;vec3 p=vO*uHx.y;return(texture2D(uHT,p.yz).r*w.x+texture2D(uHT,p.xz).r*w.y+texture2D(uHT,p.xy).r*w.z)/uHx.z;}void main(){')
      .replace('vec3 c=vC.rgb*uTint;','vec3 c=vC.rgb*uTint;if(uHx.x>0.)c*=mix(1.,rgxHull(),uHx.x*(1.-clamp(vC.a,0.,1.)));')}
  return o.call(this,vs,fs,at)}}
function rgxMark(m){if(m&&typeof m==='object'&&m.mode!==G.LINES)RTX.on.add(m);return m}
{const o=shipMesh;shipMesh=function(fac,cls){const r=o.apply(this,arguments);try{if(r&&fac!=='brood')rgxMark(r.hull)}catch(e){}return r}}
{const o=stationMesh;stationMesh=function(fac){const r=o.apply(this,arguments);try{if(r&&fac!=='brood'){rgxMark(r.core);rgxMark(r.spin)}}catch(e){}return r}}
{const o=outpostMesh;outpostMesh=function(){const r=o.apply(this,arguments);try{rgxMark(r)}catch(e){}return r}}
{const o=drawMesh;drawMesh=function(m,model){const a=RTX.amt[RGX.q];if(!a||!RTX.on.has(m)||!PM||!PM.u.uHx)return o.apply(this,arguments);const T=rgxArtTex('hull');if(!T)return o.apply(this,arguments);
  const s=Math.hypot(model[0],model[1],model[2])||1;G.activeTexture(G.TEXTURE3);G.bindTexture(G.TEXTURE_2D,T);G.uniform1i(PM.u.uHT,3);G.activeTexture(G.TEXTURE0);
  G.uniform4f(PM.u.uHx,a,s/RTX.tile,RART.info.hull.mean||.8,0);try{return o.apply(this,arguments)}finally{G.uniform4f(PM.u.uHx,0,0,1,0);RGX.tx=(RGX.tx||0)+1}}}

// ---- textured, animated explosions: every blast (fxBoom) also gets a fireball that turns to smoke, from the pack's 16-frame
// flipbook, drawn in three turning layers after the 3D view (depth-tested against it) and before the bloom (Medium and High).
// The game's own sparks and flash still play over it.
const REX={L:[],max:24,prog:null,buf:null,arr:new Float32Array(24*3*6*8)};
{const o=fxBoom;fxBoom=function(p,r){const res=o.apply(this,arguments);try{if(RGX.q!=='low'&&W&&p){if(REX.L.length>=REX.max)REX.L.shift();REX.L.push({x:p.x,y:p.y,z:p.z,r:Math.max(8,r||20),t0:W.t,life:1.5+Math.min(1.5,(r||20)/120),sd:Math.random()*6.28})}}catch(e){}return res}}
function rgxBoomDraw(){if(RGX.q==='low'||!W||!REX.L.length)return;const T=rgxArtTex('boom');if(!T)return;const t=W.t;REX.L=REX.L.filter(b=>t-b.t0<b.life&&t>=b.t0);if(!REX.L.length)return;
  if(!REX.prog){REX.prog=program('attribute vec3 aP;attribute vec2 aU;attribute vec3 aF;uniform mat4 uVP;varying vec2 vU;varying vec3 vF;void main(){vU=aU;vF=aF;gl_Position=uVP*vec4(aP,1.);}',
    'precision mediump float;uniform sampler2D uT;varying vec2 vU;varying vec3 vF;vec2 at(float f){return(vec2(mod(f,4.),floor(f/4.))+.02+vU*.96)*.25;}void main(){vec4 a=texture2D(uT,at(vF.x)),b=texture2D(uT,at(min(vF.x+1.,15.)));gl_FragColor=mix(a,b,vF.y)*vF.z;}',['aP','aU','aF']);REX.buf=G.createBuffer()}
  const A=REX.arr;let n=0;
  for(const b of REX.L){const k=(t-b.t0)/b.life,fr=k*15,f0=Math.floor(fr),fm=fr-f0,fade=Math.min(1,(1-k)*4)*Math.min(1,k*30+.2);
    // the cards are pulled toward the camera by most of their size, so a hull beside the blast doesn't slice them with a hard edge
    const S0=b.r*(2.2+1.6*Math.sqrt(k)),vx=cam.x-b.x,vy=cam.y-b.y,vz=cam.z-b.z,vd=Math.hypot(vx,vy,vz)||1,pull=Math.min(S0*.9,vd*.5)/vd,bx=b.x+vx*pull,by=b.y+vy*pull,bz=b.z+vz*pull;
    for(let L=0;L<3;L++){const s=S0*(1-L*.18),ang=b.sd+L*2.1+t*(L%2?.35:-.25),ca=Math.cos(ang)*s,sa=Math.sin(ang)*s;
      const rx=-cX.x*ca+cY.x*sa,ry=-cX.y*ca+cY.y*sa,rz=-cX.z*ca+cY.z*sa,ux=-(-cX.x*sa)+cY.x*ca,uy=cX.y*sa+cY.y*ca,uz=cX.z*sa+cY.z*ca,a=fade*(L?.35:.6);
      const P=(sx,sy,u,v)=>{const o=n*8;A[o]=bx+rx*sx+ux*sy;A[o+1]=by+ry*sx+uy*sy;A[o+2]=bz+rz*sx+uz*sy;A[o+3]=u;A[o+4]=v;A[o+5]=f0;A[o+6]=fm;A[o+7]=a;n++};
      P(-1,-1,0,1);P(1,-1,1,1);P(1,1,1,0);P(-1,-1,0,1);P(1,1,1,0);P(-1,1,0,0)}}
  const pr=REX.prog;G.useProgram(pr.p);G.uniformMatrix4fv(pr.u.uVP,false,VP);G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,T);G.uniform1i(pr.u.uT,0);
  G.enable(G.DEPTH_TEST);G.depthMask(false);G.enable(G.BLEND);G.blendFuncSeparate(G.ONE,G.ONE_MINUS_SRC_ALPHA,G.ZERO,G.ONE);
  G.bindBuffer(G.ARRAY_BUFFER,REX.buf);G.bufferData(G.ARRAY_BUFFER,A.subarray(0,n*8),G.DYNAMIC_DRAW);attribs([3,2,3],8);G.drawArrays(G.TRIANGLES,0,n);
  G.disable(G.BLEND);G.depthMask(true);G.bindTexture(G.TEXTURE_2D,null);curMesh=null;RGX.bx=(RGX.bx||0)+1}
