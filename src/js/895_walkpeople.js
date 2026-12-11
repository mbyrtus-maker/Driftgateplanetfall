// ---- Walk people (graphics, 9 Dec 2026): PROTOTYPE, part of the walk look (WKLOOK.on, and its own switch WKLOOK.skin).
// The user: "I feel like you can do the background but not the people. Is there a pack of assets we can use?", then chose
// Quaternius's Universal Base Characters with his Universal Animation Library (both CC0; tools/people.py packs them into
// src/data/pplbin.html). The walk-around's people are drawn as skinned bodies playing those clips instead of the jointed
// figures. Everything the people do is unchanged: iwPeople still runs (where each stands, its activity, its weapon's muzzle
// for the fight, its death); this file only hides the old figure and draws the body in its place.
//  - the body: one of two (by the person), scaled by the person's height and build; coloured by region from their livery
//    (skin, suit, legs, boots, gloves, belt, collar, eyes, brows, sleeves), the suit painted by the shader (uTx negative)
//  - the clip: from the activity (idle, talk, walk/jog with the stride kept to the ground covered, sit, work, aim, shoot,
//    crouch, hit, knockdown, death held at its end), each person on their own phase, crossfaded over a quarter second
//  - gear from the body itself (tools/people.py: hair, a vest, shoulder and knee pads, a belt, boots, each a band of the
//    body's faces stood off it, so it bends with it) by role; the old helmet for roles that wear one; the long gun in the right hand (its muzzle
//    feeds n._mz as before)
const WKP={ready:false,err:0,fade:.25,cap:80,talk:{per:11,on:3.2},
  // a carried crate: where the hands go (from the chest, body frame: +x the person's left, +z ahead), the crate's centre and size
  carry:{L:[.2,-.1,.32],R:[-.2,-.1,.32]},crate:{at:[0,-.1,.32],s:.36},
  helm:.92,headY:.06,slim:.92,tex:false,sitF:.34,sitY:.56,
  // how a long gun is held (11 Dec 2026, Matt: "the guns are being held wrong", with pictures of two-handed stances): the gun is
  // set against the body, not hung from one hand, and both arms reach for it. Body frame: +x the person's left, +z ahead.
  //  low: at rest and on the move, across the body, muzzle down and to the left (the grip from the chest, the gun's turn, dip
  //       and cant); aim: the butt in the right shoulder's pocket (sho: from the shoulder joint; buttY: where on the butt), the
  //       barrel along the aim; wr, wl: each wrist from the grip and from the fore-end (in the gun's frame); lroll: how far the
  //       support hand turns under the fore-end; kick: a shot's push back (m) and muzzle rise
  hold:{on:true,low:{at:[-.06,-.17,.22],yaw:.7,pitch:-.42,roll:.3},sho:[.05,.05,.06],buttY:0,aimK:.8,wr:[-.022,-.075,-.05],wl:[.03,-.055,-.05],lroll:-.6,kick:[.035,.07],ease:9},
  // the fingers (20 bones no clip moves): how far each knuckle is curled (radians: a finger's base and middle, the thumb's),
  // at rest and closed round a grip; the trigger finger stays straighter
  fing:{on:true,sg:[1,1],relax:[.5,.7,.14,.28],grip:[1.1,1.5,.5,.8],trig:.5},
  // a drinker's cup: in the closed right hand, back from the knuckles toward the wrist (back, m) and out on the palm's side
  // (palm, m) so the curled fingers wrap it (see wpCupAt); off puts it back at the wrist (Matt, 11 Dec 2026: "the cup is
  // clearly not in his hand")
  cup:{on:true,back:.03,palm:.03,up:0},
  clip:{}};
// ---- loading the pack
(async()=>{try{const be=document.getElementById('pplbin');if(!be||typeof DecompressionStream==='undefined')return;const bin=atob(be.textContent.trim()),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const buf=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),dv=new DataView(buf),n=dv.getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));let o0=4+n;o0+=(4-o0%4)%4;
  WKP.H=H;WKP.buf=buf;WKP.o0=o0;WKP.nb=H.bones.length;WKP.nbT=H.bodies[0].bones.length;
  for(const C of H.clips){C.q=new Int16Array(buf,o0+C.Q,C.nf*WKP.nb*4);C.t=new Float32Array(buf,o0+C.T,C.nf*3);WKP.clip[C.n]=C}
  WKP.ready=true}catch(e){console.warn('people pack unavailable',e)}})();
// the GL side, made on first use (the program shares the mesh program's fragment shader, so lighting, haze and the suit
// texture are the room's own)
function wpInit(){if(WKP.gl)return WKP.gl;const H=WKP.H,o0=WKP.o0,buf=WKP.buf;
  const fs=G.getAttachedShaders(PM.p).map(s=>G.getShaderSource(s)).find(s=>s.indexOf('gl_FragColor')>=0);
  const vs=`attribute vec3 aP;attribute vec3 aN;attribute vec4 aJ;attribute vec4 aW;attribute float aR;uniform mat4 uM,uVP;uniform mat4 uBn[${WKP.nbT}];uniform vec3 uPal[12];uniform vec3 uTP,uTP2;varying vec3 vN;varying vec4 vC;varying vec3 vT,vT2;varying float vD;varying vec3 vO,vON;
void main(){vec4 w4=aW/max(aW.x+aW.y+aW.z+aW.w,1e-4);mat4 S=uBn[int(aJ.x+.5)]*w4.x+uBn[int(aJ.y+.5)]*w4.y+uBn[int(aJ.z+.5)]*w4.z+uBn[int(aJ.w+.5)]*w4.w;vec4 w=uM*(S*vec4(aP,1.));vN=(uM*(S*vec4(aN,0.))).xyz;vC=vec4(uPal[int(aR+.5)],0.);vT=w.xyz-uTP;vT2=w.xyz-uTP2;vD=length(w.xyz);vO=aP;vON=aN;gl_Position=uVP*w;}`;
  const P=program(vs,fs,['aP','aN','aJ','aW','aR']),B=[];
  for(const b of H.bodies){const mk=(arr)=>{const g=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,g);G.bufferData(G.ARRAY_BUFFER,arr,G.STATIC_DRAW);return g};
    const ib=G.createBuffer();G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,ib);G.bufferData(G.ELEMENT_ARRAY_BUFFER,new Uint16Array(buf,o0+b.I,b.ni),G.STATIC_DRAW);
    const ibm=b.bones.map(x=>new Float32Array(x.ibm)),base=new Float32Array(b.base);
    B.push({b,ib,n:b.ni,p:mk(new Float32Array(buf,o0+b.P,b.nv*3)),nn:mk(new Float32Array(buf,o0+b.N,b.nv*3)),j:mk(new Uint8Array(buf,o0+b.J,b.nv*4)),w:mk(new Uint8Array(buf,o0+b.Wt,b.nv*4)),r:mk(new Uint8Array(buf,o0+b.R,b.nv)),ibm,base,hk:b.bones[1].t[2]/H.ualPelvis[2],W:b.W,bw:b.bones.map(x=>x.bw?new Float32Array(x.bw):null),
      fg:b.bones.map(x=>x.cx?{r:/_r$/.test(x.n)?1:0,k:(/^thumb/.test(x.n)?2:0)+(/_02_/.test(x.n)?1:0),ix:/^index/.test(x.n)?1:0}:null)})}
  // the uniforms the mesh program holds that this one must match each frame
  const sync=['uVP','uL','uSun','uAmb','uTP','uTP2','uTD','uTC','uTD2','uTC2','uHS','uHG','uUp','uKey','uRoll','uFog','uFogD'].filter(k=>PM.u[k]&&P.u[k]);
  WKP.gl={P,B,sync,S:new Float32Array(WKP.nbT*16),pal:new Float32Array(36)};
  // the gun's hold: in the aiming clip the right hand's frame is turned back to the figure's, so the barrel points ahead
  for(const bd of B){const S=wpPose(bd,{c:'Pistol_Aim_Neutral',t:0},null,0),hi=H.bones.indexOf('hand_r'),m=S.subarray(hi*16,hi*16+16);
    const R=[m[0],m[1],m[2],m[4],m[5],m[6],m[8],m[9],m[10]],k=Math.cbrt(Math.abs(R[0]*(R[4]*R[8]-R[5]*R[7])-R[3]*(R[1]*R[8]-R[2]*R[7])+R[6]*(R[1]*R[5]-R[2]*R[4])))||1;
    // transpose (the inverse of a rotation): column-major 4x4
    bd.hs=[m[0],m[1],m[2],m[4],m[5],m[6],m[8],m[9],m[10]];
    bd.gun=new Float32Array([R[0]/k/k,R[3]/k/k,R[6]/k/k,0,R[1]/k/k,R[4]/k/k,R[7]/k/k,0,R[2]/k/k,R[5]/k/k,R[8]/k/k,0,bd.W.hand_r[0],bd.W.hand_r[1],bd.W.hand_r[2],1])}
  return WKP.gl}
// ---- small matrix helpers (column-major, as GL)
function wpM(o,a,b){for(let i=0;i<4;i++){const b0=b[i*4],b1=b[i*4+1],b2=b[i*4+2],b3=b[i*4+3];o[i*4]=a[0]*b0+a[4]*b1+a[8]*b2+a[12]*b3;o[i*4+1]=a[1]*b0+a[5]*b1+a[9]*b2+a[13]*b3;o[i*4+2]=a[2]*b0+a[6]*b1+a[10]*b2+a[14]*b3;o[i*4+3]=a[3]*b0+a[7]*b1+a[11]*b2+a[15]*b3}return o}
function wpTRS(o,t,q,s){const x=q[0],y=q[1],z=q[2],w=q[3];o[0]=(1-2*(y*y+z*z))*s[0];o[1]=2*(x*y+z*w)*s[0];o[2]=2*(x*z-y*w)*s[0];o[3]=0;o[4]=2*(x*y-z*w)*s[1];o[5]=(1-2*(x*x+z*z))*s[1];o[6]=2*(y*z+x*w)*s[1];o[7]=0;o[8]=2*(x*z+y*w)*s[2];o[9]=2*(y*z-x*w)*s[2];o[10]=(1-2*(x*x+y*y))*s[2];o[11]=0;o[12]=t[0];o[13]=t[1];o[14]=t[2];o[15]=1;return o}
const _wpW=[],_wpL=new Float32Array(16),_wpq=[0,0,0,1],_wpq2=[0,0,0,1],_wpt=[0,0,0],_wpt2=[0,0,0];
// a clip's bone rotation (and the pelvis's place) at time t, looping or held
function wpSample(C,t,loop,bi,q,tr){const nf=C.nf,ft=(loop?((t%C.dur)+C.dur)%C.dur:clamp(t,0,C.dur))*WKP.H.fps,f0=Math.min(nf-1,Math.floor(ft)),f1=loop?(f0+1)%nf:Math.min(nf-1,f0+1),u=ft-Math.floor(ft),nb=WKP.nb,Q=C.q,a=(f0*nb+bi)*4,b=(f1*nb+bi)*4;
  let d=Q[a]*Q[b]+Q[a+1]*Q[b+1]+Q[a+2]*Q[b+2]+Q[a+3]*Q[b+3];const sg=d<0?-1:1;for(let i=0;i<4;i++)q[i]=(Q[a+i]*(1-u)+Q[b+i]*u*sg)/32767;
  if(tr){const T=C.t;for(let i=0;i<3;i++)tr[i]=T[f0*3+i]*(1-u)+T[f1*3+i]*u}}
function wpNorm(q){const l=Math.hypot(q[0],q[1],q[2],q[3])||1;q[0]/=l;q[1]/=l;q[2]/=l;q[3]/=l;return q}
// the skin matrices for a state {c,t,loop} crossfaded from {pc,pt,ploop} by k
function wpPose(bd,s,p,k,ik){const g=WKP.gl,S=g.S,b=bd.b.bones,nb=WKP.nb,C=WKP.clip[s.c],PC=p&&k<1?WKP.clip[p.c]:null;
  for(let i=0;i<nb;i++){wpSample(C,s.t,s.loop,i,_wpq,i===1?_wpt:null);
    if(PC){wpSample(PC,p.t,p.loop,i,_wpq2,i===1?_wpt2:null);const d=_wpq[0]*_wpq2[0]+_wpq[1]*_wpq2[1]+_wpq[2]*_wpq2[2]+_wpq[3]*_wpq2[3],sg=d<0?-1:1;for(let j=0;j<4;j++)_wpq[j]=_wpq2[j]*sg*(1-k)+_wpq[j]*k;if(i===1)for(let j=0;j<3;j++)_wpt[j]=_wpt2[j]*(1-k)+_wpt[j]*k}
    wpNorm(_wpq);let t=b[i].t;if(i===1){_wpt[0]*=bd.hk;_wpt[1]*=bd.hk;_wpt[2]*=bd.hk;t=_wpt}
    wpTRS(_wpL,t,_wpq,b[i].s);const Wm=_wpW[i]||(_wpW[i]=new Float32Array(16));wpM(Wm,b[i].p>=0?_wpW[b[i].p]:bd.base,_wpL);wpM(S.subarray(i*16,i*16+16),Wm,bd.ibm[i])}
  if(ik)try{wpIK(bd,ik,S)}catch(e){}
  return S}
// ---- two-bone reach: an arm's upper arm and forearm turn so its hand lands on a target in the body's frame (a carried crate's
// sides). ik: {L:[x,y,z], R:[x,y,z]} relative to the chest (spine_03); the elbows bend down and out.
const _wpA=[0,0,0],_wpB=[0,0,0],_wpCc=[0,0,0],_wpT=[0,0,0];
function wpRotAbout(Wm,R,p){// Wm <- T(p) R T(-p) Wm (R a 3x3, row-major)
  for(let c=0;c<4;c++){const x=Wm[c*4],y=Wm[c*4+1],z=Wm[c*4+2],w=Wm[c*4+3],px=x-p[0]*w,py=y-p[1]*w,pz=z-p[2]*w;
    Wm[c*4]=R[0]*px+R[1]*py+R[2]*pz+p[0]*w;Wm[c*4+1]=R[3]*px+R[4]*py+R[5]*pz+p[1]*w;Wm[c*4+2]=R[6]*px+R[7]*py+R[8]*pz+p[2]*w}}
function wpRotBetween(a,b){const la=Math.hypot(a[0],a[1],a[2])||1,lb=Math.hypot(b[0],b[1],b[2])||1,ax=a[0]/la,ay=a[1]/la,az=a[2]/la,bx=b[0]/lb,by=b[1]/lb,bz=b[2]/lb;
  let kx=ay*bz-az*by,ky=az*bx-ax*bz,kz=ax*by-ay*bx;const sn=Math.hypot(kx,ky,kz),cs=ax*bx+ay*by+az*bz;if(sn<1e-6)return[1,0,0,0,1,0,0,0,1];kx/=sn;ky/=sn;kz/=sn;const v=1-cs;
  return[cs+kx*kx*v,kx*ky*v-kz*sn,kx*kz*v+ky*sn,ky*kx*v+kz*sn,cs+ky*ky*v,ky*kz*v-kx*sn,kz*kx*v-ky*sn,kz*ky*v+kx*sn,cs+kz*kz*v]}
function wpIK(bd,ik,S){const N=WKP.H.bones,Wd=_wpW,P3=(m,o)=>{o[0]=m[12];o[1]=m[13];o[2]=m[14];return o},ch=Wd[N.indexOf('spine_03')];
  for(const sd of['L','R']){const t=ik[sd];if(!t)continue;const sx=sd==='L'?'_l':'_r',iu=N.indexOf('upperarm'+sx),il=N.indexOf('lowerarm'+sx),ih=N.indexOf('hand'+sx);
    const A=P3(Wd[iu],_wpA),B=P3(Wd[il],_wpB),C=P3(Wd[ih],_wpCc),T=_wpT;T[0]=ch[12]+t[0];T[1]=ch[13]+t[1];T[2]=ch[14]+t[2];
    const l1=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),l2=Math.hypot(C[0]-B[0],C[1]-B[1],C[2]-B[2]);let dx=T[0]-A[0],dy=T[1]-A[1],dz=T[2]-A[2],d=Math.hypot(dx,dy,dz)||1e-4;
    const n=[dx/d,dy/d,dz/d];d=clamp(d,.05,(l1+l2)*.999);const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));
    // the pole: down and out to the arm's own side
    const side=Math.sign(A[0]-ch[12])||1,po=ik.pole||[.5,-1,-.15];let pl=[side*po[0],po[1],po[2]];const pd=pl[0]*n[0]+pl[1]*n[1]+pl[2]*n[2];pl=[pl[0]-n[0]*pd,pl[1]-n[1]*pd,pl[2]-n[2]*pd];const lp=Math.hypot(pl[0],pl[1],pl[2])||1;
    const E=[A[0]+n[0]*a+pl[0]/lp*h,A[1]+n[1]*a+pl[1]/lp*h,A[2]+n[2]*a+pl[2]/lp*h];
    const R1=wpRotBetween([B[0]-A[0],B[1]-A[1],B[2]-A[2]],[E[0]-A[0],E[1]-A[1],E[2]-A[2]]);const A0=[A[0],A[1],A[2]];for(const i of[iu,il,ih])wpRotAbout(Wd[i],R1,A0);
    const B2=P3(Wd[il],[0,0,0]),C2=P3(Wd[ih],[0,0,0]),R2=wpRotBetween([C2[0]-B2[0],C2[1]-B2[1],C2[2]-B2[2]],[T[0]-B2[0],T[1]-B2[1],T[2]-B2[2]]);for(const i of[il,ih])wpRotAbout(Wd[i],R2,B2);
    for(const i of[iu,il,ih])wpM(S.subarray(i*16,i*16+16),Wd[i],bd.ibm[i])}}
// ---- the fingers: built on each hand as it stands after the pose, the arms' reach and the hold (gL, gR: 0 at rest to 1 closed)
const _wpFp=new Float32Array(16);
function wpFingers(bd,S,gL,gR){const b=bd.b.bones,nb=WKP.nb,nt=b.length,K=WKP.fing;
  for(let i=nb;i<nt;i++){const B=b[i],f=bd.fg[i];if(!f)continue;let g=f.r?gR:gL;if(f.r&&f.ix)g*=K.trig;const a=K.on?(K.relax[f.k]*(1-g)+K.grip[f.k]*g)/2*K.sg[f.r?1:0]:0,sn=Math.sin(a),c=B.cx,r=B.r,
      qx=c[0]*sn,qy=c[1]*sn,qz=c[2]*sn,qw=Math.cos(a);
    _wpq[0]=r[3]*qx+r[0]*qw+r[1]*qz-r[2]*qy;_wpq[1]=r[3]*qy-r[0]*qz+r[1]*qw+r[2]*qx;_wpq[2]=r[3]*qz+r[0]*qy-r[1]*qx+r[2]*qw;_wpq[3]=r[3]*qw-r[0]*qx-r[1]*qy-r[2]*qz;
    wpTRS(_wpL,B.t,_wpq,B.s);const p=B.p;let Wp=_wpW[p];if(p<nb){Wp=wpM(_wpFp,S.subarray(p*16,p*16+16),bd.bw[p])}
    const Wm=_wpW[i]||(_wpW[i]=new Float32Array(16));wpM(Wm,Wp,_wpL);wpM(S.subarray(i*16,i*16+16),Wm,bd.ibm[i])}}
// the centre of a cup held in the right hand (the body's frame), from the pose after wpFingers has curled the fingers: k the
// mean of the four fingers' knuckles, d the hand's line (wrist to knuckles), n the way the fingers curl (the palm's side: the
// middle joints from the knuckles, square to d). The cup sits back from the knuckles by WKP.cup.back and out on the palm's side
// by WKP.cup.palm, so the closed fingers wrap round it
function wpCupAt(bd,wh){const b=bd.b.bones,fg=bd.fg,K=WKP.cup,k=[0,0,0],m=[0,0,0];let n=0;
  for(let i=WKP.nb;i<b.length;i++){const f=fg[i];if(!f||!f.r||f.k>=2)continue;const w=_wpW[i],o=f.k?m:k;o[0]+=w[12];o[1]+=w[13];o[2]+=w[14];if(!f.k)n++}
  if(!n)return null;for(let c=0;c<3;c++){k[c]/=n;m[c]/=n}
  const N=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},d=N([k[0]-wh[12],k[1]-wh[13],k[2]-wh[14]]),
    c=[m[0]-k[0],m[1]-k[1],m[2]-k[2]],t=c[0]*d[0]+c[1]*d[1]+c[2]*d[2],p=N([c[0]-d[0]*t,c[1]-d[1]*t,c[2]-d[2]*t]);
  return[0,1,2].map(i=>k[i]-d[i]*K.back+p[i]*K.palm+(i===1?K.up:0))}
// ---- the hold: where the gun sits for what the person is doing, both arms brought to it, both hands turned to it. Returns the
// gun's frame in the body's (column-major). Called straight after wpPose (it uses the pose's joints, _wpW).
const _wpG=new Float32Array(16),_wpA3=new Float32Array(9),_wpB3=new Float32Array(9),_wpIKt={L:[0,0,0],R:[0,0,0]};
function wp3(o,a,b){for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2];return o}
function wpHold(bd,S,F,t,gm){const K=WKP.hold,N=WKP.H.bones,Wd=_wpW,ch=Wd[N.indexOf('spine_03')],sh=Wd[N.indexOf('upperarm_r')],act=F.act,
    aim=act==='aim'||act==='raise'||act==='aimfire'||act==='crouch'?1:0,dt=clamp(t-(F._ght===undefined?t:F._ght),0,.1);
  F._ght=t;F._gh=F._gh===undefined||IW_PPL.tfix!=null?aim:F._gh+(aim-F._gh)*Math.min(1,dt*K.ease);const e=F._gh*F._gh*(3-2*F._gh),lo=1-e;
  let kick=0;if(F.shot!==undefined){const u=t-F.shot;if(u>=0&&u<.3)kick=Math.exp(-u*16)}
  const yaw=K.low.yaw*lo,pitch=K.low.pitch*lo+clamp(F.aimP||0,-.7,.7)*K.aimK*e+kick*K.kick[1],roll=K.low.roll*lo,cp=Math.cos(pitch),
    fx=Math.sin(yaw)*cp,fy=Math.sin(pitch),fz=Math.cos(yaw)*cp,xl=Math.hypot(fz,fx)||1;
  // the gun's axes: z along the barrel, x to its left, y up; then the cant about the barrel
  let ax=fz/xl,ay=0,az=-fx/xl,bx=fy*az-fz*ay,by=fz*ax-fx*az,bz=fx*ay-fy*ax;
  if(roll){const c=Math.cos(roll),s2=Math.sin(roll),cx=ax*c+bx*s2,cy=ay*c+by*s2,cz=az*c+bz*s2;bx=bx*c-ax*s2;by=by*c-ay*s2;bz=bz*c-az*s2;ax=cx;ay=cy;az=cz}
  const R=_wpA3;R[0]=ax;R[1]=ay;R[2]=az;R[3]=bx;R[4]=by;R[5]=bz;R[6]=fx;R[7]=fy;R[8]=fz;
  const tail=gm&&gm._tail!==undefined?gm._tail:-.25,fore=gm&&gm._fore!==undefined?gm._fore:.22,fy0=gm&&gm._forey!==undefined?gm._forey:0,
    P=(x,y,z,i)=>R[i]*x+R[3+i]*y+R[6+i]*z,G=_wpG;
  // the grip: low, from the chest; aiming, so that the butt lies in the shoulder
  for(let i=0;i<3;i++){const low=ch[12+i]+K.low.at[i],up=sh[12+i]+K.sho[i]-P(0,K.buttY,tail,i);G[12+i]=low*lo+up*e-R[6+i]*kick*K.kick[0]}
  G[0]=ax;G[1]=ay;G[2]=az;G[3]=0;G[4]=bx;G[5]=by;G[6]=bz;G[7]=0;G[8]=fx;G[9]=fy;G[10]=fz;G[11]=0;G[15]=1;
  // both arms to it
  const T=_wpIKt;for(let i=0;i<3;i++){T.R[i]=G[12+i]+P(K.wr[0],K.wr[1],K.wr[2],i)-ch[12+i];T.L[i]=G[12+i]+P(K.wl[0],fy0+K.wl[1],fore+K.wl[2],i)-ch[12+i]}
  wpIK(bd,T,S);
  // both hands: the right as it grips in the aiming clip, turned with the gun; the left its mirror, rolled under the fore-end
  const hs=bd.hs,B=_wpB3;
  for(const sd of['R','L']){const ih=N.indexOf(sd==='R'?'hand_r':'hand_l'),j=bd.W[sd==='R'?'hand_r':'hand_l'],w=Wd[ih],o=ih*16;
    if(sd==='R')wp3(B,R,hs);else{const c=Math.cos(K.lroll),s2=Math.sin(K.lroll),Q=[ax*c+bx*s2,ay*c+by*s2,az*c+bz*s2,bx*c-ax*s2,by*c-ay*s2,bz*c-az*s2,fx,fy,fz];wp3(B,Q,[hs[0],-hs[1],-hs[2],-hs[3],hs[4],hs[5],-hs[6],hs[7],hs[8]])}
    for(let c=0;c<3;c++)for(let r=0;r<3;r++)S[o+c*4+r]=B[c*3+r];S[o+3]=S[o+7]=S[o+11]=0;S[o+15]=1;
    for(let r=0;r<3;r++)S[o+12+r]=w[12+r]-(B[r]*j[0]+B[3+r]*j[1]+B[6+r]*j[2])}
  return G}
// ---- what a person is doing, as a clip
function wpChoose(n,F,t){const A=F.an,act=F.act,sp=A?A.sp:0,ph=(F.ph||0)*1.7,armed=!!F._armed;let c='Idle_Loop',tt=t+ph,loop=true;
  if(n.fall||act==='die'){const D=F.die;return{c:'Death01',t:D?t-D.t0:9,loop:false}}
  if(act==='walk'||act==='carry'){const run=sp>3.2;c=run?'Jog_Fwd_Loop':armed?'Walk_Formal_Loop':'Walk_Loop';const C=WKP.clip[c];tt=A?((A.wph/TAU)/(run?1.6:1))*C.dur:t;return{c,t:tt,loop:true}}
  if(F.sit||act==='sit'||act==='drink'||act==='sitwork')return{c:act==='drink'||(ph%3>2)?'Sitting_Talking_Loop':'Sitting_Idle_Loop',t:tt,loop:true};
  // talking: mostly standing and listening, with a burst of gestures now and then (WKP.talk: on for 'on' s out of every 'per' s,
  // each person on their own offset; the user, 9 Dec 2026: "constantly talking with robot hands")
  if(act==='wave')return{c:'Idle_Talking_Loop',t:tt,loop:true};
  if(act==='talk'){const T=WKP.talk,u=((t+ph*7.3)%T.per+T.per)%T.per;return{c:u<T.on?'Idle_Talking_Loop':'Idle_Loop',t:tt,loop:true}}
  if(act==='work')return{c:'Interact',t:tt*.8,loop:true};
  if(act==='crouch')return{c:sp>.45?'Crouch_Fwd_Loop':'Crouch_Idle_Loop',t:tt,loop:true};
  if(act==='stagger'||act==='blinded'){const t0=A?A.t0:t;return{c:act==='blinded'?'Hit_Head':'Hit_Chest',t:t-t0,loop:false}}
  if(act==='knockdown'){const t0=A?A.t0:t;return{c:'Death01',t:Math.min(t-t0,1.6),loop:false}}
  if(act==='getup'){const t0=A?A.t0:t;return{c:'Death01',t:Math.max(0,1.6-(t-t0)*1.1),loop:false}}
  if(act==='aim'||act==='raise'||act==='aimfire'){if(F.shot!==undefined&&t-F.shot>=0&&t-F.shot<.6)return{c:'Pistol_Shoot',t:t-F.shot,loop:false};const ap=F.aimP||0;return{c:ap>.25?'Pistol_Aim_Up':ap<-.25?'Pistol_Aim_Down':'Pistol_Aim_Neutral',t:0,loop:false}}
  if(armed)return{c:'Pistol_Idle_Loop',t:tt,loop:true};
  if(act==='bar')return{c:'Idle_Loop',t:tt*.7,loop:true};
  if(sp>.45)return{c:'Walk_Loop',t:A?(A.wph/TAU)*WKP.clip.Walk_Loop.dur:t,loop:true};
  return{c,t:tt,loop}}
// the livery as the ten region colours
// clothing never in a skin tone (a civilian palette can hold tans and pinks that read as bare legs or a bare chest)
function wpCloth(c,L){const S=L.S,d=Math.hypot(c[0]-S[0],c[1]-S[1],c[2]-S[2]),sk=c[0]>c[1]&&c[1]>c[2]&&c[0]-c[2]>.12&&c[0]-c[2]<.5&&c[0]>.4;return d<.22||sk?mixC(c,L.D,.55):c}
function wpPal(F,o){const L=F.L,r=L.role,civ=r==='civ'||r==='bar',A=L.mis?L.mis[L.vi%L.mis.length]:L.A,A2=scaleC(A,.82),Bc=L.B,D=L.D,
    put=(i,c)=>{if(i!==0&&i!==4&&i!==7&&i!==8)c=wpCloth(c,L);o[i*3]=c[0];o[i*3+1]=c[1];o[i*3+2]=c[2]};
  put(0,L.S);put(1,A);put(2,civ?scaleC(Bc,1.3):L.mis?L.mis[(L.vi+3)%L.mis.length]:A2);put(3,civ?scaleC(D,1.6):D);put(4,civ||r==='officer'?L.S:scaleC(D,1.3));put(5,civ?scaleC(D,1.5):Bc);put(6,civ?scaleC(A,.75):Bc);put(7,[.14,.1,.08]);put(8,L.Hh);put(9,r==='officer'?mixC(A,Bc,.2):A);put(10,r==='guard'?scaleC(D,1.5):r==='crew'?scaleC(Bc,1.15):mixC(Bc,D,.4));put(11,r==='guard'?scaleC(Bc,1.05):L.style==='varkesh'?scaleC(L.C,.7):scaleC(Bc,1.2));return o}
const _wpMM=new Float32Array(16),_wpM2=new Float32Array(16),_wpq3={x:0,y:0,z:0,w:1},_wpq4={x:0,y:0,z:0,w:1},_wpC=new Float32Array(3),_wpv={x:0,y:0,z:0};
// which gear a role wears (index ranges of the body: see tools/people.py)
function wpParts(L){const r=L.role,civ=r==='civ'||r==='bar',o=['body','jacket','pants','boots'];if(!wpHelm(L))o.push((L.vi&1)&&civ?'hairlong':'hair');/*belt shell left off: its edge frayed over the waist band (9 Dec 2026); the band itself is the belt*/if(r==='crew'||r==='guard'||r==='pilot')o.push('vest');if(r==='guard'||r==='officer'||L.style==='varkesh')o.push('pads');if(r==='crew'||r==='guard')o.push('knees');return o}
function wpHelm(L){const r=L.role;return r==='crew'||r==='guard'||(r==='pilot'&&!(L.vi&1))||(L.style==='unbound'&&L.vi!==2)}
// draw every person of the place as a body (after iwPeople has placed them and hidden its own figures)
function wpDraw(H,rel,t){const g=wpInit(),P=g.P,L=(H.Pl.npc||[]).concat(H.guests||[]);if(IW_PPL.tfix!=null)t=IW_PPL.tfix;
  // what the mesh program holds now (lights, haze, the view)
  const vals={};G.useProgram(PM.p);for(const k of g.sync)vals[k]=G.getUniform(PM.p,PM.u[k]);
  G.useProgram(P.p);for(const k of g.sync){const v=vals[k];if(k==='uVP')G.uniformMatrix4fv(P.u.uVP,false,v);else if(typeof v==='number')G.uniform1f(P.u[k],v);else if(v.length===4)G.uniform4fv(P.u[k],v);else G.uniform3fv(P.u[k],v)}
  const sx=WKLOOK.sx;if(P.u.uTx)G.uniform4f(P.u.uTx,WKP.tex&&WKLOOK.tex?-sx[0]:0,sx[1],sx[2],sx[3]);G.uniform3fv(P.u.uEm,ZERO3);G.uniform1f(P.u.uA,1);
  for(let i=0;i<5;i++)G.enableVertexAttribArray(i);
  let drawn=0;const extra=[];
  // the nearest WKP.cap people (a crowded room has more than the cap: the far ones are left out, never the ones beside you)
  const ord=[];for(let i=0;i<L.length;i++){const n=L[i],o=_iwo[i];if(!n.fig||!o||n._x===undefined||o.n!==n)continue;const dy=Math.abs(o.y-H.y),d=hyp(o.x-H.x,o.z-H.z);if(dy>9||d>IW_PPL.far)continue;ord.push([d+dy,i])}
  if(ord.length>WKP.cap)ord.sort((a,b)=>a[0]-b[0]);
  try{for(let j=0;j<ord.length&&drawn<WKP.cap;j++){const i=ord[j][1],n=L[i],F=n.fig,o=_iwo[i];
      const bd=g.B[(prHash('wpb'+(n.name||'')+i+(F.ph||0))&1)],s=wpChoose(n,F,t),st=F.wp||(F.wp={c:s.c,t0:t,p:null});
      if(st.c!==s.c){st.p={c:st.c,t:st.lt===undefined?0:st.lt,loop:st.loop};st.c=s.c;st.t0=t}st.lt=s.t;st.loop=s.loop;const k=st.p?clamp((t-st.t0)/WKP.fade,0,1):1;if(k>=1)st.p=null;
      const S=wpPose(bd,s,st.p,k,F.act==='carry'&&!(n.fall)?WKP.carry:null);
      // a gun in both hands (not seated, not down)
      let hG=null;if(WKP.hold.on&&F._armed&&s.c.indexOf('Sitting')!==0&&!(n.fall||F.act==='die'||F.act==='knockdown'||F.act==='getup'))try{hG=new Float32Array(wpHold(bd,S,F,t,iwGunMesh(F.L)))}catch(e){hG=null}
      {const cr=F.act==='carry'&&!n.fall?.55:0;wpFingers(bd,S,hG?.9:cr,hG?1:F.act==='drink'?.9:cr)}
      // where: a death slides and turns the body as iwPeople's does
      let x=o.x,z=o.z,yaw=o.yaw;if((n.fall||F.act==='die')&&F.die){const D=F.die,u=t-D.t0,sm=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};x+=D.dx*sm((u-.08)/.3);z+=D.dz*sm((u-.08)/.3);yaw=D.yaw0+(D.yawF-D.yaw0)*sm((u-.08)/.5)}
      const sc=F.sc||1,sw=sc*(F.bw||1)*WKP.slim,sit=s.c.indexOf('Sitting')===0;
      // seated: the sitting clip keeps the hips .34 m behind the root and .56 m up, while a seat's use point is where the hips
      // go (the old figures put them there, max(.52, .44 x scale + .1) up): the root moves forward and the body up or down to
      // match, so the thighs lie on the seat and the shins drop in front of it (the user, 9 Dec 2026: "still not seated correctly")
      if(sit&&!(n.fall||F.act==='die')){const f=WKP.sitF*sc;x+=Math.sin(yaw)*f;z+=Math.cos(yaw)*f}
      const qy=qAxis(0,1,0,yaw,_wpq3);qMul(H.q,qy,_wpq4);rel(x,o.y+(sit?Math.max(.52,.44*sc+.1)-WKP.sitY*sc:0),z,_wpq4,sw,sc,sw);_wpMM.set(MM);
      G.uniformMatrix4fv(P.u.uM,false,_wpMM);G.uniformMatrix4fv(P.u['uBn[0]']||P.u.uBn,false,S);G.uniform3fv(P.u['uPal[0]']||P.u.uPal,wpPal(F,g.pal));G.uniform3fv(P.u.uTint,F.tint||ONE3);
      G.bindBuffer(G.ARRAY_BUFFER,bd.p);G.vertexAttribPointer(0,3,G.FLOAT,false,0,0);G.bindBuffer(G.ARRAY_BUFFER,bd.nn);G.vertexAttribPointer(1,3,G.FLOAT,false,0,0);G.bindBuffer(G.ARRAY_BUFFER,bd.j);G.vertexAttribPointer(2,4,G.UNSIGNED_BYTE,false,0,0);
      G.bindBuffer(G.ARRAY_BUFFER,bd.w);G.vertexAttribPointer(3,4,G.UNSIGNED_BYTE,true,0,0);G.bindBuffer(G.ARRAY_BUFFER,bd.r);G.vertexAttribPointer(4,1,G.UNSIGNED_BYTE,false,0,0);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,bd.ib);for(const pt of wpParts(F.L)){const r=bd.b.parts[pt];if(r&&r[1])G.drawElements(G.TRIANGLES,r[1],G.UNSIGNED_SHORT,r[0]*2)}drawn++;
      // the head's and the right hand's frames, for what goes on top (drawn with the mesh program after)
      const hi=WKP.H.bones.indexOf('Head'),ri=WKP.H.bones.indexOf('hand_r');const ci=WKP.H.bones.indexOf('spine_03'),wc=_wpW[ci],wh=_wpW[ri];extra.push({n,F,o,bd,ch:[wc[12],wc[13],wc[14]],hr:[wh[12],wh[13],wh[14]],cp:F.act==='drink'&&WKP.cup.on?wpCupAt(bd,wh):null,M:new Float32Array(_wpMM),Sh:new Float32Array(S.subarray(hi*16,hi*16+16)),Sr:new Float32Array(S.subarray(ri*16,ri*16+16)),G:hG,x,z,yaw,sc,sw,sit})}}
  finally{G.disableVertexAttribArray(4);G.disableVertexAttribArray(3);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,null);curMesh=null;G.useProgram(PM.p)}
  // helmets and hair, guns (mesh program; the suit texture off)
  WKLS.skipP=false;try{if(PM.u.uTx)G.uniform4f(PM.u.uTx,0,0,0,0);WKLS.cur=0;
    for(const e of extra){const F=e.F,L0=F.L,bd=e.bd,Wh=bd.W.Head;
      if(!(e.n.fall||F.act==='die')||true){if(wpHelm(L0)){const M=iwSuit(L0);_wpM2.set(MM);wpM(_wpL,e.M,e.Sh);mModel(_wpM2,Wh[0],Wh[1]-WKP.headY-.02,Wh[2],q0(),WKP.helm,WKP.helm,WKP.helm);wpM(MM,_wpL,_wpM2);WKLS.hideOK=1;drawMesh(M.head,MM,F.tint);WKLS.hideOK=0}
        }
      // a carried crate between the hands, a cup in the right hand
      if(F.act==='carry'&&!e.n.fall){const C=WKP.crate,sz=C.s;_wpM2.set([sz,0,0,0,0,sz,0,0,0,0,sz,0,e.ch[0]+C.at[0],e.ch[1]+C.at[1]-.52*sz,e.ch[2]+C.at[2],1]);wpM(MM,e.M,_wpM2);drawMesh(iwUnitCrate(),MM,DR_CT[((e.o&&e.o.i)||0)%5])}
      if(F.act==='drink'){const c=e.cp||[e.hr[0],e.hr[1]+.02,e.hr[2]+.05];_wpM2.set([.07,0,0,0,0,.11,0,0,0,0,.07,0,c[0],c[1],c[2],1]);wpM(MM,e.M,_wpM2);_wpC[0]=.8;_wpC[1]=.7;_wpC[2]=.35;drawMesh(htUnit('cube'),MM,_wpC)}
      // no gun in the lap of someone sitting (the user, 9 Dec 2026: "has a gun in his lap")
      if(F._armed&&!e.sit&&!(e.n.fall||F.act==='die')&&(e.G||!WKP.hold.on)){if(e.G)wpM(MM,e.M,e.G);else{wpM(_wpL,e.M,e.Sr);wpM(MM,_wpL,bd.gun)}const gm=iwGunMesh(L0),mY=gm&&gm._muz?gm._muz[1]:.055,mZ=gm&&gm._muz?gm._muz[2]:IW_GUN_MZ;WKLS.hideOK=1;drawMesh(gm,MM,ONE3);WKLS.hideOK=0;
        // the muzzle in the place's frame
        if(e.G)_wpL.set(e.G);else wpM(_wpL,e.Sr,bd.gun);const mx=_wpL[8]*mZ+_wpL[4]*mY+_wpL[12],my=_wpL[9]*mZ+_wpL[5]*mY+_wpL[13],mz=_wpL[10]*mZ+_wpL[6]*mY+_wpL[14];qRot(qAxis(0,1,0,e.yaw,_wpq3),mx*e.sw,my*e.sc,mz*e.sw,_wpv);const m=e.n._mz||(e.n._mz=[0,0,0]);m[0]=e.x+_wpv.x;m[1]=e.o.y+_wpv.y;m[2]=e.z+_wpv.z}}}
  finally{WKLS.skipP=true}
  WKP.n=drawn}
// ---- in place of the old figures
{const o=iwSuit;iwSuit=function(L){const M=o.apply(this,arguments);if(M)for(const k in M)if(M[k])M[k]._wlP=1;return M}}
{const o=iwGunMesh;iwGunMesh=function(){const m=o.apply(this,arguments);if(m)m._wlG=1;return m}}
// the old figures' carried crate and cup go too (drawn again in the skinned hands below); a muzzle flash (blended) stays
let _wpCube=null;
{const o=drawMesh;drawMesh=function(m){if(WKLS.skipP&&m&&!WKLS.hideOK){if(m._wlP||m._wlG)return;if(m===MESH.iw_crate)return;if(m===(_wpCube||(_wpCube=htUnit('cube')))&&!G.isEnabled(G.BLEND))return}return o.apply(this,arguments)}}
{const o=iwPeople;iwPeople=function(H,rel,t){const on=WKLOOK.on&&WKLOOK.skin&&WKP.ready&&!WKP.err;if(!on)return o.apply(this,arguments);WKLS.skipP=true;
  try{o.apply(this,arguments);try{wpDraw(H,rel,t)}catch(e){WKP.err++;console.error('walk people',e)}}finally{WKLS.skipP=false;WKLS.hideOK=0}}}
