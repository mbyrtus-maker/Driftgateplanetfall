// ---- Walk look (graphics, 9 Dec 2026): PROTOTYPE, off in play until the user has seen it. The user liked the textures and
// the forms of a retro sci-fi shooter's interiors and wants the same richness in the walk-around while keeping our sci-fi look
// (no low resolution, no reduced palette). Two parts, each behind its own switch; nothing here touches where you stand, what
// blocks you, a store or a message, and flight draws exactly as before (the shader's uTx stays zero outside a walk).
//  - textures: the mesh shader's uTx paints the room meshes with floor plates (seams, rivets, some grating), wall panels in
//    staggered rows (a lit top edge, a shadowed foot, vents, darker skirting), ceiling panels, a chunky texel grain and grime,
//    all worked out from the mesh's own coordinates; glowing parts are left clean. People, robots and hulls are not painted.
//  - forms: chunkier architecture added while a room is built (iwBuild's wall, door and ceiling hooks in IW_ART): a deep
//    plinth, ribs with a foot and a collar every few metres, a 45 degree haunch where wall meets ceiling, a conduit along the
//    top, heavy ceiling beams, and a stepped surround on every door. All of it stays within 0.3 m of a wall (you walk 0.4 m
//    off it), above head height or around a door's own frame, so nothing new stands in your way.
// Switches: WKLOOK.on (everything), .tex, .forms; try it with ?walklook=1 on the page, or wlSet(true|false) from the console.
const WKLOOK={on:false,tex:true,forms:true,
  // texture: amount (0 to 1), texels per metre (the grain's size), grain strength, grime strength
  tx:[1,24,.04,.16]};
try{if(/[?&]walklook=1/.test(location.search))WKLOOK.on=true}catch(e){}
const WKLS={rm:null};
// switch it at run time: the room you stand in is rebuilt so the forms come and go too
function wlSet(on){WKLOOK.on=!!on;try{if(LR){LR.rm=null}if(HT){HT.rm=null}}catch(e){}return WKLOOK.on}
function wlTexOn(m){if(!PM.u.uTx)return;const k=WKLOOK.tx;G.uniform4f(PM.u.uTx,k[0],k[1],k[2],k[3])}
function wlTexOff(){try{if(PM.u.uTx){G.useProgram(PM.p);G.uniform4f(PM.u.uTx,0,0,0,0)}}catch(e){}}
// only the room's own meshes are painted: drawMesh turns the texture on for them and off for everything else (people, hulls)
{const o=drawMesh;drawMesh=function(m){if(WKLS.rm){const on=m===WKLS.rm||m===WKLS.rm2;if(on!==WKLS.cur){WKLS.cur=on;if(on)wlTexOn();else G.uniform4f(PM.u.uTx,0,0,0,0)}}return o.apply(this,arguments)}}
function wlWrapDraw(fn,get){return function(){const live=WKLOOK.on&&WKLOOK.tex&&PM&&PM.u.uTx;if(live){const H=get();WKLS.rm=H&&H.rm||null;WKLS.rm2=null;WKLS.cur=null}
  try{return fn.apply(this,arguments)}finally{if(live){WKLS.rm=null;WKLS.cur=null;wlTexOff()}}}}
lrDrawRoom=wlWrapDraw(lrDrawRoom,()=>LR);
htDrawRoom=wlWrapDraw(htDrawRoom,()=>HT);
// ---- forms. Long pieces are cut into lengths of at most 2.9 m so the prop-art pass chamfers every one of them
function wlRun(a,b,fn){const L=b-a;if(L<.05)return;const n=Math.max(1,Math.ceil(L/2.9)),s=L/n;for(let i=0;i<n;i++)fn(a+s*(i+.5),s-.02)}
const wlQ45=(hz)=>hz?qAxis(1,0,0,Math.PI/4,q0()):qAxis(0,0,1,Math.PI/4,q0());
{const o=IW_ART.walls;IW_ART.walls=function(x){const r=o.apply(this,arguments);try{if(WKLOOK.on&&WKLOOK.forms)wlWall(x)}catch(e){lrErr(e)}return r}}
function wlWall(o){const{bx,S0,R,hz,f,N,a,b,y0}=o,nn=hz?N[2]:N[0],H0=R.h,y1=y0+H0,MT=S0.metal,DK=S0.dark,TR=S0.trim,
    P=(al,y,w,h,col,dp,th,q,em)=>{const p=f-nn*dp;if(hz)bx(al,y,p,w,h,th,col,em,q);else bx(p,y,al,th,h,w,col,em,q)};
  const a0=a+.12,b0=b-.12;if(b0-a0<.6)return;
  // the plinth: a deep, dark foot along the wall with a lighter lip
  wlRun(a0,b0,(m,w)=>{P(m,y0+.21,w,.42,scaleC(DK,1.15),.1,.2);P(m,y0+.44,w,.05,scaleC(TR,.9),.13,.06)});
  // the haunch: a 45 degree block along the wall's head, and a conduit pair under it
  if(H0>=2.8&&!R.noceil){const q=wlQ45(hz);wlRun(a0,b0,(m,w)=>{P(m,y1-.02,w,.5,scaleC(MT,.92),.02,.5,q);P(m,y1-.62,w,.1,scaleC(MT,.7),.08,.1);P(m,y1-.78,w,.07,scaleC(S0.acc,.5),.07,.07)})}
  // ribs: a pilaster with a foot and a collar, and a lit slot in it, every three metres or so
  if(b0-a0<1.3)return;const n=Math.max(1,Math.floor((b0-a0)/2.9));const lit=IW_ART.lit?IW_ART.lit(S0):S0.lightC;
  for(let i=0;i<=n;i++){const al=a0+.55+(b0-a0-1.1)*i/n;P(al,y0+H0/2,.34,H0-.02,scaleC(MT,1.04),.1,.2);P(al,y0+.32,.48,.64,scaleC(DK,1.05),.14,.28);P(al,y0+Math.min(2.45,H0-.6),.46,.2,TR,.14,.26);
    if(!R.dimw)P(al,y0+1.45,.06,.9,lit,.205,.02,null,.8)}}
{const o=IW_ART.truss;IW_ART.truss=function(x){const r=o.apply(this,arguments);try{if(WKLOOK.on&&WKLOOK.forms)wlBeams(x)}catch(e){lrErr(e)}return r}}
// heavy beams across the ceiling (where the room has its light truss), with a chamfered cap where each meets the wall
function wlBeams(o){const{bx,R,nx,w,d,S0}=o;if(R.h<3.4)return;const y1=R.y+R.h,MT=scaleC(S0.metal,.95),DK=S0.dark;
  for(let i=1;i<nx;i++){const x=R.x0+w*i/nx;wlRun(R.z0+.1,R.z1-.1,(m,l)=>bx(x,y1-.24,m,.36,.48,l,MT));for(const z of[R.z0+.35,R.z1-.35])bx(x,y1-.6,z,.5,.3,.5,DK)}}
{const o=IW_ART.door;IW_ART.door=function(x){const r=o.apply(this,arguments);try{if(WKLOOK.on&&WKLOOK.forms)wlDoor(x)}catch(e){lrErr(e)}return r}}
// a stepped surround round every door: thick outer jambs and a heavy lintel, both sides of the wall
function wlDoor(o){const{bx,D,hz,t,col,h,S0}=o,th=t+.16,ow=D.w/2+.24+.16,ht=Math.min(h+.1,6),c=scaleC(col,.85);
  for(const s of[-1,1]){if(hz)bx(D.c+s*ow,D.y+ht/2,D.z,.32,ht,th,c);else bx(D.x,D.y+ht/2,D.c+s*ow,th,ht,.32,c)}
  if(hz)bx(D.c,D.y+ht+.08,D.z,D.w+.48+.64,.16,th,c);else bx(D.x,D.y+ht+.08,D.c,th,.16,D.w+.48+.64,c)}
