// ==== Graphics polish: the people (Matt, 15 Dec 2026: "do a pass on all the people figures and robots please")
// A look pass on the walk's skinned people (895_walkpeople.js) and the bridge crews (901_bridgecrew.js), the persistent copy
// only. Nobody's place, use point, route, collision or act changes; only how a body is built, dressed and moved.
//  - who a person is: one seed (the hair's, 1008_hair.js: a named pilot by name, a person of a place by the place and their
//    slot) picks a skin tone (ten), an eye colour, a build (shoulders, arms, legs, hands, head) and a wardrobe
//  - the build: the kit's two heroic bodies are slimmed per person through the rig (shoulder joints drawn in, arms and legs
//    thinner, smaller hands, a slightly larger head), so a room is not a row of the same two bodybuilders
//  - clothes by role, painted by the people's shader from where a point lies on the rest pose (as 940_suits.js paints suits):
//    civilians in an open jacket over a shirt, a zipped jacket, a short-sleeved shirt, a long coat or dungarees, in muted
//    colours of their people; bar staff in a shirt with rolled sleeves under an apron; shopkeepers bare-headed in a work vest
//    and a waist apron; officers in a dark uniform with their power's piping, shoulder boards, cuff rings and a trouser
//    stripe. Suits (crew, guards, pilots, the Unbound) are 940's, untouched
//  - faces: eyes with a white, an iris and a pupil instead of a dark blob, and a lip tint
//  - light: on Medium and High a figure's lit colour rolls off above .62, so pale skin and bright cloth no longer glow in the
//    bloom (lit chest units and visors still do)
//  - movement, on top of the clips: everybody breathes, shifts their weight and looks about on their own clock, and looks at
//    you when you come close; standing people hold their arms nearer the body and take up stances by turns (hands on hips,
//    arms crossed, hands behind the back, a look at a datapad); talkers pair up, take turns, face and nod; bar staff lean on
//    the bar, reach for a glass and work the taps; someone at a console types, stops and reads; a mechanic with no console in
//    front kneels to the job; another pilot's figure waves when you walk up; every loop runs at a person's own rate
// PPX.on=false (or ?people2=0) puts everything back. Low keeps the roll-off off; the rest applies on every Graphics setting.
const PPX={on:true,look:true,anim:true,build:true,eyes:true,roll:.62,n:0,ik:0,err:0,
  SKIN:[[.95,.79,.68],[.9,.72,.58],[.85,.65,.5],[.78,.58,.43],[.7,.5,.36],[.6,.42,.3],[.5,.34,.24],[.4,.27,.19],[.31,.21,.15],[.87,.7,.6]],
  IRIS:[[.3,.19,.1],[.24,.15,.08],[.36,.26,.12],[.2,.34,.24],[.2,.32,.5],[.28,.32,.38],[.2,.13,.08]],
  W:{halcyon:{top:[[.74,.77,.8],[.5,.62,.7],[.26,.46,.52],[.2,.29,.42],[.62,.67,.6],[.78,.74,.66]],shirt:[[.8,.82,.84],[.6,.72,.76],[.26,.32,.42]],leg:[[.22,.26,.33],[.4,.44,.5],[.16,.18,.22],[.56,.57,.56]]},
    varkesh:{top:[[.5,.27,.18],[.36,.2,.16],[.58,.45,.22],[.24,.22,.2],[.42,.15,.16],[.5,.4,.3]],shirt:[[.7,.62,.5],[.3,.26,.24],[.6,.4,.22]],leg:[[.2,.18,.17],[.33,.27,.2],[.14,.14,.15],[.4,.3,.22]]},
    ostrova:{top:[[.3,.22,.38],[.2,.2,.3],[.44,.36,.54],[.16,.24,.3],[.5,.48,.58],[.26,.18,.26]],shirt:[[.66,.62,.74],[.4,.34,.5],[.74,.74,.78]],leg:[[.16,.15,.22],[.27,.24,.34],[.12,.12,.15],[.38,.36,.44]]},
    other:{top:[[.27,.31,.38],[.33,.36,.25],[.5,.27,.18],[.15,.2,.33],[.6,.48,.2],[.5,.48,.44],[.16,.36,.38],[.42,.15,.18],[.17,.18,.21]],shirt:[[.76,.72,.64],[.6,.62,.64],[.3,.34,.4],[.5,.56,.6]],leg:[[.2,.22,.28],[.3,.27,.22],[.14,.15,.17],[.4,.4,.38],[.24,.3,.26]]}},
  BOOT:[[.08,.08,.09],[.2,.13,.09],[.17,.17,.19],[.3,.24,.18]],
  // stances (wrists from the chest, the body's frame: +x the person's left, +z ahead; pole: the elbows' pull)
  ST:{hips:{L:[.215,-.33,.0],R:[-.215,-.33,.0],pole:[1,-.25,-.75],hf:[-.3,-.75,.58],hp:[-.9,.1,-.3]},cross:{L:[-.13,-.2,.21],R:[.115,-.245,.185],pole:[.6,-1,.05],hf:[-.92,.3,-.05],hp:[.1,.1,-1],hfR:[.95,.12,-.1],hpR:[0,.25,-1]},
    rest:{L:[.045,-.41,-.135],R:[-.045,-.39,-.135],pole:[1,-.3,-.5]},pad:{L:[.07,-.17,.27],pole:[.5,-1,-.1]},hip1:{R:[-.2,-.335,.035],pole:[1,-.25,-.75]},
    wave:{R:[-.3,.3,.12],pole:[1,-.6,-.2]}},
  add:.03,leg:.11,up:.05,sway:.022,breath:.012,lookR:4.2,lookMax:1.05,ease:4.5,turn:5.5,
  bar:{reach:.2,top:1.2,lean:.16}};
try{if(/[?&]people2=0/.test(location.search))PPX.on=false}catch(e){}
function ppOn(){return PPX.on&&typeof WKP==='object'&&WKP.ready&&!WKP.err}
const ppFr=v=>v-Math.floor(v),ppR=(s,k)=>ppFr(Math.sin((s%100003)*.0137+k*12.9898)*43758.5453);
// ---- who: the person's spec, from their seed
function ppSeed(F,n){const L=F.L;if(L.hs!=null)return L.hs>>>0;return prHash('pp'+(n&&n.name||'')+(F.ph||0)+':'+L.style+L.role+L.vi)}
function ppKindOf(L,s){const r=L.role;if(L.vend)return 6;if(r==='bar')return L.dealer?3:4;if(r==='officer')return 5;if(r!=='civ')return 0;
  const k=ppR(s,1);return k<.26?1:k<.44?8:k<.62?2:k<.8?3:7}
function ppSpec(F,n){const L=F.L;if(L._pp&&L._ppOn===PPX.on)return L._pp;const s=ppSeed(F,n),W=PPX.W[L.style]||PPX.W.other,pick=(a,k)=>a[Math.floor(ppR(s,k)*a.length)%a.length],
    plain=!!(L.kit||L.style==='militia'||(typeof sgKit==='function'&&sgKit(L))),kind=plain?0:ppKindOf(L,s),C=L.C||[.9,.7,.3];
  const sp={s,kind,v:ppR(s,2)<.5?0:1,iris:pick(PPX.IRIS,3),rate:.84+.32*ppR(s,4),ph:ppR(s,5)*40,
    // the build: shoulders, arm and leg thickness, hands, head (the second body is the woman's). The shoulders are never drawn in
    // and the arms only a little slimmer (Matt, 21 Dec 2026: other pilots "dont have arms"; narrower shoulders sank the arms
    // into the chest, where a skin-tight suit hid them)
    b:{sh:1+.04*ppR(s,6),arm:.92+.08*ppR(s,7),leg:.88+.1*ppR(s,8),hand:.86+.06*ppR(s,9),head:1.04+.05*ppR(s,10)},
    cyc:19+14*ppR(s,11),stn:Math.floor(ppR(s,12)*97)};
  if(kind){let A=pick(W.top,13),B=pick(W.shirt,14),T=pick(W.leg,15),Cc=mixC(scaleC(C,.72),A,.25);
    if(kind===4){A=ppR(s,16)<.5?[.74,.73,.7]:[.2,.21,.25];B=ppR(s,17)<.5?[.16,.16,.19]:mixC([.3,.2,.14],scaleC(C,.5),.35);T=[.15,.15,.18]}
    else if(kind===5){A=mixC(mixC(L.B||[.2,.2,.3],[.1,.1,.14],.55),[.16,.17,.22],.35);B=mixC(A,[.75,.75,.78],.5);T=scaleC(A,.82);Cc=mixC(scaleC(C,.78),[.8,.72,.5],.2)}
    else if(kind===6){A=pick(W.shirt,13);B=mixC([.24,.22,.2],pick(W.top,14),.35);Cc=[.34,.26,.18];T=pick(W.leg,15)}
    else if(kind===3&&L.dealer){A=[.13,.12,.15];B=[.3,.28,.3];T=[.1,.1,.12]}
    else if(kind===7){B=pick(W.top,14);T=B;A=pick(W.shirt,13)}
    if(Math.hypot(A[0]-T[0],A[1]-T[1],A[2]-T[2])<.1)T=scaleC(T,.62);
    {const K=L.S,sk=c=>Math.hypot(c[0]-K[0],c[1]-K[1],c[2]-K[2])<.24||(c[0]>c[1]+.06&&c[1]>c[2]+.04&&c[0]>.5&&c[0]-c[2]<.4);if(sk(B))B=kind===4||kind===6?scaleC(B,.5):[.72,.74,.78];if(sk(A))A=mixC(A,[.2,.24,.32],.6)}
    Object.assign(sp,{A,B,T,C:Cc,boot:pick(PPX.BOOT,18),belt:ppR(s,19)<.5?[.1,.1,.11]:[.26,.17,.1]})}
  L._ppOn=PPX.on;return L._pp=sp}
// the seed and the skin tone are set as a person is cast (the bridge crew as theirs is made)
function ppDress(L,s){if(!PPX.on||!L||L._ppS)return;L._ppS=1;L.S0=L.S;L.S=PPX.SKIN[Math.floor(ppR(s>>>0,0)*PPX.SKIN.length)%PPX.SKIN.length]}
{const o=iwCast;iwCast=function(H,n,i){const f=o.apply(this,arguments);try{if(f&&f.L){const L=f.L,R=(H.Pl&&H.Pl.rooms&&H.Pl.rooms[n.room])||{},rm=String(n.room||'');
      // a shopkeeper behind their own counter serves bare-headed, in shop clothes
      if(L.role==='crew'&&!n.path&&!L.kit&&!n.name&&/^(gunshop|kitshop|gearshop|outfit)/.test(rm)&&!(H.site&&H.site.def&&H.site.def.combat))L.vend=1;
      if(L.role==='bar'&&/backroom|black/.test(rm))L.dealer=1;
      ppDress(L,ppSeed(f,n))}}catch(e){PPX.err++}return f}}
{const o=brCrewLiv;brCrewLiv=function(F,i){const C=o.apply(this,arguments);try{if(C&&C.L&&PPX.on){ppDress(C.L,ppSeed(C,null));_ppCtx={F:C,n:null,br:1,t:W.t||0,sp:ppSpec(C,null)}}}catch(e){}return C}}
{const o=wpHelm;wpHelm=function(L){if(L&&L.vend&&PPX.on)return false;return o.apply(this,arguments)}}
{const o=wpParts;wpParts=function(L){const p=o.apply(this,arguments);if(!PPX.on||!PPX.look||!L||!L._pp||!L._pp.kind)return p;const k=L._pp.kind,q=p.filter(x=>x==='body'||x==='pants'||x==='boots'||x==='hair'||x==='hairlong');
  if(k!==2)q.push('jacket');if(k===5)q.push('pads');if(k===6)q.push('vest');return q}}
// ---- the shader: the wardrobe, the eyes and the roll-off, added to the people's program as it is compiled
const PP_FS=`uniform vec4 uPw,uPe,uPf;uniform vec3 uPa,uPb,uPc,uPk,uPi;
vec3 ppPaint(vec3 c){
  vec3 p=vO,n=normalize(vON+1e-5);float ax=abs(p.x),sx=p.x>=0.?1.:-1.,ox=n.x*sx,pel=uSj.x,nek=uSj.y,kne=uSj.z,hx=uSj.w,chs=mix(pel,nek,.62),k=uPw.x,v=uPw.y,fr=step(.2,n.z),elb=hx*.63;
  if(uPw.w>.5){
    if(suR(7.)){float d=length(vec2(ax-uPe.x,p.y-uPe.y))/uPe.w;vec3 e=vec3(.6,.58,.56);if(d<.68)e=uPi*(d>.56?.5:1.);if(d<.3)e=vec3(.03);
      if(length(vec2(ax-uPe.x-uPe.w*.14*sx*sx,p.y-uPe.y-uPe.w*.16))/uPe.w<.1)e=vec3(.85);e*=1.-.45*smoothstep(.25,.75,(p.y-uPe.y)/uPe.w);return e;}
    if(suR(0.)&&n.z>.35&&p.z>uPf.y&&abs(p.y-uPf.x)<.0085*(1.-ax/.03)&&ax<.03)c=mix(c,c*vec3(.86,.6,.58),.6);
  }
  if(k<.5)return c;
  vec3 A=uPa,B=uPb,C=uPc,K=uPk;
  bool open=k<1.5,tee=abs(k-2.)<.5,coat=abs(k-3.)<.5,apr=abs(k-4.)<.5,off=abs(k-5.)<.5,ven=abs(k-6.)<.5,dun=abs(k-7.)<.5,zip=abs(k-8.)<.5;
  if(suR(1.)){vec3 o=A;float t=clamp((p.y-pel-.1)/(nek-pel-.1),0.,1.);
    if(open||coat){float w=mix(.018,.085,t*t);if(fr>.5&&ax<w)o=B*(.9+.1*step(.006,ax));else if(fr>.5&&ax<w+.012)o=A*.72;if(coat&&fr>.5&&abs(ax-.1)<.004&&p.y<chs-.02)o=A*.8;}
    if(zip){if(fr>.5&&ax<.006)o=A*.55;if(fr>.5&&p.y>chs-.005&&p.y<chs+.045)o=mix(B,C,v);if(p.y>nek-.06)o=A*.8;}
    if(tee){if(v>.5&&fr>.5&&p.y>chs-.01&&p.y<chs+.03)o=B;if(p.y>nek-.022&&ax<.09)o=A*.75;}
    if(apr){if(n.z>.25&&ax<.15&&p.y<chs+.04)o=B*(1.-.25*suBand(p.y,pel+.1,pel+.107)*step(ax,.1));else if(n.z>.1&&p.y>=chs+.04&&abs(ax-.062-.05*(p.y-chs))<.013)o=B*.8;else if(p.y<pel+.135&&p.y>pel+.105)o=B*.7;}
    if(off){float fx=p.x-.052;if(fr>.5&&abs(fx)<.0055)o=C;if(fr>.5&&p.x<.04&&p.x>.018&&fract((p.y-pel)/.075)<.2&&p.y<chs+.07)o=C*1.05;
      if(fr>.5&&p.x<-.045&&p.x>-.115&&p.y>chs+.012&&p.y<chs+.048)o=mod(floor((p.x+.115)/.0175),2.)<.5?C:B;if(p.y<pel+.12&&p.y>pel+.085)o=vec3(.08,.08,.09);if(p.y<pel+.12&&p.y>pel+.085&&fr>.5&&ax<.02)o=C;}
    if(ven){if(fr>.5&&ax<.02)o=A*.9;else if(n.z>-.5||ax<.16)o=A;}
    if(dun){if(n.z>.2&&ax<.115&&p.y<chs+.03)o=B*(1.-.2*suBand(p.y,chs-.06,chs-.053));else if(abs(ax-.082)<.016&&p.y>=chs+.03)o=B*.9;else if(p.y<pel+.16)o=B;
      if(n.z>.2&&abs(ax-.082)<.012&&abs(p.y-chs-.03)<.012)o=C;}
    return o;}
  if(suR(9.)){vec3 o=A;
    if(tee&&ax>elb-.1)return K;
    if(tee&&ax>elb-.118)o=A*.78;
    if((apr||ven)&&ax>elb+.02)return K;
    if((apr||ven)&&ax>elb-.012)o=A*.8;
    if(off&&(suBand(ax,hx-.13,hx-.116)+suBand(ax,hx-.1,hx-.086))>.5)o=C;
    if(zip&&v>.5&&n.y>.8)o=C*.9;
    if(dun&&ax>elb+.02&&v>.5)return K;
    if(coat&&ax>hx-.11)o=A*.75;
    return o;}
  if(suR(5.)){
    if(ax>.3){if(tee||apr||ven||(dun&&v>.5))return K;return off?A:open||coat?A*.75:c;}
    if(p.y-pel>.052){if(coat)return A*.9;if(dun)return B;if(apr)return B*.7;return c;}
    if(coat&&!(n.z>.3&&ax<.02))return A*.92;return c;}
  if(suR(6.)){if(tee)return ax<.07&&v<.5?K:A*.75;if(off)return ax<.035&&n.z>.3?C:A;if(coat)return A*.8;if(zip)return A*.8;return B;}
  if(suR(2.)){vec3 o=c;
    if(coat&&p.y>pel-.27&&!(n.z>.3&&ax<.022&&p.y<pel-.04))o=A*(p.y<pel-.25?.7:.92);
    if(apr&&n.z>.15&&p.y>kne+.1&&ox<.55)o=B*(p.y<kne+.115?.75:1.);
    if(ven&&p.y>pel-.25&&(n.z>-.1)){o=C;if(p.y<pel-.235)o=C*.7;if(n.z>.3&&abs(ax-.09)<.045&&p.y>pel-.19&&p.y<pel-.08)o=C*(p.y>pel-.092?.65:.85);}
    if(off&&ox>.94)o=C*.9;
    if(dun&&n.z>.3&&abs(ax-.1)<.04&&suBand(p.y,pel-.2,pel-.1)>.5)o=c*(p.y>pel-.108?.7:.88);
    return o;}
  if(suR(11.)&&off){vec3 o=A*1.25;if(n.y>.6&&abs(ax-.165)<.012)o=C;return o;}
  if(suR(10.)&&ven){vec3 o=B;if(n.z>.2&&abs(ax-.09)<.04&&suBand(p.y,chs-.1,chs-.01)>.5)o=B*(p.y>chs-.02?.6:.82);if(n.z>.3&&ax<.012)o=B*.6;return o;}
  return c;}
`;
{const o=wpInit;wpInit=function(){if(WKP.gl)return WKP.gl;const p0=program;let hit=0;
  program=function(vs,fs,at){try{const a='vec3 c=suPaint(vC.rgb)*uTint;',b='vec3 col=mix(lit,c,max(vC.a,suE))+uEm;';
      if(typeof fs==='string'&&fs.indexOf(a)>=0&&fs.indexOf(b)>=0&&fs.indexOf('ppPaint')<0){fs=fs.replace('void main(){',PP_FS+'void main(){').replace(a,'vec3 c=ppPaint(suPaint(vC.rgb))*uTint;')
          .replace(b,b+'if(uPw.z>0.&&suE<.01){vec3 ph=max(col-vec3(uPw.z),0.);col-=ph*.72;}');hit=1}}catch(e){}
    return p0(vs,fs,at)};
  let g;try{g=o.apply(this,arguments)}finally{program=p0}
  try{PPX.sh=!!(hit&&g&&g.P.u.uPw);if(g)for(const bd of g.B){const b=bd.b,P=new Float32Array(WKP.buf,WKP.o0+b.P,b.nv*3),R=new Uint8Array(WKP.buf,WKP.o0+b.R,b.nv);let x=0,y=0,z=0,c=0,y0=9,y1=-9,zf=-9;
      for(let i=0;i<b.nv;i++){if(R[i]===7&&P[i*3]>0){x+=P[i*3];y+=P[i*3+1];z+=P[i*3+2];c++;y0=Math.min(y0,P[i*3+1]);y1=Math.max(y1,P[i*3+1])}if(R[i]===0&&P[i*3+2]>zf)zf=P[i*3+2]}
      bd.eye=c?[x/c,y/c,z/c,Math.max(.004,(y1-y0)/2)]:[.03,1.66,.1,.012];bd.zf=zf}}catch(e){PPX.err++}
  return g}}
const _ppC=new Float32Array(3);
{const o=wpPal;wpPal=function(F,out){const r=o.apply(this,arguments);try{const g=WKP.gl,u=g&&g.P&&g.P.u;if(!u||!u.uPw)return r;
    const on=PPX.on&&PPX.look&&F&&F.L,bd=WKP._bd||g.B[0],lowq=typeof RGX==='object'&&RGX.q==='low',roll=PPX.on&&!lowq?PPX.roll:0;
    if(!on){G.uniform4f(u.uPw,0,0,roll,0);return r}
    const sp=ppSpec(F,_ppN),e=bd.eye||[.03,1.66,.1,.012],put=(i,c)=>{out[i*3]=c[0];out[i*3+1]=c[1];out[i*3+2]=c[2]};
    G.uniform4f(u.uPw,sp.kind,sp.v,roll,PPX.eyes?1:0);G.uniform4f(u.uPe,e[0],e[1],e[2],e[3]);G.uniform4f(u.uPf,bd.b.W.Head[1]-.004,(bd.zf||.12)-.035,0,0);G.uniform3fv(u.uPi,sp.iris);G.uniform3fv(u.uPk,F.L.S);
    if(sp.kind){put(1,sp.A);put(9,sp.A);put(2,sp.T);put(3,sp.boot);put(4,F.L.S);put(5,sp.belt);put(6,sp.B);put(10,sp.B);put(11,sp.A);
      G.uniform3fv(u.uPa,sp.A);G.uniform3fv(u.uPb,sp.B);G.uniform3fv(u.uPc,sp.C);if(u.uSa)G.uniform3fv(u.uSa,sp.T)}
    PPX.n++}catch(e){PPX.err++}return r}}
// ---- movement on top of the clips
let _ppCtx=null,_ppN=null,_ppH=null,_ppO=null,_ppTalk=null,_ppT=0,_ppPad=[];
const _ppR=new Float32Array(9),_ppP=[0,0,0],_ppIK={L:null,R:null,pole:null},_ppv=[0,0,0],_ppv2=[0,0,0];
const PP_TREE={};
function ppTree(k){if(PP_TREE[k])return PP_TREE[k];const N=WKP.H.bones,ix=a=>a.map(x=>N.indexOf(x)).filter(i=>i>=0),arm=s=>['upperarm'+s,'lowerarm'+s,'hand'+s];
  const T={head:['Head'],neck:['neck_01','Head'],chest:['spine_02','spine_03','neck_01','Head','clavicle_l','clavicle_r'].concat(arm('_l'),arm('_r')),armL:arm('_l'),armR:arm('_r'),legL:['thigh_l','calf_l','foot_l','ball_l'],legR:['thigh_r','calf_r','foot_r','ball_r'],footL:['foot_l','ball_l'],footR:['foot_r','ball_r'],up:['spine_01','spine_02','spine_03','neck_01','Head','clavicle_l','clavicle_r'].concat(arm('_l'),arm('_r'))};
  for(const q in T)PP_TREE[q]=ix(T[q]);PP_TREE.i={};for(const nm of N)PP_TREE.i[nm]=N.indexOf(nm);return PP_TREE[k]}
function ppRy(a){const c=Math.cos(a),s=Math.sin(a),R=_ppR;R[0]=c;R[1]=0;R[2]=s;R[3]=0;R[4]=1;R[5]=0;R[6]=-s;R[7]=0;R[8]=c;return R}
function ppRx(a){const c=Math.cos(a),s=Math.sin(a),R=_ppR;R[0]=1;R[1]=0;R[2]=0;R[3]=0;R[4]=c;R[5]=-s;R[6]=0;R[7]=s;R[8]=c;return R}
function ppRz(a){const c=Math.cos(a),s=Math.sin(a),R=_ppR;R[0]=c;R[1]=-s;R[2]=0;R[3]=s;R[4]=c;R[5]=0;R[6]=0;R[7]=0;R[8]=1;return R}
function ppTurn(bd,S,tree,R,piv){const Wd=_wpW,p=_ppP,m=Wd[piv];p[0]=m[12];p[1]=m[13];p[2]=m[14];for(const i of ppTree(tree)){wpRotAbout(Wd[i],R,p);wpM(S.subarray(i*16,i*16+16),Wd[i],bd.ibm[i])}}
const ppSm=k=>{k=k<0?0:k>1?1:k;return k*k*(3-2*k)};
// a window inside a cycle: 0 outside, easing to 1 inside [a,b] (of the cycle's length P)
function ppWin(u,a,b,e){e=e||.7;return ppSm((u-a)/e)*ppSm((b-u)/e)}
// the prop a standing person faces (a bar, a console, a counter), and how far its near face is
function ppFront(H,n){if(n._ppF!==undefined&&n._ppFP===H.Pl)return n._ppF;n._ppFP=H.Pl;let best=null,bd=9;const fx=Math.sin(n.yaw||0),fz=Math.cos(n.yaw||0);
  for(const p of H.Pl.props||[]){if(Math.abs((p.y||0)-(n.y||0))>1)continue;const dx=p.x-n.x,dz=p.z-n.z,d=Math.hypot(dx,dz);if(d>3.2)continue;const f=dx*fx+dz*fz,s=Math.abs(dx*fz-dz*fx);
    if(f<.1||f>1.7)continue;const half=p.k==='bar'?((p.a&&p.a.len)||4)/2:p.k==='console'?.9:p.k==='desk'?1.1:.7;if(s>half)continue;if(f<bd){bd=f;best={k:p.k,f}}}
  return n._ppF=best}
// talkers in pairs: the nearest other standing talker within 3.2 m
function ppTalkMap(H){const M=new Map(),L=(H.Pl.npc||[]).filter(n=>n.fig&&!n.path&&!n.fall&&!n.fig.sit&&(n.fig.act==='talk'||n.fig.act==='listen'));
  L.forEach((a,i)=>{let b=null,bd=3.2;L.forEach(q=>{if(q===a||Math.abs((q.y||0)-(a.y||0))>1)return;const d=Math.hypot(q.x-a.x,q.z-a.z);if(d<bd&&d>.3){bd=d;b=q}});if(b){const j=L.indexOf(b);M.set(a,{o:b,seed:Math.min(i,j)*5.13+Math.max(i,j)*2.71,first:i<j})}});return M}
function ppCalm(act,F,n){return!(n&&n.fall)&&act!=='die'&&act!=='knockdown'&&act!=='getup'&&act!=='stagger'&&act!=='blinded'&&act!=='aim'&&act!=='raise'&&act!=='aimfire'&&act!=='crouch'}
{const o=wpChoose;wpChoose=function(n,F,t){let s=o.apply(this,arguments);_ppN=n;_ppCtx=null;if(!ppOn()||!F||!F.L)return s;
  try{const sp=ppSpec(F,n),act=F.act,H=_ppH,C=_ppCtx={F,n,t,sp,c:s.c,stand:false};if(!PPX.anim||!s||!ppCalm(act,F,n))return s;
    const armed=!!F._armed,sit=s.c.indexOf('Sitting')===0,walk=s.c==='Walk_Loop'||s.c==='Walk_Formal_Loop'||s.c==='Jog_Fwd_Loop';C.sit=sit;C.walk=walk;C.armed=armed;
    if(!sit&&!walk&&!armed&&act!=='carry'){C.stand=true;const u=t+sp.ph;
      if(act==='wave'){s={c:'Idle_Loop',t:s.t,loop:true}}
      else if(act==='talk'||act==='listen'){const pr=H&&_ppTalk?_ppTalk.get(n):null;if(pr){const T=PPX.turn,q=t+pr.seed,k=Math.floor(q/T),f=(q-k*T)/T,mine=((k&1)===0)===pr.first;C.pair=pr;C.listen=!mine;s={c:mine&&f<.82?'Idle_Talking_Loop':'Idle_Loop',t:s.t,loop:true}}}
      else if(act==='bar'){const P=16+6*ppR(sp.s,20),q=((u%P)+P)%P;C.bar=H&&n?ppFront(H,n):null;C.q=q;C.P=P;
        if(q>4&&q<6.4)s={c:'Interact',t:q-4,loop:true};else if(q>10&&q<10.83)s={c:'PickUp_Table',t:q-10,loop:false};else s={c:'Idle_Loop',t:s.t,loop:true}}
      else if(act==='work'){const P=11+5*ppR(sp.s,21),q=((u%P)+P)%P,fr=H&&n?ppFront(H,n):null;C.q=q;C.P=P;C.work=1;
        if(!fr&&F.L.role==='crew'){C.kneel=1;s=q<P-3.2?{c:'Fixing_Kneeling',t:t+sp.ph,loop:true}:{c:'Idle_Loop',t:s.t,loop:true}}
        else if(q>P-3.4)s={c:'Idle_Loop',t:s.t,loop:true}}}
    if(s.loop&&(s.c==='Idle_Loop'||s.c==='Sitting_Idle_Loop'||s.c==='Idle_Talking_Loop'||s.c==='Sitting_Talking_Loop'||s.c==='Pistol_Idle_Loop'))s={c:s.c,t:s.t*sp.rate+sp.ph,loop:true};
    C.c=s.c}catch(e){PPX.err++}return s}}
// the build: the rig's own offsets and scales, for the length of one pose
const PP_BLD=[['upperarm_l','t','sh'],['upperarm_r','t','sh'],['upperarm_l','s','arm'],['upperarm_r','s','arm'],['thigh_l','s','leg'],['thigh_r','s','leg'],['hand_l','u','hand'],['hand_r','u','hand'],['Head','u','head']];
function ppBuild(bd,sp,fem){const b=bd.b.bones,I=ppTree('head')&&PP_TREE.i,sv=[];for(const[nm,w,key]of PP_BLD){const B=b[I[nm]];if(!B)continue;let k=sp.b[key];if(fem){if(key==='sh')k=Math.min(1,k+.06);if(key==='arm')k=Math.min(1,k+.08)}
    if(w==='t'){sv.push([B,'t',B.t]);B.t=[B.t[0]*k,B.t[1]*k,B.t[2]*k]}else{const s0=B.s,was=sv.find(q=>q[0]===B&&q[1]==='s');if(!was)sv.push([B,'s',s0]);B.s=w==='s'?[s0[0]*k,s0[1],s0[2]*k]:[s0[0]*k,s0[1]*k,s0[2]*k]}}
  return sv}
function ppHandAt(side,ch,o){const w=_wpW[PP_TREE.i[side==='L'?'hand_l':'hand_r']];o[0]=w[12]-ch[12];o[1]=w[13]-ch[13];o[2]=w[14]-ch[14];return o}
function ppHandTurn(bd,S,sd,fing,palm,e){const N=WKP.H.bones,nm=sd>0?'hand_l':'hand_r',ih=N.indexOf(nm),w=_wpW[ih],o=ih*16,j=bd.W[nm],D=suBasis(fing,palm),R0=suBasis([sd,0,0],[0,-1,0]),T=[];
  for(let c=0;c<3;c++)for(let r=0;r<3;r++)T[c*3+r]=D[0][r]*R0[0][c]+D[1][r]*R0[1][c]+D[2][r]*R0[2][c];
  const m=S.subarray(o,o+16),k=Math.cbrt(Math.abs(m[0]*(m[5]*m[10]-m[6]*m[9])-m[4]*(m[1]*m[10]-m[2]*m[9])+m[8]*(m[1]*m[6]-m[2]*m[5])))||1,B=[];
  // blend from the hand as posed, then square it up again
  for(let c=0;c<3;c++)for(let r=0;r<3;r++)B[c*3+r]=m[c*4+r]/k*(1-e)+T[c*3+r]*e;
  const nz=(a,i)=>{const l=Math.hypot(a[i],a[i+1],a[i+2])||1;a[i]/=l;a[i+1]/=l;a[i+2]/=l};nz(B,0);let d=B[0]*B[3]+B[1]*B[4]+B[2]*B[5];B[3]-=B[0]*d;B[4]-=B[1]*d;B[5]-=B[2]*d;nz(B,3);
  const cx=B[1]*B[5]-B[2]*B[4],cy=B[2]*B[3]-B[0]*B[5],cz=B[0]*B[4]-B[1]*B[3],sg=(cx*B[6]+cy*B[7]+cz*B[8])<0?-1:1;B[6]=cx*sg;B[7]=cy*sg;B[8]=cz*sg;
  for(let c=0;c<3;c++)for(let r=0;r<3;r++)S[o+c*4+r]=B[c*3+r]*k;S[o+3]=S[o+7]=S[o+11]=0;S[o+15]=1;for(let r=0;r<3;r++)S[o+12+r]=w[12+r]-k*(B[r]*j[0]+B[3+r]*j[1]+B[6+r]*j[2])}
function ppReach(bd,S,ch,st,e,sc){if(e<=.002)return;const ik=_ppIK;ik.pole=st.pole;ik.L=ik.R=null;
  for(const sd of['L','R']){const t=st[sd];if(!t)continue;const c=ppHandAt(sd,ch,sd==='L'?_ppv:_ppv2);ik[sd]=[c[0]+(t[0]*sc-c[0])*e,c[1]+(t[1]-c[1])*e,c[2]+(t[2]*sc-c[2])*e]}
  wpIK(bd,ik,S);PPX.ik++;
  if(st.hf)try{for(const sd of[1,-1]){if(!st[sd>0?'L':'R'])continue;const f=sd<0&&st.hfR?st.hfR:[st.hf[0]*sd,st.hf[1],st.hf[2]],p=sd<0&&st.hpR?st.hpR:[st.hp[0]*sd,st.hp[1],st.hp[2]];ppHandTurn(bd,S,sd,f,p,e)}}catch(er){}}
{const o=wpPose;wpPose=function(bd,s,p,k,ik){const C=_ppCtx;_ppCtx=null;if(!C||!ppOn())return o.apply(this,arguments);
  let sv=null,S;const g=WKP.gl,fem=g?g.B.indexOf(bd)===1:false;
  try{if(PPX.build)try{sv=ppBuild(bd,C.sp,fem)}catch(e){sv=null}S=o.apply(this,arguments)}finally{if(sv)for(const q of sv)q[0][q[1]]=q[2]}
  if(!PPX.anim||!S)return S;
  try{const F=C.F,n=C.n,sp=C.sp,t=C.t,I=ppTree('head')&&PP_TREE.i,ch=_wpW[I.spine_03],u=t+sp.ph,act=F.act,H=_ppH,o2=n&&_ppO?_ppO.get(n):null;
    // a bridge crew member: breath and a glance across the consoles
    if(C.br){ppTurn(bd,S,'neck',ppRy(.16*Math.sin(u*.23)+.1*Math.sin(u*.61+1)),I.neck_01);ppTurn(bd,S,'head',ppRx(.05+.04*Math.sin(u*.37)),I.Head);return S}
    if(!ppCalm(act,F,n))return S;
    const stand=C.stand&&!ik,calmArms=stand||(C.walk&&!C.armed&&!ik&&act!=='carry');
    // the kit's idle stands wide and hunched, ready for a fight: the feet come in and the back straightens
    if(stand&&(C.c==='Idle_Loop'||C.c==='Idle_Talking_Loop')){const a=PPX.leg;ppTurn(bd,S,'legL',ppRz(-a),I.thigh_l);ppTurn(bd,S,'footL',ppRz(a),I.foot_l);ppTurn(bd,S,'legR',ppRz(a),I.thigh_r);ppTurn(bd,S,'footR',ppRz(-a),I.foot_r);ppTurn(bd,S,'up',ppRx(-PPX.up),I.spine_01)}
    // breath and weight, from the waist up
    if(stand||C.sit&&!ik){const sw=C.sit?.4:1;ppTurn(bd,S,'chest',ppRz(PPX.sway*sw*Math.sin(u*.31)+PPX.sway*.5*sw*Math.sin(u*.83+2)),I.spine_02);ppTurn(bd,S,'chest',ppRx(PPX.breath*Math.sin(u*1.35)+(C.work&&!C.kneel?.05:0)),I.spine_02)}
    // the arms hang nearer the body than the kit's wide stance
    if(calmArms&&C.c!=='PickUp_Table'&&C.c!=='Interact'&&C.c!=='Fixing_Kneeling'){const a=PPX.add*(C.walk?.6:1)*(C.c==='Idle_Talking_Loop'?.5:1);ppTurn(bd,S,'armL',ppRz(-a),I.upperarm_l);ppTurn(bd,S,'armR',ppRz(a),I.upperarm_r)}
    // where the head turns: about on its own clock, to the talk's other half, to you when you are close
    let ly=0,lp=0,pad=0;
    if(PPX.look){ly=.3*Math.sin(u*.21)+.16*Math.sin(u*.53+1.3)+.07*Math.sin(u*1.1+.4);lp=.05*Math.sin(u*.4+2);
      if(C.armed){ly=.5*Math.sin(u*.17)+.12*Math.sin(u*.43)}
      if(C.walk){ly*=.45}
      if(C.work){ly*=.3;lp+=.16}
      if(C.kneel&&C.c==='Fixing_Kneeling'){ly*=.2;lp=.1}
      const face=(tx,tz,ty,w)=>{if(!o2)return;const dx=tx-o2.x,dz=tz-o2.z,d=Math.hypot(dx,dz);if(d<.25)return;const cy=Math.cos(o2.yaw),sy=Math.sin(o2.yaw),lf=dx*cy-dz*sy,fw=dx*sy+dz*cy,a=Math.atan2(lf,fw);if(Math.abs(a)>1.9)return;
        const wy=clamp(a,-PPX.lookMax,PPX.lookMax),wp=clamp(Math.atan2(1.6*(F.sc||1)*(C.sit?.78:1)-ty,d),-.3,.4);ly+=(wy-ly)*w;lp+=(wp-lp)*w};
      if(C.pair&&C.pair.o){const q=C.pair.o;face(q._x!==undefined?q._x:q.x,q._z!==undefined?q._z:q.z,1.6,.85);if(C.listen){const nq=u*.9,nk=ppFr(nq/3.1)<.22?Math.sin(ppFr(nq/3.1)/.22*Math.PI*2):0;lp+=.07*Math.max(0,nk)}}
      if(H&&o2&&n&&!C.kneel){const d=Math.hypot(H.x-o2.x,H.z-o2.z),dy=Math.abs((H.y||0)-(o2.y||0));if(dy<1.5&&d<PPX.lookR){const w=ppSm((PPX.lookR-d)/1.4)*(C.pair?.55:C.walk?.6:1)*(.55+.45*Math.sin(u*.19+sp.ph)**2);face(H.x,H.z,1.6,w)}}
      // eased, each person's own
      const L=F._ppL||(F._ppL={y:ly,p:lp,t});const dt=clamp(t-L.t,0,.2),kk=IW_PPL.tfix!=null||t<L.t?1:Math.min(1,dt*PPX.ease);L.y+=(ly-L.y)*kk;L.p+=(lp-L.p)*kk;L.t=t;ly=L.y;lp=L.p}
    // stances, by turns (standing, hands free)
    if(stand){const cyc=sp.cyc,q=((u%cyc)+cyc)%cyc,ci=Math.floor(u/cyc),pk=ppFr(Math.sin((sp.stn+ci)*91.7)*437.5),role=F.L.role,sc=1/Math.max(.8,F.bw||1);
      if(act==='wave'){const near=H&&o2&&Math.hypot(H.x-o2.x,H.z-o2.z)<4.5&&Math.abs((H.y||0)-(o2.y||0))<1.5;if(near&&!F._ppNear)F._ppWv=t;F._ppNear=near;const wv=F._ppWv!==undefined?t-F._ppWv:9;
        if(wv>=0&&wv<2.6){const e=ppWin(wv,0,2.6,.45),W0=PPX.ST.wave,st={R:[W0.R[0]+.07*Math.sin(wv*9.5),W0.R[1],W0.R[2]],pole:W0.pole};ppReach(bd,S,ch,st,e,sc);F._ppG=0}}
      else if(act==='bar'&&C.bar&&C.bar.k==='bar'&&C.bar.f<1.05&&C.c==='Idle_Loop'){
        const e=ppWin(C.q,11.6,C.P-.4,.9),B=PPX.bar,scY=F.sc||1,f=(C.bar.f-.02)/((F.sc||1)*(F.bw||1)*WKP.slim);
        if(e>.002){ppTurn(bd,S,'chest',ppRx(B.lean*e),I.spine_02);const y=B.top/scY-ch[13],z=Math.max(.2,f-B.reach)-ch[14];ppReach(bd,S,ch,{L:[.24,y,z],R:[-.24,y,z],pole:[1,-.5,-.6]},e,1)}}
      else if(act==='idle'||act==='talk'||act==='listen'){const talkNow=C.c==='Idle_Talking_Loop',e=talkNow?0:ppWin(q,3,cyc-2.5,.8);
        const list=role==='officer'||role==='guard'?['rest','rest','hips',null]:role==='bar'?['hips',null,'rest']:n&&n.name?['hips',null,'pad','hip1',null,'pad']:['hips',null,'pad','hip1',null,'rest','pad'],nm=PPX.force!==undefined?PPX.force:list[Math.floor(pk*list.length)%list.length];
        if(nm&&e>.002){ppReach(bd,S,ch,PPX.ST[nm],e,sc);if(nm==='pad'){pad=e;ly*=1-e;lp+=(.34-lp)*e}}}}
    if(PPX.look&&(ly||lp)){ppTurn(bd,S,'neck',ppRy(ly*.42),I.neck_01);ppTurn(bd,S,'head',ppRy(ly*.58),I.Head);ppTurn(bd,S,'head',ppRx(lp),I.Head)}
    if(pad>.3&&_ppPad.length<24){const w=_wpW[I.hand_l],lw=_wpW[I.lowerarm_l];_ppPad.push({M:new Float32Array(_wpMM),p:[w[12],w[13],w[14]],d:[w[12]-lw[12],w[13]-lw[13],w[14]-lw[14]],e:pad,pend:1})}
  }catch(e){PPX.err++;if(PPX.err<4)console.warn('people polish',e)}
  return S}}
// a datapad in the hand of someone reading one
function ppPadMesh(){if(MESH.pp_pad)return MESH.pp_pad;const g=new GB();g.set(0,0,0).box(.11,.012,.16,[.09,.1,.12]);g.set(0,.0065,0).box(.094,.002,.14,[.35,.8,.95],.85);g.T=null;return MESH.pp_pad=g.upload()}
const _ppM=new Float32Array(16),_ppM2=new Float32Array(16);
{const o=wpDraw;wpDraw=function(H,rel,t){if(!ppOn())return o.apply(this,arguments);_ppH=H;_ppPad=[];PPX.n=0;PPX.ik=0;
  try{_ppO=new Map();for(const q of _iwo)if(q&&q.n)_ppO.set(q.n,q);_ppTalk=PPX.anim?ppTalkMap(H):null}catch(e){_ppO=null;_ppTalk=null}
  // the pad's frame is the person's model matrix, which is set after the pose: it is read as the palette is asked for
  try{return o.apply(this,arguments)}finally{_ppH=null;_ppN=null;_ppCtx=null;
    try{for(const q of _ppPad){if(q.pend)continue;const d=q.d,l=Math.hypot(d[0],d[1],d[2])||1,z=[d[0]/l,d[1]/l,d[2]/l];let x=[z[1]*0-z[2]*1,z[2]*0-z[0]*0,z[0]*1-z[1]*0];const xl=Math.hypot(x[0],x[1],x[2])||1;x=[x[0]/xl,x[1]/xl,x[2]/xl];
        // tilted toward the face: y up-and-back, z along the forearm
        const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
        _ppM2.set([x[0],x[1],x[2],0,-y[0],-y[1],-y[2],0,z[0],z[1],z[2],0,q.p[0]+z[0]*.1-y[0]*.035,q.p[1]+z[1]*.1-y[1]*.035,q.p[2]+z[2]*.1-y[2]*.035,1]);wpM(_ppM,q.M,_ppM2);drawMesh(ppPadMesh(),_ppM,ONE3)}}catch(e){PPX.err++}
    _ppPad=[]}}}
// (the palette is asked for right after a person's model matrix is set: the pad queued by their pose takes it then)
{const o=wpPal;wpPal=function(F,out){const r=o.apply(this,arguments);for(const q of _ppPad)if(q.pend){q.pend=0;q.M.set(_wpMM)}return r}}
function ppSet(on){PPX.on=!!on;try{if(LR&&LR.Pl)for(const n of(LR.Pl.npc||[]).concat(LR.guests||[]))if(n.fig&&n.fig.L){const L=n.fig.L;if(!on&&L.S0){L.S=L.S0;L._ppS=0}else if(on)ppDress(L,ppSeed(n.fig,n));L._pp=null}}catch(e){}return PPX.on}
