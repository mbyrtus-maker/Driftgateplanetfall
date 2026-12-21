//@src persist/1943_keysstick.js
// ============================================================ corvette console crew: one hand on the stick, one on the keys (Matt, 21 Dec 2026; persistent galaxy only)
// Matt, of the AI crew member typing at his corvette's port station (1937_consolehands.js put both palms on the keys, either
// side of the station's control grips): "they should have one hand on the steering yoke and one hand on the console".
// Every socket station is built by the one builder (1403_cvbrgun.js), so a station that is not a gun (Mining, Hangar, Tender,
// Intel, Stealth, Prospector: the 'keys' crew of 1790_cvseatcrew.js) has the same pair of round control grips standing on
// their crossbar over the key deck, at .2 m either side of the centre. Its crew member now holds one of them, wrapped as a
// gunner's hand is (1940_controlgrips.js: palm on the handle's outer side, fingers round the far side, thumb over the top),
// and types with the other hand, palm down on the keys outside the other grip (1937's hand). The spine and port crew hold
// the red-topped grip (their left) and type with the right; the starboard crew mirror them. The typing fingers tap as before;
// the stick hand's forefinger eases a little now and then (a gunner's squeeze, much smaller).
// The capitals' typists have no stick and keep both hands on the keys; the helm and the gunners are 1940's, unchanged.
// Graphics only: no mesh, seat, station or solid changes.
const KSTK={on:1,
  // which hand holds its grip, by socket (1 the left, -1 the right): spine, port, starboard
  hand:[1,1,-1],
  // the stick hand's squeeze, as a share of a gunner's
  sq:.3};
let _ksK=0,_ksF=null;const _ksIK={L:null,R:null,pole:null};
// the pose: 1937's lean and typing hand on one side, 1940's hold on the other. gs: the hand on the grip. u: the sitter's clock
function ksPose(bd,Sk,u,M,gs){const I=ppTree('head')&&PP_TREE.i,sl=WKP.slim,D=chDeskCv(),K=CHND,C=CGRP,H=C.grip,R=D.R,sn=Math.sin(D.th),cs=Math.cos(D.th);
  if(D.lean){ppTurn(bd,Sk,'up',ppRx(D.lean),I.spine_01);ppTurn(bd,Sk,'neck',ppRx(-D.lean*.7),I.neck_01)}
  const ch=_wpW[I.spine_03],ik=_ksIK,Fr={kind:'grip',L:null,R:null};ik.pole=K.pole;let TY=null;
  // the hand on the keys (chType's own measure, one hand)
  {const sd=-gs,ph=sd>0?0:1.9,sw=Math.sin(u*.37)*K.sway,bob=Math.sin(u*(sd>0?5.3:4.7)+ph)*K.bob,ct=Math.cos(K.toe),st=Math.sin(K.toe),cp=Math.cos(K.pit),sp=Math.sin(K.pit),
      f0=[-sd*st,sn*ct,cs*ct],n=[0,cs,-sn],f=[f0[0]*cp-n[0]*sp,f0[1]*cp-n[1]*sp,f0[2]*cp-n[2]*sp],pm=[-(n[0]*cp+f0[0]*sp),-(n[1]*cp+f0[1]*sp),-(n[2]*cp+f0[2]*sp)],
      kx=sd*D.x+sw,ky=D.y+D.top*cs+D.zd*sn,kz=D.z-D.top*sn+D.zd*cs,
      wx=kx-f0[0]*K.back+n[0]*(K.up+bob),wy=ky-f0[1]*K.back+n[1]*(K.up+bob),wz=kz-f0[2]*K.back+n[2]*(K.up+bob);
    ik[sd>0?'L':'R']=[wx/sl-ch[12],wy-R[1]-ch[13],(wz-R[2])/sl-ch[14]];TY=[sd,f,pm]}
  // the hand on the grip (cgHold's own measure, one hand, no steering sway)
  {const sd=gs,F=cgFrame('grip',sd,H),pm=F.pm,bk=M.f-C.back,ot=H.r/sl+C.out-M.p,
      ox=-F.f2[0]*bk-pm[0]*ot-F.up[0]*M.u,oy=-F.f2[1]*bk-pm[1]*ot-F.up[1]*M.u,oz=-F.f2[2]*bk-pm[2]*ot-F.up[2]*M.u;
    ik[sd>0?'L':'R']=[sd*H.x/sl+ox-ch[12],H.y+oy-R[1]-ch[13],(H.z-R[2])/sl+oz-ch[14]];Fr[sd>0?'L':'R']=F}
  wpIK(bd,ik,Sk);
  ppHandTurn(bd,Sk,TY[0],TY[1],TY[2],1);const F=Fr[gs>0?'L':'R'];ppHandTurn(bd,Sk,gs,F.f2,F.pm,1);
  return Fr}
// which seat is asked for: cvscIK is called once a seat with that seat's own phase (1790: ph = index*2.3+.7, the helm 0)
{const o=cvscIK;cvscIK=function(bd,clip,R,kind,ph){const r=o.apply(this,arguments);_ksK=0;
  if(KSTK.on&&kind==='keys'){const i=Math.round((ph-.7)/2.3)-1;_ksK=KSTK.hand[i]||1}return r}}
{const o=cvscDraw;cvscDraw=function(){try{return o.apply(this,arguments)}finally{_ksK=0;_ksF=null}}}
{const fo=wpFingers,op=wpPose;
  wpPose=function(bd,s,p,k,ik){const gs=_ksK;_ksK=0;
    if(!gs||!ik||!KSTK.on||!CHND.on||!CGRP.on||typeof ppHandTurn!=='function')return op.apply(this,arguments);
    try{const g=WKP.gl,key=g?g.B.indexOf(bd):0;let M=_cgM[key];if(!M){const S0=op.call(this,bd,s,p,k,null);M=cgMeasure(bd,S0,fo)}
      const Sk=op.call(this,bd,s,p,k,null),u=(s&&s.t)||0;_ksF={bd,u,gs,Fr:ksPose(bd,Sk,u,M,gs)};return Sk}
    catch(e){_ksF=null;if(!KSTK.err){KSTK.err=1;console.error('keys and stick',e)}_chC=1;return op.apply(this,arguments)}};
  // the fingers: each hand's own builder runs with the other hand's finger bones left out
  wpFingers=function(bd,Sk){const F=_ksF;_ksF=null;if(!F||F.bd!==bd)return fo.apply(this,arguments);
    const fg=bd.fg,n=fg.length,keep=fg.slice(),gr=F.gs<0,sq=CGRP.sq;
    try{for(let i=0;i<n;i++)if(fg[i]&&!!fg[i].r!==gr)fg[i]=null;
      CGRP.sq=sq*KSTK.sq;cgFingers(bd,Sk,F.u,F.Fr);CGRP.sq=sq;
      for(let i=0;i<n;i++)fg[i]=keep[i]&&!!keep[i].r===gr?null:keep[i];
      chFingers(bd,Sk,F.u)}
    catch(e){if(!KSTK.err){KSTK.err=1;console.error('keys and stick',e)}}
    finally{CGRP.sq=sq;for(let i=0;i<n;i++)fg[i]=keep[i]}}}
