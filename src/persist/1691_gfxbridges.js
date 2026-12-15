//@src persist/1691_gfxbridges.js
// ============================================================ Graphics polish: capital bridges and the corvette interior (Matt, 15 Dec 2026)
// Matt, after the people and robots: "Also capital bridges" / "And Corvette interior". A look pass only, on Medium and High, on
// each pilot's own screen: no seat, console, use point, door, ladder, hatch, collision, crew place (1351) or helm view (1352)
// changes, and no room mesh gains a face (so 1628's flicker fix and the bridge cut-outs of 1400 and 1445 hold as they were).
// Low and the galaxy server's own page draw the bridges exactly as before.
// Phase 5 (1679_gfxrooms.js) gave the bridges you sit in the ship's deck and bulkhead plates and nothing else: the same plates
// on every chair and console, and flat light. Now, for every capital bridge (Escort, Destroyer, Carrier; Halcyon, Varkesh,
// Ostrova, Freehold, Unbound) and every corvette line's bridge, gunner seats, spine, upper deck, berths and captain's room:
//  - materials: only the room's own shell (deck, bulkheads, deckhead: its big flat faces, marked as the room is built) takes
//    the plates; furniture, consoles, seats, bunks and fittings get the plain brushed finish. A capital's plates are laid
//    larger, to its crew's size.
//  - light: the lamps each bridge is built with (its glow list: ceiling lamps, the holo table, console screens, the canopy, the
//    reactor, crystals, reading lamps) are baked at a lower strength and the twelve that matter most where you stand are lit
//    per pixel: pools and a shine on the deck, console glow on the crew's hands and faces (the crew take the same lamps, with
//    a rim light), darker corners. Pale furniture rolls off instead of whiting out.
//  - live screens: every console screen, wall board, helm panel and notice screen is drawn over by a card with its own
//    shader: scrolling readouts, level bars, a trace, a radar sweep with contacts, a star chart with a moving cursor, a
//    systems graph, in the screen's own colour. The capitals' console screens and aft boards keep their middle clear for the
//    text the game writes there. The holo table gets a turning grid, spreading rings and a cone of light (not the Unbound's).
//  - accents: a lit strip along the canopy's sill, the line's mark in its own colour on the aft bulkhead (not the Unbound's), and
//    small things aboard the corvette (see bgxCvDeco). These are a separate small mesh drawn with the room, proud of what
//    it sits on by a centimetre or more.
// Also here: a soft roll-off for props standing under a wreck's lamps (the security robot's white shell blew out).
// bgxSet(false) (or ?bridges2=0) puts the bridges back as phase 5 drew them.
// See "Graphics polish: capital bridges and the corvette interior" in PLANETFALL_DESIGN.md.
const BGX={on:true,err:null,N:12,bake:.6,gain:{cap:1.4,cv:2.3},soft:2.2,rim:.5,white:.3,
  cnt:{cap:0,cv:0,cards:0,crew:0,tag:0,deco:0,roll:0,built:0},
  Lp:new Float32Array(36),Lc:new Float32Array(48),Ba:new Float32Array(16),Bb:new Float32Array(16),Z0:new Float32Array(8),
  Mr:new Float32Array(16),Mc:new Float32Array(16),v:new Float32Array(16),vp:new Float32Array(16),
  // the plates: a capital's bridge is built to its crew's size (2.45 times a person), so its plates are laid larger
  TH:null,roll:{cap:[.68,3.2],cv:[.78,1.8]},wroll:[.66,2.6],_b:null,frame:null,prog:null};
try{if(/[?&]bridges2=0/.test(location.search))BGX.on=false}catch(e){}
function bgxQ(){return BGX.on&&typeof RRM!=='undefined'&&!RGX.srv?rrmQ():null}
function bgxSet(on){BGX.on=!!on;try{for(const k in MESH)if(k.startsWith('capbr_')||k.startsWith('cvbr'))delete MESH[k];curMesh=null}catch(e){}return BGX.on}
// ---- the mesh shader: one more line, a soft roll-off of what is not lit from inside (uBq: knee, strength; zero on every
// draw but a bridge's and a wreck's props)
{const o=program;program=function(vs,fs,at){const A1='void main(){',A3='vec3 col=mix(lit,c,vC.a)+uEm;';
  if(RGX.srv||typeof fs!=='string'||fs.indexOf('uniform vec4 uTx;')<0||fs.indexOf('uBq')>=0||fs.indexOf('rgxHull(')>=0||fs.indexOf(A1)<0||fs.indexOf(A3)<0)return o.apply(this,arguments);
  const f2=fs.replace(A1,'uniform vec2 uBq;'+A1).replace(A3,A3+'if(uBq.x>0.){vec3 bh=max(col-uBq.x,0.);col=mix(min(col,vec3(uBq.x))+bh/(1.+bh*uBq.y),col,clamp(vC.a,0.,1.));}');
  try{return o.call(this,vs,f2,at)}catch(e){BGX.err='shader: '+String(e&&e.message||e);console.warn('bridge look off:',e);return o.call(this,vs,fs,at)}}}
// ---- as a bridge is built: its lamps are kept, baked in at a lower strength, and its screens are noted
function bgxBake(glow){return(glow||[]).map(L=>{const M=L.slice();M[4]=(L[4]||0)*BGX.bake;return M})}
function bgxKeep(glow){const b=BGX._b;if(b)for(const L of glow||[])b.glow.push([L[0],L[1],L[2],[L[3][0],L[3][1],L[3][2]],L[4]||0,L[5]||1])}
{const o=capBrLight;capBrLight=function(d,T,glow){if(!BGX._b)return o.apply(this,arguments);bgxKeep(glow);return o.call(this,d,T,bgxBake(glow))}}
{const o=cvBrLight;cvBrLight=function(d,T,glow){if(!BGX._b)return o.apply(this,arguments);bgxKeep(glow);return o.call(this,d,T,bgxBake(glow))}}
{const o=cvUpLight;cvUpLight=function(d,s0,glow){if(!BGX._b)return o.apply(this,arguments);bgxKeep(glow);return o.call(this,d,s0,bgxBake(glow))}}
{const o=cvBrScreen;cvBrScreen=function(f,w,h,T,col,on,rn,kind){const b=BGX._b;
  if(b&&on&&!T.org)try{const g=f(0,0,-.072),t=g.T;b.scr.push({p:[t.px,t.py,t.pz],q:{x:t.q.x,y:t.q.y,z:t.q.z,w:t.q.w},w:w-.13,h:h-.13,col:[col[0],col[1],col[2]],kind})}catch(e){}
  return o.apply(this,arguments)}}
// the room's own shell (a doubled normal, as 1679 marks a station's): big flat faces in the room's greys, and the faces
// that lie on its deck, against its walls or under its deckhead. bx: the room's boxes [x0, z0, x1, z1, y0, y1]
function bgxTag(d,min,bx,ms,tw,tc){let n=0;for(let i=0;i+29<d.length;i+=30){if(d[i+9]>.3)continue;const nx=d[i+3],ny=d[i+4],nz=d[i+5];if(nx*nx+ny*ny+nz*nz>1.5)continue;
    const r=d[i+6],g=d[i+7],b=d[i+8],mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx>.04&&(mx-mn)/mx>.42)continue;
    let big=0,mid=0;for(let a=0;a<3;a++){const e=Math.max(d[i+a],d[i+10+a],d[i+20+a])-Math.min(d[i+a],d[i+10+a],d[i+20+a]);if(e>min)big++;if(e>ms)mid++}
    let hit=big>=2;
    if(!hit&&mid>=2){const cx=(d[i]+d[i+10]+d[i+20])/3,cy=(d[i+1]+d[i+11]+d[i+21])/3,cz=(d[i+2]+d[i+12]+d[i+22])/3;
      for(const B of bx){if(cx<B[0]-.3||cx>B[2]+.3||cz<B[1]-.3||cz>B[3]+.3||cy<B[4]-.3||cy>B[5]+.3)continue;
        if(ny>.9?Math.abs(cy-B[4])<.09:ny<-.7?cy>B[5]-tc:Math.abs(ny)<.75&&(cx<B[0]+tw||cx>B[2]-tw||cz<B[1]+tw||cz>B[3]-tw)){hit=true;break}}}
    if(!hit)continue;for(let j=0;j<3;j++){const o=i+j*10;d[o+3]*=2;d[o+4]*=2;d[o+5]*=2}n++}
  return n}
function bgxFinish(m,X,min,ms,tw,tc){const n=bgxTag(m.data,min,X.box,ms,tw,tc);if(n){G.bindBuffer(G.ARRAY_BUFFER,m.buf);G.bufferSubData(G.ARRAY_BUFFER,0,m.data);curMesh=null}BGX.cnt.tag+=n;BGX.cnt.built++;return n}
// a frame recorder: stands in for the mesh builder under capFr and cvFr, and keeps where the frame put it
function bgxRec(){return{T:null,set(px,py,pz,q,k){this.T={p:[px||0,py||0,pz||0],q:q?{x:q.x,y:q.y,z:q.z,w:q.w}:q0(),k:k||1};return this}}}
// ---- the cards: six vertices each of position, uv, colour and kind, seed and aspect. ax 'xy': a screen facing along the
// frame's z; 'xz': lying flat, its top along +z
const _bgxv={x:0,y:0,z:0};
function bgxCard(L,p,q,ax,w,h,col,kind,seed){const C=(sx,sy)=>{if(ax==='xz')qRot(q,sx*w/2,0,sy*h/2,_bgxv);else qRot(q,sx*w/2,sy*h/2,0,_bgxv);return[p[0]+_bgxv.x,p[1]+_bgxv.y,p[2]+_bgxv.z]};
  const a=C(-1,-1),b=C(1,-1),c=C(1,1),d=C(-1,1),asp=w/h,put=(P,u,v)=>L.push(P[0],P[1],P[2],u,v,col[0],col[1],col[2],kind,seed,asp);
  put(a,0,0);put(b,1,0);put(c,1,1);put(a,0,0);put(c,1,1);put(d,0,1)}
function bgxPack(op,ad){const A=new Float32Array(op.length+ad.length);A.set(op,0);A.set(ad,op.length);const buf=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,buf);G.bufferData(G.ARRAY_BUFFER,A,G.STATIC_DRAW);curMesh=null;return{buf,nO:op.length/11,nA:ad.length/11,data:A}}
// ---- a capital's cards and accents
function bgxCapCards(line,cls,T){const op=[],ad=[],R=bgxRec(),pir=line==='pirate';let sd=1;
  for(const c of BRIDGE.cons){if(c.id==='cmd'||c.id==='strat'||c.id==='hatch')continue;const col=hexRGB(c.col),q=c.face?qLook(c.face[0],0,c.face[1],0,1,0,q0()):qLook(-c.x,0,-c.z+2,0,1,0,q0()),f=capFr(R,[c.x,0,c.z],q);
    const sk=c.face?CBS_FWD.k:1,s=f.sub(0,c.face?CBS_FWD.y:3.35,-.5,cvRx(-.2));s(0,0,(pir?.54:.14)+.045);bgxCard(op,R.T.p,R.T.q,'xy',3.62,1.72*sk,col,0,sd++)}
  // the three boards on the aft bulkhead: the game writes three lines in the middle of each
  if(!pir)[-9,0,9].forEach((x,i)=>{const c=[T.GL,T.AM,T.GL][i],f=capFr(R,[x,6.6,-14.75],cvRy(0)),w=line==='halcyon'?3.84:line==='ostrova'?4.6:6.84,h=line==='ostrova'?2.7:3.44;f(0,-.06,.235);bgxCard(op,R.T.p,R.T.q,'xy',w,h-.14,c,2,sd++)});
  // the escort's plotting scope (port wall, aft)
  if(cls==='escort'){const f=capFr(R,[-22+.12,5.9,-4.1],cvRy(Math.PI/2));f(0,-.12,.215);bgxCard(op,R.T.p,R.T.q,'xy',3.26,3.9,T.GL,1,sd++)}
  // the holo table
  if(!pir){const k=T.tabN<=6?1.07:T.tabN<=8?1.04:1,q=q0();bgxCard(ad,[0,2.215,2],q,'xz',6.3*k,6.3*k,T.GL,4,3);bgxCard(ad,[0,2.9,2],q,'xz',6.9,6.9,T.GL,4,11);
    bgxCard(ad,[0,3.05,2],q,'xy',3.4,1.9,T.GL,5,1);bgxCard(ad,[0,3.05,2],cvRy(Math.PI/2),'xy',3.4,1.9,T.GL,5,2)}
  return bgxPack(op,ad)}
function bgxCapDeco(line,cls,T,pal){const g=new GB(),bx=(x,y,z,w,h,d,col,em,q)=>g.set(x,y,z,q).box(w,h,d,col,em),F=pal.c[5]||T.GL,FL=mixC(F,[1,1,1],.25);
  // a lit strip along the canopy's sill and under its header, so the frame reads against space
  if(line==='freehold'||line==='halcyon'||line==='ostrova'){bx(0,1.8,14.34,34.6,.07,.07,mixC(T.GL,[1,1,1],.15),.7);for(const s of[-1,1])bx(s*17.72,5.6,14.34,.07,7.5,.07,scaleC(T.GL,.8),.45)}
  if(line==='pirate')bx(0,1.8,14.3,30,.06,.06,T.AM,.55);
  // side window sills: a second, dimmer line under the header
  if(!T.slit&&line!=='pirate')for(const s of[1,-1])for(let i=0;i<4;i++){if(!T.sw[s][i])continue;const za=CAPBR_Z[i+2],zb=CAPBR_Z[i+3];bx(s*21.22,9.1,(za+zb)/2,.07,.06,zb-za-.5,scaleC(T.GL,.8),.5)}
  // the line's mark on the aft bulkhead, over the middle board (the Unbound hang a banner instead)
  if(line!=='pirate'){const z=-14.9,y=10.02;bx(0,y,z,7.2,.86,.12,T.DK);bx(0,y+.47,z+.012,7.3,.07,.14,T.TR);bx(0,y-.47,z+.012,7.3,.07,.14,T.TR);const zf=z+.068;
    for(const s of[-1,1])for(let i=0;i<4;i++)bx(s*(1.5+i*.55),y,zf,.38-i*.05,.2,.03,i?scaleC(F,1-i*.18):FL,.75-i*.12);
    if(line==='halcyon'){g.set(0,y,zf,cvRx(Math.PI/2)).torus(.27,.045,20,4,FL,.9);g.set(0,y,zf,cvRx(Math.PI/2)).cyl(.09,.09,.04,10,FL,.95)}
    else if(line==='varkesh'){for(const s of[-1,1])for(let i=0;i<2;i++)bx(s*.17,y+.13-i*.26,zf,.44,.1,.03,FL,.9,cvRz(-s*.62))}
    else if(line==='ostrova'){bx(0,y,zf,.38,.38,.03,FL,.9,cvRz(Math.PI/4));for(const s of[-1,1])bx(s*.52,y,zf,.16,.16,.03,scaleC(FL,.8),.8,cvRz(Math.PI/4))}
    else for(let i=0;i<3;i++)bx(-.3+i*.3,y-.16+i*.08,zf,.16,.28+i*.16,.03,FL,.9)}
  // a class plate by the hatch: one, two or three bars
  {const n=cls==='escort'?1:cls==='carrier'?3:2;if(line!=='pirate'){bx(18.7,8.6,-14.88,1.5,.7,.1,T.DK);for(let i=0;i<n;i++)bx(18.7-(n-1)*.2+i*.4,8.6,-14.823,.22,.42,.03,T.AM,.8)}}
  if(!g.d.length)return null;capBrLight(g.d,T,[]);return g.upload()}
{const o=capBrMesh;capBrMesh=function(F){const Q=bgxQ();if(!Q)return o.apply(this,arguments);let m;const b=BGX._b={glow:[],scr:[]};
  try{m=o.apply(this,arguments)}finally{BGX._b=null}
  try{if(m&&!m._brx&&b.glow.length){const line=capBrLine(F),cls=capBrCls(F),pal=mdlPal(line==='freehold'?fmFac(F.fac):line),T=capBrSty(line,cls,pal),H=T.H||11;
    // a lamp's pool on the deck becomes the lamp over it; screens, the table, the reactor and the canopy light from where they are
    const L=b.glow.map(g=>g[1]<=2.1&&g[5]>=5?{p:[g[0],Math.min(H-2.4,7.4),g[2]],c:g[3],k:g[4]*1.5,re:g[5]*1.4}:{p:[g[0],g[1],g[2]],c:g[3],k:g[4],re:g[5]});
    m._brx={kind:'cap',line,cls,L,th:'cap',box:[[-22,-15,22,15,0,H]],ao:.5,eye:4.2,ahead:8};bgxFinish(m,m._brx,2.6,1.1,.5,1.3);
    try{m._brx.cards=bgxCapCards(line,cls,T)}catch(e){BGX.err='cap cards: '+String(e&&e.message||e)}
    try{m._brx.deco=bgxCapDeco(line,cls,T,pal)}catch(e){BGX.err='cap deco: '+String(e&&e.message||e)}}}catch(e){BGX.err='cap build: '+String(e&&e.message||e)}
  return m}}
// ---- the corvette's cards and small things
function bgxCvCards(line,T,scr){const op=[],ad=[],R=bgxRec();let sd=1,gen=0;
  for(const s of scr){let k=s.kind==='weapons'?1:s.kind==='payload'?7:null;if(k==null){const a=s.w/s.h;k=a>3.4?3:[6,3,7,3][gen++%4]}bgxCard(op,s.p,s.q,'xy',s.w,s.h,s.col,k,sd++)}
  // the helm's three panels (583_cvbridge.js cvBrHelm)
  {const f=cvFr(R,[0,0,5.2],cvRy(0));for(const[sx,ya,k]of[[0,0,1],[-1.07,-.32,7],[1.07,.32,3]]){const s=f.sub(sx,.92,.98-Math.abs(sx)*.13,qMul(cvRy(ya),cvRx(-.55),q0()));s(0,.062,0);bgxCard(op,R.T.p,R.T.q,'xz',.9,.38,T.GL,k,sd++)}}
  // the module console's table
  if(line!=='pirate'){const n=T.tabN,k=n===4?1.4:n<=6?1.08:n<=9?1.03:1;bgxCard(ad,[0,1.066,.2],q0(),'xz',1.96*k,1.96*k,T.GL,4,5);bgxCard(ad,[0,1.5,.2],q0(),'xy',1.3,.95,T.GL,5,1);bgxCard(ad,[0,1.5,.2],cvRy(Math.PI/2),'xy',1.3,.95,T.GL,5,2)}
  return bgxPack(op,ad)}
// small things that fit where nothing is used or walked: all on walls, shelves and tops
function bgxCvDeco(line,T,pal){const g=new GB(),bx=(x,y,z,w,h,d,col,em,q)=>g.set(x,y,z,q).box(w,h,d,col,em),F=pal.c[5]||T.GL,FL=mixC(F,[1,1,1],.25),X=CVBR.room.x,Z=CVBR.room.z,U=typeof CVUP!=='undefined'&&!CVUP.off?CVUP:null;
  // the bridge: a lit strip along the bow windows' sill, the line's mark on the aft bulkhead under the header screen
  if(line==='pirate')bx(0,T.win[0]+.035,Z-.34,6.2,.03,.03,scaleC(T.AM,.8),.4);else bx(0,T.win[0]+.035,Z-.34,6.2,.03,.03,mixC(T.GL,[1,1,1],.15),.7);
  if(line!=='pirate'){const y=1.92,z=-Z+.075;bx(0,y,z,1.44,.2,.03,T.DK);for(const s of[-1,1])for(let i=0;i<3;i++)bx(s*(.3+i*.16),y,z+.02,.1,.07,.012,i?scaleC(F,1-i*.2):FL,.75-i*.12);bx(0,y,z+.02,.09,.09,.012,FL,.9,cvRz(Math.PI/4))}
  if(U){const Y=U.y,Hh=U.h,XU=U.x;
    // the crew deck: a row of pips over the door, on both its sides
    for(let i=0;i<4;i++)bx(-.18+i*.12,Y+2.14,U.pz+.09,.07,.035,.012,i?scaleC(F,.9):FL,.8);
    for(let i=0;i<4;i++)bx(-.18+i*.12,Y+2.14,U.pz-.09,.07,.035,.012,i?scaleC(F,.9):FL,.8);
    // small things that say people live here (all set a centimetre into what they stand on, so nothing shares a plane):
    // a stowage case and a bedroll on the locker tops
    bx(-XU+.25,Y+2.068,1.05,.3,.18,.34,T.DK);bx(-XU+.25,Y+2.088,1.05,.308,.04,.348,scaleC(F,.8),.25);bx(-XU+.25,Y+2.068,.9,.316,.05,.03,T.MT);
    g.set(XU-.25,Y+2.086,-2.95,cvRx(Math.PI/2)).cyl(.11,.11,.72,10,[.34,.37,.33]);for(const e of[-1,1])g.set(XU-.25,Y+2.086,-2.95+e*.2,cvRx(Math.PI/2)).cyl(.116,.116,.04,10,T.DK);
    // a notice board on the berths' side of the partition, with the watch bill pinned up
    {const z=U.pz-.079,x=-1.75,y=Y+1.45;bx(x,y,z,.8,.56,.03,scaleC(T.DK,1.15));bx(x,y+.3,z-.004,.86,.04,.034,T.MT);bx(x,y-.3,z-.004,.86,.04,.034,T.MT);
      bx(x-.2,y+.04,z-.019,.26,.34,.016,[.74,.74,.7]);bx(x+.14,y+.09,z-.019,.2,.2,.016,[.7,.72,.74],0,cvRz(.06));bx(x+.16,y-.14,z-.019,.24,.1,.016,mixC(F,[.7,.7,.7],.5));
      for(let i=0;i<4;i++)bx(x-.2,y+.14-i*.06,z-.03,.19,.012,.01,[.3,.32,.34]);bx(x+.33,y+.2,z-.022,.05,.05,.02,T.AM,.7)}
    // the captain's desk: a datapad left awake and two manuals
    {const f=cvFr(g,[XU-.4,Y,4.0],cvRy(-Math.PI/2));f(.3,.785,.2,cvRy(.25)).box(.2,.04,.14,T.DK);f(.3,.806,.2,cvRy(.25)).box(.16,.008,.1,mixC(T.GL,[1,1,1],.2),.8);
      f(-.22,.783,.24,cvRy(-.12)).box(.22,.036,.16,scaleC(F,.55));f(-.22,.818,.24,cvRy(.2)).box(.2,.04,.15,[.5,.47,.4])}}
  if(!g.d.length)return null;
  // lit like the room: the corners and the deckhead fall away
  cvBrLight(g.d,T,[]);return g.upload()}
{const o=cvBrMesh;cvBrMesh=function(P){const Q=bgxQ();if(!Q)return o.apply(this,arguments);let m;const b=BGX._b={glow:[],scr:[]};
  try{m=o.apply(this,arguments)}finally{BGX._b=null}
  try{if(m&&!m._brx&&b.glow.length){const fac=S.unb?'pirate':P.faction,line=cvBrLine(fac),pal=mdlPal(line==='freehold'?fmFac(fac):line),T=cvBrSty(line,pal),H=CVBR.room.h;
    const L=b.glow.map(g=>({p:[g[0],g[1],g[2]],c:g[3],k:g[4],re:Math.max(g[5],1.5)}));
    // the bridge's own ceiling lamps (583 bakes them as a general lift of the deck): lamps where its fittings hang
    const lt=T.LT||[1,.95,.86];if(line==='halcyon'){for(const z of[.2,4.6,-4.6])L.push({p:[0,H-.5,z],c:lt,k:.2,re:2.6})}
    else if(line==='pirate'){for(const[x,z]of[[-1.8,-4.6],[2,-2.2],[-2.2,1.6],[1.7,4.4],[0,-3]])L.push({p:[x,H-.7,z],c:lt,k:.2,re:2.3})}
    else for(const s of[-1,1])for(const z of[-5.2,-1.6,2,5])L.push({p:[s*2.2,H-.45,z],c:lt,k:.17,re:2.5});
    const box=[[-CVBR.room.x,-CVBR.room.z,CVBR.room.x,CVBR.room.z,0,H]];if(typeof CVUP!=='undefined'&&!CVUP.off)box.push([-CVUP.x,CVUP.z0,CVUP.x,CVUP.z1,CVUP.y,CVUP.y+CVUP.h]);
    m._brx={kind:'cv',line,L,th:'cv',box,ao:.42,eye:CVBR.eye,ahead:2.5,org:!!T.org};bgxFinish(m,m._brx,1.5,.42,.22,.3);
    if(!T.org){try{m._brx.cards=bgxCvCards(line,T,b.scr)}catch(e){BGX.err='cv cards: '+String(e&&e.message||e)}
      try{m._brx.deco=bgxCvDeco(line,T,pal)}catch(e){BGX.err='cv deco: '+String(e&&e.message||e)}}}}catch(e){BGX.err='cv build: '+String(e&&e.message||e)}
  return m}}
// ---- a frame: the lamps nearest where you stand and look, in the shader's own space (relative to the camera)
function bgxLamps(X,M,Q){const Lp=BGX.Lp,Lc=BGX.Lc,N=BGX.N,L0=X.L;Lp.fill(0);Lc.fill(0);if(!L0.length)return 0;
  const B=X.kind==='cap'?W.bridge:W.cvBr;if(!B)return 0;const ey=X.eye+(B.cy||0),yaw=B.yaw||0,rx=(B.x||0)+Math.sin(yaw)*X.ahead,rz=(B.z||0)+Math.cos(yaw)*X.ahead;
  const best=[];for(let i=0;i<L0.length;i++){const L=L0[i];if(!(L.k>0))continue;const dd=(L.p[0]-rx)**2+((L.p[1]-ey)*(X.kind==='cv'?2.2:1))**2+(L.p[2]-rz)**2,sc=L.k*Math.exp(-dd/(L.re*L.re*5+(X.kind==='cap'?90:8)));
    let j=best.length;best.push(null);while(j>0&&best[j-1][0]<sc){best[j]=best[j-1];j--}best[j]=[sc,i];if(best.length>N+1)best.pop()}
  const s9=best.length>N?best[N][0]:0;let n=0;
  for(let j=0;j<best.length&&j<N;j++){const L=L0[best[j][1]],sc=best[j][0],w=s9<=0?1:clamp((sc-s9)/Math.max(1e-6,s9*.6),0,1);if(w<=0)continue;
    const k=L.k/(1+BGX.soft*L.k)*BGX.gain[X.kind]*Q.lit*w,wh=BGX.white,lm=(L.c[0]+L.c[1]+L.c[2])/3,x=L.p[0],y=L.p[1],z=L.p[2];
    Lp[n*3]=M[0]*x+M[4]*y+M[8]*z+M[12];Lp[n*3+1]=M[1]*x+M[5]*y+M[9]*z+M[13];Lp[n*3+2]=M[2]*x+M[6]*y+M[10]*z+M[14];
    Lc[n*4]=(L.c[0]+(lm-L.c[0])*wh)*k;Lc[n*4+1]=(L.c[1]+(lm-L.c[1])*wh)*k;Lc[n*4+2]=(L.c[2]+(lm-L.c[2])*wh)*k;Lc[n*4+3]=1/(L.re*L.re);n++}
  return n}
function bgxTheme(k){if(!BGX.TH){const s=RRM.TH.ship;BGX.TH={cv:Object.assign({},s,{gloss:.8,amb:.78}),cap:Object.assign({},s,{s:[1/5.4,1/7.2,1/5.8],gloss:.85,amb:.78,grime:.05})}}return BGX.TH[k]}
function bgxBegin(m,M,Q){const X=m._brx,u=PM.u,T=bgxTheme(X.th);G.useProgram(PM.p);if(!rrmMatOn(T))return false;
  // drawn relative to the camera, so the lamps and the eye are exact however far out the ship is
  const rel=typeof CAMREL==='undefined'||!CAMREL,Mr=BGX.Mr;for(let i=0;i<16;i++)Mr[i]=M[i];
  if(rel){Mr[12]-=cam.x;Mr[13]-=cam.y;Mr[14]-=cam.z;for(let i=0;i<16;i++)BGX.v[i]=V[i];BGX.v[12]=BGX.v[13]=BGX.v[14]=0;mMul(BGX.vp,Pm,BGX.v);G.uniformMatrix4fv(u.uVP,false,BGX.vp)}
  else{BGX.Mc.set(M);BGX.Mc[12]-=cam.x;BGX.Mc[13]-=cam.y;BGX.Mc[14]-=cam.z}
  const Ml=rel?Mr:BGX.Mc,nl=bgxLamps(X,Ml,Q),Ba=BGX.Ba,Bb=BGX.Bb;Ba.fill(0);Bb.fill(0);
  X.box.forEach((b,i)=>{if(i>3)return;Ba[i*4]=b[0];Ba[i*4+1]=b[1];Ba[i*4+2]=b[2];Ba[i*4+3]=b[3];Bb[i*4]=b[4];Bb[i*4+1]=b[5];Bb[i*4+2]=Q.ao*X.ao});
  G.uniform4fv(rrmU(PM,'uRZx'),BGX.Z0);G.uniform4fv(rrmU(PM,'uRZy'),BGX.Z0);G.uniform4fv(rrmU(PM,'uRBa'),Ba);G.uniform4fv(rrmU(PM,'uRBb'),Bb);
  const a=rrmU(PM,'uRLp'),c=rrmU(PM,'uRLc');if(a)G.uniform3fv(a,BGX.Lp);if(c)G.uniform4fv(c,BGX.Lc);
  G.uniform4f(u.uRx,Q.mat,nl?1:.0001,Q.em,(W&&W.t||0)%600);G.uniform4f(u.uRy,1,T.gloss,0,nl?T.amb:1);if(u.uBq){const r=BGX.roll[X.kind];G.uniform2f(u.uBq,r[0],r[1])}
  // the crew take the same lamps (their shader keeps its own uniforms)
  BGX._crew=null;if(nl&&X.kind==='cap')try{const g=typeof WKP!=='undefined'&&WKP.ready&&!WKP.err&&wpInit(),P=g&&g.P;if(P&&P.u.uRx){G.useProgram(P.p);G.uniform4f(P.u.uRx,0,.8,0,0);const pa=rrmU(P,'uRLp'),pc=rrmU(P,'uRLc');if(pa)G.uniform3fv(pa,BGX.Lp);if(pc)G.uniform4fv(pc,BGX.Lc);if(P.u.uRy)G.uniform4f(P.u.uRy,0,0,BGX.rim,T.amb);BGX._crew=P;BGX.cnt.crew++;G.useProgram(PM.p)}}catch(e){G.useProgram(PM.p)}
  BGX._rel=rel;BGX.frame={m,M:new Float32Array(rel?Mr:BGX.Mc)};BGX.cnt[X.kind]++;return true}
function bgxEnd(){try{const u=PM.u;G.useProgram(PM.p);G.uniform4f(u.uRx,0,0,0,0);G.uniform4f(u.uRy,0,0,0,1);if(u.uBq)G.uniform2f(u.uBq,0,0);
    if(BGX._rel)G.uniformMatrix4fv(u.uVP,false,VP);
    const P=BGX._crew;if(P){G.useProgram(P.p);G.uniform4f(P.u.uRx,0,0,0,0);G.useProgram(PM.p);BGX._crew=null}}catch(e){}}
{const o=drawMesh;drawMesh=function(m,M){
  // props under a wreck's lamps (the security robot's white shell): a soft roll-off, for their draw only
  if(RRM.live&&RRM.th==='wreck'&&m&&m!==RRM.rm&&PM.u.uBq&&BGX.on){G.uniform2f(PM.u.uBq,BGX.wroll[0],BGX.wroll[1]);BGX.cnt.roll++;try{return o.apply(this,arguments)}finally{G.uniform2f(PM.u.uBq,0,0)}}
  if(!(m&&m._wlBr&&m._brx&&M))return o.apply(this,arguments);
  const Q=bgxQ();if(!Q||!PM||!PM.u.uRx||typeof WKLOOK==='undefined'||!WKLOOK.on||!WKLOOK.tex)return o.apply(this,arguments);
  let on=false;try{on=bgxBegin(m,M,Q)}catch(e){if(!BGX.err)BGX.err='begin: '+String(e&&e.message||e)}
  if(!on){bgxEnd();return o.apply(this,arguments)}
  // phase 5's flat pass and the walk look's plates stand down for this draw; the crew (901) are drawn inside it as before
  m._wlBr=0;const a=Array.prototype.slice.call(arguments);if(BGX._rel)a[1]=BGX.Mr;
  // the accents go first: the crew and the helm's view are drawn straight after the room (901, 1352) and leave their own shaders set
  try{const d=m._brx.deco;if(d){a[0]=d;o.apply(this,a);BGX.cnt.deco++;a[0]=m}return o.apply(this,a)}
  finally{m._wlBr=1;bgxEnd()}}}
// ---- the cards, drawn after the whole 3D view (so nothing drawn later paints over the holo) and before the bloom
const BGX_VS='attribute vec3 aP;attribute vec2 aU;attribute vec4 aC;attribute vec2 aS;uniform mat4 uM,uVP;varying vec2 vU;varying vec4 vC;varying vec2 vS;void main(){vU=aU;vC=aC;vS=aS;gl_Position=uVP*(uM*vec4(aP,1.));}';
const BGX_FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float uT;uniform vec2 uK;varying vec2 vU;varying vec4 vC;varying vec2 vS;
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float bx(vec2 p,vec2 a,vec2 b){vec2 s=step(a,p)*step(p,b);return s.x*s.y;}
float ln(float d,float w){return 1.-smoothstep(w*.5,w,abs(d));}
// rows of letter-like blocks; the newest row at the bottom, stepping up
float gly(vec2 q,float cols,float rows,float sc,float sd){if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;float r=floor(q.y*rows)-sc,c=floor(q.x*cols);vec2 f=fract(vec2(q.x*cols,q.y*rows));
  float len=.3+.7*h1(vec2(r,sd+3.)),on=step(h1(vec2(c*1.37+sd,r*1.11)),.68)*step(c/cols,len);return on*step(.14,f.x)*step(f.x,.86)*step(.26,f.y)*step(f.y,.74)*(.55+.45*step(.8,h1(vec2(r,sd+9.))));}
float bars(vec2 q,float n,float sd,float sp){if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;float i=floor(q.x*n),fx=fract(q.x*n),tt=uT*sp+i*1.3+sd*5.,h=mix(h1(vec2(i,floor(tt)+sd)),h1(vec2(i,floor(tt)+1.+sd)),smoothstep(0.,1.,fract(tt)));
  return step(.18,fx)*step(fx,.82)*step(q.y,.2+.75*h)*step(.22,fract(q.y*9.));}
void main(){vec2 u=vU;float k=vC.a,sd=vS.x,asp=vS.y,a=0.,w=0.;vec3 c=vC.rgb;
  if(k>3.5&&k<5.5){
    // the holo: a turning grid with rings that spread (4), a cone of light (5); added to what is behind
    if(k<4.5){vec2 p=(u-.5)*2.;float r=length(p),an=atan(p.y,p.x)+uT*(sd>8.?-.07:.11);
      a=ln(fract(an*1.9099)-.5,.05)*.3*smoothstep(.12,.3,r)+ln(fract(r*(sd>8.?3.:4.)-uT*.16)-.5,.07)*.42+pow(fract(an/6.2832+uT*.05),10.)*.3;
      a=(a+.05)*(1.-smoothstep(.86,1.,r))*(sd>8.?.5:1.);}
    else{float x=abs(u.x-.5)*2.,cone=.25+.75*u.y;a=(1.-smoothstep(cone*.55,cone,x))*pow(1.-u.y,1.3)*(.16+.07*sin(u.y*46.-uT*5.+sd));}
    gl_FragColor=vec4(mix(c,vec3(1.),.2)*a*uK.y,0.);return;}
  if(k<.5){
    // a capital's console: a header, level bars left, a log right, a trace below; the middle is the game's own text
    a+=bx(u,vec2(.015,.9),vec2(.985,.955))*.85;a+=bars(vec2((u.x-.03)/.17,(u.y-.14)/.68),5.,sd,.55)*.8;
    a+=gly(vec2((u.x-.8)/.175,(u.y-.14)/.7),8.,7.,floor(uT*1.4+sd*9.),sd)*.8;
    float y=.065+.038*sin(u.x*26.+uT*3.1+sd*6.)*sin(u.x*5.-uT*1.2);a+=ln(u.y-y,.02)*step(.03,u.x)*step(u.x,.97)*.9;
    a+=(ln(u.x-.225,.006)+ln(u.x-.775,.006))*step(.13,u.y)*step(u.y,.86)*.25;}
  else if(k<1.5){
    // a radar: rings, a sweep, contacts that light as it passes; on a wide screen it sits to the right of level bars
    float wide=step(1.5,asp);vec2 p=(u-.5)*2.*vec2(asp,1.);p.x-=wide*(asp-1.05);float r=length(p),an=atan(p.y,p.x),sw=fract(an/6.2832+uT*.16+sd*.3);
    float d=step(r,.97);a+=(ln(r-.32,.03)+ln(r-.64,.03)+ln(r-.95,.035))*.5+(ln(p.x,.02)+ln(p.y,.02))*d*.22+pow(sw,6.)*.6*d;
    for(int i=0;i<5;i++){float fi=float(i),br=.18+.7*h1(vec2(fi,sd)),ba=6.2832*h1(vec2(fi+7.,sd));vec2 bp=br*vec2(cos(ba),sin(ba));float ph=fract(ba/6.2832+uT*.16+sd*.3);w+=(1.-smoothstep(.02,.075,length(p-bp)))*pow(ph,2.5)*(fi<1.5?1.:.0);a+=(1.-smoothstep(.02,.07,length(p-bp)))*pow(ph,2.5)*(fi<1.5?0.:1.);}
    if(wide>.5){a+=bars(vec2((u.x-.04)/.3,(u.y-.12)/.6),4.,sd,.7)*.8+bx(u,vec2(.04,.82),vec2(.36,.9))*.8;}}
  else if(k<2.5){
    // a wall board: lamps down each side, a ticker along the foot, corner marks round the game's text
    for(int s=0;s<2;s++){float x=s==0?u.x:1.-u.x;vec2 q=vec2((x-.025)/.075,(u.y-.16)/.7);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float i=floor(q.y*8.),f=fract(q.y*8.),on=step(.5,h1(vec2(i+float(s)*9.,floor(uT*.5+i*.37+sd))));a+=step(.2,f)*step(f,.8)*step(.15,q.x)*step(q.x,.85)*(.2+.7*on);}}
    {vec2 q=vec2(u.x*46.+floor(uT*5.),0.);float f=fract(u.x*46.);a+=step(.035,u.y)*step(u.y,.085)*step(.2,f)*step(f,.8)*step(.45,h1(vec2(floor(q.x),sd)))*.8;}
    vec2 e=min(u-vec2(.14,.2),vec2(.86,.84)-u);float cr=step(0.,min(e.x,e.y))*(1.-step(.012,min(e.x,e.y)))*step(max(e.x*asp,e.y),.09);a+=cr*.6;}
  else if(k<3.5){
    // a terminal: a header and a log that steps up, with a cursor
    float rows=floor(clamp(9./max(asp,.6)+2.,3.,9.)),cols=floor(rows*asp*1.9);a+=bx(u,vec2(.03,.87),vec2(.97,.93))*.85*step(asp,3.4);
    float top=asp>3.4?.9:.8;a+=gly(vec2((u.x-.04)/.92,(u.y-.08)/(top-.08)),cols,rows,floor(uT*1.1+sd*5.),sd)*.85;
    a+=bx(u,vec2(.04,.02),vec2(.04+.5/cols,.06))*step(.5,fract(uT*1.2))*.9;}
  else if(k<6.5){
    // a star chart: a faint grid, stars that twinkle, a cursor that goes from one to the next
    vec2 g=u*vec2(asp,1.)*6.;a+=(ln(fract(g.x)-.5,.03)+ln(fract(g.y)-.5,.03))*.1;vec2 cl=floor(g),f=fract(g),sp=vec2(h1(cl+sd),h1(cl+sd+17.));
    float st=step(.55,h1(cl+sd+5.));a+=st*(1.-smoothstep(.03,.12,length(f-(.2+.6*sp))))*(.6+.4*sin(uT*2.+h1(cl)*20.));
    float tt=uT*.22+sd,ti=floor(tt);vec2 pa=vec2(h1(vec2(ti,sd)),h1(vec2(ti,sd+4.))),pb=vec2(h1(vec2(ti+1.,sd)),h1(vec2(ti+1.,sd+4.)));vec2 cp=(.12+.76*mix(pa,pb,smoothstep(.1,.6,fract(tt))))*vec2(asp,1.),dq=abs(u*vec2(asp,1.)-cp);
    w+=ln(max(dq.x,dq.y)-.07,.016)*.9+ln(dq.x,.008)*step(dq.y,.16)*.3+ln(dq.y,.008)*step(dq.x,.16)*.3;a+=bx(u,vec2(.03,.9),vec2(.4,.95))*.7;}
  else{
    // a systems graph: a trace that runs, a filled level, bars at the right
    float x=u.x*6.+uT*.5+sd,y=.5+.2*sin(x)+.1*sin(x*2.7+1.)+.06*sin(x*6.1);float in1=step(.04,u.x)*step(u.x,.7);a+=ln(u.y-y,.035)*in1*.95+step(u.y,y)*step(.08,u.y)*in1*.1*step(.5,fract(u.x*30.));
    a+=bars(vec2((u.x-.74)/.23,(u.y-.1)/.74),4.,sd,.8)*.8+bx(u,vec2(.04,.9),vec2(.5,.95))*.8+ln(u.y-.08,.012)*in1*.4;}
  // the glass: dark, scan lines, a slow refresh band
  float sc=.5+.5*sin(u.y*120.),band=1.-smoothstep(0.,.08,abs(fract(u.y+uT*.07+sd*.3)-.5));
  vec3 col=c*.045+vec3(.004,.007,.01)+c*(.02*sc+.035*band)+mix(c,vec3(1.),.22)*a*(.86+.14*sc)+mix(vec3(1.,.42,.3),vec3(1.),.15)*w;
  vec2 ed=min(u,1.-u);col*=.55+.45*smoothstep(0.,.03,min(ed.x*asp,ed.y));
  gl_FragColor=vec4(col*uK.x,1.);}`;
function bgxCardsDraw(){const fr=BGX.frame;BGX.frame=null;if(!fr)return;const X=fr.m._brx,C=X&&X.cards;if(!C||!(C.nO+C.nA))return;const Q=bgxQ();if(!Q)return;
  if(BGX.prog===null){try{BGX.prog=program(BGX_VS,BGX_FS,['aP','aU','aC','aS'])}catch(e){BGX.prog=false;BGX.err='cards: '+String(e&&e.message||e);console.warn('bridge screens off:',e)}}
  const pr=BGX.prog;if(!pr)return;G.useProgram(pr.p);
  // relative to the camera, as the bridge was drawn
  for(let i=0;i<16;i++)BGX.v[i]=V[i];BGX.v[12]=BGX.v[13]=BGX.v[14]=0;mMul(BGX.vp,Pm,BGX.v);G.uniformMatrix4fv(pr.u.uVP,false,BGX.vp);G.uniformMatrix4fv(pr.u.uM,false,fr.M);
  G.uniform1f(pr.u.uT,typeof BGX.tfix==='number'?BGX.tfix:(W&&W.t||0)%900);G.uniform2f(pr.u.uK,Q.lit>.9?1:.92,Q.lit>.9?1:.85);
  G.bindBuffer(G.ARRAY_BUFFER,C.buf);attribs([3,2,4,2],11);G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL);G.disable(G.CULL_FACE);
  if(C.nO){G.disable(G.BLEND);G.depthMask(true);G.drawArrays(G.TRIANGLES,0,C.nO)}
  if(C.nA){G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);G.drawArrays(G.TRIANGLES,C.nO,C.nA);G.disable(G.BLEND);G.depthMask(true)}
  curMesh=null;BGX.cnt.cards+=(C.nO+C.nA)/6}
{const o=rgxBoomDraw;rgxBoomDraw=function(){const r=o.apply(this,arguments);try{bgxCardsDraw()}catch(e){BGX.frame=null;if(!BGX.err)BGX.err='cards draw: '+String(e&&e.message||e)}return r}}
