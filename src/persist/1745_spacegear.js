// ==== Spacer gear: suits and clothes built up to the helmets' detail (Matt, 15 Dec 2026; persistent test copy only)
// Matt, of a helmeted pilot in a hangar: "Helmet is good detail, clothes are still rough", then of the station crowd by the
// Gunsmith: "not very scifi, looks more like a beach going outfits". The suits (940_suits.js) were only paint on the bare
// body, and the Unbound's scrap suit gave the thighs and the shins different colours, the shins often a skin-like salvage
// tone, so a person read as shorts, bare shins and bare feet.
// Now every person on foot wears real gear, modelled like the helmets: pieces of plate, webbing and kit fitted to the body's
// own surface (a map of the body's radius round each bone, read from the figure itself) and fixed to that bone, so they move
// with the limb as the helmet moves with the head:
//  - everyone: proper boots (a shell over the foot, a thick ridged sole, a toe cap and heel counter, a shaft up the shin with
//    a rolled top and two buckled straps)
//  - every suit (crew, guards, pilots, the Unbound): a collar seal ring at the neck, a belt with a lit buckle and pouches,
//    gauntlet cuffs at the wrists, a wrist unit with a lit screen, a life-support pack on the back, knee pads
//  - flight suits (pilots): a slim pack with a status bar, a harness (shoulder straps, a chest strap and its lock), a chest
//    unit, a thigh pocket
//  - work suits (crew): a bigger pack with two air bottles, shoulder and knee pads, a tool belt, and the trade's kit: a
//    mechanic's thigh pockets, an engineer's meter on the chest, a loader's heavy harness, a miner's chest lamp
//  - armour (guards): chest and back plates, ribbed belly plates, two-layer pauldrons, bracers, thigh plates, knee caps,
//    shin guards, magazine pouches, lit seams
//  - scrap (the Unbound): odd pieces of each, every one a different salvage colour, none of them skin-toned
//  - civilians, bar staff, shopkeepers and officers: the boots and a comm band at the wrist; their short sleeves become a
//    thermal undersleeve, so no one walks a station in a T-shirt and bare arms
// The scrap suit's colours never come near skin tones (tan and peach tones are turned to dull salvage greys and browns;
// its true oranges, reds and teals stay).
// Looks only: nobody's place, act, route or collision changes. Gear is drawn within SPG.lod metres of you (boots a little
// further); beyond that people are drawn as before. SPG.on=false (or ?gear=0) puts everything back.
const SPG={on:true,lod:16,lodBoot:24,n:0,err:0,B:[],cache:{},ncache:0,
  DK:[.085,.09,.1],MET:[.34,.36,.4],RUB:[.06,.06,.065]};
try{if(/[?&]gear=0/.test(location.search))SPG.on=false}catch(e){}
const _spgD=Math.PI/180;
function spgN(a){const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}
function spgX(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function spgDot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
// a bone's bind position: the translation of its inverse bind matrix's inverse (column-major)
function spgInvT(m){const a=m[0],b=m[4],c=m[8],d=m[1],e=m[5],f=m[9],g=m[2],h=m[6],i=m[10],A=e*i-f*h,B=-(d*i-f*g),C=d*h-e*g,det=a*A+b*B+c*C||1,
    inv=[A/det,-(b*i-c*h)/det,(b*f-c*e)/det,B/det,(a*i-c*g)/det,-(a*f-c*d)/det,C/det,-(a*h-b*g)/det,(a*e-b*d)/det],t=[m[12],m[13],m[14]];
  return[-(inv[0]*t[0]+inv[1]*t[1]+inv[2]*t[2]),-(inv[3]*t[0]+inv[4]*t[1]+inv[5]*t[2]),-(inv[6]*t[0]+inv[7]*t[1]+inv[8]*t[2])]}
// ---- a body's data: its vertices (the parts a suit is drawn with), each vertex's main bone, the bones' bind positions
function spgBody(bd){const k=WKP.gl.B.indexOf(bd);if(SPG.B[k])return SPG.B[k];
  const b=bd.b,buf=WKP.buf,o0=WKP.o0,P=new Float32Array(buf,o0+b.P,b.nv*3),J=new Uint8Array(buf,o0+b.J,b.nv*4),Wt=new Uint8Array(buf,o0+b.Wt,b.nv*4),R=new Uint8Array(buf,o0+b.R,b.nv),I=new Uint16Array(buf,o0+b.I,b.ni);
  const use=new Uint8Array(b.nv);for(const pt of['body','pants','boots']){const r=b.parts[pt];if(!r)continue;for(let i=r[0];i<r[0]+r[1];i++)use[I[i]]=pt==='boots'?2:1}
  const dom=new Uint8Array(b.nv);for(let i=0;i<b.nv;i++){let m=-1,j=0;for(let q=0;q<4;q++)if(Wt[i*4+q]>m){m=Wt[i*4+q];j=J[i*4+q]}dom[i]=j}
  const N=WKP.H.bones,jp={};N.forEach((nm,i)=>{if(bd.ibm[i])jp[nm]=spgInvT(bd.ibm[i])});
  return SPG.B[k]={k,P,R,use,dom,jp,bi:nm=>N.indexOf(nm),seg:{}}}
// ---- a segment: an axis through a limb (or the torso) and the body's radius round it, by distance along the axis (1 cm
// steps) and angle (7.5 degrees), from the vertices the segment's bones move most. Angle 0 is the frame's `ref` direction.
const SPG_SEG={
  torso:B=>({a:B.jp.pelvis,b:B.jp.neck_01,ref:[0,0,1],bones:['pelvis','spine_01','spine_02','spine_03','neck_01','clavicle_l','clavicle_r'],t0:-.14,t1:.04,keep:(x,y,z)=>Math.abs(x)<.235}),
  uarm_l:B=>({a:B.jp.upperarm_l,b:B.jp.lowerarm_l,ref:[0,0,1],bones:['upperarm_l'],t0:-.07,t1:.03}),
  uarm_r:B=>({a:B.jp.upperarm_r,b:B.jp.lowerarm_r,ref:[0,0,1],bones:['upperarm_r'],t0:-.07,t1:.03}),
  farm_l:B=>({a:B.jp.lowerarm_l,b:B.jp.hand_l,ref:[0,0,1],bones:['lowerarm_l'],t0:-.05,t1:.03}),
  farm_r:B=>({a:B.jp.lowerarm_r,b:B.jp.hand_r,ref:[0,0,1],bones:['lowerarm_r'],t0:-.05,t1:.03}),
  thigh_l:B=>({a:B.jp.thigh_l,b:B.jp.calf_l,ref:[0,0,1],bones:['thigh_l'],t0:-.1,t1:.04}),
  thigh_r:B=>({a:B.jp.thigh_r,b:B.jp.calf_r,ref:[0,0,1],bones:['thigh_r'],t0:-.1,t1:.04}),
  calf_l:B=>({a:B.jp.calf_l,b:B.jp.foot_l,ref:[0,0,1],bones:['calf_l'],t0:-.06,t1:.03}),
  calf_r:B=>({a:B.jp.calf_r,b:B.jp.foot_r,ref:[0,0,1],bones:['calf_r'],t0:-.06,t1:.03}),
  foot_l:B=>spgFootSeg(B,'l'),foot_r:B=>spgFootSeg(B,'r')};
// the foot: a level axis from the heel to the toe through the middle of the foot, angle 0 up
function spgFootSeg(B,s){const f=B.jp['foot_'+s],bl=B.jp['ball_'+s],P=B.P,fi=B.bi('foot_'+s),bi=B.bi('ball_'+s);let z0=1e9,z1=-1e9,y0=1e9,x0=0,n=0;
  for(let i=0;i<B.dom.length;i++){if(!B.use[i]||(B.dom[i]!==fi&&B.dom[i]!==bi))continue;const y=P[i*3+1];if(y>f[1]+.03)continue;z0=Math.min(z0,P[i*3+2]);z1=Math.max(z1,P[i*3+2]);y0=Math.min(y0,y);x0+=P[i*3];n++}
  x0=n?x0/n:f[0];const hy=y0+(Math.min(f[1],bl[1]+.05)-y0)*.5;
  return{a:[x0,hy,z0],b:[x0,hy,z1],ref:[0,1,0],bones:['foot_'+s,'ball_'+s,'calf_'+s],t0:-.01,t1:.01,keep:(x,y,z)=>y<f[1]+.035,ball:spgDot([bl[0]-x0,bl[1]-hy,bl[2]-z0],[0,0,1])}}
function spgSeg(B,id){if(B.seg[id])return B.seg[id];const D=SPG_SEG[id](B),a=D.a,d=[D.b[0]-a[0],D.b[1]-a[1],D.b[2]-a[2]],L=Math.hypot(d[0],d[1],d[2]),ax=spgN(d);
  let u=D.ref,k=spgDot(u,ax);u=spgN([u[0]-ax[0]*k,u[1]-ax[1]*k,u[2]-ax[2]*k]);const v=spgX(ax,u);
  const dt=.01,t0=D.t0,t1=L+D.t1,NT=Math.ceil((t1-t0)/dt)+1,NA=48,G=new Float32Array(NT*NA),bs=new Set(D.bones.map(B.bi)),P=B.P;
  for(let i=0;i<B.dom.length;i++){if(!B.use[i]||!bs.has(B.dom[i]))continue;const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(D.keep&&!D.keep(x,y,z))continue;
    const q=[x-a[0],y-a[1],z-a[2]],t=spgDot(q,ax);if(t<t0||t>t1)continue;const r=[q[0]-ax[0]*t,q[1]-ax[1]*t,q[2]-ax[2]*t],rho=Math.hypot(r[0],r[1],r[2]);if(rho<1e-4)continue;
    const ang=Math.atan2(spgDot(r,v),spgDot(r,u)),it=clamp(Math.round((t-t0)/dt),0,NT-1),ia=((Math.round(ang/TAU*NA))%NA+NA)%NA;if(rho>G[it*NA+ia])G[it*NA+ia]=rho}
  // gaps: round each ring from its neighbours, then empty rings from the nearest full one
  for(let pass=0;pass<30;pass++){let gap=0;const T=G.slice();for(let it=0;it<NT;it++){let any=0;for(let ia=0;ia<NA;ia++)if(G[it*NA+ia]>0)any=1;if(!any)continue;
      for(let ia=0;ia<NA;ia++){if(G[it*NA+ia]>0)continue;gap++;let s=0,n=0;for(const da of[-1,1]){const w=G[it*NA+(ia+da+NA)%NA];if(w>0){s+=w;n++}}for(const de of[-1,1]){const j=it+de;if(j<0||j>=NT)continue;const w=G[j*NA+ia];if(w>0){s+=w;n++}}if(n)T[it*NA+ia]=s/n}}G.set(T);if(!gap)break}
  const full=it=>{for(let ia=0;ia<NA;ia++)if(G[it*NA+ia]>0)return true;return false};
  for(let it=0;it<NT;it++)if(!full(it)){let j=-1;for(let d=1;d<NT&&j<0;d++){if(it-d>=0&&full(it-d))j=it-d;else if(it+d<NT&&full(it+d))j=it+d}if(j>=0)for(let ia=0;ia<NA;ia++)G[it*NA+ia]=G[j*NA+ia]||.05;else for(let ia=0;ia<NA;ia++)G[it*NA+ia]=.05}
  // never sink: each cell the largest of its 3 x 3, then smoothed
  const Dl=new Float32Array(NT*NA);for(let it=0;it<NT;it++)for(let ia=0;ia<NA;ia++){let m=0;for(let de=-1;de<=1;de++){const j=it+de;if(j<0||j>=NT)continue;for(let da=-1;da<=1;da++)m=Math.max(m,G[j*NA+(ia+da+NA)%NA])}Dl[it*NA+ia]=m}
  for(let it=0;it<NT;it++)for(let ia=0;ia<NA;ia++){let s=0,n=0;for(let de=-1;de<=1;de++){const j=it+de;if(j<0||j>=NT)continue;for(let da=-1;da<=1;da++){s+=Dl[j*NA+(ia+da+NA)%NA];n++}}G[it*NA+ia]=Math.max(s/n,Dl[it*NA+ia]*.985)}
  return B.seg[id]={id,a,ax,u,v,L,t0,dt,NT,NA,G,ball:D.ball}}
// the radius at t (m along the axis) and angle a (radians)
function spgR(S,t,a){const u=clamp((t-S.t0)/S.dt,0,S.NT-1.001),it=Math.floor(u),ft=u-it,w=((a/TAU*S.NA)%S.NA+S.NA)%S.NA,ia=Math.floor(w),fa=w-ia,ib=(ia+1)%S.NA,G=S.G,NA=S.NA;
  return(G[it*NA+ia]*(1-fa)+G[it*NA+ib]*fa)*(1-ft)+(G[(it+1)*NA+ia]*(1-fa)+G[(it+1)*NA+ib]*fa)*ft}
function spgRmax(S,t0,t1,a0,a1){let m=0;for(let t=t0;t<=t1+1e-6;t+=.01)for(let a=a0;a<=a1+1e-6;a+=4*_spgD)m=Math.max(m,spgR(S,t,a));return m}
function spgPt(S,t,a,r){const c=Math.cos(a),s=Math.sin(a),A=S.a,X=S.ax,U=S.u,V=S.v;return[A[0]+X[0]*t+(U[0]*c+V[0]*s)*r,A[1]+X[1]*t+(U[1]*c+V[1]*s)*r,A[2]+X[2]*t+(U[2]*c+V[2]*s)*r]}
// the frame at (t, a): X round the limb, Y along it, Z out of it
function spgFrame(S,t,a){const c=Math.cos(a),s=Math.sin(a),U=S.u,V=S.v;return{X:[-U[0]*s+V[0]*c,-U[1]*s+V[1]*c,-U[2]*s+V[2]*c],Y:S.ax,Z:[U[0]*c+V[0]*s,U[1]*c+V[1]*s,U[2]*c+V[2]*s]}}
// place g's transform at (t, a), `out` metres off the surface (r: a fixed radius instead), moved by (dx, dy, dz) in the frame
function spgAt(g,S,t,a,out,dx,dy,dz,r,roll,tilt){const F=spgFrame(S,t,a),R=(r!=null?r:spgR(S,t,a))+out,p=spgPt(S,t,a,R),V3=a=>({x:a[0],y:a[1],z:a[2]});
  let q=qFromBasis(V3(F.X),V3(F.Y),V3(F.Z),q0());if(tilt)q=qMul(q,qAxis(1,0,0,tilt,q0()),q0());if(roll)q=qMul(q,qAxis(0,0,1,roll,q0()),q0());
  const o=qRot(q,dx||0,dy||0,dz||0,{x:0,y:0,z:0});return g.set(p[0]+o.x,p[1]+o.y,p[2]+o.z,q)}
// a box with chamfered edges (any size; GB.cbox keeps small boxes plain)
function spgBox(g,w,h,d,col,em,b){b=Math.min(b==null?.004:b,Math.min(w,h,d)*.3);if(b<.0015)return g.box0?g.box0(w,h,d,col,em):g.box(w,h,d,col,em);
  const x=w/2,y=h/2,z=d/2,c=[0,0,0],e=scaleC(col,.82);
  for(const s of[-1,1]){g.quad([s*x,-y+b,-z+b],[s*x,y-b,-z+b],[s*x,y-b,z-b],[s*x,-y+b,z-b],col,em,c);g.quad([-x+b,s*y,-z+b],[x-b,s*y,-z+b],[x-b,s*y,z-b],[-x+b,s*y,z-b],col,em,c);g.quad([-x+b,-y+b,s*z],[x-b,-y+b,s*z],[x-b,y-b,s*z],[-x+b,y-b,s*z],col,em,c)}
  for(const sx of[-1,1])for(const sy of[-1,1])g.quad([sx*x,sy*(y-b),-z+b],[sx*x,sy*(y-b),z-b],[sx*(x-b),sy*y,z-b],[sx*(x-b),sy*y,-z+b],e,em,c);
  for(const sx of[-1,1])for(const sz of[-1,1])g.quad([sx*x,-y+b,sz*(z-b)],[sx*x,y-b,sz*(z-b)],[sx*(x-b),y-b,sz*z],[sx*(x-b),-y+b,sz*z],e,em,c);
  for(const sy of[-1,1])for(const sz of[-1,1])g.quad([-x+b,sy*y,sz*(z-b)],[x-b,sy*y,sz*(z-b)],[x-b,sy*(y-b),sz*z],[-x+b,sy*(y-b),sz*z],e,em,c);
  for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1])g.tri([sx*x,sy*(y-b),sz*(z-b)],[sx*(x-b),sy*y,sz*(z-b)],[sx*(x-b),sy*(y-b),sz*z],e,em,c);return g}
// ---- a wrapped piece: a plate, band or pad that follows the body's surface over t0..t1 along the segment and a0..a1 round
// it (degrees; full turn if a1-a0>=360), `off` above the surface, `th` thick, its edges chamfered (`bev`: how much of the
// thickness the edge keeps). o.rt: read the radius at that t for the whole piece (a ring). o.ribs: raised ribs along t.
function spgWrap(g,S,o){g.T=null;const full=o.a[1]-o.a[0]>=359.9,a0=o.a[0]*_spgD,a1=(full?o.a[0]+360:o.a[1])*_spgD,t0=o.t[0],t1=o.t[1],off=o.off==null?.005:o.off,th=o.th==null?.01:o.th,
    nu=o.nu||Math.max(2,Math.ceil((t1-t0)/.02)),nv=o.nv||Math.max(2,Math.ceil((a1-a0)/(12*_spgD))),bev=o.bev==null?.45:o.bev,col=o.col,ec=o.ec||scaleC(col,.7),em=o.em||0,e=o.e==null?.006:o.e;
  // the parameters along t and round a, with a thin chamfer band at each open edge
  const us=[0];{const ef=Math.min(e/(t1-t0),.2);us.push(ef);for(let i=1;i<nu;i++)us.push(ef+(1-2*ef)*i/nu);us.push(1-ef,1)}
  const ws=[];if(full){for(let j=0;j<=nv;j++)ws.push(j/nv)}else{const R0=spgR(S,(t0+t1)/2,(a0+a1)/2)||.1,ef=Math.min(e/(R0*(a1-a0)),.2);ws.push(0,ef);for(let j=1;j<nv;j++)ws.push(ef+(1-2*ef)*j/nv);ws.push(1-ef,1)}
  const NU=us.length,NV=ws.length,O=[],I=[],ctr=[];
  for(let i=0;i<NU;i++){const t=t0+(t1-t0)*us[i],ui=i===0||i===NU-1;O.push([]);I.push([]);ctr.push(spgPt(S,t,0,0));
    for(let j=0;j<NV;j++){const a=a0+(a1-a0)*ws[j],wj=!full&&(j===0||j===NV-1),edge=ui||wj,r=(o.rt!=null?spgR(S,o.rt,a):spgR(S,t,a))+off;
      let h=th*(edge?bev:1);if(o.ribs&&!edge){const f=(t-t0)/o.ribs;h+=th*.35*(Math.abs(f-Math.round(f))<.18?1:0)}if(o.crown)h+=o.crown*Math.sin(Math.PI*ws[j])*Math.sin(Math.PI*us[i]);
      O[i].push(spgPt(S,t,a,r+h));I[i].push(spgPt(S,t,a,r))}}
  for(let i=0;i<NU-1;i++)for(let j=0;j<NV-1;j++){const edge=i===0||i===NU-2||(!full&&(j===0||j===NV-2)),C=edge?ec:(o.stripe&&o.stripe(i,j,NU,NV))||col;g.quad(O[i][j],O[i][j+1],O[i+1][j+1],O[i+1][j],C,o.emf?o.emf(i,j):em,ctr[i])}
  // the rims: the ends along t, and the sides round a (not on a full turn)
  const mid=spgPt(S,(t0+t1)/2,(a0+a1)/2,spgR(S,(t0+t1)/2,(a0+a1)/2)*.6),rimC=scaleC(ec,.85);
  for(const i of[0,NU-1])for(let j=0;j<NV-1;j++){const inn=spgPt(S,t0+(t1-t0)*(i?-1:2),a0+(a1-a0)*(ws[j]+ws[j+1])/2,0);g.quad(O[i][j],O[i][j+1],I[i][j+1],I[i][j],rimC,0,full?inn:mid)}
  if(!full)for(const j of[0,NV-1])for(let i=0;i<NU-1;i++){const t=t0+(t1-t0)*(us[i]+us[i+1])/2,inn=spgPt(S,t,(a0+a1)/2,spgR(S,t,(a0+a1)/2)*.5);g.quad(O[i][j],O[i+1][j],I[i+1][j],I[i][j],rimC,0,inn)}
  return g}
// a strap: a narrow band round the limb at t (full turn), w wide
function spgStrap(g,S,t,w,col,o){return spgWrap(g,S,Object.assign({t:[t-w/2,t+w/2],a:[0,360],off:.006,th:.006,col,nu:1,nv:24,bev:.6,e:.002},o||{}))}
// a buckle on a strap
function spgBuckle(g,S,t,a,col){spgAt(g,S,t,a,.013,0,0,0);spgBox(g,.022,.02,.008,col,0,.002);spgAt(g,S,t,a,.0175,0,0,0);g.box(.012,.006,.002,scaleC(col,.45),0)}
// ---- colours: never skin-like (the scrap suit's salvage could be orange-tan and read as bare legs)
function spgSkinish(c){if(!(c[0]>.28&&c[0]>c[1]&&c[1]>c[2]))return false;const g=c[1]/c[0],b=c[2]/Math.max(c[1],1e-3);return g>.52&&g<.9&&b>.55&&b<.93}
function spgDesk(c,k){if(!spgSkinish(c))return c;const l=(c[0]+c[1]+c[2])/3;return mixC(mixC(c,[l,l,l],.65),k?[.32,.28,.22]:[.2,.21,.22],.45)}
{const o=suTones;suTones=function(L){const T=o.apply(this,arguments);if(!SPG.on||!T)return T;try{if(L&&L.style==='unbound'||L&&L.mis){for(const k of['base','pan','trim','glove','boot','vest','pad'])if(T[k])T[k]=spgDesk(T[k],k==='boot')}}catch(e){}return T}}
// ---- what a person wears
function spgWho(L){if(!SPG.on||!L||L.style==='militia'||L.kit==='gateweave'||(typeof sgKit==='function'&&sgKit(L)))return null;
  if(typeof suWho==='function'&&suWho(L))return{suit:suKind(L),tr:SU_TR[L.trade]|0};
  if(L.kit)return null;return{suit:0,tr:0}}
const _spgC=c=>c.map(v=>(Math.round(v*40)/40).toFixed(3)).join(',');
// the palette of a person's gear
function spgPal(L,w){if(w.suit){const T=suTones(L),hl=hlTones(L);return{base:T.base,pan:T.pan,trim:T.trim,glow:T.glow,glove:T.glove,boot:T.boot,vest:T.vest,pad:T.pad,shell:hl.hc,h2:hl.h2,mis:L.mis?L.mis.map(c=>spgDesk(c)):null}}
  const sp=L._pp,boot=sp&&sp.boot||[.1,.1,.11],acc=sp&&sp.C||[.5,.45,.35];return{boot:mixC(boot,[.12,.12,.13],.35),strap:sp&&sp.belt||[.1,.1,.11],acc,glow:L.style==='halcyon'?[.35,.95,.9]:L.style==='varkesh'?[1,.55,.18]:L.style==='ostrova'?[.72,.5,1]:[.45,.8,1],off:sp&&sp.kind===5}}
// ---- the gear meshes of a body and an outfit: one mesh per bone, in the body's bind frame
function spgGear(bd,L,w){const B=spgBody(bd),pal=spgPal(L,w),seed=w.suit===4?(L.vi|0)+':'+(L.hs!=null?L.hs%7:0):'',key='spg|'+B.k+'|'+w.suit+'|'+w.tr+'|'+seed+'|'+Object.values(pal).map(c=>Array.isArray(c)&&typeof c[0]==='number'?_spgC(c):Array.isArray(c)?c.map(_spgC).join(';'):String(c)).join('|');
  if(SPG.cache[key])return SPG.cache[key];if(SPG.ncache>600){for(const k in SPG.cache)for(const b in SPG.cache[k])try{G.deleteBuffer(SPG.cache[k][b].buf)}catch(e){}SPG.cache={};SPG.ncache=0}
  const gs={},get=bn=>gs[bn]||(gs[bn]=new GB());try{spgBuild(B,get,w,pal,L)}catch(e){SPG.err++;if(SPG.err<4)console.warn('gear',e)}
  const out={};for(const bn in gs)if(gs[bn].d.length){const m=gs[bn].upload();m.bi=B.bi(bn);out[bn]=m}SPG.ncache++;return SPG.cache[key]=out}
// ---- the gear itself
function spgBuild(B,get,w,pal,L){const K=w.suit,DK=SPG.DK,MET=SPG.MET,RUB=SPG.RUB,sides=[['l',1],['r',-1]];
  const T=spgSeg(B,'torso'),NK=T.L;
  // boots, for everyone
  const bootC=pal.boot;
  for(const[s,m]of sides){const F=spgSeg(B,'foot_'+s),C=spgSeg(B,'calf_'+s),tb=F.ball,Lf=F.L,gf=get('foot_'+s),gb=get('ball_'+s),gc=get('calf_'+s),A=a=>a*m;
    // the shell (behind the ball on the foot, the toe on the ball), the sole round the bottom, a toe cap, a heel counter
    spgWrap(gf,F,{t:[-.004,tb+.004],a:[0,360],off:.006,th:.008,col:bootC,nv:20,nu:5,bev:.7});
    spgWrap(gb,F,{t:[tb-.004,Lf+.008],a:[0,360],off:.006,th:.008,col:bootC,nv:20,nu:3,bev:.7});
    const sole=scaleC(RUB,1),sole2=mixC(RUB,bootC,.25);
    spgWrap(gf,F,{t:[-.008,tb],a:[128,232],off:.011,th:.012,col:sole,ec:sole2,nv:6,nu:6,ribs:.022,bev:.8});
    spgWrap(gb,F,{t:[tb,Lf+.012],a:[124,236],off:.011,th:.012,col:sole,ec:sole2,nv:6,nu:3,ribs:.022,bev:.8});
    spgWrap(gb,F,{t:[Lf-.055,Lf+.012],a:[-80,80],off:.013,th:.008,col:K?pal.pan||scaleC(bootC,.8):scaleC(bootC,.75),nv:8,nu:3,crown:.004});
    spgWrap(gf,F,{t:[-.01,.055],a:[A(95),A(265)].sort((x,y)=>x-y),off:.013,th:.008,col:scaleC(bootC,.78),nv:8,nu:3});
    // the shaft up the shin: a rolled top and two buckled straps
    const Lc=C.L,top=Lc-(K?.2:.14);
    spgWrap(gc,C,{t:[top,Lc+.03],a:[0,360],off:.005,th:.009,col:bootC,nv:20,nu:4,bev:.6});
    spgStrap(gc,C,top+.008,.018,K?pal.trim||scaleC(bootC,1.3):scaleC(bootC,1.35),{off:.012,th:.008});
    const stC=K?scaleC(pal.pan||bootC,.8):scaleC(bootC,.6);
    for(const t of K?[top+.06,Lc-.035]:[Lc-.05]){spgStrap(gc,C,t,.016,stC,{off:.013,th:.005});spgBuckle(gc,C,t,A(-90)*_spgD,MET)}}
  const UA=s=>spgSeg(B,'uarm_'+s),FA=s=>spgSeg(B,'farm_'+s),TH=s=>spgSeg(B,'thigh_'+s),CA=s=>spgSeg(B,'calf_'+s);
  if(!K){// civilians and the like: a comm band on the left wrist (officers: a slim one on each)
    for(const[s,m]of pal.off?sides:[['l',1]]){const S=FA(s),g=get('lowerarm_'+s),Lw=S.L;spgStrap(g,S,Lw-.05,.03,DK,{off:.005,th:.007});spgAt(g,S,Lw-.05,-90*m*_spgD,.009,0,0,0);spgBox(g,.026,.034,.009,scaleC(DK,1.4),0,.002);spgAt(g,S,Lw-.05,-90*m*_spgD,.0136,0,0,0);g.box(.018,.022,.002,pal.glow,.9)}
    return}
  const P=pal,sc=K===4,mis=P.mis||[P.base,P.pan,P.trim,P.vest,P.pad],pick=i=>sc?spgDesk(mis[(i+(L.vi|0))%mis.length]):null,flight=K===2,work=K===1,arm=K===3;
  const gT=get('spine_03'),gP=get('pelvis'),plate=arm?P.pan:sc?pick(1):P.pan,webC=arm?scaleC(P.base,.8):sc?scaleC(pick(2),.6):mixC(P.pan,DK,.45);
  // the collar seal ring at the base of the neck
  spgWrap(gT,T,{t:[NK-.072,NK-.04],a:[0,360],rt:NK-.03,off:.012,th:.012,col:arm?P.pan:MET,ec:scaleC(MET,.6),nv:24,nu:2,bev:.5});
  if(flight||arm)spgWrap(gT,T,{t:[NK-.044,NK-.036],a:[-22,22],rt:NK-.03,off:.026,th:.003,col:P.glow,em:.6,nv:4,nu:1});
  // the belt: buckle with a lit line, pouches round the hips and back
  spgWrap(gP,T,{t:[.0,.05],a:[0,360],off:.008,th:.01,col:sc?scaleC(pick(3),.55):scaleC(DK,1.2),nv:28,nu:2,bev:.6});
  spgAt(gP,T,.025,0,.024,0,0,0);spgBox(gP,.075,.05,.014,MET,0,.003);spgAt(gP,T,.025,0,.0315,0,0,0);gP.box(.05,.006,.002,P.glow,.9);
  const pouch=(a,t,w0,h0,d0,c)=>{const r=spgRmax(T,t-h0/2,t+h0/2,(a-15)*_spgD,(a+15)*_spgD);spgAt(gP,T,t,a*_spgD,.012+d0/2,0,0,0,r);spgBox(gP,w0,h0,d0,c,0,.005);spgAt(gP,T,t+h0*.28,a*_spgD,.013+d0,0,0,0,r);spgBox(gP,w0*1.04,h0*.38,.008,scaleC(c,.75),0,.002)};
  if(flight){pouch(115,.01,.06,.06,.03,webC);pouch(-115,.01,.06,.06,.03,webC)}
  else if(arm){for(const a of[-38,-22,22,38])pouch(a,.005,.04,.07,.028,webC);pouch(150,.01,.07,.07,.04,webC);pouch(-150,.01,.07,.07,.04,webC)}
  else{pouch(120,.0,.075,.08,.04,webC);pouch(-120,.0,.075,.08,.04,webC);pouch(180,.01,.1,.065,.035,sc?scaleC(pick(4),.6):webC)}
  // the pack on the back
  {const t=NK*.66,pw=flight?.2:.25,ph=flight?.25:.31,pd=flight?.055:.085,tl=.2,tA=t+ph*.3,r=spgR(T,tA,Math.PI)+.002,pc=sc?pick(0):arm?scaleC(P.base,1.1):flight?mixC(P.pan,P.base,.35):scaleC(P.pan,1.05),o0=.006+pd/2,
      at=(dx,dy,dz)=>spgAt(gT,T,tA,Math.PI,o0,dx,dy-ph*.3,dz,r,0,tl);
    at(0,0,0);spgBox(gT,pw,ph,pd,pc,0,.012);
    at(0,ph*.2,pd/2+.004);spgBox(gT,pw*.82,ph*.32,.01,scaleC(pc,.7),0,.003);
    for(let i=0;i<4;i++){at(0,-ph*.12-i*.022,pd/2+.002);gT.box(pw*.6,.008,.006,DK,0)}
    at(0,-ph*.38,pd/2+.003);gT.box(pw*.5,.008,.003,P.glow,.9);
    if(!flight){for(const sd of[-1,1]){at(sd*pw*.27,0,pd/2+.04);gT.cyl(.034,.034,ph*.92,10,sc?pick(2+(sd>0?1:0)):work?mixC(P.trim,[.8,.8,.82],.3):scaleC(MET,1.1),0,true);
      at(sd*pw*.27,ph*.46+.012,pd/2+.04);gT.cyl(.012,.018,.024,8,MET,0,true)}}
    // shoulder straps over the top to the front
    for(const sd of[-1,1])spgWrap(gT,T,{t:[NK*.36,NK-.05],a:[sd*24-5,sd*24+5],off:.006,th:.006,col:webC,nv:2,nu:6})}
  // harness and chest kit
  const chs=NK*.62;
  if(flight||K===1&&w.tr===2||sc){for(const sd of[-1,1]){spgWrap(gT,T,{t:[.07,NK-.05],a:[sd*22-5,sd*22+5],off:.007,th:.007,col:webC,nv:2,nu:10})}
    spgWrap(gT,T,{t:[chs-.07,chs-.045],a:[-40,40],off:.009,th:.007,col:webC,nv:8,nu:1});
    spgAt(gT,T,chs-.057,0,.022,0,0,0);spgBox(gT,.05,.05,.016,MET,0,.004);spgAt(gT,T,chs-.057,0,.03,0,0,0);gT.cyl(.014,.014,.004,10,P.glow,.9,true);
    if(K===1){spgWrap(gT,T,{t:[.07,NK-.05],a:[-32,-12],off:.007,th:.009,col:webC,nv:3,nu:10});spgWrap(gT,T,{t:[.07,NK-.05],a:[12,32],off:.007,th:.009,col:webC,nv:3,nu:10})}}
  if(flight){spgAt(gT,T,chs+.025,32*_spgD,.016,0,0,0);spgBox(gT,.065,.05,.018,scaleC(DK,1.3),0,.004);spgAt(gT,T,chs+.025,32*_spgD,.026,0,0,0);gT.box(.045,.028,.002,P.glow,.75);
    for(let i=0;i<3;i++){spgAt(gT,T,chs+.025,-30*_spgD,.012,-.016+i*.016,0,0);gT.box(.01,.01,.006,i===1?P.glow:P.trim,i===1?.9:0)}}
  if(work){if(w.tr===1){spgAt(gT,T,chs,0,.02,0,0,0);spgBox(gT,.1,.065,.026,scaleC(DK,1.4),0,.005);spgAt(gT,T,chs,0,.034,-.02,0,0);gT.box(.04,.035,.002,P.glow,.8);for(let i=0;i<3;i++){spgAt(gT,T,chs-.01+i*.012,0,.034,.025,0,0);gT.box(.022,.005,.003,i?MET:P.trim,0)}}
    if(w.tr===3){spgAt(gT,T,chs+.02,-28*_spgD,.02,0,0,0);spgBox(gT,.06,.05,.03,scaleC(DK,1.4),0,.005);spgAt(gT,T,chs+.02,-28*_spgD,.036,0,0,0);gT.cyl(.02,.02,.006,12,[1,.95,.8],1,true)}
    if(w.tr===0){spgAt(gT,T,chs+.02,30*_spgD,.012,0,0,0);spgBox(gT,.06,.075,.02,webC,0,.004)}}
  if(arm||sc){const pc=sc?pick(3):plate;
    if(arm||(L.vi|0)%2===0)spgWrap(gT,T,{t:[NK*.36,NK*.84],a:sc?[-62,8]:[-64,64],off:.012,th:.02,col:pc,nv:10,nu:6,crown:.01,bev:.4});
    if(arm)spgWrap(gT,T,{t:[NK*.36,NK*.84],a:[116,244],off:.012,th:.016,col:pc,nv:10,nu:6,bev:.4});
    if(arm){for(let i=0;i<3;i++)spgWrap(gT,T,{t:[.12+i*.046,.155+i*.046],a:[-46,46],off:.01,th:.012,col:scaleC(pc,.9-.05*i),nv:8,nu:1,bev:.4});
      for(const sd of[-1,1])spgWrap(gT,T,{t:[NK*.45,NK*.78],a:[sd*40-1,sd*40+1],off:.034,th:.002,col:P.glow,em:.9,nv:1,nu:4})}}
  // the limbs
  for(const[s,m]of sides){const A=a=>a*m,Ua=UA(s),Fa=FA(s),Th=TH(s),Ca=CA(s),gu=get('upperarm_'+s),gl=get('lowerarm_'+s),gt=get('thigh_'+s),gc=get('calf_'+s),Lf=Fa.L,Lc=Ca.L,Lt=Th.L,Lu=Ua.L,cs=sc?pick(m>0?0:2):null;
    // gauntlet cuffs and the wrist unit (left)
    spgWrap(gl,Fa,{t:[Lf-.075,Lf-.005],a:[0,360],off:.006,th:.009,col:sc?scaleC(cs,.8):scaleC(P.glove,1.15),nv:20,nu:3,bev:.5});
    spgStrap(gl,Fa,Lf-.07,.008,P.trim,{off:.014,th:.003});
    if(m>0||arm){spgAt(gl,Fa,Lf-.12,A(-90)*_spgD,.012,0,0,0);spgBox(gl,.05,.07,.016,scaleC(DK,1.35),0,.004);spgAt(gl,Fa,Lf-.12,A(-90)*_spgD,.0205,0,0,0);gl.box(.036,.048,.002,P.glow,.8)}
    // knees and shoulders
    const knee=arm?{a:[-55,55],th:.024,c:plate}:flight?{a:[-45,45],th:.012,c:webC}:{a:[-60,60],th:.02,c:sc?cs:P.pad};
    if(!sc||m>0||(L.vi|0)%3===0)spgWrap(gc,Ca,{t:[-.05,.06],a:knee.a,off:.008,th:knee.th,col:knee.c,nv:8,nu:4,crown:.008,bev:.4});
    if(!flight){const sh=arm?{t:[-.06,.11],a:[-90-82,-90+82],th:.022}:{t:[-.04,.08],a:[-90-62,-90+62],th:.014};
      if(!sc||(m>0)===((L.vi|0)%2===0)){spgWrap(gu,Ua,{t:sh.t,a:[A(sh.a[0]),A(sh.a[1])].sort((x,y)=>x-y),off:.008,th:sh.th,col:sc?cs:arm?plate:P.pad,nv:10,nu:5,crown:.01,bev:.4});
        if(arm)spgWrap(gu,Ua,{t:[.07,.14],a:[A(-90-70),A(-90+70)].sort((x,y)=>x-y),off:.008,th:.016,col:scaleC(plate,.88),nv:8,nu:3,bev:.4})}}
    if(arm){spgWrap(gl,Fa,{t:[.05,Lf-.085],a:[A(-90-95),A(-90+95)].sort((x,y)=>x-y),off:.008,th:.014,col:plate,nv:10,nu:5,crown:.006,bev:.4});
      spgWrap(gt,Th,{t:[.07,Lt-.12],a:[-58,58],off:.009,th:.014,col:plate,nv:8,nu:6,crown:.006,bev:.4});
      spgWrap(gc,Ca,{t:[.08,Lc-.21],a:[-50,50],off:.012,th:.016,col:plate,nv:8,nu:6,crown:.006,bev:.4});
      spgWrap(gc,Ca,{t:[.1,Lc-.24],a:[-2,2],off:.03,th:.002,col:P.glow,em:.9,nv:1,nu:4})}
    if(sc&&m<0)spgWrap(gc,Ca,{t:[.08,Lc-.21],a:[-48,48],off:.012,th:.012,col:pick(4),nv:7,nu:5,bev:.4});
    if(sc&&m>0)for(const t of[.08,.16,Lt-.15])spgStrap(gt,Th,t,.022,scaleC(pick(1),.6),{off:.007,th:.005});
    // thigh pockets
    if(flight&&m>0||work&&w.tr===0||sc&&m<0){spgAt(gt,Th,Lt*.48,A(-80)*_spgD,.02,0,0,0);spgBox(gt,.085,.11,.03,webC,0,.006);spgAt(gt,Th,Lt*.48+.04,A(-80)*_spgD,.036,0,0,0);spgBox(gt,.088,.034,.006,scaleC(webC,.75),0,.002);
      spgStrap(gt,Th,Lt*.3,.02,scaleC(webC,.8),{off:.006,th:.005})}
    if(work&&w.tr===1)spgStrap(gt,Th,Lt*.55,.03,mixC(P.trim,[1,.95,.6],.5),{off:.006,th:.004,em:.25})}}
// ---- drawing: each person drawn by wpDraw (or a bridge crew) is noted as their palette is set, and the gear goes on after
let _spgIn=null,_spgList=[],_spgN=null,_spgH=null,_spgPose=null;const _spgL=new Float32Array(16);
{const o=wpChoose;wpChoose=function(n,F){_spgN=n;return o.apply(this,arguments)}}
{const o=wpPose;wpPose=function(bd){const S=o.apply(this,arguments);_spgPose={bd,S};return S}}
{const o=wpPal;wpPal=function(F){const r=o.apply(this,arguments);
  if(SPG.on&&_spgIn&&F&&F.L&&_spgPose)try{const n=_spgIn==='wp'?_spgN:null;let d=0;if(n&&_spgH&&n.x!=null)d=Math.hypot(n.x-_spgH.x,n.z-_spgH.z);
    if(d<SPG.lodBoot){const w=spgWho(F.L);if(w)_spgList.push({F,w,d,bd:_spgPose.bd,M:new Float32Array(_spgIn==='wp'?_wpMM:_brM),S:new Float32Array(_spgPose.S)})}}catch(e){SPG.err++}
  return r}}
// the 940 shells the gear replaces (the loose jacket, the vest, the pads and the knee patches) are left off a suit
{const o=wpParts;wpParts=function(L){const p=o.apply(this,arguments);if(!SPG.on)return p;try{const w=spgWho(L);if(w&&w.suit)return p.filter(x=>x!=='jacket'&&x!=='vest'&&x!=='pads'&&x!=='knees')}catch(e){}return p}}
function spgDrawList(){const Ls=_spgList;_spgList=[];SPG.n=0;if(!Ls.length)return;if(PM.u.uTx)G.uniform4f(PM.u.uTx,0,0,0,0);
  for(const e of Ls)try{const gear=spgGear(e.bd,e.F.L,e.w),boot=e.d>SPG.lod;for(const bn in gear){if(boot&&!/^(foot|ball|calf)/.test(bn))continue;const m=gear[bn];if(m.bi<0)continue;wpM(_spgL,e.M,e.S.subarray(m.bi*16,m.bi*16+16));drawMesh(m,_spgL,e.F.tint||ONE3)}SPG.n++}catch(er){SPG.err++;if(SPG.err<4)console.warn('gear draw',er)}}
{const o=wpDraw;wpDraw=function(H){_spgIn='wp';_spgH=H;_spgList=[];try{return o.apply(this,arguments)}finally{_spgIn=null;_spgN=null;_spgPose=null;try{spgDrawList()}catch(e){}}}}
{const o=brCrewDraw;brCrewDraw=function(){_spgIn='br';_spgH=null;_spgList=[];try{return o.apply(this,arguments)}finally{_spgIn=null;_spgPose=null;try{spgDrawList()}catch(e){}}}}
function spgSet(on){SPG.on=!!on;SPG.cache={};SPG.ncache=0;return SPG.on}
// ---- short sleeves become a thermal undersleeve (1691's T-shirt, apron and vest showed bare forearms)
SPG.sleeve=[.16,.17,.2];
{const o=wpInit;wpInit=function(){if(WKP.gl)return WKP.gl;const p0=program;
  program=function(vs,fs,at){try{if(SPG.on&&typeof fs==='string'&&fs.indexOf('ppPaint')>=0){
      fs=fs.replace('else if(suR(2.)&&p.y<kne+.05){A=s>.5?T:B;}','').replace('if(tee&&ax>elb-.1)return K;','if(tee&&ax>elb-.1)return vec3('+SPG.sleeve.join(',')+')*(.9+.1*step(.5,fract(ax*60.)));')
        .replace('if((apr||ven)&&ax>elb+.02)return K;','if((apr||ven)&&ax>elb+.02)return vec3('+SPG.sleeve.join(',')+')*(.9+.1*step(.5,fract(ax*60.)));')
        .replace('if(dun&&ax>elb+.02&&v>.5)return K;','if(dun&&ax>elb+.02&&v>.5)return vec3('+SPG.sleeve.join(',')+')*(.9+.1*step(.5,fract(ax*60.)));')}}catch(e){}
    return p0(vs,fs,at)};
  try{return o.apply(this,arguments)}finally{program=p0}}}
