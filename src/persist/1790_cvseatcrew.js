// ============================================================ AI crew at the corvette's empty stations (Matt, 16 Dec 2026; persistent galaxy only)
// Matt: "The corvette should have 'AI' people at the stations when it doesn't have players at the stations." The corvette's bridge
// (583_cvbridge.js) had no one in it: the autopilot held the helm and the AI gunners worked their modules unseen. Now, while you
// walk the bridge, a crew member of your line sits at every station you are not at: a pilot at the helm, hands on the yoke (the
// autopilot holding course), and an AI crew member at each socket station that holds a module (spine, port, starboard), hands
// on the firing grips at a Weapons or Payload Bay, typing at the keyboard at any other module. A Troop Bay's socket is a hatchway,
// so no one sits there; an empty socket's dark station stays empty. When you take a gunner's seat the crew member there stands
// aside (you leave the deck for the seat's view), and sits again when you come back: nobody is ever drawn where you are.
// Drawn as the capitals' bridge crew are (901_bridgecrew.js): the walk look's skinned people in the line's own uniform (no helmets),
// the sitting loop, two-bone reach for the hands. Graphics only, on each pilot's own screen: nothing is saved or sent, no seat,
// station, walk or solid changes, and the galaxy server's own page draws none. The Matron's grown bridge has no crew (no livery).
const CVSC={on:1,fwd:.3,y:.07,
  // the seats in the bridge's frame (metres; +z forward): helm, then sockets 0..2 as 583 places their stations
  seats:[{id:'helm',x:0,z:5.2,yaw:0},{i:0,x:0,z:-5.2,yaw:Math.PI},{i:1,x:3.6,z:-1.6,yaw:Math.PI/2},{i:2,x:-3.6,z:-1.6,yaw:-Math.PI/2}],
  // where the hands go, in the seat's own frame (x, y up from the deck, z toward the console)
  hands:{helm:[[.2,.95,.6],[-.2,.95,.6]],grip:[[.2,1.08,.42],[-.2,1.08,.42]],keys:[[.3,.92,.58],[-.3,.92,.58]]},tap:.02};
function cvscOn(){return!!(CVSC.on&&W&&W.cvBr&&!W.cvSeat&&typeof WKLOOK!=='undefined'&&WKLOOK.on&&WKP.ready&&!WKP.err&&!(typeof RGX!=='undefined'&&RGX.srv))}
// who sits where this frame: the helm always (you are walking), and every socket with a module that has a station
function cvscSeats(){const P=S.player,fac=S.unb?'pirate':P.faction;if(cvBrLine(fac)==='brood')return[];
  const K=cvKit(null,fac)||cvFit(P.cvm),hatch=typeof IW_ART!=='undefined'&&IW_ART.on&&IW_ART.troopBay,B=W.cvBr,out=[];
  for(const s of CVSC.seats){let kind='helm';if(s.id!=='helm'){const k=K[s.i];if(!k||(k==='troops'&&hatch))continue;kind=k==='weapons'||k==='payload'?'grip':'keys'}
    // never inside you: someone standing on the seat itself (not possible past the chair's solid, but kept safe)
    if(B&&!B.lv&&Math.hypot(B.x-s.x,B.z-s.z)<.35)continue;out.push({s,kind,k:K[s.i]})}
  return out}
function cvscLiv(fac,i){const line=cvBrLine(fac),st=line==='freehold'?'company':line==='pirate'?'unbound':line,key=st+i+(S.player.name||'');
  const C=CVSC.liv||(CVSC.liv={});if(!C[key]){const vi=(prHash('cvsc'+key)&6)|1;C[key]={L:iwLivery(st,i?(i%2?'officer':'crew'):'pilot',vi),tint:ONE3,ph:i*2.3+.7}}return C[key]}
const _cscM=new Float32Array(16),_cscT=new Float32Array(16),_cscQ={x:0,y:0,z:0,w:1};
// a hand's target in the seat's frame, as two-bone reach wants it: relative to the chest, in the body's frame (the chest read
// from the same pose without the reach)
function cvscIK(bd,clip,R,kind,ph,t){const N=WKP.H.bones;wpPose(bd,clip,null,1,null);const ch=_wpW[N.indexOf('spine_03')],cx=ch[12],cy=ch[13],cz=ch[14],sl=WKP.slim,
    H=CVSC.hands[kind],a=CVSC.tap,sw=Math.sin(t*.37+ph)*.03,
    tl=kind==='keys'?Math.max(0,Math.sin(t*9.1+ph))*a:kind==='helm'?Math.sin(t*.8+ph)*.01:0,tr=kind==='keys'?Math.max(0,Math.sin(t*8.3+ph*1.7+1.3))*a:kind==='helm'?Math.sin(t*.8+ph)*.01:0,
    f=(h,dy)=>[(h[0]+sw)/sl-cx,(h[1]+dy-R[1])-cy,(h[2]-R[2])/sl-cz];
  return{L:f(H[0],tl),R:f(H[1],tr)}}
function cvscDraw(){const B=W.cvBr,p=W.player;if(!B||!p)return;const L=cvscSeats();if(!L.length)return;const fac=S.unb?'pirate':S.player.faction;
  const m=cvBrMesh(S.player),oo=cvBrOff();qRot(p.q,oo[0],oo[1],oo[2],_u);const BM=new Float32Array(16);mModel(BM,p.x+_u.x,p.y+_u.y,p.z+_u.z,p.q,1,1,1);
  qRot(p.q,.2,1,-.28,_u);const l=hyp(_u.x,_u.y,_u.z);G.uniform3f(PM.u.uL,_u.x/l,_u.y/l,_u.z/l);G.uniform3fv(PM.u.uSun,m.sun||BR_SUN);G.uniform3fv(PM.u.uAmb,m.amb||BR_AMB);
  const g=wpInit(),P=g.P,t=W.t||0,vals={};G.useProgram(PM.p);for(const k of g.sync)vals[k]=G.getUniform(PM.p,PM.u[k]);
  G.useProgram(P.p);for(const k of g.sync){const v=vals[k];if(v==null)continue;if(k==='uVP')G.uniformMatrix4fv(P.u.uVP,false,v);else if(typeof v==='number')G.uniform1f(P.u[k],v);else if(v.length===4)G.uniform4fv(P.u[k],v);else G.uniform3fv(P.u[k],v)}
  if(P.u.uTx)G.uniform4f(P.u.uTx,0,0,0,0);G.uniform3fv(P.u.uEm,ZERO3);G.uniform1f(P.u.uA,1);G.uniform3fv(P.u.uTint,ONE3);
  for(let i=0;i<5;i++)G.enableVertexAttribArray(i);
  try{L.forEach(({s,kind},n)=>{const idx=s.id==='helm'?0:s.i+1,F=cvscLiv(fac,idx),bd=g.B[idx&1],ph=F.ph,clip={c:'Sitting_Idle_Loop',t:t+ph*3,loop:true},
      R=[0,CVSC.y,CVSC.fwd],ik=cvscIK(bd,clip,R,kind,ph,t),Sk=wpPose(bd,clip,null,1,ik);
      wpFingers(bd,Sk,kind==='keys'?.3:.85,kind==='keys'?.3:.85);
      mModel(_cscT,s.x+Math.sin(s.yaw)*CVSC.fwd,CVSC.y,s.z+Math.cos(s.yaw)*CVSC.fwd,qAxis(0,1,0,s.yaw,_cscQ),WKP.slim,1,WKP.slim);wpM(_cscM,BM,_cscT);
      G.uniformMatrix4fv(P.u.uM,false,_cscM);G.uniformMatrix4fv(P.u['uBn[0]']||P.u.uBn,false,Sk);G.uniform3fv(P.u['uPal[0]']||P.u.uPal,wpPal(F,g.pal));
      G.bindBuffer(G.ARRAY_BUFFER,bd.p);G.vertexAttribPointer(0,3,G.FLOAT,false,0,0);G.bindBuffer(G.ARRAY_BUFFER,bd.nn);G.vertexAttribPointer(1,3,G.FLOAT,false,0,0);G.bindBuffer(G.ARRAY_BUFFER,bd.j);G.vertexAttribPointer(2,4,G.UNSIGNED_BYTE,false,0,0);
      G.bindBuffer(G.ARRAY_BUFFER,bd.w);G.vertexAttribPointer(3,4,G.UNSIGNED_BYTE,true,0,0);G.bindBuffer(G.ARRAY_BUFFER,bd.r);G.vertexAttribPointer(4,1,G.UNSIGNED_BYTE,false,0,0);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,bd.ib);
      for(const pt of wpParts(F.L)){const r=bd.b.parts[pt];if(r&&r[1])G.drawElements(G.TRIANGLES,r[1],G.UNSIGNED_SHORT,r[0]*2)}})}
  catch(e){WKP.err++;console.error('corvette crew',e)}
  finally{G.disableVertexAttribArray(4);G.disableVertexAttribArray(3);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,null);curMesh=null;G.useProgram(PM.p)}}
{const o=drawWorks;drawWorks=function(t){const r=o.apply(this,arguments);try{if(cvscOn()){cvscDraw();useMesh()}}catch(err){if(!cvConErr.n++)console.error(err)}return r}}
// the station labels say who is there
{const o=cvBrStations;cvBrStations=function(P){const L=o.apply(this,arguments);try{if(cvscOn()&&!(W.cvBr&&W.cvBr.lv)){const on=cvscSeats();for(const s of L){
    if(s.id==='helm'&&on.some(c=>c.s.id==='helm'))s.sub='AI pilot holding course · take the helm';
    else if(s.id&&s.id[0]==='s'&&on.some(c=>c.s.i===s.i)&&typeof s.sub==='string'&&!/AI (gunner|crew)/.test(s.sub))s.sub=(s.seat?'AI gunner · ':'AI crew · ')+s.sub}}}catch(e){}return L}}
