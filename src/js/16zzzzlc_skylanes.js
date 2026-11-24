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
const SKY={budget:[700,2200,4200,6000],lay:[0,2,3,3],gap:46,hiN:[3,4,6,8],off:9,len:22};
const SKY_C={};let SKY_FAR=4200;
const _skq={x:0,y:0,z:0,w:1},_skT=new Float32Array(3),_skE=new Float32Array(3);
// one car: a body, a light strip ahead, a red strip behind (k: 0 car, 1 taxi, 2 owner-coloured, 3 bus)
function skyCar(g,x,y,z,yaw,k,fc,sc){const s=Math.sin(yaw),c=Math.cos(yaw),L=SKY.len*sc*(k===3?2.2:1),Wd=7*sc*(k===3?1.3:1),Hh=3.4*sc*(k===3?1.4:1),q=qAxis(0,1,0,yaw,q0());
  const col=k===1?[.95,.72,.25]:k===2?fc:k===3?[.82,.84,.88]:[.62+.2*((x*7+z*3)%1+1)%1*.3,.64,.7];
  // one box (36 vertices): its nose face is the headlights, its tail face the tail lights (optimisation pass: was three boxes)
  const i0=g.d.length;g.set(x,y,z,q);g.box(Wd,Hh,L,col,.12);g.T=null;const D=g.d;for(let i=i0;i<D.length;i+=10){const f=D[i+3]*s+D[i+5]*c;if(f>.7){D[i+6]=1;D[i+7]=.96;D[i+8]=.82;D[i+9]=1}else if(f<-.7){D[i+6]=1;D[i+7]=.16;D[i+8]=.1;D[i+9]=1}}}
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
