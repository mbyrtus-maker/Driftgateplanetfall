//@src persist/1937_consolehands.js
// ============================================================ console crew type with palms down on the keys (Matt, 21 Dec 2026; persistent galaxy only)
// Matt, of a capital's bridge crew at their console: the hands hung limp off the near edge of the desk, palms turned in to each
// other, fingers drooping, wrists bent down, nowhere near the keys. He sent a mixing desk and two typists as the look to have:
// forearms reaching forward, palms down over the keys, fingers spread forward and lightly arched, fingertips on the keys, wrists
// level, the hands a little apart over the key area.
// What was wrong: the arms' reach (wpIK) only puts the wrist somewhere; the hand kept whatever turn the sitting clip and the reach
// left it with (thumbs up, palms in), the wrist's target was the desk's near edge (the capitals) or inside the key tops (the
// corvette), and the fingers were the walk look's loose curl (a base knuckle .68, a middle one .94 rad), so they hung.
// Now, for every crew member who types (the capitals' Helm, Weapons, Engineering and Comms, 901_bridgecrew.js; the corvette's
// AI crew at a module that is not a gun, 1790_cvseatcrew.js):
//  - the desk is read from the console as built (where its key rows are, how steeply it slopes: both desks slope .3 rad), and
//    each hand's fingertips are aimed at the keys; the wrist rides CHND.up above the key tops and CHND.back short of them;
//  - the hand is turned palm down on the desk's slope (ppHandTurn, 1691_gfxpeople.js), fingers pointing up the desk and toed in
//    a little, the wrist a touch higher than the knuckles;
//  - the fingers are lightly arched (CHND.curl) and each one taps on its own (CHND.tap), the hands drifting along the row;
//  - a capital's crew lean in to their desk (CHND.cap.lean), as someone working a console does; the seats stay where they are.
// The firing grips and the helm's yoke (closed hands) are 1940_controlgrips.js's. Graphics only: no seat, solid, station or walk moves.
const CHND={on:1,
  // the wrist above the key tops and short of the fingertips' spot (m, along the desk), the toe-in and the wrist's pitch (rad)
  up:.05,back:.11,toe:.12,pit:.16,
  // knuckle angles (rad): a finger's base and middle, the thumb's two; how much further a tapping finger's base bends; drift (m)
  curl:[.3,.5,.1,.2],tap:.22,sway:.018,bob:.004,pole:[.42,-1,-.25],
  // a capital's desk in its console's own units (589_capbridge.js capBrConsole): the desk's centre (height, toward the seat),
  // slope, the key tops above its centre plane; the fingertips' spot (across, and from the desk's centre away from the sitter)
  cap:{y:2.05,z:.3,th:.3,top:.145,x:.5,zd:-.12,lean:.3},
  // the corvette's station desk (583_cvbridge.js / 1403_cvbrgun.js), metres from the seat: hands outside the firing grips
  cv:{y:.86,z:.6,th:.3,top:.048,x:.32,zd:-.03,lean:.14}};
let _chB=0,_chC=null,_chF=null;
const _chIK={L:null,R:null,pole:null};
// the desk as the sitter has it (the seat's frame, in the person's own metres: y up from the deck, z toward the console)
function chDeskCap(){const k=BRCREW.k,c=CHND.cap,s=BRCREW.seats[0],q=BRIDGE.cons.find(x=>x.id===s[0]),D=q?Math.hypot(q.x-s[1],q.z-s[2]):2.1;
  return{y:c.y/k,z:(D-c.z)/k,th:c.th,top:c.top/k,x:c.x/k,zd:c.zd/k,lean:c.lean,R:[0,BRCREW.y,BRCREW.fwd]}}
function chDeskCv(){const c=CHND.cv;return{y:c.y,z:c.z,th:c.th,top:c.top,x:c.x,zd:c.zd,lean:c.lean,R:[0,CVSC.y,CVSC.fwd]}}
// the reach and the hands' turn, on a pose made without a reach. u: the typist's own clock
function chType(bd,S,D,u){const I=ppTree('head')&&PP_TREE.i,sl=WKP.slim,K=CHND,sn=Math.sin(D.th),cs=Math.cos(D.th);
  if(D.lean){ppTurn(bd,S,'up',ppRx(D.lean),I.spine_01);ppTurn(bd,S,'neck',ppRx(-D.lean*.7),I.neck_01)}
  const ch=_wpW[I.spine_03],sw=Math.sin(u*.37)*K.sway,ik=_chIK,H={};ik.pole=K.pole;
  for(const sd of[1,-1]){const ph=sd>0?0:1.9,bob=Math.sin(u*(sd>0?5.3:4.7)+ph)*K.bob,ct=Math.cos(K.toe),st=Math.sin(K.toe),cp=Math.cos(K.pit),sp=Math.sin(K.pit),
      // along the desk away from the sitter (toed in), and the desk's own up
      f0=[-sd*st,sn*ct,cs*ct],n=[0,cs,-sn],f=[f0[0]*cp-n[0]*sp,f0[1]*cp-n[1]*sp,f0[2]*cp-n[2]*sp],pm=[-(n[0]*cp+f0[0]*sp),-(n[1]*cp+f0[1]*sp),-(n[2]*cp+f0[2]*sp)],
      // the fingertips' spot on the key tops, then the wrist
      kx=sd*D.x+sw,ky=D.y+D.top*cs+D.zd*sn,kz=D.z-D.top*sn+D.zd*cs,
      wx=kx-f0[0]*K.back+n[0]*(K.up+bob),wy=ky-f0[1]*K.back+n[1]*(K.up+bob),wz=kz-f0[2]*K.back+n[2]*(K.up+bob);
    ik[sd>0?'L':'R']=[wx/sl-ch[12],wy-D.R[1]-ch[13],(wz-D.R[2])/sl-ch[14]];H[sd]=[f,pm]}
  wpIK(bd,ik,S);
  for(const sd of[1,-1])ppHandTurn(bd,S,sd,H[sd][0],H[sd][1],1)}
// the fingers of a typist: arched, each tapping in its own time (wpFingers' own build of each knuckle, with our angles)
const CH_FN=['index','middle','ring','pinky','thumb'];
function chFingers(bd,S,u){const b=bd.b.bones,nb=WKP.nb,nt=b.length,K=WKP.fing,C=CHND;
  for(let i=nb;i<nt;i++){const B=b[i],f=bd.fg[i];if(!f)continue;let j=0;const nm=String(B.n||'');for(let q=0;q<5;q++)if(nm.indexOf(CH_FN[q])===0)j=q;
    let ang=C.curl[f.k];if(f.k===0){const w=Math.sin(u*(6.1+j*1.37+(f.r?.6:0))+j*2.1+(f.r?1.3:0));ang+=C.tap*Math.pow(Math.max(0,w),6)-C.tap*.25}
    const a=K.on?ang/2*K.sg[f.r?1:0]:0,sn=Math.sin(a),c=B.cx,r=B.r,qx=c[0]*sn,qy=c[1]*sn,qz=c[2]*sn,qw=Math.cos(a);
    _wpq[0]=r[3]*qx+r[0]*qw+r[1]*qz-r[2]*qy;_wpq[1]=r[3]*qy-r[0]*qz+r[1]*qw+r[2]*qx;_wpq[2]=r[3]*qz+r[0]*qy-r[1]*qx+r[2]*qw;_wpq[3]=r[3]*qw-r[0]*qx-r[1]*qy-r[2]*qz;
    wpTRS(_wpL,B.t,_wpq,B.s);const p=B.p;let Wp=_wpW[p];if(p<nb){Wp=wpM(_wpFp,S.subarray(p*16,p*16+16),bd.bw[p])}
    const Wm=_wpW[i]||(_wpW[i]=new Float32Array(16));wpM(Wm,Wp,_wpL);wpM(S.subarray(i*16,i*16+16),Wm,bd.ibm[i])}}
// who is typing: every crew member the capitals' bridge draws; the corvette's crew at a keyboard (cvscIK is asked once a seat)
{const o=brCrewDraw;brCrewDraw=function(){_chB=1;try{return o.apply(this,arguments)}finally{_chB=0;_chF=null}}}
{const o=cvscIK;cvscIK=function(bd,clip,R,kind){const r=o.apply(this,arguments);_chC=kind==='keys'?1:null;return r}}
{const o=cvscDraw;cvscDraw=function(){try{return o.apply(this,arguments)}finally{_chC=null;_chF=null}}}
{const o=wpPose;wpPose=function(bd,s,p,k,ik){const cv=_chC;_chC=null;
  if(!CHND.on||!ik||!(cv||_chB)||typeof ppHandTurn!=='function')return o.apply(this,arguments);
  const S=o.call(this,bd,s,p,k,null);
  try{const u=(s&&s.t)||0;chType(bd,S,cv?chDeskCv():chDeskCap(),u);_chF={bd,u}}catch(e){_chF=null;if(!CHND.err){CHND.err=1;console.error('console hands',e)}}
  return S}}
{const o=wpFingers;wpFingers=function(bd,S){const F=_chF;_chF=null;if(F&&F.bd===bd&&CHND.on){try{chFingers(bd,S,F.u);return}catch(e){}}return o.apply(this,arguments)}}
