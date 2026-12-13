//@src persist/1406_cvbrview.js
// ============================================================ the hull outside the corvette's bridge windows gets deck fittings (graphics, 13 Dec 2026; persistent galaxy only)
// Matt, of the view out of the helm windows: "Its pretty low res and ugly." What stood in his windows was his own uncut hull
// (1400_cvfhmesh.js puts the room's cut-out back, and the room stands where no module pod rises in front of the windows, as
// cvBrOff always meant). What is left in view is the hull itself, a few metres from your eyes, and a model made to be seen
// from 200 m is bare plate at that range. So the hull drawn while you walk the bridge (cvDeckMesh, only your own ship, only
// on the deck) takes fittings on the plating round the room and out over the bow: hatches, vent grilles, grab rails,
// conduits, sensor domes, plate seams and running lights in the ship's colours. They are laid on the surface as it is: the
// plating's height is read from the mesh (pods included, so a pod's roof gets them too), each fitting leans with the slope
// under it and is left out where the plating under its footprint is not one flat face. Nothing rises more than 0.3 m, so
// the windows stay clear. Graphics only: no other view of the ship changes.
const CVDK={on:1,cell:.4,x:16,back:9,ahead:44};
function cvDkFit(m,fac){const p=W&&W.player;if(!p||!m||!m.hull||!m.hull.data)return;const k=p.st.radius*1.25,off=cvBrOff(),D=m.hull.data,C=CVDK.cell,R=CVBR.room;
  const nx=Math.round(CVDK.x*2/C),z0=off[2]-R.z-CVDK.back,nz=Math.round((R.z*2+CVDK.back+CVDK.ahead)/C),Hh=new Float32Array(nx*nz).fill(-1e9);
  // the plating's height over a grid, from every face that looks up
  for(let i=0;i<D.length;i+=30){if(D[i+4]<.35)continue;const ax=D[i]*k,ay=D[i+1]*k,az=D[i+2]*k,bx=D[i+10]*k,by=D[i+11]*k,bz=D[i+12]*k,cx=D[i+20]*k,cy=D[i+21]*k,cz=D[i+22]*k;
    const i0=Math.max(0,Math.floor((Math.min(ax,bx,cx)+CVDK.x)/C)),i1=Math.min(nx-1,Math.ceil((Math.max(ax,bx,cx)+CVDK.x)/C)),j0=Math.max(0,Math.floor((Math.min(az,bz,cz)-z0)/C)),j1=Math.min(nz-1,Math.ceil((Math.max(az,bz,cz)-z0)/C));
    const den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(den)<1e-9)continue;
    for(let a=i0;a<=i1;a++)for(let b=j0;b<=j1;b++){const x=-CVDK.x+a*C,z=z0+b*C,u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/den,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/den,w=1-u-v;if(u<-.001||v<-.001||w<-.001)continue;
      const y=u*ay+v*by+w*cy;if(y>Hh[a+b*nx])Hh[a+b*nx]=y}}
  const hAt=(x,z)=>{const a=Math.round((x+CVDK.x)/C),b=Math.round((z-z0)/C);return a<0||b<0||a>=nx||b>=nz?-1e9:Hh[a+b*nx]};
  // a flat patch: the plane through the footprint's edges passes through its middle and its corners
  const patch=(x,z,hw,hd)=>{const h=hAt(x,z),xa=hAt(x-hw,z),xb=hAt(x+hw,z),za=hAt(x,z-hd),zb=hAt(x,z+hd);if(Math.min(h,xa,xb,za,zb)<-1e8)return null;
    const gx=(xb-xa)/(2*hw),gz=(zb-za)/(2*hd);if(Math.abs(gx)>.55||Math.abs(gz)>.55)return null;if(Math.abs((xa+xb)/2-h)>.08||Math.abs((za+zb)/2-h)>.08)return null;
    for(const sx of[-1,1])for(const sz of[-1,1]){const c=hAt(x+sx*hw,z+sz*hd);if(c<-1e8||Math.abs(c-(h+sx*hw*gx+sz*hd*gz))>.1)return null}
    return{h,q:qMul(cvRx(-Math.atan(gz)),cvRz(Math.atan(gx)),q0())}};
  const F=fmFac(fac),pal=mdlPal(F==='wraith'?'wraith':F),c=pal.c,LI=scaleC(c[0],.94),MI=scaleC(c[1],.95),DK=scaleC(c[2],1.1),AC=c[3],GL=c[5],MT=mixC(c[1],[.5,.5,.52],.5),g=new GB(),rn=cvBrRng(4177+k|0);
  const inRoom=(x,z,m2)=>Math.abs(x)<R.x+m2&&z>off[2]-R.z-m2&&z<off[2]+R.z+m2;
  let lights=0;const zr0=off[2]-R.z-CVDK.back+1.5,zr1=off[2]+R.z+CVDK.ahead-1.5;
  for(let z=zr0;z<zr1;z+=1.9)for(let x=-CVDK.x+1.6;x<CVDK.x-1.5;x+=1.9){const px=x+(rn()-.5)*.7,pz=z+(rn()-.5)*.7,t=rn()*10|0,r2=rn(),tu=r2<.5?0:Math.PI/2;
    const hw=t===0?.7:t===3||t===5?1:t===4?1.1:.5,hd=t===0?.7:t===4?1.1:.45;if(inRoom(px,pz,hw+.7))continue;const P=patch(px,pz,tu?hd:hw,tu?hw:hd);if(!P)continue;
    const f=cvFr(g,[px,P.h,pz],qMul(P.q,cvRy(tu),q0()));
    if(t===0){   // a hatch: a raised plate in a coaming, a handle, two hinges, a lamp
      f(0,.03,0).box(1.3,.06,1.3,MI);f(0,.07,0).box(1.08,.04,1.08,LI);f(0,.095,0).box(.9,.012,.9,scaleC(LI,.9));f(0,.13,.2).box(.4,.03,.04,MT);for(const s of[-1,1]){f(s*.19,.11,.2).box(.03,.04,.04,MT);f(s*.3,.1,-.56).box(.16,.06,.1,DK)}
      f(.42,.105,.42).box(.08,.02,.08,GL,.9);for(const s of[-1,1])f(s*.58,.065,0).box(.03,.012,1.1,AC)}
    else if(t===1){   // a vent grille
      f(0,.05,0).box(.9,.1,.7,MI);f(0,.1,0).box(.76,.02,.56,DK);for(let i=0;i<5;i++)f(0,.115,-.22+i*.11,cvRx(.5)).box(.74,.012,.07,LI)}
    else if(t===2){   // a running light on a short post (not too many)
      if(lights++%2){f(0,.02,0).box(.5,.04,.5,MI);f(0,.05,0).box(.3,.012,.3,DK)}else{f(0,.03,0).cyl(.14,.11,.06,8,MI);f(0,.14,0).cyl(.035,.035,.18,6,MT);f(0,.25,0).sphere(.06,4,6,GL,1)}}
    else if(t===3){   // a grab rail on stand-offs
      f(0,.2,0).box(1.8,.035,.035,MT);for(const s of[-1,0,1])f(s*.86,.1,0).box(.035,.2,.035,MT);for(const s of[-1,1])f(s*.86,.012,0).box(.12,.024,.12,MI)}
    else if(t===4){   // plate seams and a painted band
      f(0,.012,0).box(2.1,.024,.05,DK);f(0,.012,0).box(.05,.024,2.1,DK);f(.55,.01,.55).box(.8,.02,.16,AC);for(const[a,b]of[[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]])f(a,.02,b).box(.06,.03,.06,MT)}
    else if(t===5){   // a conduit run under clamps, with a junction box
      for(const s of[-.07,.07])f(0,.06,s,cvRz(Math.PI/2)).cyl(.05,.05,1.9,6,s<0?MT:scaleC(AC,.7));for(const s of[-.7,0,.7])f(s,.07,0).box(.08,.14,.3,MI);f(.95,.08,0).box(.24,.16,.34,DK);f(.95,.165,0).box(.1,.012,.1,GL,.8)}
    else if(t===6){   // a sensor dome on a collar
      f(0,.04,0).cyl(.34,.3,.08,10,MI);f(0,.08,0,null).sphere(.22,5,10,DK);f(0,.085,0).torus(.26,.02,10,3,AC)}
    else if(t===7){   // a tie-down ring plate
      f(0,.02,0).box(.6,.04,.6,MI);f(0,.07,0,cvRz(Math.PI/2)).torus(.1,.018,8,3,MT);for(const[a,b]of[[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]])f(a,.045,b).box(.05,.02,.05,DK)}
    else if(t===8){   // an inspection panel with a stencil strip
      f(0,.015,0).box(.9,.03,.8,scaleC(LI,.88));f(0,.035,0).box(.74,.012,.64,MI);f(0,.045,.2).box(.5,.012,.06,AC);f(-.28,.05,-.2).box(.1,.02,.06,DK)}
    else{   // a small antenna mast, folded flat
      f(0,.03,0).box(.3,.06,.3,MI);f(.4,.08,0,cvRz(Math.PI/2)).cyl(.02,.03,.8,5,MT);f(.8,.08,0).sphere(.04,3,5,AC)}}
  if(!g.d.length)return;const out=new Float32Array(D.length+g.d.length);out.set(D);for(let i=0,o=D.length;i<g.d.length;i+=10,o+=10){out[o]=g.d[i]/k;out[o+1]=g.d[i+1]/k;out[o+2]=g.d[i+2]/k;for(let j=3;j<10;j++)out[o+j]=g.d[i+j]}
  const old=m.hull,gb=new GB();gb.d=out;m.hull=gb.upload();if(old.mdl)m.hull.mdl=old.mdl;try{G.deleteBuffer(old.buf)}catch(e){}m._dkN=g.d.length/30}
{const o=cvDeckMesh;cvDeckMesh=function(fac,fit){const m=o.apply(this,arguments);try{const base=cvMesh(fac,fit);if(CVDK.on&&m&&m!==base&&!m._dk){m._dk=1;cvDkFit(m,fac)}}catch(e){if(!cvConErr.n++)console.error(e)}return m}}
