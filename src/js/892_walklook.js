// ---- Walk look (graphics, 9 Dec 2026): PROTOTYPE, off in play until the user has seen it. The user liked the textures and
// the forms of a retro sci-fi shooter's interiors and wants the same richness in the walk-around while keeping our sci-fi look
// (no low resolution, no reduced palette). Two parts, each behind its own switch; nothing here touches where you stand, what
// blocks you, a store or a message, and flight draws exactly as before (the shader's uTx stays zero outside a walk).
//  - textures: the mesh shader's uTx paints the room meshes with floor plates (seams, rivets, some grating), wall panels in
//    staggered rows (a lit top edge, a shadowed foot, vents, darker skirting), ceiling panels, a chunky texel grain and grime,
//    all worked out from the mesh's own coordinates; glowing parts are left clean. People, robots and hulls are not painted.
//  - forms: chunkier architecture added while a room is built (iwBuild's wall, door and ceiling hooks in IW_ART): a deep
//    plinth, ribs with a foot and a collar every few metres, a 45 degree haunch where wall meets ceiling, a conduit along the
//    top, heavy ceiling beams, and a stepped surround on every door. All of it stays within 0.3 m of a wall (you walk 0.4 m
//    off it), above head height or around a door's own frame, so nothing new stands in your way.
//  - people (added 9 Dec 2026, the user: "do a pass on the people and their animations"): more built figures (a face,
//    collars and yokes, chest seams, belts and pouches, cuffs and knuckles, knee pads, booted feet with soles), a woven suit
//    texture with seams and wear, and livelier animation (a fuller walk, idle habits, talking with the whole body, steps
//    when turning on the spot). Movement, paths and what anyone does are unchanged: only how they are drawn and posed.
// Switches: WKLOOK.on (everything), .tex, .forms, .people, .anim; on by default since 9 Dec 2026 (the user: "Go"); ?walklook=0 on the page turns it off, or wlSet(true|false) from the console.
const WKLOOK={on:true,tex:true,forms:true,people:true,anim:true,skin:true,
  // texture: amount (0 to 1), texels per metre (the grain's size), grain strength, grime strength
  tx:[1,24,.04,.16],
  // a person's suit: amount, texels per metre, weave, wear
  sx:[1,140,.02,.06],
  // small things (guns, robots, drones): the room's panels and grime at a finer scale
  px:[.8,70,.03,.08]};
try{if(/[?&]walklook=0/.test(location.search))WKLOOK.on=false}catch(e){}
const WKLS={rm:null};
// switch it at run time: the room you stand in is rebuilt so the forms come and go too
function wlSet(on){WKLOOK.on=!!on;try{if(LR){LR.rm=null}if(HT){HT.rm=null}}catch(e){}return WKLOOK.on}
function wlTexOn(m){if(!PM.u.uTx)return;const k=WKLOOK.tx;G.uniform4f(PM.u.uTx,k[0],k[1],k[2],k[3])}
function wlTexOff(){try{if(PM.u.uTx){G.useProgram(PM.p);G.uniform4f(PM.u.uTx,0,0,0,0)}}catch(e){}}
// only the room's own meshes are painted: drawMesh turns the texture on for them and off for everything else (people, hulls)
{const o=drawMesh;drawMesh=function(m){if(WKLS.rm){const md=m===WKLS.rm||m===WKLS.rm2?1:m&&m._wlP&&WKLOOK.people?2:m&&m._wlT&&WKLOOK.tex?3:0;if(md!==WKLS.cur){WKLS.cur=md;if(md===1)wlTexOn();else if(md===2){const k=WKLOOK.sx;G.uniform4f(PM.u.uTx,-k[0],k[1],k[2],k[3])}else if(md===3){const k=WKLOOK.px;G.uniform4f(PM.u.uTx,k[0],k[1],k[2],k[3])}else G.uniform4f(PM.u.uTx,0,0,0,0)}}return o.apply(this,arguments)}}
function wlWrapDraw(fn,get){return function(){const live=WKLOOK.on&&WKLOOK.tex&&PM&&PM.u.uTx;if(live){const H=get();WKLS.rm=H&&H.rm||null;WKLS.rm2=null;WKLS.cur=null}
  try{return fn.apply(this,arguments)}finally{if(live){WKLS.rm=null;WKLS.cur=null;wlTexOff()}}}}
lrDrawRoom=wlWrapDraw(lrDrawRoom,()=>LR);
htDrawRoom=wlWrapDraw(htDrawRoom,()=>HT);
// ---- forms. Long pieces are cut into lengths of at most 2.9 m so the prop-art pass chamfers every one of them
function wlRun(a,b,fn){const L=b-a;if(L<.05)return;const n=Math.max(1,Math.ceil(L/2.9)),s=L/n;for(let i=0;i<n;i++)fn(a+s*(i+.5),s-.02)}
const wlQ45=(hz)=>hz?qAxis(1,0,0,Math.PI/4,q0()):qAxis(0,0,1,Math.PI/4,q0());
{const o=IW_ART.walls;IW_ART.walls=function(x){const r=o.apply(this,arguments);try{if(WKLOOK.on&&WKLOOK.forms)wlWall(x)}catch(e){lrErr(e)}return r}}
function wlWall(o){const{bx,S0,R,hz,f,N,a,b,y0}=o,nn=hz?N[2]:N[0],H0=R.h,y1=y0+H0,MT=S0.metal,DK=S0.dark,TR=S0.trim,
    P=(al,y,w,h,col,dp,th,q,em)=>{const p=f-nn*dp;if(hz)bx(al,y,p,w,h,th,col,em,q);else bx(p,y,al,th,h,w,col,em,q);if(o.rec){const k=q?.71:.5;o.rec(al-w*k,al+w*k,y-h*k,y+h*k,dp+th*k)}};
  const a0=a+.12,b0=b-.12;if(b0-a0<.6)return;
  // the plinth: a deep, dark foot along the wall with a lighter lip
  wlRun(a0,b0,(m,w)=>{P(m,y0+.21,w,.42,scaleC(DK,1.15),.1,.2);P(m,y0+.44,w,.05,scaleC(TR,.9),.13,.06)});
  // the haunch: a 45 degree block along the wall's head, and a conduit pair under it
  if(H0>=2.8&&!R.noceil){const q=wlQ45(hz);wlRun(a0,b0,(m,w)=>{P(m,y1-.02,w,.5,scaleC(MT,.92),.02,.5,q);P(m,y1-.62,w,.1,scaleC(MT,.7),.08,.1);P(m,y1-.78,w,.07,scaleC(S0.acc,.5),.07,.07)})}
  // ribs: a pilaster with a foot and a collar, and a lit slot in it, every three metres or so
  if(b0-a0<1.3)return;const n=Math.max(1,Math.floor((b0-a0)/2.9));const lit=IW_ART.lit?IW_ART.lit(S0):S0.lightC;
  for(let i=0;i<=n;i++){const al=a0+.55+(b0-a0-1.1)*i/n;P(al,y0+H0/2,.34,H0-.02,scaleC(MT,1.04),.1,.2);P(al,y0+.32,.48,.64,scaleC(DK,1.05),.14,.28);P(al,y0+Math.min(2.45,H0-.6),.46,.2,TR,.14,.26);
    if(!R.dimw)P(al,y0+1.45,.06,.9,lit,.205,.02,null,.8)}}
{const o=IW_ART.truss;IW_ART.truss=function(x){const r=o.apply(this,arguments);try{if(WKLOOK.on&&WKLOOK.forms)wlBeams(x)}catch(e){lrErr(e)}return r}}
// heavy beams across the ceiling (where the room has its light truss), with a chamfered cap where each meets the wall
function wlBeams(o){const{bx,R,nx,w,d,S0}=o;if(R.h<3.4)return;const y1=R.y+R.h,MT=scaleC(S0.metal,.95),DK=S0.dark;
  for(let i=1;i<nx;i++){const x=R.x0+w*i/nx;wlRun(R.z0+.1,R.z1-.1,(m,l)=>bx(x,y1-.24,m,.36,.48,l,MT));for(const z of[R.z0+.35,R.z1-.35])bx(x,y1-.6,z,.5,.3,.5,DK)}}
{const o=IW_ART.door;IW_ART.door=function(x){const r=o.apply(this,arguments);try{if(WKLOOK.on&&WKLOOK.forms)wlDoor(x)}catch(e){lrErr(e)}return r}}
// a stepped surround round every door: thick outer jambs and a heavy lintel, both sides of the wall
function wlDoor(o){const{bx,D,hz,t,col,h,S0}=o,th=t+.16,ow=D.w/2+.24+.16,ht=Math.min(h+.1,6),c=scaleC(col,.85);
  for(const s of[-1,1]){if(hz)bx(D.c+s*ow,D.y+ht/2,D.z,.32,ht,th,c);else bx(D.x,D.y+ht/2,D.c+s*ow,th,ht,.32,c)}
  if(hz)bx(D.c,D.y+ht+.08,D.z,D.w+.48+.64,.16,th,c);else bx(D.x,D.y+ht+.08,D.c,th,.16,D.w+.48+.64,c)}

// ---- people: the figures. Parts are built about their own joints (iwPart); these add to each part when the look is on.
// A figure's meshes are cached by livery, so the look's figures have their own cache key.
const _wlT={x:0,y:0,z:0};let WL_PB=0;
{const o=iwSuit;iwSuit=function(L){if(!(WKLOOK.on&&WKLOOK.people))return o.apply(this,arguments);const k0=L.kit;L.kit=(k0||'')+'|wl';WL_PB++;
  try{const M=o.apply(this,arguments);for(const k in M)if(M[k])M[k]._wlP=1;return M}finally{WL_PB--;L.kit=k0}}}
{const o=iwPart;iwPart=function(g,k,L,oo){const kit=L.kit;if(WL_PB&&kit&&String(kit).endsWith('|wl')){L.kit=kit.slice(0,-3)||undefined;try{const n0=g.d.length;o.apply(this,arguments);if(k==='head')wlNoBand(g,n0);wlPart(g,k,L,oo)}catch(e){lrErr(e)}finally{L.kit=kit}return}return o.apply(this,arguments)}}
// the old face is a dark band across the eyes: it goes, and the face below gets eyes, brows, a nose, ears and a mouth
function wlNoBand(g,n0){const d=g.d,out=[];for(let i=n0;i<d.length;i+=30){let band=true;for(let j=0;j<3&&band;j++){const o=i+j*10;band=Math.abs(d[o+6]-.1)<.004&&Math.abs(d[o+7]-.08)<.004&&Math.abs(d[o+8]-.08)<.004}if(!band)for(let j=0;j<30;j++)out.push(d[i+j])}d.length=n0;for(const v of out)d.push(v)}
function wlPart(g,k,L,o){const q=o?o.q:q0(),at=(x,y,z,lq)=>{qRot(q,x,y,z,_wlT);return g.set((o?o.x:0)+_wlT.x,(o?o.y:0)+_wlT.y,(o?o.z:0)+_wlT.z,lq?qMul(q,lq,q0()):q)},
    B=(x,y,z,w,h,d,col,em)=>{const m=Math.min(w,h,d);if(m>=.04)at(x,y,z).cbox(w,h,d,col,em||0,Math.min(.012,m*.25));else at(x,y,z).box(w,h,d,col,em||0)},
    SP=(x,y,z,rx,ry,rz,col,em)=>{qRot(q,x,y,z,_wlT);g.set((o?o.x:0)+_wlT.x,(o?o.y:0)+_wlT.y,(o?o.z:0)+_wlT.z,q,rx,ry,rz).sphere(1,5,8,col,em||0)},
    r=L.role,civ=r==='civ'||r==='bar',heavy=r==='crew'||r==='guard'||L.style==='varkesh',fat=heavy?1.14:1,A=L.mis?L.mis[L.vi%L.mis.length]:L.A,Bc=L.B,C=L.C,D=L.D,DK=scaleC(D,.8),MET=[.55,.57,.6];
  if(k==='pelvis'){B(0,.1,.122*fat,.075,.055,.02,MET);if(!civ){for(const sx of[-1,1])B(sx*.15*fat,.04,.06,.07,.09,.06,DK);B(-.12,.04,-.1,.1,.08,.05,DK)}else B(0,.1,.122*fat,.36*fat,.012,.006,scaleC(A,.6))}
  else if(k==='torso'){const fz=.125*fat;B(0,.555,0,.22,.05,.17,D);
    for(const sx of[-1,1])B(sx*.12*fat,.53,0,.13*fat,.03,.25*fat,civ?scaleC(A,.85):Bc);
    B(0,.2,fz,.4*fat,.008,.008,scaleC(A,.55));B(0,.14,fz-.005,.38*fat,.008,.008,scaleC(A,.55));
    if(!civ){B(0,.4,fz+.008,.3*fat,.2,.02,scaleC(A,1.08));B(0,.4,fz+.02,.3*fat,.006,.006,scaleC(A,.6));for(const sx of[-1,1])B(sx*.2*fat,.3,0,.02,.36,.2*fat,scaleC(A,.75))}
    else{B(0,.48,fz,.14,.08,.01,scaleC(A,.7));for(let i=0;i<3;i++)B(.02,.42-i*.1,fz+.004,.018,.018,.008,MET)}
    if(r==='pilot'||r==='crew')B(0,.3,-.2,.3,.36,.06,scaleC(D,1.3))}
  else if(k==='head'){const helm=r==='crew'||r==='guard'||(r==='pilot'&&!(L.vi&1))||(L.style==='unbound'&&L.vi!==2);
    if(helm){B(0,.2,.16,.2,.018,.03,DK);for(const sx of[-1,1]){B(sx*.17,.25,0,.03,.1,.12,D);B(sx*.2,.24,-.02,.01,.12,.01,MET)}B(0,.36,-.05,.08,.03,.18,scaleC(D,1.2))}
    else{const S=L.S,DS=scaleC(S,.82);SP(0,.17,.108,.02,.03,.026,DS);for(const sx of[-1,1]){SP(sx*.106,.19,0,.02,.035,.028,DS);B(sx*.04,.205,.103,.032,.016,.012,[.92,.92,.9]);B(sx*.04,.205,.11,.013,.015,.006,[.08,.07,.07]);B(sx*.042,.226,.106,.04,.008,.01,scaleC(L.Hh,.9))}
      B(0,.135,.1,.046,.01,.008,[.5,.28,.24]);SP(0,.105,.06,.06,.035,.05,S)}}
  else if(k==='uarmL'||k==='uarmR'){B(0,-.29,0,.13*fat,.03,.14*fat,civ?scaleC(A,.8):D);if(r==='guard'||L.style==='varkesh')B(0,-.02,0,.17*fat,.04,.17*fat,scaleC(Bc,1.1));B(0,-.12,.066*fat,.06,.08,.008,civ?scaleC(A,.8):C,civ?0:.2)}
  else if(k==='farm'){const gl=civ||r==='officer'?L.S:D;B(0,-.27,0,.12*fat,.035,.13*fat,civ?scaleC(A,.8):Bc);B(0,-.34,.05,.075,.03,.025,scaleC(gl,.85));SP(0,-.31,.055,.022,.035,.02,gl);if(!civ)B(0,-.18,.058*fat,.05,.07,.01,scaleC(Bc,1.15))}
  else if(k==='thigh'){B(0,-.18,.088*fat,.1,.12,.02,civ?scaleC(Bc,1.15):scaleC(A,.75));B(0,-.12,.096*fat,.1,.012,.01,DK);if(!civ)SP(0,-.43,.07,.075,.075,.045,scaleC(Bc,.95))}
  else if(k==='shin'){const sole=[.07,.07,.08];B(0,-.476,.045,.155*fat,.03,.31,sole);B(0,-.44,.17,.11*fat,.05,.06,scaleC(D,1.3));B(0,-.36,0,.16*fat,.025,.18*fat,scaleC(D,1.4));B(0,-.29,.08*fat,.05,.1,.01,scaleC(D,1.5));if(!civ)B(0,-.1,.085*fat,.1,.12,.02,scaleC(A,.8))}}
// ---- people: the animation. Each pose is shaped further after iwPose has made it (the walk, the idle, the talk); iwAnim's
// result gains small steps when a standing figure turns. All of it eases through iwAnim as before.
const WL_P={};
{const o=iwPose;iwPose=function(act,t,ph){const P=o.apply(this,arguments);if(!(WKLOOK.on&&WKLOOK.anim))return P;try{wlPose(P,act,t,ph||0)}catch(e){}return P}}
function wlPose(P,act,t,ph){const S=Math.sin,C=Math.cos,u=t+ph;
  if(act==='walk'||act==='carry'){const w=t,a=S(w);
    // the hips drop on the side that swings, the shoulders counter the hips, the head stays level and looks ahead
    P.sway+=.025*S(w*2+.4);P.tw*=1.5;P.hy=-P.tw*.55;P.hp=-P.lean*.6+.02*S(w*2);
    // a heel strike: the leading knee straightens as it lands, the trailing foot pushes off
    P.kL+=.12*Math.max(0,S(w-1.1));P.kR+=.12*Math.max(0,-S(w-1.1));P.hL+=.06*C(w*2)*Math.sign(a);P.hR-=.06*C(w*2)*Math.sign(a);
    P.dy+=.012*C(w*2+.6);
    if(act==='walk'){P.eL+=.18*Math.max(0,S(w+.5));P.eR+=.18*Math.max(0,-S(w+.5));P.aL+=.04;P.aR+=.04}return}
  if(P.seat){P.hy+=.35*Math.max(0,S(u*.21+ph))*S(u*.9);if(act==='sit'){const lb=Math.max(0,S(u*.13+ph*3));P.lean-=.12*lb}return}
  const br=S(u*1.6)*.01;P.dy+=br*.5;P.lean+=br;
  if(act==='talk'){const beat=Math.max(0,S(u*2.1))*Math.max(0,S(u*.37+1));P.hp+=.07*S(u*2.6)*Math.max(0,S(u*.5));P.lean+=.04*S(u*.45);P.tw+=.12*S(u*.33);P.hy+=.1*S(u*.71);
    const g3=Math.max(0,S(u*.41+3));P.sL+=.55*g3;P.eL+=.9*g3;P.aL+=.2*g3;P.sR+=.15*beat;P.eR+=.35*beat;return}
  if(act==='idle'||act==='still'){if(act==='still')return;
    // habits: each figure runs through a few on its own clock (about 10 s each), easing in and out of them
    const cyc=u*.1+ph*1.7,i=Math.floor(cyc),f=cyc-i,k=Math.sin(Math.PI*clamp((f-.15)/.7,0,1))**2,h=Math.floor(Math.abs(S(i*12.9898+ph*78.233)*43758.5453))%6;
    if(h===0){P.hy+=1.05*k*S(u*.35+ph);P.tw+=.35*k*S(u*.35+ph);P.hp-=.05*k}
    else if(h===1){P.sL+=.65*k;P.eL+=1.35*k;P.aL-=.25*k;P.hp+=.35*k;P.hy+=.25*k}
    else if(h===2){P.sL+=.45*k;P.sR+=.45*k;P.eL+=1.5*k;P.eR+=1.5*k;P.aL-=.45*k;P.aR-=.45*k}
    else if(h===3){P.aL+=.55*k;P.aR+=.55*k;P.eL+=1.2*k;P.eR+=1.2*k;P.sL-=.35*k;P.sR-=.35*k;P.lean-=.04*k}
    else if(h===4){P.sway+=.1*k;P.hL+=.12*k;P.kL+=.3*k;P.hp+=.06*k*S(u*1.3)}
    else{P.sR+=2.4*k;P.eR+=.3*k;P.aR+=.3*k;P.sL+=2.2*k;P.eL+=.4*k;P.aL+=.25*k;P.lean-=.12*k;P.hp-=.3*k}}}
{const o=iwAnim;iwAnim=function(n,F,ob,t){const Q=o.apply(this,arguments);if(!(WKLOOK.on&&WKLOOK.anim)||!Q||Q.seat)return Q;const A=F.an;if(!A)return Q;
  const turn=clamp(Math.abs(A.rate||0)-.6,0,3);A.tph=(A.tph||0)+(turn>0&&A.sp<.4?Math.min(.05,(t-(A.tt||t)))*9:0);A.tt=t;A.tk=(A.tk||0)+((turn>0&&A.sp<.4?1:0)-(A.tk||0))*.15;if(A.tk<.02)return Q;
  const R=Object.assign(WL_P,Q),s=Math.sin(A.tph),k=A.tk;R.hL+=.3*Math.max(0,s)*k;R.kL+=.6*Math.max(0,s)*k;R.hR+=.3*Math.max(0,-s)*k;R.kR+=.6*Math.max(0,-s)*k;R.dy-=.02*k;return R}}
// ---- people you can talk to (the user, 9 Dec 2026): "Replace the billboards above people's heads with a small green circle if
// they can be interacted with." A use point with someone standing at it loses its name board; a small green ring (an outline, not filled) floats
// over that person's head instead, and any sign board hung over them is hidden (brighter when you are close). The prompt at the foot of the screen still names them.
function wlPersonAt(H,s){const L=H.Pl&&H.Pl.npc;if(!L)return null;let b=null,bd=1.6;for(const n of L){if(n._x===undefined||n.path||Math.abs(n._y-s.y)>1.2)continue;const d=Math.min(hyp(n._x-s.a[0],n._z-s.a[1]),hyp(n._x-s.x,n._z-s.z));if(d<bd){bd=d;b=n}}return b}
{const o=iwOverlay;iwOverlay=function(H,def){if(!WKLOOK.on||!H||!H.st)return o.apply(this,arguments);const hid=[],who=[];
  try{for(const s of H.st){if(s.ovHide||(s.room&&H.room&&s.room!==H.room)||Math.abs(s.y-H.y)>2.6)continue;const n=wlPersonAt(H,s);if(n){s.ovHide=1;hid.push(s);who.push(n)}}}catch(e){}
  // boards hung over those people go too
  const sh=[];try{for(const g of H.Pl.signs||[]){if(g._wlHid)continue;for(const n of who)if(hyp(g.x-n._x,g.z-n._z)<3.2&&g.y>n._y+1.3&&g.y<n._y+5.5){g._wlHid=1;sh.push(g);break}}}catch(e){}
  try{return o.apply(this,arguments)}finally{for(const s of hid)s.ovHide=0;for(const g of sh)g._wlHid=0;
    try{const c=octx,q={x:0,y:0,d:0,behind:false};for(const n of who){lrProj(H,n._x,n._y+2.08,n._z,q);if(q.behind||q.d>30)continue;const d=hyp(n._x-H.x,n._z-H.z),r=clamp(9-q.d*.18,4,8)*(d<2.6?1.25:1);
      c.setTransform(DPR,0,0,DPR,0,0);c.beginPath();c.arc(q.x,q.y,r,0,TAU);c.lineWidth=d<2.6?2.6:2;c.strokeStyle=d<2.6?'rgba(90,255,130,.95)':'rgba(70,220,110,.8)';c.stroke()}}catch(e){}}}}
{const o=iwSignBoard;iwSignBoard=function(H,s){if(s&&s._wlHid)return;return o.apply(this,arguments)}}
// ... and the room's holo label pane over that use point (built into the room mesh) is left out, so the ring stands alone
{const o=iwBuild;iwBuild=function(P){try{if(P&&P.st){for(const s of P.st){if(s._wlNL){s.nolabel=s._wlNL0;s._wlNL=0}
    if(!WKLOOK.on||s.nolabel||s.kiosk)continue;const y=s.y||0;if((P.npc||[]).some(n=>!n.path&&n.x!==undefined&&Math.abs((n.y||0)-y)<1.2&&Math.min(hyp(n.x-s.a[0],n.z-s.a[1]),hyp(n.x-s.x,n.z-s.z))<1.6)){s._wlNL=1;s._wlNL0=s.nolabel;s.nolabel=1}}}}catch(e){}
  return o.apply(this,arguments)}}
// ---- terminal names on the terminal's own screen (the user, 9 Dec 2026: "move the banners down on to the screens,
// probably need to use a different font or screen color"; "shipyard should be on the terminal screen not floating above
// it"): a use point whose anchor is a console loses its holo pane and floating name, and its screen shows the name
// instead, light text on a dark screen in the station's colour (gold while you stand at it), with its line under it.
const WKSCR={w:1.56,h:.52,cy:1.42,cz:-.2,tilt:.2,px:[480,160]};
function wlScrFor(P,s){for(const q of P.props||[])if(q.k==='console'&&Math.abs(q.x-s.a[0])<.06&&Math.abs(q.z-s.a[1])<.06&&Math.abs((q.y||0)-(s.y||0))<.6)return q;return null}
function wlScrQuad(q){const cy=Math.cos(q.yaw||0),sy=Math.sin(q.yaw||0),ct=Math.cos(WKSCR.tilt),st=Math.sin(WKSCR.tilt),W=(lx,dy)=>{const ly=WKSCR.cy+dy*ct,lz=WKSCR.cz-dy*st;return[q.x+lx*cy+lz*sy,(q.y||0)+ly,q.z-lx*sy+lz*cy]},hw=WKSCR.w/2,hh=WKSCR.h/2;
  return[W(-hw,hh),W(hw,hh),W(-hw,-hh)]}
function wlScrDraw(s){return(c,w,h,H,SF)=>{const on=lrNear()===s,col=on?'#ffd27a':s.shut?'rgba(170,176,190,.8)':s.hcs||'#bfe9ff';c.fillStyle='#0b1118';c.fillRect(0,0,w,h);
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(120,170,220,.10)');g.addColorStop(1,'rgba(0,0,0,.25)');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.strokeStyle=col;c.globalAlpha=.55;c.lineWidth=4;c.strokeRect(10,10,w-20,h-20);c.globalAlpha=1;c.textAlign='center';c.textBaseline='middle';
  const t=(s.label||s.name).toUpperCase();let fs=54;c.font=`700 ${fs}px "Saira Semi Condensed",sans-serif`;while(c.measureText(t).width>w-48&&fs>22){fs-=2;c.font=`700 ${fs}px "Saira Semi Condensed",sans-serif`}
  c.fillStyle=col;c.fillText(t,w/2,s.sub?h*.4:h/2);
  if(s.sub){const u=s.shut?s.why:typeof s.sub==='function'?s.sub(H):s.sub;let f2=24;c.font=`500 ${f2}px ${SF}`;while(c.measureText(u).width>w-40&&f2>13){f2--;c.font=`500 ${f2}px ${SF}`}c.fillStyle='rgba(205,220,235,.85)';c.fillText(u,w/2,h*.74)}
  c.textBaseline='alphabetic'}}
{const o=iwBuild;iwBuild=function(P){try{if(P&&P.st){if(P.screens)P.screens=P.screens.filter(x=>!x._wl);
    for(const s of P.st){if(s._wlSc){s.nolabel=s._wlSc[0];s.ovHide=s._wlSc[1];s._wlSc=null}
      if(!WKLOOK.on||s.kiosk||s.id==='bed'||s.nolabel||s.ovHide||!s.a)continue;const q=wlScrFor(P,s);if(!q)continue;const y=s.y||0;if((P.npc||[]).some(n=>!n.path&&n.x!==undefined&&Math.abs((n.y||0)-y)<1.2&&Math.min(hyp(n.x-s.a[0],n.z-s.a[1]),hyp(n.x-s.x,n.z-s.z))<1.6))continue;
      s._wlSc=[s.nolabel,s.ovHide];s.nolabel=1;s.ovHide=1;const Q=wlScrQuad(q);P.screens=P.screens||[];P.screens.push({a:Q[0],b:Q[1],c:Q[2],w:WKSCR.px[0],h:WKSCR.px[1],fn:wlScrDraw(s),room:s.room,_wl:1})}}}catch(e){}
  return o.apply(this,arguments)}}
// ---- ship bridges (the user, 9 Dec 2026: "Ok now improve the [bridges] in the same manner"): the capitals' bridges
// (capBrMesh) and the corvette's bridge on foot (cvBrMesh) take the rooms' panels, plates and grime. They are drawn in
// flight, outside the walk-around rooms, so their own meshes turn the texture on for that one draw; nothing else in the
// flight view changes.
{const o=capBrMesh;capBrMesh=function(){const m=o.apply(this,arguments);if(m)m._wlBr=1;return m}}
{const o=cvBrMesh;cvBrMesh=function(){const m=o.apply(this,arguments);if(m)m._wlBr=1;return m}}
{const o=drawMesh;drawMesh=function(m){if(!(m&&m._wlBr&&WKLOOK.on&&WKLOOK.tex&&PM&&PM.u.uTx))return o.apply(this,arguments);wlTexOn();try{return o.apply(this,arguments)}finally{G.uniform4f(PM.u.uTx,0,0,0,0);WKLS.cur=null}}}
