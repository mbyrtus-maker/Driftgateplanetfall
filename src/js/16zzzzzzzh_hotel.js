//@src 16zzzzzzzh_hotel.js
// ============================================================ Planetfall: the hotel room (1 Dec 2026)
// The user: "On planets. Add a 'Hotel room' choice when docked on a planet dock. If someone chooses that for 100cr they get to
// go relax in a hotel room. ... a couple of layouts for a two story hotel room. Windows all along two walls that look out over
// the colony in greater detail than a spaceship. You can see the flying traffic (in detail) and the colony itself along with
// its current weather outside your windows. ... one wall is dedicated to showing your achievements, physical bronze silver gold
// trophys ... a couch sectional with a nearby fireplace ... a table with a small console ... company screen and the general
// news. Up the stairs is always 1 room with a bed, you can lay down on it and pass the time (heat will dissipate faster while
// lying on the bed). The bedroom also has a fireplace and an external render of your current ship with a pretend readout of
// its status. The door leads back to your ship."
//
// Built the way the bridges are (16zzzzzzd_cvbridge.js): a room in its own frame in metres (+z forward, +x to your left), W A S D
// walk, the mouse looks (click captures it), F uses what you stand at. The room hangs in a tower beside the pad you docked at,
// its glass corner turned to the colony's centre, so what you see through the glass is the game's own surface: the colony's
// mesh, its skylanes, the planet's sky at its real hour and the fog of a real storm. On top of that the hotel draws what the
// flight view leaves out: the pad's apron (masts, tanks, containers, parked craft, your own ship on the pad), warning beacons
// on the roofs round about, detailed air cars, lifters and yachts on lanes past the glass, and the storm's rain, dust, snow,
// spores or lightning.
//  - Drawn in two passes: the world as always (the camera stands in the room), then depth is cleared and the room is drawn
//    with a near plane of 7 cm, relative to the camera in double precision (the surface is 200 km down: see 16zzzzr_camrel.js).
//  - 100 cr, once, by transfer() to the colony's owner (the Freeport Compact at a colony of your own): counted credits.
//  - You stay docked ('col') throughout: the world runs as it does at any dock and a save made in the room loads at the dock.
//    Nothing of the room is in S or W. Multiplayer: purely local to this screen (guests can't dock at colonies at all); the
//    bed's clock only runs fast in a single-player galaxy, its heat bonus works for the host too.
//  - Two plans, picked by the colony (htPick): the Corner Suite (two full storeys, a plasma column under a collector, stairs along the
//    back wall) and the Gallery Loft (a mezzanine bedroom over a double-height window wall, a hearth monolith).
//    Each in five finishes, by the world's type.
//  - The bed: F lies down. The galaxy's clock runs HTL.warp times faster (step() is run that many times a frame) and both
//    kinds of heat (customs heat, 16l_smuggling.js; the Unbound's, 01_core.js) cool HTL.cool times faster per game second.
//  - (3 Dec 2026, user: "make the hotel rooms more futuristic") the same two plans, stations, collision, stairs, door and bed,
//    refitted: pale composite walls over a glossy dark floor with lines of light let into it, coves and strips for lamps, glass
//    in slim fins meeting glass to glass at the corner, glass balustrades, a sectional of floating modules, the hearths as plasma
//    held between emitters (a glass column, a slot in a monolith, a pod in the bedroom), the trophy wall as lit niches, the
//    console and pictures as panes of dark glass and holo panes, and the ship upstairs drawn as a hologram over its projector.
const HTL={sky:900,fee:100,eye:1.66,sitEye:1.1,body:.35,walk:3.1,use:2,F2:3.4,warp:4,cool:3,alt:62,off:112,pitch:.5,shelf:[1.9,1.35,2.45,.8],n:.07,far:700};
let HT=null,HT_FORCE=null;
const HT_ERR={n:0};
function htErr(e){if(HT_ERR.n++<3)console.error(e)}
// finishes by world type (3 Dec 2026: the futuristic fit-out). WL composite wall panels, WL2 brushed metal, FL/FL2 the glossy dark
// floors, CE ceiling, TR fins and rails, WD the pale shell of the furniture, WD2 graphite, FB upholstery, AC accent, LT strip and
// cove light, HL hologram, RUG the rug's pile, GL the lines of light let into floors and furniture, PL/PL2 the hearth's plasma
const HT_PAL={
  rock:{WL:[.86,.84,.8],WL2:[.56,.55,.54],FL:[.1,.092,.095],FL2:[.13,.122,.125],CE:[.9,.89,.87],TR:[.16,.16,.17],WD:[.9,.88,.84],WD2:[.17,.17,.19],FB:[.72,.5,.38],AC:[1,.55,.25],LT:[1,.94,.84],HL:[.45,.85,1],RUG:[.3,.25,.23],GL:[1,.72,.42],PL:[1,.36,.42],PL2:[1,.82,.7]},
  jungle:{WL:[.84,.87,.82],WL2:[.5,.54,.5],FL:[.065,.09,.08],FL2:[.09,.12,.105],CE:[.88,.9,.86],TR:[.13,.16,.15],WD:[.88,.9,.85],WD2:[.13,.17,.16],FB:[.36,.5,.4],AC:[.95,.78,.3],LT:[.95,1,.86],HL:[.5,1,.7],RUG:[.18,.26,.22],GL:[.5,1,.72],PL:[.35,1,.55],PL2:[.85,1,.8]},
  ocean:{WL:[.9,.92,.94],WL2:[.56,.62,.68],FL:[.065,.085,.115],FL2:[.09,.115,.15],CE:[.94,.95,.96],TR:[.17,.21,.26],WD:[.93,.94,.95],WD2:[.14,.18,.24],FB:[.3,.44,.62],AC:[1,.55,.42],LT:[.92,.97,1],HL:[.4,.8,1],RUG:[.16,.24,.34],GL:[.4,.85,1],PL:[.25,.7,1],PL2:[.8,.95,1]},
  ice:{WL:[.88,.91,.95],WL2:[.58,.63,.72],FL:[.085,.095,.125],FL2:[.11,.125,.16],CE:[.93,.95,.97],TR:[.2,.23,.29],WD:[.92,.94,.97],WD2:[.16,.18,.24],FB:[.8,.82,.86],AC:[.45,.65,.95],LT:[.9,.95,1],HL:[.55,.85,1],RUG:[.24,.28,.36],GL:[.65,.82,1],PL:[.5,.55,1],PL2:[.9,.9,1]},
  gas:{WL:[.3,.33,.42],WL2:[.2,.22,.3],FL:[.075,.065,.08],FL2:[.1,.088,.105],CE:[.42,.44,.52],TR:[.6,.48,.27],WD:[.4,.43,.52],WD2:[.12,.12,.16],FB:[.62,.32,.3],AC:[.95,.72,.3],LT:[1,.86,.6],HL:[1,.8,.45],RUG:[.26,.14,.16],GL:[1,.74,.38],PL:[1,.4,.7],PL2:[1,.85,.85]}};
// ---- the two plans (ground floor y 0, the bedroom's floor at HTL.F2). Walls: px (x=+X), nx, pz, nz. A stair runs along ax from
// its foot to its top in the lane lo..hi; far is where its well ends upstairs. couch: [x, z, half-width, half-depth, facing,
// arms at the wing's two ends]. sit and lie: where your eyes go and which way they look.
const HT_LAY=[
  {id:'corner',name:'Corner Suite',X:6,Z:5,H:6.7,aim:Math.PI/4,mezz:null,
    stair:{ax:'x',foot:4.6,top:-.5,far:6,lo:-5,hi:-3.85},door:{w:'nz',at:-4.6},spawn:[-4.6,-3.9,0],
    trophy:{w:'nx',a:-3.4,b:4.6},fire:{k:'bowl',x:2.7,z:2.3},stove:{x:2.25,z:2.3,yaw:-Math.PI/2,col:[2.7,2.3]},
    couch:[[2.35,-.65,1.95,.45,'pz',[0,1]],[-.05,1.05,.45,2.15,'px',[1,0]]],sit:[.25,-.4,.82],rug:[2.3,1.7,2.6,2.2],
    desk:{x:-2.8,z:-2.1,yaw:0},bed:{x:-4.75,z:1.2,head:'nx'},ship:{x:-3.2,z:-3},board:{w:'nz',at:-3.2},
    plants:[[5.3,4.3,0],[-5.3,4.5,0],[-5.4,-4.4,1],[5.2,-3,1],[-1,4.4,1]],lamps:[[-1.2,-1.6,0],[-5.3,-2.2,1]]},
  {id:'loft',name:'Gallery Loft',X:8,Z:4.5,H:6.7,aim:.3,mezz:{z1:0},
    stair:{ax:'z',foot:3.2,top:-1.9,far:0,lo:-8,hi:-6.85},door:{w:'nz',at:-5.2},spawn:[-5.2,-3.4,0],
    trophy:{w:'nz',a:.4,b:7.4},fire:{k:'wall',x:3,z:1.3},stove:{x:3,z:-.05,yaw:Math.PI},
    couch:[[.2,.15,1.8,.45,'pz',[0,1]],[-2.05,1.15,.45,1.45,'px',[1,0]]],sit:[-1.75,.25,.55],rug:[.3,2,2.6,1.6],
    desk:{x:-2.6,z:-3,yaw:0},bed:{x:4.6,z:-3.25,head:'nz'},ship:{x:-2.4,z:-2.5},board:{w:'nz',at:-2.4},
    plants:[[7.3,3.8,0],[-6,3.9,0],[7.3,-3.8,0],[7.3,-3.6,1],[.4,-4,1]],lamps:[[-3.3,2.9,0],[-5.6,-3.9,1]]}];
function htPick(c){if(HT_FORCE!=null)return HT_FORCE%HT_LAY.length;return prHash('hotel:'+c.sid+':'+c.name)%HT_LAY.length}
function htRectSub(U,Hh){const out=[],[x0,x1,z0,z1]=U,[a0,a1,b0,b1]=Hh;if(a0>x0)out.push([x0,a0,z0,z1]);if(a1<x1)out.push([a1,x1,z0,z1]);const m0=Math.max(x0,a0),m1=Math.min(x1,a1);if(b0>z0)out.push([m0,m1,z0,b0]);if(b1<z1)out.push([m0,m1,b1,z1]);
  return out.filter(r=>r[1]-r[0]>.01&&r[3]-r[2]>.01)}
function htHeadYaw(h){return({nx:-Math.PI/2,px:Math.PI/2,nz:Math.PI,pz:0})[h]-Math.PI}
function htFaceYaw(f){return({pz:0,px:Math.PI/2,nz:Math.PI,nx:-Math.PI/2})[f]}
// what a plan works out once: where the upper floor is, what you walk round on each floor, the stations, the trophy slots
function htPlan(i){const L=HT_LAY[i];if(L.P)return L.P;const F=HTL.F2,S0=L.stair,b=HTL.body,dir=Math.sign(S0.top-S0.foot),run=Math.abs(S0.top-S0.foot);
  const along=(a0,a1)=>S0.ax==='x'?[(a0+a1)/2,(S0.lo+S0.hi)/2,Math.abs(a1-a0)/2,(S0.hi-S0.lo)/2]:[(S0.lo+S0.hi)/2,(a0+a1)/2,(S0.hi-S0.lo)/2,Math.abs(a1-a0)/2];
  const U=[-L.X,L.X,-L.Z,L.mezz?L.mezz.z1:L.Z],a0=Math.min(S0.top,S0.far),a1=Math.max(S0.top,S0.far),hole=S0.ax==='x'?[a0,a1,S0.lo,S0.hi]:[S0.lo,S0.hi,a0,a1];
  const g=[along(S0.foot+dir*b,S0.top)],u=[along(S0.top-dir*b,S0.far)];
  for(const c of L.couch)g.push([c[0],c[1],c[2],c[3]]);
  if(L.fire.k==='bowl')g.push([L.fire.x,L.fire.z,.62,.62]);else g.push([L.fire.x,L.fire.z,.4,1.1]);
  g.push([L.desk.x,L.desk.z,.8,.4]);
  const by=htHeadYaw(L.bed.head),bs=Math.abs(Math.sin(by))>.5;u.push([L.bed.x,L.bed.z,bs?1.15:1.55,bs?1.55:1.15]);u.push([L.ship.x,L.ship.z,.75,.75]);
  if(L.stove.col)u.push([(L.stove.x+L.stove.col[0])/2,L.stove.z,.55,.45]);else u.push([L.stove.x,L.stove.z,.45,.35]);
  for(const p of L.plants)(p[2]?u:g).push([p[0],p[1],.28,.28]);for(const p of L.lamps)(p[2]?u:g).push([p[0],p[1],.16,.16]);
  const dz=L.door.w==='nz'?[L.door.at,-L.Z+.8]:[-L.X+.8,L.door.at],fy=htFaceYaw('pz');
  const st=[{id:'door',x:dz[0],z:dz[1],fl:0,name:'Door',sub:'back to your ship'},{id:'street',x:L.door.w==='nz'?dz[0]+1.5:dz[0],z:L.door.w==='nz'?dz[1]:dz[1]+1.5,fl:0,name:'Hit the street',sub:'out into the colony, at the hotel\'s door'},{id:'couch',x:L.sit[0],z:L.sit[1],fl:0,name:'Sectional',sub:'sit by the fire'},
    {id:'con',x:L.desk.x,z:L.desk.z+.5,fl:0,name:'Console',sub:'company screen · general news'},{id:'bed',x:L.bed.x,z:L.bed.z,fl:1,name:'Bed',sub:'lie down and pass the time'}];
  // trophy slots along the wall, shelf by shelf
  const T=L.trophy,n=Math.floor((T.b-T.a)/.5),slots=[];for(const y of HTL.shelf)for(let k=0;k<n;k++){const a=T.a+(k+.5)*(T.b-T.a)/n;slots.push(T.w==='nx'?[-L.X+.17,y,a]:[a,y,-L.Z+.17])}
  return L.P={U,hole,rects:htRectSub(U,hole),g,u,st,slots,dir,run,ty:T.w==='nx'?Math.PI/2:0,by,fy}}
// ---- what's on the trophy wall: every Pilot achievement (its own tier: Bronze, Silver, Gold; a Legendary one is gold with a
// jewel) and, for the Unbound, their Deeds (silver). Earned ones stand on the shelf; the rest are empty plates.
function htTrophies(P){const L=[];try{const X=P.px||{ach:{}};for(const A of PX_ACH)L.push({name:A[1],goal:A[2],tier:A[3],got:!!(X.ach&&X.ach[A[0]]),tn:PX_TIER[A[3]][0]})}catch(e){}
  try{if(S.unb||(P.deeds&&P.deeds.length))for(const k in DEED_NAMES)L.push({name:'Deed: '+DEED_NAMES[k],goal:'An Unbound Deed',tier:1,got:!!(P.deeds||[]).some(d=>d.k===k),tn:'Silver'})}catch(e){}
  return L}
function htTrophy(g,x,y,z,q,tier,got){const c=[[.76,.47,.22],[.83,.85,.89],[.98,.78,.26],[1,.8,.28]][tier],f0=cvFr(g,[x,y,z],q),K=1.25,f=(a,b,c2,lq)=>{const r=f0(a*K,b*K,c2*K,lq);r.T.sx=r.T.sy=r.T.sz=K;return r},k=.16,d=[.1,.09,.1];
  f(0,.02,0).box(.2,.04,.16,[.07,.075,.09]);f(0,.022,.082).box(.12,.014,.006,got?c:[.2,.3,.36],got?.7:.25);if(!got)return;
  if(tier===0){f(0,.06,0).box(.09,.04,.09,d);f(0,.11,0).cyl(.02,.012,.06,6,c,k);f(0,.185,0).cyl(.022,.055,.09,8,c,k,false);f(0,.141,0).cyl(.022,.022,.006,8,scaleC(c,.7),k)}
  else if(tier===1){f(0,.07,0).box(.1,.06,.1,d);f(0,.135,0).cyl(.022,.012,.07,6,c,k);f(0,.23,0).cyl(.024,.065,.12,10,c,k,false);f(0,.171,0).cyl(.024,.024,.006,10,scaleC(c,.7),k);
    for(const s of[-1,1])f(s*.075,.23,0,cvRx(Math.PI/2)).torus(.03,.007,8,3,c,k);f(0,.29,0).torus(.065,.006,10,3,scaleC(c,1.08),k)}
  else{f(0,.08,0).box(.11,.08,.11,d);f(0,.126,0).box(.085,.012,.085,c,k);f(0,.19,0).cyl(.026,.01,.12,6,c,k);f(0,.3,0).sphere(.045,5,8,c,k);f(0,.3,0,cvRx(.5)).torus(.075,.006,14,3,c,k);f(0,.3,0,cvRz(1.1)).torus(.06,.005,12,3,scaleC(c,.9),k);
    for(const s of[-1,1])f(s*.05,.2,0,cvRz(-s*.5)).box(.012,.1,.03,c,k);
    if(tier===3){f(0,.395,0).cyl(.03,0,.045,4,[.3,1,.9],.8);f(0,.35,0).cyl(0,.03,.045,4,[.2,.8,.75],.8)}}}
function htTrophyMesh(H){const P=S.player,T=htTrophies(P),key=T.map(t=>t.got?t.tier:'-').join('');if(H.tm&&H.tk===key)return H.tm;
  if(H.tm)try{G.deleteBuffer(H.tm.buf)}catch(e){}const g=new GB(),Pl=htPlan(H.li),q=cvRy(Pl.ty);
  T.forEach((t,i)=>{const s=Pl.slots[i];if(s)htTrophy(g,s[0],s[1]+.02,s[2],q,t.tier,t.got)});H.tl=T;H.tk=key;return H.tm=g.d.length?g.upload():null}
// ---- the room's mesh
function htBake(d,L,glow){const F=HTL.F2,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  for(let i=0;i<d.length;i+=10){if(d[i+9]>.3)continue;const x=d[i],y=d[i+1],z=d[i+2];if(Math.abs(x)>L.X+.3||Math.abs(z)>L.Z+.3)continue;
    const ys=y>F-.05?y-F:y,hs=y>F-.05?L.H-F:F-.2,f=(1-.2*sm(hs-1,hs,ys))*(1-.1*(1-sm(0,.5,ys)));let r=0,gg=0,b=0;
    for(const[gx,gy,gz,c,k,rad]of glow){const q=k*Math.exp(-((x-gx)**2+(y-gy)**2+(z-gz)**2)/(rad*rad));r+=c[0]*q;gg+=c[1]*q;b+=c[2]*q}
    const l=(d[i+6]+d[i+7]+d[i+8])/3+.06;d[i+6]=d[i+6]*f+l*r;d[i+7]=d[i+7]*f+l*gg;d[i+8]=d[i+8]*f+l*b}}
function htBuild(li,ty,oc){const L=HT_LAY[li],Pl=htPlan(li),T=HT_PAL[ty]||HT_PAL.rock,g=new GB(),gl=new GB(),sm=new GB(),ho=new GB(),sh=new GB(),rn=cvBrRng(7151+li*97+ty.length*13+ty.charCodeAt(0)),X=L.X,Z=L.Z,H=L.H,F=HTL.F2,DK=[.055,.06,.07],GLS=[1.5,2,2.6],SMK=[.015,.03,.045],glow=[],fires=[];
  const v=(c,a)=>scaleC(c,1-(a||.05)+rn()*(a||.05)*2);
  const bx=(x,y,z,w,h,d,col,em,q)=>g.set(x,y,z,q).box(w,h,d,col,em);
  const Qd=(B,a,b,c,d,col,em,ctr)=>{B.T=null;B.quad(a,b,c,d,col,em,ctr)};
  // a glossy dark floor in slabs (cut small enough for the baked light to show on it)
  const tiles=(x0,x1,z0,z1,y,col)=>{const nx=Math.max(1,Math.round((x1-x0)/1.1)),nz=Math.max(1,Math.round((z1-z0)/1.1)),w=(x1-x0)/nx,d=(z1-z0)/nz;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const xa=x0+i*w,za=z0+j*d;
    Qd(g,[xa,y,za],[xa+w,y,za],[xa+w,y,za+d],[xa,y,za+d],v(col,.06),0,[xa,y-50,za])}};
  // a line of light let into a floor (x0=x1 or z0=z1)
  const ln=(x0,x1,z0,z1,y,col,em)=>bx((x0+x1)/2,y,(z0+z1)/2,Math.max(x1-x0,.024),.006,Math.max(z1-z0,.024),col,em===undefined?.9:em);
  // the lines that run round a floor where it meets the room's walls
  const edge=(r,y)=>{const i=.28,t=(a,lim)=>Math.abs(Math.abs(a)-lim)<.02?a-Math.sign(a)*i:a,xa=t(r[0],X),xb=t(r[1],X),za=t(r[2],Z),zb=t(r[3],Z);
    if(r[0]<=-X+.02)ln(xa,xa,za,zb,y,T.GL);if(r[1]>=X-.02)ln(xb,xb,za,zb,y,T.GL);if(r[2]<=-Z+.02)ln(xa,xb,za,za,y,T.GL);if(r[3]>=Z-.02)ln(xa,xb,zb,zb,y,T.GL)};
  // the sky's sheen on a glossy floor, fading in from the glass (added as light)
  const gq=(a,b,c,d,c0)=>{for(const[p,k]of[[a,1],[b,1],[c,0],[a,1],[c,0],[d,0]])sh.d.push(p[0],p[1],p[2],0,1,0,c0[0]*k,c0[1]*k,c0[2]*k,1)};
  const sheen=(r,y)=>{const c0=[.5,.64,.85],dp=3.4;
    if(r[1]>=X-.02){const n=Math.max(1,Math.round((r[3]-r[2])/2.4));for(let i=0;i<n;i++){const a=r[2]+(r[3]-r[2])*i/n+.05,b=r[2]+(r[3]-r[2])*(i+1)/n-.05,xi=Math.max(r[0],X-dp);gq([X-.06,y,a],[X-.06,y,b],[xi,y,b],[xi,y,a],c0)}}
    if(r[3]>=Z-.02){const n=Math.max(1,Math.round((r[1]-r[0])/2.4));for(let i=0;i<n;i++){const a=r[0]+(r[1]-r[0])*i/n+.05,b=r[0]+(r[1]-r[0])*(i+1)/n-.05,zi=Math.max(r[2],Z-dp);gq([a,y,Z-.06],[b,y,Z-.06],[b,y,zi],[a,y,zi],c0)}}};
  // a box on a wall: along a0..a1, y0..y1, thick, its middle `inn` inside the wall's line
  const wall=(B,sd,a0,a1,y0,y1,th,inn,col,em)=>{const m=(a0+a1)/2,l=a1-a0,y=(y0+y1)/2,h=y1-y0;
    if(sd==='px')B.set(X-inn,y,m).box(th,h,l,col,em);else if(sd==='nx')B.set(-X+inn,y,m).box(th,h,l,col,em);else if(sd==='pz')B.set(m,y,Z-inn).box(l,h,th,col,em);else B.set(m,y,-Z+inn).box(l,h,th,col,em)};
  const wlen=sd=>sd==='px'||sd==='nx'?Z:X,wp=(sd,a,inn,y)=>sd==='nx'?[-X+inn,y,a]:sd==='px'?[X-inn,y,a]:sd==='nz'?[a,y,-Z+inn]:[a,y,Z-inn];
  // a pane of glass standing between two points on a floor
  const pane=(x0,z0,x1,z1,y0,y1,y0b,y1b)=>Qd(gl,[x0,y0,z0],[x1,y0b===undefined?y0:y0b,z1],[x1,y1b===undefined?y1:y1b,z1],[x0,y1,z0],GLS,1,[0,0,0]);
  // ---- floors, the upper floor round the stairwell, the roof
  bx(0,-.16,0,2*X+.4,.3,2*Z+.4,[.1,.1,.11]);tiles(-X,X,-Z,Z,0,T.FL);edge([-X,X,-Z,Z],.004);sheen([-X,X,-Z,Z],.02);
  for(const r of Pl.rects){bx((r[0]+r[1])/2,F-.11,(r[2]+r[3])/2,r[1]-r[0],.2,r[3]-r[2],T.CE);tiles(r[0],r[1],r[2],r[3],F,T.FL2);edge(r,F+.004);sheen(r,F+.02);
    // the ground floor's ceiling in panels (for the light)
    const nx=Math.max(1,Math.round((r[1]-r[0])/1.5)),nz=Math.max(1,Math.round((r[3]-r[2])/1.5));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const xa=r[0]+(r[1]-r[0])*i/nx,xb=r[0]+(r[1]-r[0])*(i+1)/nx,za=r[2]+(r[3]-r[2])*j/nz,zb=r[2]+(r[3]-r[2])*(j+1)/nz;Qd(g,[xa,F-.215,za],[xb,F-.215,za],[xb,F-.215,zb],[xa,F-.215,zb],v(T.CE,.015),0,[xa,50,za])}}
  bx(0,H+.12,0,2*X+3.6,.24,2*Z+3.6,[.3,.31,.34]);
  {const n=Math.round(X/.8),m=Math.round(Z/.8);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const xa=-X+2*X*i/n,xb=-X+2*X*(i+1)/n,za=-Z+2*Z*j/m,zb=-Z+2*Z*(j+1)/m;Qd(g,[xa,H-.005,za],[xb,H-.005,za],[xb,H-.005,zb],[xa,H-.005,zb],v(T.CE,.015),0,[xa,50,za])}}
  // ---- walls: the two glass walls (px, pz) in slim fins from floor to roof, meeting glass to glass at the corner; the other two solid
  for(const sd of['px','pz']){const l=wlen(sd),n=Math.round(2*l/2.4),o=1.5;
    wall(g,sd,-l,l,0,.05,.1,0,T.TR);wall(g,sd,-l,l,H-.08,H,.1,0,T.TR);
    for(let i=0;i<n;i++){const a=-l+2*l*i/n,b=-l+2*l*(i+1)/n,slab=!L.mezz||(sd==='px'&&(a+b)/2<L.mezz.z1),a2=a+(i?.014:0),b2=b-(i<n-1?.014:0);
      if(i)wall(g,sd,a-.014,a+.014,.05,H-.08,.09,0,T.TR);if(slab)wall(g,sd,a,b,F-.22,F+.02,.09,0,T.TR);
      for(const[y0,y1]of slab?[[.05,F-.22],[F+.02,H-.08]]:[[.05,H-.08]]){if(sd==='px')Qd(gl,[X,y0,a2],[X,y0,b2],[X,y1,b2],[X,y1,a2],[.55,.75,1],1,[0,0,0]);else Qd(gl,[a2,y0,Z],[b2,y0,Z],[b2,y1,Z],[a2,y1,Z],[.55,.75,1],1,[0,0,0])}}
    // the terrace outside: a deck, a glass balustrade under a slim rail, planters
    wall(g,sd,-l-o,l+o,-.32,-.02,o,-o/2-.06,[.2,.21,.24]);wall(g,sd,-l-o,l+o,1,1.03,.05,-o+.03,T.TR);
    for(let a=-l-o+.05;a<=l+o;a+=3.1)wall(g,sd,a-.02,a+.02,-.02,1,.04,-o+.03,T.TR);
    if(sd==='px')pane(X+o-.03,-l-o,X+o-.03,l+o,0,.99);else pane(-l-o,Z+o-.03,l+o,Z+o-.03,0,.99);
    for(let k=0;k<3;k++){const a=-l+.9+(2*l-1.8)*k/2;wall(g,sd,a-.5,a+.5,.02,.34,.4,-o+.34,v(T.WD,.02));wall(g,sd,a-.47,a+.47,-.02,.02,.34,-o+.34,DK);wall(g,sd,a-.5,a+.5,.335,.35,.36,-o+.34,[.1,.1,.09]);for(let j=0;j<4;j++){const aa=a-.36+j*.24,r=.14+rn()*.08;if(sd==='px')g.set(X+o-.34,.42+r*.4,aa).sphere(r,4,6,v([.22,.42,.24],.2));else g.set(aa,.42+r*.4,Z+o-.34).sphere(r,4,6,v([.22,.42,.24],.2))}}}
  bx(X,H/2,-Z,.16,H,.16,scaleC(T.WL,.92));bx(-X,H/2,Z,.16,H,.16,scaleC(T.WL,.92));
  for(const sd of['nx','nz']){const l=wlen(sd),n=Math.round(2*l/1.5);wall(g,sd,-l-.2,l+.2,-.3,H+.1,.2,-.1,scaleC(T.WL,.45));wall(g,sd,-l,l,F-.22,F,.02,.01,T.WL2);
    for(const[y0,y1]of[[0,F-.22],[F,H]]){
      for(let i=0;i<n;i++){const a=-l+2*l*i/n,b=-l+2*l*(i+1)/n,c=v(T.WL,.02);for(const[p,q]of[[y0+.17,y0+1.15],[y0+1.15,y0+2.1],[y0+2.16,y1-.11]])wall(g,sd,a+.009,b-.009,p,q,.02,.01,c);wall(g,sd,a+.009,b-.009,y0+2.1,y0+2.16,.012,.006,T.WL2)}
      // a dark recessed skirting under a line of light, and a cove of light under the ceiling
      wall(g,sd,-l,l,y0,y0+.14,.016,.008,DK);wall(g,sd,-l,l,y0+.14,y0+.162,.026,.013,T.GL,.9);wall(g,sd,-l,l,y1-.1,y1-.065,.036,.018,T.LT,1);
      for(let a=-l+1;a<l;a+=2){glow.push([...wp(sd,a,.5,y1-.45),T.LT,.14,1.5]);glow.push([...wp(sd,a,.35,y0+.3),T.GL,.1,1])}
      for(let i=3;i<n;i+=3){const a=-l+2*l*i/n;wall(g,sd,a-.009,a+.009,y0+.17,y1-.11,.014,.012,T.GL,.85)}}}
  // ---- the stairs: block steps with a line of light under each nosing, glass on the open side, glass round the well upstairs
  {const S0=L.stair,ax=S0.ax==='x',dir=Pl.dir,run=Pl.run,n=17,tr=run/n,rise=F/n,mid=(S0.lo+S0.hi)/2,wd=S0.hi-S0.lo,open=S0.lo<=-(ax?Z:X)+.01?S0.hi:S0.lo,os=open===S0.hi?1:-1,o1=open-os*.04;
    for(let i=0;i<n;i++){const a=S0.foot+dir*(i+.5)*tr,h=(i+1)*rise,c=v(T.WD,.02),e=a-dir*(tr/2+.006);
      if(ax){bx(a,h/2,mid,tr,h,wd,c);bx(a,h+.005,mid,tr+.02,.012,wd+.02,DK);bx(e,h-.035,mid,.01,.018,wd-.12,T.GL,.9)}else{bx(mid,h/2,a,wd,h,tr,c);bx(mid,h+.005,a,wd+.02,.012,tr+.02,DK);bx(mid,h-.035,e,wd-.12,.018,.01,T.GL,.9)}}
    const am=(S0.foot+S0.top)/2,len=hyp(run,F)+.2,ang=Math.atan2(F,run);
    if(ax){bx(am,F/2+1.05,o1,len,.035,.045,T.TR,0,cvRz(dir*ang));pane(S0.foot,o1,S0.top,o1,.1,1.02,F+.1,F+1.02);bx(S0.foot,.53,o1,.035,1.06,.035,T.TR);bx(S0.top,F+.53,o1,.035,1.06,.035,T.TR)}
    else{bx(o1,F/2+1.05,am,.045,.035,len,T.TR,0,cvRx(-dir*ang));pane(o1,S0.foot,o1,S0.top,.1,1.02,F+.1,F+1.02);bx(o1,.53,S0.foot,.035,1.06,.035,T.TR);bx(o1,F+.53,S0.top,.035,1.06,.035,T.TR)}
    // upstairs: along the well's open side from the top of the flight to its far end
    const r0=Math.min(S0.top,S0.far),r1=Math.max(S0.top,S0.far),rl=r1-r0,rm=(r0+r1)/2;if(ax){bx(rm,F+1.03,open,rl,.035,.045,T.TR);pane(r0,open,r1,open,F+.06,F+1.01);bx(rm,F+.045,open,rl,.03,.03,T.TR)}else{bx(open,F+1.03,rm,.045,.035,rl,T.TR);pane(open,r0,open,r1,F+.06,F+1.01);bx(open,F+.045,rm,.03,.03,rl,T.TR)}
    for(const a of[r0,r1]){if(ax)bx(a,F+.52,open,.035,1.04,.035,T.TR);else bx(open,F+.52,a,.035,1.04,.035,T.TR)}
    glow.push(ax?[am,F+.3,mid,T.LT,.1,3]:[mid,F+.3,am,T.LT,.1,3]);glow.push(ax?[am,F/2+.2,open+os*.4,T.GL,.12,2.4]:[open+os*.4,F/2+.2,am,T.GL,.12,2.4])}
  // a loft's edge: glass under a rail with a gap for the hearth's pod, and the slab's fascia over a line of light
  if(L.mezz){const z1=L.mezz.z1,x0=L.stair.ax==='z'?L.stair.hi:-X,gp=L.stove?[L.stove.x-.5,L.stove.x+.5]:[9,9];bx((x0+X)/2,F-.11,z1,X-x0,.26,.08,T.WL2);bx((x0+X)/2,F-.25,z1,X-x0,.02,.05,T.GL,.9);
    for(let x=x0+1;x<X;x+=2)glow.push([x,F-.6,z1+.3,T.GL,.1,1.3]);
    for(const[a,b]of[[x0,gp[0]],[gp[1],X]]){if(b-a<.2)continue;bx((a+b)/2,F+1.03,z1-.06,b-a,.035,.045,T.TR);bx((a+b)/2,F+.045,z1-.06,b-a,.03,.03,T.TR);pane(a,z1-.06,b,z1-.06,F+.06,F+1.01);for(const x of[a,b])bx(x,F+.52,z1-.06,.035,1.04,.035,T.TR)}}
  // ---- the door (back to the ship): a portal, two sliding leaves, lit round in the colony owner's colour
  {const x=L.door.at,z=-Z+.03;bx(x,1.14,z,1.36,2.28,.08,v(T.WD,.02));bx(x,1.08,z+.03,1.12,2.14,.05,DK);for(const s of[-1,1]){bx(x+s*.275,1.08,z+.05,.53,2.1,.04,v(T.WL2,.03));bx(x+s*.6,1.1,z+.046,.02,2.16,.02,oc,.9)}
    bx(x,1.08,z+.062,.02,2.1,.03,oc,.95);for(const y of[.55,1.65])bx(x,y,z+.071,1.06,.012,.004,scaleC(T.WL2,.55));bx(x,2.3,z+.046,1.22,.03,.02,oc,.95);
    bx(x+.86,1.25,z+.02,.14,.24,.02,DK);bx(x+.86,1.28,z+.032,.09,.1,.006,T.HL,.9);bx(x+.86,1.17,z+.032,.09,.02,.006,oc,.9);
    for(let k=0;k<3;k++)bx(x,.005,-Z+.34+k*.16,1.1-k*.3,.006,.024,oc,.9-k*.2);
    glow.push([x,2.2,-Z+.4,oc,.16,1.4],[x,.2,-Z+.5,oc,.12,1])}
  // ---- the trophy wall: a dark recess of lit display niches, one to a trophy, under a title band
  {const Tw=L.trophy,m=(Tw.a+Tw.b)/2,l=Tw.b-Tw.a,nx=Tw.w==='nx',n=Math.floor(l/.5),pt=l/n,bk=mixC(DK,T.HL,.5),P2=(a,y,dep,w,h,d,col,em)=>nx?bx(-X+dep,y,a,d,h,w,col,em):bx(a,y,-Z+dep,w,h,d,col,em);
    P2(m,1.86,.03,l+.34,2.5,.04,DK);P2(m,2.99,.05,l+.34,.14,.08,scaleC(T.WD2,.7));P2(m,3.075,.06,l+.34,.014,.1,T.GL,.9);P2(m,.69,.17,l+.34,.05,.32,v(T.WD,.02));
    for(const y of HTL.shelf){P2(m,y,.17,l+.1,.035,.3,v(T.WD,.02));P2(m,y-.006,.322,l+.1,.012,.008,T.GL,.9);P2(m,y+.5,.06,l,.02,.03,T.LT,.95);glow.push(nx?[-X+.4,y+.3,m,T.LT,.1,l/2]:[m,y+.3,-Z+.4,T.LT,.1,l/2]);
      for(let k=0;k<=n;k++)P2(Tw.a+k*pt,y+.27,.165,.014,.505,.29,scaleC(T.WD,.94));
      for(let k=0;k<n;k++)P2(Tw.a+(k+.5)*pt,y+.27,.053,pt-.07,.42,.006,bk,.75)}
    for(const a of[Tw.a-.12,Tw.b+.12])P2(a,1.86,.17,.06,2.5,.32,v(T.WD,.02))}
  // ---- the hearth downstairs: plasma held in a glass column between two emitters, or a ribbon of it in a slot in a monolith two storeys high
  if(L.fire.k==='bowl'){const x=L.fire.x,z=L.fire.z,s0=v(T.WD,.02);g.set(x,.06,z).cyl(.46,.46,.12,16,DK);g.set(x,.1,z).torus(.5,.014,20,3,T.PL,.95);g.set(x,.25,z).cyl(.6,.62,.26,16,s0);
    g.set(x,.392,z).cyl(.56,.56,.03,16,DK);g.set(x,.412,z).torus(.34,.018,20,3,T.PL,1);g.set(x,.42,z).cyl(.2,.13,.03,10,scaleC(T.WL2,.7));
    gl.set(x,.98,z).cyl(.36,.36,1.1,14,GLS,1,false);
    g.set(x,1.6,z).cyl(.4,.58,.14,16,s0);g.set(x,1.532,z).cyl(.38,.38,.012,16,DK);g.set(x,1.528,z).torus(.34,.018,20,3,T.PL,1);g.set(x,1.695,z).cyl(.58,.24,.05,16,scaleC(T.WL2,.9));
    g.set(x,(1.72+F-.2)/2,z).cyl(.06,.06,F-.2-1.72,8,T.TR);g.set(x,1.6,z).torus(.6,.012,20,3,T.GL,.9);
    fires.push({x,y:.44,z,s:.55,fl:0,h:1.07,c:T.PL,c2:T.PL2});glow.push([x,.7,z,T.PL,.2,2.6])}
  else{const x=L.fire.x,z=L.fire.z,c=v(T.WD,.015);bx(x,.15,z,.8,.3,2.2,scaleC(T.WD2,1.1));bx(x,(1.2+H)/2,z,.8,H-1.2,2.2,c);for(const s of[-1,1])bx(x,.75,z+s*.85,.8,.9,.5,c);bx(x+.3,.75,z,.2,.9,1.2,c);bx(x+.19,.75,z,.02,.9,1.2,DK);
    bx(x,F-.11,z,.82,.03,2.22,T.WL2);bx(x-.403,1.215,z,.008,.022,1.24,T.PL,.95);bx(x-.403,.29,z,.008,.022,1.24,T.PL,.95);for(const s of[-1,1])bx(x-.403,.75,z+s*.61,.008,.95,.022,T.PL,.95);
    Qd(gl,[x-.39,.3,z-.6],[x-.39,.3,z+.6],[x-.39,1.2,z+.6],[x-.39,1.2,z-.6],GLS,1,[0,0,0]);
    bx(x-.05,.315,z,.3,.03,1.04,scaleC(T.WL2,.6));bx(x-.05,.334,z,.05,.01,.98,T.PL2,1);
    bx(x-.403,(1.5+H-.3)/2,z+.8,.008,H-1.8,.03,T.GL,.9);bx(x+.403,(.5+H-.3)/2,z-.8,.008,H-.8,.03,T.GL,.9);
    fires.push({x:x-.05,y:.35,z,s:.6,fl:0,k:'line',w:.46,c:T.PL,c2:T.PL2});glow.push([x-.9,.6,z,T.PL,.2,2.4])}
  // ---- the bedroom's hearth: a small plasma pod on a pedestal, facing the bed
  {const s=L.stove,f=cvFr(g,[s.x,F+.3,s.z],cvRy(s.yaw)),s0=v(T.WD,.02);f(0,-.24,0).cyl(.19,.19,.12,14,DK);f(0,-.2,0).torus(.22,.01,16,3,T.PL,.95);f(0,-.09,0).cyl(.24,.27,.2,14,s0);f(0,.016,0).cyl(.24,.24,.02,14,DK);f(0,.03,0).torus(.16,.012,16,3,T.PL,1);
    gl.set(s.x,F+.6,s.z).cyl(.19,.19,.54,12,GLS,1,false);f(0,.63,0).cyl(.27,.24,.12,14,s0);f(0,.566,0).cyl(.23,.23,.01,14,DK);f(0,.562,0).torus(.16,.012,16,3,T.PL,1);
    if(s.col){bx(s.col[0],(F+H)/2,s.col[1],.4,H-F,.4,v(T.WD,.02));bx(s.col[0]-.203,(F+H)/2,s.col[1],.008,H-F-.5,.03,T.GL,.9)}else{f(0,.69+(H-F-.99)/2,0).cyl(.045,.045,H-F-.99,8,T.TR);bx(s.x,F-.11,s.z+.13,.8,.2,.5,T.WL2)}
    fires.push({x:s.x,y:F+.34,z:s.z,s:.34,fl:1,h:.52,c:T.PL,c2:T.PL2});qRot(cvRy(s.yaw),0,0,.9,_u);glow.push([s.x+_u.x,F+.6,s.z+_u.z,T.PL,.18,2.2])}
  // ---- the sectional: two wings of modules, each a pale shell floating on a line of light, pads and bolsters set into it
  for(const[cx,cz,hw,hd,face,arms]of L.couch){const yaw=htFaceYaw(face),sw=face==='px'||face==='nx',len=sw?hd:hw,dep=sw?hw:hd,f=cvFr(g,[cx,0,cz],cvRy(yaw)),n=Math.max(1,Math.round(2*len/.86)),cw=2*len/n,s0=v(T.WD,.02);
    f(0,.05,0).box(2*len-.24,.1,2*dep-.24,DK);f(0,.105,0).box(2*len-.08,.014,2*dep-.08,T.GL,.9);f(0,.2,0).box(2*len,.18,2*dep,s0);f(0,.5,-dep+.09,cvRx(-.12)).box(2*len,.66,.14,s0);
    for(let i=0;i<n;i++){const x=-len+(i+.5)*cw,c=v(T.FB,.03);f(x,.345,.09).box(cw-.04,.13,2*dep-.3,c);f(x,.53,-dep+.25,cvRx(-.14)).box(cw-.06,.3,.12,c);f(x,.74,-dep+.22,cvRz(Math.PI/2)).cyl(.1,.1,cw-.06,8,c)}
    for(const[k,s]of[[0,-1],[1,1]])if(arms[k]){f(s*(len-.1),.36,0).box(.2,.34,2*dep,s0);f(s*(len-.1),.53,0,cvRx(Math.PI/2)).cyl(.1,.1,2*dep,8,s0)}
    f(0,.84,-dep+.03).box(2*len-.2,.012,.016,T.GL,.9);f(-len+.55,.52,-dep+.42,cvRz(.2));g.T.sz=.45;g.sphere(.19,4,8,T.AC);
    glow.push([cx,.1,cz,T.GL,.1,1.6])}
  // the rug: a dark pile with a line of light let in round it
  {const[x,z,hw,hd]=L.rug,c=scaleC(T.RUG,.9);bx(x,.004,z,2*hw,.008,2*hd,scaleC(T.RUG,.7));for(let i=0;i<4;i++)for(let j=0;j<4;j++){const xa=x-hw+hw*i/2,za=z-hd+hd*j/2;Qd(g,[xa,.0095,za],[xa+hw/2,.0095,za],[xa+hw/2,.0095,za+hd/2],[xa,.0095,za+hd/2],c,0,[xa,-50,za])}
    for(const k of[.16,.3]){const a=hw-k,b=hd-k,e=k<.2?.9:.45,cc=k<.2?T.GL:scaleC(oc,.8);ln(x-a,x+a,z-b,z-b,.012,cc,e);ln(x-a,x+a,z+b,z+b,.012,cc,e);ln(x-a,x-a,z-b,z+b,.012,cc,e);ln(x+a,x+a,z-b,z+b,.012,cc,e)}}
  // ---- the table: a slab on two blades over a line of light, its console a pane of dark glass with two holo panes beside it
  {const o=[L.desk.x,0,L.desk.z],q=cvRy(L.desk.yaw),f=cvFr(g,o,q),fs=cvFr(sm,o,q),fh=cvFr(ho,o,q),tq=cvRx(-.2);
    f(0,.75,0).box(1.6,.045,.8,v(T.WD,.02));f(0,.775,0).box(1.5,.006,.7,DK);f(0,.722,0).box(1.54,.01,.74,T.GL,.85);for(const a of[-1,1])f(a*.62,.36,0,cvRz(a*.12)).box(.05,.74,.56,T.WD2);
    f(0,.79,-.2).box(.7,.024,.09,T.WD2);f(0,.804,-.2).box(.62,.006,.02,T.HL,1);
    fs(0,1.06,-.22,tq).box(.74,.46,.008,SMK,1);const s=f.sub(0,1.06,-.205,tq);
    s(0,.225,0).box(.74,.008,.006,T.HL,1);s(0,-.225,0).box(.74,.008,.006,scaleC(T.HL,.6),1);s(-.13,.16,0).box(.4,.028,.004,T.HL,1);
    for(let i=0;i<5;i++){const w=.14+rn()*.24;s(-.33+w/2,.09-i*.05,0).box(w,.016,.004,mixC(T.HL,[1,1,1],.35),.9)}
    for(let i=0;i<6;i++){const h=.04+rn()*.14;s(.1+i*.045,-.17+h/2,0).box(.03,h,.004,i===4?T.AC:scaleC(T.HL,.8),1)}s(.22,.13,0).box(.2,.09,.004,T.AC,.9);
    for(const a of[-1,1]){const p=fh.sub(a*.56,1.02,-.08,qMul(cvRy(-a*.55),tq,q0()));p(0,0,0).box(.3,.34,.004,scaleC(T.HL,.16),1);p(0,.17,0).box(.3,.006,.005,T.HL,1);p(0,-.17,0).box(.3,.006,.005,scaleC(T.HL,.6),1);for(let i=0;i<5;i++){const w=.08+rn()*.16;p(-.12+w/2,.11-i*.05,.003).box(w,.012,.004,scaleC(T.HL,.7),1)}}
    f(0,.78,.2).box(.44,.004,.16,mixC(DK,T.HL,.3),.6);for(let i=0;i<10;i++)f(-.17+(i%5)*.085,.785,.165+((i/5)|0)*.07).box(.06,.004,.05,i===4?T.AC:T.HL,i===4?.9:.6);
    const c=cvFr(g,[L.desk.x+.75,0,L.desk.z+.9],cvRy(L.desk.yaw+2.6));c(0,.015,0).cyl(.26,.28,.03,12,T.WD2);c(0,.22,0).cyl(.035,.035,.4,6,T.TR);c(0,.44,0).cyl(.16,.25,.12,10,v(T.WD,.02));c(0,.52,0).cyl(.23,.23,.05,10,T.FB);c(0,.8,-.2,cvRx(-.1)).box(.44,.52,.04,v(T.WD,.02));c(0,.8,-.17,cvRx(-.1)).box(.36,.42,.04,T.FB);
    glow.push([L.desk.x,1.1,L.desk.z+.3,T.HL,.22,1.3])}
  // ---- the bed: a platform floating on a line of light, shelves out of the headboard with a globe of light on each, a bench at its foot
  {const f=cvFr(g,[L.bed.x,F,L.bed.z],cvRy(Pl.by)),lin=[.93,.93,.94],s0=v(T.WD,.02);f(0,.07,0).box(1.74,.14,1.94,DK);f(0,.146,0).box(2,.014,2.2,T.GL,.9);f(0,.24,0).box(2.1,.17,2.26,s0);f(0,.42,0).box(1.9,.2,2.1,lin);f(0,.5,.34).box(1.94,.1,1.44,T.FB);f(0,.56,-.34).box(1.94,.03,.1,scaleC(T.FB,1.2));
    for(const a of[-1,1]){f(a*.46,.58,-.78).box(.72,.14,.42,lin);f(a*1.28,.44,-.88).box(.44,.05,.4,s0);f(a*1.28,.41,-.88).box(.4,.01,.36,T.GL,.85);f(a*1.28,.48,-.86).cyl(.06,.07,.03,8,T.WD2);f(a*1.28,.62,-.86).sphere(.085,5,8,T.LT,1);qRot(cvRy(Pl.by),a*1.28,.8,-.86,_u);glow.push([L.bed.x+_u.x,F+.8,L.bed.z+_u.z,T.LT,.3,1.5]);
      f(a*1.49,.85,-1.09).box(.014,1.5,.03,T.GL,.9)}
    f(0,.85,-1.15).box(3,1.7,.1,T.WD2);for(let i=0;i<3;i++)f(0,.56+i*.4,-1.09).box(2.1,.36,.05,v(T.FB,.03));f(0,1.66,-1.08).box(2.9,.02,.03,T.LT,.95);
    f(0,.06,1.38).box(1.36,.12,.26,DK);f(0,.126,1.38).box(1.54,.012,.36,T.GL,.85);f(0,.24,1.38).box(1.6,.2,.4,s0);f(0,.38,1.38).box(1.5,.08,.34,T.FB);
    const c=scaleC(T.RUG,.9);f(0,.006,.5).box(3.4,.008,2.6,c);for(const[w,d,xx,zz]of[[3.1,.024,0,-.65],[3.1,.024,0,1.65],[.024,2.3,-1.55,.5],[.024,2.3,1.55,.5]])f(xx,.012,zz).box(w,.006,d,T.GL,.8);
    glow.push([L.bed.x,F+.15,L.bed.z,T.GL,.1,2])}
  // ---- the ship display: a holo projector (the ship itself is drawn live, as light) and the status board on the wall
  {const x=L.ship.x,z=L.ship.z;g.set(x,F+.05,z).cyl(.82,.86,.1,18,DK);g.set(x,F+.11,z).cyl(.74,.8,.05,18,v(T.WD,.02));g.set(x,F+.138,z).cyl(.7,.7,.012,18,DK);g.set(x,F+.15,z).torus(.66,.016,24,3,T.HL,.95);g.set(x,F+.148,z).torus(.4,.008,20,3,scaleC(T.HL,.7),.9);g.set(x,F+.146,z).cyl(.16,.16,.012,12,T.HL,.9);
    for(let i=0;i<6;i++){const a=i*TAU/6+.5;g.set(x+Math.cos(a)*.54,F+.155,z+Math.sin(a)*.54).cyl(.035,.02,.03,6,T.HL,1)}
    ho.set(x,F+.62,z).cyl(.18,.7,.92,18,scaleC(T.HL,.07),1,false);ho.set(x,F+.4,z).cyl(.17,.44,.48,18,scaleC(T.HL,.07),1,false);
    const bxx=L.board.at;bx(bxx,F+1.7,-Z+.06,2.44,1.34,.05,DK);bx(bxx,F+1.7,-Z+.09,2.38,1.28,.012,[.02,.045,.07],.6);bx(bxx,F+2.29,-Z+.1,2.2,.02,.012,T.HL,.9);
    for(const s of[-1,1]){bx(bxx,F+1.7+s*.675,-Z+.09,2.46,.014,.02,T.HL,.95);for(const u of[-1,1])bx(bxx+u*1.225,F+1.7+s*.57,-Z+.09,.014,.2,.02,T.HL,.95)}
    bx(bxx,F+.93,-Z+.07,1.2,.03,.1,T.WD2);bx(bxx,F+.95,-Z+.09,1.1,.008,.02,T.HL,1);
    glow.push([x,F+1.2,z,T.HL,.22,1.8],[bxx,F+1.7,-Z+.6,T.HL,.14,1.6])}
  // ---- strips of light in the ceilings, planters, light pylons, holo art, a floating credenza
  for(const r of Pl.rects){const nx=Math.max(1,Math.round((r[1]-r[0])/2.6)),nz=Math.max(1,Math.round((r[3]-r[2])/2.6));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=r[0]+(r[1]-r[0])*(i+.5)/nx,z=r[2]+(r[3]-r[2])*(j+.5)/nz;bx(x,F-.222,z,1.3,.016,.05,T.LT,1);glow.push([x,F-.6,z,T.LT,.09,2.2])}}
  {const nx=Math.round(X/1.5),nz=Math.round(Z/1.5);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=-X+2*X*(i+.5)/nx,z=-Z+2*Z*(j+.5)/nz;bx(x,H-.012,z,1.5,.016,.05,T.LT,1);glow.push([x,H-.5,z,T.LT,.08,2.4])}}
  for(const[x,z,up]of L.plants){const y=up?F:0;g.set(x,y+.03,z).cyl(.17,.17,.06,10,DK);g.set(x,y+.065,z).torus(.2,.008,12,3,T.GL,.9);g.set(x,y+.27,z).cyl(.2,.26,.4,10,v(T.WD,.02));g.set(x,y+.465,z).cyl(.23,.23,.012,10,[.1,.1,.09]);for(let i=0;i<6;i++){const a=i*1.05+rn(),h=.5+rn()*.6;g.set(x+Math.cos(a)*.1,y+.46+h/2,z+Math.sin(a)*.1,qMul(cvRy(a),cvRz(.25+rn()*.3),q0())).cyl(.07,0,h,4,v([.2,.42,.22],.2))}}
  for(const[x,z,up]of L.lamps){const y=up?F:0;g.set(x,y+.02,z).cyl(.15,.16,.04,12,T.WD2);g.set(x,y+.22,z).cyl(.03,.03,.36,6,T.WD2);g.set(x,y+1.02,z).cyl(.032,.032,1.24,8,T.LT,1);g.set(x,y+1.66,z).cyl(.045,.045,.04,8,T.WD2);glow.push([x,y+1.2,z,T.LT,.28,1.9])}
  {const P2=(sd,a,y,w,h,cs)=>{wall(sm,sd,a-w/2,a+w/2,y-h/2,y+h/2,.01,.05,SMK,1);wall(g,sd,a-w/2,a+w/2,y+h/2,y+h/2+.012,.02,.05,T.HL,.95);wall(g,sd,a-w/2,a+w/2,y-h/2-.012,y-h/2,.02,.05,scaleC(T.HL,.5),.9);
      cs.forEach((c,i)=>{const n=cs.length,yy=y+h/2-(i+.5)*h/n,l0=w*(.3+.6*rn()),a0=a-w/2+.08+(w-.16-l0)*rn();wall(g,sd,a0,a0+l0,yy-.02,yy+.02,.006,.064,c,.9);wall(g,sd,a-w/2+.06,a+w/2-.06,yy-h/n/2+.005,yy-h/n/2+.009,.004,.064,scaleC(T.HL,.35),.8)})};
    if(L.trophy.w==='nx'){P2('nx',-4.3,F+1.9,1.3,.8,[T.AC,T.GL,scaleC(T.HL,.8),T.AC]);P2('nz',-1.9,1.9,1.5,.9,[scaleC(T.HL,.8),T.AC,T.GL,T.PL,scaleC(T.HL,.8)]);P2('nz',1.6,F+1.9,1.8,.9,[T.PL,scaleC(T.HL,.8),T.AC,T.GL])}
    else{P2('nx',1.2,1.9,1.6,.9,[T.AC,T.GL,scaleC(T.HL,.8),T.PL]);P2('nx',-3.2,F+1.9,1.4,.9,[scaleC(T.HL,.8),T.AC,T.GL,T.AC]);P2('nz',2.6,F+1.9,1.6,.8,[T.PL,T.AC,scaleC(T.HL,.8),T.GL]);P2('nz',-.6,1.9,.8,.9,[T.GL,T.AC,scaleC(T.HL,.8)])}}
  if(L.stair.ax==='x'){bx(1.8,.56,-3.6,2.2,.36,.44,v(T.WD,.02));bx(1.8,.745,-3.6,2.1,.008,.36,DK);bx(1.8,.372,-3.59,2.12,.012,.4,T.GL,.9);bx(1.2,.86,-3.6,.05,.22,.05,T.AC,.5);g.set(2.3,.84,-3.6).torus(.08,.014,12,3,T.HL,.9);glow.push([1.8,.2,-3.4,T.GL,.12,1.4])}
  else{bx(-6.55,.56,.6,.44,.36,2.2,v(T.WD,.02));bx(-6.55,.745,.6,.36,.008,2.1,DK);bx(-6.54,.372,.6,.4,.012,2.12,T.GL,.9);bx(-6.55,.86,.1,.05,.22,.05,T.AC,.5);g.set(-6.55,.84,1.2).torus(.08,.014,12,3,T.HL,.9);glow.push([-6.35,.2,.6,T.GL,.12,1.4])}
  // (5 Dec 2026, batch 7) the ceiling in the style of the other interiors: slim dark fins with panels of light let in between them
  try{for(let i=-1;i<=1;i++)bx(i*X*.55,H-.1,0,.07,.16,2*Z-.4,DK);for(const z of[-Z*.5,Z*.5])bx(0,H-.1,z,2*X-.4,.16,.07,DK);for(const sx of[-1,1])for(const sz of[-1,1])bx(sx*X*.28,H-.05,sz*Z*.5+sz*.9,1.5,.04,.5,T.LT||[1,.95,.85],1)}catch(e){htErr(e)}
  htBake(g.d,L,glow);const m=g.upload();m.glass=gl.upload();m.smoke=sm.upload();m.holo=ho.upload();m.sheen=sh.upload();m.fires=fires;return m}
// ---- unit meshes for the live parts: a flame tongue, a spark, a glow, a ring
function htUnit(k){const key='ht_'+k;if(MESH[key])return MESH[key];const g=new GB(),Wt=[1,1,1];
  if(k==='flame'){g.set(0,.56,0).cyl(.5,0,.88,6,Wt,1,false);g.set(0,.06,0).cyl(.2,.5,.12,6,Wt,1,false)}
  else if(k==='cube')g.set(0,0,0).box(1,1,1,Wt,1);else if(k==='disc')g.set(0,0,0).cyl(1,1,.004,18,Wt,1);else if(k==='ring')g.set(0,0,0).torus(1,.012,28,3,Wt,1);
  else if(k==='cart'){g.set(0,.6,0).box(1.6,.9,3,[.85,.7,.2]);g.set(0,1.25,.7).box(1.4,.5,1.2,[.2,.24,.3],.2);g.set(0,1.6,.7).box(.3,.2,.3,[1,.6,.1],1);for(const a of[-1,1])for(const b of[-1,1])g.set(a*.8,.3,b*1).box(.3,.6,.7,[.08,.08,.08])}
  return MESH[key]=g.upload()}
// ---- the craft that pass the windows: an air taxi on four ducted fans, a cargo lifter with a slung container, a sky yacht.
// Nose at +z; white lights ahead, red behind. Painted pale so the tint gives each its own colour.
function htCraft(k){const key='htcraft'+k;if(MESH[key])return MESH[key];const g=new GB(),Wt=[.9,.9,.92],D=[.2,.21,.24],Gl=[.1,.15,.22],Hd=[1,.96,.84],Rd=[1,.2,.15],Gn=[.3,1,.5],qz=cvRx(Math.PI/2),Q=(a,b,c,d,col,em,ctr)=>{g.T=null;g.quad(a,b,c,d,col,em,ctr)};
  if(k===0){g.set(0,0,0).box(2.2,.9,4.2,Wt);g.set(0,-.1,2.6,cvRx(.25)).box(2,.6,1.4,Wt);g.set(0,.62,.4).box(1.8,.6,2.2,Gl,.25);g.set(0,.55,-1.3,cvRx(.5)).box(1.8,.5,1,Wt);g.set(0,-.5,0).box(1.6,.14,3.6,D);
    for(const a of[-1,1])for(const b of[-1,1]){g.set(a*1.75,.05,b*1.75).torus(.72,.13,12,4,D);g.set(a*1.75,.05,b*1.75).cyl(.16,.16,.2,6,D);g.set(a*1.75,.05,b*1.75).box(1.3,.05,.12,[.5,.5,.52]);g.set(a*1.3,.05,b*1.5).box(.5,.14,.2,Wt)}
    for(const a of[-1,1]){g.set(a*.75,-.05,3.25).box(.36,.16,.1,Hd,1);g.set(a*.8,.05,-2.12).box(.4,.14,.06,Rd,1)}g.set(0,-.6,0).box(.9,.04,2.4,[.6,.8,1],.9);g.set(0,.95,.3).box(.5,.08,.9,[1,.75,.3],.9)}
  else if(k===1){g.set(0,.4,4.2).box(2.6,2,2.6,Wt);g.set(0,.8,5.3,cvRx(.4)).box(2.3,1.1,.8,Gl,.25);g.set(0,1,-.5).box(1,.7,7.4,D);g.set(0,-.9,-.6).box(2.7,2.5,5.6,[.82,.82,.8]);for(let i=0;i<4;i++)g.set(0,-.9,-3+i*1.6).box(2.76,2.56,.14,D);g.set(0,-.9,2.24).box(2.2,2,.06,[.6,.6,.62]);
    for(const a of[-1,1])for(const b of[-1,1]){g.set(a*2.6,1.1,b*2.7-.5).box(3,.24,.5,D);g.set(a*4.1,1.2,b*2.7-.5).torus(1.5,.16,14,4,D);g.set(a*4.1,1.2,b*2.7-.5).box(2.8,.06,.18,[.5,.5,.52]);g.set(a*4.1,1.2,b*2.7-.5).cyl(.22,.22,.4,6,Wt)}
    for(const a of[-1,1]){g.set(a*.9,-.4,5.52).box(.4,.2,.08,Hd,1);g.set(a*1.1,-.9,-3.44).box(.4,.3,.06,Rd,1)}g.set(0,1.5,3.9).box(.3,.2,.3,[1,.6,.1],1);g.set(-5.6,1.25,-.5).box(.2,.2,.2,Rd,1);g.set(5.6,1.25,-.5).box(.2,.2,.2,Gn,1)}
  else{g.set(0,0,0,qz).cyl(1.3,1.3,8,10,Wt,0,false);g.set(0,0,5.6,qz).cyl(1.3,.2,3.2,10,Wt);g.set(0,.2,-5.2,qz).cyl(.5,1.3,2.4,10,Wt);g.set(0,.75,3.4,cvRx(.12)).box(1.5,.5,2.6,Gl,.3);g.set(0,-1.1,0).box(1.4,.3,7,D);
    for(const s of[-1,1]){Q([s*1.1,-.2,2],[s*1.1,-.2,-3.5],[s*6,.5,-5],[s*6,.5,-3.4],Wt,0,[0,-50,0]);Q([s*1.1,-.5,2],[s*1.1,-.5,-3.5],[s*6,.36,-5],[s*6,.36,-3.4],D,0,[0,50,0]);Q([s*6,.36,-5],[s*6,.36,-3.4],[s*6.2,1.6,-4.6],[s*6.2,1.6,-5.2],Wt,0,[0,.9,-4]);
      g.set(s*2.6,-.3,-3.6,qz).cyl(.6,.7,3,8,D);g.set(s*2.6,-.3,-5.15,qz).cyl(.45,.45,.14,8,[.6,.85,1],1);g.set(s*1.32,.3,.4).box(.06,.34,6,Hd,.85)}
    Q([0,1.1,-3.4],[0,1.1,-5.6],[0,3.2,-6.4],[0,3.2,-5.4],Wt,0,[5,2,-5]);Q([.08,1.1,-3.4],[.08,1.1,-5.6],[.08,3.2,-6.4],[.08,3.2,-5.4],Wt,0,[-5,2,-5]);
    g.set(-6.2,1.6,-4.9).box(.22,.22,.22,Rd,1);g.set(6.2,1.6,-4.9).box(.22,.22,.22,Gn,1);g.set(0,3.3,-5.9).box(.2,.2,.2,Hd,1);g.set(0,-1.3,1).box(.3,.14,.3,Rd,1);for(const a of[-1,1])g.set(a*.5,-.5,6.6).box(.3,.2,.2,Hd,1)}
  return MESH[key]=g.upload()}
const HT_TINT=[[1,1,1],[.95,.8,.45],[.55,.7,.95],[.9,.5,.42],[.55,.85,.7],[.8,.8,.86],[.42,.45,.55],[.95,.9,.75]];
// ---- where the room hangs: beside the pad you docked at, clear of the buildings, its glass corner to the colony's centre
function htSite(c,L){const P=S.player;let q=null,main=true;try{const Lp=coPads(c),i=P.colPad||0;if(Lp[i]){q={x:Lp[i].x,y:Lp[i].y,z:Lp[i].z};main=!i}}catch(e){}if(!q){q=coPos(c);main=true}
  const a0=Math.atan2(q.z-c.z,q.x-c.x),grid=CO_L[c.id]&&CO_L[c.id].grid;
  const hit=(x,z,y)=>{if(!grid)return 0;let top=0;for(let gx=Math.floor((x-24)/200);gx<=Math.floor((x+24)/200);gx++)for(let gz=Math.floor((z-24)/200);gz<=Math.floor((z+24)/200);gz++)for(const b of grid.get(gx+','+gz)||[])if(b.x1>x-24&&b.x0<x+24&&b.z1>z-24&&b.z0<z+24&&b.y1>y-16)top=Math.max(top,b.y1);return top};
  let best=null;for(const da of[0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4,Math.PI]){const a=a0+da,x=q.x+Math.cos(a)*HTL.off,z=q.z+Math.sin(a)*HTL.off,y=q.y-PF.Y+HTL.alt,t=hit(x,z,y);if(!t){best={x,z,y,t:0};break}if(!best||t<best.t)best={x,z,y,t}}
  if(best.t)best.y=best.t+18;
  // (3 Dec 2026, user: "They should be top floor rooms") the room is the top floor of its tower: it stands level with the tallest
  // towers within HTL.sky m, so the windows look out across the skyline
  if(grid){let top=0;for(const a of grid.values())for(const b of a){const x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2;if(hyp(x-best.x,z-best.z)<HTL.sky)top=Math.max(top,b.y1)}if(top+6>best.y)best.y=top+6}
  let gy=0;try{gy=pfGas(c.sid)?coDeck(c.sid,best.x,best.z):coGround(c.sid,best.x,best.z)}catch(e){}
  return{O:{x:best.x,y:PF.Y+best.y,z:best.z},pad:q,main,drop:clamp(best.y-gy+8,10,2000),yaw:Math.atan2(c.x-best.x,c.z-best.z)-L.aim}}
// ---- what stands outside (drawn with the world): the tower under the room, the pad's apron, and the lights of both
function htExt(H,c){const g=new GB(),q=new GB(),L=H.L,O=H.O,p=H.pad,px=p.x-O.x,py=p.y-O.y,pz=p.z-O.z,MT=[.42,.43,.46],rn=cvBrRng(31+c.id*7);
  g.set(0,-H.drop/2-.34,0,H.q).box(2*L.X+3.4,H.drop,2*L.Z+3.4,[.5,.52,.56]);for(let k=1;k<Math.min(40,H.drop/4.2);k++)q.set(0,-.3-k*4.2,0,H.q).box(2*L.X+3.5,1.1,2*L.Z+3.5,[1,.84,.55],.9);
  g.set(0,L.H+3,0,H.q).box(.3,6,.3,MT);H.beacons.push([O.x,O.y+L.H+6.3,O.z,5]);
  if(H.main){for(const a of[-1,1])for(const b of[-1,1]){g.set(px+a*69,py+11,pz+b*69).box(.9,22,.9,MT);g.set(px+a*67.6,py+21.6,pz+b*67.6).box(3.6,.5,3.6,MT);q.set(px+a*67.4,py+21.2,pz+b*67.4).box(2.6,.3,2.6,[1,.95,.82],1);H.beacons.push([px+a*69+O.x,py+23+O.y,pz+b*69+O.z,3])}
    for(let i=0;i<2;i++){const x=px-58,z=pz+28+i*13;g.set(x,py+4.4,z,cvRz(Math.PI/2)).cyl(3.6,3.6,14,10,[.82,.82,.8]);for(const a of[-1,1]){g.set(x+a*4.5,py+.8,z).box(1,1.6,6,MT);g.set(x+a*7,py+4.4,z,cvRz(Math.PI/2)).cyl(3.7,3.7,.3,10,[.85,.45,.2])}}
    g.set(px-58,py+.5,pz+20).box(.4,.4,30,[.6,.5,.3]);
    const cc=[[.75,.3,.22],[.25,.45,.7],[.8,.7,.25],[.3,.6,.4],[.7,.7,.72]];for(let i=0;i<10;i++){const lv=i>6?1:0;g.set(px+36+(i%4)*6.8,py+1.4+lv*2.7,pz-62+(((i/4)|0)%2)*3.2+lv*1.2,cvRy(rn()*.06)).box(6.2,2.6,2.5,cc[(rn()*cc.length)|0])}
    for(let i=0;i<6;i++)q.set(px,py+.25,pz-34-i*6).box(11-i*1.5,.2,1.1,[1,.7,.2],1);
    for(let i=0;i<10;i++){const a=i/10*TAU;q.set(px+Math.cos(a)*24,py+.25,pz+Math.sin(a)*24).box(1,.2,1,[.5,.85,1],1)}}
  return{solid:g.upload(),lights:q.d.length?q.upload():null}}
// lanes past the two glass walls, loops round the tower and shuttles working the pad; positions in the room's own frame
function htTraffic(H,c){const L=H.L,rn=cvBrRng(977+c.id*131),T=[],pl=H.padL;
  for(const sd of['pz','px'])for(let i=0;i<4;i++){const d=17+i*27+rn()*9,y=(i?-16+i*12:1.5)+rn()*7,n=i<2?3:2,sp=(13+rn()*16)*(i%2?1:-1),len=520;for(let k=0;k<n;k++)T.push({k:0,sd,d:d+(sd==='pz'?L.Z:L.X),y,sp,len,ph:(k+rn()*.6)/n,m:(rn()*3)|0,tint:HT_TINT[(rn()*HT_TINT.length)|0]})}
  for(let i=0;i<6;i++)T.push({k:1,r:70+i*36+rn()*14,e:.75+rn()*.4,y:-28+i*15+rn()*8,w:(i%2?1:-1)*(20+rn()*14),ph:rn()*TAU,m:i%3,tint:HT_TINT[(rn()*HT_TINT.length)|0]});
  for(let i=0;i<3;i++){const a=rn()*TAU,b=a+2+rn()*2;T.push({k:2,sx:pl.x+(i-1)*30,sy:pl.y+1.6+(i===1?0:.2),sz:pl.z+(i===1?34:-26),ax:Math.cos(a)*520,az:Math.sin(a)*520,bx:Math.cos(b)*520,bz:Math.sin(b)*520,alt:150+rn()*90,T:44+rn()*18,ph:rn(),m:i===1?1:2*((rn()*2)|0),tint:HT_TINT[(rn()*HT_TINT.length)|0],hd:rn()*TAU})}
  for(const[dx,dz,m,yw]of[[46,-6,0,.6],[-44,10,2,2.2],[40,26,0,4]])T.push({k:3,x:pl.x+dx,y:pl.y+(m===2?2.2:1.4),z:pl.z+dz,m,yaw:yw,tint:HT_TINT[(rn()*HT_TINT.length)|0]});
  return T}
function htTrafPos(o,t,P){const e=u=>u*u*(3-2*u);
  if(o.k===0){const a=((t*o.sp/o.len+o.ph)%1+1)%1*o.len-o.len/2;if(o.sd==='pz'){P.x=a;P.z=o.d}else{P.x=o.d;P.z=a}P.y=o.y+Math.sin(t*.3+o.ph*9)*.8}
  else if(o.k===1){const a=o.ph+o.w/o.r*t;P.x=Math.cos(a)*o.r;P.z=Math.sin(a)*o.r*o.e;P.y=o.y+Math.sin(t*.11+o.ph)*4}
  else if(o.k===2){const u=(t/o.T+o.ph)%1,hy=o.sy+16;
    if(u<.4){const k=e(u/.4);P.x=o.ax+(o.sx-o.ax)*k;P.z=o.az+(o.sz-o.az)*k;P.y=o.sy+o.alt+(hy-o.sy-o.alt)*k}else if(u<.5){const k=e((u-.4)/.1);P.x=o.sx;P.z=o.sz;P.y=hy+(o.sy-hy)*k}
    else if(u<.62){P.x=o.sx;P.z=o.sz;P.y=o.sy}else if(u<.7){const k=e((u-.62)/.08);P.x=o.sx;P.z=o.sz;P.y=o.sy+(hy-o.sy)*k}else{const k=(u-.7)/.3,k2=k*k;P.x=o.sx+(o.bx-o.sx)*k2;P.z=o.sz+(o.bz-o.sz)*k2;P.y=hy+o.alt*k2}}
  else{P.x=o.x;P.y=o.y;P.z=o.z}return P}
// ---- going in and coming out
function htOpenOK(){return!!(S&&W&&S.player&&S.player.docked==='col'&&!S.training)}
function htEnter(){const P=S.player,c=P&&P.docked==='col'?coById(P.colId):null;if(HT)return'';if(!c||!W||!W.player)return'A hotel room is taken at a colony\'s pad.';if(CTX&&CTX!==NET.me)return'The hotel is for the pilot at the dock.';
  // (5 Dec 2026, user) the room is paid once a stay: coming back to it during the same dock visit is free (P.htStay, cleared on lifting off)
  const paid=P.htStay===c.id;if(!paid&&P.credits<HTL.fee)return`A hotel room is ${HTL.fee} cr a stay; you have ${fmt(P.credits)} cr.`;
  const to=FAC_IDS.includes(c.owner)?c.owner:'neutral';
  if(NET.cl)netSend({t:'hotel',col:c.id});   /* a guest: the host takes the fee from the guest's purse (htNetHost below) */
  else if(!paid){const got=transfer('player',to,HTL.fee);if(got<HTL.fee){if(got)transfer(to,'player',got);return`A hotel room is ${HTL.fee} cr a stay.`}P.htStay=c.id}
  const li=htPick(c),L=HT_LAY[li],Pl=htPlan(li),st=htSite(c,L);
  HT={li,L,cid:c.id,sid:c.sid,ty:PLANETS[c.sid].type,O:st.O,pad:st.pad,main:st.main,drop:st.drop,q:qAxis(0,1,0,st.yaw,q0()),ryaw:st.yaw,x:L.spawn[0],z:L.spawn[1],y:0,on:'g',yaw:L.spawn[2],pitch:0,keys:{},mode:'walk',panel:null,bob:0,beacons:[],t0:S.T,paid:to,mx:-1,my:-1,flash:0};
  {const d=HT.pad,dx=d.x-HT.O.x,dy=d.y-HT.O.y,dz=d.z-HT.O.z,cy=Math.cos(-st.yaw),sy=Math.sin(-st.yaw);HT.padL={x:dx*cy+dz*sy,y:dy,z:-dx*sy+dz*cy}}
  try{const grid=CO_L[c.id]&&CO_L[c.id].grid;if(grid){const seen=new Set(),B=[];for(const a of grid.values())for(const b of a){if(seen.has(b))continue;seen.add(b);const x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2,d=hyp(x-HT.O.x,z-HT.O.z);if(d<1500&&d>60&&b.y1-b.y0>45&&b.x1-b.x0<200)B.push([d,x,PF.Y+b.y1+2,z])}
    B.sort((a,b)=>a[0]-b[0]);for(const b of B.slice(0,36))HT.beacons.push([b[1],b[2],b[3],4+Math.min(8,b[0]/120)])}}catch(e){htErr(e)}
  $('dock').hidden=true;try{$('hud').classList.add('htroom')}catch(e){}cam.snap=true;try{SFX.clunk&&SFX.clunk()}catch(e){}htLock();
  if(!paid)feed(`You take a room at ${c.name}: the ${L.name} (${HTL.fee} cr to ${to==='neutral'?'the Freeport Compact':sideName(to)}).`,'info');
  flash('Your room. W A S D walk, the mouse looks (click to capture it), F uses what you stand at. Q (or the door) brings the dock menu back.');return''}
function htLock(){try{const g=$('gl');if(g&&g.requestPointerLock&&!document.pointerLockElement){const r=g.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}}catch(e){}}
function htFree(){try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}}
function htFreeMeshes(H){for(const m of[H.rm,H.rm&&H.rm.glass,H.rm&&H.rm.smoke,H.rm&&H.rm.holo,H.rm&&H.rm.sheen,H.tm,H.ext&&H.ext.solid,H.ext&&H.ext.lights])if(m)try{G.deleteBuffer(m.buf)}catch(e){}}
function htLeave(quiet){const H=HT;if(!H)return;HT=null;htFree();htPanelHide();try{$('hud').classList.remove('htroom')}catch(e){}try{htFreeMeshes(H)}catch(e){}cam.snap=true;
  try{if(H.panel==='co'){$('company').hidden=true;$('map').hidden=true;$('help').hidden=true}}catch(e){}
  if(S&&S.player&&S.player.docked==='col'&&W&&W.player&&!quiet){try{SFX.clunk&&SFX.clunk()}catch(e){}openDock('home');flash('Back aboard, at the pad.')}
  else if(S&&S.player&&S.player.docked==='col'&&W&&W.player&&$('dock').hidden){try{openDock('home')}catch(e){}}}
function htResting(){return!!(HT&&HT.mode==='lie')}
// ---- the stations, and using them
function htFloor(H){return H.on==='g'?0:H.on==='u'?1:-1}
function htNear(){const H=HT;if(!H||H.mode!=='walk')return null;const fl=htFloor(H);let best=null,bd=HTL.use;for(const s of htPlan(H.li).st){if(s.fl!==fl)continue;const d=hyp(s.x-H.x,s.z-H.z);if(d<bd){bd=d;best=s}}return best}
function htStand(){const H=HT;if(!H||H.mode==='walk')return;const was=H.mode;H.mode='walk';if(H.back){H.x=H.back.x;H.z=H.back.z;H.yaw=H.back.yaw}H.pitch=0;H.back=null;flash(was==='lie'?`You get up. ${htRested(H)}`:'You stand up.')}
function htRested(H){const d=Math.max(0,S.T-(H.lieT||S.T));return d>=60?`You rested ${fmtT(d)} of the galaxy's time.`:''}
function htUse(){const H=HT;if(!H)return;if(H.mode!=='walk'){htStand();return}const s=htNear();if(!s)return;const L=H.L,Pl=htPlan(H.li);
  if(s.id==='door'){htLeave();return}if(s.id==='street'&&typeof htStreet==='function'){htStreet();return}
  if(s.id==='couch'){H.back={x:H.x,z:H.z,yaw:H.yaw};H.mode='sit';H.yaw=H.by=L.sit[2];H.pitch=H.bp=-.04;try{SFX.clunk&&SFX.clunk()}catch(e){}flash('You sink into the sectional by the fire. F stands you up.');return}
  if(s.id==='bed'){H.back={x:H.x,z:H.z,yaw:H.yaw};H.mode='lie';H.yaw=H.by=Pl.by;H.pitch=H.bp=.16;H.lieT=S.T;
    flash(NET.on?`You lie down. Heat cools ${HTL.cool} times faster while you rest. F gets you up.`:`You lie down. The galaxy's clock runs ${HTL.warp} times faster and heat cools ${HTL.cool} times faster while you rest. F gets you up.`);return}
  if(s.id==='con'){htPanel('menu');return}}
// ---- the console's panels: a choice, then the company screen (the game's own) or the general news (the dock's news report)
function htHost(){const d=$('dock');return(d&&d.parentNode&&d.parentNode.appendChild)?d.parentNode:document.body}
function htPanelEl(id,html){let el=document.getElementById(id);if(!el||!el.dataset||el.dataset.ht!=='1'){el=document.createElement(id==='htNews'?'section':'div');el.id=id;el.dataset.ht='1';el.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-ht]');if(b&&b!==el)htPanelAct(b.dataset.ht)});htHost().appendChild(el)}
  el.innerHTML=html;el.hidden=false;return el}
function htPanelHide(){for(const id of['htMenu','htNews'])try{const el=document.getElementById(id);if(el&&el.dataset&&el.dataset.ht==='1')el.hidden=true}catch(e){}}
function htPanel(k){const H=HT;if(!H)return;htPanelHide();if(H.panel==='co'&&k!=='co')try{$('company').hidden=true;$('map').hidden=true;$('help').hidden=true}catch(e){}H.panel=k;
  if(!k){htLock();return}htFree();H.keys={};
  if(k==='menu'){const el=htPanelEl('htMenu',`<div class="c-title" style="font-size:19px">Room console</div><div class="c-sub" style="margin:4px 0 12px">Your company's books, or the galaxy's news.</div><div class="act" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn pri" type="button" data-ht="co">Company screen <kbd>1</kbd></button><button class="btn pri" type="button" data-ht="news">General news <kbd>2</kbd></button><button class="btn" type="button" data-ht="x">Close <kbd>F</kbd></button></div>`);
    el.className='';el.style.cssText='position:absolute;left:50%;top:60%;transform:translate(-50%,-50%);z-index:6;background:rgba(8,10,16,.93);border:1px solid rgba(240,178,74,.55);border-radius:10px;padding:16px 20px;min-width:320px;max-width:92vw;text-align:center'}
  else if(k==='fast'){const st=htPlan(H.li).st;const el=htPanelEl('htMenu',`<div class="c-title" style="font-size:19px">Quick menu</div><div class="c-sub" style="margin:4px 0 10px">Pick one: you are taken to it.</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;text-align:left">${st.map((s,i)=>{const n=HT_FN[s.id]||[s.id,''];return`<button class="btn sm" type="button" data-ht="fast:${i}" style="text-align:left;white-space:normal"><b>${n[0]}</b> <kbd>${i+1}</kbd><br><span class="note" style="margin:0">${n[1]}</span></button>`}).join('')}</div><div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-ht="x">Close <kbd>F</kbd></button></div>`);
    el.className='';el.style.cssText='position:absolute;left:50%;top:60%;transform:translate(-50%,-50%);z-index:6;background:rgba(8,10,16,.93);border:1px solid rgba(240,178,74,.55);border-radius:10px;padding:16px 20px;min-width:340px;max-width:92vw;text-align:center'}
  else if(k==='news'){let h='';try{h=newsReportHtml(S.player)}catch(e){h='<div class="empty">No news yet.</div>'}
    const el=htPanelEl('htNews',`<div class="console"><div class="c-head"><div><div class="c-title">General news</div><div class="c-sub">The room's console · the galaxy's news, newest first</div></div><button class="btn" type="button" data-ht="menu">Back <kbd>F</kbd></button></div><div class="c-body">${h}</div></div>`);el.className='sheet'}
  else if(k==='co'){H.viaMenu=true;try{if($('company').hidden)toggleCompany();if($('company').hidden)H.panel=null}catch(e){htErr(e);H.panel=null}if(!H.panel)htLock()}}
function htPanelAct(a){if(!HT)return;if(String(a).startsWith('fast:')){htFastGo(+String(a).slice(5));return}htPanel(a==='x'?null:a)}
// (5 Dec 2026) the quick menu, as in every walk-around interior: Q (or the on-screen button) lists what the room has; picking
// one stands you at it and uses it
const HT_FN={door:['The door','back to your ship: the dock screen'],street:['Hit the street','out into the colony, at the hotel\'s door'],couch:['The sectional','sit by the fire'],bed:['The bed','lie down and pass the time'],con:['Room console','company screen · general news']};
function htFastGo(i){const H=HT;if(!H)return;const s=htPlan(H.li).st[i];htPanel(null);if(!s)return;H.x=s.x;H.z=s.z;H.on=s.fl?'u':'g';H.y=s.fl?HTL.F2:0;htUse()}
// ---- input in the room: our own key state (the dock's and the flight keys are held off), mouse look
function htTyping(ev){const t=ev.target;return!!(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))}
addEventListener('keydown',ev=>{const H=HT;if(!H||!running)return;if(htTyping(ev))return;const c=ev.code;if(/^F\d+$/.test(c))return;if(ev.ctrlKey||ev.metaKey||ev.altKey){ev.stopImmediatePropagation();return}
  if(H.panel==='co'){if(c==='Escape'){try{$('company').hidden=true;$('map').hidden=true;$('help').hidden=true}catch(e){}htPanel(H.viaMenu?'menu':null);ev.stopImmediatePropagation();ev.preventDefault()}return}
  ev.stopImmediatePropagation();ev.preventDefault();if(ev.repeat)return;
  if(H.panel){if(c==='Escape'||c==='KeyF')htPanel(H.panel==='news'?'menu':null);else if(H.panel==='menu'&&(c==='Digit1'||c==='Numpad1'))htPanel('co');else if(H.panel==='menu'&&(c==='Digit2'||c==='Numpad2'))htPanel('news');else if(H.panel==='fast'){const d=/^(Digit|Numpad)([1-9])$/.exec(c);if(d)htFastGo(+d[2]-1)}return}
  H.keys[c]=true;if(c==='KeyF'||c==='Enter')htUse();else if(c==='KeyY'&&H.mode==='walk'&&typeof bdPubDraw==='function'){try{bdPubDraw(H)}catch(e){htErr(e)}}else if(c==='KeyQ'&&H.mode==='walk')htLeave();else if(c==='Escape'&&H.mode!=='walk')htStand()},true);
addEventListener('keyup',ev=>{const H=HT;if(!H)return;H.keys[ev.code]=false;if(H.panel!=='co')ev.stopImmediatePropagation()},true);
addEventListener('blur',()=>{if(HT)HT.keys={}});
addEventListener('mousemove',ev=>{const H=HT;if(!H)return;if(H.panel)return;const lock=!!document.pointerLockElement,k=.0024;H.mx=lock?-1:ev.clientX;H.my=lock?-1:ev.clientY;if(!lock){ev.stopImmediatePropagation();return}if(H.plkSkip){H.plkSkip=0;if(Math.abs(ev.movementX||0)>PLK.jump||Math.abs(ev.movementY||0)>PLK.jump){ev.stopImmediatePropagation();return}}
  H.yaw-=(ev.movementX||0)*k;H.pitch=clamp(H.pitch-(ev.movementY||0)*k,-1.25,1.25);
  if(H.mode!=='walk'){const r=H.mode==='sit'?.8:.7;H.yaw=clamp(H.yaw,H.by-r,H.by+r);H.pitch=clamp(H.pitch,H.bp-.5,H.bp+.6)}ev.stopImmediatePropagation()},true);
addEventListener('mousedown',ev=>{const H=HT;if(!H||H.panel)return;const g=$('gl');if(ev.target===g||ev.target===$('ov')){htLock();ev.stopImmediatePropagation();ev.preventDefault()}},true);
// the frame loop frees a captured cursor outside a capital's bridge; in the room it stays captured
{const o=ejectReset;ejectReset=function(){if(HT&&!HT.panel&&S&&S.player&&S.player.docked==='col')return;return o.apply(this,arguments)}}
// ---- each step: walk the floors and the stairs
function htFreeAt(L,x,z,sol){const b=HTL.body;for(const[x0,z0,hw,hd]of sol)if(Math.abs(x-x0)<hw+b&&Math.abs(z-z0)<hd+b)return false;return true}
function htTick(dt){const H=HT;if(!H)return;const P=S&&S.player;
  if(!P||!W||!W.player||P.docked!=='col'||P.colId!==H.cid||W.dead||W.sid!==H.sid||!coById(H.cid)||!$('dock').hidden){htLeave(true);return}
  {let open=false;try{open=!$('company').hidden||!$('map').hidden||!$('help').hidden}catch(e){}if(H.panel==='co'){if(!open)htPanel(H.viaMenu?'menu':null)}else if(open){htPanelHide();H.panel='co';H.viaMenu=false;H.keys={};htFree()}}
  if(H.flash>0)H.flash-=dt;
  if(H.panel||H.mode!=='walk')return;
  const L=H.L,Pl=htPlan(H.li),K=H.keys,S0=L.stair,ax=S0.ax==='x',F=HTL.F2,f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0),s=(K.KeyD?1:0)-(K.KeyA?1:0);
  if(K.ArrowLeft)H.yaw+=1.8*dt;if(K.ArrowRight)H.yaw-=1.8*dt;if(!f&&!s)return;
  const sy=Math.sin(H.yaw),cy=Math.cos(H.yaw),v=HTL.walk*(K.ShiftLeft||K.ShiftRight?1.6:1)*dt*((f&&s)?.71:1);let nx=H.x+(sy*f-cy*s)*v,nz=H.z+(cy*f+sy*s)*v;
  const sOf=(x,z)=>((ax?x:z)-S0.foot)*Pl.dir,lat=(x,z)=>ax?z:x,inLane=(x,z)=>{const l=lat(x,z);return l>=S0.lo&&l<=S0.hi},lo=Math.max(S0.lo+.3,-(ax?L.Z:L.X)+.4),hi=Math.max(lo,S0.hi-.3);
  if(H.on==='s'){if(ax)nz=clamp(nz,lo,hi);else nx=clamp(nx,lo,hi);const sn=sOf(nx,nz);if(sn<=0){H.on='g';H.y=0}else if(sn>=Pl.run){H.on='u';H.y=F}else H.y=F*sn/Pl.run;H.x=nx;H.z=nz}
  else{const up=H.on==='u',sol=up?Pl.u:Pl.g,U=Pl.U,x0=(up?U[0]:-L.X)+.4,x1=(up?U[1]:L.X)-.4,z0=(up?U[2]:-L.Z)+.4,z1=(up?U[3]:L.Z)-.4;nx=clamp(nx,x0,x1);nz=clamp(nz,z0,z1);
    const sc=sOf(H.x,H.z),sn=sOf(nx,nz);
    if(inLane(nx,nz)&&inLane(H.x,H.z)&&(up?(sc>=Pl.run-.03&&sn<Pl.run):(sc<=.03&&sn>0))){H.on='s';if(ax)nz=clamp(nz,lo,hi);else nx=clamp(nx,lo,hi);H.x=nx;H.z=nz;H.y=F*clamp(sn/Pl.run,0,1)}
    else{if(!htFreeAt(L,nx,nz,sol)){if(htFreeAt(L,nx,H.z,sol))nz=H.z;else if(htFreeAt(L,H.x,nz,sol))nx=H.x;else{nx=H.x;nz=H.z}}H.x=nx;H.z=nz}}
  H.bob+=dt*8}
// the bed's clock: the whole step (strategy, events, every live world) run HTL.warp times a frame, single player only
{const o=step;step=function(dt){const r=o.apply(this,arguments);try{if(HT){if(htResting()&&!NET.on&&S&&running&&W&&!S.won)for(let i=1;i<HTL.warp&&HT&&htResting();i++)o.call(this,dt);if(HT)htTick(dt)}}catch(e){htErr(e)}return r}}
// heat cools HTL.cool times faster while you lie on the bed: customs heat (every pilot kind) and the Unbound's own
{const o=scanStep;scanStep=function(dt){const r=o.apply(this,arguments);try{if(htResting()&&!NET.cl&&S&&S.player&&S.player.heat&&!S.unb){const h=S.player.heat;for(const f in h){h[f]=Math.max(0,h[f]-SM.cool*(HTL.cool-1)*dt);if(!h[f])delete h[f]}}}catch(e){htErr(e)}return r}}
{const o=unbPilotTick;unbPilotTick=function(dt,local){const r=o.apply(this,arguments);try{if(local&&htResting()&&S.unb){const P=unbP(),lk=lockOf();for(const f of FAC_IDS)if(P.heat[f]>0&&!(lk&&lk.f===f))P.heat[f]=Math.max(0,P.heat[f]-UNB_HEAT.cool*(HTL.cool-1)*dt)}}catch(e){htErr(e)}return r}}
// any other way off the pad (launching, a new sector, a new game, quitting) ends the stay
{const o=undock;undock=function(){if(HT)htLeave(true);return o.apply(this,arguments)}}
{const o=enterSector;enterSector=function(){if(HT)htLeave(true);return o.apply(this,arguments)}}
{const o=startWith;startWith=function(){if(HT){const H=HT;HT=null;htPanelHide();try{$('hud').classList.remove('htroom');htFreeMeshes(H)}catch(e){}}return o.apply(this,arguments)}}
{const o=quitGame;quitGame=function(){if(HT)htLeave(true);return o.apply(this,arguments)}}
// ---- the camera at your eyes
const _htv={x:0,y:0,z:0},_htq={x:0,y:0,z:0,w:1},_htq2={x:0,y:0,z:0,w:1},_htP={x:0,y:0,z:0},_htP2={x:0,y:0,z:0};
function htEye(H,o){const L=H.L,Pl=htPlan(H.li),F=HTL.F2;
  if(H.mode==='sit'){o.x=L.sit[0];o.y=HTL.sitEye;o.z=L.sit[1]}
  else if(H.mode==='lie'){qRot(cvRy(Pl.by),0,0,-.5,_htv);o.x=L.bed.x+_htv.x;o.y=F+1.02;o.z=L.bed.z+_htv.z}
  else{o.x=H.x;o.y=H.y+HTL.eye+Math.sin(H.bob||0)*.025;o.z=H.z}return o}
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{const H=HT;if(H&&W){const e=htEye(H,_htP);qRot(H.q,e.x,e.y,e.z,_htv);cam.x=H.O.x+_htv.x;cam.y=H.O.y+_htv.y;cam.z=H.O.z+_htv.z;
    qMul(H.q,qAxis(0,1,0,H.yaw,_htq),_htq2);qMul(_htq2,qAxis(1,0,0,-H.pitch,_htq),cam.q);cam.fov=cam.fovBase||62}}catch(e){htErr(e)}return r}}
// ---- drawing, part one (with the world): the tower and apron, your ship on the pad, the traffic, the beacons, the weather
const HT_WXP=(()=>{const r=cvBrRng(4242),a=[];for(let i=0;i<220;i++)a.push([r(),r(),r(),r()]);return a})();
function htNight(){const Lk=W&&W.pfLook;return Lk?clamp(Lk.night,0,1):0}
function htMM(H,x,y,z,q,s){mModel(MM,x-cam.x,y-cam.y,z-cam.z,q,s,s,s)}
function htStorm(H){try{return wxStormAt(H.sid,H.O.x,H.O.z)}catch(e){return null}}
function htDrawWorld(){const H=HT,c=coById(H.cid),p=W.player;if(!c)return;useMesh();if(!CAMREL)return;CAMREL=false;
  try{const t=W.t,Lk=W.pfLook,hz=Lk?Lk.hor:ZERO3,ni=htNight(),lk=pfSm(.25,.75,ni),tn=new Float32Array(3),em=new Float32Array(3);
    if(!H.ext)H.ext=htExt(H,c);htMM(H,H.O.x,H.O.y,H.O.z,Q_ID,1);drawMesh(H.ext.solid,MM);if(H.ext.lights){const k=.12+.88*lk;tn[0]=tn[1]=tn[2]=k;drawMesh(H.ext.lights,MM,tn)}
    // your ship, on the pad you came in on
    try{if(p&&MDL.ready){const sc=p.st.radius*1.25,m=shipMesh(meshFac(p),p.cls,p);if(m&&m.hull){htMM(H,p.x,p.y,p.z,p.q,sc);drawMesh(m.hull,MM);if(m.rim)drawMesh(m.rim,MM)}}}catch(e){htErr(e)}
    if(!H.tr)H.tr=htTraffic(H,c);
    for(const o of H.tr){const P=htTrafPos(o,t,_htP),N=o.k===3?null:htTrafPos(o,t+.3,_htP2);let yaw=o.yaw||0,pt=0,bank=0;
      if(N){const dx=N.x-P.x,dy=N.y-P.y,dz=N.z-P.z,hl=hyp(dx,dz);if(hl>.4){yaw=Math.atan2(dx,dz);o.hd=yaw;pt=clamp(Math.atan2(dy,hl),-.4,.4)}else yaw=o.hd||0;if(o.k===1)bank=-Math.sign(o.w)*.28}
      qRot(H.q,P.x,P.y,P.z,_htv);const wx=H.O.x+_htv.x,wy=H.O.y+_htv.y,wz=H.O.z+_htv.z;o.wx=wx;o.wy=wy;o.wz=wz;if(!coSee(wx,wy,wz,20))continue;
      qMul(H.q,qAxis(0,1,0,yaw,_htq),_htq2);if(pt)qMul(_htq2,qAxis(1,0,0,-pt,_htq),_htq2);if(bank)qMul(_htq2,qAxis(0,0,1,bank,_htq),_htq2);
      const Fg=coFogAt(wx,wy,wz),k=1-Fg;tn[0]=o.tint[0]*k;tn[1]=o.tint[1]*k;tn[2]=o.tint[2]*k;em[0]=hz[0]*Fg;em[1]=hz[1]*Fg;em[2]=hz[2]*Fg;htMM(H,wx,wy,wz,_htq2,1);drawMesh(htCraft(o.m),MM,tn,em)}
    // two service carts working the pad
    for(let i=0;i<2;i++){const u=t*.05+i*.5,a=Math.sin(u*TAU)*30,pl=H.pad,x=pl.x+(i?a:-52),z=pl.z+(i?52:a);htMM(H,x,pl.y+.2,z,qAxis(0,1,0,(i?Math.PI/2:0)+(Math.cos(u*TAU)<0?Math.PI:0),_htq),1);drawMesh(htUnit('cart'),MM)}
  }finally{CAMREL=true;curMesh=null}
  // lights and weather as sprites (flushed with the world's own at the end of the frame)
  try{const t=W.t,ni=htNight(),a0=.3+.7*ni;for(const b of H.beacons){const bl=(t*.9+b[0]*.013)%1<.35?1:.15;if(coSee(b[0],b[1],b[2],10))sprite(b[0],b[1],b[2],b[3],[1,.16,.1],a0*bl)}
    for(const o of H.tr||[]){if(o.wx===undefined||o.k===3||!coSee(o.wx,o.wy,o.wz,10))continue;const d=hyp(o.wx-cam.x,o.wy-cam.y,o.wz-cam.z);if(d<9)continue;sprite(o.wx,o.wy,o.wz,2.2+d*.012,[1,.95,.8],(.15+.75*ni)*((t*1.3+o.ph*7)%1<.12?1:.45))}
    htWeather(H,t)}catch(e){htErr(e)}}
function htWeather(H,t){const c=htStorm(H);H.wx=c||null;if(!c)return;const k=c.kind,R=70,wr=(v,c0)=>((v-c0)%R+R)%R-R/2+c0,N=HT_WXP.length;
  if(k==='lightning'){const u=t*.23,i=Math.floor(u),fr=u-i,rr=pfHash(i,7,91);if(rr<.6&&fr<.06){const a=pfHash(i,3,5)*TAU,d=300+pfHash(i,9,2)*600;let x=cam.x+Math.cos(a)*d,z=cam.z+Math.sin(a)*d,y=cam.y+420;H.flash=.12;
      for(let s=0;s<9;s++){const x2=x+(pfHash(i,s,11)-.5)*90,z2=z+(pfHash(i,s,13)-.5)*90,y2=y-80;capsule(x,y,z,x2,y2,z2,5,[.8,.85,1],.9);x=x2;y=y2;z=z2}}return}
  for(let i=0;i<N;i++){const b=HT_WXP[i];let x,y,z;
    if(k==='cyclone'){x=wr(b[0]*R+t*9,cam.x);y=wr(b[1]*R-t*(34+b[3]*8),cam.y);z=wr(b[2]*R+t*5,cam.z);if(coSee(x,y,z,3))streak(x,y,z,x-1.1,y+3.6,z-.6,.05,[.62,.7,.8],.5)}
    else if(k==='dust'){if(i>150)break;x=wr(b[0]*R+t*(30+b[3]*14),cam.x);y=wr(b[1]*R+Math.sin(t+b[3]*9)*2,cam.y);z=wr(b[2]*R+t*8,cam.z);if(coSee(x,y,z,3))streak(x,y,z,x-4.4,y+.2,z-1.2,.1,[.7,.5,.3],.34)}
    else if(k==='whiteout'){x=wr(b[0]*R+t*(16+b[3]*8),cam.x);y=wr(b[1]*R-t*(4+b[3]*3),cam.y);z=wr(b[2]*R+t*6,cam.z);if(coSee(x,y,z,3))sprite(x,y,z,.22+b[3]*.2,[.95,.97,1],.8)}
    else if(k==='spore'){if(i>120)break;x=wr(b[0]*R+t*2+Math.sin(t*.7+b[3]*20)*2,cam.x);y=wr(b[1]*R+t*(.6+b[3]),cam.y);z=wr(b[2]*R+t*1.4,cam.z);if(coSee(x,y,z,3))sprite(x,y,z,.3+b[3]*.3,[.5,1,.45],.5+.3*Math.sin(t*2+b[3]*30))}}}
{const o=pfScene;pfScene=function(){const r=o.apply(this,arguments);try{if(HT&&W&&pfSurf(W.sid)&&cam.y<PF.Y/2){useMesh();G.enable(G.DEPTH_TEST);G.depthMask(true);G.disable(G.BLEND);htDrawWorld();useMesh()}}catch(e){htErr(e);try{useMesh()}catch(e2){}}return r}}
// ---- drawing, part two (after the world, depth cleared): the room, the trophies, your ship over its plinth, the fires
const HT_P=new Float32Array(16),HT_V=new Float32Array(16),HT_VP=new Float32Array(16);
function htDrawRoom(){const H=HT,L=H.L,t=W.t,F=HTL.F2,Lk=W.pfLook,ni=htNight(),day=1-ni,cr0=CAMREL;
  if(!H.rm)H.rm=htBuild(H.li,H.ty,rgb(sideCol(coById(H.cid).owner==='player'?'player':coById(H.cid).owner)||'#c9a45a'));
  const f=1/Math.tan(cam.fov*Math.PI/360),n=HTL.n,fa=HTL.far;HT_P.fill(0);HT_P[0]=f/(VW/VH);HT_P[5]=f;HT_P[10]=(fa+n)/(n-fa);HT_P[11]=-1;HT_P[14]=2*fa*n/(n-fa);for(let i=0;i<16;i++)HT_V[i]=V[i];HT_V[12]=HT_V[13]=HT_V[14]=0;mMul(HT_VP,HT_P,HT_V);
  G.clear(G.DEPTH_BUFFER_BIT);G.enable(G.DEPTH_TEST);G.depthMask(true);G.depthFunc(G.LEQUAL);G.disable(G.BLEND);G.useProgram(PM.p);G.uniformMatrix4fv(PM.u.uVP,false,HT_VP);CAMREL=false;curMesh=null;
  try{const st=htStorm(H)?.6:1,fl=1+.012*Math.sin(t*5.3)+.006*Math.sin(t*13.7),Ld=Lk?Lk.L:{x:.3,y:.8,z:.3},sc=Lk&&Lk.sunC?Lk.sunC:[1,1,1],k=.42*day*st;
    G.uniform3f(PM.u.uL,Ld.x,Ld.y,Ld.z);G.uniform3f(PM.u.uSun,sc[0]*k,sc[1]*k,sc[2]*k);G.uniform3f(PM.u.uAmb,(.38+.22*day*st)*fl,(.37+.22*day*st)*fl,(.36+.22*day*st)*fl);
    const rel=(x,y,z,q,sx,sy,sz)=>{qRot(H.q,x,y,z,_htv);mModel(MM,H.O.x+_htv.x-cam.x,H.O.y+_htv.y-cam.y,H.O.z+_htv.z-cam.z,q||H.q,sx||1,sy||sx||1,sz||sx||1)};
    rel(0,0,0);drawMesh(H.rm,MM);const tm=htTrophyMesh(H);if(tm)drawMesh(tm,MM);
    const hc=(HT_PAL[H.ty]||HT_PAL.rock).HL,ring=htUnit('ring'),disc=htUnit('disc'),flame=htUnit('flame'),cube=htUnit('cube');
    // panes of dark glass (the console, the pictures), then your ship as a hologram turning over the projector: both see-through
    G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE_MINUS_SRC_ALPHA);G.depthMask(false);rel(0,0,0);drawMesh(H.rm.smoke,MM,ONE3,ZERO3,.66);G.depthMask(true);
    try{const p=W.player;if(p&&MDL.ready){const m=shipMesh(meshFac(p),p.cls,p);if(m&&m.hull){qMul(H.q,qAxis(0,1,0,t*.35,_htq),_htq2);qMul(_htq2,qAxis(1,0,0,.12,_htq),_htq2);const s=.9,a=.6+.05*Math.sin(t*7.3)+.03*Math.sin(t*31),tn=[.45+.55*hc[0],.45+.55*hc[1],.45+.55*hc[2]],em=[hc[0]*.2,hc[1]*.2,hc[2]*.2];
      G.uniform3f(PM.u.uAmb,.5,.52,.56);G.uniform3f(PM.u.uSun,.7,.7,.66);rel(L.ship.x,F+1.45+Math.sin(t*.8)*.04,L.ship.z,_htq2,s);drawMesh(m.hull,MM,tn,em,a);if(m.rim)drawMesh(m.rim,MM,tn,em,a)}}}catch(e){htErr(e)}
    // glass, the sky's sheen on the floor, the holo panes, the hologram's rings and the plasma of the hearths, added as light
    G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
    rel(0,0,0);drawMesh(H.rm.glass,MM,[.6,.8,1],ZERO3,.03+.03*ni);drawMesh(H.rm.sheen,MM,ONE3,ZERO3,(.08+.3*day)*st);drawMesh(H.rm.holo,MM,ONE3,ZERO3,.85+.08*Math.sin(t*6.1)+.05*Math.sin(t*37));
    for(let i=0;i<3;i++){const u=(t*.22+i/3)%1,r=.7*(1-.5*u);rel(L.ship.x,F+.2+u*2.3,L.ship.z,H.q,r,1,r);drawMesh(ring,MM,hc,ZERO3,.5*(1-u))}
    rel(L.ship.x,F+.17,L.ship.z,H.q,.66,1,.66);drawMesh(disc,MM,hc,ZERO3,.1+.03*Math.sin(t*5));
    for(const fi of H.rm.fires){const s=fi.s,ph=fi.x*3.1+fi.y,c=fi.c,c2=fi.c2,pu=1+.07*Math.sin(t*5.3+ph)+.04*Math.sin(t*13.7+ph);
      if(fi.k==='line'){   // a ribbon of plasma along its slot: tongues that rise and fall in a slow wave over a bright rail
        rel(fi.x,fi.y+.01,fi.z,H.q,.05,.02,fi.w*2);drawMesh(cube,MM,c2,ZERO3,.9);rel(fi.x,fi.y-.02,fi.z,H.q,.5,1,fi.w*1.15);drawMesh(disc,MM,c,ZERO3,.16*pu);
        for(let i=0;i<9;i++){const u=(i-4)/4,zz=fi.z+u*fi.w,hh=(.2+.34*(.5+.5*Math.sin(t*2.1+i*.9+ph))+.06*Math.sin(t*7.3+i*2.3))*(1-.3*u*u);
          rel(fi.x,fi.y,zz,H.q,.15,hh,.15);drawMesh(flame,MM,c,ZERO3,.36);rel(fi.x,fi.y,zz,H.q,.07,hh*.72,.07);drawMesh(flame,MM,c2,ZERO3,.5)}
        for(let i=0;i<6;i++){const u=(t*(.3+i*.05)+i*.37)%1;rel(fi.x,fi.y+.08+u*.7,fi.z+Math.sin(i*2.4+ph)*fi.w,H.q,.012+.006*(i%2));drawMesh(cube,MM,c2,ZERO3,.9*(1-u))}}
      else{const h=fi.h,r=s*.5;   // a column pinched between two emitters: a cone from each, rings climbing it, motes circling
        rel(fi.x,fi.y-.01,fi.z,H.q,r*1.2,1,r*1.2);drawMesh(disc,MM,c,ZERO3,.22*pu);rel(fi.x,fi.y+h+.01,fi.z,H.q,r*1.2,1,r*1.2);drawMesh(disc,MM,c,ZERO3,.22*pu);
        qMul(H.q,qAxis(1,0,0,Math.PI,_htq),_htq2);
        for(const[w,a,cc]of[[r*1.3,.3,c],[r*.7,.4,c],[r*.34,.55,c2]]){const ww=w*pu;rel(fi.x,fi.y,fi.z,H.q,ww,h*.74,ww);drawMesh(flame,MM,cc,ZERO3,a);rel(fi.x,fi.y+h,fi.z,_htq2,ww,h*.74,ww);drawMesh(flame,MM,cc,ZERO3,a)}
        for(let i=0;i<4;i++){const u=(t*.28+i/4+ph)%1,k=Math.sin(u*Math.PI),rr=r*(1.12-.6*k);rel(fi.x,fi.y+u*h,fi.z,H.q,rr,1.6,rr);drawMesh(ring,MM,c,ZERO3,.3+.5*k)}
        for(let i=0;i<6;i++){const u=(t*(.2+i*.03)+i*.37+ph)%1,a=i*1.9+t*1.7;rel(fi.x+Math.cos(a)*r*.85,fi.y+u*h,fi.z+Math.sin(a)*r*.85,H.q,.012+.006*(i%2));drawMesh(cube,MM,c2,ZERO3,.9*Math.sin(u*Math.PI))}}}
    if(H.pubB&&typeof bdPubPost==='function')try{bdPubPost(H,()=>{},t)}catch(e){htErr(e)}
  }finally{G.depthMask(true);G.disable(G.BLEND);CAMREL=cr0;curMesh=null}}
{const o=draw3D;draw3D=function(){const r=o.apply(this,arguments);try{if(HT&&W&&G)htDrawRoom()}catch(e){htErr(e)}return r}}
// ---- the overlay: names where things stand, the trophy you look at, the ship's board, the prompt, the weather and the hour
function htProj(H,x,y,z,o){qRot(H.q,x,y,z,_htv);const dx=H.O.x+_htv.x-cam.x,dy=H.O.y+_htv.y-cam.y,dz=H.O.z+_htv.z-cam.z;qRot(cam.q,1,0,0,_htP2);const rx=-(dx*_htP2.x+dy*_htP2.y+dz*_htP2.z);qRot(cam.q,0,1,0,_htP2);const uy=dx*_htP2.x+dy*_htP2.y+dz*_htP2.z;qRot(cam.q,0,0,1,_htP2);const fz=dx*_htP2.x+dy*_htP2.y+dz*_htP2.z;
  const f=1/Math.tan(cam.fov*Math.PI/360);o.behind=fz<.1;o.d=hyp(dx,dy,dz);const w=Math.max(fz,.1);o.x=(rx*f/(VW/VH)/w+1)/2*VW;o.y=(1-uy*f/w)/2*VH;return o}
function htWxLine(H){let w='Clear skies';try{const c=H.wx||htStorm(H);if(c)w=`${WX.name[c.kind]} · ${fmtT(Math.max(0,c.until-S.T))} left`}catch(e){}let ck='';try{ck=pfClock(H.sid)}catch(e){}return`${w} · ${ck}`}
function htHeatLine(P){const L=[];try{for(const f of FAC_IDS){const h=(P.heat||{})[f]||0;if(h>=.5)L.push(`${FACTIONS[f].short} ${Math.round(h)}`)}}catch(e){}return L.length?'Heat: '+L.join(' · '):'No heat on you'}
// (6 Dec 2026, a user's screenshot: "panel data isn't on the screen, it's floating") the ship's status is drawn on the wall
// screen itself, in its own perspective and clipped to it, as every screen in the other interiors is
function htShipScreen(H,P,p,L,F,col){if(typeof lrScreen!=='function')return false;const SF='"Saira Semi Condensed","JetBrains Mono",sans-serif',bx=L.board.at,z=-L.Z+.1,y1=F+2.2,y0=F+1.14,fn=(c,w,h)=>{c.scale(2,2);const R=htShipLines(P,p);c.textAlign='left';c.fillStyle='#bfe9ff';c.font=`700 30px ${SF}`;c.fillText(R.nm.toUpperCase().slice(0,30),18,38);
    c.font=`500 18px ${SF}`;c.fillStyle='rgba(190,215,235,.85)';c.fillText(`BERTHED · ${(col?col.name:'').toUpperCase()}`,18,62);
    R.rows.forEach((r,i)=>{const y=98+i*30;c.font=`600 19px ${SF}`;c.fillStyle='rgba(200,220,240,.9)';c.fillText(r[0],18,y);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(120,y-15,210,16);c.fillStyle=r[3];c.fillRect(120,y-15,210*r[1]/100,16);c.fillStyle='rgba(225,235,245,.95)';c.fillText(`${r[1]}%  ${r[2]}`,344,y)});
    c.font=`500 16px ${SF}`;c.fillStyle='rgba(160,200,220,.85)';(R.notes||[]).forEach((n,i)=>c.fillText(n,18,214+i*20))};
  try{const X=htScr(H);return lrScreen(X,[bx+1.12,y1,z],[bx-1.12,y1,z],[bx+1.12,y0,z],1120,540,fn)!==false||lrScreen(X,[bx-1.12,y1,z],[bx+1.12,y1,z],[bx-1.12,y0,z],1120,540,fn)!==false}catch(e){return false}}
// the hotel as the screen-drawer sees it: the same frame, the eye wherever it is (standing, sitting or lying on the bed)
function htScr(H){const e=htEye(H,{x:0,y:0,z:0});return{q:H.q,O:H.O,mode:'walk',x:e.x,y:e.y-LRM.eye,z:e.z,bob:0}}
function htShipLines(P,p){const st=p.st,pc=(a,b)=>b>0?Math.round(100*clamp(a/b,0,1)):0,hold=invMass(P.cargo),hurt=p.hull<st.hull-1;let nm='';try{nm=`${hullName(P.faction,P.cls)} · ${CLASSES[P.cls].name}`}catch(e){nm=String(P.cls)}
  return{nm,rows:[['HULL',pc(p.hull,st.hull),`${fmt(p.hull)} / ${fmt(st.hull)}`,hurt?'#ff8f6b':'#7fe3a0'],['SHIELD',pc(p.shield,st.sCap),`${fmt(p.shield)} / ${fmt(st.sCap)}`,'#6fb7ff'],['ENERGY',pc(p.energy,st.eCap),`${fmt(p.energy)} / ${fmt(st.eCap)}`,'#f0b24a'],['CARGO',pc(hold,st.cargo),`${fmt(hold)} / ${fmt(st.cargo)} t`,'#cfd6e4']],
    notes:[`Reactor on standby · pad power connected`,`Umbilicals: fuel ✓ coolant ✓ data ✓`,hurt?'Hull repairs advised before launch':'All stations report ready']}}
function htOverlay(){const H=HT,c=octx,P=S.player,p=W.player,L=H.L,Pl=htPlan(H.li),F=HTL.F2,o={x:0,y:0,d:0,behind:false},fl=htFloor(H),col=coById(H.cid);c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,VW,VH);
  if(H.flash>0){c.fillStyle=`rgba(225,232,255,${.35*clamp(H.flash/.12,0,1)})`;c.fillRect(0,0,VW,VH)}
  const SF='"Saira Semi Condensed",sans-serif';c.textAlign='center';
  // the ship's status board (upstairs)
  if(p&&(H.on==='u'||H.on==='s')&&!H.panel&&!htShipScreen(H,P,p,L,F,col)&&H.mode==='nothing'){const bx=L.board.at,z=-L.Z+.1,a=htProj(H,bx+1.12,F+2.2,z,{}),b=htProj(H,bx-1.12,F+1.14,z,{});
    if(!a.behind&&!b.behind&&Math.abs(b.x-a.x)>90&&a.d<11){if(b.x<a.x){const t=a.x;a.x=b.x;b.x=t}const w=b.x-a.x,h=b.y-a.y,R=htShipLines(P,p),fs=clamp(h/11,7,26);c.save();c.beginPath();c.rect(a.x-2,a.y-2,w+4,h+4);c.clip();c.textAlign='left';c.fillStyle='#bfe9ff';c.font=`700 ${fs*1.15}px ${SF}`;c.fillText(R.nm.toUpperCase().slice(0,34),a.x+w*.03,a.y+fs*1.2);
      c.font=`500 ${fs*.8}px ${SF}`;c.fillStyle='rgba(190,215,235,.85)';c.fillText(`BERTHED · ${(col?col.name:'').toUpperCase()}`,a.x+w*.03,a.y+fs*2.3);
      R.rows.forEach((r,i)=>{const y=a.y+fs*(3.7+i*1.45);c.font=`600 ${fs*.85}px ${SF}`;c.fillStyle='rgba(200,220,240,.9)';c.fillText(r[0],a.x+w*.03,y);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(a.x+w*.2,y-fs*.7,w*.42,fs*.72);c.fillStyle=r[3];c.fillRect(a.x+w*.2,y-fs*.7,w*.42*r[1]/100,fs*.72);c.fillStyle='rgba(225,235,245,.95)';c.fillText(`${r[1]}%  ${r[2]}`,a.x+w*.65,y)});
      c.font=`500 ${fs*.74}px ${SF}`;c.fillStyle='rgba(160,200,220,.85)';R.notes.forEach((s,i)=>c.fillText(s,a.x+w*.03,a.y+fs*(9.6+i*.95)));c.restore()}}
  // the trophy you look at (or point at, with the cursor free)
  if(fl===0&&H.mode!=='lie'&&!H.panel&&H.tl){const mx=H.mx>=0&&!document.pointerLockElement?H.mx:VW/2,my=H.mx>=0&&!document.pointerLockElement?H.my:VH/2;let best=null,bd=60;
    H.tl.forEach((t,i)=>{const s=Pl.slots[i];if(!s)return;const q=htProj(H,s[0],s[1]+.17,s[2],o);if(q.behind||q.d>5.5)return;const d=hyp(q.x-mx,q.y-my);if(d<bd){bd=d;best={t,x:q.x,y:q.y,d:q.d}}});
    if(best){const t=best.t,tc=t.got?['#d08a4a','#d7dce6','#ffd45a','#7ff0e0'][t.tier]:'#8c93a3',a=`${t.got?'🏆 ':''}${t.name}`,b=t.got?`${t.tn} · ${t.goal}`:`Not yet earned (${t.tn}) · ${t.goal}`;c.font=`700 14px ${SF}`;const w=Math.max(c.measureText(a).width,c.measureText(b).width)+22,x=clamp(best.x,w/2+6,VW-w/2-6),y=best.y-58*clamp(2.2/best.d,.5,1.6);
      c.fillStyle='rgba(8,10,16,.86)';c.fillRect(x-w/2,y-18,w,42);c.strokeStyle=tc;c.lineWidth=1;c.strokeRect(x-w/2+.5,y-17.5,w-1,41);c.fillStyle=tc;c.fillText(a,x,y);c.font=`500 12px ${SF}`;c.fillStyle='rgba(215,222,235,.92)';c.fillText(b,x,y+16)}
    const tw=L.trophy,m=(tw.a+tw.b)/2,q=htProj(H,tw.w==='nx'?-L.X+.1:m,2.96,tw.w==='nx'?m:-L.Z+.1,o);if(!q.behind&&q.d<12&&typeof iwBoard==='function'){const n=H.tl.filter(t=>t.got).length,nx=tw.w==='nx';iwBoard(htScr(H),nx?-L.X+.06:m,2.96,nx?m:-L.Z+.06,nx?1:0,nx?0:1,`${P.name||'Pilot'} · ${n} of ${H.tl.length} earned`,'',{max:3});c.setTransform(DPR,0,0,DPR,0,0);c.textAlign='center'}else if(!q.behind&&q.d<12){const n=H.tl.filter(t=>t.got).length;c.font=`700 12px ${SF}`;c.fillStyle='rgba(240,210,140,.9)';c.fillText(`${(P.name||'PILOT').toUpperCase()} · ${n} OF ${H.tl.length} EARNED`,q.x,q.y)}}
  // stations
  const near=htNear();if(H.mode==='walk'&&!H.panel){for(const s of Pl.st){if(s.fl!==fl)continue;const q=htProj(H,s.x,(s.fl?F:0)+(s.id==='door'?2.5:s.id==='bed'?1.25:1.5),s.z,o);if(q.behind||q.d>9)continue;const on=near===s;c.font=`700 ${on?14:12}px ${SF}`;c.fillStyle=on?'#f0b24a':'rgba(220,228,240,.8)';c.fillText(s.name.toUpperCase(),q.x,q.y);c.font=`500 11px ${SF}`;c.fillStyle='rgba(200,210,225,.7)';c.fillText(s.sub,q.x,q.y+14)}
    if(fl>=0){const S0=L.stair,a=fl?S0.top:S0.foot,mid=(S0.lo+S0.hi)/2,q=htProj(H,S0.ax==='x'?a:mid,(fl?F:0)+1.9,S0.ax==='x'?mid:a,o);if(!q.behind&&q.d<8){c.font=`600 11px ${SF}`;c.fillStyle='rgba(200,210,225,.6)';c.fillText(fl?'STAIRS DOWN':'STAIRS · BEDROOM',q.x,q.y)}}}
  if(!H.panel){c.fillStyle='rgba(240,240,240,.75)';c.fillRect(VW/2-1.5,VH/2-1.5,3,3)}
  // the top line and the prompt
  c.font=`600 13px ${SF}`;c.fillStyle='rgba(236,228,207,.92)';c.fillText(`${col?col.name:''} · ${L.name} · ${htWxLine(H)}`,VW/2,28);
  if(H.panel)return;c.font=`600 13px ${SF}`;c.fillStyle='#f0b24a';let pr;
  if(H.mode==='sit')pr='F — stand up';else if(H.mode==='lie')pr='F — get up';
  else pr=near?`F — ${near.id==='door'?'leave: back to your ship':near.id==='couch'?'sit on the sectional':near.id==='con'?'use the console (company screen, general news)':'lie down on the bed'}`:'W A S D walk · the mouse looks (click captures it, Esc frees it) · F uses what you stand at';
  c.fillText(pr,VW/2,VH*.84);c.font=`500 12px ${SF}`;c.fillStyle='rgba(207,214,228,.85)';
  if(H.mode==='lie')c.fillText(`Resting · ${NET.on?'':`the galaxy's clock ×${HTL.warp} · `}heat cools ×${HTL.cool} · ${htHeatLine(P)} · rested ${fmtT(Math.max(0,S.T-(H.lieT||S.T)))}`,VW/2,VH*.84+18);
  else c.fillText(`${fmt(P.credits)} cr · ${htHeatLine(P)}${p?` · your ship: hull ${Math.round(p.hull/p.st.hull*100)}%`:''}`,VW/2,VH*.84+18)}
{const o=drawOverlay;drawOverlay=function(){const H=HT;try{const h=$('hud');if(h&&h.classList.contains('htroom')!==!!H)h.classList.toggle('htroom',!!H)}catch(e){}if(!H||!W||!S||!S.player)return o.apply(this,arguments);try{htOverlay()}catch(e){htErr(e)}}}
(()=>{try{const st=document.createElement('style');st.textContent='#hud.htroom #hBL,#hud.htroom #hBR,#hud.htroom #contacts,#hud.htroom #hTL,#hud.htroom #hML,#hud.htroom #hStory,#hud.htroom #hShip,#hud.htroom #hPx,#hud.htroom #cmd{visibility:hidden}';document.head.appendChild(st)}catch(e){}})();
// ---- the dock: the choice on a colony's Overview, at every pad
function htCardHtml(c,P){const C=c.col,L=HT_LAY[htPick(C)],to=FAC_IDS.includes(C.owner)?sideName(C.owner):'the Freeport Compact';
  return`<div class="rcard" style="margin-top:12px"><div class="rt"><span>Hotel · ${esc(L.name)}</span><span class="num amber">${HTL.fee} cr</span></div><div class="note" style="margin:0">A two-storey room over the pad: glass on two walls looking out on ${esc(C.name)}, your trophies, a sectional by the fire, a console for your company and the news, and a bed upstairs where time passes faster and heat cools. Paid to ${esc(to)}. The door brings you back here.</div><div class="act"><button class="btn pri" type="button" data-act="hotel">${P&&P.htStay===C.id?'Walk around · room paid for this stay':`Walk around · room ${HTL.fee} cr a stay`}</button></div></div>`}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(c&&c.kind==='col'&&c.col&&htOpenOK()&&P===S.player&&!(CTX&&CTX!==NET.me))h+=htCardHtml(c,P)}catch(e){htErr(e)}return h}}
{const o=dockClick;dockClick=function(act,arg){if(act==='hotel'){dockErr='';let m='';try{m=htEnter()}catch(e){htErr(e);m='The hotel is closed just now.'}if(m){dockErr=m;try{renderDock()}catch(e){}}return}return o.apply(this,arguments)}}

// ---------------------------------------------------------------------------------------------------------------------------
// Guests (3 Dec 2026, user: "Guests should be able to use the hotel"). A guest lands at a colony's pad (the host checks it, as
// at a station), and at the colony the guest's dock shows the hotel (the colony's own business stays with the host's game).
// The room is drawn on the guest's own screen as for anyone; the host takes the 100 cr from the guest's purse to the colony's
// owner (counted credits) and, while the guest lies on the bed, cools the guest's heat HTL.cool times faster. The galaxy's
// clock never runs fast in multiplayer.
{const o=coDockNow;coDockNow=function(c){const r=o.apply(this,arguments);try{if(NET.cl&&W&&W.player){const p=W.player;netSend({t:'dock',d:'col',col:c.id,x:p.x,y:p.y,z:p.z})}}catch(e){htErr(e)}return r}}
{const o=undock;undock=function(){const was=S&&S.player&&S.player.docked==='col';try{if(S&&S.player)S.player.htStay=null}catch(e){}const r=o.apply(this,arguments);try{if(was&&NET.cl&&W&&W.player){const p=W.player;netSend({t:'undock',x:p.x,y:p.y,z:p.z,vx:p.vx||0,vy:p.vy||0,vz:p.vz||0,q:[p.q.x,p.q.y,p.q.z,p.q.w]})}}catch(e){htErr(e)}return r}}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){if(NET.cl&&c&&c.kind==='col'&&c.col&&P===S.player){let h=`<div class="note">${esc(c.col.name)}'s own business is run from the host's game. You can take a room here.</div>`;try{if(htOpenOK())h+=htCardHtml(c,P)}catch(e){htErr(e)}return h}return o.apply(this,arguments)}}
// the guest tells the host when it lies down and gets up
let htRestSent=false;
function htRestSync(){if(!NET.cl)return;const on=htResting();if(on!==htRestSent){htRestSent=on;netSend({t:'rest',on:on?1:0})}}
{const o=htTick;htTick=function(dt){const r=o.apply(this,arguments);try{htRestSync()}catch(e){htErr(e)}return r}}
{const o=htLeave;htLeave=function(){const r=o.apply(this,arguments);try{htRestSync()}catch(e){htErr(e)}return r}}
// host: a guest landing at a colony, paying for a room, resting
{const o=hDock;hDock=function(c,m){if(!(m&&m.d==='col'))return o.apply(this,arguments);const pid=c.pid,P=S.pilots[pid],e=MP.rp[pid],C=coById(+m.col);
  let ok=!!(P&&e&&C&&C.sid===P.sector&&!(C.owner!=='player'&&hostile(P.sworn||'player',C.owner)));
  if(ok){if(isFinite(+m.x)&&isFinite(+m.y)&&isFinite(+m.z)&&hyp(e.x-m.x,e.y-m.y,e.z-m.z)<2500){e.x=+m.x;e.y=+m.y;e.z=+m.z}const q=coPos(C);ok=d3(q,e)<2500}
  if(!ok){send(c.L,{t:'nodock'});return}
  despawnRP(pid,true);P.docked='col';P.colId=C.id;P.vx=P.vy=P.vz=0;delete MP.inp[pid];if(MP.hook)delete MP.hook[pid];netRoster()}}
{const o=hUndock;hUndock=function(pid,m){const P=S.pilots[pid];if(P){P.htRest=0;P.htStay=null;if(P.docked==='col')P.colId=null}return o.apply(this,arguments)}}
{const o=hostRecv;hostRecv=function(L,m){const c=MP.cl[L.peer],P=c&&S&&S.pilots[c.pid];
  if(m&&P&&m.t==='hotel'){const C=coById(+m.col);if(!(C&&P.docked==='col'&&P.colId===C.id)){send(L,{t:'htno',err:'You are not at that colony any more.'});return}
    if(P.htStay===C.id)return;
    const to=FAC_IDS.includes(C.owner)?C.owner:'neutral';let got=0;runAs(c.pid,()=>{got=S.player.credits>=HTL.fee?transfer('player',to,HTL.fee):0;if(got&&got<HTL.fee){transfer(to,'player',got);got=0}});
    if(!got){send(L,{t:'htno',err:`A hotel room is ${HTL.fee} cr a stay.`});return}P.htStay=C.id;try{sendPR(c,false,true)}catch(e){}return}
  if(m&&P&&m.t==='rest'){P.htRest=m.on&&P.docked==='col'?1:0;return}
  return o.apply(this,arguments)}}
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='htno'){try{if(HT)htLeave(true);dockErr=m.err||'';if(S&&S.player&&S.player.docked&&!$('dock').hidden)renderDock();flash(m.err||'No room.',true)}catch(e){htErr(e)}return}return o.apply(this,arguments)}}
{const o=scanStep;scanStep=function(dt){const r=o.apply(this,arguments);try{if(NET.host&&S&&S.pilots)for(const pid in S.pilots){const P=S.pilots[pid];if(!P||!P.htRest||P.docked!=='col'||!P.heat)continue;const h=P.heat;for(const f in h){h[f]=Math.max(0,h[f]-SM.cool*(HTL.cool-1)*dt);if(!h[f])delete h[f]}}}catch(e){htErr(e)}return r}}
