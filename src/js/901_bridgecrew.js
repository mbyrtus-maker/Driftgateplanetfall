//@src 901_bridgecrew.js
// ============================================================ crew at the capitals' bridge stations (9 Dec 2026)
// The user: "On the bridges of capital ships have npcs sitting at each station", "not in the command chair though".
// Helm and Weapons have their seats already; Engineering and Comms get a seat each, in front of the console and facing it
// (and a solid circle, so you walk round it). A crew member of the ship's line sits in each, hands on the console's desk,
// working it: the skinned people of the walk look (895_walkpeople.js), the sitting loop with the arms reaching to the desk
// (two-bone IK) and a little typing. The command chair stays empty: it is yours. Drawn only while you are aboard (W.bridge),
// right after the bridge's own mesh, in its frame; nothing else in flight changes.
// y, fwd: the body's root from the seat's centre (the sitting clip keeps the hips .34 m behind the root and .56 m up, so the
// root sits forward of the seat and low, which puts the hips on the cushion)
const BRCREW={k:2.45,y:.07,fwd:.3,
  // the desk under the hands, from the chest (body frame: +x the person's left, +z ahead), and how far the fingers move
  ik:{L:[.17,-.17,.52],R:[-.17,-.17,.52]},tap:.025,
  // station, seat x, z (x and z of the seat; the person faces the console)
  seats:[['nav',10,8.7],['wpn',-10,8.7],['eng',0,0],['comms',0,0]]};
// the two new seats: 2.9 out from the console, on the line the console faces (as Helm's and Weapons' are)
(()=>{for(const s of BRCREW.seats){const c=BRIDGE.cons.find(q=>q.id===s[0]);if(!c)continue;if(s[1]===0&&s[2]===0){const dx=c.face?c.face[0]:-c.x,dz=c.face?c.face[1]:-c.z+2,l=Math.hypot(dx,dz)||1;s[1]=c.x+dx/l*2.9;s[2]=c.z+dz/l*2.9;s.add=1;BR_SOLID.push([s[1],s[2],1])}
  s.yaw=Math.atan2(c.x-s[1],c.z-s[2])}})();
{const o=capBrSeats;capBrSeats=function(K){o.apply(this,arguments);for(const s of BRCREW.seats)if(s.add)cvBrChair(capFr(K.g,[s[1],0,s[2]],cvRy(s.yaw),BRCREW.k),K.T,K.rn)}}
{const o=capBrMesh;capBrMesh=function(){const m=o.apply(this,arguments);if(m)m._capBr=1;return m}}
// who sits where: one livery per station, in the ship's line (no helmets aboard: officers and pilots)
function brCrewLiv(F,i){const line=capBrLine(F),st=line==='freehold'?'company':line==='pirate'?'unbound':line,key=st+i+(F.tok?F.tok.id:'');
  const C=BRCREW.liv||(BRCREW.liv={});if(!C[key]){const vi=(prHash('brc'+key)&6)|1;C[key]={L:iwLivery(st,i%2?'officer':'pilot',vi),tint:ONE3,ph:i*2.3}}return C[key]}
const _brM=new Float32Array(16),_brT=new Float32Array(16),_brq={x:0,y:0,z:0,w:1};
function brCrewDraw(BM){const B=W.bridge;if(!B||!B.f||!WKLOOK.on||!WKP.ready||WKP.err)return;const g=wpInit(),P=g.P,t=W.t||0;
  const vals={};G.useProgram(PM.p);for(const k of g.sync)vals[k]=G.getUniform(PM.p,PM.u[k]);
  G.useProgram(P.p);for(const k of g.sync){const v=vals[k];if(v==null)continue;if(k==='uVP')G.uniformMatrix4fv(P.u.uVP,false,v);else if(typeof v==='number')G.uniform1f(P.u[k],v);else if(v.length===4)G.uniform4fv(P.u[k],v);else G.uniform3fv(P.u[k],v)}
  if(P.u.uTx)G.uniform4f(P.u.uTx,0,0,0,0);G.uniform3fv(P.u.uEm,ZERO3);G.uniform1f(P.u.uA,1);G.uniform3fv(P.u.uTint,ONE3);
  for(let i=0;i<5;i++)G.enableVertexAttribArray(i);
  try{BRCREW.seats.forEach((s,i)=>{const F=brCrewLiv(B.f,i),bd=g.B[i&1],ph=F.ph,a=BRCREW.tap,I=BRCREW.ik,
      tl=Math.max(0,Math.sin(t*9.1+ph))*a,tr=Math.max(0,Math.sin(t*8.3+ph*1.7+1.3))*a,sw=Math.sin(t*.37+ph)*.05,
      ik={L:[I.L[0]+sw,I.L[1]+tl,I.L[2]],R:[I.R[0]+sw,I.R[1]+tr,I.R[2]]};
      const S=wpPose(bd,{c:'Sitting_Idle_Loop',t:t+ph*3,loop:true},null,1,ik);
      wpFingers(bd,S,.3,.3);
      const fw=BRCREW.fwd*BRCREW.k;mModel(_brT,s[1]+Math.sin(s.yaw)*fw,BRCREW.y*BRCREW.k,s[2]+Math.cos(s.yaw)*fw,qAxis(0,1,0,s.yaw,_brq),BRCREW.k*WKP.slim,BRCREW.k,BRCREW.k*WKP.slim);wpM(_brM,BM,_brT);
      G.uniformMatrix4fv(P.u.uM,false,_brM);G.uniformMatrix4fv(P.u['uBn[0]']||P.u.uBn,false,S);G.uniform3fv(P.u['uPal[0]']||P.u.uPal,wpPal(F,g.pal));
      G.bindBuffer(G.ARRAY_BUFFER,bd.p);G.vertexAttribPointer(0,3,G.FLOAT,false,0,0);G.bindBuffer(G.ARRAY_BUFFER,bd.nn);G.vertexAttribPointer(1,3,G.FLOAT,false,0,0);G.bindBuffer(G.ARRAY_BUFFER,bd.j);G.vertexAttribPointer(2,4,G.UNSIGNED_BYTE,false,0,0);
      G.bindBuffer(G.ARRAY_BUFFER,bd.w);G.vertexAttribPointer(3,4,G.UNSIGNED_BYTE,true,0,0);G.bindBuffer(G.ARRAY_BUFFER,bd.r);G.vertexAttribPointer(4,1,G.UNSIGNED_BYTE,false,0,0);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,bd.ib);
      for(const pt of wpParts(F.L)){const r=bd.b.parts[pt];if(r&&r[1])G.drawElements(G.TRIANGLES,r[1],G.UNSIGNED_SHORT,r[0]*2)}})}
  catch(e){WKP.err++;console.error('bridge crew',e)}
  finally{G.disableVertexAttribArray(4);G.disableVertexAttribArray(3);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,null);curMesh=null;G.useProgram(PM.p)}}
{const o=drawMesh;drawMesh=function(m,M){const r=o.apply(this,arguments);if(m&&m._capBr&&W&&W.bridge&&M)brCrewDraw(new Float32Array(M));return r}}
