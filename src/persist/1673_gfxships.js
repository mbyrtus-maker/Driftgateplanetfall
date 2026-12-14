// ============================================================ Graphics overhaul, phase 3: ships and stations (Matt, 14 Dec 2026)
// "Keep each faction's silhouette and add materials, panel lights and lit engines. Hulls we built ourselves (capitals, the Brood,
// Freehold) get the same treatment rather than being replaced." No model changes: every hull keeps its triangles. On Medium and
// High, once the art pack is in:
//  1. hull materials: each side has its own plating instead of phase 1's one shared plate (Halcyon clean pale panels, Varkesh
//     heavy bolted armour, Ostrova ribbed industrial plating, the Unbound welded scrap patches, the Freehold and every other civil
//     hull riveted courses), laid on from the model's own coordinates as before, and a sun highlight (a glint where a face
//     mirrors the sun and a faint rim light), strong on Halcyon's polished hulls, dull on the Unbound's;
//  2. panel lights: small steady lights and light strips in the plating, and running lights in the side's own colour that blink
//     slowly; the bloom picks them up. A wreck, a breached outpost or a station knocked offline shows none;
//  3. lit engines: a soft halo round every nozzle and a hot flare on the afterburner, both swelling as the drive opens up, and
//     (High) a heat haze that bends the view behind a working drive;
//  4. the Brood: a chitin skin with veins that glow, and a slow glow that travels along their lit parts;
//  5. stations and outposts: their owner's plating, rows of lit windows round their walls, lights round every docking bay's
//     mouth (capital ships' bays too) that run toward the door, and slow beacons at their ends.
// How, without touching the frozen 12_render.js: the model shader (PM) gets more lines as it is compiled (as phase 1 did), all
// behind a uniform that is zero on every draw but a marked hull's; meshes are marked with their side as they are built; the
// engine, bay and beacon lights are cards in phase 2's effects pass (RFX.extra); the haze is one more pass after it.
// Low draws exactly as before, and so does the galaxy server's own page (always Low), a walk on foot, and a page without the
// art pack (then phase 1's shared plate is used as before). Display only.
// See "Graphics overhaul, phase 3: ships and stations" in PLANETFALL_DESIGN.md.
const RSH={on:false,info:new WeakMap(),ext:new WeakMap(),th:new WeakMap(),n:0,cnt:{eng:0,haze:0,bay:0,bcn:0,hz:0},err:null,
  // how much of the plating shows, by quality
  amt:{medium:.75,high:1},
  // the materials: texture and channel, how much the plating shows, the sun glint (strength, tightness), rim light, the
  // panel lights' colour and strength, the mean of the plating (filled in from the pack)
  M:{hal:{tex:'hullA',ch:0,a:.5,sp:.3,sh:34,rim:.1,pl:[.78,.95,1],li:1},
    var:{tex:'hullA',ch:1,a:.62,sp:.16,sh:12,rim:.05,pl:[1,.66,.36],li:1},
    ost:{tex:'hullA',ch:2,a:.58,sp:.22,sh:20,rim:.08,pl:[.86,.8,1],li:1},
    pir:{tex:'hullB',ch:0,a:.66,sp:.08,sh:7,rim:.03,pl:[1,.78,.45],li:.6},
    civ:{tex:'hullB',ch:1,a:.55,sp:.18,sh:18,rim:.07,pl:[1,.92,.74],li:.9},
    bro:{tex:'hullB',ch:2,a:.7,sp:.28,sh:26,rim:.14,pl:[0,0,0],li:0,vein:1,vth:.52}},
  none:{},amt0:null,hz:[],hzArr:new Float32Array(64*6*6),_a:{x:0,y:0,z:0},_b:{x:0,y:0,z:0},_c:{x:0,y:0,z:0},_w:{x:0,y:0,z:0,nx:0,ny:0,nz:1,ux:0,uy:1,uz:0,q:null,b:null}};
function rshReady(){if(RSH.off||RGX.q==='low'||!RART.ok||!RART.info.hullA||!RART.info.hullB||!RART.info.hullL||!W)return false;if(typeof HT!=='undefined'&&HT)return false;
  return !!(PM&&PM.u.uSx&&rgxArtTex('hullA')&&rgxArtTex('hullB')&&rgxArtTex('hullL'))}
// the material and the paint of a mesh side ('halcyon', 'pirate', 'brood', 'player', 'cz:<line>:<paint>', 'co:#hex', 'qv:<model>', ...)
function rshPaint(fac){let s=String(fac||'neutral');if(s.startsWith('cz:')){s=s.split(':').slice(2).join(':')||'neutral'}return s}
function rshMat(fac){let s=rshPaint(fac);if(s==='brood'||s.startsWith('qv:'))return'bro';try{if(s==='player')s=fmFac('player')||s}catch(e){}
  return s==='halcyon'?'hal':s==='varkesh'?'var':s==='ostrova'||s==='ostcap'?'ost':s==='pirate'||s==='wraith'?'pir':'civ'}
function rshCol(fac){const s=rshPaint(fac);try{return hexRGB(sideCol(s.startsWith('qv:')?'brood':s==='ostcap'?'ostrova':s==='wraith'?'pirate':s))}catch(e){return[.6,.7,.9]}}
// mark a mesh (or every mesh an object holds) with its side; kind 'ship' or 'st' (a station, outpost or building: it gets windows)
function rshTag(m,fac,kind){if(!m||typeof m!=='object')return;if(m.buf){if(m.mode===G.LINES||RSH.info.has(m))return;let R=1;const d=m.data;
    if(d){let r2=0;for(let i=0;i+2<d.length;i+=10){const q=d[i]*d[i]+d[i+1]*d[i+1]+d[i+2]*d[i+2];if(q>r2)r2=q}R=Math.sqrt(r2)||1}
    RSH.info.set(m,{mat:rshMat(fac),col:rshCol(fac),kind:kind||'ship',R});return}
  for(const k in m){const v=m[k];if(v&&typeof v==='object'&&v.buf)rshTag(v,fac,kind)}}
{const o=mdlMesh;mdlMesh=function(name,fac){const m=o.apply(this,arguments);try{rshTag(m,fac,MDL.i[name]&&MDL.i[name].k==='ship'?'ship':'st')}catch(e){}return m}}
{const o=shipMesh;shipMesh=function(fac){const r=o.apply(this,arguments);try{if(r&&r.hull&&!RSH.info.has(r.hull))rshTag(r.hull,fac,'ship')}catch(e){}return r}}
{const o=stationMesh;stationMesh=function(fac,kind){const r=o.apply(this,arguments);try{if(r&&r.core&&!RSH.info.has(r.core))rshTag(r,kind==='haven'?'pirate':fac,'st')}catch(e){}return r}}
{const o=outpostMesh;outpostMesh=function(type,owner){const r=o.apply(this,arguments);try{if(r&&!RSH.info.has(r))rshTag(r,owner||'neutral','st')}catch(e){}return r}}
{const o=broodOrgans;broodOrgans=function(){const r=o.apply(this,arguments);try{if(r&&!RSH.info.has(r))rshTag(r,'brood','st')}catch(e){}return r}}
{const o=turretMesh;turretMesh=function(fac){const r=o.apply(this,arguments);try{if(r&&r.head&&!RSH.info.has(r.head))rshTag(r,fac||'neutral','ship')}catch(e){}return r}}
{const o=gturretMesh;gturretMesh=function(fac){const r=o.apply(this,arguments);try{if(r&&r.hull&&!RSH.info.has(r.hull))rshTag(r,fac||'neutral','ship')}catch(e){}return r}}
{const o=hgMesh;hgMesh=function(fac){const r=o.apply(this,arguments);try{if(r&&!RSH.info.has(r))rshTag(r,fac,'st')}catch(e){}return r}}

// lit windows and crystal take a little more of their side's own light (phase 1 lit them all the same warm white, which turned
// Ostrova's crystal vanes cream)
{const o=mdlPal;mdlPal=function(fac){const P=o.apply(this,arguments);try{if(!rgxGlowOn()||!P||!P.c||!P.e||P.e[6]!==1)return P;const m=rshMat(fac);if(m==='bro')return P;
  const F=rshCol(fac),k=m==='ost'?.62:m==='hal'?.3:m==='var'?.3:.2,c=P.c.slice();c[6]=mixC(m==='ost'?[.92,.9,1]:[1,.88,.64],F,k);return{c,e:P.e}}catch(e){return P}}}
// ---- the model shader's new lines. uSx (amount, tiles per model unit, the plating's mean, time) is zero on every draw but a
// marked hull's. uSy: glint strength and tightness, panel lights, windows. uSz: Brood glow speed, rim light, vein threshold,
// vein glow. uSc picks the side's plating from the texture's three channels; uSl is the side's colour (running lights, veins),
// uSp the panel lights' colour. The view direction comes from the vertex shader (uSv: the camera).
{const o=program;program=function(vs,fs,at){
  const A1='void main(){',A2='else if(uTx.x<0.)c*=mix(wsuit(),1.,clamp(vC.a,0.,1.));',A3='vec3 col=mix(lit,c,vC.a)+uEm;',V1='varying vec3 vO,vON;',V2='vD=length(w.xyz);';
  if(typeof fs==='string'&&typeof vs==='string'&&fs.indexOf('uniform vec4 uTx;')>=0&&fs.indexOf(A1)>=0&&fs.indexOf(A2)>=0&&fs.indexOf(A3)>=0&&vs.indexOf(V1)>=0&&vs.indexOf(V2)>=0&&fs.indexOf('vec3 c=vC.rgb*uTint;')>=0){
    vs=vs.replace(V1,V1+'varying vec3 vSV;uniform vec3 uSv;').replace(V2,V2+'vSV=normalize(uSv-w.xyz);');
    fs=fs.replace(A1,'uniform sampler2D uSA,uSB;uniform vec4 uSx,uSy,uSz;uniform vec3 uSc,uSl,uSp;varying vec3 vSV;'+A1)
      .replace(A2,A2+'float rsA=1.;vec3 rsM=vec3(0.);if(uSx.x>0.){vec3 sw=abs(vON);sw*=sw;sw*=sw;sw/=sw.x+sw.y+sw.z+1e-4;vec3 sp=vO*uSx.y;vec2 px=sp.zy,py=sp.xz,pz=sp.xy;'
        +'float sa=dot(texture2D(uSA,px).rgb,uSc)*sw.x+dot(texture2D(uSA,py).rgb,uSc)*sw.y+dot(texture2D(uSA,pz).rgb,uSc)*sw.z;vec3 mx=texture2D(uSB,px).rgb,my=texture2D(uSB,py).rgb,mz=texture2D(uSB,pz).rgb;'
        +'float sk=1.-clamp((vC.a-.1)*4.,0.,1.);rsM=vec3(mx.rg*sw.x+my.rg*sw.y+mz.rg*sw.z,mx.b*sw.x+mz.b*sw.z)*sk;rsA=sa/uSx.z;c*=mix(1.,min(rsA,1.45),uSx.x*sk);}')
      .replace(A3,A3+'if(uSx.x>0.){vec3 sv=normalize(vSV);float nv=max(dot(n,sv),0.);vec3 sh=normalize(uL+sv);float sg=1.-clamp(vC.a*1.5,0.,1.);'
        +'col+=uSun*mix(vec3(1.),c*1.7,.6)*(pow(max(dot(n,sh),0.),uSy.y)*uSy.x*step(.001,d)*min(rsA,1.2)+pow(1.-nv,3.)*uSz.y*(.25+.75*d))*sg;vec3 rx=max(col-.62,0.);col=mix(col,min(col,vec3(.62))+.3*(1.-exp(-rx/.3)),sg);'
        +'float bl=.5+.5*sin(uSx.w*1.7+dot(floor(vO*uSx.y),vec3(1.7,2.3,3.1)));bl*=bl;col+=uSp*rsM.r*uSy.z+uSl*rsM.g*uSy.z*1.4*bl+vec3(1.,.84,.58)*rsM.b*uSy.w;'
        +'if(uSz.w>0.){float wv=.5+.5*sin(uSx.w*uSz.x-(vO.z*2.+vO.x)*uSx.y*1.5);col+=c*vC.a*(wv-.45)*.5+uSl*smoothstep(uSz.z,uSz.z+.25,rsA*uSx.z)*uSz.w*(.25+.75*wv)*sg;}}')}
  return o.call(this,vs,fs,at)}}
// the tile's size in metres for a hull of this size in the world: a fighter's plates are smaller than a station's
function rshTile(Rw){return clamp(5+3.2*Math.sqrt(Rw),12,110)}
{const o=drawMesh;drawMesh=function(m,model,tint){const I=RSH.on?RSH.info.get(m):null;if(!I)return o.apply(this,arguments);const M=RSH.M[I.mat],u=PM.u,q=RSH.amt[RGX.q]||1;
  const s=Math.hypot(model[0],model[1],model[2])||1,tile=rshTile(I.R*s),inf=RART.info[M.tex],mean=(inf.mean&&inf.mean[M.ch])||.75;
  // a wreck, a breached outpost, an offline station: dark, no lights
  const dead=tint&&tint[0]+tint[1]+tint[2]<2.2?0:1,li=M.li*dead*q,st=I.kind==='st';
  G.activeTexture(G.TEXTURE3);G.bindTexture(G.TEXTURE_2D,rgxArtTex(M.tex));G.uniform1i(u.uSA,3);G.activeTexture(G.TEXTURE4);G.bindTexture(G.TEXTURE_2D,rgxArtTex('hullL'));G.uniform1i(u.uSB,4);G.activeTexture(G.TEXTURE0);
  G.uniform3f(u.uSc,M.ch===0?1:0,M.ch===1?1:0,M.ch===2?1:0);G.uniform3f(u.uSl,I.col[0],I.col[1],I.col[2]);G.uniform3f(u.uSp,M.pl[0],M.pl[1],M.pl[2]);G.uniform3f(u.uSv,cam.x,cam.y,cam.z);
  G.uniform4f(u.uSy,M.sp*q*(dead?1:.4)*(st?.5:1),M.sh,li*1.5,st?li*1.25:0);G.uniform4f(u.uSz,1.6,M.rim*q,M.vth||9,(M.vein||0)*dead*q);
  G.uniform4f(u.uSx,M.a*q,s/tile,mean,W?W.t%600:0);
  try{return o.apply(this,arguments)}finally{G.uniform4f(u.uSx,0,0,1,0);RSH.n++;RGX.tx=(RGX.tx||0)+1}}}
// for the frame: on or off; while on, phase 1's shared plate stands down
{const o=draw3D;draw3D=function(){let on=false;try{on=rshReady()}catch(e){}RSH.on=on;if(!RSH.amt0)RSH.amt0=RTX.amt;RTX.amt=on?RSH.none:RSH.amt0;
  try{return o.apply(this,arguments)}finally{RSH.on=false;RTX.amt=RSH.amt0}}}

// ---- lit engines: a halo round each nozzle and a hot flare on the afterburner, sized by how hard the drive is working (eased,
// so it swells and dies down); on High each working drive also leaves a strip of heat haze behind it (drawn by rshHaze)
function rshThrust(e,t){let s=RSH.th.get(e);if(!s){s={v:0,t};RSH.th.set(e,s)}const dt=clamp(t-s.t,0,.2),tg=e.thrusting?(e.boosting?1:.6):.1;s.t=t;s.v+=(tg-s.v)*Math.min(1,dt*(tg>s.v?5:2.2));return s.v}
function rshEngines(C,t){const f=RSH._a,u=RSH._b,hi=RGX.q==='high';
  for(const e of W.ents){if(e.type!=='ship'||!e.alive||e.role==='limpet')continue;if(e.isPlayer&&(S.player.docked||W.dead||cam.mode==='cockpit'))continue;if(W.bridge&&e===W.bridge.f)continue;
    const sc=e.st.radius*1.25;if(!inView(e.x,e.y,e.z,sc*3))continue;const cd=Math.hypot(e.x-cam.x,e.y-cam.y,e.z-cam.z);if(cd>sc*260)continue;
    const m=shipMesh(meshFac(e),e.cls);if(!m||!m.eng||!m.eng.length)continue;const th=rshThrust(e,t);
    const c=rgb((e.isPlayer?S.player.trail:e.trail)||(e.isPlayer?FAC(e.fac).col:sideCol(e.side))),hot=mixC(c,[1,1,1],.55),fk=1+.06*Math.sin(t*37+sc);qRot(e.q,0,0,-1,f);
    for(const en of m.eng){qRot(e.q,en[0]*sc,en[1]*sc,en[2]*sc,u);const ex=e.x+u.x,ey=e.y+u.y,ez=e.z+u.z,rr=en[3]*sc;RSH.cnt.eng++;
      rfxCard(ex+f.x*rr*.6,ey+f.y*rr*.6,ez+f.z*rr*.6,rr*(2.6+3.4*th)*fk,0,C.glow,c,.07+.15*th,0);
      if(th>.7)rfxCard(ex+f.x*rr*.5,ey+f.y*rr*.5,ez+f.z*rr*.5,rr*(2.5+3*th)*fk,.4+sc,C.flare,hot,(th-.7)*.8,0);
      if(hi&&th>.3&&cd<sc*90&&RSH.hz.length<64)RSH.hz.push([ex,ey,ez,f.x,f.y,f.z,rr*(9+16*th)+sc*.4,rr*(2+1.6*th),(th-.3)*1.4*clamp(rr*90/cd,0,1)])}}}
// the haze: the finished frame is copied once, and each strip redraws what is behind it a little displaced by a moving ripple
function rshHaze(){const L=RSH.hz;if(!L.length)return;const n0=L.length;try{if(!RSH.on&&!(RGX.q==='high'))return;const w=glc.width,h=glc.height;if(w<16||h<16)return;
  if(!RSH.hzProg){RSH.hzProg=program('attribute vec3 aP;attribute vec3 aU;uniform mat4 uVP;varying vec3 vU;void main(){vU=aU;gl_Position=uVP*vec4(aP,1.);}',
    'precision mediump float;uniform sampler2D uT;uniform vec2 uR;uniform float uTm;varying vec3 vU;void main(){vec2 s=gl_FragCoord.xy*uR;float m=smoothstep(0.,.1,vU.x)*(1.-vU.x)*(1.-vU.y*vU.y);float a=vU.x*9.-uTm*8.,b=vU.y*3.;'
    +'vec2 o=vec2(sin(a*2.3+sin(b*2.+uTm*3.)*1.5)+sin(a*5.1+b*4.),cos(a*3.1-b*3.)+sin(a*6.7+uTm*2.))*.5;gl_FragColor=vec4(texture2D(uT,s+o*m*vU.z).rgb,1.);}',['aP','aU']);RSH.hzBuf=G.createBuffer()}
  if(!RSH.hzTex||RSH.hzW!==w||RSH.hzH!==h){if(RSH.hzTex)G.deleteTexture(RSH.hzTex);RSH.hzTex=rgxTex(w,h);RSH.hzW=w;RSH.hzH=h}
  const A=RSH.hzArr;let n=0;
  for(const z of L){const x1=z[0],y1=z[1],z1=z[2],dx=z[3]*z[6],dy=z[4]*z[6],dz=z[5]*z[6],vx=x1+dx*.5-cam.x,vy=y1+dy*.5-cam.y,vz=z1+dz*.5-cam.z;
    let sx=dy*vz-dz*vy,sy=dz*vx-dx*vz,sz=dx*vy-dy*vx;const l=Math.hypot(sx,sy,sz)||1,wd=z[7];sx=sx/l*wd;sy=sy/l*wd;sz=sz/l*wd;const am=z[8]*.0042;
    const P=(k,v)=>{const o=n*6;A[o]=x1+dx*k+sx*v;A[o+1]=y1+dy*k+sy*v;A[o+2]=z1+dz*k+sz*v;A[o+3]=k;A[o+4]=v;A[o+5]=am;n++};
    P(0,-1);P(1,-1);P(1,1);P(0,-1);P(1,1);P(0,1)}
  G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,RSH.hzTex);G.copyTexSubImage2D(G.TEXTURE_2D,0,0,0,0,0,w,h);
  const pr=RSH.hzProg;G.useProgram(pr.p);G.uniformMatrix4fv(pr.u.uVP,false,VP);G.uniform1i(pr.u.uT,0);G.uniform2f(pr.u.uR,1/w,1/h);G.uniform1f(pr.u.uTm,W.t%600);
  G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL);G.depthMask(false);G.disable(G.BLEND);G.disable(G.CULL_FACE);
  G.bindBuffer(G.ARRAY_BUFFER,RSH.hzBuf);G.bufferData(G.ARRAY_BUFFER,A.subarray(0,n*6),G.DYNAMIC_DRAW);attribs([3,3],6);G.drawArrays(G.TRIANGLES,0,n);
  G.depthMask(true);G.bindTexture(G.TEXTURE_2D,null);curMesh=null;RSH.cnt.haze++;RSH.cnt.hz+=n0}finally{L.length=0}}
{const o=rgxBoomDraw;rgxBoomDraw=function(){const r=o.apply(this,arguments);try{rshHaze()}catch(e){RSH.hz.length=0;if(!RSH.err){RSH.err=String(e&&e.message||e);console.warn('heat haze:',e)}}return r}}

// ---- docking-bay lights: lamps along the top and bottom of every bay's mouth, lit in turn toward the middle (stations,
// outposts, capital ships and a corvette's hangar pod: every host 643_bays.js gives a bay)
function rshBays(C,t){let hosts;try{hosts=bayHosts()}catch(e){return}const w=RSH._w;if(!w.q)w.q=q0();
  for(const E of hosts){let D;try{D=bayDescs(E)}catch(e){D=null}if(!D)continue;const R=E.type==='ship'?E.st.radius*2.5:(E.r||95)*2.2;if(!inView(E.x,E.y,E.z,R))continue;
    for(let i=0;i<D.length;i++){bayWorld(E,i,w);const b=w.b,dist=Math.hypot(cam.x-w.x,cam.y-w.y,cam.z-w.z)||1;if(dist>b.w*260)continue;
      // only from in front of the mouth
      const cs=((cam.x-w.x)*w.nx+(cam.y-w.y)*w.ny+(cam.z-w.z)*w.nz)/dist;if(cs<.05)continue;
      // on the collar's face: a row along the top and the bottom band, lit in turn toward the middle, and a red and a green lamp at the ends
      const rx=w.uy*w.nz-w.uz*w.ny,ry=w.uz*w.nx-w.ux*w.nz,rz=w.ux*w.ny-w.uy*w.nx,S0=BAY.sty[b.sty]||BAY.sty.free;if(b.sty==='brood')continue;
      const lamp=S0.lamp,tb=b.h*(b.sty==='varkesh'?.42:b.sty==='ostrova'?.2:.3),pr=b.h*(b.sty==='varkesh'?.34:.24)+b.h*.06,sz=clamp(tb*.6,.35,3),N=4,vis=Math.min(1,cs*3);RSH.cnt.bay++;
      for(let s=-1;s<=1;s+=2)for(let k=0;k<N;k++)for(let v=-1;v<=1;v+=2){const a=(k+.5)/N*.9*b.w*s,hh=(b.h+tb*.5)*v,ph=(t*1.2-k*.2)%1,on=.2+.8*Math.pow(Math.max(0,1-Math.abs(((ph+1)%1)-.5)*4),2);
        rfxCard(w.x+rx*a+w.ux*hh+w.nx*pr,w.y+ry*a+w.uy*hh+w.ny*pr,w.z+rz*a+w.uz*hh+w.nz*pr,sz,0,C.glow,lamp,1.2*on*vis,0)}
      for(let s=-1;s<=1;s+=2){const a=(b.w+tb*.5)*s;rfxCard(w.x+rx*a+w.nx*pr,w.y+ry*a+w.ny*pr,w.z+rz*a+w.nz*pr,sz*1.5,0,C.glow,s<0?[1,.22,.16]:[.25,1,.4],1.3*vis,0)}}}}
// ---- beacons: slow lights at the ends of a station or outpost (its top, its foot and its four widest points, found from the mesh)
function rshExt(m){let X=RSH.ext.get(m);if(X)return X;const d=m.data;X=[];if(d&&d.length>=30){const best=[[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]].map(a=>({a,v:-1e18,p:null}));
    for(let i=0;i+2<d.length;i+=10)for(const B of best){const v=d[i]*B.a[0]+d[i+1]*B.a[1]+d[i+2]*B.a[2];if(v>B.v){B.v=v;B.p=[d[i],d[i+1],d[i+2]]}}
    X=best.filter(B=>B.p).map(B=>B.p)}RSH.ext.set(m,X);return X}
function rshBeacons(C,t){const u=RSH._c,one=(E,m,q,k,fac,dead)=>{if(!m||!m.data||dead||!inView(E.x,E.y,E.z,(E.r||200)*3))return;const X=rshExt(m),col=rshCol(fac),I=RSH.info.get(m),R=(I?I.R:150)*k,sz=clamp(R*.035,5,16);
    X.forEach((p,i)=>{qRot(q,p[0]*k,p[1]*k,p[2]*k,u);const l=Math.hypot(u.x,u.y,u.z)||1,o=sz*.5,x=E.x+u.x+u.x/l*o,y=E.y+u.y+u.y/l*o,z=E.z+u.z+u.z/l*o;
      // the top and the foot: a red aircraft-warning lamp that swells and fades; the widest points: the owner's colour, each in turn
      const ph=i<2?t*.42+i*.5:t*.3+i*.25,b=Math.pow(Math.max(0,Math.sin(ph*6.283)),i<2?3:8),c=i<2?[1,.2,.14]:mixC(col,[1,1,1],.35);if(b<.02)return;RSH.cnt.bcn++;
      rfxCard(x,y,z,sz*(1+b),0,C.glow,c,1.5*b,0);rfxCard(x,y,z,sz*.45,0,C.glow,[1,1,1],.8*b,0)})};
  const SE=W.stationEnt;if(SE&&SE.fac!=='brood'){let m=null;try{m=stationMesh(SE.fac,SE.kind)}catch(e){}if(m)one(SE,m.core,SE.q||Q_ID,SE.sc||1,SE.kind==='haven'?'pirate':SE.fac,SE.offline)}
  const OE=W.outpostEnt;if(OE&&OE.o){let m=null;try{m=outpostMesh(opModel(OE.o),OE.o.owner)}catch(e){}if(m)one(OE,m,bayHostQ(OE),1,OE.o.owner||'neutral',OE.o.breached)}}
RFX.extra.push((C,t)=>{if(!RSH.on||!C.glow)return;RSH.hz.length=0;rshEngines(C,t);rshBays(C,t);rshBeacons(C,t)});
