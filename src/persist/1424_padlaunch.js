//@src persist/1424_padlaunch.js
// ==== Launches from planet ports and pads go up first, then out over open ground (Matt, 13 Dec 2026: "Space ports and pads
// should never launch you into mountains they should turn your ship to an open direction and launch you up first then
// forward"; persistent test copy only)
// Before: a colony pad (the Spaceport and the Market, Shipyard and Exchange decks) lifted 260 m and flew off on a fixed
// heading per colony, a tower bay (a City's or a Metropolis's Shipyard and Exchange) flew straight out of its mouth level,
// a rig dropped you 260 m up on a random heading and a hidden market 200 m up on whatever heading you came in on. None looked
// at the ground ahead, so a ridge or a tower in front took the ship as soon as it was handed back.
// Now every launch from a planet's surface picks its heading and its height first: 32 headings are tried, and for each the
// highest ground, building or deck over the first 2.5 km (half a kilometre of it past the region's edge counts as a wall) sets
// the height needed. The lowest is taken (ties go to the pad's own heading). The ship then climbs straight up to that height
// plus a margin (260 m at least), turning onto the heading as it climbs, and only then noses over and flies out level.
// A ship that stood below the top of whatever is under it (a market tucked among buildings) starts on top of it.
// A tower bay first eases out of its mouth along the lane until it is clear of the tower, then climbs and turns the same way.
// Rigs and hidden markets, which used to drop you straight into flight, take off the same way.
// The animation runs on the pilot's own screen, as before, so a guest on the galaxy server sends the climb with its pose.
const PLL={L:2500,step:40,n:32,edge:PF.EDGE-300,wall:3000,lift:260,margin:90,climb:120,fwd:2.5,out:2.2,bayMin:150,bayMax:520};
// the ground under a point, as a ship would meet it (sea level on an ocean world, the cloud deck on a gas giant)
function plGround(sid,x,z){let h=0;try{h=pfH(sid,x,z)}catch(e){}try{h=Math.max(h,coGround(sid,x,z))}catch(e){}
  const t=PLANETS[sid]&&PLANETS[sid].type;if(t==='gas')h=Math.max(h,0)+30;else if(t==='ocean')h=Math.max(h,0);return h}
// the top of whatever stands at a point: the ground, or a colony's building, deck or pylon there (heights above PF.Y)
function plTop(sid,x,z,G){let h=plGround(sid,x,z);if(G){const a=G.get(Math.floor(x/200)+','+Math.floor(z/200));if(a)for(const b of a)if(x>=b.x0-20&&x<=b.x1+20&&z>=b.z0-20&&z<=b.z1+20&&b.y1>h)h=b.y1}
  if(Math.abs(x)>PLL.edge||Math.abs(z)>PLL.edge)h=Math.max(h,PLL.wall);return h}
function plGrid(sid){try{const c=coOf(sid),L=c&&CO_L[c.id];return L&&L.grid||null}catch(e){return null}}
// the highest top along a heading from (x,z), skipping the first s0 metres (the pad's own deck, the bay's own tower)
function plNeed(sid,x,z,fx,fz,G,s0){let m=-1e9;for(let s=s0||0;s<=PLL.L;s+=PLL.step){const h=plTop(sid,x+fx*s,z+fz*s,G);if(h>m)m=h}return m}
// the clearest heading from (x,z) and the height (above PF.Y) to climb to before flying it; yaw0 is the pad's own heading
function plPick(sid,x,z,yaw0,s0){const G=plGrid(sid);let best=null;
  for(let i=0;i<PLL.n;i++){const a=(yaw0||0)+i/PLL.n*TAU,need=plNeed(sid,x,z,Math.sin(a),Math.cos(a),G,s0),d=Math.min(i,PLL.n-i)/PLL.n,sc=need+d*20;
    if(!best||sc<best.sc)best={a,need,sc}}
  return best}
// the climb: from y0 (absolute) to clear the picked heading
function plPlan(sid,x,y0,z,yaw0,r,s0){const B=plPick(sid,x,z,yaw0,s0),top=Math.max(y0+PLL.lift,PF.Y+B.need+r+PLL.margin);return{yaw:B.a,y1:Math.min(top,PF.Y+PF.CEIL-200),need:B.need}}
function plStart(p,o){const r=(p.st&&p.st.radius)||12,sid=W.sid;if(!o.I)o.y=Math.max(o.y,PF.Y+plTop(sid,o.x,o.z,plGrid(sid))+r+4);const pl=plPlan(sid,o.x,o.y,o.z,o.yaw0,r,o.s0||0),h=pl.y1-o.y,tc=clamp(1.2+h/PLL.climb,3,11);
  const A={k:'off',pl:1,c:o.c,lb:o.lb,t:0,t0:o.t0||0,tc,dur:(o.t0||0)+tc+PLL.fwd,I:o.I||null,x:o.x,y0:o.y,z:o.z,y1:pl.y1,yaw0:o.yawS!=null?o.yawS:pl.yaw,yaw:pl.yaw,gear:!!o.gear};
  if(!o.I){p.x=o.x;p.y=o.y;p.z=o.z;qAxis(0,1,0,A.yaw0,p.q)}p.vx=p.vy=p.vz=0;p.pfSpd=null;W.coAnim=A;cam.snap=true;return A}
function plYaw(a,b,k){let d=b-a;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return a+d*k}
function plStep(A,p,dt){A.t+=dt;const idt=1/Math.max(dt,1e-3);p.thrusting=true;p.boosting=false;const sp=(pfAero(p.cls,p.st).stall||80)*1.6;
  let x=p.x,y=p.y,z=p.z;
  if(A.t<A.t0){// a bay: ease out of the mouth along the lane, level
    const k=coEase(A.t/A.t0);x=A.I.x+(A.x-A.I.x)*k;y=A.I.y;z=A.I.z+(A.z-A.I.z)*k;qAxis(0,1,0,A.yaw0,p.q);p.gear=false}
  else if(A.t<A.t0+A.tc){// straight up, turning onto the open heading
    const k=coEase((A.t-A.t0)/A.tc);x=A.x;z=A.z;y=A.y0+(A.y1-A.y0)*k;qAxis(0,1,0,plYaw(A.yaw0,A.yaw,clamp(k*1.4,0,1)),p.q);p.gear=A.gear&&k<.2}
  else{// nose over and fly out level
    const k=clamp((A.t-A.t0-A.tc)/PLL.fwd,0,1),v=sp*coEase(k),fx=Math.sin(A.yaw),fz=Math.cos(A.yaw),ang=.18*Math.sin(k*Math.PI);
    qAxis(0,1,0,A.yaw,_coqa);qMul(_coqa,qAxis(1,0,0,-ang,_coqb),p.q);x=p.x+fx*v*dt;z=p.z+fz*v*dt;y=Math.max(p.y+12*Math.sin(k*Math.PI)*dt,PF.Y+plTop(W.sid,x,z,plGrid(W.sid))+((p.st&&p.st.radius)||12)+30);p.gear=false}
  p.vx=(x-p.x)*idt;p.vy=(y-p.y)*idt;p.vz=(z-p.z)*idt;p.x=x;p.y=y;p.z=z;
  if(A.t>=A.dur){const fx=Math.sin(A.yaw),fz=Math.cos(A.yaw);W.coAnim=null;p.pfSpd=sp;faceInstant(p,fx,0,fz);p.vx=fx*sp;p.vy=0;p.vz=fz*sp;W.coPadI=0;W.coPadC=null}}
{const o=coAnimStep;coAnimStep=function(A,p,dt){if(A&&A.pl)return plStep(A,p,dt);return o.apply(this,arguments)}}
// a colony's pads and bays
{const o=coTakeoffStart;coTakeoffStart=function(c){const p=W&&W.player;if(!p||!c||!pfSurf(W.sid))return o.apply(this,arguments);
  try{let T=null;try{T=lbCur(c)}catch(e){T=null}
    if(T){// a tower bay: out of the mouth to where the lane is clear of the tower, then up
      const w=lbWorld(T),sc=p.st.radius*1.25,G=plGrid(W.sid);bayIn(w,sc,_lbI);const I={x:_lbI.x,y:_lbI.y,z:_lbI.z};let s=PLL.bayMin;
      for(;s<PLL.bayMax;s+=20){const x=I.x+w.nx*s,z=I.z+w.nz*s;let ok=true;for(const dx of[-1,0,1])for(const dz of[-1,0,1])if(PF.Y+plTop(W.sid,x+dx*sc,z+dz*sc,G)+sc+10>I.y+60)ok=false;if(ok)break}
      p.x=I.x;p.y=I.y;p.z=I.z;faceInstant(p,w.nx,0,w.nz);const yS=Math.atan2(w.nx,w.nz);
      plStart(p,{c:c.id,lb:T.i,I,x:I.x+w.nx*s,y:I.y,z:I.z+w.nz*s,t0:PLL.out,yaw0:yS,yawS:yS,s0:0});flash('Launching through the bay field, then up and clear…');return}
    const q=coPos(c),r=(p.st.radius||12)+2;plStart(p,{c:c.id,x:q.x,y:q.y+r,z:q.z,yaw0:coRnd(c.id,8,8)*TAU,s0:CO_PAD.w*.6,gear:true});return}
  catch(e){console.error(e);W.coAnim=null}return o.apply(this,arguments)}}
// a rig's crane pad and a hidden market: they used to drop you into flight; now they take off the same way
{const o=undock;undock=function(){const P=S&&S.player,k=P&&P.docked;if(k!=='rig'&&k!=='hmk')return o.apply(this,arguments);
  let q=null,yaw0=0;try{const p=W.player;if(k==='rig'){const R=prRig(P.rigId);if(R){const z=prRigPos(R);q={x:z.x,y:z.y+40,z:z.z}}}else{const H=hmOf(P.hmSid);if(H){const g=pfGas(W.sid)?coDeck(W.sid,H.x,H.z):coGround(W.sid,H.x,H.z);q={x:H.x,y:PF.Y+g+30,z:H.z}}}
    yaw0=Math.atan2(2*(p.q.w*p.q.y+p.q.x*p.q.z),1-2*(p.q.y*p.q.y+p.q.x*p.q.x))}catch(e){q=null}
  const r=o.apply(this,arguments);try{const p=W&&W.player;if(q&&p&&!S.player.docked&&pfIn(p))plStart(p,{x:q.x,y:q.y,z:q.z,yaw0,s0:120})}catch(e){console.error(e);W.coAnim=null}return r}}
// the HUD while lifting off a pad, a rig or a market (a bay keeps its own bar)
{const o=pfHud;pfHud=function(){const r=o.apply(this,arguments);try{const A=W&&W.coAnim,p=W&&W.player;if(A&&A.pl&&!A.lb&&p&&!S.player.docked){const c0=octx,k=clamp(A.t/A.dur,0,1),w=Math.min(320,VW*.6),x=VW/2-w/2,y=VH*.72;
    c0.save();c0.fillStyle='rgba(4,10,18,.65)';c0.fillRect(x-10,y-26,w+20,46);c0.fillStyle='rgba(111,183,255,.25)';c0.fillRect(x,y,w,8);c0.fillStyle='#6fb7ff';c0.fillRect(x,y,w*k,8);
    c0.font='700 13px "Big Shoulders Display",sans-serif';c0.textAlign='center';c0.fillStyle='#cfe6ff';c0.fillText(A.t<A.tc?`LIFTING OFF · CLIMBING TO ${Math.round(A.y1-PF.Y)} M`:'LIFTING OFF · CLEAR, FLYING OUT',VW/2,y-9);c0.restore()}}catch(e){}return r}}
