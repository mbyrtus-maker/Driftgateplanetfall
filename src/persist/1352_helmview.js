//@src persist/1352_helmview.js
// ============================================================ the view out of a capital bridge's windows (Matt, 13 Dec 2026; persistent galaxy only)
// Matt, on an Escort's bridge: "The view out the helm window is not great", then "Do a graphical pass on the view outside the
// helms, make them better looking for all factions and all capital ships". Two things spoilt it:
//  - where the bridge stands. 589_capbridge.js (capBrOffOf) set the room a little aft of amidships, just over the hull under its
//    own floor, so whatever stood higher further forward (the Freehold Escort's tower block and mast, the Freehold Destroyer's
//    citadel, the Unbound Carrier's slab) filled the bow windows from a few metres away;
//  - what the hull looks like from there. The capital hulls are the model pack's low-poly shapes scaled up 100 to 190 times,
//    so from the bridge every face was one flat slab of colour tens of metres across.
// Now (graphics only; the room, consoles, crew and everything you do aboard are unchanged):
//  - the bridge stands where its bow windows see over the hull: each hull's top is rasterised to a height map (2 m cells;
//    and beside the room, what stands there stays below the side windows' middle), and along the hull the deck is put where the hull ahead stays below a
//    line 6 degrees under a standing eye, raising the room where it must and preferring the spot nearest the old one. Where the
//    room stands clear of the hull, a bridge tower carries it down to the hull;
//  - the hull you can see from the bridge is plated: within HLV.R of the bridge every face that you can see is laid with
//    panels in its own paint (a little lighter or darker each, slightly proud, with seams between), and the line's own
//    fittings: vents, conduits, lit ports in the walls, running lights on the edges, a lit centre line down the bow, and per
//    line Halcyon's teal light strips, Varkesh's armour slabs and hazard bands, Ostrova's crystal studs, the Freehold's work
//    stripes and the Unbound's scrap patches. Built once per hull and paint, drawn only while you are aboard (with the bridge).
const HLV={res:2,er:2,tan:.105,tanN:.2,nearZ:40,eye:4.2,eyeZ:9,clear:.4,fx:23,fz0:-15,fz1:16.5,cone:.8,zw:.2,zLo:-.55,zHi:.4,R:330,maxPlates:7000,on:1};
const HLV_HM={},HLV_OFF={},HLV_DT={};
// the hull's top as a height map, in metres in the ship's frame (x right, y up, z forward)
function hlvHeight(mk,k){const key=mk+'|'+Math.round(k);if(HLV_HM[key])return HLV_HM[key];const M=MDL.i[mk],n=M.n,P=new Int16Array(MDL.b,M.o,n*9),s=k/32767,r=HLV.res;
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n*9;i+=3){const x=P[i]*s,z=P[i+2]*s;if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}
  x0-=r;z0-=r;const nx=Math.ceil((x1-x0)/r)+2,nz=Math.ceil((z1-z0)/r)+2,H=new Float32Array(nx*nz).fill(-1e9),TI=new Int32Array(nx*nz).fill(-1);
  let cur=0;const put=(i,j,y)=>{if(i<0||j<0||i>=nx||j>=nz)return;const q=j*nx+i;if(y>H[q]){H[q]=y;TI[q]=cur}};
  for(let t=0;t<n;t++){cur=t;const o=t*9,ax=P[o]*s,ay=P[o+1]*s,az=P[o+2]*s,bx=P[o+3]*s,by=P[o+4]*s,bz=P[o+5]*s,cx=P[o+6]*s,cy=P[o+7]*s,cz=P[o+8]*s;
    for(const[vx,vy,vz]of[[ax,ay,az],[bx,by,bz],[cx,cy,cz]])put(Math.round((vx-x0)/r),Math.round((vz-z0)/r),vy);
    // the edges too, densely: many faces are slivers narrower than a cell, which the cell centres below would miss
    for(const[px,py,pz,qx,qy,qz]of[[ax,ay,az,bx,by,bz],[bx,by,bz,cx,cy,cz],[cx,cy,cz,ax,ay,az]]){const m=Math.ceil(Math.hypot(qx-px,qz-pz)/(r*.35));for(let q=1;q<m;q++){const f=q/m;put(Math.round((px+(qx-px)*f-x0)/r),Math.round((pz+(qz-pz)*f-z0)/r),py+(qy-py)*f)}}
    const ux=bx-ax,uy=by-ay,uz=bz-az,wx=cx-ax,wy=cy-ay,wz=cz-az,Nx=uy*wz-uz*wy,Ny=uz*wx-ux*wz,Nz=ux*wy-uy*wx,L=Math.hypot(Nx,Ny,Nz)||1;if(Math.abs(Ny/L)<.08)continue;
    const d=ux*wz-uz*wx;if(Math.abs(d)<1e-9)continue;
    const i0=Math.floor((Math.min(ax,bx,cx)-x0)/r),i1=Math.ceil((Math.max(ax,bx,cx)-x0)/r),j0=Math.floor((Math.min(az,bz,cz)-z0)/r),j1=Math.ceil((Math.max(az,bz,cz)-z0)/r);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=x0+i*r-ax,pz=z0+j*r-az,u=(px*wz-pz*wx)/d,v=(ux*pz-uz*px)/d;if(u<-.02||v<-.02||u+v>1.02)continue;put(i,j,ay+u*uy+v*wy)}}
  // eroded: the lowest within er cells, so a mast or aerial doesn't count as hull to see over
  const E=new Float32Array(nx*nz),e=HLV.er,T=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let m=1e9;for(let a=-e;a<=e;a++){const ii=i+a;const v=ii<0||ii>=nx?-1e9:H[j*nx+ii];if(v<m)m=v}T[j*nx+i]=m}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let m=1e9;for(let a=-e;a<=e;a++){const jj=j+a;const v=jj<0||jj>=nz?-1e9:T[jj*nx+i];if(v<m)m=v}E[j*nx+i]=m}
  return HLV_HM[key]={H,E,TI,x0,z0,nx,nz,r,zMin:z0,zMax:z0+nz*r}}
// what the game mounts on the hull besides the model, which the windows must see past too: point-defence mounts (921) and
// main batteries (634), as discs [x, z, radius, top, reach] in metres (reach: how much wider the barrels sweep, and the
// highest the barrels reach)
function hlvObs(F,k){const O=[];try{if(!F._mt&&typeof mdlFrigTurrets==="function")mdlFrigTurrets(F)}catch(e){}try{for(const m of pdmSeats(F)||[]){if(m.n[1]<.3)continue;O.push([m.p[0],m.p[2],9*m.s,m.p[1]+14*m.s,1.5,m.p[1]+32*m.s])}}catch(e){}
  try{const B=battOf(F);if(B)for(const m of B.L){const s=m.s*k;O.push([m.p[0]*k,m.p[2]*k,3.6*s,m.p[1]*k+(m.n[1]>.3?1.6:1)*s,1,m.p[1]*k+3.5*s])}}catch(e){}return O}
// where the bridge stands on hull F: [x, deck y, z] in metres in the ship's frame (the room's floor), as capBrOffOf did
function hlvPlace(mk,k,O){O=O||[];const key=mk+'|'+Math.round(k)+'|'+O.map(o=>o.map(Math.round).join(',')).join(';');if(HLV_OFF[key])return HLV_OFF[key];const HM=hlvHeight(mk,k),{x0,z0,nx,nz,r}=HM,H=HM.H.slice(),E=HM.E.slice(),ix=x=>Math.round((x-x0)/r),jz=z=>Math.round((z-z0)/r);
  for(const[ox,oz,orr,ot]of O)for(let j=jz(oz-orr);j<=jz(oz+orr);j++)for(let i=ix(ox-orr);i<=ix(ox+orr);i++){if(i<0||j<0||i>=nx||j>=nz)continue;if((x0+i*r-ox)**2+(z0+j*r-oz)**2>orr*orr)continue;const q=j*nx+i;if(ot>H[q])H[q]=ot;if(ot>E[q])E[q]=ot}
  const zpref=-.12*k,cands=[];
  for(let zc=HLV.zLo*k;zc<=HLV.zHi*k;zc+=r*2){let top=-1e9;const fp=[];for(let j=jz(zc+HLV.fz0);j<=jz(zc+HLV.fz1);j++)for(let i=ix(-HLV.fx);i<=ix(HLV.fx);i++){if(i<0||j<0||i>=nx||j>=nz){fp.push(-1e9);continue}const v=H[j*nx+i];fp.push(v);if(v>top)top=v}
    if(top<-1e8)continue;let need=-1e9,show=1e9,rows=0;const zf=zc+HLV.fz1-1.5,ze=zc+HLV.eyeZ;
    for(let j=Math.max(0,jz(zf));j<nz;j++){const z=z0+j*r,hw=HLV.fx+(z-zf)*HLV.cone;let any=0;for(let i=Math.max(0,ix(-hw));i<=Math.min(nx-1,ix(hw));i++){const v=E[j*nx+i],vh=H[j*nx+i];if(vh<-1e8)continue;any=1;const q=z-zf<HLV.nearZ?vh+HLV.tanN*(z-ze)-HLV.eye:v+HLV.tan*(z-ze)-HLV.eye;if(q>need)need=q;if(z-zf<120){const w=v+.18*(z-ze)-HLV.eye;if(v>-1e8&&(show>1e8||w>show))show=w}}if(any)rows++}
    for(let j=Math.max(0,jz(zc+HLV.fz0));j<=Math.min(nz-1,jz(zc+HLV.fz1));j++)for(const sg of[-1,1])for(let x=HLV.fx+r;x<HLV.fx+30;x+=r){const i=ix(sg*x);if(i<0||i>=nx)continue;const v=H[j*nx+i];if(v<-1e8)continue;if(v-6>need)need=v-6}
    // the deck: on the hull under the room and high enough to see over what is ahead; scored by the air under the floor (a
    // room perched on a dish or a mast is poor), by how far the hull ahead sinks below about 10 degrees under the eye (out
    // of sight under the sill by 16), by too little hull ahead to look out over (under 90 m), and by the distance from the old spot
    const deck=Math.max(top+HLV.clear,need);let air=0;for(const v of fp)air+=v<-1e8?25:Math.min(25,deck-v);air/=fp.length;
    // a gun mount close in front of the bow windows or beside the room fills them whatever its height: kept away from
    let gp=0;for(const[ox,oz,orr,ot,rc,os]of O){const R2=orr*(rc||1)+6;if((os||ot)<deck+1)continue;if(oz>zc+HLV.fz0-R2&&oz<zc+HLV.fz1+50+R2&&Math.abs(ox)<HLV.fx+R2+(oz>zc+HLV.fz1?(oz-zc-HLV.fz1)*HLV.cone:0))gp+=60}
    const hide=show>1e8?0:Math.max(0,deck-show),bow=Math.max(0,90-rows*r)*.25,sc=air+hide+bow+gp+HLV.zw*Math.abs(zc-zpref);cands.push({sc,deck,top,zc,gap:deck-top-HLV.clear})}
  // the best few, checked from a standing eye: rays out of the bow and side windows and overhead, each that meets the hull
  // within 70 m (overhead 40 m) counts against the spot (an arch, a ring or a roof over the room)
  cands.sort((a,b)=>a.sc-b.sc);let best=null;
  for(const c of cands.slice(0,10)){let pen=0;const ey=c.deck+HLV.eye;
    for(const[yaw,pit,lim]of[[0,-.1,70],[0,.05,70],[0,.25,70],[.45,-.05,70],[-.45,-.05,70],[.6,.15,60],[-.6,.15,60],[0,.9,40],[1.2,0,40],[-1.2,0,40]]){const d=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)],o=[0,ey,c.zc+(Math.abs(yaw)>1?0:HLV.eyeZ)];
      const t=bayRay(mk,[(o[0]+d[0]*12)/k,(o[1]+d[1]*12)/k,(o[2]+d[2]*12)/k],d);if(t>=0&&t*k<lim-12)pen+=15}
    c.sc+=pen;if(!best||c.sc<best.sc)best=c}
  if(!best)return null;return HLV_OFF[key]={off:[0,best.deck,best.zc],top:best.top,gap:best.gap}}
// the model the hull is drawn with (an Unbound carrier is drawn as the Ravager, not capMdlKey's carrier)
function hlvMdl(F){try{if((F.side==='pirate'||F.fac==='pirate')&&F.tok&&isCar(F.tok)&&mdlHas('dz_ravager'))return'dz_ravager'}catch(e){}return capMdlKey(F)}
capBrOffOf=function(F){try{if(HLV.on){const m=hlvMdl(F),M=m&&MDL.ready&&MDL.i[m];if(M&&M.k==='ship'){const k=F.st.radius*1.25,p=hlvPlace(m,k,hlvObs(F,k));if(p)return p.off}}}catch(e){if(!HLV.err){HLV.err=1;console.error('helm view',e)}}
  return null};
// ---- the hull's plating and fittings near the bridge
function hlvLine(F){try{return capBrLine(F)}catch(e){return'freehold'}}
function hlvDetail(F){const mk=hlvMdl(F),M=mk&&MDL.i[mk];if(!M||M.k!=='ship')return null;const k=F.st.radius*1.25,fac=meshFac(F),Q=mdlPal(fac),L=hlvLine(F),pl=hlvPlace(mk,k,hlvObs(F,k));if(!pl)return null;
  const key=mk+'|'+Math.round(k)+'|'+pl.off.map(Math.round).join(',')+'|'+fac+'|'+L+'|'+(Q.c[0]||[]).concat(Q.c[3]||[]).map(x=>Math.round(x*99)).join('.');if(HLV_DT[key])return HLV_DT[key];
  const HM=hlvHeight(mk,k),g=new GB(),n=M.n,P=new Int16Array(MDL.b,M.o,n*9),R=new Uint8Array(MDL.b,M.o+n*18,n),SH=new Uint8Array(MDL.b,M.o+n*19,n),s=k/32767,rn=cvBrRng(prHash('hlv'+key)),[bx0,by0,bz0]=pl.off;
  const GL=Q.c[5]||[.5,.8,1],AC=Q.c[3]||[.9,.7,.3],DK=Q.c[2]||[.2,.2,.22],MD=Q.c[1]||[.4,.4,.42],LT=Q.c[0]||[.7,.7,.7],HZ=[.95,.72,.12],BLK=[.06,.065,.075],WIN=[1,.86,.6];
  const lamp=L==='halcyon'?[.45,.95,1]:L==='varkesh'?[1,.62,.28]:L==='ostrova'?[.78,.6,1]:L==='pirate'?[1,.7,.35]:[1,.9,.55];
  // a box on a face: centre c, axes s (across), f (along), n (out), half sizes a, b, height h
  const plate=(c,S,Fv,N,a,b,h,col,em)=>{const p=(u,v,w)=>[c[0]+S[0]*u+Fv[0]*v+N[0]*w,c[1]+S[1]*u+Fv[1]*v+N[1]*w,c[2]+S[2]*u+Fv[2]*v+N[2]*w],k0=p(0,0,-1);
    const A=p(-a,-b,h),B=p(a,-b,h),C=p(a,b,h),D=p(-a,b,h),A0=p(-a,-b,-.05),B0=p(a,-b,-.05),C0=p(a,b,-.05),D0=p(-a,b,-.05),ctr=p(0,0,h*.5-.02);
    g.quad(A,B,C,D,col,em,k0);const sd=scaleC(col,.72);g.quad(A0,B0,B,A,sd,em,ctr);g.quad(B0,C0,C,B,sd,em,ctr);g.quad(C0,D0,D,C,sd,em,ctr);g.quad(D0,A0,A,D,sd,em,ctr)};
  g.T=null;let count=0;
  // the bridge tower, where the room stands clear of the hull
  if(pl.gap>1.2){const yb=pl.top-1.5,yt=by0-.25,h=yt-yb,c=[0,yb+h/2,bz0],X=[1,0,0],Z=[0,0,1],Y=[0,1,0];plate([0,yb,bz0],X,Z,Y,19,12,h,scaleC(MD,.9),0);
    for(let y=yb+3;y<yt-1;y+=3.2)plate([0,y,bz0],X,Z,Y,19.4,12.4,.5,scaleC(DK,1.1),0);
    for(const sx of[-1,1])for(let z=-9;z<=9;z+=6)plate([sx*19.2,yb+h*.55,bz0+z],[0,0,1],[0,1,0],[sx,0,0],.5,h*.42,.35,lamp,.85)}
  // the plating follows the hull's top as the height map has it (the model's faces are long slivers, too thin to plate one by
  // one): a panel on each block of bs cells that is one flat or evenly sloped piece of hull, in the paint of the face beneath
  const{H,TI,x0,z0,nx,nz,r}=HM,bs=k>150?3:2,bm=bs*r,ix=x=>Math.round((x-x0)/r),jz=z=>Math.round((z-z0)/r),hAt=(i,j)=>i<0||j<0||i>=nx||j>=nz?-1e9:H[j*nx+i];
  const colAt=(i,j)=>{const t=TI[j*nx+i];if(t<0)return null;const ri=R[t];if((Q.e[ri]||0)>.2||ri===5)return null;return scaleC(Q.c[ri]||MD,SH[t]/100)};
  const under=(x,z)=>Math.abs(x)<HLV.fx+1&&z>bz0+HLV.fz0-1&&z<bz0+HLV.fz1+1;
  const blocks=[];for(let j=0;j+bs<nz;j+=bs)for(let i=0;i+bs<nx;i+=bs){const xc=x0+(i+bs/2)*r,zc=z0+(j+bs/2)*r,d2=(xc-bx0)**2+(zc-bz0)**2;if(d2<HLV.R*HLV.R&&!under(xc,zc))blocks.push([i,j,d2])}
  blocks.sort((a,b)=>a[2]-b[2]);
  for(const[i,j]of blocks){if(count>HLV.maxPlates)break;const h00=hAt(i,j),h10=hAt(i+bs,j),h01=hAt(i,j+bs),h11=hAt(i+bs,j+bs),hc=hAt(i+bs/2|0,j+bs/2|0);if(Math.min(h00,h10,h01,h11,hc)<-1e8)continue;
    const xc=x0+(i+bs/2)*r,zc=z0+(j+bs/2)*r;
    // walls: where the hull drops away beside this block, its edge gets running lights and the wall below lit ports or vents
    for(const[di,dj]of[[bs,0],[-bs,0],[0,bs],[0,-bs]]){const hn=hAt(i+bs/2+di|0,j+bs/2+dj|0),drop=hc-(hn<-1e8?hc-30:hn);if(drop<4)continue;const nX=Math.sign(di),nZ=Math.sign(dj),ex=xc+nX*bm/2,ez=zc+nZ*bm/2,Nw=[nX,0,nZ],Sw=[-nZ,0,nX],U=[0,1,0];
      // only where a wall really stands there (not open air under an overhang): a ray in from outside finds it
      const wy=hc-Math.min(drop,14)*.45,ht=bayRay(mk,[(ex+nX*4)/k,wy/k,(ez+nZ*4)/k],[-nX,0,-nZ]);if(ht<0||ht*k>7)continue;
      const wx=ex+nX*(4-ht*k),wz=ez+nZ*(4-ht*k),rr=rn();count++;
      if(rr<.22&&bayRay(mk,[ex/k,(hc+3)/k,ez/k],[0,-1,0])>=0)plate([ex-nX*.6,hc-.1,ez-nZ*.6],Sw,Nw,U,.45,.45,.45,lamp,1);
      if(rr>.55){const nw=Math.max(1,Math.floor(bm/1.6));for(let q=0;q<nw;q++)plate([wx+Sw[0]*(-bm/2+(q+.5)*bm/nw),wy,wz+Sw[2]*(-bm/2+(q+.5)*bm/nw)],Sw,U,Nw,.32,.45,.12,rn()<.25?scaleC(WIN,.45):WIN,rn()<.25?.3:.85)}
      else if(rr>.4){plate([wx,wy,wz],Sw,U,Nw,bm*.4,Math.min(drop,10)*.25,.35,scaleC(DK,1.2),0);for(let q=-2;q<=2;q++)plate([wx+Nw[0]*.35,wy+q*Math.min(drop,10)*.09,wz+Nw[2]*.35],Sw,U,Nw,bm*.34,.12,.1,BLK,0)}}
    if(Math.max(h00,h10,h01,h11,hc)-Math.min(h00,h10,h01,h11,hc)>bm*1.4)continue;if(Math.abs(h00+h11-h10-h01)>.6||Math.abs((h00+h10+h01+h11)/4-hc)>.5)continue;
    const gx=(h10-h00+h11-h01)/(2*bm),gz=(h01-h00+h11-h10)/(2*bm),nl=Math.hypot(gx,1,gz),N=[-gx/nl,1/nl,-gz/nl],sl=Math.hypot(1,gx),S=[1/sl,gx/sl,0],Fv=[N[1]*S[2]-N[2]*S[1],N[2]*S[0]-N[0]*S[2],N[0]*S[1]-N[1]*S[0]];
    const base=colAt(i+bs/2|0,j+bs/2|0);if(!base)continue;const W3=[xc,(h00+h10+h01+h11)/4,zc],hp=bm/2,r0=rn();count++;
    // a lit centre line down the bow, on the deck ahead of the bridge
    if(Math.abs(xc)<bm*.6&&zc>bz0+HLV.fz1&&N[1]>.8){const on=(j/bs|0)&1;plate(W3,S,Fv,N,.35,hp*.8,.15,on?lamp:AC,on?.9:.3);continue}
    if(r0<.12)continue;   // a bare block: the hull shows through as a seam
    if(r0>.965){plate(W3,S,Fv,N,hp*.85,hp*.85,.3,scaleC(base,.85),0);for(let q=-2;q<=2;q++)plate([W3[0]+Fv[0]*q*hp*.3+N[0]*.3,W3[1]+Fv[1]*q*hp*.3+N[1]*.3,W3[2]+Fv[2]*q*hp*.3+N[2]*.3],S,Fv,N,hp*.65,hp*.07,.12,BLK,0);continue}
    if(r0>.94){plate(W3,S,Fv,N,hp*.14,hp*.98,.6,scaleC(DK,1.2),0);plate([W3[0]+S[0]*hp*.4,W3[1]+S[1]*hp*.4,W3[2]+S[2]*hp*.4],S,Fv,N,hp*.09,hp*.98,.45,scaleC(MD,.8),0);continue}
    if(r0>.925){plate(W3,S,Fv,N,.3,.3,1.4,scaleC(DK,1.1),0);plate([W3[0]+N[0]*1.4,W3[1]+N[1]*1.4,W3[2]+N[2]*1.4],S,Fv,N,.45,.45,.45,lamp,1);continue}
    if(L==='halcyon'&&r0>.87){plate(W3,S,Fv,N,hp-.2,hp-.2,.12,scaleC(base,1.04),0);plate([W3[0]+N[0]*.12,W3[1]+N[1]*.12,W3[2]+N[2]*.12],S,Fv,N,hp*.07,hp*.8,.06,lamp,.85);continue}
    if(L==='varkesh'&&r0>.8){plate(W3,S,Fv,N,hp-.15,hp-.15,.65,scaleC(DK,1.3),0);if(r0>.88)for(let q=-2;q<=2;q++)plate([W3[0]+S[0]*q*hp*.36+N[0]*.65,W3[1]+S[1]*q*hp*.36+N[1]*.65,W3[2]+S[2]*q*hp*.36+N[2]*.65],S,Fv,N,hp*.16,hp*.7,.04,q&1?HZ:BLK,q&1?.15:0);continue}
    if(L==='ostrova'&&r0>.88){plate(W3,S,Fv,N,hp-.2,hp-.2,.16,scaleC(base,.95),0);g.set(W3[0]+N[0]*.2,W3[1]+N[1]*.2,W3[2]+N[2]*.2,qLook(Fv[0],Fv[1],Fv[2],N[0],N[1],N[2],q0())).cyl(hp*.25,0,hp*1.1,4,GL,.75,false);g.T=null;continue}
    if(L==='freehold'&&r0>.86){plate(W3,S,Fv,N,hp-.2,hp-.2,.2,scaleC(base,.95),0);for(let q=-1;q<=1;q++)plate([W3[0]+Fv[0]*q*hp*.55+N[0]*.2,W3[1]+Fv[1]*q*hp*.55+N[1]*.2,W3[2]+Fv[2]*q*hp*.55+N[2]*.2],S,Fv,N,hp*.85,hp*.14,.04,q?HZ:BLK,q?.12:0);continue}
    if(L==='pirate'&&r0>.8){const pc=rn()<.5?[.42,.3,.2]:[.36,.37,.36];plate(W3,qRotV(S,N,rn()*.5-.25),qRotV(Fv,N,rn()*.5-.25),N,hp*(.6+rn()*.5),hp*(.5+rn()*.5),.25,scaleC(pc,.8+rn()*.4),0);continue}
    // a plain panel, a little lighter or darker than the hull under it
    plate(W3,S,Fv,N,hp-.05,hp-.05,.07,scaleC(base,.5),0);plate([W3[0]+N[0]*.07,W3[1]+N[1]*.07,W3[2]+N[2]*.07],S,Fv,N,hp-.45,hp-.45,L==='varkesh'?.3:L==='halcyon'?.1:.18,scaleC(base,.8+rn()*.34),0)}
  const m=g.upload();m.plates=count;return HLV_DT[key]=m}
// a vector turned by angle a round axis N (both unit)
function qRotV(V,N,a){const c=Math.cos(a),sn=Math.sin(a),d=V[0]*N[0]+V[1]*N[1]+V[2]*N[2],X=[N[1]*V[2]-N[2]*V[1],N[2]*V[0]-N[0]*V[2],N[0]*V[1]-N[1]*V[0]];return[V[0]*c+X[0]*sn+N[0]*d*(1-c),V[1]*c+X[1]*sn+N[1]*d*(1-c),V[2]*c+X[2]*sn+N[2]*d*(1-c)]}
const _hlvM=new Float32Array(16);
function hlvDraw(){const B=W&&W.bridge,F=B&&B.f;if(!HLV.on||!F||!F.alive||!MDL.ready)return;let m=null;try{m=hlvDetail(F)}catch(e){if(!HLV.err2){HLV.err2=1;console.error('helm view detail',e)}}if(!m)return;
  useMesh();mModel(_hlvM,F.x,F.y,F.z,F.q,1,1,1);drawMesh(m,_hlvM)}
{const o=drawMesh;drawMesh=function(m){const r=o.apply(this,arguments);if(m&&m._capBr&&W&&W.bridge){try{hlvDraw()}catch(e){if(!HLV.err3){HLV.err3=1;console.error(e)}}}return r}}
