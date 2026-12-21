// ============================================================ A capital's jump looks like a jump (Matt, 21 Dec 2026)
// "The jump effect on capital ships looks like an explosion rather than a jump." When a capital's drive finished spinning up,
// frigateThink (08_world.js) called fxBoom(e,220,'#bfe0ff'): the blast every kill uses, with its debris sparks, boom sound,
// phase 1's fireball (1634/1664) and phase 2's shockwave ring (1661), and the server sent it to every guest as a blast ('x').
// On arrival frigArriveFx (11_player.js) put a flash seven ship-radii wide over the ship, which read as one too.
// Now (persistent copy only, display only; nothing here touches the simulation):
//  - leaving: the hull's light is pulled in (a shell of streaks drawn to the ship, a contracting ring, a shrinking core glow),
//    a portal ring opens in front of the bow and snaps shut, and a light streak shoots off along the heading; the drive's own
//    jump sound (SFX.fjump) plays, never the boom. The server sends guests this event ('cjf') in place of the blast;
//  - arriving: a streak runs in from far astern and stops at the ship, a portal ring opens at the bow and fades, a soft
//    glow; SFX.arrive as before. Guests already draw arrivals on their own screen (applySnap calls frigArriveFx), so
//    arrivals need nothing sent.
// Low draws the streaks as the plain particles (W.fx); Medium and High add the atlas cards (rings, glow, streak).
// See "A capital's jump looks like a jump, not a blast" in PLANETFALL_DESIGN.md.
const CJF={out:1.4,inn:1.2,max:8,n:0};
// a ship's heading (its nose), from its quaternion; a fallback when it has none
function cjfFwd(e){try{if(e&&e.q){qRot(e.q,0,0,1,_f);const l=Math.hypot(_f.x,_f.y,_f.z);if(l>.5)return{x:_f.x/l,y:_f.y/l,z:_f.z/l}}}catch(err){}
  const l=Math.hypot(e.x,e.y,e.z)||1;return{x:-e.x/l,y:-e.y/l,z:-e.z/l}}
function cjfRad(e){return Math.max(40,Math.min(400,(e&&e.st&&e.st.radius)||120))}
// the plain particles (every quality): out, a shell drawn in to the ship and a jet thrown forward; in, a jet arriving from astern
function cjfParts(x,y,z,f,R,c,out){const w=[.9,.96,1];
  if(out){for(let i=0;i<34;i++){const d=rdir(),r=R*rnd(1.8,2.8),life=rnd(.28,.4);W.fx.push({x:x+d.x*r,y:y+d.y*r,z:z+d.z*r,vx:-d.x*r/life,vy:-d.y*r/life,vz:-d.z*r/life,life,max:life,c:Math.random()<.5?c:w,sz:rnd(3,6)})}
    for(let i=0;i<14;i++){const j=rdir(),s=rnd(1800,4200),life=rnd(.22,.34);W.fx.push({x,y,z,vx:f.x*s+j.x*90,vy:f.y*s+j.y*90,vz:f.z*s+j.z*90,life,max:life,c:w,sz:rnd(4,7)})}}
  else for(let i=0;i<16;i++){const j=rdir(),dd=R*rnd(6,18),life=rnd(.2,.28),ox=j.x*R*.25,oy=j.y*R*.25,oz=j.z*R*.25;
    W.fx.push({x:x-f.x*dd+ox,y:y-f.y*dd+oy,z:z-f.z*dd+oz,vx:f.x*dd/life,vy:f.y*dd/life,vz:f.z*dd/life,life,max:life,c:Math.random()<.5?c:w,sz:rnd(4,7)})}}
function cjfAdd(x,y,z,f,R,col,out){if(!W)return;const c=mixC(hexRGB(col||'#bfe0ff'),[.85,.93,1],.5),L=W.cjf||(W.cjf=[]);
  if(L.length>=CJF.max)L.shift();L.push({x,y,z,f,R,c,out:!!out,t0:W.t,life:out?CJF.out:CJF.inn});CJF.n++;cjfParts(x,y,z,f,R,c,out)}
// a capital leaves: draw it here, and on the server tell every guest
function capJumpFx(e){if(!W||!e)return;const f=cjfFwd(e),R=cjfRad(e),col=sideCol(e.side);cjfAdd(e.x,e.y,e.z,f,R,col,true);
  if(NET.host)(W.netEv=W.netEv||[]).push(['cjf',r1(e.x),r1(e.y),r1(e.z),+f.x.toFixed(3),+f.y.toFixed(3),+f.z.toFixed(3),Math.round(R),col])}
// the cards (Medium and High)
function cjfPerp(f){const ax=Math.abs(f.y)<.9?0:1,ay=Math.abs(f.y)<.9?1:0;let rx=ay*f.z,ry=-ax*f.z,rz=ax*f.y-ay*f.x;const l=Math.hypot(rx,ry,rz)||1;rx/=l;ry/=l;rz/=l;
  return[rx,ry,rz,f.y*rz-f.z*ry,f.z*rx-f.x*rz,f.x*ry-f.y*rx]}
function cjfDraw(C,t){const L=W&&W.cjf;if(!L||!L.length)return;
  for(let i=L.length-1;i>=0;i--){const J=L[i],k=t-J.t0;if(!(k>=0)||k>J.life){L.splice(i,1);continue}
    const{x,y,z,f,R,c}=J,P=cjfPerp(f),ring=C.bring||C.ring,glow=C.glow,streak=C.beam||C.spark,nx=x+f.x*R*.7,ny=y+f.y*R*.7,nz=z+f.z*R*.7;
    if(J.out){
      // the core glow and a camera-facing ring both shrink to the ship: the light is drawn in
      if(k<.35){const q=1-k/.35;if(glow)rfxCard(x,y,z,R*2.4*q+R*.2,0,glow,c,1.1*q,0);if(C.ring)rfxCard(x,y,z,R*4.2*q,k*2,C.ring,c,.9*q*Math.min(1,k/.05+.2),0)}
      // the portal at the bow opens, holds a moment and snaps shut
      {const op=Math.min(1,k/.08),cl=k<.14?1:Math.max(0,1-(k-.14)/.4),s=R*1.9*op*cl;if(s>1&&ring){const a=1.3*cl;rfxQuad(nx,ny,nz,P[0]*s,P[1]*s,P[2]*s,P[3]*s,P[4]*s,P[5]*s,ring,c[0]*a,c[1]*a,c[2]*a,0)}}
      // the streak: its head races off along the heading, its tail follows
      if(k<.8&&streak){const hd=R*(1+70*Math.pow(Math.min(1,k/.45),.7)),tl=R*70*Math.max(0,(k-.2)/.6),w=R*.36*(1-k/.8)+2,a=1.8*(1-k/.8);
        if(hd>tl+1)rfxStreak(x+f.x*tl,y+f.y*tl,z+f.z*tl,x+f.x*hd,y+f.y*hd,z+f.z*hd,w,streak,c,a,0)}
      // a faint glint where it was
      if(C.star&&k>.1){const q=1-(k-.1)/(J.life-.1);rfxCard(x,y,z,R*.9*q,k,C.star,c,.45*q,0)}}
    else{
      // the streak runs in from far astern and stops at the ship
      if(k<.5&&streak){const tl=R*45*Math.max(0,1-k/.35),w=R*.3*(1-k/.5)+2,a=1.6*(1-k/.5);rfxStreak(x-f.x*tl,y-f.y*tl,z-f.z*tl,nx,ny,nz,w,streak,c,a,0)}
      // the portal at the bow opens and fades, growing a little
      {const s=R*(k<.15?2.1*k/.15:2.1+.8*(k-.15)),a=1.2*(k<.15?1:Math.max(0,1-(k-.15)/.8));if(a>0&&ring)rfxQuad(nx,ny,nz,P[0]*s,P[1]*s,P[2]*s,P[3]*s,P[4]*s,P[5]*s,ring,c[0]*a,c[1]*a,c[2]*a,0)}
      if(glow&&k<.6){const q=1-k/.6;rfxCard(x,y,z,R*1.7,0,glow,c,.7*q,0)}}}}
RFX.extra.push((C,t)=>{try{cjfDraw(C,t)}catch(err){if(!CJF.err){CJF.err=String(err&&err.message||err);console.warn('capital jump fx:',err)}}});
// the jump drive's blast becomes the jump: frigateThink calls fxBoom(e,220,'#bfe0ff') just after clearing the spin
// (t.spin=null, e.charging=0); no other blast is that one
// (t.spin=null, e.charging=0, e.drumT=0: drumT is set to 0 nowhere else); no other blast is that one. The warp flash it
// fires first (fxWarp, a blast-flash card on Medium and High) is left out too; an arriving capital keeps its warp flash.
function cjfIsJump(p){return!!(p&&p.role==='frigate'&&p.drumT===0&&p.tok&&!p.tok.spin&&!p.charging)}
{const o=fxBoom;fxBoom=function(p,r,col){if(r===220&&col==='#bfe0ff'&&cjfIsJump(p)){try{capJumpFx(p);return}catch(err){}}return o.apply(this,arguments)}}
{const o=fxWarp;fxWarp=function(p,col){if(cjfIsJump(p))return;return o.apply(this,arguments)}}
// arriving (the server's spawnFrigate, and a guest's applySnap for a capital that appears): no blinding flash
frigArriveFx=function(e){if(!W||!e)return;const f=cjfFwd({x:e.x,y:e.y,z:e.z}),R=cjfRad(e);cjfAdd(e.x,e.y,e.z,f,R,sideCol(e.side),false);
  const v=vAt(e);if(v>.03)SFX.arrive(Math.min(1,v*1.5))};
// a guest: the server's capital jump events
{const o=applySnap;applySnap=function(m){const r=o.apply(this,arguments);try{const w=LW;if(w&&m&&m.sid===w.sid&&m.ev&&m.ev.length&&NET.cl)inW(w,()=>{
  for(const v of m.ev){if(v[0]!=='cjf')continue;const p={x:v[1],y:v[2],z:v[3]};cjfAdd(p.x,p.y,p.z,{x:v[4],y:v[5],z:v[6]},v[7],v[8],true);const vv=vAt(p);if(vv>.03)SFX.fjump(Math.min(1,vv*1.4))}})}
  catch(err){if(!CJF.err){CJF.err=String(err&&err.message||err);console.warn('capital jump fx:',err)}}return r}}
