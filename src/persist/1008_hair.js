// ==== Hairstyles for everyone without a helmet (Matt, 11 Dec 2026; the persistent test copy only: normal galaxies are retired)
// Matt sent reference sheets of low-poly hair (bobs, short men's cuts, braids, ponytails, buns, spiky, long and swept styles):
// "please fix all the people that aren't wearing helmets with their own unique styles when possible". The skinned people
// (895_walkpeople.js) all wore one of two hair shells cut from the body (tools/people.py: 'hair', 'hairlong'), in one of four
// colours. Now every bare head (a walk-around person, a drinker with the helmet off, a bare-headed pilot, the bridge crew)
// wears a hairstyle of its own: a low-poly mesh built here from the head it sits on, fixed to the head bone like the helmet.
//  - who: a seed from the person's identity (a named pilot by name, so the same pilot has the same hair in every place; a
//    person of a place by the place's seed and their slot, as iwCast picks their role, so they look the same on every visit;
//    the bridge crew by ship and seat). The seed picks the style family, its variant (fringe, part side, length, volume, a
//    jitter of the strands), the colour (natural shades, now and then grey, sometimes dyed where the style allows it) and a
//    small shift of shade, so no two people in a room match.
//  - the families (HAIR.st): buzz, crew, side part, quiff, spiky, mohawk, undercut, pixie, swept fringe, bob, lob, shoulder
//    length, long, ponytail, bun or top knot, one braid, two braids, space buns, curls, bald. Each body has its own weights
//    (HAIR.w: the broader body more short cuts, the slighter more long styles; either can wear any).
//  - how a style is built (hrBuild): the scalp is read from the body's head (a map of the skull's radius by direction, a little
//    dilated so hair never sinks into skin). Hair is a shell of 40 columns (in strand clumps of 3 or 4, thickest at each crest) round the head, each a profile from the crown down to
//    where that column ends: the hairline over the face (or a fringe: straight, swept to one side, or parted to frame the face),
//    over the ears, at the nape, or for longer styles a fall that hangs straight from the widest point of the head, cut in uneven
//    tips. The shell has an inside layer (hugging the scalp, darker) joined to the outside at the tips, so a fall has thickness.
//    Ponytails, braids, buns, spikes and mohawk fins are added on top. Flat-shaded faces with streaks of shade, as the
//    references' low-poly hair.
//  - no clipping (HAIR.margin): nothing goes inside the head, and below the skull every point is pushed out of the body (the
//    neck, collar, jacket, vest and shoulder pads, read from the body itself; the arms left out) by a margin that leaves room for
//    the head to turn. Hair at the sides stops at the neck, above the shoulders (the body is read within HAIR.bodyX of the middle:
//    the neck, the collar, the chest and the back); only the back may fall further, down the back.
// HAIR.on false puts the old hair shells back.
const HAIR={on:true,na:40,margin:.024,bodyX:.16,
  // style families and their weights for the two bodies [broader, slighter]
  w:{buzz:[10,3],crew:[13,4],part:[12,5],quiff:[8,2],spiky:[7,3],mohawk:[3,2],under:[6,2],pixie:[1,6],sweep:[7,7],bob:[2,10],lob:[3,8],
    shoulder:[5,9],long:[3,8],pony:[5,10],bun:[5,7],braid:[2,7],braids:[1,5],spacebuns:[0,3],curls:[5,5],bald:[6,0]},
  // natural shades (weights), grey, and dyes
  nat:[[[.07,.06,.055],9],[[.16,.11,.08],10],[[.28,.18,.11],10],[[.42,.27,.15],7],[[.5,.24,.12],4],[[.66,.33,.14],3],[[.6,.46,.27],5],[[.8,.66,.42],5],[[.9,.82,.62],2],[[.36,.3,.26],3]],
  grey:[[.55,.55,.56],[.72,.72,.74],[.86,.86,.88]],
  dye:[[.15,.55,.6],[.45,.25,.7],[.8,.3,.5],[.2,.35,.8],[.25,.6,.3],[.85,.2,.2],[.9,.75,.3]],
  // the share of dyed hair by the place's style (the rest: natural, a tenth of it grey)
  dyeK:{unbound:.35,freeport:.18,company:.1,lair:.25,halcyon:.06,varkesh:.03,ostrova:.08,ally:.08,under:.1},
  cache:{},hd:[]};
// ---- a small seeded random
function hrRng(s){s=s>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hrPick(r,list){let T=0;for(const x of list)T+=x[1];let u=r()*T;for(const x of list){u-=x[1];if(u<=0)return x[0]}return list[list.length-1][0]}
// ---- the head a style sits on (bind pose, the body's own frame: +x the person's left, +y up, +z ahead)
function hrHead(bd){const b=bd.b,k=WKP.H.bodies.indexOf(b);if(HAIR.hd[k])return HAIR.hd[k];
  const buf=WKP.buf,o0=WKP.o0,P=new Float32Array(buf,o0+b.P,b.nv*3),J=new Uint8Array(buf,o0+b.J,b.nv*4),R=new Uint8Array(buf,o0+b.R,b.nv),B=WKP.H.bones,hi=B.indexOf('Head');
  const arm=new Set(B.map((n,i)=>/^(upperarm|lowerarm|hand|thumb|index|middle|ring|pinky)/.test(n)?i:-1).filter(i=>i>=0));
  let y0=1e9,y1=-1e9,z0=1e9,z1=-1e9,et=-1e9,cb=-1e9;
  for(let i=0;i<b.nv;i++){const r=R[i],y=P[i*3+1],z=P[i*3+2];if(J[i*4]===hi&&r===0){y0=Math.min(y0,y);y1=Math.max(y1,y);z0=Math.min(z0,z);z1=Math.max(z1,z)}if(J[i*4]===hi&&r===7)et=Math.max(et,y)}
  const c=[0,y0+.55*(y1-y0),(z0+z1)/2-.01];
  for(let i=0;i<b.nv;i++)if(R[i]===6&&P[i*3+2]<c[2]-.04)cb=Math.max(cb,P[i*3+1]);
  // the skull: the largest radius from c in each direction (azimuth 36 x elevation 19), gaps filled, never under the mean of its neighbours, plus 2 mm
  const NA=36,NE=19,S=new Float32Array(NA*NE);
  for(let i=0;i<b.nv;i++){if(J[i*4]!==hi||R[i]!==0)continue;const dx=P[i*3]-c[0],dy=P[i*3+1]-c[1],dz=P[i*3+2]-c[2],r=Math.hypot(dx,dy,dz);if(r<1e-4)continue;
    const a=Math.atan2(dx,dz),e=Math.asin(clamp(dy/r,-1,1)),ia=((Math.round((a+Math.PI)/TAU*NA))%NA+NA)%NA,ie=clamp(Math.round((e+Math.PI/2)/Math.PI*(NE-1)),0,NE-1);if(r>S[ie*NA+ia])S[ie*NA+ia]=r}
  for(let pass=0;pass<40;pass++){let gap=0;const T=S.slice();for(let ie=0;ie<NE;ie++)for(let ia=0;ia<NA;ia++){if(S[ie*NA+ia]>0)continue;gap++;let s=0,n=0;for(const[da,de]of[[1,0],[-1,0],[0,1],[0,-1]]){const je=ie+de;if(je<0||je>=NE)continue;const v=S[je*NA+(ia+da+NA)%NA];if(v>0){s+=v;n++}}if(n)T[ie*NA+ia]=s/n}S.set(T);if(!gap)break}
  const D=new Float32Array(NA*NE);for(let ie=0;ie<NE;ie++)for(let ia=0;ia<NA;ia++){let m=0,n=0;for(const[da,de]of[[1,0],[-1,0],[0,1],[0,-1]]){const je=ie+de;if(je<0||je>=NE)continue;m+=S[je*NA+(ia+da+NA)%NA];n++}D[ie*NA+ia]=(Math.max(S[ie*NA+ia],n?m/n:0)||.1)+.002}
  // the body round the neck and shoulders (no arms): the largest horizontal distance from the head's axis by azimuth and height
  const BY0=y1-.75,NY=80,BR=new Float32Array(NA*NY);let sh=-1e9;
  for(let i=0;i<b.nv;i++){const j=J[i*4],r=R[i];if(j===hi||r===8||arm.has(j))continue;const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(Math.abs(x)>HAIR.bodyX||y<BY0||y>y1)continue;
    const dx=x-c[0],dz=z-c[2],a=Math.atan2(dx,dz),ia=((Math.round((a+Math.PI)/TAU*NA))%NA+NA)%NA,iy=clamp(Math.floor((y-BY0)/.01),0,NY-1),rh=Math.hypot(dx,dz);if(rh>BR[iy*NA+ia])BR[iy*NA+ia]=rh;
    if(Math.abs(x)>.1&&Math.abs(x)<.2&&y<y0)sh=Math.max(sh,y)}
  const hd=HAIR.hd[k]={c,y0,y1,z0,z1,et:et>-1e8?et:c[1]+.02,nape:Math.max(cb>-1e8?cb+.03:y0+.02,y0+.01),sh:sh>-1e8?sh:y0-.08,NA,NE,D,BY0,NY,BR};
  return hd}
// the skull's radius toward azimuth a, elevation e (radians), bilinear on the dilated map
function hrSk(hd,a,e){const NA=hd.NA,NE=hd.NE,u=((a+Math.PI)/TAU*NA%NA+NA)%NA,v=clamp((e+Math.PI/2)/Math.PI*(NE-1),0,NE-1),i0=Math.floor(u),j0=Math.min(Math.floor(v),NE-2),fu=u-i0,fv=v-j0,i1=(i0+1)%NA,D=hd.D;
  return(D[j0*NA+i0]*(1-fu)+D[j0*NA+i1]*fu)*(1-fv)+(D[(j0+1)*NA+i0]*(1-fu)+D[(j0+1)*NA+i1]*fu)*fv}
// the body's reach from the head's axis toward azimuth a at height y (the cells round it), 0 above the shoulders' reach
function hrBody(hd,a,y){const NA=hd.NA,ia=Math.round(((a+Math.PI)/TAU*NA%NA+NA)%NA)%NA,iy=Math.floor((y-hd.BY0)/.01);let m=0;
  for(let dy=-2;dy<=2;dy++){const j=iy+dy;if(j<0||j>=hd.NY)continue;for(let da=-1;da<=1;da++)m=Math.max(m,hd.BR[j*NA+(ia+da+NA)%NA])}return m}
// ---- a person's style: family, variant, colour (from the seed)
function hrSpec(seed,bk,L){const r=hrRng(seed),list=[];for(const k in HAIR.w)list.push([k,HAIR.w[k][bk]]);
  const st=hrPick(r,list),sp={st,v:Math.floor(r()*3),len:Math.floor(r()*3),side:r()<.5?-1:1,j:Math.floor(r()*8),vol:Math.floor(r()*3)};
  const dk=(HAIR.dyeK[L&&L.style]||.08)*(st==='mohawk'||st==='spiky'||st==='under'||st==='spacebuns'?2.2:st==='bald'?0:1),u=r();
  let col=u<dk?HAIR.dye[Math.floor(r()*HAIR.dye.length)]:r()<.1?HAIR.grey[Math.floor(r()*3)]:hrPick(r,HAIR.nat);const sh=.9+.2*r();
  sp.col=[col[0]*sh,col[1]*sh,col[2]*sh];return sp}
// the seed of a person
function hrSeed(n,F){const L=F&&F.L;if(L&&L.hs!=null)return L.hs;if(n&&n.name)return prHash('hair:'+n.name);return prHash('hair'+(L?L.style+L.role+L.vi:'')+((F&&F.ph)||0)+((n&&n.room)||''))}
// ---- the mesh of a style on a body
function hrMesh(bd,sp){const bk=WKP.gl.B.indexOf(bd),key='hr|'+bk+'|'+sp.st+'|'+sp.v+sp.len+sp.side+sp.j+sp.vol;if(MESH[key])return MESH[key];
  const g=new GB();try{hrBuild(g,hrHead(bd),sp)}catch(e){console.warn('hair',sp.st,e)}MESH[key]=g.d.length?g.upload():null;return MESH[key]}
const _hrSm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
// the hairline (y) round the head: A the azimuth's size in degrees (0 ahead, 180 behind)
function hrLine(hd,A){const T=[[0,hd.et+.055],[28,hd.et+.05],[50,hd.et+.032],[72,hd.et+.022],[100,hd.et+.012],[128,hd.nape+.03],[180,hd.nape]];
  for(let i=1;i<T.length;i++)if(A<=T[i][0]){const f=(A-T[i-1][0])/(T[i][0]-T[i-1][0]);return T[i-1][1]+(T[i][1]-T[i-1][1])*_hrSm(f)}return hd.nape}
function hrBuild(g,hd,sp){const st=sp.st,NA=HAIR.na,r=hrRng(prHash('hrj'+st+sp.j+sp.v)),c=hd.c,et=hd.et,M=HAIR.margin,side=sp.side,vol=.85+.15*sp.vol;
  if(st==='bald')return;
  const short={buzz:1,crew:1,part:1,quiff:1,spiky:1,mohawk:1,under:1,pixie:1,curls:sp.len===0,pony:1,bun:1,braid:1,braids:1,spacebuns:1}[st];
  // the length of a fall (y at its tips): at the sides never below the shoulders' clearance, down the back further
  const sideMin=hd.y0-.012,jaw=hd.y0+.012;
  const fallY={sweep:[et-.03,jaw,jaw-.02][sp.len],bob:[jaw+.01,jaw-.015,jaw-.035][sp.len],lob:[jaw-.035,jaw-.055,sideMin][sp.len],shoulder:[sideMin,sideMin,sideMin][sp.len],long:[sideMin,sideMin,sideMin][sp.len],curls:[0,jaw,jaw-.03][sp.len]}[st];
  const backY={long:[hd.sh-.08,hd.sh-.14,hd.sh-.2][sp.len],shoulder:[hd.sh-.02,hd.sh-.05,hd.sh-.07][sp.len]}[st];
  // the fringe: none (hairline), straight bangs, swept to one side, parted to frame the face
  const fr={bob:['bang','part','bang'],lob:['part','sweep','bang'],shoulder:['part','sweep','bang'],long:['part','sweep','bang'],sweep:['sweep','sweep','sweep'],pixie:['sweep','bang','sweep'],crew:[0,0,'bang'],part:[0,0,0],curls:[0,'bang','part']}[st];const frT=fr?fr[sp.v]:0;
  // the thickness at the crown and at the sides (m)
  const TH={buzz:[.006,.004],crew:[.02,.009],part:[.026,.012],quiff:[.024,.008],spiky:[.016,.008],mohawk:[.004,.003],under:[.028,.004],pixie:[.024,.008],sweep:[.03,.016],bob:[.026,.016],lob:[.026,.016],
    shoulder:[.024,.015],long:[.024,.015],pony:[.01,.008],bun:[.01,.008],braid:[.01,.008],braids:[.01,.008],spacebuns:[.01,.008],curls:[.05,.042]}[st];
  const thF=(a,e,j)=>{const A=Math.abs(a)*180/Math.PI,ed=e*180/Math.PI,up=_hrSm((ed+10)/80);let t=(TH[1]+(TH[0]-TH[1])*up)*vol;
    if(st==='quiff')t+=.035*Math.exp(-(A*A)/(2*28*28))*_hrSm((ed-25)/30)*vol;
    if(st==='part'||st==='sweep'||st==='under'||st==='pixie'){const s=Math.sin(a)*side;t*=1+.35*s*up;if(st!=='part')t+=.012*Math.exp(-(A*A)/(2*35*35))*up}
    if(st==='under')t=.004+(t-.004)*_hrSm((ed-5)/30);
    if(st==='curls'||st==='spiky')t+=(r()-.5)*.012;else t*=.74+.3*j.cl+.06*j.jit;return Math.max(t,.003)};
  // where each column ends, and whether it falls
  const CL=[];{let k=0;while(k<NA){const w=3+Math.floor(r()*2);for(let i=0;i<w&&k<NA;i++,k++)CL.push(Math.sin((i+.5)/w*Math.PI))}}
  const cols=[];for(let k=0;k<NA;k++){const cl=CL[k];const a=-Math.PI+(k+.5)/NA*TAU,am=a*side,A=Math.abs(a)*180/Math.PI;let y=hrLine(hd,A),fall=false;
    if(st==='buzz'||st==='crew'||st==='quiff'||st==='spiky'||st==='mohawk'||st==='under')y+=A>100?.008:.003;
    if(st!=='buzz'&&st!=='mohawk'&&A<60)y+=.009*(1-cl);
    if(frT&&A<55){const w=_hrSm((55-A)/18),yf=frT==='bang'?et+.014:frT==='sweep'?et+.012+.05*_hrSm((am*180/Math.PI+40)/80):et+.065-.055*_hrSm(A/35);y=y+(Math.min(y,yf)-y)*w}
    if(fallY!==undefined&&fallY!==0&&A>=52){const w=_hrSm((A-52)/18);let yt=Math.max(fallY,sideMin*(A<125?1:0));if(backY!==undefined&&A>125)yt=Math.min(yt,backY+(sideMin-backY)*(1-_hrSm((A-125)/30)));
      yt-=.03*cl+r()*.012;y=y+(yt-y)*w;fall=w>.05&&yt<hd.y0+.06}
    cols.push({a,y,fall,jit:r(),k,cl:CL[k]})}
  // each column: the inside (on the scalp) and the outside, as profiles (rho from the head's axis, y), resampled to nr+1 rings
  const NR=fallY?14:10,O=[],I=[];
  for(const C of cols){const a=C.a,sa=Math.sin(a),ca=Math.cos(a),pts=[];let rmax=0,ev=0;
    for(let ed=90;ed>=-86;ed-=4){const e=ed*Math.PI/180,R0=hrSk(hd,a,e)+.003,rho=R0*Math.cos(e),y=c[1]+R0*Math.sin(e);
      if(C.fall&&ed<10&&rho<rmax-.002)break;rmax=Math.max(rmax,rho);pts.push([rho,y,e]);ev=e;if(!C.fall&&y<C.y-.03)break}
    if(C.fall||pts[pts.length-1][1]>C.y-.01){const l=pts[pts.length-1];for(let y=l[1]-.02;y>C.y-.06;y-=.02)pts.push([C.fall?rmax:l[0],y,ev])}
    // out of the body below the skull, and a fall never tucks back in
    // a fall at the sides stops where it would meet the shoulder (rather than be pushed out over it); only the back lies on the body
    const Ad=Math.abs(a)*180/Math.PI;if(C.fall&&(Ad<150||backY===undefined))for(const p of pts){if(p[1]>=c[1]||p[1]<C.y)continue;const b=hrBody(hd,a,p[1]);if(b+M>p[0]+.012){C.y=Math.min(p[1]+.012,c[1]-.02);break}}
    let rm=0;for(const p of pts){if(p[1]<hd.y1-.06){const b=hrBody(hd,a,p[1]);if(b>0)p[0]=Math.max(p[0],b+M*.6)}if(C.fall&&p[1]<c[1]){p[0]=Math.max(p[0],rm)}rm=Math.max(rm,p[0])}
    // the outside: each point out along the profile's normal by the thickness; then out of the body by the full margin
    const out=pts.map((p,i)=>{const q=pts[Math.max(0,i-1)],s=pts[Math.min(pts.length-1,i+1)];let nx=-(s[1]-q[1]),ny=s[0]-q[0];const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;if(nx<0&&p[1]<c[1]){nx=-nx;ny=-ny}if(i===0){nx=0;ny=1}
      const t=thF(a,p[2],C);return[p[0]+nx*t,p[1]+ny*t]});
    let om=0;for(let i=0;i<out.length;i++){const p=out[i];if(p[1]<hd.y1-.06){const b=hrBody(hd,a,p[1]);if(b>0)p[0]=Math.max(p[0],b+M)}p[0]=Math.max(p[0],pts[i][0]+.006);if(C.fall&&p[1]<c[1])p[0]=Math.max(p[0],om);om=Math.max(om,p[0])}
    // resample both by the inside's length down to the column's end
    const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
    let Lend=cum[cum.length-1];for(let i=1;i<pts.length;i++)if(pts[i][1]<=C.y){const f=(pts[i-1][1]-C.y)/Math.max(1e-6,pts[i-1][1]-pts[i][1]);Lend=cum[i-1]+(cum[i]-cum[i-1])*f;break}
    const at=(arr,s)=>{let i=1;while(i<cum.length-1&&cum[i]<s)i++;const f=clamp((s-cum[i-1])/Math.max(1e-6,cum[i]-cum[i-1]),0,1);return[arr[i-1][0]+(arr[i][0]-arr[i-1][0])*f,arr[i-1][1]+(arr[i][1]-arr[i-1][1])*f]};
    const oc=[],ic=[];for(let j=0;j<=NR;j++){const s=Lend*j/NR,pi=at(pts,s);let po=at(out,s);if(j>=NR-1){const k2=j===NR?(C.fall?.4:.25):.75;po=[pi[0]+(po[0]-pi[0])*k2,pi[1]+(po[1]-pi[1])*k2]}
      ic.push([c[0]+pi[0]*sa,pi[1],c[2]+pi[0]*ca]);oc.push([c[0]+po[0]*sa,po[1],c[2]+po[0]*ca])}
    O.push(oc);I.push(ic)}
  // the faces: the outside in streaks of shade, the inside darker, the tips joined
  const ctr=[c[0],c[1]+.02,c[2]];
  for(let k=0;k<NA;k++){const k1=(k+1)%NA,sh=.9+.08*cols[k].cl+.05*cols[k].jit,cO=[sh,sh,sh],cI=[.45,.45,.45];
    for(let j=0;j<NR;j++){g.quad(O[k][j],O[k1][j],O[k1][j+1],O[k][j+1],j===0?[sh*1.04,sh*1.04,sh*1.04]:cO,0,ctr);g.quad(I[k][j],I[k1][j],I[k1][j+1],I[k][j+1],cI,0,ctr)}
    g.quad(O[k][NR],O[k1][NR],I[k1][NR],I[k][NR],[sh*.8,sh*.8,sh*.8],0,ctr)}
  // the extras, from points on the scalp: outward from the skull at (a, e) by d
  const surf=(a,e,d)=>{const R0=hrSk(hd,a,e)+d,ce=Math.cos(e);return[c[0]+R0*ce*Math.sin(a),c[1]+R0*Math.sin(e),c[2]+R0*ce*Math.cos(a)]};
  const T0=TH[0]*vol;
  if(st==='spiky'){const n=14+sp.v*4;for(let i=0;i<n;i++){const a=(r()*2-1)*Math.PI*.95,e=(40+r()*48)*Math.PI/180,b=surf(a,e,T0*.6),nn=hrN3(b[0]-c[0],b[1]-c[1],b[2]-c[2]),h=.04+r()*.035;
    const tip=[b[0]+nn[0]*h,b[1]+nn[1]*h+.01,b[2]+nn[2]*h-.022];hrCone(g,b,tip,.017,4,[1,1,1],r)}}
  if(st==='mohawk'){for(let i=0;i<8;i++){const f=i/7,e=(35+f*130)*Math.PI/180,ee=e>Math.PI/2?Math.PI-e:e,a=e>Math.PI/2?Math.PI:0,b=surf(a,ee,.004),nn=hrN3(b[0]-c[0],b[1]-c[1],b[2]-c[2]),h=(.045+.035*Math.sin(f*Math.PI))*(1+.2*sp.v);
    const tip=[b[0]+nn[0]*h,b[1]+nn[1]*h,b[2]+nn[2]*h-.02];hrFin(g,b,tip,.028,.012,[1,1,1])}}
  if(st==='curls'){const n=24+sp.v*6;for(let i=0;i<n;i++){const a=(r()*2-1)*Math.PI,e=(r()*85)*Math.PI/180,A=Math.abs(a);if(A<.9&&e<.75)continue;hrBlob(g,surf(a,e,T0*.8),.018+r()*.012,r)}}
  if(st==='pony'){const eH=[8,30,48][sp.v]*Math.PI/180,A0=surf(Math.PI,eH,T0+.012);hrTie(g,A0,[0,0,-1],.026);hrTail(g,hd,A0,[.034,.042,.03,.008],.24+.06*sp.len,1,r)}
  if(st==='bun'){const e=[25,45,80][sp.v]*Math.PI/180,rb=.042+.008*sp.vol,A0=surf(Math.PI,e,T0+rb*.6);hrBlob(g,A0,rb,r)}
  if(st==='spacebuns'){for(const s of[-1,1]){const A0=surf(s*1.15,52*Math.PI/180,T0+.026);hrBlob(g,A0,.034,r)}}
  if(st==='braid'){const A0=surf(Math.PI,[-8,10,25][sp.v]*Math.PI/180,T0+.012);hrTie(g,A0,[0,-.3,-1],.022);hrTail(g,hd,A0,[.026,.024,.02,.01],.26+.06*sp.len,2,r)}
  if(st==='braids'){for(const s of[-1,1]){const A0=surf(s*2.25,-12*Math.PI/180,T0+.014);hrTail(g,hd,A0,[.022,.02,.017,.008],.2+.05*sp.len,2,r)}}
  }
function hrN3(x,y,z){const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]}
// a pyramid of n sides from base b (radius rb) to tip
function hrCone(g,b,tip,rb,n,col,r){const ax=hrN3(tip[0]-b[0],tip[1]-b[1],tip[2]-b[2]),u=hrN3(...(Math.abs(ax[1])<.9?[ax[2],0,-ax[0]]:[1,0,0])),v=[ax[1]*u[2]-ax[2]*u[1],ax[2]*u[0]-ax[0]*u[2],ax[0]*u[1]-ax[1]*u[0]],P=[],o=r()*TAU;
  for(let i=0;i<n;i++){const t=o+i/n*TAU;P.push([b[0]+(u[0]*Math.cos(t)+v[0]*Math.sin(t))*rb,b[1]+(u[1]*Math.cos(t)+v[1]*Math.sin(t))*rb,b[2]+(u[2]*Math.cos(t)+v[2]*Math.sin(t))*rb])}
  for(let i=0;i<n;i++){const s=i%2?.88:1;g.tri(P[i],P[(i+1)%n],tip,[col[0]*s,col[1]*s,col[2]*s],0,b)}}
// a flat fin (mohawk): a wedge, long along z, thin in x
function hrFin(g,b,tip,len,w,col){const f=[b[0],b[1],b[2]+len/2],k=[b[0],b[1],b[2]-len/2],l=[b[0]+w/2,b[1],b[2]],rr=[b[0]-w/2,b[1],b[2]],m=[(b[0]+tip[0])/2,(b[1]+tip[1])/2,(b[2]+tip[2])/2];
  g.tri(f,l,tip,col,0,m);g.tri(l,k,tip,[col[0]*.88,col[1]*.88,col[2]*.88],0,m);g.tri(k,rr,tip,col,0,m);g.tri(rr,f,tip,[col[0]*.88,col[1]*.88,col[2]*.88],0,m)}
// a hair tie: a short dark band round the start of a tail
function hrTie(g,A,d,rad){const ax=hrN3(...d),u=hrN3(...(Math.abs(ax[1])<.9?[ax[2],0,-ax[0]]:[1,0,0])),v=[ax[1]*u[2]-ax[2]*u[1],ax[2]*u[0]-ax[0]*u[2],ax[0]*u[1]-ax[1]*u[0]],n=6,h=.012,col=[.35,.35,.35];
  const ring=(o,rr)=>{const P=[];for(let i=0;i<n;i++){const t=i/n*TAU;P.push([A[0]+ax[0]*o+(u[0]*Math.cos(t)+v[0]*Math.sin(t))*rr,A[1]+ax[1]*o+(u[1]*Math.cos(t)+v[1]*Math.sin(t))*rr,A[2]+ax[2]*o+(u[2]*Math.cos(t)+v[2]*Math.sin(t))*rr])}return P};
  const P0=ring(-h/2,rad),P1=ring(h/2,rad);for(let i=0;i<n;i++)g.quad(P0[i],P0[(i+1)%n],P1[(i+1)%n],P1[i],col,0,A)}
// a lumpy low-poly ball (bun)
function hrBlob(g,C,rb,r){const nl=5,nm=9,J=[];for(let i=0;i<=nl;i++){J.push([]);for(let j=0;j<nm;j++)J[i].push(i===0||i===nl?1:.85+.3*r())}
  const P=(i,j)=>{const t=i/nl*Math.PI,p=(j%nm)/nm*TAU+(i%2)*.4,k=rb*J[i][j%nm];return[C[0]+Math.sin(t)*Math.cos(p)*k,C[1]+Math.cos(t)*k*.85,C[2]+Math.sin(t)*Math.sin(p)*k]};
  for(let i=0;i<nl;i++)for(let j=0;j<nm;j++){const s=(i+j)%2?.88:1;g.quad(P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j),[s,s,s],0,C)}}
// a tail (kind 1: a ponytail, a tapered tube; kind 2: a braid, a chain of lobes) hanging from A: out behind, then down, kept off
// the back (hrBody) by the margin and its own radius
function hrTail(g,hd,A,rad,len,kind,r){const c=hd.c,M=HAIR.margin,n=kind===2?Math.round(len/.026):13,pts=[A.slice()];let p=A.slice(),dir=hrN3(A[0]-c[0],-.35,A[2]-c[2]);
  for(let i=1;i<=n;i++){const f=i/n,step=len/n;dir=hrN3(dir[0]*.6,dir[1]*.6-.5,dir[2]*.6);p=[p[0]+dir[0]*step,p[1]+dir[1]*step,p[2]+dir[2]*step];
    const R=rad[Math.min(3,Math.floor(f*3))],a=Math.atan2(p[0]-c[0],p[2]-c[2]),rh=Math.hypot(p[0]-c[0],p[2]-c[2]),need=Math.max(hrBody(hd,a,p[1]),p[1]>hd.y0?hrSk(hd,a,Math.asin(clamp((p[1]-c[1])/Math.max(rh,.01),-1,1))):0)+M+R;
    if(rh<need){const k=need/Math.max(rh,1e-4);p=[c[0]+(p[0]-c[0])*k,p[1],c[2]+(p[2]-c[2])*k]}pts.push(p.slice())}
  // smoothed twice (the push off the back left kinks), the start kept
  for(let it=0;it<2;it++)for(let i=1;i<pts.length-1;i++)for(let d=0;d<3;d++)pts[i][d]=(pts[i-1][d]+2*pts[i][d]+pts[i+1][d])/4;
  const radAt=f=>{const q=f*3,i=Math.min(2,Math.floor(q)),u=q-i;return rad[i]+(rad[i+1]-rad[i])*u};
  if(kind===1){const ns=8,rings=[];let up=null;for(let i=0;i<pts.length;i++){const f=i/(pts.length-1),q=pts[Math.min(pts.length-1,i+1)],o=pts[Math.max(0,i-1)],ax=hrN3(q[0]-o[0],q[1]-o[1],q[2]-o[2]);
      // the ring's frame carried along the tail (no sudden turn of the ring between two segments)
      if(!up)up=Math.abs(ax[0])<.9?[1,0,0]:[0,1,0];const dd=up[0]*ax[0]+up[1]*ax[1]+up[2]*ax[2],u=hrN3(up[0]-ax[0]*dd,up[1]-ax[1]*dd,up[2]-ax[2]*dd);up=u;const v=[ax[1]*u[2]-ax[2]*u[1],ax[2]*u[0]-ax[0]*u[2],ax[0]*u[1]-ax[1]*u[0]],R=radAt(f),P=[];
      for(let j=0;j<ns;j++){const t=j/ns*TAU,R2=R*(j%2?.84:1);P.push([pts[i][0]+(u[0]*Math.cos(t)+v[0]*Math.sin(t))*R2,pts[i][1]+(u[1]*Math.cos(t)+v[1]*Math.sin(t))*R2,pts[i][2]+(u[2]*Math.cos(t)+v[2]*Math.sin(t))*R2])}rings.push(P)}
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<ns;j++){const s=j%2?.88:1;g.quad(rings[i][j],rings[i][(j+1)%ns],rings[i+1][(j+1)%ns],rings[i+1][j],[s,s,s],0,pts[i])}
    const e=pts[pts.length-1],q=pts[pts.length-2],tip=[e[0]+(e[0]-q[0])*.8,e[1]+(e[1]-q[1])*.8,e[2]+(e[2]-q[2])*.8],L=rings[rings.length-1];for(let j=0;j<ns;j++)g.tri(L[j],L[(j+1)%ns],tip,[.92,.92,.92],0,e)}
  else{for(let i=0;i<pts.length-1;i++){const f=i/(pts.length-1),a0=pts[i],a1=pts[i+1],m=[(a0[0]+a1[0])/2,(a0[1]+a1[1])/2,(a0[2]+a1[2])/2],ax=hrN3(a1[0]-a0[0],a1[1]-a0[1],a1[2]-a0[2]),u=hrN3(...(Math.abs(ax[1])<.9?[ax[2],0,-ax[0]]:[1,0,0])),R=radAt(f),s=(i%2?1:-1)*R*.35;
      const C=[m[0]+u[0]*s,m[1]+u[1]*s,m[2]+u[2]*s],e0=R*.7,top=[a0[0]-ax[0]*e0-u[0]*s*.4,a0[1]-ax[1]*e0-u[1]*s*.4,a0[2]-ax[2]*e0-u[2]*s*.4],bot=[a1[0]+ax[0]*e0+u[0]*s*.4,a1[1]+ax[1]*e0+u[1]*s*.4,a1[2]+ax[2]*e0+u[2]*s*.4],v=[ax[1]*u[2]-ax[2]*u[1],ax[2]*u[0]-ax[0]*u[2],ax[0]*u[1]-ax[1]*u[0]],Q=[];
      for(let j=0;j<8;j++){const t=j/8*TAU;Q.push([C[0]+(u[0]*Math.cos(t)+v[0]*Math.sin(t))*R,C[1]+(u[1]*Math.cos(t)+v[1]*Math.sin(t))*R,C[2]+(u[2]*Math.cos(t)+v[2]*Math.sin(t))*R])}
      for(let j=0;j<8;j++){const sh=j%2?.9:1;g.tri(top,Q[j],Q[(j+1)%8],[sh,sh,sh],0,C);g.tri(Q[j],bot,Q[(j+1)%8],[sh*.9,sh*.9,sh*.9],0,C)}}
    const e=pts[pts.length-1],q=pts[pts.length-2],d=hrN3(e[0]-q[0],e[1]-q[1],e[2]-q[2]);hrTie(g,e,d,.012);hrCone(g,e,[e[0]+d[0]*.05,e[1]+d[1]*.05,e[2]+d[2]*.05],.014,5,[1,1,1],r)}}
// ---- who gets hair, and when it is drawn: each person drawn by wpDraw or the bridge crew is noted as their palette is set
// (the pose, the body and the frame are known then), and the hair goes on after the bodies, with the mesh program
let _hrIn=null,_hrList=[],_hrN=null,_hrPose=null;const _hrL=new Float32Array(16);
{const o=wpChoose;wpChoose=function(n,F){_hrN=n;return o.apply(this,arguments)}}
{const o=wpPose;wpPose=function(bd){const S=o.apply(this,arguments);_hrPose={bd,S};return S}}
{const o=wpPal;wpPal=function(F){const r=o.apply(this,arguments);
  if(HAIR.on&&_hrIn&&F&&F.L&&_hrPose&&!wpHelm(F.L))try{const hi=WKP.H.bones.indexOf('Head');_hrList.push({n:_hrIn==='wp'?_hrN:null,F,bd:_hrPose.bd,M:new Float32Array(_hrIn==='wp'?_wpMM:_brM),Sh:new Float32Array(_hrPose.S.subarray(hi*16,hi*16+16))})}catch(e){}
  return r}}
{const o=wpParts;wpParts=function(L){const p=o.apply(this,arguments);return HAIR.on?p.filter(x=>x!=='hair'&&x!=='hairlong'):p}}
function hrDrawList(){const L=_hrList;_hrList=[];HAIR.n=0;if(!L.length)return;if(PM.u.uTx)G.uniform4f(PM.u.uTx,0,0,0,0);
  for(const e of L)try{const F=e.F,sp=F.L._hr&&F.L._hrS===hrSeed(e.n,F)?F.L._hr:(F.L._hrS=hrSeed(e.n,F),F.L._hr=hrSpec(F.L._hrS,WKP.gl.B.indexOf(e.bd),F.L));const m=hrMesh(e.bd,sp);if(!m)continue;wpM(_hrL,e.M,e.Sh);drawMesh(m,_hrL,sp.col);HAIR.n++}catch(er){}}
{const o=wpDraw;wpDraw=function(){_hrIn='wp';_hrList=[];try{return o.apply(this,arguments)}finally{_hrIn=null;_hrN=null;_hrPose=null;try{hrDrawList()}catch(e){}}}}
{const o=brCrewDraw;brCrewDraw=function(){_hrIn='br';_hrList=[];try{return o.apply(this,arguments)}finally{_hrIn=null;_hrPose=null;try{hrDrawList()}catch(e){}}}}
// the seed of a person of a place (as iwCast picks their role: the same on every visit), of a named pilot (by name), of the
// bridge crew (by ship and seat)
{const o=iwCast;iwCast=function(H,n,i){const f=o.apply(this,arguments);try{if(f&&f.L)f.L.hs=n.name?prHash('hair:'+n.name):prHash('hair'+(H.Pl&&H.Pl.seed)+':'+i+':'+(n.role||'')+':'+f.L.vi)}catch(e){}return f}}
{const o=brCrewLiv;brCrewLiv=function(F,i){const C=o.apply(this,arguments);try{if(C&&C.L&&C.L.hs==null)C.L.hs=prHash('brh'+capBrLine(F)+i+(F.tok?F.tok.id:''))}catch(e){}return C}}
