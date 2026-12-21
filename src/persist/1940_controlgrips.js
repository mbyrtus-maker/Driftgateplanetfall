//@src persist/1940_controlgrips.js
// ============================================================ helm and gunner crew grip their sticks (Matt, 21 Dec 2026; persistent galaxy only)
// Matt, after the typing hands (1937_consolehands.js): "This is the ones with the steering devices". He sent a hand wrapped
// round a flight stick (fingers round the front of the handle, thumb over the top, palm against its side) and pilots holding a
// yoke by its two upright handles (fingers wrapped round, thumbs up). The corvette's AI pilot (the helm's yoke) and its AI
// gunners (the twin firing grips of a Weapons or Payload Bay station) had closed fists that hung near their handles: the reach
// only put the wrist at a fixed spot, the hand kept the sitting clip's turn, and nothing knew where the handles are.
// Now each hand is put on its handle as built (583_cvbridge.js cvBrHelm: the yoke's posts, Halcyon's wheel rim; 1403_cvbrgun.js:
// the firing grips, leaning .15 rad back to the gunner):
//  - the hand is turned with ppHandTurn (1691_gfxpeople.js) so its palm lies against the handle's outer side, the knuckles
//    run up the handle, the fingers go round its far side and the thumb is uppermost;
//  - the wrist is placed from the hand's own measure (where its knuckles are from the wrist, read once from the rig for each
//    body) so the handle lies in the fold of the closed fingers: CGRP.back behind the knuckle line, its skin CGRP.out off the palm;
//  - the fingers close right round (CGRP.curl), the thumb is laid where the handle wants it (up along a yoke's post, over the
//    top of a firing grip, on its button);
//  - a little life: the yoke's hands ride a slow steering sway (one up as the other goes down), a gunner's trigger finger
//    squeezes and the thumb presses now and then.
// The capitals' bridge has no stick anywhere (every console is a keyboard desk, 589_capbridge.js capBrConsole, and the command
// chair is the pilot's own and empty), so their crew keep the typing hands. Graphics only: no seat, station, solid or mesh moves.
const CGRP={on:1,
  // the handles, in the seat's frame (m; x to the sitter's left, y up from the deck, z toward the console): centre of the
  // hand's hold, half thickness, lean of the handle's top toward the sitter (rad), where along the handle the hand sits
  helm:{x:.2,y:.895,z:.6,r:.017,tilt:0},wheel:{x:.24,y:.93,z:.6,r:.018,tilt:0},grip:{x:.2,y:1.095,z:.416,r:.018,tilt:.15},
  // the handle's axis behind the knuckle line and the palm off its skin (m); toe-in and upward pitch of the hand (rad)
  back:.02,out:.012,toe:{helm:.1,grip:.16},pit:{helm:.08,grip:.3},
  // knuckle angles (rad): a finger's base and middle, the thumb's two; the trigger finger's rest, and its squeeze
  curl:[1.25,1.45,.25,.55],trig:[.95,1.15],sq:.35,
  // the thumb's line in the hand's own frame (along the fingers, toward the palm's side, up the handle)
  thumb:{helm:[.38,.16,.91],grip:[.7,.3,.62]},tcurl:{helm:.45,grip:.5},
  // sway of the yoke's hands (m), the lean in to the controls (rad), the elbows' pole
  sway:.006,lean:{helm:.1,grip:0},pole:[.5,-1,-.2]};
let _cgK=null,_cgF=null;const _cgM={},_cgIK={L:null,R:null,pole:null},_cgW=new Float32Array(16);
function cgX(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function cgN(a){const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}
// which handle the sitter holds: Halcyon's helm has a wheel round the yoke, held by its rim
function cgHandle(kind){if(kind!=='helm')return CGRP.grip;let line='';try{line=cvBrLine(S.unb?'pirate':S.player.faction)}catch(e){}return line==='halcyon'?CGRP.wheel:CGRP.helm}
// the hand's frame on its handle: a the handle's axis (up), f the fingers' line, pm the palm's facing (in to the handle)
function cgFrame(kind,sd,H){const a=[0,Math.cos(H.tilt),-Math.sin(H.tilt)],t=CGRP.toe[kind],p=CGRP.pit[kind];let f=[-sd*Math.sin(t),Math.sin(p),Math.cos(t)*Math.cos(p)];
  const d=f[0]*a[0]+f[1]*a[1]+f[2]*a[2];f=cgN([f[0]-a[0]*d*.999,f[1]-a[1]*d*.999,f[2]-a[2]*d*.999]);
  // the hand keeps the pitch: the handle then crosses the palm on a slant, as a hand on a stick has it
  const f2=cgN([-sd*Math.sin(t),Math.sin(p),Math.cos(t)*Math.cos(p)]),x=cgX(a,f),pm=cgN([-sd*x[0],-sd*x[1],-sd*x[2]]);
  return{a,f,pm,f2,up:cgN(cgX(sd>0?pm:f2,sd>0?f2:pm))}}
// the hand's own measure, once a body: the mean knuckle from the wrist along the fingers, toward the palm's side, up
function cgMeasure(bd,Sk,fo){const N=WKP.H.bones,g=WKP.gl,key=g?g.B.indexOf(bd):0;if(_cgM[key])return _cgM[key];
  const f=[0,0,1],pm=[-1,0,0],up=[0,1,0];ppHandTurn(bd,Sk,1,f,pm,1);fo(bd,Sk,0,0);
  const ih=N.indexOf('hand_l'),Wh=wpM(_cgW,Sk.subarray(ih*16,ih*16+16),bd.bw[ih]),b=bd.b.bones,k=[0,0,0];let n=0;
  for(let i=WKP.nb;i<b.length;i++){const q=bd.fg[i];if(!q||q.r||q.k!==0)continue;const m=_wpW[i];k[0]+=m[12]-Wh[12];k[1]+=m[13]-Wh[13];k[2]+=m[14]-Wh[14];n++}
  if(!n)throw new Error('no knuckles');for(let c=0;c<3;c++)k[c]/=n;
  return _cgM[key]={f:k[0]*f[0]+k[1]*f[1]+k[2]*f[2],p:k[0]*pm[0]+k[1]*pm[1]+k[2]*pm[2],u:k[0]*up[0]+k[1]*up[1]+k[2]*up[2]}}
// the reach and the hands' turn, on a pose made without a reach. u: the sitter's own clock
function cgHold(bd,Sk,kind,u,M){const I=ppTree('head')&&PP_TREE.i,sl=WKP.slim,K=CGRP,H=cgHandle(kind),R=[0,CVSC.y,CVSC.fwd],ln=K.lean[kind],out={kind,L:null,R:null};
  if(ln){ppTurn(bd,Sk,'up',ppRx(ln),I.spine_01);ppTurn(bd,Sk,'neck',ppRx(-ln*.7),I.neck_01)}
  const ch=_wpW[I.spine_03],ik=_cgIK,st=kind==='helm'?Math.sin(u*.8)+.4*Math.sin(u*.31+1):0;ik.pole=K.pole;
  for(const sd of[1,-1]){const F=cgFrame(kind,sd,H),a=F.a,f=F.f,pm=F.pm,bk=M.f-K.back,ot=H.r/sl+K.out-M.p,
      // the hold's centre: the yoke rolls a little (one hand up, the other down) and eases in and out
      cy=H.y+sd*st*K.sway,cz=H.z+st*K.sway*.4-(H.y-cy)*Math.sin(H.tilt),cx=sd*H.x,
      // the wrist: back from the knuckles along the fingers, out from the handle on the palm's far side, the knuckle row centred
      ox=-F.f2[0]*bk-pm[0]*ot-F.up[0]*M.u,oy=-F.f2[1]*bk-pm[1]*ot-F.up[1]*M.u,oz=-F.f2[2]*bk-pm[2]*ot-F.up[2]*M.u;
    ik[sd>0?'L':'R']=[cx/sl+ox-ch[12],cy+oy-R[1]-ch[13],(cz-R[2])/sl+oz-ch[14]];out[sd>0?'L':'R']=F}
  wpIK(bd,ik,Sk);
  for(const sd of[1,-1]){const F=out[sd>0?'L':'R'];ppHandTurn(bd,Sk,sd,F.f2,F.pm,1)}
  return out}
// the fingers closed round the handle (wpFingers' own build of each knuckle, with our angles); the thumb's base bone is laid
// on its own line first
function cgFingers(bd,Sk,u,Fr){const b=bd.b.bones,nb=WKP.nb,nt=b.length,K=WKP.fing,C=CGRP,kind=Fr.kind,T=C.thumb[kind],
    // the trigger: a squeeze now and then (both hands, each in its own time); the helm's hands ease and close a little
    pulse=(w,ph)=>Math.pow(Math.max(0,Math.sin(u*w+ph)),10);
  for(let i=nb;i<nt;i++){const B=b[i],q=bd.fg[i];if(!q)continue;const nm=String(B.n||''),ix=nm.indexOf('index')===0,F=q.r?Fr.R:Fr.L,sd=q.r?-1:1;
    let ang=q.k===3?C.tcurl[kind]:C.curl[q.k];
    if(kind==='grip'){const sq=pulse(q.r?1.9:1.3,q.r?.4:2.2);if(ix)ang=C.trig[q.k]+C.sq*sq;else if(q.k===3)ang+=.25*pulse(q.r?1.1:.9,q.r?2:.3)}
    else if(q.k<2)ang-=.08*(.5+.5*Math.sin(u*.47+(q.r?1.7:0)));
    const a=K.on?ang/2*K.sg[q.r?1:0]:0,sn=Math.sin(a),c=B.cx,r=B.r,qx=c[0]*sn,qy=c[1]*sn,qz=c[2]*sn,qw=Math.cos(a);
    _wpq[0]=r[3]*qx+r[0]*qw+r[1]*qz-r[2]*qy;_wpq[1]=r[3]*qy-r[0]*qz+r[1]*qw+r[2]*qx;_wpq[2]=r[3]*qz+r[0]*qy-r[1]*qx+r[2]*qw;_wpq[3]=r[3]*qw-r[0]*qx-r[1]*qy-r[2]*qz;
    wpTRS(_wpL,B.t,_wpq,B.s);const p=B.p;let Wp=_wpW[p];if(p<nb){Wp=wpM(_wpFp,Sk.subarray(p*16,p*16+16),bd.bw[p])}
    const Wm=_wpW[i]||(_wpW[i]=new Float32Array(16));wpM(Wm,Wp,_wpL);
    if(q.k===2&&F){const d=[T[0]*F.f2[0]+T[1]*F.pm[0]+T[2]*F.up[0],T[0]*F.f2[1]+T[1]*F.pm[1]+T[2]*F.up[1],T[0]*F.f2[2]+T[1]*F.pm[2]+T[2]*F.up[2]];
      wpRotAbout(Wm,wpRotBetween([Wm[4],Wm[5],Wm[6]],d),[Wm[12],Wm[13],Wm[14]])}
    wpM(Sk.subarray(i*16,i*16+16),Wm,bd.ibm[i])}}
// who holds a handle: the corvette's AI pilot and its AI gunners (cvscIK is asked once a seat, then the pose is made)
{const o=cvscIK;cvscIK=function(bd,clip,R,kind){const r=o.apply(this,arguments);_cgK=kind==='helm'||kind==='grip'?kind:null;return r}}
{const o=cvscDraw;cvscDraw=function(){try{return o.apply(this,arguments)}finally{_cgK=null;_cgF=null}}}
{const o=wpFingers;const fo=o;
  const op=wpPose;wpPose=function(bd,s,p,k,ik){const kind=_cgK;_cgK=null;
    if(!CGRP.on||!kind||!ik||typeof ppHandTurn!=='function')return op.apply(this,arguments);
    try{const g=WKP.gl,key=g?g.B.indexOf(bd):0;let M=_cgM[key];if(!M){const S0=op.call(this,bd,s,p,k,null);M=cgMeasure(bd,S0,fo)}
      const Sk=op.call(this,bd,s,p,k,null);_cgF={bd,u:(s&&s.t)||0,Fr:cgHold(bd,Sk,kind,(s&&s.t)||0,M)};return Sk}
    catch(e){_cgF=null;if(!CGRP.err){CGRP.err=1;console.error('control grips',e)}return op.apply(this,arguments)}};
  wpFingers=function(bd,Sk){const F=_cgF;_cgF=null;if(F&&F.bd===bd&&CGRP.on){try{cgFingers(bd,Sk,F.u,F.Fr);return}catch(e){if(!CGRP.err){CGRP.err=1;console.error('control grips',e)}}}return o.apply(this,arguments)}}
// the yoke's two posts (583_cvbridge.js cvBrHelm: 5 cm square blocks) become round handles of a hand's size, with a guard at
// the foot and a cap on top, so the fingers close round them; nothing else of the helm changes (the Matron's grown helm is left)
{const o=cvBrHelm;cvBrHelm=function(g,T,rn){if(T.org||!CGRP.on)return o.apply(this,arguments);const b=g.box;
  g.box=function(w,h,d,c,e){if(w===.05&&h===.14&&d===.05)return g.cyl(.017,.017,.18,8,c);return b.apply(this,arguments)};
  try{o.apply(this,arguments)}finally{g.box=b}
  const f=cvFr(g,[0,0,5.2],cvRy(0));for(const s of[-1,1]){f(s*.2,.845,.6).cyl(.027,.022,.022,8,T.MT);f(s*.2,.975,.6).cyl(.022,.022,.014,8,T.MT);f(s*.2,.984,.6).cyl(.012,.012,.006,6,s>0?T.AM:T.GL,.8)}}}
