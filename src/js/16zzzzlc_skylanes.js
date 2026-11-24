//@src 16zzzzlc_skylanes.js
// ============================================================ Planetfall: skylanes (23 Nov 2026)
// The user, showing city-planet traffic: "I meant this type of air traffic not actual planes." So the airliners are gone and
// the colonies fill with streams of small air cars: nose to tail in lanes stacked at many heights over every avenue, in rings
// round the city and in long straight runs high over the towers, each car with white lights ahead and red behind, so at night
// the lanes are rivers of light. Spaceport shuttles are bigger air buses.
//
// Cheap to draw: a lane's cars are one static mesh. A ring lane turns round the colony's centre; a straight lane slides along
// itself by one repeat of its pattern and starts over, so the stream looks endless. Under 90 draw calls at a Metropolis.
// Lanes over the avenues keep inside the avenue's corridor (no lot is built within 22 m of an avenue's line) and above its deck;
// a layer that would run into anything solid is left out.
const SKY={budget:[600,1850,3500,5000],lay:[0,2,3,3],gap:46,hiN:[3,4,6,8],off:9,len:22};
const SKY_C={};let SKY_FAR=4200;
const _skq={x:0,y:0,z:0,w:1},_skT=new Float32Array(3),_skE=new Float32Array(3);
// one car (k: 0 car, 1 taxi, 2 owner-coloured, 3 bus), still a single small hull (graphics pass, 23 Nov 2026): a side profile
// of four or five points [z, y, half width] run across the car's width, so the nose is low and narrow, the roof peaks and the
// tail is cut off square. 36 vertices for a wedge (sports cars in the owner's colour, vans), 48 for a saloon or a taxi, 60 for
// a bus with its lit window bands. Detail is in the faces' colours, which cost nothing: the nose face is the headlights and
// the tail face the tail lights, both leaning back so they also show from above; the canopy is dark glass, a taxi's roof
// glows amber, and the underside glows red at the tail and white at the nose.
const _skO=[0,0,0],SKY_GL=[.07,.1,.16,.3],SKY_PAL=[[.72,.74,.8],[.34,.4,.52],[.2,.22,.27],[.86,.86,.84],[.25,.55,.58],[.55,.2,.22],[.6,.62,.7]];
function skyTri(g,a,b,c,ca,cb,cc){g.tri(a,b,c,ca,ca[3],_skO);const D=g.d,n=D.length;D[n-14]=cb[0];D[n-13]=cb[1];D[n-12]=cb[2];D[n-11]=cb[3];D[n-4]=cc[0];D[n-3]=cc[1];D[n-2]=cc[2];D[n-1]=cc[3]}
// P: the profile, from the tail's bottom forward along the underside and back over the top; F[i]: the colours [r,g,b,emissive]
// at the two ends of the face from point i to point i+1 (or six, one for each corner of its two triangles); Sd[i]: the colour
// of the flanks at point i
function skyHull(g,P,F,Sd){const n=P.length;for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n],a=[-p[2],p[1],p[0]],b=[-q[2],q[1],q[0]],c=[q[2],q[1],q[0]],d=[p[2],p[1],p[0]],f=F[i];if(f.length===6){skyTri(g,a,b,c,f[0],f[1],f[2]);skyTri(g,a,c,d,f[3],f[4],f[5])}else{skyTri(g,a,b,c,f[0],f[1],f[1]);skyTri(g,a,c,d,f[0],f[1],f[0])}}
  for(const sx of[-1,1])for(let i=1;i<n-1;i++)skyTri(g,[sx*P[0][2],P[0][1],P[0][0]],[sx*P[i][2],P[i][1],P[i][0]],[sx*P[i+1][2],P[i+1][1],P[i+1][0]],Sd[0],Sd[i],Sd[i+1])}
function skyCar(g,x,y,z,yaw,k,fc,sc){const q=qAxis(0,1,0,yaw,q0()),h=((x*7.13+z*3.71)%1+1)%1,van=k===0&&h<.5;
  const col=k===1?[.98,.72,.16]:k===2?fc:k===3?[.84,.86,.9]:SKY_PAL[Math.floor(h*2%1*SKY_PAL.length)],C=(c,m,e)=>[c[0]*m,c[1]*m,c[2]*m,e];
  const body=C(col,1,.12),low=C(col,.55,.08),HL=[1,.96,.82,1],TL=[1,.14,.08,1];
  // the underside carries the lights' glow so a stream reads the same from below: white along the nose and red along the
  // tail, each fading to the dark belly (the face's two triangles are coloured apart, so the two never mix to pink)
  const dk=C(col,.3,.06),UW=[1,.96,.82,.9],UR=[1,.14,.08,.9],ug=[dk,UW,UW,UR,dk,UR],top=C(col,1.08,.14);
  g.set(x,y,z,q,sc);
  if(k===3){
    // a bus: long and square, a raked glass front, a band of lit windows down each flank
    skyHull(g,[[-24,-2.4,4.5],[24,-2.4,4.3],[23,.6,4.3],[20,3.4,4],[-23,3.4,4.2]],[ug,[HL,HL],[SKY_GL,SKY_GL],[top,top],[TL,TL]],[low,low,body,body,body]);
    const Wn=[1,.86,.55],e=.95;for(const sx of[-1,1])g.quad([sx*4.6,.7,-20.5],[sx*4.6,.7,17],[sx*4.38,2.5,17],[sx*4.38,2.5,-20.5],Wn,e,_skO)}
  else if(k===2)
    // a sports car in the owner's colour: a low, wide wedge
    skyHull(g,[[-11,-1.3,3.7],[12.5,-1.1,3],[11.2,.5,2.9],[-8.8,2.5,2.7]],[ug,[HL,HL],[top,top],[TL,TL]],[low,low,body,SKY_GL])
  else if(van)
    // a van: short, tall and blunt, glass along the front of its roof line
    skyHull(g,[[-9.5,-1.8,3.3],[9.5,-1.8,3.1],[8.4,1.5,2.9],[-8.6,3.1,3]],[ug,[HL,HL],[top,top],[TL,TL]],[low,low,SKY_GL,body])
  else
    // a saloon or a taxi: a glass canopy sloping up from the nose, the roof peaking ahead of the middle, a long rear deck
    skyHull(g,[[-11,-1.6,3.4],[11,-1.5,3],[9.8,.9,3],[2,3,2.2],[-9.6,1.4,3.1]],[ug,[HL,HL],[SKY_GL,SKY_GL],[k===1?[1,.85,.3,.9]:top,k===1?C(col,1,.3):top],[TL,TL]],[low,low,body,body,body]);
  g.T=null}
function skyKind(r){return r<.62?0:r<.8?1:r<.95?2:3}
// is a horizontal path clear at this height? (the colony's solid boxes, with a margin)
function skyClear(L,pts,y){const G2=L.grid;if(!G2)return true;for(const p of pts){const a=G2.get(Math.floor(p.x/200)+','+Math.floor(p.z/200));if(!a)continue;for(const b of a)if(p.x>b.x0-10&&p.x<b.x1+10&&p.z>b.z0-10&&p.z<b.z1+10&&y>b.y0-12&&y<b.y1+14)return false}return true}
function skyPlan(c){const L=CO_L[c.id];if(!L||!L.grid||!L.cfg)return null;const key=L.key+':'+c.owner;if(SKY_C[c.id]&&SKY_C[c.id].key===key)return SKY_C[c.id];
  const K=L.cfg,st=c.stage,gy=(x,z)=>K.gas?coDeck(c.sid,x,z):coGround(c.sid,x,z),fc=rgb(sideCol(c.owner==='player'?'player':c.owner)||'#8c91a5'),lim=PF.EDGE-400,ceil=PF.CEIL-400;
  let top=0;for(const a of L.grid.values())for(const b of a)top=Math.max(top,b.y1);
  const lanes=[];
  // over the avenues: rings (turning) and radials (sliding), stacked layers, both ways
  for(const r of K.rings){const n=Math.max(48,Math.round(TAU*r/40)),pts=[];let g=-1e9;for(let i=0;i<n;i++){const a=i/n*TAU,x=K.x+Math.cos(a)*r,z=K.z+Math.sin(a)*r;pts.push({x,z,a});g=Math.max(g,gy(x,z))}
    if(pts.some(p=>Math.abs(p.x)>lim||Math.abs(p.z)>lim))continue;
    for(let l=0;l<SKY.lay[st];l++){const y=g+70+l*55;if(y>ceil)break;for(const dir of[1,-1]){const rr=r+dir*SKY.off,P2=pts.map(p=>({x:K.x+Math.cos(p.a)*rr,z:K.z+Math.sin(p.a)*rr}));if(!skyClear(L,P2,y))continue;
      lanes.push({k:'ring',r:rr,y,dir,len:TAU*rr,sp:70+coRnd(c.id,500+lanes.length,1)*60})}}}
  for(const a of K.rad){const ux=Math.cos(a),uz=Math.sin(a),pts=[];let g=-1e9,end=K.R*.95;for(let s=180;s<=end;s+=40){const x=K.x+ux*s,z=K.z+uz*s;if(Math.abs(x)>lim||Math.abs(z)>lim||hyp(x-K.pad.x,z-K.pad.z)<CO_PAD.w*1.3){end=s-40;break}pts.push({x,z});g=Math.max(g,gy(x,z))}
    if(end<600)continue;for(let l=0;l<SKY.lay[st];l++){const y=g+70+l*55;if(y>ceil)break;for(const dir of[1,-1]){const ox=-uz*dir*SKY.off,oz=ux*dir*SKY.off,P2=pts.map(p=>({x:p.x+ox,z:p.z+oz}));if(!skyClear(L,P2,y))continue;
      const A=dir>0?{x:K.x+ux*180+ox,z:K.z+uz*180+oz}:{x:K.x+ux*end+ox,z:K.z+uz*end+oz},ln=end-180;lanes.push({k:'line',ax:A.x,az:A.z,ux:ux*dir,uz:uz*dir,len:ln,y,sp:70+coRnd(c.id,600+lanes.length,1)*60})}}}
  // high runs over the towers, across the colony
  const R=Math.max(1800,K.R);for(let i=0;i<SKY.hiN[st];i++){const q=k=>coRnd(c.id,700+i,k),a=q(1)*Math.PI,o=(q(2)-.5)*R*1.1,ux=Math.cos(a),uz=Math.sin(a),hl=Math.sqrt(Math.max(4e5,R*R*1.15-o*o)),mx=K.x-uz*o,mz=K.z+ux*o;
    let s0=-hl,s1=hl;while(s0<s1&&(Math.abs(mx+ux*s0)>lim||Math.abs(mz+uz*s0)>lim))s0+=50;while(s1>s0&&(Math.abs(mx+ux*s1)>lim||Math.abs(mz+uz*s1)>lim))s1-=50;if(s1-s0<1500)continue;
    let g=-1e9;for(let s=s0;s<=s1;s+=60)g=Math.max(g,gy(mx+ux*s,mz+uz*s));const y=Math.min(ceil,Math.max(g+260,top+60+q(3)*500));
    for(const dir of[1,-1]){const ox=-uz*dir*SKY.off*1.5,oz=ux*dir*SKY.off*1.5,A=dir>0?{x:mx+ux*s0+ox,z:mz+uz*s0+oz}:{x:mx+ux*s1+ox,z:mz+uz*s1+oz};lanes.push({k:'line',ax:A.x,az:A.z,ux:ux*dir,uz:uz*dir,len:s1-s0,y:y+(dir>0?0:22),sp:110+q(4)*70,hi:1})}}
  // how close the cars run: the budget over all the lanes' length (never closer than 46 m on average)
  let tot=0;for(const l of lanes)tot+=l.len;const gap=Math.max(SKY.gap,tot/SKY.budget[st]);
  for(const l of lanes){const g=new GB(),P=l.k==='ring'?l.len:Math.max(600,gap*8),r0=coRnd(c.id,800+lanes.indexOf(l),1);let n=0;
    // a periodic pattern: clusters and gaps, as traffic bunches
    const pat=[],li=lanes.indexOf(l),rq=j=>coRnd(c.id,n+31*li,j);let s=0;while(s<P-60){const m=4+Math.floor(rq(4)*11);for(let j=0;j<m&&s<P-30;j++){const k=skyKind(rq(2));pat.push({s,k});s+=(30+rq(3)*16)*(k===3?1.7:1);n++}s+=Math.max(40,m*(gap-36))*(.6+.8*rq(5))}
    if(l.k==='ring'){for(const v of pat){const a=v.s/l.r,x=Math.cos(a)*l.r,z=Math.sin(a)*l.r,yaw=Math.atan2(l.dir*Math.sin(a),-l.dir*Math.cos(a));skyCar(g,x,l.y+((v.k===3)?4:0),z,yaw,v.k,fc,1)}}
    else{const yaw=Math.atan2(l.ux,l.uz);for(let base=-P;base<l.len-P;base+=P)for(const v of pat){const sv=base+v.s;if(sv<-P||sv>l.len-P)continue;skyCar(g,l.ax+l.ux*sv,l.y,l.az+l.uz*sv,yaw,v.k,fc,l.hi?1.25:1)}}
    l.P=P;l.ph=r0;l.M=g.d.length?g.upload():null;if(l.M){l.M.data=null}g.d=null}
  const old=SKY_C[c.id];if(old)for(const l of old.lanes)if(l.M)try{G.deleteBuffer(l.M.buf)}catch(e){}
  return SKY_C[c.id]={key,lanes,gap}}
function skyDraw(c){const S2=skyPlan(c);if(!S2)return;const t=W.t,Lk=W.pfLook,hz=Lk?Lk.hor:ZERO3;useMesh();
  for(const l of S2.lanes){if(!l.M)continue;let fx,fz;
    if(l.k==='ring'){const th=l.dir*t*l.sp/l.r+l.ph*TAU;qAxis(0,1,0,th,_skq);mModel(MM,c.x,PF.Y,c.z,_skq,1,1,1);const d=hyp(cam.x-c.x,cam.z-c.z)||1;fx=c.x+(cam.x-c.x)/d*l.r;fz=c.z+(cam.z-c.z)/d*l.r}
    else{const o=((t*l.sp+l.ph*l.P)%l.P);mModel(MM,l.ux*o,PF.Y,l.uz*o,_coq0,1,1,1);const s=clamp((cam.x-l.ax)*l.ux+(cam.z-l.az)*l.uz,0,l.len);fx=l.ax+l.ux*s;fz=l.az+l.uz*s;if(!coSee(fx,PF.Y+l.y,fz,Math.max(400,l.len*.5)))continue}
    if(hyp(fx-cam.x,PF.Y+l.y-cam.y,fz-cam.z)>SKY_FAR)continue;
    const F=coFogAt(fx,PF.Y+l.y,fz),k=1-F;_skT[0]=_skT[1]=_skT[2]=k;_skE[0]=hz[0]*F;_skE[1]=hz[1]*F;_skE[2]=hz[2]*F;drawMesh(l.M,MM,_skT,_skE)}}
// the spaceport's shuttles are air buses now
function skyBusMesh(){if(MESH.skyBus)return MESH.skyBus;const g=new GB();skyCar(g,0,0,0,0,3,[.8,.8,.8],1.6);return MESH.skyBus=g.upload()}
coPlaneMesh=function(){return skyBusMesh()};
{const o=coTrafPlan;coTrafPlan=function(c,L){const T=o.apply(this,arguments);return T.filter(x=>x.k===2).map(x=>(x.sc=1,x))}}
{const o=coTraffic;coTraffic=function(c){o.apply(this,arguments);try{skyDraw(c)}catch(e){console.error(e)}}}
// engines (user, 23 Nov: "just a tad more detail on that traffic, give them engines at least"): a nacelle on each flank at the
// back (one under the tail of a van, two under a bus), dark metal with a glowing exhaust face; the budget comes down to pay for it
SKY.budget=[520,1550,2900,4100];
function skyEng(g,x,y,z,yaw,q,sc,ox,oy,oz,w,h,l,glow){const s=Math.sin(yaw),c=Math.cos(yaw),wx=x+(ox*c+oz*s)*sc,wz=z+(-ox*s+oz*c)*sc,i0=g.d.length;g.set(wx,y+oy*sc,wz,q,sc);g.box(w,h,l,[.24,.25,.29],.05);g.T=null;
  const D=g.d;for(let i=i0;i<D.length;i+=10){const f=D[i+3]*s+D[i+5]*c;if(f<-.7){D[i+6]=glow[0];D[i+7]=glow[1];D[i+8]=glow[2];D[i+9]=1}}}
{const o=skyCar;skyCar=function(g,x,y,z,yaw,k,fc,sc){o.apply(this,arguments);const q=qAxis(0,1,0,yaw,q0()),h=((x*7.13+z*3.71)%1+1)%1,van=k===0&&h<.5,GL=k===2?[.45,.85,1]:[1,.62,.25];
  if(k===3){for(const sx of[-1,1])skyEng(g,x,y,z,yaw,q,sc,sx*2.6,-3.2,-19,2.4,1.8,9,GL)}
  else if(van)skyEng(g,x,y,z,yaw,q,sc,0,-2.4,-6.5,2.6,1.2,6,GL);
  else{const hw=k===2?3.7:3.4,rz=-11;for(const sx of[-1,1])skyEng(g,x,y,z,yaw,q,sc,sx*(hw+.7),-.6,rz+3.6,1.5,1.3,7,GL)}}}
