// ============================================================ the stealth suit's look (graphics, 11 Dec 2026; Fable)
// Matt: "Have fable build a black suit for it, skin tight with a really cool slit view helmet (slit red)". Looks only: the suit's
// rules (928_stealthsuit.js: unseen until you fire, kill or trip the alarm) are read here and never changed.
//   On a body    (a co-op mate, or an NPC dressed in it) the walk look's body with no jacket, vest, pads or boots over it: the bare
//                jumpsuit in black, a shade lighter at the gloves, boots and collar so the shape still reads in the dark.
//   The helmet   close to the skull (no pods, fins or horns), a black shell under two face plates that meet at a keel; between
//                the brow plate and the cheek plates one narrow slit, lit red, that runs round to the temples as a thin blade of
//                light. Slatted vents on the cheeks, a low spine over the crown, plates down the nape with a red tell-tale.
//   First person black sleeves and gloves with a thin red seam; the view through the slit: the helmet's brow (thin, so the place's name above still reads), its cheek edge
//                along the foot of the screen and its cut corners (under the HUD's lettering), rimmed in the slit's red. The rim is dim and
//                steady while you are unseen and bright and beating while you can be seen (with the seconds left); it takes the
//                place of the mask's edge (802_access.js) while the suit is worn.
//   Who wears it you (your arms and the visor), your co-op mates as you see them and you as they see you (the host tells guests
//                who wears one: m.sg on the boarding snapshot), and an outlaw with the Ghost trait met on foot (922_outlaws.js).
// SGA.on=false (or ?suitart=0) shows the suit as plain armour again.
const SGA={on:true,
  // the blacks (never pure black: the room's light has to find an edge) and the slit's red
  K:[.055,.057,.068],K2:[.1,.104,.12],K3:[.16,.166,.188],R:[1,.09,.05],
  // the helmet's shell in the head part's frame (the plated helmets' is .148 x .168 x .175): centre, radii, squareness
  c:[0,.205,.012],r:[.124,.16,.152],p:2.3,
  // the visor on the screen: the brow's and the cheeks' depth (of the height), the corner cuts, how fast it closes round you
  top:.02,bot:.042,cw:.14,ch:.085,inT:.3,arm:false,_k:0,_t:0};
try{if(/[?&]suitart=0/.test(location.search))SGA.on=false}catch(e){}
function sgKit(L){return!!(SGA.on&&L&&typeof L.kit==='string'&&L.kit.slice(0,5)==='ghost')}
// what a figure wears: the suit takes the livery's cloth and gives every wearer the helmet (the pilot's own colour, L.C, stays
// on their gun)
function sgWear(L,on){if(!L)return;
  if(on&&SGA.on&&L.kit!=='ghost'){L._sg={A:L.A,B:L.B,V:L.V,vi:L.vi,kit:L.kit,mis:L.mis};L.A=SGA.K;L.B=SGA.K2;L.V=[.02,.02,.03];L.vi=0;L.mis=null;L.kit='ghost'}
  else if(!(on&&SGA.on)&&L.kit==='ghost'&&L._sg){const o=L._sg;L.A=o.A;L.B=o.B;L.V=o.V;L.vi=o.vi;L.kit=o.kit;L.mis=o.mis;L._sg=null}}
// ---- the body: the jumpsuit alone, in black
{const o=wpParts;wpParts=function(L){if(sgKit(L))return['body'];return o.apply(this,arguments)}}
{const o=wpHelm;wpHelm=function(L){if(sgKit(L))return true;return o.apply(this,arguments)}}
{const o=hlWears;hlWears=function(L){if(sgKit(L))return true;return o.apply(this,arguments)}}
{const o=wpPal;wpPal=function(F,out){if(!sgKit(F.L))return o.apply(this,arguments);const K=SGA.K,K2=SGA.K2,K3=SGA.K3,P=[K,K,K,K2,K2,K2,K2,K,K,K,K2,K2];
  for(let i=0;i<12;i++){out[i*3]=P[i][0];out[i*3+1]=P[i][1];out[i*3+2]=P[i][2]}return out}}
// ---- the helmet
{const o=iwPart;iwPart=function(g,k,L,oo){if(!(k==='head'&&sgKit(L)))return o.apply(this,arguments);
  const c0=HELM.c,r0=HELM.r,p0=HELM.p;HELM.c=SGA.c;HELM.r=SGA.r;HELM.p=SGA.p;try{sgHead(g,oo)}catch(e){lrErr(e)}finally{HELM.c=c0;HELM.r=r0;HELM.p=p0}}}
function sgHead(g,o){const q=o?o.q:q0(),T={x:0,y:0,z:0},ox=o?o.x:0,oy=o?o.y:0,oz=o?o.z:0,K=SGA.K,K2=SGA.K2,K3=SGA.K3,R=SGA.R,
    at=(x,y,z,lq)=>{qRot(q,x,y,z,T);return g.set(ox+T.x,oy+T.y,oz+T.z,lq?qMul(q,lq,q0()):q)},
    B=(x,y,z,w,h,d,col,em,lq)=>at(x,y,z,lq).box(w,h,d,col,em||0),
    CY=(x,y,z,r1,r2,h,n,col,em,lq)=>at(x,y,z,lq).cyl(r1,r2,h,n,col,em||0,true),
    // a plate: a convex outline (u,v pairs) wrapped onto the shell at `off`, `t` thick, with a lip down to the shell
    P=(ax,pts,off,t,col,em,lip)=>{g.set(ox,oy,oz,q);const n=pts.length,cu=pts.reduce((s,p)=>s+p[0],0)/n,cv=pts.reduce((s,p)=>s+p[1],0)/n,N=4,ring=[];
      for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];for(let s=0;s<N;s++){const f=s/N;ring.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}}
      const m=ring.length,cen=hlOn(ax,cu,cv,off-t*2),pt=(i,f,dd)=>hlOn(ax,cu+(ring[i%m][0]-cu)*f,cv+(ring[i%m][1]-cv)*f,off-dd);
      for(let i=0;i<m;i++){g.tri(pt(i,.001,0),pt(i,.34,0),pt(i+1,.34,0),col,em||0,cen);for(const[f0,f1]of[[.34,.67],[.67,1]])g.quad(pt(i,f0,0),pt(i,f1,0),pt(i+1,f1,0),pt(i+1,f0,0),col,em||0,cen);
        g.quad(pt(i,1,0),pt(i+1,1,0),pt(i+1,1,t),pt(i,1,t),lip||scaleC(col,.8),em?em*.6:0,hlOn(ax,cu,cv,off-t*.5))}};
  const c=HELM.c,Rr=HELM.r;
  // the cowl at the neck, a seal ring
  B(0,.04,0,.118,.09,.124,K);CY(0,.052,0,.078,.084,.016,12,K2);
  // the shell: rings from the crown down, closed in under the jaw
  {g.set(ox,oy,oz,q);const nl=14,nm=24,cen=[c[0],c[1],c[2]],th=i=>i/nl*Math.PI*.86,sp=(a,k)=>Math.sign(a)*Math.abs(a)**k,k2=2/HELM.p,
      pp=(t,p)=>[sp(Math.sin(t),k2)*sp(Math.cos(p),k2)*Rr[0],c[1]+sp(Math.cos(t),k2)*Rr[1],c[2]+sp(Math.sin(t),k2)*sp(Math.sin(p),k2)*Rr[2]];
    for(let i=0;i<nl;i++)for(let j=0;j<nm;j++){const p1=j/nm*TAU,p2=(j+1)/nm*TAU;g.quad(pp(th(i),p1),pp(th(i),p2),pp(th(i+1),p2),pp(th(i+1),p1),K,0,cen)}}
  // the slit: one narrow strip of red light, a shallow V across the face (it sits on the shell, the plates stand over it)
  for(const s of[-1,1])P('f',[[s*.114,.236],[0,.219],[0,.239],[s*.114,.256]],.003,.003,R,1,R);
  // ... and on round each temple as a blade of light, rising as it thins
  for(const ax of['l','r'])P(ax,[[.1,.238],[.1,.256],[-.05,.268],[-.05,.264]],.004,.004,R,1,R);
  // the brow plate: a point down over the nose, a peak that overhangs the slit
  P('f',[[-.112,.252],[0,.235],[.112,.252],[.1,.315],[0,.34],[-.1,.315]],.017,.017,K2);
  P('f',[[-.03,.262],[0,.25],[.03,.262],[.018,.325],[-.018,.325]],.024,.008,K3);
  // the cheek plates: each from the slit down to the chin, meeting at a keel
  for(const s of[-1,1]){P('f',[[s*.112,.24],[s*.004,.223],[s*.004,.062],[s*.06,.062],[s*.108,.125]],.015,.015,K2);
    // slatted vents, raked back
    for(let i=0;i<3;i++){const u=.034+i*.02;P('f',[[s*u,.118],[s*(u+.009),.118],[s*(u+.026),.172],[s*(u+.017),.172]],.021,.006,K3)}}
  P('f',[[-.009,.06],[.009,.06],[.009,.218],[0,.224],[-.009,.218]],.024,.012,K3);
  // over the crown: a low spine; behind: three plates down the nape, a red tell-tale under the first
  P('t',[[-.013,-.12],[.013,-.12],[.016,.1],[0,.135],[-.016,.1]],.007,.007,K2);
  P('b',[[-.075,.2],[.075,.2],[.062,.29],[-.062,.29]],.008,.008,K2);P('b',[[-.085,.125],[.085,.125],[.078,.19],[-.078,.19]],.01,.01,K2);P('b',[[-.07,.06],[.07,.06],[.085,.115],[-.085,.115]],.012,.012,K2);
  P('b',[[-.02,.193],[.02,.193],[.02,.198],[-.02,.198]],.013,.003,R,.9,R);
  // the ears: a flat six-sided cap, flush, with a dark seam
  for(const s of[-1,1]){const px=s*(Rr[0]+.002),rz=qAxis(0,0,1,Math.PI/2,q0());CY(px,.2,-.012,.036,.032,.012,6,K2,0,rz);CY(px+s*.007,.2,-.012,.016,.016,.004,6,K3,0,rz)}}
// ---- first person: the sleeves and gloves
function sgMesh(k){const key='sg_'+k;if(MESH[key])return MESH[key];const g=new GB(),K=SGA.K,K2=SGA.K2,K3=SGA.K3,R=SGA.R,rx=cvRx(Math.PI/2),rz=qAxis(0,0,1,Math.PI/2,{x:0,y:0,z:0,w:1});
  if(k==='arm'){
    // a close sleeve (no plate, no cuff): forearm, a ribbed elbow, the upper arm; a thin red seam along the top of the forearm
    g.set(0,0,-.2,rx).cyl(.05,.041,.3,12,K);g.set(0,-.012,-.4,null,1,.95,1).sphere(.058,5,9,K2);g.set(0,-.17,-.52,cvRx(.56)).cyl(.066,.058,.34,12,K);
    for(const z of[-.32,-.345,-.37])g.set(0,0,z,rx).cyl(.0535,.0535,.009,12,K2);for(const z of[-.06,-.085])g.set(0,0,z,rx).cyl(.0445,.0445,.008,12,K3);
    g.set(0,.047,-.2).box(.0026,.003,.2,R,.8);g.set(0,.0445,-.305).box(.012,.004,.012,R,.9);
    // the glove: a round palm, four fingers wrapped across the grip, the thumb over the top, a small lit pip on its back
    g.set(0,-.005,.01,null,1,.82,1.15).sphere(.044,6,10,K);for(let i=0;i<4;i++){g.set(0,.026-i*.021,.058,rz).cyl(.011,.011,.074,7,K2);g.set(.036,.026-i*.021,.04,cvRx(Math.PI/2)).cyl(.0105,.0105,.04,7,K2)}
    g.set(-.03,.04,.03,cvRx(1.1)).cyl(.0125,.0105,.06,7,K2);g.set(0,.034,-.012).box(.04,.008,.034,K3);g.set(0,.039,-.012).box(.016,.003,.006,R,.9)}
  g.T=null;return MESH[key]=g.upload()}
{const o=bdGunMesh;bdGunMesh=function(k){if(k==='arm'&&SGA.arm)return sgMesh('arm');return o.apply(this,arguments)}}
{const o=bdViewGun;bdViewGun=function(H,B){const on=!!(SGA.on&&B&&B.arm==='ghost'),a0=BD_ARM[0],a1=BD_ARM[1],a2=BD_ARM[2];if(on){SGA.arm=true;BD_ARM[0]=BD_ARM[1]=BD_ARM[2]=1}
  try{return o.apply(this,arguments)}finally{SGA.arm=false;BD_ARM[0]=a0;BD_ARM[1]=a1;BD_ARM[2]=a2}}}
// ---- first person: the view through the slit
function sgVisorOn(H){const B=H&&H.bd;return!!(SGA.on&&B&&B.arm==='ghost'&&LR===H)}
function sgVisorHud(H,c,SF){const on=sgVisorOn(H)&&!H.bd.hide,now=performance.now()/1000,dt=clamp(now-(SGA._t||now),0,.1);SGA._t=now;SGA._k=clamp(SGA._k+(on?1:-1)*dt/SGA.inT,0,1);if(SGA._k<=.003||!H||!H.bd)return;
  const B=H.bd,e=SGA._k*SGA._k*(3-2*SGA._k),w=VW,h=VH,cx=w/2,yT=h*SGA.top*(2*e-1),yB=h-h*SGA.bot*(2*e-1),cw=w*SGA.cw,ch=h*SGA.ch,nw=w*.05,nd=h*.016;
  // the opening: wide open at the sides, the corners cut, the brow's point at the top
  const path=()=>{c.moveTo(-4,yT+ch);c.lineTo(cw,yT);c.lineTo(cx-nw,yT);c.lineTo(cx,yT+nd*.3);c.lineTo(cx+nw,yT);c.lineTo(w-cw,yT);c.lineTo(w+4,yT+ch);c.lineTo(w+4,yB-ch);c.lineTo(w-cw,yB);c.lineTo(cx+nw*1.6,yB);c.lineTo(cx,yB-nd*.7);c.lineTo(cx-nw*1.6,yB);c.lineTo(cw,yB);c.lineTo(-4,yB-ch);c.closePath()};
  // seen or unseen (the host's own word: a guest's view is not told, so its rim stays level)
  let seen=0,left=0,alarm=false;try{if(!H.mirror&&typeof suitHid==='function'){seen=suitHid(H)?0:1;alarm=!!B.alarm;left=Math.max(0,(B.suitT||0)-W.t)}}catch(err){}
  const beat=seen?.72+.28*Math.sin(now*9):.3+.05*Math.sin(now*1.6);
  c.save();
  c.beginPath();c.rect(-8,-8,w+16,h+16);path();c.fillStyle='rgba(5,5,7,.84)';c.fill('evenodd');
  c.beginPath();path();c.save();c.clip();c.lineJoin='miter';
  // the plates' shadow inside the opening, then the slit's own light on their edges
  for(const[lw,a]of[[46,.06],[24,.1],[10,.16]]){c.lineWidth=lw;c.strokeStyle=`rgba(3,3,5,${a})`;c.beginPath();path();c.stroke()}
  for(const[lw,a]of[[26,.05],[12,.09],[5,.16]]){c.lineWidth=lw;c.strokeStyle=`rgba(255,30,20,${a*beat*1.6})`;c.beginPath();path();c.stroke()}
  c.restore();
  c.lineWidth=1.5;c.strokeStyle=`rgba(255,54,40,${.35+.6*beat})`;c.beginPath();path();c.stroke();
  // ticks under the brow, and the suit's word
  c.fillStyle=`rgba(255,60,44,${.28+.4*beat})`;for(let i=-5;i<=5;i++){if(!i)continue;c.fillRect(cx+i*w*.03-.5,yT+3,1,i%2?4:7)}
  if(!H.mirror&&e>.9){c.font=`600 9px ${SF||'"Saira Semi Condensed",sans-serif'}`;c.textAlign='left';c.fillStyle=`rgba(255,${seen?120:70},${seen?100:54},${seen?.95:.6})`;c.fillText(seen?(alarm?'SEEN · ALARM':`SEEN · ${Math.ceil(left)} S`):'UNSEEN',cw+12,yT+15)}
  c.restore()}
for(const ST of gaSites()){const o=ST.def.hud;if(!o)continue;ST.def.hud=function(H,c,SF,near){try{if(H&&LR===H&&(sgVisorOn(H)||SGA._k>0)){sgVisorHud(H,c,SF);c.setTransform(DPR,0,0,DPR,0,0);c.textAlign='center'}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// the helmet is the mask: its edge is not drawn as well
{const o=stxMaskHud;stxMaskHud=function(H,c){if(sgVisorOn(H))return;return o.apply(this,arguments)}}
// ---- who is seen in it: co-op mates (the host knows each guest's armour), the pilots a guest is told of, a foe marked f.sgSuit
function sgDress(H){const B=H&&H.bd;if(!B)return;
  for(const f of B.foes||[])if(f.sgSuit&&f.n&&f.n.fig&&f.n.fig.L&&!f.n.stripped)sgWear(f.n.fig.L,true);
  if(!H.mirror){if(B.mates)for(const M of bdMates(B))if(M.nn&&M.nn.fig&&M.B)sgWear(M.nn.fig.L,M.B.arm==='ghost')}
  else if(H.cg&&H.cg.pl)for(const id in H.cg.pl){const n=H.cg.pl[id];if(n&&n.fig)sgWear(n.fig.L,!!n._sg)}}
for(const ST of gaSites()){const o=ST.def.post;if(!o)continue;ST.def.post=function(H){try{sgDress(H)}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const o=bdcSnap;bdcSnap=function(H,M){const out=o.apply(this,arguments);try{const B=H.bd,pl=[],fo=[];if(B.arm==='ghost')pl.push(NET.me);for(const m of bdMates(B))if(m!==M&&m.B&&m.B.arm==='ghost')pl.push(m.pid);
    (B.foes||[]).forEach((f,i)=>{if(f.sgSuit)fo.push(i)});if(pl.length||fo.length)out.sg=[pl,fo]}catch(e){}return out}}
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{const sg=m.sg||[[],[]];for(const id in H.cg.pl){const n=H.cg.pl[id];if(n)n._sg=sg[0].indexOf(id)>=0||sg[0].indexOf(+id)>=0}
    const F=H.bd&&H.bd.foes||[];for(let i=0;i<F.length;i++)if(F[i])F[i].sgSuit=sg[1].indexOf(i)>=0?1:0}catch(e){lrErr(e)}return r}}
// an outlaw with the Ghost trait wears one at home (the look alone: nothing about how they fight or see is changed)
{const o=olwVipPlace;olwVipPlace=function(H,C){const v=o.apply(this,arguments);try{if(v&&C&&C.tr==='Ghost')v.sgSuit=1}catch(e){}return v}}
function sgSet(on){SGA.on=!!on;return SGA.on}
