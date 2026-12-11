// ---- Helmets (graphics, 9 Dec 2026). The user: "The scifi helmets being used all look like diving bells", with pictures of
// angular, panelled helmets for inspiration (visors, faceplates, comm pods at the ears, vents, breathing grilles, paint).
// Every sealed helmet on foot (crew, guards, helmeted pilots, the Unbound's scrap helmets) is now built from plates that sit
// on an egg-shaped shell (longer front to back, a ridge over the crown) instead of a ball with a round window:
//  - plates follow the shell's curve (an outline wrapped onto the shell, with a lip of thickness so its edges catch the
//    light); the figure's smoothing rounds each plate's face and keeps its edges crisp
//  - the visor is shaped by the role: the crew's wide EVA visor with a work lamp, the pilot's angular goggle visor over a
//    breathing mask with a comm boom, the guard's sealed faceplate with a lit visor (a T, a slit with twin lenses, a chevron
//    or a split brow), every one with a brow ridge, cheek guards, a jaw with a breathing grille, comm pods at the ears and a
//    flared neck guard behind
//  - each power adds its own mark: Halcyon clean swept fins, Varkesh heavy horns and a thick jaw, Ostrova a tall crest and
//    round violet lenses, the Unbound mismatched scrap plates and a single big lens; the paint is the wearer's livery
// Looks only: where anyone stands, what they do and what they carry are unchanged. HELM.on switches it (helmSet(false)).
const HELM={on:true,
  // the shell: centre and radii (x across, y up, z ahead) in the head part's frame (the old ball was .175 x .18 x .175 at y .2)
  c:[0,.215,-.012],r:[.148,.168,.175],
  // the shell's squareness: 2 is an egg, higher is boxier (flatter face and sides, firmer corners)
  p:2.6};
try{if(/[?&]helmets=0/.test(location.search))HELM.on=false}catch(e){}
// switch at run time: the figures' meshes are cached by livery, so the cache is dropped
function helmSet(on){HELM.on=!!on;for(const k in MESH)if(k.slice(0,5)==='iwp3|')delete MESH[k];return HELM.on}
function hlWears(L){if(!L||L.style==='militia')return false;const r=L.role;return r==='crew'||r==='guard'||(r==='pilot'&&!(L.vi&1))||(L.style==='unbound'&&L.vi!==2)}
{const o=iwPart;iwPart=function(g,k,L,oo){if(!(HELM.on&&k==='head'&&hlWears(L)))return o.apply(this,arguments);
  const kit=typeof L.kit==='string'?L.kit.replace(/\|wl$/,''):L.kit;try{hlHead(g,L,oo,kit)}catch(e){lrErr(e);return o.apply(this,arguments)}}}
// a point on the shell, grown by `off`: ax 'f' front (u=x,v=y), 'b' back (u=x,v=y), 'l'/'r' sides (u=z,v=y), 't' top (u=x,v=z)
function hlOn(ax,u,v,off){const c=HELM.c,r=HELM.r,e=HELM.p,R=[r[0]+off,r[1]+off,r[2]+off],A=t=>Math.abs(t)**e,root=w=>Math.max(w,0)**(1/e);let x,y,z;
  if(ax==='f'||ax==='b'){x=u;y=v;z=c[2]+(ax==='f'?1:-1)*R[2]*root(1-A(x/R[0])-A((y-c[1])/R[1]))}
  else if(ax==='l'||ax==='r'){z=u;y=v;x=(ax==='l'?1:-1)*R[0]*root(1-A((z-c[2])/R[2])-A((y-c[1])/R[1]))}
  else{x=u;z=v;y=c[1]+R[1]*root(1-A(x/R[0])-A((z-c[2])/R[2]))}
  return[x,y,z]}
// the helmet's paint (the shell, a second tone, the trim, the dark, the lenses' light): shared with the suit below the neck
// (940_suits.js), so the two always read as one
// a shell lightened toward white, but never into a skin tone (a lightened orange or tan read as a bald head, and the suit in
// it as bare skin, 11 Dec 2026): it is lightened less until it clears
function hlSkinC(c){return c[0]>c[1]&&c[1]>c[2]&&c[0]-c[2]>.12&&c[0]-c[2]<.5&&c[0]>.4}
function hlLift(c,k){let o=mixC(c,[1,1,1],k);while(k>0&&hlSkinC(o)){k-=.05;o=mixC(c,[1,1,1],Math.max(0,k))}return o}
function hlTones(L){const r=L.role,st=L.style,vi=L.vi|0,D=L.D,C=L.C,
    hc=r==='guard'?scaleC(L.B,.9):L.mis?L.mis[(vi+4)%5]:hlLift(L.A,r==='crew'?.35:.15),
    h2=L.mis?L.mis[(vi+2)%5]:r==='guard'?mixC(L.A,hc,.55):mixC(hc,D,.3),h3=L.mis?L.mis[(vi+3)%5]:st==='varkesh'?mixC(hc,[.15,.13,.12],.45):mixC(hc,L.B,.5),DK=scaleC(D,.8),
    lens=st==='halcyon'?[.35,.95,.9]:st==='varkesh'?[1,.55,.18]:st==='ostrova'?[.72,.5,1]:st==='unbound'?[1,.6,.2]:mixC(C,[.4,.8,1],.5);
  return{hc,h2,h3,DK,lens}}
function hlHead(g,L,o,kit){const q=o?o.q:q0(),T={x:0,y:0,z:0},ox=o?o.x:0,oy=o?o.y:0,oz=o?o.z:0,
    at=(x,y,z,lq)=>{qRot(q,x,y,z,T);return g.set(ox+T.x,oy+T.y,oz+T.z,lq?qMul(q,lq,q0()):q)},
    hard=f=>f(),
    B=(x,y,z,w,h,d,col,em,lq)=>hard(()=>{const m=Math.min(w,h,d);if(m>=.03&&g.cbox)at(x,y,z,lq).cbox(w,h,d,col,em||0,Math.min(.008,m*.2));else at(x,y,z,lq).box(w,h,d,col,em||0)}),
    SP=(x,y,z,rx,ry,rz,col,em)=>{qRot(q,x,y,z,T);g.set(ox+T.x,oy+T.y,oz+T.z,q,rx,ry,rz).sphere(1,5,8,col,em||0)},
    CY=(x,y,z,r1,r2,h,n,col,em,lq)=>hard(()=>at(x,y,z,lq).cyl(r1,r2,h,n,col,em||0,true)),
    // a plate: an outline (u,v pairs, convex) wrapped onto the shell at `off`, `t` thick
    P=(ax,pts,off,t,col,em,lip)=>hard(()=>{g.set(ox,oy,oz,q);const n=pts.length,cu=pts.reduce((s,p)=>s+p[0],0)/n,cv=pts.reduce((s,p)=>s+p[1],0)/n,K=4,ring=[];
      for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];for(let s=0;s<K;s++){const f=s/K;ring.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}}
      const m=ring.length,cen=hlOn(ax,cu,cv,off-t*2),pt=(i,f,dd)=>hlOn(ax,cu+(ring[i%m][0]-cu)*f,cv+(ring[i%m][1]-cv)*f,off-dd);
      for(let i=0;i<m;i++){g.tri(pt(i,.001,0),pt(i,.34,0),pt(i+1,.34,0),col,em||0,cen);for(const[f0,f1]of[[.34,.67],[.67,1]]){g.quad(pt(i,f0,0),pt(i,f1,0),pt(i+1,f1,0),pt(i+1,f0,0),col,em||0,cen)}
        // the lip: the plate's edge, down to the shell
        g.quad(pt(i,1,0),pt(i+1,1,0),pt(i+1,1,t),pt(i,1,t),lip||scaleC(col,.82),0,hlOn(ax,cu,cv,off-t*.5))}}),
    // a strip of grille slats across a plate
    S=(ax,u0,u1,v0,v1,nn,off,col)=>{for(let i=0;i<nn;i++){const v=v0+(v1-v0)*(i+.5)/nn,h=Math.abs(v1-v0)/nn*.4;P(ax,[[u0,v-h],[u1,v-h],[u1,v+h],[u0,v+h]],off,.006,col)}};
  const r=L.role,st=L.style,vi=L.vi|0,D=L.D,C=L.C,V=L.V,MET=[.55,.57,.6],GL=scaleC(V,1.2),
    T5=hlTones(L),hc=T5.hc,h2=T5.h2,h3=T5.h3,DK=T5.DK,lens=T5.lens;
  // the neck seal and the shell (rings from the crown down, open under the jaw)
  B(0,.035,0,.14,.07,.14,D);
  {g.set(ox,oy,oz,q);const c=HELM.c,R=HELM.r,nl=12,nm=24,cen=[c[0],c[1],c[2]],th=i=>i/nl*Math.PI*.8,
      sp=(a,k)=>Math.sign(a)*Math.abs(a)**k,k2=2/HELM.p,pp=(t,p)=>[sp(Math.sin(t),k2)*sp(Math.cos(p),k2)*R[0],c[1]+sp(Math.cos(t),k2)*R[1],c[2]+sp(Math.sin(t),k2)*sp(Math.sin(p),k2)*R[2]];
    for(let i=0;i<nl;i++)for(let j=0;j<nm;j++){const p1=j/nm*TAU,p2=(j+1)/nm*TAU;g.quad(pp(th(i),p1),pp(th(i),p2),pp(th(i+1),p2),pp(th(i+1),p1),hc,0,cen)}}
  const c=HELM.c,zf=c[2]+HELM.r[2];
  // the crown: a raised spine front to back, panels either side of it
  P('t',[[-.026,-.15],[.026,-.15],[.03,.12],[0,.16],[-.03,.12]],.012,.012,h2);
  for(const sx of[-1,1])P('t',[[sx*.045,-.12],[sx*.075,-.12],[sx*.08,.05],[sx*.05,.08]],.006,.006,h3);
  // the back: a flared neck guard in three plates, a vent strip
  P('b',[[-.12,.05],[.12,.05],[.13,.1],[.1,.16],[-.1,.16],[-.13,.1]],.014,.014,h2);
  for(const sx of[-1,1])P('b',[[sx*.03,.17],[sx*.11,.17],[sx*.1,.25],[sx*.03,.27]],.008,.008,h3);
  S('b',-.07,.07,.075,.14,4,.02,DK);
  // the sides: cheek guards from temple to jaw, comm pods over the ears
  for(const[sx,ax]of[[1,'l'],[-1,'r']]){
    P(ax,[[.02,.06],[.13,.06],[.15,.12],[.11,.2],[.04,.2]],.014,.014,h2);
    P(ax,[[-.11,.13],[-.01,.13],[.0,.25],[-.07,.28],[-.13,.23]],.008,.008,h3);
    const px=sx*(HELM.r[0]+.012);
    const pod=st==='halcyon'?0:st==='varkesh'?1:st==='ostrova'?2:3;
    if(pod===1){B(px+sx*.012,.2,-.03,.035,.085,.085,DK);B(px+sx*.03,.2,-.03,.006,.05,.014,lens,.6)}
    else{CY(px+sx*.014,.2,-.03,.05,.044,.032,pod===0?12:6,DK,0,qAxis(0,0,1,Math.PI/2,q0()));CY(px+sx*.032,.2,-.03,.03,.03,.008,pod===0?12:6,MET,0,qAxis(0,0,1,Math.PI/2,q0()));CY(px+sx*.037,.2,-.03,.014,.014,.006,8,C,.7,qAxis(0,0,1,Math.PI/2,q0()))}
    // the faction's mark on the sides
    if(st==='halcyon')P(ax,[[.06,.24],[.08,.262],[-.14,.335],[-.155,.315]],.02,.012,mixC(hc,[1,1,1],.4));
    else if(st==='varkesh'){P(ax,[[.07,.24],[.02,.28],[-.19,.31],[-.11,.24]],.024,.024,h2);P(ax,[[-.02,.12],[.06,.1],[-.04,.07],[-.17,.12]],.026,.026,h3)}}
  // the face by role
  const brow=(y0,y1,w)=>P('f',[[-w,y0],[w,y0],[w*.9,y1],[0,y1+.012],[-w*.9,y1]],.018,.018,h2);
  const jaw=(w,y0,y1,stick)=>{P('f',[[-w,y1],[w,y1],[w*.75,y0+.01],[w*.35,y0-.012],[-w*.35,y0-.012],[-w*.75,y0+.01]],.022+stick,.02+stick,h2);S('f',-w*.45,w*.45,y0+.006,y1-.025,4,.026+stick,DK)};
  if(r==='crew'){
    // EVA: a wide wraparound visor, a work lamp and a breather at the jaw
    brow(.285,.31,.13);
    P('f',[[-.13,.15],[.13,.15],[.145,.22],[.12,.285],[-.12,.285],[-.145,.22]],.012,.01,V,.14,DK);
    P('f',[[-.1,.255],[-.02,.262],[-.05,.27],[-.11,.265]],.016,.004,GL,.4);
    jaw(.09,.06,.145,0);B(.13,.09,.1,.045,.05,.05,DK);CY(.15,.07,.12,.02,.02,.04,8,MET,0,qAxis(1,0,0,1.2,q0()));
    {const lp=hlOn('r',.06,.27,.03);B(lp[0],lp[1],lp[2],.04,.04,.06,DK);B(lp[0],lp[1],lp[2]+.031,.032,.03,.004,[1,.95,.8],1)}P('f',[[-.06,.296],[.06,.296],[.06,.304],[-.06,.304]],.034,.006,[.95,.72,.1],.2);
    if(kit==='zg'||st==='lair'){for(const sx of[-1,1])B(sx*.1,.33,-.12,.012,.14,.012,MET,0,qAxis(1,0,0,-.4,q0()))}}
  else if(r==='pilot'){
    // a flight helmet: an angular goggle visor over a breathing mask with a hose, a comm boom from the left pod
    brow(.275,.3,.12);
    P('f',[[-.13,.2],[-.04,.18],[0,.19],[.04,.18],[.13,.2],[.12,.265],[-.12,.265]],.014,.012,V,.16,DK);
    P('f',[[.03,.245],[.1,.25],[.09,.257],[.03,.255]],.018,.004,GL,.5);
    P('f',[[-.075,.07],[.075,.07],[.09,.13],[.045,.17],[-.045,.17],[-.09,.13]],.03,.03,h3);
    S('f',-.035,.035,.085,.13,3,.034,DK);CY(.06,.07,.1,.018,.018,.08,8,DK,0,qAxis(0,0,1,1.1,q0()));
    B(.135,.14,.08,.01,.01,.14,DK,0,qAxis(0,1,0,.5,q0()));B(.1,.12,.15,.022,.022,.022,DK);B(0,.32,.12,.03,.01,.05,C,.6)}
  else{
    // a sealed faceplate: the visor by variant, lit in the power's colour
    const w=st==='varkesh'?.14:.13;brow(st==='varkesh'?.27:.28,st==='varkesh'?.31:.305,w+.01);
    const lit=(pts,o2)=>P('f',pts,.014+(o2||0),.008,lens,.75,DK);
    const vv=st==='ostrova'?4:st==='unbound'?5:vi%4;
    if(vv===0){P('f',[[-.12,.215],[.12,.215],[.115,.255],[-.115,.255]],.012,.008,V,.1,DK);lit([[-.11,.226],[.11,.226],[.105,.24],[-.105,.24]]);P('f',[[-.026,.14],[.026,.14],[.03,.215],[-.03,.215]],.012,.008,V,.1,DK);lit([[-.01,.15],[.01,.15],[.01,.21],[-.01,.21]])}
    else if(vv===1){P('f',[[-.13,.205],[.13,.205],[.12,.235],[-.12,.235]],.012,.008,V,.1,DK);for(const sx of[-1,1])lit([[sx*.03,.21],[sx*.09,.21],[sx*.085,.229],[sx*.035,.229]],.002)}
    else if(vv===2){P('f',[[-.13,.25],[0,.2],[0,.235],[-.12,.275]],.012,.008,V,.1,DK);P('f',[[0,.2],[.13,.25],[.12,.275],[0,.235]],.012,.008,V,.1,DK);lit([[-.1,.248],[0,.218],[0,.228],[-.095,.258]]);lit([[0,.218],[.1,.248],[.095,.258],[0,.228]])}
    else if(vv===3){for(const sx of[-1,1]){P('f',[[sx*.015,.2],[sx*.125,.215],[sx*.12,.25],[sx*.02,.245]],.012,.008,V,.1,DK);lit([[sx*.03,.215],[sx*.11,.225],[sx*.105,.238],[sx*.03,.232]])}P('f',[[-.012,.18],[.012,.18],[.014,.3],[-.014,.3]],.024,.02,h2)}
    else if(vv===4){P('f',[[-.13,.2],[.13,.2],[.12,.255],[-.12,.255]],.012,.008,V,.1,DK);for(const sx of[-1,1]){CY(sx*.055,.228,zf-.012,.032,.03,.024,10,DK,0,qAxis(1,0,0,Math.PI/2,q0()));CY(sx*.055,.228,zf+.002,.022,.022,.006,10,lens,.8,qAxis(1,0,0,Math.PI/2,q0()))}
      P('t',[[-.012,-.17],[.012,-.17],[.012,.1],[0,.15],[-.012,.1]],.05,.05,h2)}
    else{P('f',[[-.13,.2],[.13,.2],[.12,.255],[-.12,.255]],.012,.008,h2);CY(-.045,.228,zf-.006,.045,.04,.03,8,DK,0,qAxis(1,0,0,Math.PI/2,q0()));CY(-.045,.228,zf+.012,.03,.03,.008,8,lens,.8,qAxis(1,0,0,Math.PI/2,q0()));CY(.06,.23,zf,.018,.018,.02,6,lens,.5,qAxis(1,0,0,Math.PI/2,q0()));B(.12,.33,.04,.05,.04,.06,DK);B(.12,.33,.072,.04,.03,.004,[1,.85,.5],.9)}
    jaw(st==='varkesh'?.11:.095,.055,.15,st==='varkesh'?.008:0);
    if(st==='halcyon')B(0,.295,zf-.01,.05,.008,.01,lens,.6)}
  // the Unbound: rivets and a patch
  if(L.mis){P('l',[[-.06,.22],[.04,.2],[.03,.28],[-.05,.29]],.02,.01,L.mis[(vi+1)%5]);for(let i=0;i<4;i++)B(-.14+i*.02,.28,.12-i*.01,.012,.012,.012,MET)}
  // what a kit adds to the head (the gate-weave's crest, an earpiece), except kits that drew their own helmet face
  if(kit&&kit!=='zg'&&kit!=='zgR'&&kit!=='rival'&&typeof IW_ART==='object'&&IW_ART.kit){const L2=Object.create(L);L2.kit=kit;IW_ART.kit('head',L2,B,SP)}}
