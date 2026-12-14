// ============================================================ Graphics phase 2: Binbun's explosion (Matt, 14 Dec 2026)
// Matt bought Binbun's Godot VFX bundle (CC0) for the effects pass. Its explosions are not pictures but shaded meshes: a white-hot
// core sphere that swells, its surface pushed out by noise, and burns away from white to the blast's colour as it dissolves
// (explosion_core.gdshader), and a burst of lumpy smoke balls flung outward, each glowing in the blast's colour at first and
// cooling to dark grey-brown smoke as it slows and shrinks (explosion_smoke.gdshader, vfx_explosion_01: 16 balls, 0.8 s).
// Rebuilt here for the game's own WebGL 1 renderer: one sphere mesh, the noise computed in the shader (no noise textures), the
// dissolve done by discarding pixels (Binbun's "Cut" transparency), so the balls write depth and need no sorting. Sized to the
// blast's radius; on Medium and High it replaces phase 1's flipbook fireball (the sparks, flash and ring still play over it).
// Display only. See "Graphics overhaul, phase 2: effects" in PLANETFALL_DESIGN.md.
const BEX={L:[],max:20,prog:null,vb:null,ib:null,ni:0,n:0,err:null,
  // Binbun's explosion_01 colours: primary (the fire) and tertiary (the smoke)
  col2:[.227,.224,.18]};
function bexMesh(){if(BEX.vb)return;const R=14,C=22,P=[],I=[];for(let i=0;i<=R;i++){const th=i/R*Math.PI;for(let j=0;j<=C;j++){const ph=j/C*Math.PI*2;P.push(Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph))}}
  for(let i=0;i<R;i++)for(let j=0;j<C;j++){const a=i*(C+1)+j,b=a+C+1;I.push(a,b,a+1,a+1,b,b+1)}
  BEX.vb=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,BEX.vb);G.bufferData(G.ARRAY_BUFFER,new Float32Array(P),G.STATIC_DRAW);
  BEX.ib=G.createBuffer();G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,BEX.ib);G.bufferData(G.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),G.STATIC_DRAW);BEX.ni=I.length}
const BEX_NOISE='float bh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}'+
  'float bn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(bh(i),bh(i+vec3(1,0,0)),f.x),mix(bh(i+vec3(0,1,0)),bh(i+vec3(1,1,0)),f.x),f.y),mix(mix(bh(i+vec3(0,0,1)),bh(i+vec3(1,0,1)),f.x),mix(bh(i+vec3(0,1,1)),bh(i+vec3(1,1,1)),f.x),f.y),f.z);}'+
  'float bf(vec3 p){return bn(p)*.55+bn(p*2.03+7.1)*.3+bn(p*4.1+3.7)*.15;}';
function bexProg(){if(BEX.prog)return BEX.prog;
  // uK: x decay (core) or life (smoke), y glow amount, z mode (0 core, 1 smoke), w seed
  BEX.prog=program('attribute vec3 aP;uniform mat4 uVP;uniform vec3 uC;uniform float uR,uT;uniform vec4 uK;varying vec3 vN,vO;varying float vS;'+BEX_NOISE+
    'void main(){vec3 n=aP;vec3 q=n*2.2+vec3(uK.w)+vec3(uT*.2);float s=bf(q);vS=s;vN=n;vO=n;float d;'+
    'if(uK.z<.5)d=s*pow(uK.x,.5)*.3+pow(max(uK.x,0.),.3)*.1;else d=pow(s,.5)*.55;'+
    'gl_Position=uVP*vec4(uC+n*uR*(1.+d),1.);}',
    '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nuniform vec3 uCol,uCol2,uSun;uniform float uT;uniform vec4 uK;varying vec3 vN,vO;varying float vS;'+BEX_NOISE+
    'void main(){float s=bf(vO*3.1+vec3(uK.w*1.7)+vec3(uT*.2));vec3 c;'+
    'if(uK.z<.5){float a=1.-smoothstep(s,1.,uK.x);a=smoothstep(.9,1.,a);if(a<.2)discard;c=mix(vec3(1.),uCol,uK.x)*(1.+(1.-uK.x)*1.2);}'+
    'else{float g=bf(vO*1.7+vec3(uK.w)+vec3(uT*.3));float n=pow(1.-s,.5)*mix(g,1.,.7);float gl=smoothstep(1.-uK.y,1.,n);'+
    'if(s<uK.x*uK.x*.9)discard;float l=.45+.55*max(dot(normalize(vN),uSun),0.);c=mix(uCol2*l,uCol*1.6,gl);}'+
    'gl_FragColor=vec4(c,1.);}',['aP']);return BEX.prog}
// the blast: a core and its smoke balls
function bexAdd(p,r,col){const S=Math.max(4,r||20)/2.4,c=hexRGB(col||'#ffa911'),pr=mixC(c,[1,1,1],.15),L=.8*Math.min(2.2,Math.max(.8,Math.sqrt((r||20)/25)));
  const balls=[];for(let i=0;i<16;i++){const d=rdir(),v=rnd(6,10)*S;balls.push({dx:d.x,dy:d.y,dz:d.z,v,sz:1.2*S*rnd(.5,1),sd:Math.random()*40,life:L*rnd(.75,1.1)})}
  if(BEX.L.length>=BEX.max)BEX.L.shift();BEX.L.push({x:p.x,y:p.y,z:p.z,S,t0:W.t,core:L*.6,life:L*1.15,col:pr,sd:Math.random()*40,balls})}
function bexDraw(){if(RGX.q==='low'||!W||!BEX.L.length)return;const t=W.t;BEX.L=BEX.L.filter(b=>t-b.t0<b.life&&t>=b.t0);if(!BEX.L.length)return;
  bexMesh();const pr=bexProg(),U=pr.u,sun=(typeof SCN!=='undefined'&&SCN&&SCN.sun)||{x:.5,y:.7,z:.3};
  G.useProgram(pr.p);G.uniformMatrix4fv(U.uVP,false,VP);G.uniform3f(U.uSun,sun.x,sun.y,sun.z);G.uniform3f(U.uCol2,BEX.col2[0],BEX.col2[1],BEX.col2[2]);G.uniform1f(U.uT,t);
  G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL);G.depthMask(true);G.disable(G.BLEND);G.disable(G.CULL_FACE);
  G.bindBuffer(G.ARRAY_BUFFER,BEX.vb);attribs([3],3);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,BEX.ib);
  for(const b of BEX.L){const age=t-b.t0;G.uniform3f(U.uCol,b.col[0],b.col[1],b.col[2]);
    if(age<b.core){const k=age/b.core;G.uniform3f(U.uC,b.x,b.y,b.z);G.uniform1f(U.uR,1.8*b.S*(.55+.45*Math.sqrt(k)));G.uniform4f(U.uK,k,0,0,b.sd);G.drawElements(G.TRIANGLES,BEX.ni,G.UNSIGNED_SHORT,0)}
    for(const s of b.balls){if(age>=s.life)continue;const k=age/s.life,dist=s.v*(1-Math.exp(-4*age))/4,sc=Math.min(1,k/.1)*(1-k*k*k);if(sc<=.01)continue;
      G.uniform3f(U.uC,b.x+s.dx*dist,b.y+s.dy*dist,b.z+s.dz*dist);G.uniform1f(U.uR,s.sz*sc);G.uniform4f(U.uK,k,Math.max(0,1-k*1.3),1,s.sd);G.drawElements(G.TRIANGLES,BEX.ni,G.UNSIGNED_SHORT,0)}}
  G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,null);curMesh=null;BEX.n++}

// on Medium and High, a blast gets Binbun's core and smoke in place of phase 1's flipbook fireball
{const o=fxBoom;fxBoom=function(p,r,col){const n0=REX.L.length,res=o.apply(this,arguments);try{if(RGX.q!=='low'&&W&&p){if(REX.L.length>n0)REX.L.pop();bexAdd(p,r,col)}}catch(e){}return res}}
{const o=rgxBoomDraw;rgxBoomDraw=function(){try{bexDraw()}catch(e){if(!BEX.err){BEX.err=String(e&&e.message||e);console.warn('explosion meshes:',e)}}return o.apply(this,arguments)}}
