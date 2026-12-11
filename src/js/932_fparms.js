// ---- First-person arms (Matt, 10 Dec 2026, from a reference picture of two bare arms on a rifle: "Try this"). With a kit long
// gun (carbine, rifle, shotgun) the two arms are built against the gun itself: a forearm rising from the bottom of the view to
// each hand, the trigger hand closed round the grip (knuckles, three joints a finger, the trigger finger along the guard, the
// thumb round the back), the support hand cupped under the fore-end with its fingers up the far side and its thumb up the near
// one. Looks only. Each armour's sleeve keeps its colours (the stealth suit black with its red seam, gate-weave its own).
// Other guns (pistols, sword, the old block guns) keep the old arm. ?fparms=0 or FPA.on=false: the old arms.
const FPA={on:true,
  // per gun, in the gun's own frame (x to the left, y up, z along the barrel; the gun's origin is its grip):
  // grip: the middle of the pistol grip; fore: the fore-end's underside, added to the gun's own fore-end mark; eR, eL: each elbow from its wrist
  w:{carbine:{grip:[-.045,-.1,-.03],fore:[-.045,-.03,.06],eR:[-.1,-.3,-.2],eL:[.22,-.26,-.14]},
     rifle:{grip:[-.045,-.1,-.03],fore:[-.045,-.03,.06],eR:[-.1,-.3,-.2],eL:[.22,-.26,-.16]},
     shotgun:{grip:[-.045,-.1,-.03],fore:[-.045,-.03,.06],eR:[-.1,-.3,-.2],eL:[.22,-.26,-.14]}},
  // the hands: finger joints' lengths and thickness, each finger's three turns (trigger hand, support hand)
  fl:[.044,.03,.022],fr:.0112,
  cR:[[.3,.35,.3],[.7,1.25,.8],[.75,1.3,.85],[.8,1.35,.9]],cL:[[.55,1.0,.7],[.6,1.05,.75],[.65,1.05,.75],[.7,1.1,.8]],
  pal:{std:{S:[.72,.74,.78],S2:[.3,.32,.36],G:[.13,.13,.16],G2:[.2,.2,.24],L:[.35,.9,1],tint:1},
       ghost:{S:null,S2:null,G:null,G2:null,L:null},gw:{S:null,S2:null,G:null,G2:null,L:null}}};
try{if(/[?&]fparms=0/.test(location.search))FPA.on=false}catch(e){}
function fpaN(v){const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]}
function fpaX(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function fpaA(a,b,k){return[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]}
// the turn that lays the builder's own +y along d
function fpaQ(d){const c=clamp(d[1],-1,1),ax=d[2],az=-d[0],l=Math.hypot(ax,az);if(l<1e-6)return c>0?{x:0,y:0,z:0,w:1}:{x:1,y:0,z:0,w:0};return qAxis(ax/l,0,az/l,Math.acos(c),{x:0,y:0,z:0,w:1})}
function fpaSeg(g,a,b,r1,r2,n,col,em){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(d[0],d[1],d[2])||1e-6;g.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,fpaQ([d[0]/l,d[1]/l,d[2]/l])).cyl(r1,r2,l,n,col,em)}
function fpaBall(g,p,r,col,sy){g.set(p[0],p[1],p[2],null,1,sy||1,1).sphere(r,4,7,col)}
// a hand from its wrist W: f the way the fingers leave the palm, n the way the palm faces, t toward the thumb's side
function fpaHand(g,W,f,n,t,curl,th,P){const L=FPA.fl,r=FPA.fr,pc=fpaA(W,f,.05),M=(a,b,c)=>fpaN([f[0]*a+n[0]*b+t[0]*c,f[1]*a+n[1]*b+t[1]*c,f[2]*a+n[2]*b+t[2]*c]);
  // the palm: a slab across the knuckles, rounded at the heel and along the back
  const q=qLook(f[0],f[1],f[2],n[0],n[1],n[2],{x:0,y:0,z:0,w:1});g.set(pc[0],pc[1],pc[2],q).box(.084,.03,.086,P.G);
  {const b=fpaA(pc,n,-.012);g.set(b[0],b[1],b[2],q).box(.07,.018,.07,P.G2)}
  fpaSeg(g,fpaA(fpaA(W,f,.012),t,-.03),fpaA(fpaA(W,f,.012),t,.03),.017,.017,7,P.G);
  for(let i=0;i<4;i++){let p=fpaA(fpaA(fpaA(W,f,.092-(i===0?.004:i===3?.01:0)),t,.0315-.021*i),n,-.002),a=0;const k=i===3?.86:i===1?1.05:1,ri=r*(i===3?.9:1);fpaBall(g,p,ri*1.22,P.G2);
    for(let j=0;j<3;j++){a+=curl[i][j];const d=M(Math.cos(a),Math.sin(a),0),e=fpaA(p,d,L[j]*k);fpaSeg(g,p,e,ri*(1-j*.06),ri*(1-(j+1)*.06),7,j===2?P.G2:P.G);fpaBall(g,e,ri*(1-(j+1)*.06)*1.04,P.G);p=e}}
  // the thumb: a round base on the palm's edge, two joints
  {let p=fpaA(fpaA(fpaA(W,f,th.at[0]),n,th.at[1]),t,th.at[2]);fpaBall(g,p,.0185,P.G);for(let j=0;j<2;j++){const d=M(th.d[j][0],th.d[j][1],th.d[j][2]),e=fpaA(p,d,j?.03:.04);fpaSeg(g,p,e,.0135-j*.001,.0125-j*.0015,7,j?P.G2:P.G);fpaBall(g,e,.012-j*.0012,P.G);p=e}}}
// a forearm from the elbow E to the wrist W: tapered, a cuff where the glove begins, the armour's own trim (up: the side the eye sees)
function fpaFore(g,E,W,P,up,look){const d=fpaN([W[0]-E[0],W[1]-E[1],W[2]-E[2]]),at=k=>[E[0]+(W[0]-E[0])*k,E[1]+(W[1]-E[1])*k,E[2]+(W[2]-E[2])*k];
  fpaSeg(g,fpaA(E,d,-.12),at(.55),.062,.05,12,P.S);fpaSeg(g,at(.55),at(.97),.05,.036,12,P.S);fpaSeg(g,at(.9),fpaA(W,d,.012),.039,.036,12,P.G2);fpaBall(g,fpaA(W,d,.008),.031,P.G);
  const u=fpaN(fpaX(fpaX(d,up),d)),on=(k,h)=>fpaA(at(k),u,h);
  if(look==='std'){fpaSeg(g,at(.3),at(.82),.058,.047,12,P.S2);fpaSeg(g,on(.36,.053),on(.76,.046),.0035,.0035,5,P.L,.7)}
  else if(look==='ghost'){for(const k of[.2,.26,.32])fpaSeg(g,at(k),at(k+.025),.0575-k*.02,.0572-k*.02,12,P.S2);fpaSeg(g,on(.36,.05),on(.84,.04),.0022,.0022,5,P.L,.85);for(const k of[.86,.9])fpaSeg(g,at(k),at(k+.02),.0405,.0395,12,P.S2)}
  else{fpaSeg(g,at(.3),at(.82),.058,.047,12,P.S2);for(const k of[.28,.84])fpaSeg(g,at(k),at(k+.02),.062-k*.016,.062-k*.016,12,P.L,.9);fpaSeg(g,on(.36,.055),on(.76,.048),.003,.003,5,P.L,.8)}}
function fpaPal(look){const P=FPA.pal[look];if(look==='ghost'&&!P.S){const S=typeof SGA==='object'?SGA:{K:[.055,.057,.068],K2:[.1,.104,.12],K3:[.16,.166,.188],R:[1,.1,.08]};P.S=S.K;P.S2=S.K2;P.G=S.K2;P.G2=S.K3;P.L=S.R}
  if(look==='gw'&&!P.S){const A=typeof GA==='object'?GA:{P:[.5,.55,.7],D:[.08,.09,.13],L:[.5,.8,1]};P.S=A.P;P.S2=[.13,.15,.22];P.G=[.13,.15,.22];P.G2=A.D||[.08,.09,.13];P.L=A.L}
  return P}
function fpaMesh(side,wpn,look,fore){const C=FPA.w[wpn],key='fpa|'+side+'|'+wpn+'|'+look+'|'+fore.join(',')+'|'+JSON.stringify(C)+JSON.stringify(FPA.cR)+JSON.stringify(FPA.cL);if(MESH[key])return MESH[key];
  const g=new GB(),P=fpaPal(look);
  if(side==='R'){const f=fpaN([0,-.22,.97]),n=[1,0,0],t=fpaX(f,n),W=fpaA(fpaA(C.grip,f,-.062),n,-.034);
    fpaHand(g,W,f,n,t,FPA.cR,{at:[.03,.012,.046],d:[[.55,.8,.1],[.85,.5,-.1]]},P);fpaFore(g,fpaA(W,C.eR,1),W,P,[-.4,1,0],look)}
  else{const f=fpaN([-.82,-.3,.42]),n=fpaN([-.45,.9,0]),t=fpaX(n,f),F=[C.fore[0],fore[0]+C.fore[1],fore[1]+C.fore[2]],W=fpaA(fpaA(F,f,-.05),n,-.018);
    fpaHand(g,W,f,n,t,FPA.cL,{at:[.012,.004,.05],d:[[.1,.85,.5],[.25,.9,.3]]},P);fpaFore(g,fpaA(W,C.eL,1),W,P,[.3,1,0],look)}
  g.T=null;return MESH[key]=g.upload()}
function fpaNone(){if(MESH.fpa_none)return MESH.fpa_none;const g=new GB();g.tri([0,0,0],[0,0,0],[0,0,0],[0,0,0]);return MESH.fpa_none=g.upload()}
function fpaFor(B){return FPA.on&&B&&FPA.w[B.wpn]&&typeof wgLH==='function'&&wgLH(B.wpn)?FPA.w[B.wpn]:null}
{const o=bdGunMesh;bdGunMesh=function(k){if(k==='arm'&&FPA.hide)return fpaNone();return o.apply(this,arguments)}}
{const o=bdViewGun;bdViewGun=function(H,B,t,at,gx,gy,gz,VS,sw){const C=fpaFor(B);if(!C)return o.apply(this,arguments);
  FPA.hide=true;try{o.apply(this,arguments)}finally{FPA.hide=false}
  const V=BD_VW[B.wpn],gm=bdGunMesh(V.m),look=B.arm==='ghost'&&typeof SGA==='object'&&SGA.on?'ghost':B.arm==='gateweave'?'gw':'std',fore=[gm&&gm._forey||0,gm&&gm._fore!==undefined?gm._fore:.3];
  at(gx,gy,gz,_bgq2,VS);const tint=look==='std'?BD_ARM:ONE3;drawMesh(fpaMesh('R',B.wpn,look,fore),MM,tint);drawMesh(fpaMesh('L',B.wpn,look,fore),MM,tint)}}
