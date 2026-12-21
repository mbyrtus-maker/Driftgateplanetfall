//@src persist/1862_screentiles.js
// ============================================================ Screens on the walls no longer tear (Matt, 21 Dec 2026; persistent galaxy only)
// Matt, with a picture of his Depot's company sign (HARBINGERS · Depot · level 2 · Cinder Reach): "causing screen tearing".
// Every flat screen in a walk-around room (the company sign, the maps, the news, the hotel's ship board, prop screens) is drawn
// on the overlay by lrScreen (679_lairroom.js) in a grid of tiles. Each tile was laid on with one affine map taken from three
// of its four projected corners, so its fourth corner missed its neighbours' and the picture broke into steps along the tile
// edges whenever the screen was seen at an angle. Now each tile is drawn as two triangles, each with the exact affine map of
// its own three corners and clipped to itself (a hair wider, so no seam shows), so every edge is shared and the picture is
// continuous. The grid is a little finer when a screen fills more of the view. Graphics only, your own screen.
// See PLANETFALL_DESIGN.md, "Screens on the walls no longer tear".
lrScreen=function(H,a,b,c0,w,h,fn){const A=lrProj(H,a[0],a[1],a[2],{}),B=lrProj(H,b[0],b[1],b[2],{}),C=lrProj(H,c0[0],c0[1],c0[2],{}),D=lrProj(H,b[0]+c0[0]-a[0],b[1]+c0[1]-a[1],b[2]+c0[2]-a[2],{});
  if((A.behind&&B.behind&&C.behind&&D.behind)||Math.min(A.d,B.d,C.d,D.d)>90)return false;const k=w+'x'+h;let cv=LR_SCV[k];if(!cv){cv=LR_SCV[k]=document.createElement('canvas');cv.width=w;cv.height=h}
  {const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c0[0]-a[0],vy=c0[1]-a[1],vz=c0[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;qRot(H.q,nx,ny,nz,_lrv);const e=lrEye(H,_lrP);qRot(H.q,a[0]-e.x,a[1]-e.y,a[2]-e.z,_lrP2);if(_lrv.x*_lrP2.x+_lrv.y*_lrP2.y+_lrv.z*_lrP2.z<=0)return false}
  const c2=cv.getContext('2d');c2.setTransform(1,0,0,1,0,0);c2.clearRect(0,0,w,h);try{fn(c2,w,h)}catch(e){lrErr(e)}
  // the grid: as before, finer when the screen is big in the view (about one tile per 70 px across, at most 16 by 12)
  const big=(A.behind||B.behind||C.behind)?0:Math.max(Math.hypot(B.x-A.x,B.y-A.y),Math.hypot(C.x-A.x,C.y-A.y)*w/Math.max(1,h));
  const NX=Math.max(4,Math.min(16,Math.max(Math.round(w/90),Math.round(big/70)))),NY=Math.max(3,Math.min(12,Math.max(Math.round(h/90),Math.round(NX*h/w))));
  const P=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const u=i/NX,v=j/NY;P.push(lrProj(H,a[0]+(b[0]-a[0])*u+(c0[0]-a[0])*v,a[1]+(b[1]-a[1])*u+(c0[1]-a[1])*v,a[2]+(b[2]-a[2])*u+(c0[2]-a[2])*v,{}))}
  const c=octx,cw=w/NX,ch=h/NY,
    // one triangle: screen points q0 (source s0), and the source steps along x (ex, per px) and y (ey, per px)
    tri=(q0,q1,q2,s0x,s0y,exx,exy,eyx,eyy,sx,sy)=>{const mx=(q0.x+q1.x+q2.x)/3,my=(q0.y+q1.y+q2.y)/3,g=q=>{const dx=q.x-mx,dy=q.y-my,l=Math.hypot(dx,dy)||1;return[q.x+dx/l*1.6,q.y+dy/l*1.6]};
      c.save();c.setTransform(DPR,0,0,DPR,0,0);c.beginPath();const r0=g(q0),r1=g(q1),r2=g(q2);c.moveTo(r0[0],r0[1]);c.lineTo(r1[0],r1[1]);c.lineTo(r2[0],r2[1]);c.closePath();c.clip();
      c.setTransform(DPR*exx,DPR*exy,DPR*eyx,DPR*eyy,DPR*(q0.x-exx*s0x-eyx*s0y),DPR*(q0.y-exy*s0x-eyy*s0y));
      const x0=Math.max(0,sx-1),y0=Math.max(0,sy-1),x1=Math.min(w,sx+cw+1),y1=Math.min(h,sy+ch+1);c.drawImage(cv,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);c.restore()};
  c.save();for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const p0=P[j*(NX+1)+i],p1=P[j*(NX+1)+i+1],p2=P[(j+1)*(NX+1)+i],p3=P[(j+1)*(NX+1)+i+1];if(p0.behind||p1.behind||p2.behind||p3.behind)continue;
      const sx=i*cw,sy=j*ch;
      // upper left: p0 (sx,sy), p1 (sx+cw,sy), p2 (sx,sy+ch)
      tri(p0,p1,p2,sx,sy,(p1.x-p0.x)/cw,(p1.y-p0.y)/cw,(p2.x-p0.x)/ch,(p2.y-p0.y)/ch,sx,sy);
      // lower right: p3 (sx+cw,sy+ch), p2 (sx,sy+ch), p1 (sx+cw,sy)
      tri(p3,p2,p1,sx+cw,sy+ch,(p3.x-p2.x)/cw,(p3.y-p2.y)/cw,(p3.x-p1.x)/ch,(p3.y-p1.y)/ch,sx,sy)}
  c.restore();return true};
