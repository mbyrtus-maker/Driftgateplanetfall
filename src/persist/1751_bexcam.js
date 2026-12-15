//@src persist/1751_bexcam.js
// ============================================================ A blast never fills the screen (Matt, 15 Dec 2026)
// "This is in the Wrack system wtf": the whole view white, with blocky edges and dark smoke round them. Binbun's explosion
// (1664_bnboom.js) draws each blast as solid spheres (a white-hot core and 16 smoke balls) sized to the blast, up to about
// 1 km across for a capital ship's or a station's. With the chase camera inside one, its inside faces (culling is off) cover
// the whole view and only the nearer ships and rocks show through: a screen of white with the dissolve's cut-outs for edges.
// Now a blast close enough to fill a large part of the view is drawn smaller round its own centre (its core, its smoke
// balls and how far they fly), so it never covers more than about a third of the view across, and a blast round the camera
// itself fades to nothing (its sparks and flash still play). Blasts seen from any normal distance are unchanged. Display
// only (Medium and High; Low has no explosion meshes).
const BXCM={maxAng:.3,n:0,shrunk:0};
// how much to draw a blast at: 1 from any normal distance, less when it would fill the view
function bxcScale(b){let E=1.8*b.S*1.45;for(const s of b.balls){const e=s.v/4+s.sz*1.6;if(e>E)E=e}
  const D=Math.hypot(b.x-cam.x,b.y-cam.y,b.z-cam.z),f=Math.min(1,BXCM.maxAng*D/E);if(f<1)BXCM.shrunk++;return f}
bexDraw=function(){if(RGX.q==='low'||!W||!BEX.L.length)return;const t=W.t;BEX.L=BEX.L.filter(b=>t-b.t0<b.life&&t>=b.t0);if(!BEX.L.length)return;
  bexMesh();const pr=bexProg(),U=pr.u,sun=(typeof SCN!=='undefined'&&SCN&&SCN.sun)||{x:.5,y:.7,z:.3};
  G.useProgram(pr.p);G.uniformMatrix4fv(U.uVP,false,VP);G.uniform3f(U.uSun,sun.x,sun.y,sun.z);G.uniform3f(U.uCol2,BEX.col2[0],BEX.col2[1],BEX.col2[2]);G.uniform1f(U.uT,t);
  G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL);G.depthMask(true);G.disable(G.BLEND);G.disable(G.CULL_FACE);
  G.bindBuffer(G.ARRAY_BUFFER,BEX.vb);attribs([3],3);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,BEX.ib);
  for(const b of BEX.L){const age=t-b.t0,f=bxcScale(b);if(f<.04)continue;BXCM.n++;G.uniform3f(U.uCol,b.col[0],b.col[1],b.col[2]);
    if(age<b.core){const k=age/b.core,r=f*1.8*b.S*(.55+.45*Math.sqrt(k));{G.uniform3f(U.uC,b.x,b.y,b.z);G.uniform1f(U.uR,r);G.uniform4f(U.uK,k,0,0,b.sd);G.drawElements(G.TRIANGLES,BEX.ni,G.UNSIGNED_SHORT,0)}}
    for(const s of b.balls){if(age>=s.life)continue;const k=age/s.life,dist=s.v*(1-Math.exp(-4*age))/4,sc=Math.min(1,k/.1)*(1-k*k*k);if(sc<=.01)continue;
      const x=b.x+s.dx*dist*f,y=b.y+s.dy*dist*f,z=b.z+s.dz*dist*f,r=f*s.sz*sc;
      G.uniform3f(U.uC,x,y,z);G.uniform1f(U.uR,r);G.uniform4f(U.uK,k,Math.max(0,1-k*1.3),1,s.sd);G.drawElements(G.TRIANGLES,BEX.ni,G.UNSIGNED_SHORT,0)}}
  G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,null);curMesh=null;BEX.n++};
