// ============================================================ First-person arms: the WRAD arms, skinned and posed in code (15 Dec 2026)
// Matt: replace the first-person arms on foot with the CC0 "WRAD ARMS" model ("They will need new colored textures that align
// with our space suits but it will help with the hands and the weapons and animations").
// Credit: 'WRAD ARMS' by wriks: https://wriks.motorcycles (CC0 1.0 Universal; the kit is in tools/kits/wrad_arms/).
// The model (1715_fparmdata.js, packed by tools/fparms_pack.py) is one skinned mesh of two arms: shoulder, bicep, forearm, two
// forearm twist bones, wrist, a grip socket in the palm and three joints a finger. It has no animations, so every pose and
// motion is made here: each hand is put where it belongs (its grip socket on the gun's grip, its palm the right way round), the
// forearm runs back to an elbow, the upper arm to the shoulder, the forearm's twist is spread along its twist bones (no
// candy-wrapped wrists) and the fingers curl round what they hold. The mesh is skinned on the CPU each frame (872 vertices)
// and drawn in the gun's own pass by a textured copy of the mesh shader, made from the mesh shader's finished source, so the
// arms take the same lights, torch, lamps and haze as the gun beside them. Sleeve and glove textures per armour look (std,
// ghost for the stealth suit, gw for gate-weave) are painted by the pack tool over the model's own shading.
// Looks only, on the pilot's own screen. FPR.on=false or ?fparms=0: the old arms (932_fparms.js and the arm blocks).
//
// What draws them: the outermost layer on bdViewGun (below). The game's own code still places everything: while it runs, each
// old arm block it would draw is caught (its place kept, nothing drawn) together with the place of each gun and the sword, and
// the new arms are then posed against those. So the walking bob, the recoil (B.kick), the tilt of a cell swap, holstering and
// the vault's drop all carry over. Added here: a slow breathing sway, the support hand going to the cell in a swap, and the
// off hand holding the grenade while it cooks.
//
// ---- The pose hook, for other tools (the seam-cutter, anything held in first person) ----
// A pose says where each hand goes in the frame of the thing held (the model matrix it is drawn with: x to the left, y up,
// z ahead, in the thing's own units, as bdGunMesh's guns are built):
//   FPR.hold(name,{R:hand,L:hand})      registers (or replaces) a pose; returns it. A hand left out or null is not drawn.
//     hand = {p:[x,y,z]   where the grip socket (the middle of the closed palm) goes
//             f:[x,y,z]   the way the fingers leave the palm (the knuckles' side); default [0,0,1]
//             n:[x,y,z]   the way the palm faces (toward what it holds); default the right hand [1,0,0], the left [-1,0,0]
//             q:{x,y,z,w} instead of f and n: a turn applied to the default f and n
//             e:[x,y,z]   the way from the wrist to the elbow; default down and back
//             ec:[x,y,z]  the same in the eye's frame (x left, y up, z ahead) instead: for a thing that swings, so the elbow stays put
//             curl:c}     the fingers: one number (all four fingers and the thumb), or [thumb,index,middle,ring,pinky], each a
//                         number or [knuckle,middle joint,tip] in radians on top of the model's relaxed hand; default a closed grip
//     The short form of the brief also works: FPR.hold(name,{R:[x,y,z],L:[x,y,z]|null,qR,qL,curlR,curlL}).
//     A pose may also be a function (t,B)=>({R,L}) for a tool that moves its hands.
//   FPR.draw(M,pose,opt)                poses and draws both arms now. M: the tool's model matrix (the global MM straight after
//                                       at(x,y,z,q,VS), as bdViewGun places a gun). pose: a name or a pose object. opt (all
//                                       optional): look 'std'|'ghost'|'gw' (default: from B.arm), B (the boarding state), t,
//                                       ML (a second matrix, for the left hand's frame). Call it inside the view-gun pass
//                                       (from a bdViewGun layer), after the tool's own meshes. Returns false if the arms are
//                                       not ready (textures still loading, or FPR.on false): draw your own fallback then.
//   FPR.drawAt(at,x,y,z,q,VS,pose,opt)  the same, placing the frame with bdViewGun's own at() first.
//   FPR.tool[wpn]=name                  a weapon key (B.wpn) whose arms bdViewGun should draw with a registered pose in its
//                                       gun's frame, in place of the built-in ones.
//   FPR.look(B)                         the armour look a boarding state wears.
// Tuning: FPR.H holds the built-in hands (trigger, fore-end, pistols, sword, cell, grenade, old arm block), FPR.curl the named
// finger curls, FPR.sh where the upper arms head, FPR.size the arms' size against the guns, FPR.nade the cooking grenade's place.
// Example: FPR.hold('cutter',{R:{p:[-.045,-.1,-.03],f:[0,-.22,.97],n:[1,0,0]},L:{p:[0,-.06,.3],f:[-.8,-.3,.4],n:[-.45,.9,0],curl:.6}});
//          then, in a bdViewGun layer for the tool: at(gx,gy,gz,_bgq2,VS);drawMesh(cutterMesh,MM);FPR.draw(MM,'cutter',{B});
// See "First-person arms: the WRAD arms, skinned and posed in code" in PLANETFALL_DESIGN.md.
const FPR={on:true,err:null,gl:null,ready:false,cap:null,tool:{},poses:{},
  // the arms' size against the gun's (1: the model's own, a forearm of 25 cm)
  size:1,
  // where each upper arm heads (in the eye's frame, metres: x to the left, y up, z ahead)
  sh:{r:[-.2,-.42,-.1],l:[.24,-.42,-.1]},
  // breathing sway of the gun and hands (m) and its pace
  sway:[.0016,.0022,.8,1.35],
  // how much of the forearm's twist each twist bone takes (elbow end, middle)
  tw:[.12,.55],
  // finger curls: a closed grip, the trigger hand, a cupped support hand, a hand round a pistol, a fist on a bar
  curl:{grip:[[.25,.3,.3],[.75,1.0,.6],[.85,1.05,.65],[.9,1.05,.65],[.95,1.05,.65]],
        trig:[[.35,.25,.3],[.18,.3,.15],[.9,1.1,.7],[.95,1.12,.7],[1.0,1.12,.7]],
        cup:[[-.55,-.1,.15],[.45,.7,.45],[.5,.75,.45],[.55,.75,.45],[.6,.75,.45]],
        // the support hand round a fore-end: the fingers lie flat under it and turn up its far side, the thumb lies along the near side
        wrap:[[-.5,.2,.7],[0,1.3,.4],[.03,1.33,.4],[.06,1.36,.4],[.1,1.4,.4]],
        fist:[[.45,.5,.5],[1.0,1.2,.75],[1.05,1.22,.75],[1.1,1.22,.75],[1.12,1.2,.75]],
        open:[[0,0,0],[.1,.1,.1],[.1,.1,.1],[.1,.1,.1],[.1,.1,.1]]},
  // the built-in hands, each in its own frame (the gun's, the sword's, an old arm block's): see fprHand
  H:{
    // a kit long gun: the trigger hand (its place is FPA.w's grip), the support hand under the fore-end (FPA.w's fore-end mark)
    trig:{p:[0,0,0],f:[0,-.22,.97],n:[1,0,0],e:[-.1,-.3,-.2],curl:'trig'},
    // The support hand (re-rigged 15 Dec 2026, Matt: "Need to rerig the left hand"): the palm up under the fore-end, the fingers
    // across to the gun's right and up its far side, the thumb along the near side, the forearm running back, down and to the
    // left (the elbow low), a little off the hand's own line so the wrist is not bent hard. p is from the fore-end mark's
    // underside, on the gun's middle line.
    fore:{p:[-.01,.006,0],f:[-.85,-.17,.5],n:[-.2,.98,0],e:[.6,-.45,-.66],curl:'wrap'},
    // a pistol in each hand, in the pistol's frame
    pistolR:{p:[0,-.095,-.1],f:[0,-.25,.97],n:[1,0,0],e:[-.12,-.24,-.4],curl:'trig'},
    pistolL:{p:[0,-.095,-.1],f:[0,-.25,.97],n:[-1,0,0],e:[.12,-.24,-.4],curl:'trig'},
    pistolS:{p:[0,-.06,-.05],f:[0,-.25,.97],n:[1,0,0],e:[-.12,-.24,-.4],curl:'trig'},
    // the sword's grip (the blade runs ahead, out of the thumb's side)
    sword:{p:[0,0,-.07],f:[.25,-.8,.3],n:[-.95,-.3,0],ec:[.4,-.5,-.75],curl:'fist'},
    // the cell in a swap (the hand under it), the grenade while it cooks
    cell:{p:[0,-.05,0],f:[-.75,-.1,.6],n:[-.2,1,0],e:[.5,-.5,-.6],curl:'grip'},
    nade:{p:[.014,-.005,0],f:[0,.2,1],n:[-1,0,0],ec:[.3,-.6,-.6],curl:[[.1,.25,.3],[.5,.75,.45],[.55,.8,.45],[.6,.8,.45],[.65,.8,.45]]},
    // an old arm block's hand (the manned gun's grips, ladders, any weapon without a hand of its own)
    blockR:{p:[.004,0,.03],f:[0,-.2,.98],n:[1,0,0],e:[-.04,-.42,-1],curl:'fist'},
    blockL:{p:[-.004,0,.03],f:[0,-.2,.98],n:[-1,0,0],e:[.04,-.42,-1],curl:'fist'}},
  // the grenade in the off hand while it cooks: where (the eye's frame), its size (the guns' own, so it fits the hand), its lean
  nade:[.12,-.14,.36,.7,-.25],
  // a two-handed gun that is not a kit gun: where the support hand takes it (in the gun's frame)
  W:{gatelance:{fore:[0,-.1,.29]}},
  // the Kenney guns' fore-ends (FPA.w's marks were set for the old block hands): a shift of the support hand on each
  kfore:{carbine:[0,.008,-.01],rifle:[0,.024,-.02],shotgun:[0,-.004,.05]},
  cnt:{draw:0}};
try{if(/[?&]fparms=0/.test(location.search))FPR.on=false}catch(e){}
// ---- small vector and 3x3 matrix helpers (matrices as 9 numbers, column by column)
function fprN(v){const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]}
function fprX(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function fprD(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function fprMV(m,v){return[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]]}
function fprMTV(m,v){return[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]]}
function fprMM(a,b){const o=new Array(9);for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2];return o}
function fprMT(m){return[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]]}
function fprCols(a,b,c){return[a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]]}
function fprQM(q){const x=q[0],y=q[1],z=q[2],w=q[3];return[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]}
function fprAx(a,ang){const c=Math.cos(ang),s=Math.sin(ang),t=1-c,x=a[0],y=a[1],z=a[2];return[t*x*x+c,t*x*y+s*z,t*x*z-s*y,t*x*y-s*z,t*y*y+c,t*y*z+s*x,t*x*z+s*y,t*y*z-s*x,t*z*z+c]}
// the turn that carries unit a onto unit b the short way
function fprFT(a,b){const x=fprX(a,b),s=Math.hypot(x[0],x[1],x[2]),c=fprD(a,b);if(s<1e-6){if(c>0)return[1,0,0,0,1,0,0,0,1];const p=fprN(Math.abs(a[0])<.9?fprX(a,[1,0,0]):fprX(a,[0,1,0]));return fprAx(p,Math.PI)}return fprAx([x[0]/s,x[1]/s,x[2]/s],Math.atan2(s,c))}
// the frame whose own (a1,b1) lie along the world's (a2,b2): each pair a unit vector and a second one made square to it
function fprPair(a1,b1,a2,b2){const A1=fprN(a1),A2=fprN(a2),k1=fprD(b1,A1),k2=fprD(b2,A2),B1=fprN([b1[0]-A1[0]*k1,b1[1]-A1[1]*k1,b1[2]-A1[2]*k1]),B2=fprN([b2[0]-A2[0]*k2,b2[1]-A2[1]*k2,b2[2]-A2[2]*k2]);
  return fprMM(fprCols(A2,B2,fprX(A2,B2)),fprMT(fprCols(A1,B1,fprX(A1,B1))))}
function fprB64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
// ---- the model: unpacked once
function fprModel(){if(FPR.mdl)return FPR.mdl;const D=FPRD,m=D.meta,u=fprB64(D.bin),nv=m.nv,dv=new DataView(u.buffer);let o=0;
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),UV=new Float32Array(nv*2),J=new Uint8Array(nv*4),Wt=new Float32Array(nv*4),I=new Uint16Array(m.ni);
  for(let i=0;i<nv*3;i++,o+=2)P[i]=m.lo[i%3]+(m.hi[i%3]-m.lo[i%3])*dv.getUint16(o,true)/65535;
  for(let i=0;i<nv*3;i++,o++)N[i]=dv.getInt8(o)/127;
  for(let i=0;i<nv*2;i++,o+=2)UV[i]=dv.getUint16(o,true)/65535;
  for(let i=0;i<nv*4;i++,o++)J[i]=u[o];
  for(let i=0;i<nv*4;i++,o++)Wt[i]=u[o]/255;
  for(let i=0;i<nv;i++){const s=Wt[i*4]+Wt[i*4+1]+Wt[i*4+2]+Wt[i*4+3]||1;for(let k=0;k<4;k++)Wt[i*4+k]/=s}
  for(let i=0;i<m.ni;i++,o+=2)I[i]=dv.getUint16(o,true);
  const B=m.bones.map(b=>({n:b.n,p:b.p,R0:fprQM(b.q),t0:b.t})),ix={};
  B.forEach((b,i)=>{ix[b.n]=i;b.Ri=fprMT(b.R0);const pb=b.p>=0?B[b.p]:null;
    // the rest turn and place in the parent's frame
    b.Rl=pb?fprMM(pb.Ri,b.R0):b.R0;b.tl=pb?fprMV(pb.Ri,[b.t0[0]-pb.t0[0],b.t0[1]-pb.t0[1],b.t0[2]-pb.t0[2]]):b.t0});
  const S={};
  for(const s of['r','l']){const g=n=>B[ix[n+'.'+s]],bi=g('bicep'),fo=g('forearm'),wr=g('wrist'),H=m.hand[s];
    const yb=fprN([fo.t0[0]-bi.t0[0],fo.t0[1]-bi.t0[1],fo.t0[2]-bi.t0[2]]),yf=fprN([wr.t0[0]-fo.t0[0],wr.t0[1]-fo.t0[1],wr.t0[2]-fo.t0[2]]),h0=fprN(fprX(yb,yf));
    S[s]={sh:ix['shoulder.'+s],bi:ix['bicep.'+s],fo:ix['forearm.'+s],t0:ix['twist0.'+s],t1:ix['twist1.'+s],wr:ix['wrist.'+s],so:ix['socket.'+s],
      Lu:Math.hypot(fo.t0[0]-bi.t0[0],fo.t0[1]-bi.t0[1],fo.t0[2]-bi.t0[2]),Lf:Math.hypot(wr.t0[0]-fo.t0[0],wr.t0[1]-fo.t0[1],wr.t0[2]-fo.t0[2]),
      // the elbow's hinge in the upper arm's and the forearm's own frames; each bone's own length axis
      hb:fprMTV(bi.R0,h0),hf:fprMTV(fo.R0,h0),yb:fprMTV(bi.R0,yb),yf:fprMTV(fo.R0,yf),yw:fprMTV(wr.R0,yf),
      f:fprN(H.f),n:H.n,sock:g('socket').tl,
      fing:['thumb','index','middle','ring','pinky'].map(f=>[1,2,3].map(q=>({i:ix[f+q+'.'+s],ax:H.ax[f+q]})))}}
  return FPR.mdl={P,N,UV,J,Wt,I,B,S,nv,ni:m.ni,nb:B.length,M:new Float32Array(B.length*12),out:new Float32Array(nv*8)}}
// ---- the GL side: a textured copy of the mesh shader, the buffers, the three looks' textures
function fprTex(b64,mime,T,k){const tx=G.createTexture(),im=new Image();T[k]=null;
  im.onload=()=>{try{G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,tx);G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,false);G.texImage2D(G.TEXTURE_2D,0,G.RGB,G.RGB,G.UNSIGNED_BYTE,im);G.generateMipmap(G.TEXTURE_2D);
      G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MAG_FILTER,G.LINEAR);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE);
      G.bindTexture(G.TEXTURE_2D,null);T[k]=tx}catch(e){FPR.err=e;FPR.on=false}};
  im.onerror=()=>{FPR.err=new Error('fparms texture '+k);FPR.on=false};im.src='data:'+mime+';base64,'+b64}
function fprInit(){if(FPR.gl)return FPR.gl;
  const M=fprModel(),src=G.getAttachedShaders(PM.p).map(s=>G.getShaderSource(s)),fs0=src.find(s=>s.indexOf('gl_FragColor')>=0),vs0=src.find(s=>s.indexOf('gl_Position')>=0);
  const rep=(s,a,b)=>{if(s.indexOf(a)<0)throw new Error('fparms: the mesh shader has no "'+a+'"');return s.replace(a,b)};
  // the vertex half: texture coordinates in place of the vertex colour; the fragment half: the colour (and the lit seam, as
  // the colour's fourth part) read from the sleeve textures where the mesh shader reads the vertex colour
  const vs=rep(rep(rep(vs0,'attribute vec4 aC;','attribute vec2 aU;varying vec2 vFU;'),'varying vec4 vC;',''),'vC=aC;','vFU=aU;');
  const fs=rep(rep(fs0,'varying vec4 vC;','vec4 vC;varying vec2 vFU;uniform sampler2D uFPT,uFPE;'),'void main(){','void main(){vC=vec4(texture2D(uFPT,vFU).rgb,texture2D(uFPE,vFU).r);');
  const P=program(vs,fs,['aP','aN','aU']);
  // what the mesh program holds that this one must match each frame (the room and hull materials stay off: their switches are left at zero)
  const sync=['uVP','uL','uSun','uAmb','uTP','uTP2','uTD','uTC','uTD2','uTC2','uHS','uHG','uUp','uKey','uRoll','uFog','uFogD','uBq','uRx','uRy'].filter(k=>PM.u[k]&&P.u[k]);
  const vb=G.createBuffer(),ib=G.createBuffer();G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,ib);G.bufferData(G.ELEMENT_ARRAY_BUFFER,M.I,G.STATIC_DRAW);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,null);
  for(let i=0;i<M.nv;i++){M.out[i*8+6]=M.UV[i*2];M.out[i*8+7]=M.UV[i*2+1]}
  const T={};for(const k in FPRD.tex){fprTex(FPRD.tex[k].c,'image/jpeg',T,k);fprTex(FPRD.tex[k].e,'image/png',T,k+'_e')}
  return FPR.gl={P,sync,vb,ib,T,I3:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),Z16:new Float32Array(16)}}
function fprReady(look){if(!FPR.on||typeof FPRD!=='object')return false;try{const g=fprInit();return!!(g.T[look]&&g.T[look+'_e'])}catch(e){FPR.err=e;FPR.on=false;try{console.warn('fparms off:',e.message)}catch(e2){}return false}}
// ---- poses
function fprCurl(c,dflt){if(c==null)c=dflt||'grip';if(typeof c==='string')c=FPR.curl[c]||FPR.curl.grip;if(typeof c==='number')c=[c*.4,c,c,c,c];return c.map(f=>typeof f==='number'?[f*.85,f,f*.65]:f)}
// a hand as given (see the top of the file) made whole: p, f, n, e, curl
function fprHand(h,side){if(!h)return null;if(h._ok)return h;if(Array.isArray(h))h={p:h};const L=side==='l';let f=h.f||[0,0,1],n=h.n||[L?-1:1,0,0];
  if(h.q){const m=fprQM([h.q.x,h.q.y,h.q.z,h.q.w]);f=fprMV(m,f);n=fprMV(m,n)}
  return{_ok:1,p:h.p||[0,0,0],f:fprN(f),n:fprN(n),e:fprN(h.e||[L?.1:-.1,-.35,-.6]),ec:h.ec?fprN(h.ec):null,curl:fprCurl(h.curl)}}
function fprPose(p){if(!p)return null;if(p._ok)return p;const R=p.R?fprHand(Array.isArray(p.R)?{p:p.R,q:p.qR,curl:p.curlR}:p.R,'r'):null,L=p.L?fprHand(Array.isArray(p.L)?{p:p.L,q:p.qL,curl:p.curlL}:p.L,'l'):null;return{_ok:1,R,L}}
FPR.hold=function(name,spec){return FPR.poses[name]=typeof spec==='function'?spec:fprPose(spec)};
FPR.look=function(B){return B&&B.arm==='ghost'&&typeof SGA==='object'&&SGA.on?'ghost':B&&B.arm==='gateweave'?'gw':'std'};
function fprMixH(a,b,k){if(k<=0)return a;if(k>=1)return b;const m=(x,y)=>[x[0]+(y[0]-x[0])*k,x[1]+(y[1]-x[1])*k,x[2]+(y[2]-x[2])*k];
  return{_ok:1,p:m(a.p,b.p),f:fprN(m(a.f,b.f)),n:fprN(m(a.n,b.n)),e:fprN(m(a.e,b.e)),ec:a.ec&&b.ec?fprN(m(a.ec,b.ec)):null,curl:a.curl.map((c,i)=>m(c,b.curl[i]))}}
// a model matrix as a frame: where it is, its axes, its size
function fprFrame(M){const s=Math.hypot(M[0],M[1],M[2])||1,sy=Math.hypot(M[4],M[5],M[6])||1,sz=Math.hypot(M[8],M[9],M[10])||1;return{o:[M[12],M[13],M[14]],R:[M[0]/s,M[1]/s,M[2]/s,M[4]/sy,M[5]/sy,M[6]/sy,M[8]/sz,M[9]/sz,M[10]/sz],s}}
function fprSet(M,i,R,p,s){const o=i*12;for(let k=0;k<9;k++)M[o+k]=R[k]*s;M[o+9]=p[0];M[o+10]=p[1];M[o+11]=p[2]}
// one arm: the hand h (made whole) in the frame F; h null hides the arm
function fprArm(side,F,h,camR){const D=fprModel(),S=D.S[side],B=D.B,M=D.M;
  if(!h||!F){for(const b of B)if(b.n.slice(-1)===side){const o=B.indexOf(b)*12;for(let k=0;k<12;k++)M[o+k]=0}return}
  const s=F.s*FPR.size,f=fprMV(F.R,h.f),n=fprMV(F.R,h.n),Rw=fprPair(S.f,S.n,f,n);
  const P=[F.o[0]+(F.R[0]*h.p[0]+F.R[3]*h.p[1]+F.R[6]*h.p[2])*F.s,F.o[1]+(F.R[1]*h.p[0]+F.R[4]*h.p[1]+F.R[7]*h.p[2])*F.s,F.o[2]+(F.R[2]*h.p[0]+F.R[5]*h.p[1]+F.R[8]*h.p[2])*F.s];
  const so=fprMV(Rw,S.sock),Wp=[P[0]-so[0]*s,P[1]-so[1]*s,P[2]-so[2]*s],e=h.ec?fprN(fprMV(camR,h.ec)):fprN(fprMV(F.R,h.e)),E=[Wp[0]+e[0]*S.Lf*s,Wp[1]+e[1]*S.Lf*s,Wp[2]+e[2]*S.Lf*s];
  const a=fprMV(camR,FPR.sh[side]),u=fprN([a[0]-E[0],a[1]-E[1],a[2]-E[2]]),Sh=[E[0]+u[0]*S.Lu*s,E[1]+u[1]*S.Lu*s,E[2]+u[2]*S.Lu*s];
  const d=[-e[0],-e[1],-e[2]],ud=[-u[0],-u[1],-u[2]];let hg=fprX(ud,d);if(Math.hypot(hg[0],hg[1],hg[2])<1e-4)hg=fprMV(camR,[1,0,0]);hg=fprN(hg);
  // the upper arm and the elbow end of the forearm share the elbow's hinge; the wrist end follows the hand; the twist between is spread
  const Rb=fprPair(S.yb,S.hb,ud,hg),Rf=fprPair(S.yf,S.hf,d,hg),Rs=fprMM(fprFT(fprN(fprMV(Rw,S.yw)),d),Rw);
  const x1=[Rf[0],Rf[1],Rf[2]],x2=[Rs[0],Rs[1],Rs[2]];let th=Math.atan2(fprD(fprX(x1,x2),d),fprD(x1,x2));
  // the twist keeps the way round it had a moment ago (no flip as it passes half a turn)
  {const k='_th'+side,kt='_tt'+side,now=typeof W==='object'&&W?W.t:0;if(FPR[k]!=null&&Math.abs(now-(FPR[kt]||0))<.5){while(th-FPR[k]>Math.PI)th-=2*Math.PI;while(th-FPR[k]<-Math.PI)th+=2*Math.PI;if(Math.abs(th)>4.2)th=Math.atan2(Math.sin(th),Math.cos(th))}FPR[k]=th;FPR[kt]=now}
  fprSet(M,S.bi,Rb,Sh,s);{const t=fprMV(Rb,B[S.bi].tl);fprSet(M,S.sh,Rb,[Sh[0]-t[0]*s,Sh[1]-t[1]*s,Sh[2]-t[2]*s],s)}
  fprSet(M,S.fo,Rf,E,s);fprSet(M,S.t0,fprMM(fprAx(d,th*FPR.tw[0]),Rf),E,s);fprSet(M,S.t1,fprMM(fprAx(d,th*FPR.tw[1]),Rf),[E[0]+d[0]*S.Lf*s*.5,E[1]+d[1]*S.Lf*s*.5,E[2]+d[2]*S.Lf*s*.5],s);
  fprSet(M,S.wr,Rw,Wp,s);fprSet(M,S.so,Rw,P,s);
  for(let fi=0;fi<5;fi++){let Rp=Rw,pp=Wp;const c=h.curl[fi];for(let q=0;q<3;q++){const J=S.fing[fi][q],b=B[J.i],R=fprMM(fprMM(Rp,b.Rl),fprAx(J.ax,c[q])),t=fprMV(Rp,b.tl),p=[pp[0]+t[0]*s,pp[1]+t[1]*s,pp[2]+t[2]*s];fprSet(M,J.i,R,p,s);Rp=R;pp=p}}}
// skin the mesh by the bones' places (each bone's place times its rest place undone) into the vertex buffer
function fprSkin(){const D=fprModel(),B=D.B,M=D.M,nb=D.nb,K=D.K||(D.K=new Float32Array(nb*12)),P=D.P,N=D.N,J=D.J,Wt=D.Wt,O=D.out;
  for(let i=0;i<nb;i++){const o=i*12,Ri=B[i].Ri,t0=B[i].t0;for(let c=0;c<3;c++)for(let r=0;r<3;r++)K[o+c*3+r]=M[o+r]*Ri[c*3]+M[o+3+r]*Ri[c*3+1]+M[o+6+r]*Ri[c*3+2];
    for(let r=0;r<3;r++)K[o+9+r]=M[o+9+r]-(K[o+r]*t0[0]+K[o+3+r]*t0[1]+K[o+6+r]*t0[2])}
  for(let v=0;v<D.nv;v++){const x=P[v*3],y=P[v*3+1],z=P[v*3+2],nx=N[v*3],ny=N[v*3+1],nz=N[v*3+2];let ax=0,ay=0,az=0,bx=0,by=0,bz=0;
    for(let k=0;k<4;k++){const w=Wt[v*4+k];if(w<=0)continue;const o=J[v*4+k]*12;ax+=w*(K[o]*x+K[o+3]*y+K[o+6]*z+K[o+9]);ay+=w*(K[o+1]*x+K[o+4]*y+K[o+7]*z+K[o+10]);az+=w*(K[o+2]*x+K[o+5]*y+K[o+8]*z+K[o+11]);
      bx+=w*(K[o]*nx+K[o+3]*ny+K[o+6]*nz);by+=w*(K[o+1]*nx+K[o+4]*ny+K[o+7]*nz);bz+=w*(K[o+2]*nx+K[o+5]*ny+K[o+8]*nz)}
    const q=v*8;O[q]=ax;O[q+1]=ay;O[q+2]=az;O[q+3]=bx;O[q+4]=by;O[q+5]=bz}}
function fprCamR(){const q=cam.q;return fprQM([q.x,q.y,q.z,q.w])}
// draw the skinned arms with the mesh program's own lights (call with the mesh program in use; it is in use again after)
function fprPaint(look,B,H){const g=fprInit(),P=g.P,D=fprModel();fprSkin();
  const vals={};for(const k of g.sync)vals[k]=G.getUniform(PM.p,PM.u[k]);
  G.useProgram(P.p);for(const k of g.sync){const v=vals[k];if(k==='uVP')G.uniformMatrix4fv(P.u.uVP,false,v);else if(typeof v==='number')G.uniform1f(P.u[k],v);else if(v.length===2)G.uniform2fv(P.u[k],v);else if(v.length===4)G.uniform4fv(P.u[k],v);else G.uniform3fv(P.u[k],v)}
  // a wreck dims your torch on what you hold (724_ruinart.js does so for the gun while it draws)
  if(H&&typeof BD_WRK!=='undefined'&&H.site===BD_WRK&&P.u.uTC&&vals.uTC)G.uniform3f(P.u.uTC,vals.uTC[0]*.12,vals.uTC[1]*.12,vals.uTC[2]*.12);
  // the rooms' lamps, as the walk's people take them; no room material, no corner darkening
  if(P.u.uRx&&vals.uRx)G.uniform4f(P.u.uRx,0,vals.uRx[1],0,0);
  try{if(typeof RRM==='object'&&RRM.Lp){const a=P.u['uRLp[0]']||P.u.uRLp,b=P.u['uRLc[0]']||P.u.uRLc;if(a)G.uniform3fv(a,RRM.Lp);if(b)G.uniform4fv(b,RRM.Lc)}}catch(e){}
  G.uniformMatrix4fv(P.u.uM,false,g.I3);G.uniform3fv(P.u.uTint,look==='std'?BD_ARM:ONE3);G.uniform3fv(P.u.uEm,ZERO3);G.uniform1f(P.u.uA,1);
  G.activeTexture(G.TEXTURE1);G.bindTexture(G.TEXTURE_2D,g.T[look+'_e']);G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,g.T[look]);G.uniform1i(P.u.uFPT,0);G.uniform1i(P.u.uFPE,1);
  for(const k of['uRA','uRB','uSA','uSB','uHT'])if(P.u[k])G.uniform1i(P.u[k],0);
  G.bindBuffer(G.ARRAY_BUFFER,g.vb);G.bufferData(G.ARRAY_BUFFER,D.out,G.DYNAMIC_DRAW);attribs([3,3,2],8);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,g.ib);
  G.drawElements(G.TRIANGLES,D.ni,G.UNSIGNED_SHORT,0);
  G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,null);G.activeTexture(G.TEXTURE1);G.bindTexture(G.TEXTURE_2D,null);G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,null);
  G.useProgram(PM.p);curMesh=null;FPR.cnt.draw++}
// pose both arms (R in the frame FR, L in FL) and draw them
function fprShow(FR,hR,FL,hL,look,B,H){const cr=fprCamR();fprArm('r',FR,hR,cr);fprArm('l',FL,hL,cr);fprPaint(look,B,H)}
FPR.draw=function(M,pose,opt){opt=opt||{};const B=opt.B||(typeof LR==='object'&&LR&&LR.bd)||null,look=opt.look||FPR.look(B);if(!fprReady(look))return false;
  try{let p=typeof pose==='string'?FPR.poses[pose]:pose;if(typeof p==='function')p=p(opt.t!==undefined?opt.t:W.t,B);p=fprPose(p);if(!p)return false;
    const FR=fprFrame(M),FL=opt.ML?fprFrame(opt.ML):FR;fprShow(FR,p.R,FL,p.L,look,B,opt.H||(typeof LR==='object'?LR:null));return true}catch(e){FPR.err=e;return false}};
FPR.drawAt=function(at,x,y,z,q,VS,pose,opt){at(x,y,z,q,VS);return FPR.draw(MM,pose,opt)};
// ---- catching what the game's own code places: every old arm block, each gun, the sword
function fprNone(){if(MESH.fpr_none)return MESH.fpr_none;const g=new GB();g.tri([0,0,0],[0,0,0],[0,0,0],[0,0,0]);return MESH.fpr_none=g.upload()}
{const o=bdGunMesh;bdGunMesh=function(k){const C=FPR.cap;if(!C)return o.apply(this,arguments);
  if(C.n<C.L.length){const c=C.L[C.n++];c.k=k;c.M.set(MM)}
  if(k==='arm')return fprNone();
  // the off hand lets go of its gun or sword to cook a grenade
  if(C.cook&&(k==='sword'||(C.dual&&k===C.gm&&++C.gn===2)))return fprNone();
  return o.apply(this,arguments)}}
function fprCap(){const C=FPR._cap||(FPR._cap={L:Array.from({length:16},()=>({k:'',M:new Float32Array(16)})),n:0});C.n=0;C.gn=0;return C}
function fprGet(C,k,i){let j=0;for(let a=0;a<C.n;a++)if(C.L[a].k===k&&j++===i)return fprFrame(C.L[a].M);return null}
const _fprM=new Float32Array(16),_fprM2=new Float32Array(16);
// the frame of something placed in the eye's frame as at() places it
function fprAt(at,x,y,z,q,s){const m0=_fprM;m0.set(MM);at(x,y,z,q,s);const F=fprFrame(MM);MM.set(m0);return F}
function fprShift(F,p){return{o:[F.o[0]+(F.R[0]*p[0]+F.R[3]*p[1]+F.R[6]*p[2])*F.s,F.o[1]+(F.R[1]*p[0]+F.R[4]*p[1]+F.R[7]*p[2])*F.s,F.o[2]+(F.R[2]*p[0]+F.R[5]*p[1]+F.R[8]*p[2])*F.s],R:F.R,s:F.s}}
function fprSm(a){a=clamp(a,0,1);return a*a*(3-2*a)}
function fprBH(k,side){const h=FPR.H[k];return h._ok?h:(FPR.H[k]=fprHand(h,side))}
{const o=bdViewGun;bdViewGun=function(H,B,t,at,gx,gy,gz,VS,sw){
  if(!FPR.on||!H||!B||FPR.cap||typeof gy!=='number')return o.apply(this,arguments);const look=FPR.look(B);if(!fprReady(look))return o.apply(this,arguments);
  const art=typeof IW_ART==='object'&&IW_ART.on;
  try{
    // on a ladder: a hand on each rail, climbing (799_travart.js's own places)
    if(art&&H.lad&&!H.vlt){const V=H.lad,u=clamp((t-V.t0)/V.dur,0,1),ph=u*6*Math.PI,q1={x:0,y:0,z:0,w:1},q2={x:0,y:0,z:0,w:1},Fs=[];
      for(const s of[-1,1]){const a=Math.sin(ph+(s>0?0:Math.PI));qMul(cam.q,qAxis(1,0,0,-.95,q1),q2);qMul(q2,qAxis(0,1,0,-s*.12,q1),q2);Fs.push(fprAt(at,s*.26,-.26+.1*a,.56,q2,.55))}
      fprShow(Fs[0],fprBH('blockR','r'),Fs[1],fprBH('blockL','l'),look,B,H);return}
  }catch(e){FPR.err=e;FPR.on=false;return o.apply(this,arguments)}
  const V=BD_VW[B.wpn]||BD_VW.carbine,emp=art&&B.wpn==='emp'&&H.manEmp,C=fprCap(),fa=typeof FPA==='object'?FPA.on:false,ND=FPR._nade,cook=ND?ND.c>=0:B.cook>=0;
  // the grenade hand comes in and goes back over a moment
  {const dt=clamp(t-(FPR._ct||t),0,.1);FPR._ct=t;FPR._ck=clamp((FPR._ck||0)+(cook?dt/.16:-dt/.22),0,1)}
  C.cook=cook&&!emp;C.dual=!!V.dual;C.gm=V.m;
  let sx=0,sy=0;if(!emp&&!(B.holA>0)){const S=FPR.sway;sx=Math.sin(t*S[2])*S[0];sy=Math.sin(t*S[3])*S[1]}
  FPR.cap=C;if(fa)FPA.on=false;
  try{o.call(this,H,B,t,at,gx+sx,gy+sy,gz,VS,sw)}finally{FPR.cap=null;if(fa)FPA.on=true}
  try{const arms=[fprGet(C,'arm',0),fprGet(C,'arm',1)];if(!arms[0]&&!arms[1])return;
    const gun=fprGet(C,V.m,0),kit=typeof wgOn==='function'&&wgOn();let FR=arms[0],hR=fprBH('blockR','r'),FL=arms[1],hL=fprBH('blockL','l');
    const tool=FPR.tool[B.wpn];
    if(emp){}
    else if(tool&&gun&&FPR.poses[tool]){let p=FPR.poses[tool];if(typeof p==='function')p=fprPose(p(t,B));FR=FL=gun;hR=p.R;hL=p.L}
    else if(kit&&gun&&V.dual){const g2=fprGet(C,V.m,1);FR=gun;hR=fprBH('pistolR','r');if(g2){FL=g2;hL=fprBH('pistolL','l')}}
    else if(kit&&gun&&V.sword){FR=gun;hR=fprBH('pistolS','r');const sf=fprGet(C,'sword',0);if(sf){FL=sf;hL=fprBH('sword','l')}}
    else if(kit&&gun&&V.two&&typeof FPA==='object'&&FPA.w[B.wpn]&&wgLH(B.wpn)){const W0=FPA.w[B.wpn],gm=bdGunMesh(V.m),fy=gm&&gm._forey||0,fz=gm&&gm._fore!==undefined?gm._fore:.3;
      const kf=!W0.oz&&FPR.kfore[B.wpn]||[0,0,0],fo=[W0.fore[0]+kf[0],fy+W0.fore[1]+kf[1],fz+W0.fore[2]+kf[2]];
      FR=fprShift(gun,W0.grip);hR=fprBH('trig','r');FL=fprShift(gun,fo);hL=fprBH('fore','l');
      // a cell swap: the support hand leaves the fore-end, takes the spent cell down and out, brings the fresh one up and seats it
      if(sw>=0){let cy=V.cell[0];if(sw<.4)cy-=sw/.4*.5;else cy-=(1-(sw-.4)/.6)*.3;const k=fprSm(sw/.12)*(1-fprSm((sw-.9)/.1));
        if(k>0){const FC=fprShift(gun,[0,cy,V.cell[1]]),hc=fprBH('cell','l');
          // both hands are mixed in the gun's frame: carry the fore-end hand's place over to the cell's
          const a=Object.assign({},hL,{p:[hL.p[0]+fo[0],hL.p[1]+fo[1],hL.p[2]+fo[2]]}),b=Object.assign({},hc,{p:[hc.p[0],hc.p[1]+cy,hc.p[2]+V.cell[1]]});FL=gun;hL=fprMixH(a,b,k)}}}
    else if(gun&&V.two&&FPR.W[B.wpn]){FL=fprShift(gun,FPR.W[B.wpn].fore);hL=fprBH('fore','l')}
    // the off hand holds the grenade while it cooks: the grenade is drawn here at the guns' own size (see the bdViewHands layer
    // below), coming up from under the view in the hand; after the throw the hand goes back to its place
    if(FPR._ck>0&&!emp&&FL&&hL){const q1={x:0,y:0,z:0,w:1},q2={x:0,y:0,z:0,w:1},Nd=FPR.nade,k=fprSm(FPR._ck);qMul(_bgq2,qAxis(0,0,1,Nd[4],q1),q2);
      const m0=_fprM2;m0.set(MM);at(Nd[0],Nd[1]+Math.sin(H.bob||0)*.006-(1-k)*.22,Nd[2],q2,Nd[3]);const FN=fprFrame(MM),hn=fprBH('nade','l');
      if(ND&&cook){drawMesh(bdGrenMesh(B.gsel),MM,ONE3);ND.done=true}MM.set(m0);
      // mix in the grenade's frame: the hand's place, facing and elbow carried over into it
      const w=fprMV(FL.R,hL.p),pw=[FL.o[0]+w[0]*FL.s-FN.o[0],FL.o[1]+w[1]*FL.s-FN.o[1],FL.o[2]+w[2]*FL.s-FN.o[2]],pl=fprMTV(FN.R,pw);
      const cr0=fprCamR(),a={_ok:1,p:[pl[0]/FN.s,pl[1]/FN.s,pl[2]/FN.s],f:fprMTV(FN.R,fprMV(FL.R,hL.f)),n:fprMTV(FN.R,fprMV(FL.R,hL.n)),e:hL.e,ec:hL.ec||fprMTV(cr0,fprMV(FL.R,hL.e)),curl:hL.curl};
      hL=fprMixH(a,hn,k);FL=FN}
    fprShow(FR,hR,FL,hL,look,B,H)}
  catch(e){FPR.err=e;FPR.on=false;try{G.useProgram(PM.p);curMesh=null}catch(e2){}try{console.warn('fparms off:',e.message)}catch(e2){}}}}
// the grenade while it cooks: the game draws it at twice the guns' size beside the gun, with no hand. With the new arms the off
// hand holds it, so it is drawn by the bdViewGun layer above at the guns' own size; if that layer did not draw it (a ladder,
// the manned gun, the old arms), it is drawn here as the game draws it.
{const o=bdViewHands;bdViewHands=function(H,t){const B=H&&H._bdHands;if(!FPR.on||!B||!(B.cook>=0)||FPR._nade||!fprReady(FPR.look(B)))return o.apply(this,arguments);
  const N=FPR._nade={c:B.cook,done:false};B.cook=-1;
  try{return o.apply(this,arguments)}finally{B.cook=N.c;FPR._nade=null;
    if(!N.done&&!(B.holA>=.98))try{qMul(_bgq2,qAxis(0,0,1,-.25,_bgq),_bgq);qRot(cam.q,.13,-.15+Math.sin(H.bob||0)*.006,.4,_bgv);mModel(MM,_bgv.x,_bgv.y,_bgv.z,_bgq,1.45,1.45,1.45);drawMesh(bdGrenMesh(B.gsel),MM,ONE3)}catch(e){}}}}
