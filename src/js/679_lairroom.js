//@src 679_lairroom.js
// ============================================================ the Lair's interior: a base you walk round (user, 4 Dec 2026)
// The user: "I may not like this idea, but let's try it." Docked at your Lair, "Walk the Lair" on the dock's Overview puts you
// on the bay deck beside your ship. Built on the hotel room's framework (607_hotel.js): a place in its own frame in
// metres (+z out of the bay mouth, +x to your left as you face it), W A S D walk, the mouse looks, F uses what you stand at.
//  - The frame is the docking bay of the Lair's own model (by_lairN's bay: mouth, facing, up), and the hangar is the bay's own
//    size (level 1: 43 m wide, 49 m deep; level 2: 76 by 74 m), so the mouth you look out of is the one you flew in by. The
//    camera stands in the Lair and the world is drawn as always (stars, sun, gates, rocks, traffic; of the Lair's model only what
//    stands outside the mouth: the apron and the lead-in lamps), then depth is cleared and the interior is drawn with a near
//    plane of 7 cm, relative to the camera (as the hotel does). A surface Lair is the same rock over the ground: it looks out
//    over its planet the same way.
//  - HANGAR: your ship on its cradle (the game's own ship mesh, at its true size unless the hull is too big for the bay, then
//    as large as fits), the boarding steps (back to the dock screen), the terminal in front of it (the dock's Loadout tab), a
//    status board (repairs and rearming happen on docking: a readout only), the cargo area (the dock's Lair stash tab) and the
//    scrub-tags bench beside it (what in your hold is stolen; scrubbing moves it into the stash with the dock's own 'mv').
//    Level 2: the second berth (the berthed ship, an empty cradle, or one on its way; F swaps or orders, as the Overview's
//    Berth card), the workshop with its forge corner (the dock's Fabricate tab), a gantry crane, and the crew bunk room
//    through the door under the gallery (a plaque per crew from lairCrews).
//  - UPSTAIRS (stairs along the wall to a gallery): the control room with a live map of the system (LRM map: its gates,
//    rocks, planet, stations, the ships in a loaded system and every tracked ship there off-screen); a level 2 Lair's map
//    table picks a neighbouring system instead. The console upgrades the Lair (the dock's 'lairup'). Behind it, your
//    quarters: a bed that works as the hotel's (the galaxy's clock runs HTL.warp times faster in single player and heat
//    cools HTL.cool times faster again, on top of lying low at a Lair) and a console for the news and your Company.
//  - Nothing of it is in S or W: you stay docked ('lair') throughout, and every move of goods, parts or ships is one of the
//    dock's own actions (dockClick), so the ledger is exact. A station that opens a dock tab shows the dock itself over the
//    room; Esc or F (or the Back button) puts you on your feet again.
//  - Multiplayer: purely local to each screen. A guest walks the Lair it is docked at and sees its own ship in the bay; the
//    berth, cargo, bench, workshop and upgrade console belong to the Lair's owner (a visitor sees an empty second cradle and
//    those stations closed). A guest's dock actions go to the host as always; lying down tells the host ('lrrest'), which
//    cools that pilot's heat faster. The clock never runs fast in multiplayer.
const LRM={eye:1.66,body:.4,walk:4.4,run:1.7,use:3.2,F:5,n:.07,far:1200,cool:HTL.cool,warp:HTL.warp,map:560};
let LR=null;
const LR_ERR={n:0},LR_PLAN={};
function lrErr(e){if(LR_ERR.n++<5)console.error(e)}
function lrLairOf(P){return P&&P.docked==='lair'&&!S.unb?(S.lairs||[]).find(x=>x.id===P.lairId&&x.hull>0)||null:null}
function lrOwner(L){return!!L&&L.pid===pkeyOf(S.player)}
function lrOpenOK(){return!!(S&&W&&W.player&&S.player&&!S.training&&lrLairOf(S.player))}
// ---- the plan of a level: sizes, where you can walk (rects at a floor height; a ramp is the stair), what is solid, the stations
// (4 Dec 2026, user: "don't shrink hulls") every hull stands at its true size, so the hangar is sized to the largest hull in it
// (dm: half-width, half-length, top, rounded up to 2 m). (5 Dec 2026) The door is always the model's own mouth (61 m wide,
// sized so ordinary hulls pass clean; the user: "a little clipping is fine" for the largest), so the apron and the lead-in
// lamps outside are always in the view; a hull wider or taller than the door simply stands in a hangar bigger than its door.
function lrDims(hulls){let hw=0,hl=0,top=0;for(const h of hulls)if(h){hw=Math.max(hw,h.hw);hl=Math.max(hl,h.hl);top=Math.max(top,h.top)}const up=v=>Math.ceil(v/2)*2;return{hw:up(hw),hl:up(hl),top:up(top)}}
function lrPlan(lv,dm){dm=dm||{hw:0,hl:0,top:0};const key=lv+'|'+dm.hw+'|'+dm.hl+'|'+dm.top;if(LR_PLAN[key])return LR_PLAN[key];const two=lv>=2,K=BM.K.lair,M=MDL.i['by_lair'+(two?2:1)],B=M&&M.bay||{w:two?.72:.5,h:two?.35:.26};
  const shw=Math.max(14.8,dm.hw+1.2),shl=Math.max(two?17:15,dm.hl+1.5),mw=B.w*K-.5,mh=2*B.h*K-.5,X=Math.max(two?2*shw+8.4:shw+6.7,mw+3),D=two?2*shl+40:2*shl+19,
    HH=Math.max(two?34.5:21.5,mh+(two?8:1.8),dm.top+7),ox=X-38,oz=74-D,ch=(two?5.3:3.8)+.5,F=LRM.F,b=LRM.body,cw=two?8:7,cd=two?14:12,bd=9,zc0=-D-.6,zc1=-D-cd,zb1=zc1-.4,zb0=zb1-bd;
  const P={key,lv,two,X,D,HH,mw,mh,ch,F,cw,cd,zc0,zc1,zb0,zb1,ox,oz,ctlH:5,bedH:3.2,bunkD:12};
  P.ship=two?{x:shw+1.2,z:-(shl+17),hw:shw,hl:shl}:{x:0,z:-(shl+11),hw:shw,hl:shl};P.berth=two?{x:-(shw+1.2),z:-(shl+17),hw:shw,hl:shl}:null;
  P.stair={x0:-X+.3,x1:-X+2.5,foot:-D+5+(two?16:14),top:-D+5};P.gx1=two?X-26:X;
  const S0=P.stair,ramp=z=>F*clamp((S0.foot-z)/(S0.foot-S0.top),0,1);
  const Z=P.zones=[];const zn=(room,x0,x1,z0,z1,y,r)=>{const o=[x0,x1,z0,z1];o.y=y;o.room=room;if(r)o.ramp=r;Z.push(o)};
  zn('hangar',-X+b,X-b,-D+b,-2.6,0);zn('hangar',S0.x0+b,S0.x1-.25,S0.top-.9,S0.foot,0,ramp);zn('gallery',-X+b,P.gx1-b,-D+b,-D+5-b,F);
  zn('ctl',-.75,.75,zc0-b-.2,-D+b+.2,F);zn('ctl',-cw+b,cw-b,zc1+b,zc0-b,F);zn('bed',2.35,3.65,zb1-b-.2,zc1+b+.2,F);zn('bed',-5+b,5-b,zb0+b,zb1-b,F);
  if(two){zn('bunk',-.8,.8,zc0-b-.2,-D+b+.2,0);zn('bunk',-8+b,8-b,-D-P.bunkD+b,zc0-b,0)}
  // solids: [x, z, half-width, half-depth, floor height]
  const sol=P.sol=[];const so=(x,z,hw,hd,y)=>sol.push([x,z,hw,hd,y||0]);
  so((S0.x0+S0.x1)/2,(S0.top+S0.foot-2.2)/2,(S0.x1-S0.x0)/2,(S0.foot-2.2-S0.top)/2,0);
  // the cargo area and the scrub bench along the left wall
  P.cargo=two?{x:X-3.4,z:P.ship.z-1,hw:3.2,hd:8}:{x:X-2.8,z:P.ship.z-3,hw:2.6,hd:6.5};P.scrub={x:P.cargo.x+.6,z:P.cargo.z-P.cargo.hd-3.4};
  so(P.cargo.x,P.cargo.z,P.cargo.hw,P.cargo.hd);so(P.scrub.x+.6,P.scrub.z,1.3,1.5);
  // (5 Dec 2026, user: "they need to be underneath the control deck") the bay's terminals stand at the back, under the gallery,
  // facing the bay: the ship terminal and its status board to one side of the centre, the berth's terminal to the other
  P.term={x:3.6,z:-D+2.5};so(P.term.x,P.term.z-.5,.5,.35);so(P.term.x+2.9,P.term.z-.9,1.5,.2);
  if(two){P.bterm={x:-6.6,z:-D+2.5};so(P.bterm.x,P.bterm.z-.5,.5,.35);
    P.shop={x:26+ox,z:-61+oz};P.forge={x:32.5+ox,z:-69.5+oz};so(22+ox,-72.6+oz,4.4,.8);so(20+ox,-64.5+oz,1.6,1.1);so(29.5+ox,-60+oz,1.9,1.3);so(P.forge.x,P.forge.z,2.2,2.2);so(36.6+ox,-62+oz,.9,3.2);so(27.2+ox,-70.5+oz,.7,.5)}
  // the control room: the upgrade console on the left wall, the map table (level 2) in the middle
  P.up={x:cw-1.05,z:(zc0+zc1)/2+1};so(P.up.x+.25,P.up.z,.6,1.3,F);
  P.mapQ={x0:-cw+.7,x1:-cw+8.6,y0:F+.5,y1:F+4.7,z:zc1+.12};
  if(two){P.table={x:-1.2,z:(zc0+zc1)/2+.6};so(P.table.x,P.table.z,1,1,F)}
  so(-cw+.75,zc0-1.6,.5,1.1,F);
  // the quarters: the bed along the back wall, the console desk by the door
  P.bed={x:-3.8,z:zb0+1.25,yaw:Math.PI/2,ex:-4.25,lie:Math.PI/2};P.newsQ={x0:-1.2,x1:2.4,y0:F+1.15,y1:F+2.65,z:zb0+.5};so(P.bed.x,P.bed.z,1.15,.85,F);P.con={x:4.2,z:zb0+2.6};so(P.con.x+.3,P.con.z,.45,.85,F);so(-4.45,zb1-1.2,.4,.7,F);
  if(two){P.bunks=[];for(const sx of[1,-1])for(const z of[-D-3.4,-D-8.6])for(const up of[0,1])P.bunks.push({x:sx*6.85,z,y:up?1.95:.45,sx});
    for(const sx of[1,-1])for(const z of[-D-3.4,-D-8.6])so(sx*6.85,z,1.05,1.15,0);so(0,-D-6.2,.8,.5,0)}
  P.kiosks=[[-3.4,-D+1.9,0,0,1],[2.6,zc0-1.1,F,Math.PI,2],[-.6,zb1-.9,F,Math.PI,3]];if(two)P.kiosks.push([2.6,zc0-1.1,0,Math.PI,4]);
  for(const k of P.kiosks)so(k[0],k[1],.4,.35,k[2]);
  return LR_PLAN[key]=P}
// the hull standing on a cradle: its mesh, how big it is drawn (true size if the spot holds it) and what it takes up
function lrBox(m){if(m._lrb)return m._lrb;const d=m.data,b=[1,.3,1,-.3];if(d&&d.length>30){let x=0,z=0,y0=9,y1=-9;for(let i=0;i<d.length;i+=10){x=Math.max(x,Math.abs(d[i]));z=Math.max(z,Math.abs(d[i+2]));y0=Math.min(y0,d[i+1]);y1=Math.max(y1,d[i+1])}b[0]=x;b[1]=y1;b[2]=z;b[3]=y0}return m._lrb=b}
// e (optional): the ship or its record, so a corvette is drawn with its own module pods (Matt, 11 Dec 2026: "Probably
// shouldn't see a hole where my hangar is": the parked corvette showed bare sockets where its Hangar Bay and other pods sit)
function lrHull(fac,cls,rad,e){let m=null;try{m=shipMesh(fac,cls,e)}catch(err){}if(!m||!m.hull)return null;const b=lrBox(m.hull),s=rad*1.25,d=m.hull.data,lim=b[3]+1.5/s;let lw=0,ll=0;
  // what of it a walker would run into: the part of the hull within head height of the deck
  if(d)for(let i=0;i<d.length;i+=10)if(d[i+1]<lim){lw=Math.max(lw,Math.abs(d[i]));ll=Math.max(ll,Math.abs(d[i+2]))}if(!lw){lw=b[0]*.2;ll=b[2]*.9}
  return{m,s,hw:b[0]*s,hl:b[2]*s,y:.95-b[3]*s,top:.95+(b[1]-b[3])*s,lw:Math.max(1.2,lw*s),ll:Math.max(2,ll*s)}}
function lrMine(){const p=W.player;try{return lrHull(meshFac(p),p.cls,p.st.radius,p)}catch(e){lrErr(e);return null}}
function lrBerthed(L){const P=S.player;if((L.lvl||1)<2||!lrOwner(L))return null;const R=lairBerthRec(L);if(!R)return null;
  try{let fac=P.faction;try{fac=meshFac({side:'player',fac:W.player.fac,cls:R.cls,tiers:R.tiers,tune:R.tune})}catch(e){}return lrHull(fac,R.cls,shipStats(P.faction,R.cls,R.tiers,R.tune).radius,R.cls==='corvette'?{cvm:R.cvm}:null)}catch(e){lrErr(e);return null}}
// the stations of the place as it stands now (they follow the level, your hull's size and who you are)
function lrStations(H){const Pl=H.Pl,F=Pl.F,L=H.L,own=lrOwner(L),st=[],me=H.me||{hw:6,hl:8,lw:1.6,ll:6};const S1=(id,x,z,y,name,sub,o)=>{const f=lrFloorAt(Pl,x,z,y);st.push(Object.assign({id,x,z,y,name,sub,room:f?f.room:'hangar'},o||{}))};
  H.rampAt={x:Pl.ship.x+me.lw+1.5,z:Pl.ship.z+Math.min(me.hl*.5,me.ll*.6)};
  S1('ramp',H.rampAt.x+2.3,H.rampAt.z,0,'Boarding steps','back aboard: the dock screen');
  S1('term',Pl.term.x,Pl.term.z+.7,0,'Terminal','your ship\'s layout and fit');
  S1('cargo',Pl.cargo.x-Pl.cargo.hw-1,Pl.cargo.z,0,'Cargo area',own?'your hold and the Lair\'s stash':'the owner\'s stash',{shut:!own});
  S1('scrub',Pl.scrub.x-1.6,Pl.scrub.z,0,'Scrub-tags bench',own?'stolen goods lose their tags in the stash':'the owner\'s bench',{shut:!own});
  if(Pl.two){S1('berth',Pl.bterm.x,Pl.bterm.z+.7,0,'Second berth',own?(L.berth?'swap ships':L.berthIn?'a ship on its way':'have a stored ship brought here'):'the owner\'s berth',{shut:!own});
    S1('shop',Pl.shop.x,Pl.shop.z,0,'Workshop',own?'fabricate parts · the forge':'the owner\'s workshop',{shut:!own});
    S1('map',Pl.table.x,Pl.table.z+1.5,F,'Map table','pick a neighbouring system for the big map')}
  S1('up',Pl.up.x-1.1,Pl.up.z,F,'Lair console',Pl.two?'level 2 · what the Lair has':'upgrade the Lair to level 2',{shut:!own});
  S1('bed',Pl.bed.x+.4,Pl.bed.z+1.3,F,'Bed','lie down and pass the time');if(own)S1('lockr',-3.4,Pl.zb1-1.2,F,'Loadout locker','your weapon, armour and utility items on foot');S1('con',Pl.con.x-.9,Pl.con.z,F,'Console','the Company screen: your company and this Lair');S1('news',.6,Pl.zb0+2.1,F,'News screen','the galaxy\'s news');
  {const A={ramp:[H.rampAt.x,H.rampAt.z],term:[Pl.term.x,Pl.term.z-.5],cargo:[Pl.cargo.x,Pl.cargo.z],scrub:[Pl.scrub.x+.6,Pl.scrub.z],up:[Pl.up.x+.4,Pl.up.z],bed:[Pl.bed.x,Pl.bed.z],lockr:[-4.45,Pl.zb1-1.2],con:[Pl.con.x+.4,Pl.con.z],news:[.6,Pl.zb0]};if(Pl.two){A.berth=[Pl.bterm.x,Pl.bterm.z-.5];A.map=[Pl.table.x,Pl.table.z];A.shop=[Pl.shop.x-4,Pl.shop.z-11]}for(const s of st)if(A[s.id])s.a=A[s.id];
    const LB={term:['Ship · layout & fit',3.45],cargo:['Cargo',3.4],scrub:['Scrub tags',2.6],berth:['Second berth',2.9],shop:['Workshop',3.2],map:['Map table',2.2],up:['Lair console',3.25],con:['Company',2.25],news:['News',2.95],ramp:['Boarding steps',2.6]};for(const s of st)if(LB[s.id]){s.label=LB[s.id][0];s.ly=LB[s.id][1]}
    {const c=st.find(s=>s.id==='cargo');if(c)c.a=[Pl.cargo.x-Pl.cargo.hw-.3,Pl.cargo.z];const b=st.find(s=>s.id==='scrub');if(b)b.a=[Pl.scrub.x-.2,Pl.scrub.z]}}
  for(const k of Pl.kiosks)S1('kiosk'+k[4],k[0]-Math.sin(k[3])*-.9,k[1]+Math.cos(k[3])*.9,k[2],'Kiosk','every screen of the Lair, from here',{kiosk:1,a:[k[0],k[1]]});
  return st}
// ---- the mesh. Rock is a sheet of facets pushed into the wall (flat at its edges so sheets meet); steel is boxes; the
// work lights are baked into the colours (lrBake), so a lamp throws a warm pool on the rock and the deck
// (9 Dec 2026, Matt: "a lag spike when I hit walk around") the bake was every vertex against every lamp (767k x 485 at a
// Station, 2.5 s); now the lamps are binned on a grid over the floor plan (x, z) and each vertex reads only the lamps whose reach
// (3 radii, as before) covers its cell, in the same order, so the colours come out the same
function lrBake(d,glow,amb){const n=d.length;if(!n||!glow.length){for(let i=0;i<n;i+=10){if(d[i+9]>.3)continue;d[i+6]*=amb;d[i+7]*=amb;d[i+8]*=amb}return}
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i+=10){const x=d[i],z=d[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}
  const C=Math.max(2,Math.sqrt((x1-x0+1)*(z1-z0+1)/6000)),nx=Math.floor((x1-x0)/C)+1,nz=Math.floor((z1-z0)/C)+1,cells=new Array(nx*nz);
  for(let gi=0;gi<glow.length;gi++){const L=glow[gi],R=3*L[5],ax=Math.max(0,Math.floor((L[0]-R-x0)/C)),bx=Math.min(nx-1,Math.floor((L[0]+R-x0)/C)),az=Math.max(0,Math.floor((L[2]-R-z0)/C)),bz=Math.min(nz-1,Math.floor((L[2]+R-z0)/C));
    for(let ix=ax;ix<=bx;ix++)for(let iz=az;iz<=bz;iz++){const k=ix*nz+iz;(cells[k]||(cells[k]=[])).push(L)}}
  for(let i=0;i<n;i+=10){if(d[i+9]>.3)continue;const x=d[i],y=d[i+1],z=d[i+2];let r=0,g=0,b=0;const cl=cells[Math.floor((x-x0)/C)*nz+Math.floor((z-z0)/C)];
    if(cl)for(let j=0;j<cl.length;j++){const L=cl[j],rad=L[5],dd=(x-L[0])**2+(y-L[1])**2+(z-L[2])**2;if(dd>rad*rad*9)continue;const q=L[4]*Math.exp(-dd/(rad*rad)),c=L[3];r+=c[0]*q;g+=c[1]*q;b+=c[2]*q}
    d[i+6]=d[i+6]*(amb+1.05*r)+.02*r;d[i+7]=d[i+7]*(amb+1.05*g)+.02*g;d[i+8]=d[i+8]*(amb+1.05*b)+.02*b}}
function lrBuild(Pl,surf){const lv=Pl.lv;Pl.sol=Pl.sol.filter(s=>s[5]!=='c');const g=new GB(),gl=new GB(),rn=cvBrRng(9100+lv*77),glow=[],fires=[];
  const{X,D,HH,mw,mh,ch,F,two,cw,cd,zc0,zc1,zb0,zb1,ox,oz}=Pl,ST=[.34,.36,.4],STD=[.2,.21,.24],RK=[.27,.25,.235],RKD=[.2,.185,.175],DKC=[.2,.21,.235],HZ=[.95,.64,.1],WM=[1,.86,.68],CY=[.72,.93,1],BLK=[.06,.065,.075],PNL=[.26,.28,.31],WD=[.4,.3,.2];
  const v=(c,a)=>scaleC(c,1-(a||.06)+rn()*(a||.06)*2);
  const bx=(x,y,z,w,h,d,col,em,q)=>g.set(x,y,z,q).box(w,h,d,col,em);
  const hsh=(i,j,s)=>{let h=(Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,1274126177))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
  let sid=0;
  // a sheet: from P0 along U and V, its lit side away from N (N points into the wall); amp pushes its facets into the wall
  const sheet=(P0,U,V,N,amp,cell,col,vr)=>{const nu=Math.max(1,Math.round(Math.hypot(U[0],U[1],U[2])/cell)),nv=Math.max(1,Math.round(Math.hypot(V[0],V[1],V[2])/cell)),s=++sid;
    const pt=(i,j)=>{const e=(i===0||j===0||i===nu||j===nv)?0:amp*(.1+.9*hsh(i,j,s)),a=i/nu,b=j/nv;return[P0[0]+U[0]*a+V[0]*b+N[0]*e,P0[1]+U[1]*a+V[1]*b+N[1]*e,P0[2]+U[2]*a+V[2]*b+N[2]*e]};
    g.T=null;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1),k=[a[0]+N[0]*300,a[1]+N[1]*300,a[2]+N[2]*300];g.tri(a,b,c,v(col,vr),0,k);g.tri(a,c,d,v(col,vr),0,k)}};
  const rock=(P0,U,V,N,amp)=>sheet(P0,U,V,N,amp===undefined?.9:amp,two?3.4:2.8,rn()<.5?RK:mixC(RK,RKD,.5),.17);
  // a box of sheets (its faces cut small enough for the baked light to show)
  const tb=(x0,x1,y0,y1,z0,z1,col,cell)=>{const c=cell||1.4,w=x1-x0,h=y1-y0,d=z1-z0;sheet([x0,y0,z0],[w,0,0],[0,h,0],[0,0,1],0,c,col,.03);sheet([x0,y0,z1],[w,0,0],[0,h,0],[0,0,-1],0,c,col,.03);
    sheet([x0,y0,z0],[0,0,d],[0,h,0],[1,0,0],0,c,col,.03);sheet([x1,y0,z0],[0,0,d],[0,h,0],[-1,0,0],0,c,col,.03);sheet([x0,y0,z0],[w,0,0],[0,0,d],[0,1,0],0,c,col,.03);sheet([x0,y1,z0],[w,0,0],[0,0,d],[0,-1,0],0,c,col,.03)};
  const floor=(x0,x1,z0,z1,y,col,cell)=>sheet([x0,y,z0],[x1-x0,0,0],[0,0,z1-z0],[0,-1,0],0,cell||2.4,col,.07);
  const ceil=(x0,x1,z0,z1,y,col,cell,amp)=>sheet([x0,y,z0],[x1-x0,0,0],[0,0,z1-z0],[0,1,0],amp||0,cell||2.4,col,amp?.17:.04);
  const lamp=(x,y,z,col,k,rad,sz)=>{bx(x,y,z,sz||.5,.16,sz||.5,col,1);bx(x,y+.14,z,(sz||.5)+.14,.12,(sz||.5)+.14,STD);glow.push([x,y-.5,z,col,k,rad])};
  const crate=(x,y,z,w,h,d,col,yaw)=>{const q=yaw?cvRy(yaw):undefined;bx(x,y+h/2,z,w,h,d,v(col,.1),0,q);bx(x,y+h-.04,z,w+.05,.07,d+.05,scaleC(col,.6),0,q);bx(x,y+.05,z,w+.05,.08,d+.05,scaleC(col,.6),0,q)};
  const CR=[[.42,.33,.2],[.24,.33,.3],[.36,.36,.38],[.45,.24,.16],[.2,.27,.4]];
  // ---- the hangar: the deck with its lit lane and guide strips, rock on three sides and overhead, steel ribs, work lights
  floor(-X,X,-D,0,0,DKC,2.6);bx(0,-.4,-D/2,2*X+2,.76,D+2,[.08,.08,.09]);
  for(let z=-4;z>-D+6;z-=4){for(const s of[-1,1])bx(s*(mw-3.2),.012,z,.3,.02,2.1,CY,.92);bx(0,.012,z,.16,.02,1.6,WM,.8)}
  for(let z=-8;z>-D+8;z-=12)glow.push([0,1.2,z,CY,.16,9]);
  bx(0,.012,-2.3,2*mw,.02,.32,HZ,.55);for(let x=-mw+1;x<mw;x+=2.4)bx(x,.014,-1.6,1.2,.02,.5,HZ,.3);
  rock([X,0,-D],[0,0,D],[0,HH,0],[1,0,0]);rock([-X,0,-D],[0,0,D],[0,HH,0],[-1,0,0]);sheet([-X,HH,-D],[2*X,0,0],[0,0,D],[0,1,0],1.3,two?3.8:3,RKD,.17);
  // the mouth wall: rock jambs and lintel round the opening, the blast-door frame with its drawn-back leaves and jamb lights
  rock([mw,0,0],[X-mw,0,0],[0,HH,0],[0,0,1],.5);rock([-X,0,0],[X-mw,0,0],[0,HH,0],[0,0,1],.5);rock([-mw,mh,0],[2*mw,0,0],[0,HH-mh,0],[0,0,1],.5);
  for(const s of[-1,1]){g.T=null;g.tri([s*mw,mh-ch,-.02],[s*mw,mh,-.02],[s*(mw-ch),mh,-.02],ST,0,[0,0,60]);g.tri([s*mw,mh-ch,.02],[s*mw,mh,.02],[s*(mw-ch),mh,.02],STD,0,[0,0,-60]);
    bx(s*(mw+.9),mh/2,-.5,1.8,mh,1,ST);bx(s*(mw+.05),mh/2-ch/2,-.5,.12,mh-ch,.5,CY,.85);bx(s*(mw+1.2),mh/2,-1.3,1.2,mh-1,.5,v(PNL));
    for(let y=1.2;y<mh-ch;y+=3)bx(s*(mw+.9),y,-1.02,1.8,.6,.05,HZ,.25);glow.push([s*(mw-1),4,-3,CY,.3,8])}
  bx(0,mh+.9,-.5,2*mw+3.6,1.8,1,ST);bx(0,mh+.9,-1.02,mw*1.2,.5,.06,WM,.85);glow.push([0,mh-2,-4,WM,.25,14]);
  // the pressure curtain across the mouth (added as light)
  const FLD={mw,mh,z:-.9};
  // ribs: columns up both walls and a beam across the roof, a lamp on each column and one hung from each beam
  {const n=Math.round(D/(two?10.5:9));for(let i=1;i<n;i++){const z=-D*i/n;for(const s of[-1,1]){bx(s*(X-.4),HH/2,z,.8,HH,.9,v(ST));bx(s*(X-.9),HH/2,z,.25,HH,.3,STD);lamp(s*(X-1.5),two?8.5:7,z,WM,.95,two?13:10);bx(s*(X-.95),(two?8.5:7)+.3,z,1.1,.14,.14,STD)}
      bx(0,HH-.55,z,2*X,1.1,.9,v(ST));bx(0,HH-1.25,z,2*X,.3,.3,STD);
      for(const x of two?[-X*.47,0,X*.47]:[-X*.37,X*.37]){bx(x,HH-3.2,z,.07,4.2,.07,BLK);lamp(x,HH-5.4,z,WM,two?.75:.85,two?17:13,.8)}}
    for(const s of[-1,1]){bx(s*(X-.25),HH*.45,-D/2,.3,.45,D,STD);bx(s*(X-.25),HH*.72,-D/2,.3,.45,D,STD)}}
  // cables slung along the walls and across the roof, conduits down to the deck
  for(const s of[-1,1])for(const[y,r]of[[3.4,.035],[3.62,.025],[HH*.45+.6,.045]]){const n=Math.round(D/1.5);for(let i=0;i<n;i++){const z0=-D*i/n,z1=-D*(i+1)/n,u=((i+.5)%6)/6,sag=y-.3*Math.sin(Math.PI*u);bx(s*(X-.12-r),sag,(z0+z1)/2,r*2,r*2,z0-z1+.05,BLK)}}
  for(let i=0;i<(two?9:5);i++){const s=rn()<.5?-1:1,z=-6-rn()*(D-12);bx(s*(X-.2),rn()*2+1.8,z,.12,3.6+rn()*3,.12,BLK)}
  // ---- the back wall: rock either side of a steel front (the control room upstairs, the bunk room under it at level 2)
  const fw=cw+.6,fy0=two?0:F-.55,fy1=F+Pl.ctlH+.6,zf0=-D-.6,zf1=-D+.06,FB=(x0,x1,y0,y1,col)=>tb(x0,x1,y0,y1,zf0,zf1,col||PNL,1.3);
  rock([-X,0,-D],[X-fw,0,0],[0,HH,0],[0,0,-1]);rock([fw,0,-D],[X-fw,0,0],[0,HH,0],[0,0,-1]);rock([-fw,fy1,-D],[2*fw,0,0],[0,HH-fy1,0],[0,0,-1]);if(!two)rock([-fw,0,-D],[2*fw,0,0],[0,fy0,0],[0,0,-1]);
  for(const s of[-1,1]){const a=Math.min(s*1.1,s*fw),b=Math.max(s*1.1,s*fw);FB(a,b,F-.55,F+1);FB(Math.min(s*1.1,s*1.8),Math.max(s*1.1,s*1.8),F+1,F+2.7);FB(Math.min(s*(cw-.4),s*fw),Math.max(s*(cw-.4),s*fw),F+1,F+2.7);
    gl.T=null;gl.quad([s*1.8,F+1,-D-.3],[s*(cw-.4),F+1,-D-.3],[s*(cw-.4),F+2.7,-D-.3],[s*1.8,F+2.7,-D-.3],[.5,.7,.9],1,[0,0,-60]);
    for(const x of[1.8,(cw+1.4)/2,cw-.4])bx(s*x,F+1.85,-D-.3,.07,1.7,.1,STD);
    if(two){FB(Math.min(s*1.2,s*fw),Math.max(s*1.2,s*fw),0,F-.55)}}
  FB(-fw,fw,F+2.7,fy1);FB(-1.1,1.1,F+2.4,F+2.7,STD);FB(-1.1,1.1,F-.55,F,STD);if(two)FB(-1.2,1.2,2.4,F-.55,STD);
  bx(0,fy1-.5,-D+.1,2*fw,.5,.1,HZ,.2);bx(0,F+2.55,-D+.1,1.6,.2,.08,CY,.9);if(two)bx(0,2.6,-D+.1,1.8,.2,.08,WM,.9);
  // ---- the stairs along the right wall and the gallery across the back
  {const S0=Pl.stair,n=24,xm=(S0.x0+S0.x1)/2,w=S0.x1-S0.x0,dz=(S0.top-S0.foot)/n,len=Math.hypot(F,S0.foot-S0.top),ang=Math.atan2(F,S0.foot-S0.top),q=cvRx(ang),zm=(S0.top+S0.foot)/2;
    for(let i=0;i<n;i++)bx(xm,F*(i+1)/n-.05,S0.foot+dz*(i+.5),w,.1,Math.abs(dz)+.03,v(i%2?ST:PNL,.03));
    bx(S0.x1,F/2-.25,zm,.1,.4,len,STD,0,q);bx(S0.x0+.05,F/2-.25,zm,.1,.4,len,STD,0,q);bx(S0.x1,F/2+1.05,zm,.07,.07,len,ST,0,q);bx(S0.x1,F/2+.55,zm,.05,.05,len,STD,0,q);
    for(let i=0;i<=n;i+=4){const y=F*i/n;bx(S0.x1,y+.5,S0.foot+dz*i,.07,1.1,.07,ST)}
    const gx0=-X,gx1=Pl.gx1,z0=-D,z1=-D+5;floor(gx0,gx1,z0,z1,F,PNL,1.7);bx((gx0+gx1)/2,F-.16,(z0+z1)/2,gx1-gx0,.3,z1-z0,STD);
    for(let x=gx0+2;x<gx1;x+=4){bx(x,F-.9,z1-.6,.16,.16,1.9,ST,0,cvRx(-.9));bx(x,F-.45,(z0+z1)/2,.2,.3,z1-z0,ST)}
    // the rail along the gallery's edge (open at the stair's top), and across its end at level 2
    const ra=S0.x1+.1;bx((ra+gx1)/2,F+1.05,z1,gx1-ra,.07,.07,ST);bx((ra+gx1)/2,F+.55,z1,gx1-ra,.05,.05,STD);for(let x=ra;x<=gx1+.01;x+=2.45)bx(Math.min(x,gx1),F+.52,z1,.07,1.06,.07,ST);
    if(two){bx(gx1,F+1.05,(z0+z1)/2,.07,.07,z1-z0,ST);bx(gx1,F+.55,(z0+z1)/2,.05,.05,z1-z0,STD)}
    for(let x=gx0+5;x<gx1;x+=9)glow.push([x,F+2.6,z1-2,WM,.5,6]);for(let x=gx0+6;x<gx1-2;x+=two?12.5:10)if(Math.abs(x)>fw)lamp(x,F+3.3,-D+.5,WM,.6,7)}
  // ---- a cradle: four pads under the hull, the painted box round it, a service post with its hoses
  const cradle=(sp,tag)=>{const cx=Math.max(2.6,sp.hw*.16),cz=Math.max(4.6,sp.hl*.3);for(const sx of[-1,1])for(const sz of[-1,1]){bx(sp.x+sx*cx,.45,sp.z+sz*cz,1.5,.9,1.5,v(ST));bx(sp.x+sx*cx,.93,sp.z+sz*cz,1.3,.07,1.3,BLK)}
    for(const sz of[-1,1])bx(sp.x,.3,sp.z+sz*cz,2*cx,.3,.5,STD);bx(sp.x,.2,sp.z,.5,.3,2*cz,STD);
    for(const sx of[-1,1])bx(sp.x+sx*sp.hw,.012,sp.z,.22,.02,2*sp.hl,HZ,.45);for(const sz of[-1,1])bx(sp.x,.012,sp.z+sz*sp.hl,2*sp.hw,.02,.22,HZ,.45);
    const px=sp.x-sp.hw+.8,pz=sp.z-sp.hl+1.5;bx(px,.9,pz,.7,1.8,.7,v(PNL));bx(px,1.6,pz+.36,.4,.3,.03,tag?CY:WM,.9);for(let i=0;i<5;i++)bx(px+.6+i*.9,.12+.05*(i%2),pz+.2*i,1,.14,.14,BLK,0,cvRy(-.2));glow.push([sp.x,1.5,sp.z,WM,.25,9])};
  cradle(Pl.ship,0);if(two)cradle(Pl.berth,1);
  // ---- a terminal: a pedestal with a tilted screen
  const termAt=(t,col)=>{bx(t.x,.55,t.z-.5,.5,1.1,.4,v(PNL));bx(t.x,1.22,t.z-.42,1.05,.62,.07,BLK,0,cvRx(-.5));bx(t.x,1.225,t.z-.385,.95,.52,.02,col,.8,cvRx(-.5));bx(t.x,.04,t.z-.5,1.1,.08,.9,STD);glow.push([t.x,1.5,t.z+.3,col,.3,3])};
  termAt(Pl.term,[.45,.9,.85]);
  // the status board beside it: a dark pane on two masts (the overlay writes on it)
  {const t=Pl.term;for(const s of[-1,1])bx(t.x+2.9+s*1.4,1.5,t.z-.9,.1,3,.1,ST);bx(t.x+2.9,2.15,t.z-.9,2.9,1.75,.08,BLK);bx(t.x+2.9,2.15,t.z-.87,2.8,1.65,.02,[.03,.07,.09],.5);bx(t.x+2.9,3.08,t.z-.9,2.9,.06,.12,CY,.8)}
  // ---- the cargo area: racks against the wall, stacked crates, a painted box on the deck; beside it the scrub bench
  {const c=Pl.cargo,x0=c.x-c.hw,x1=c.x+c.hw,z0=c.z-c.hd,z1=c.z+c.hd;
    for(const sz of[-1,1])bx(c.x,.012,c.z+sz*(c.hd+.4),2*c.hw+.8,.02,.2,HZ,.4);bx(x0-.4,.012,c.z,.2,.02,2*c.hd+.8,HZ,.4);
    for(let z=z0+.3;z<=z1;z+=(z1-z0-.6)/3)for(const x of[x1-.15,x1-1.5])bx(x,2.6,z,.12,5.2,.12,ST);for(const y of[.1,1.75,3.4,5.05])bx(x1-.82,y,c.z,1.5,.1,2*c.hd-.4,STD);
    for(const y of[.15,1.8,3.45])for(let z=z0+.9;z<z1-.6;z+=1.5)if(rn()<.8){const h=.7+rn()*.7;crate(x1-.82,y,z,1.1,h,1.1+rn()*.2,CR[Math.floor(rn()*CR.length)])}
    for(let x=x0+.9;x<x1-2.2;x+=1.7)for(let z=z0+1;z<z1-.5;z+=1.75){const n=Math.floor(rn()*3.2);let y=0;for(let k=0;k<n;k++){const h=1+rn()*.5;crate(x+rn()*.12,y,z+rn()*.12,1.45,h,1.45,CR[Math.floor(rn()*CR.length)],rn()*.08);y+=h}}
    bx(x0+.6,.5,z1-.9,.9,1,1.6,v([.8,.6,.12]));bx(x0+.2,.1,z1-.9,1.2,.08,.14,BLK);bx(x0+.6,1.25,z1-1.3,.5,.5,.5,STD);lamp(c.x-.5,6.2,c.z,WM,.55,8,.7);bx(c.x-.5,6.5+(HH-6.5)/2,c.z,.06,HH-6.5,.06,BLK);
    const b=Pl.scrub;bx(b.x+.6,.9,b.z,1.2,.1,2.6,v(ST));for(const sz of[-1,1])bx(b.x+.6,.45,b.z+sz*1.15,1.1,.9,.1,STD);
    for(const sz of[-1,1])bx(b.x+.6,1.75,b.z+sz*.75,.12,1.6,.12,PNL);bx(b.x+.6,2.55,b.z,.5,.14,1.7,PNL);bx(b.x+.6,2.46,b.z,.2,.05,1.4,[.75,.45,1],1);glow.push([b.x+.4,1.6,b.z,[.75,.45,1],.55,3.2]);
    crate(b.x+.6,.95,b.z,.6,.5,.6,CR[3]);bx(b.x+1,1.5,b.z-1.05,.08,.6,.5,BLK);bx(b.x+.96,1.5,b.z-1.05,.02,.5,.4,[.75,.45,1],.7);bx(b.x+.3,1.02,b.z+.9,.3,.14,.3,[.9,.9,.9],.2);
    for(let i=0;i<3;i++)crate(b.x+.7,0,b.z-2.3-i*.02+(i?4.5:0)+(i>1?.95:0),.8,.8,.8,CR[i])}
  // crates and drums about the deck
  for(let i=0;i<(two?16:8);i++){const s=rn()<.5?-1:1,x=s*(X-1.6-rn()*1.5),z=-5-rn()*(D-14);if(s>0&&Math.abs(z-Pl.cargo.z)<Pl.cargo.hd+7)continue;if(s<0&&z<Pl.stair.foot+2)continue;if(two&&x>X-26&&z<-D+24)continue;
    if(rn()<.6){crate(x,0,z,1.3,1.1,1.3,CR[Math.floor(rn()*CR.length)],rn());if(rn()<.5)crate(x,1.1,z,1,.8,1,CR[Math.floor(rn()*CR.length)],rn())}else{g.set(x,.6,z).cyl(.42,.42,1.2,10,v([.5,.26,.14],.1),0,true);g.set(x+.9,.6,z+.3).cyl(.42,.42,1.2,10,v([.2,.3,.36],.1),0,true)}Pl.sol.push([x,z,.85,.85,0,'c'])}
  if(two){
    // ---- the second berth's terminal
    termAt(Pl.bterm,CY);
    // ---- the workshop: a bench under the wall, a machine tool, a welding arm over a hull plate, tool racks; the forge in the corner
    const zb=-74;g.set=function(x,y,z,q,a,b,c){return GB.prototype.set.call(this,(x||0)+ox,y,(z||0)+oz,q,a,b,c)};const glow0=glow.length;
    bx(22,.9,zb+1.4,8.6,.12,1.5,v(WD));for(const x of[18.2,22,25.8])bx(x,.45,zb+1.4,.14,.9,1.3,STD);bx(22,2.4,zb+.25,8.4,1.9,.08,PNL);for(let i=0;i<9;i++)bx(18.4+i*.9,2.1+.5*(i%3)*.5,zb+.32,.1,.7-.1*(i%3),.05,v(ST,.2));
    for(let i=0;i<4;i++)crate(18.9+i*2,.96,zb+1.4,.5,.3+.1*(i%2),.4,CR[i]);lamp(22,3.7,zb+1.5,WM,.9,6,.6);
    bx(20,.55,-64.5,3,1.1,2,v(PNL));bx(20,1.5,-64.5,1.2,.9,1.6,v(ST));g.set(20.9,1.5,-64.5,cvRz(Math.PI/2)).cyl(.3,.3,1.4,10,[.7,.72,.75],0,true);bx(19.2,1.9,-63.6,.5,.4,.06,[.4,.9,.6],.8);
    for(const z of[-61,-59])bx(29.5,.5,z,.12,1,1.6,STD);bx(29.5,1.05,-60,3.6,.12,2.4,v([.5,.52,.55]));bx(29.5,1.13,-60,2.6,.05,1.6,v([.35,.4,.5]));
    bx(31.8,.4,-58.4,.8,.8,.8,v([.8,.6,.12]));bx(31.8,1.9,-58.4,.22,2.2,.22,ST);bx(30.9,2.9,-59,.18,.18,2.1,ST,0,cvRy(-.95));bx(30,2.3,-59.7,.14,1.3,.14,ST,0,cvRz(.25));bx(29.85,1.62,-59.75,.1,.14,.1,[.7,.9,1],1);glow.push([29.8,1.7,-59.8,[.6,.8,1],.5,2.6]);
    bx(36.9,2.2,-62,.12,3.6,6,PNL);for(let i=0;i<10;i++)bx(36.8,1.2+(i%4)*.75,-64.6+i*.55,.06,.55,.12,v(ST,.25));bx(36.6,.45,-62,.8,.9,6,STD);
    for(const x of[16,36.5])bx(x,.012,-63,.2,.02,18,HZ,.4);bx(26.2,.012,-54,20.4,.02,.2,HZ,.4);
    delete g.set;for(let i=glow0;i<glow.length;i++){glow[i][0]+=ox;glow[i][2]+=oz}
    {const f=Pl.forge;bx(f.x,1.7,f.z,3.6,3.4,3.6,v([.25,.2,.18]));bx(f.x,3.7,f.z,4.2,.6,4.2,STD);bx(f.x,3.4+(HH-3.4)/2,f.z+.3,1.5,HH-3.4,1.5,v([.2,.18,.17]));
      bx(f.x-1.82,1.25,f.z+.2,.06,1.1,1.5,[1,.5,.12],1);bx(f.x-1.86,1.9,f.z+.2,.14,.2,1.9,STD);bx(f.x-1.86,.6,f.z+.2,.3,.16,1.9,STD);
      glow.push([f.x-3.4,1.3,f.z+.2,[1,.5,.14],1.3,6.5]);glow.push([f.x-2.4,3.5,f.z+1,[1,.42,.1],.5,12]);fires.push({x:f.x-1.9,y:.72,z:f.z+.2,w:.6});
      bx(f.x-5.3,.35,f.z-1,.5,.7,.5,STD);bx(f.x-5.3,.8,f.z-1,.42,.22,1.1,v([.3,.3,.32]));g.set(f.x-3.2,.5,f.z-2.6).cyl(.6,.6,1,12,v([.22,.28,.32]),0,true);g.set(f.x-3.2,1,f.z-2.6).cyl(.52,.52,.02,12,[.1,.2,.26],.25,true);
      for(let i=0;i<4;i++)bx(f.x-.6+i*.35,.5,f.z+2.3,.12,1+.2*(i%2),.12,v(ST,.2),0,cvRz(.12))}
    // ---- the gantry crane: rails along both walls, the bridge across, the trolley, its cable and a load on the hook
    {const y=HH-8,z=Pl.ship.z;for(const s of[-1,1]){bx(s*(X-1.1),y-.5,-D/2,.6,.6,D-8,v(ST));for(let zz=-8;zz>-D+6;zz-=10.5)bx(s*(X-.75),y-1.2,zz,.9,.9,.5,STD)}
      bx(0,y+.3,z,2*X-1.6,1.3,1.1,v([.85,.62,.12]));bx(0,y+.3,z+.6,2*X-1.6,.3,.08,BLK);for(const s of[-1,1])bx(s*(X-1.3),y+.1,z,1.2,1,2.4,STD);
      bx(-1,y-.55,z,2.2,.6,1.8,v(PNL));bx(-1,y-.95,z,.4,.3,.4,BLK);bx(-1,y-6.4,z,.06,10.6,.06,BLK);bx(-1,y-11.9,z,.5,.6,.3,v([.85,.62,.12]));
      crate(-1,y-14.6,z,2.2,2.2,2.2,CR[2],.5);for(const s of[-1,1])bx(-1+s*.6,y-12.3,z,.04,.9,.04,BLK,0,cvRz(s*.8));glow.push([-1,y-3,z,WM,.3,10])}
    // ---- the bunk room under the control room: four double bunks, lockers, a table
    {const x0=-8,x1=8,z0=-D-Pl.bunkD,z1=zc0,h=4.4;floor(x0,x1,z0,z1,0,[.2,.19,.18],1.6);ceil(x0,x1,z0,z1,h,RKD,2,.3);rock([x1,0,z0],[0,0,z1-z0],[0,h,0],[1,0,0],.4);rock([x0,0,z0],[0,0,z1-z0],[0,h,0],[-1,0,0],.4);rock([x0,0,z0],[x1-x0,0,0],[0,h,0],[0,0,-1],.4);
      for(const z of[z0+.3,(z0+z1)/2,z1-.3])bx(0,h-.15,z,x1-x0,.3,.3,ST);
      for(const sx of[1,-1])for(const z of[-D-3.4,-D-8.6]){const x=sx*6.85;for(const dz of[-1.05,1.05])for(const dx of[-.9,.9])bx(x+dx,1.55,z+dz,.09,3.1,.09,ST);
        for(const y of[.45,1.95]){bx(x,y,z,1.9,.1,2.1,STD);bx(x,y+.15,z,1.75,.2,2,v([.34,.36,.3],.08));bx(x,y+.3,z+.75,1.3,.14,.42,[.75,.74,.7]);bx(x,y+.27,z-.35,1.72,.1,1.2,v([.3,.22,.2],.1));bx(x-sx*.98,y+.2,z,.05,.34,.5,PNL);bx(x-sx*1.01,y+.2,z,.02,.22,.4,WM,.5)}
        bx(x-sx*.95,1.1,z-1.05,.07,1.5,.07,ST,0,cvRx(0));for(let k=0;k<4;k++)bx(x-sx*.95,.5+k*.38,z-.85,.06,.05,.4,ST)}
      for(let i=0;i<5;i++)bx(-3+i*1.5,1.05,z0+.45,1.3,2.1,.7,v([.26,.3,.34],.08));for(let i=0;i<5;i++)bx(-3+i*1.5+.4,1.3,z0+.82,.08,.3,.03,BLK);
      bx(0,.78,-D-6.2,1.5,.08,.9,v(WD));for(const sx of[-1,1])bx(sx*.6,.39,-D-6.2,.08,.78,.7,STD);for(const sx of[-1,1])g.set(sx*1.25,.25,-D-6.2).cyl(.22,.22,.5,8,STD,0,true);bx(.3,.88,-D-6.1,.14,.12,.14,[.8,.8,.75]);
      lamp(0,h-.35,-D-6.2,WM,.95,5.5,.5);lamp(0,h-.35,-D-10.2,WM,.6,4,.4);glow.push([0,2,-D-1.5,WM,.3,3])}}
  // ---- the control room: steel walls, the big map screen on the back wall, the Lair console, racks; (level 2) the map table
  {const x0=-cw,x1=cw,z0=zc1,z1=zc0,h=Pl.ctlH,y1=F+h,CF=[.17,.18,.2];floor(x0,x1,z0,z1,F,CF,1.5);bx(0,F-.28,(z0+z1)/2,2*cw+1.2,.5,z1-z0,STD);ceil(x0,x1,z0,z1,y1,[.2,.2,.22],1.5);
    sheet([x1,F,z0],[0,0,z1-z0],[0,h,0],[1,0,0],0,1.4,PNL,.04);sheet([x0,F,z0],[0,0,z1-z0],[0,h,0],[-1,0,0],0,1.4,PNL,.04);
    // the back wall with the door to the quarters (a partition .4 thick)
    tb(x0,2.3,F,y1,zb1,z0,PNL,1.3);tb(3.7,x1,F,y1,zb1,z0,PNL,1.3);tb(2.3,3.7,F+2.3,y1,zb1,z0,STD,1.3);bx(3,F+2.42,z0+.03,1.1,.12,.05,WM,.8);
    for(const x of[x0+.2,x1-.2])for(const z of[z0+.2,z1-.2])bx(x,F+h/2,z,.3,h,.3,ST);for(const z of[z0+4,z0+8])bx(0,y1-.12,z,2*cw,.24,.3,ST);
    const q=Pl.mapQ;bx((q.x0+q.x1)/2,(q.y0+q.y1)/2,q.z-.07,q.x1-q.x0+.3,q.y1-q.y0+.3,.1,BLK);bx((q.x0+q.x1)/2,(q.y0+q.y1)/2,q.z-.02,q.x1-q.x0,q.y1-q.y0,.02,[.02,.05,.08],.6);bx((q.x0+q.x1)/2,q.y1+.2,q.z-.05,q.x1-q.x0+.3,.05,.1,CY,.9);
    glow.push([(q.x0+q.x1)/2,F+2.4,q.z+2.4,[.4,.65,1],.5,5.5]);
    const u=Pl.up;bx(u.x+.3,F+.5,u.z,.7,1,2.6,v(PNL));bx(u.x+.18,F+1.03,u.z,.56,.05,2.3,BLK);bx(u.x+.18,F+1.06,u.z,.42,.012,2.1,[.9,.6,.15],.55);for(let i=0;i<6;i++)bx(u.x+.02,F+1.07,u.z-.9+i*.36,.1,.014,.22,i%2?CY:[.3,.95,.5],.9);bx(u.x+.62,F+2.05,u.z,.08,1.5,2.4,BLK);bx(u.x+.575,F+2.05,u.z,.02,1.38,2.28,[.5,.3,.06],.5);bx(u.x+.56,F+2.82,u.z,.04,.04,2.4,HZ,.9);bx(u.x-.06,F+.08,u.z,.04,.04,2.6,HZ,.8);glow.push([u.x-.6,F+1.6,u.z,HZ,.35,3]);
    bx(u.x-.9,F+.3,u.z+.3,.5,.06,.5,STD);bx(u.x-.9,F+.15,u.z+.3,.08,.3,.08,ST);
    // racks of blinking gear by the hangar wall, a bench under the windows
    bx(-cw+.75,F+1.1,z1-1.6,.9,2.2,2,v([.16,.17,.2]));for(let i=0;i<14;i++)bx(-cw+1.215,F+.4+(i%7)*.26,z1-2.3+Math.floor(i/7)*1.2+.2*(i%3),.02,.06,.12,i%3?[.3,.95,.5]:[1,.6,.2],1);
    for(const s of[-1,1])bx(s*(cw+1.9)/2,F+.85,z1-.45,cw-2.6,.08,.7,STD);
    if(two){const t=Pl.table;g.set(t.x,F+.45,t.z).cyl(.45,.8,.9,14,v(STD),0,true);g.set(t.x,F+.93,t.z).cyl(.95,.95,.06,18,BLK,0,true);g.set(t.x,F+.965,t.z).cyl(.82,.82,.01,18,[.1,.3,.45],.7,true);glow.push([t.x,F+1.6,t.z,[.4,.75,1],.4,3])}
    for(const z of[z0+3.5,z0+8.5])lamp(1.5,y1-.22,z,[.85,.9,1],.5,4.5,.4);glow.push([0,F+2,z1-1.5,WM,.22,4])}
  // ---- the quarters: rock walls, the bed, the console desk, a locker, a rug, a lamp
  {const x0=-5,x1=5,z0=zb0,z1=zb1,h=Pl.bedH,y1=F+h;floor(x0,x1,z0,z1,F,[.24,.2,.17],1.4);bx(0,F-.28,(z0+z1)/2,10.8,.5,z1-z0+.6,STD);ceil(x0,x1,z0,z1,y1,RKD,1.8,.3);
    rock([x1,F,z0],[0,0,z1-z0],[0,h,0],[1,0,0],.35);rock([x0,F,z0],[0,0,z1-z0],[0,h,0],[-1,0,0],.35);rock([x0,F,z0],[x1-x0,0,0],[0,h,0],[0,0,-1],.35);
    for(const z of[z0+.15,z1-.15])bx(0,y1-.12,z,10,.24,.3,ST);bx(0,F+.012,(z0+z1)/2-.3,4.4,.02,3.2,v([.36,.16,.13],.05));
    const b=Pl.bed;bx(b.x,F+.22,b.z,2.3,.44,1.7,v(STD));bx(b.x,F+.52,b.z,2.2,.2,1.6,[.7,.68,.64]);bx(b.x-.8,F+.68,b.z,.5,.14,1.1,[.86,.85,.82]);bx(b.x+.4,F+.64,b.z,1.4,.08,1.62,v([.42,.2,.16],.06));bx(b.x-1.14,F+.75,b.z,.1,1.1,1.7,v(WD));bx(b.x-1.08,F+1.36,b.z,.04,.05,1.6,[1,.7,.4],.9);bx(b.x,F+.03,b.z,2.4,.03,1.8,[.3,.7,.9],.5);
    bx(b.x-.85,F+.35,b.z+1.25,.5,.7,.5,v(WD));lamp(b.x-.85,F+1.05,b.z+1.25,[1,.7,.4],.9,3.6,.22);
    const c=Pl.con;bx(c.x+.3,F+.76,c.z,.8,.08,1.7,v(WD));for(const s of[-1,1])bx(c.x+.3,F+.38,c.z+s*.78,.7,.76,.08,STD);bx(c.x+.55,F+1.3,c.z,.07,.75,1.2,BLK);bx(c.x+.51,F+1.3,c.z,.02,.66,1.1,[.4,.8,.95],.8);bx(c.x+.3,F+.83,c.z,.3,.03,.9,STD);
    bx(c.x-.45,F+.3,c.z,.5,.06,.5,STD);bx(c.x-.45,F+.15,c.z,.08,.3,.08,ST);glow.push([c.x-.3,F+1.4,c.z,[.4,.8,.95],.4,2.6]);
    bx(-4.45,F+1,z1-1.2,.8,2,1.4,v([.26,.3,.34],.06));bx(-4.03,F+1.2,z1-1.2,.03,.3,.06,BLK);{const q=Pl.newsQ;bx((q.x0+q.x1)/2,(q.y0+q.y1)/2,q.z-.06,q.x1-q.x0+.2,q.y1-q.y0+.2,.06,BLK);bx((q.x0+q.x1)/2,(q.y0+q.y1)/2,q.z-.02,q.x1-q.x0,q.y1-q.y0,.02,[.03,.06,.12],.6);bx((q.x0+q.x1)/2,q.y1+.14,q.z-.04,q.x1-q.x0+.2,.04,.06,CY,.9);glow.push([(q.x0+q.x1)/2,F+1.8,q.z+1.4,[.4,.6,.9],.3,3])}
    lamp(1,y1-.2,(z0+z1)/2,[1,.8,.55],.55,4.5,.35)}
  for(const k of Pl.kiosks)lrKioskMesh(g,k[0],k[2],k[1],k[3],glow);
  try{lrFuture(Pl,{bx,glow,gl,CY,WM,HZ,ST,STD})}catch(e){lrErr(e)}
  // (5 Dec 2026, the hangar art pass) the bay's working clutter along the rock, its deck grid and marker lights, risers
  try{const S0=Object.assign({},IW_SETS.company,{key:'lair',acc:[.95,.64,.1],lightC:WM,metal:ST,dark:STD,wall:RK,trim:STD,wood:WD,rich:0}),P2=iwPlan(S0,9100+lv),sh=Pl.ship,c=Pl.cargo,S1=Pl.stair,
      keep=[{s:1,z0:Pl.scrub.z-4,z1:0},{s:-1,z0:S1.top-3,z1:S1.foot+3},{s:0,z0:-D,z1:-D+8},{s:1,z0:sh.z-4,z1:sh.z+sh.hl*.5+7}];if(two)keep.push({s:1,z0:-D,z1:Pl.shop.z+8});
    const C={X,D,HH,mw,mh,S:S0,keep,back:10,lair:1};iwHangar(P2,C);
    // (batch 7) the rooms' own kit: racks and a charging pillar in the control room, a cabinet and a planter in the quarters,
    // lockers in the bunk room; a cable tray and slim trusses over the control room
    {const zm=(zc0+zc1)/2;P2.prop('cabinet',cw-.42,zc1+1.5,F,-Math.PI/2,{});P2.prop('chg',-cw+.57,zm-.4,F,Math.PI/2,{});P2.prop('servers',-cw+.52,zm-2.4,F,Math.PI/2,{});P2.prop('cabinet',4.6,zb1-1.5,F,-Math.PI/2,{});P2.prop('planter',-4.1,zb0+4.9,F,0,{});
      if(two){P2.prop('lockers',0,-D-Pl.bunkD+.42,0,0,{});P2.prop('cabinet',-4.6,-D-Pl.bunkD+.42,0,0,{})}
      const y1=F+Pl.ctlH;bx(-cw+.5,y1-.7,zm,.4,.05,cd-1.4,BLK);for(let z=zc1+1;z<zc0-1;z+=1.1){const dl=.2+rn()*.5;bx(-cw+.6,y1-.7-dl/2,z,.03,dl,.03,[[.75,.2,.15],[.2,.4,.7],[.8,.65,.2]][Math.floor(rn()*3)])}
      for(let x=-cw+3.5;x<cw-1;x+=3.5)bx(x,y1-.3,zm,.07,.14,cd-.6,BLK);for(const z of[zc1+.3,zc0-.3])for(let i=0;i<5;i++)if(i&1)bx(-2+i*1,F+.013,z,.5,.02,.3,HZ,.3)}iwProps(g,gl,P2,glow,fires,rn,v);for(const q of P2.sol)Pl.sol.push([q[0],q[1],q[2],q[3],q[4],'c']);iwHangarShell(g,gl,glow,{bx,v,rn},C)}catch(e){lrErr(e)}
  if(typeof IW_ART==='object'&&IW_ART.on&&IW_ART.lair)try{IW_ART.lair({bx,g,glow,Pl,ST,STD,PNL,CY,WM,HZ,BLK})}catch(e){lrErr(e)}
  lrBake(g.d,glow,surf?.52:.46);const rm=g.upload();rm.glass=gl.upload();rm.fires=fires;rm.field=lrFieldMesh(FLD.mw,FLD.mh,FLD.z);return rm}
// (5 Dec 2026, user: the bay door shield "doesn't read as a shield") the field across a bay mouth, as the exterior bays show
// it: a faint pane you see out through, a rim that brightens to the frame, slow bands of shimmer rising through it
function lrFieldMesh(mw,mh,z,col){const a=new GB(),r=new GB(),C=col||[.45,.8,1],K=[0,0,-60];a.quad([-mw,0,z],[mw,0,z],[mw,mh,z],[-mw,mh,z],C,1,K);
  const B=[[.18,1],[.5,.5],[1.1,.24],[2.2,.1],[4,.04]];let e=0;for(const[w,k]of B){const c=scaleC(C,k),i0=e,i1=Math.min(e+w,mw*.45,mh*.45);
    r.quad([-mw+i0,mh-i1,z],[mw-i0,mh-i1,z],[mw-i0,mh-i0,z],[-mw+i0,mh-i0,z],c,1,K);r.quad([-mw+i0,i0,z],[mw-i0,i0,z],[mw-i0,i1,z],[-mw+i0,i1,z],scaleC(c,.6),1,K);
    for(const s of[-1,1])r.quad([s*(mw-i0),i1,z],[s*(mw-i1),i1,z],[s*(mw-i1),mh-i1,z],[s*(mw-i0),mh-i1,z],c,1,K);e=i1}
  return{pane:a.upload(),rim:r.upload(),mw,mh,z}}
function lrFieldDraw(H,F,rel,t){rel(0,0,0);drawMesh(F.pane,MM,ONE3,ZERO3,.045+.012*Math.sin(t*1.7));drawMesh(F.rim,MM,ONE3,ZERO3,.6+.1*Math.sin(t*2.3)+.04*Math.sin(t*11.3));
  const cube=htUnit('cube'),c=[.45,.8,1];for(let i=0;i<5;i++){const u=(t*.07+i/5)%1;rel(0,u*F.mh,F.z,H.q,2*F.mw,.35+.5*(i%2),.02);drawMesh(cube,MM,c,ZERO3,.05*Math.sin(Math.PI*u))}}
// (5 Dec 2026, user: "needs the same futuristic pass") lines of light let into the Lair's rock and steel: strips along the hangar
// walls and the deck's edges, slots up the ribs, coves in the rooms, a lit frame round the berths, holo panes over the stations
function lrFuture(Pl,K){const{bx,glow,gl,CY,WM,HZ}=K,{X,D,HH,F,two,cw,zc0,zc1,zb0,zb1}=Pl,TL=[.4,.9,1];
  for(const s of[-1,1]){bx(s*(X-.62),1.05,-D/2,.07,.07,D-5,CY,.9);bx(s*(X-.62),HH*.45+.32,-D/2,.07,.07,D-5,CY,.7);bx(s*(X-1.5),.012,-D/2,.14,.02,D-7,CY,.85);
    const n=Math.round(D/(two?10.5:9));for(let i=1;i<n;i++){const z=-D*i/n;bx(s*(X-.84),HH*.3,z,.05,HH*.34,.12,TL,.8);glow.push([s*(X-2),2.2,z,CY,.14,5])}}
  for(const sp of[Pl.ship,Pl.berth])if(sp){const w=sp.hw+.6,l=sp.hl+.6;for(const s of[-1,1]){bx(sp.x+s*w,.014,sp.z,.1,.02,2*l,TL,.8);bx(sp.x,.014,sp.z+s*l,2*w,.02,.1,TL,.8)}for(const sx of[-1,1])for(const sz of[-1,1]){bx(sp.x+sx*w,.02,sp.z+sz*l,.5,.03,.5,HZ,.9)}}
  const pane=(x,y,z,w,h,c)=>{gl.T=null;gl.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,1,[x,y,z-60]);gl.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,1,[x,y,z+60]);bx(x,y+h/2,z,w,.03,.03,c,1);bx(x,y-h/2,z,w,.03,.03,c,1)};
  const AM=[1,.62,.15],lab=(x,y,z,w,c,side)=>{if(side){gl.T=null;const a=[x,y-.25,z-w/2],b=[x,y-.25,z+w/2],d=[x,y+.25,z+w/2],e=[x,y+.25,z-w/2];gl.quad(a,b,d,e,scaleC(c,2.2),1,[x-60,y,z]);gl.quad(a,b,d,e,scaleC(c,2.2),1,[x+60,y,z]);bx(x,y+.27,z,.03,.03,w,c,1);bx(x,y-.27,z,.03,.03,w,c,1)}else pane(x,y,z,w,.5,scaleC(c,1))};
  lab(Pl.term.x,3.45,Pl.term.z-.5,3,AM);if(Pl.bterm)lab(Pl.bterm.x,2.9,Pl.bterm.z-.5,2.4,TL);{const c=Pl.cargo;lab(c.x-c.hw-.3,3.4,c.z,2,[.8,1,.4],1);lab(Pl.scrub.x-.2,2.6,Pl.scrub.z,2.8,TL,1)}
  lab(Pl.up.x+.2,F+3.25,Pl.up.z,2.6,[1,.75,.3],1);lab(Pl.con.x+.2,F+2.25,Pl.con.z,2,TL,1);lab(.6,F+2.95,Pl.zb0+.6,2.2,TL);if(Pl.table)lab(Pl.table.x,F+2.2,Pl.table.z,2,TL);if(Pl.shop)lab(Pl.shop.x-4,3.2,Pl.shop.z-11,2.4,TL);
  // the control room and the quarters: coves at the ceiling, lines at the floor
  const room=(x0,x1,z0,z1,y,h,c,k)=>{for(const s of[0,1]){const x=s?x1-.1:x0+.1,z=s?z1-.1:z0+.1;bx(x,y+h-.1,(z0+z1)/2,.06,.06,z1-z0-.6,c,k);bx((x0+x1)/2,y+h-.1,z,x1-x0-.6,.06,.06,c,k);bx(x,y+.05,(z0+z1)/2,.05,.05,z1-z0-.6,c,k*.7)}};
  room(-cw,cw,zc1,zc0,F,Pl.ctlH,[.6,.85,1],.9);room(-5,5,zb0+.5,zb1,F,Pl.bedH,[1,.75,.5],.7);if(two)room(-8,8,-D-Pl.bunkD,zc0,0,3.2,[.6,.85,1],.7);
  bx(Pl.up.x+.3,F+.04,Pl.up.z,.74,.04,2.64,[.9,.6,.15],.7);
  // the stair: a line of light up its rail
  {const S0=Pl.stair,ln=Math.hypot(S0.foot-S0.top,F),an=Math.atan2(F,S0.foot-S0.top);bx(S0.x1-.05,F/2+.2,(S0.foot+S0.top)/2,.05,.05,ln,TL,.9,qAxis(1,0,0,an,q0()))}}
// (5 Dec 2026, user: "Ship terminal needs something to indicate what it is") over every ship terminal (layout and fit) your
// own hull stands as an amber schematic, tipped toward you and rocking slowly, its mounts marked by pulsing points and a scan
// line passing along it: a different colour and form from the shipyard's turning blue catalogue of hulls
const LR_FITC=new Float32Array([1,.6,.14]),LR_FITM=new Float32Array([.7,1,.9]),_lrfq={x:0,y:0,z:0,w:1},_lrfq2={x:0,y:0,z:0,w:1},_lrfv={x:0,y:0,z:0};
function lrFitHolo(H,rel,t,o){const p=W.player;if(!p||!MDL.ready||hyp(o.x-H.x,o.z-H.z)>55||Math.abs((o.y||0)-H.y)>8)return;let m=null;try{m=shipMesh(meshFac(p),p.cls)}catch(e){}if(!m||!m.hull)return;
  const b=lrBox(m.hull),s=(o.r||.95)/Math.max(b[0],b[2],.2),yaw=(o.yaw||0)+.7+.35*Math.sin(t*.45);qMul(qAxis(0,1,0,yaw,_lrfq),qAxis(1,0,0,.38,_lrfq2),_lrfq2);qMul(H.q,_lrfq2,_lrfq);
  rel(o.x,o.y,o.z,_lrfq,s);drawMesh(m.hull,MM,LR_FITC,ZERO3,.42+.05*Math.sin(t*7));
  const cube=htUnit('cube'),ring=htUnit('ring'),ym=(b[1]+b[3])/2,M=[[0,ym,b[2]*.92],[0,ym,-b[2]*.9],[b[0]*.8,ym,0],[-b[0]*.8,ym,0],[0,b[1],-b[2]*.2],[b[0]*.4,b[3],b[2]*.3],[-b[0]*.4,b[3],b[2]*.3]];
  M.forEach((q,i)=>{qRot(_lrfq2,q[0]*s,q[1]*s,q[2]*s,_lrfv);const k=.5+.5*Math.sin(t*3+i*1.3);rel(o.x+_lrfv.x,o.y+_lrfv.y,o.z+_lrfv.z,_lrfq,.05+.03*k);drawMesh(cube,MM,LR_FITM,ZERO3,.9);rel(o.x+_lrfv.x,o.y+_lrfv.y,o.z+_lrfv.z,_lrfq,.13+.05*k);drawMesh(ring,MM,LR_FITM,ZERO3,.7*(1-k*.5))});
  {const u=(t*.25)%1,z=(u*2-1)*b[2]*s;qRot(_lrfq2,0,0,z,_lrfv);rel(o.x+_lrfv.x,o.y+_lrfv.y,o.z+_lrfv.z,_lrfq,2.2*b[0]*s+.1,1.3*(b[1]-b[3])*s+.1,.012);drawMesh(cube,MM,LR_FITC,ZERO3,.1)}
  rel(o.x,o.y-(o.r||.95)*.75,o.z,H.q,(o.r||.95)*1.05);drawMesh(ring,MM,LR_FITC,ZERO3,.8);rel(o.x,o.y-(o.r||.95)*.75,o.z,H.q,(o.r||.95)*.7);drawMesh(ring,MM,LR_FITC,ZERO3,.4)}
let LR_NEWS={t:-9,L:[]};
function lrNewsLines(){if(S.T-LR_NEWS.t>3||S.T<LR_NEWS.t){LR_NEWS.t=S.T;try{LR_NEWS.L=newsReportItems().slice(0,6)}catch(e){LR_NEWS.L=[]}}return LR_NEWS.L}
function lrNewsScreen(c,w,h,SF){c.fillStyle='#050912';c.fillRect(0,0,w,h);c.textAlign='left';c.fillStyle='#f0d28c';c.font=`700 30px ${SF}`;c.fillText('GALAXY NEWS',16,38);c.fillStyle='rgba(159,180,207,.9)';c.font=`500 17px ${SF}`;c.fillText('newest first · F at the screen for the full report',250,36);const L=lrNewsLines();
  if(!L.length){c.fillStyle='#8c93a3';c.font=`500 22px ${SF}`;c.fillText('No news yet.',16,84)}
  L.forEach((n,i)=>{const y=80+i*38;let col='#9fb4cf';try{col=sideCol(n.f)}catch(e){}c.fillStyle=col;c.font=`700 19px ${SF}`;c.fillText(String(n.who||'').toUpperCase().slice(0,16),16,y);c.fillStyle='#dfe5f0';c.font=`500 19px ${SF}`;c.fillText(String(n.msg||'').replace(/<[^>]+>/g,'').slice(0,70),200,y)})}
// unit meshes for the live parts: the boarding steps
function lrUnit(k){const key='lr_'+k;if(MESH[key])return MESH[key];const g=new GB(),ST=[.5,.52,.56],Y=[.8,.6,.12];
  if(k==='steps'){for(let i=0;i<6;i++)g.set(-.3-i*.32,.14+i*.26,0).box(.34,.06,1,ST);g.set(-1.1,.75,.52).box(2.2,.08,.05,Y,0);g.set(-1.1,.75,-.52).box(2.2,.08,.05,Y,0);
    for(const s of[-1,1]){g.set(-1.1,.8,s*.52,qAxis(0,0,1,-.68,q0())).box(2.6,.06,.05,Y);g.set(-2.25,.8,s*.52).box(.07,1.6,.07,ST);g.set(-.2,.25,s*.52).box(.07,.5,.07,ST)}g.set(-2.6,1.56,0).box(.8,.06,1.1,ST);
    for(const s of[-1,1])for(const x of[-2.5,-.3])g.set(x,.1,s*.5).box(.3,.2,.12,[.08,.08,.08])}
  return MESH[key]=g.upload()}
// of the Lair's own model, what stands outside the mouth: the apron, the lead-in booms, the rocks round the frame. While you
// walk the Lair, bmLair hands back that part of whatever mesh it would have drawn (so it keeps the company's colours)
let LR_OUT=0;
function lrOutMesh(m,lv){if(m._lrOut)return m._lrOut;const B=MDL.i['by_lair'+(lv>=2?2:1)].bay,K=BM.K.lair,d=m.data,o=[],c=[B.m[0]*K,B.m[1]*K,B.m[2]*K],n=B.d;if(!d)return m;
  for(let i=0;i+30<=d.length;i+=30){let far=-1e9;for(let j=0;j<3;j++){const a=i+j*10;far=Math.max(far,(d[a]-c[0])*n[0]+(d[a+1]-c[1])*n[1]+(d[a+2]-c[2])*n[2])}if(far>.6)for(let j=0;j<30;j++)o.push(d[i+j])}
  const g=new GB();g.d=o.length?o:[0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0];return m._lrOut=g.upload()}
{const o=bmLair;bmLair=function(lvl,fac){const m=o.apply(this,arguments);if(!LR_OUT||!m)return m;try{return lrOutMesh(m,lvl)}catch(e){lrErr(e);return m}}}
{const o=lairDrawB;lairDrawB=function(){const H=LR;if(!H||!H.bay||W.sid!==H.sid)return o.apply(this,arguments);LR_OUT=1;try{return o.apply(this,arguments)}finally{LR_OUT=0}}}
{const o=lairBayFx;lairBayFx=function(L,q){const H=LR;if(!H||H.lid!==L.id)return o.apply(this,arguments);const M=MDL.i['by_lair'+(H.lv>=2?2:1)],B=M&&M.bay;if(!B||!B.st)return;const K=BM.K.lair,t=W.t,n=B.st.length>>1;
  for(let i=0;i<B.st.length;i++){const p=B.st[i],on=((t*1.3-(i>>1)/n)%1+1)%1<.24;qRot(q,p[0]*K,p[1]*K,p[2]*K,_lairBv);sprite(L.x+_lairBv.x,L.y+_lairBv.y,L.z+_lairBv.z,on?7.5:3,[.78,.95,1],on?.95:.45)}}}
// ---- going in and coming out
function lrFrame(L,lv){const M=MDL.i['by_lair'+(lv>=2?2:1)],B=M&&M.bay;
  if(!B||!bmReady()){const yaw=(prHash('lair:'+L.id)%628)/100;return{O:{x:L.x,y:L.y,z:L.z},q:qAxis(0,1,0,yaw,q0()),bay:false}}
  const K=BM.K.lair,xq=qNorm(qAxis(.2,1,.1,.6,q0())),o=[(B.m[0]-B.u[0]*B.h)*K,(B.m[1]-B.u[1]*B.h)*K,(B.m[2]-B.u[2]*B.h)*K],v={x:0,y:0,z:0};qRot(xq,o[0],o[1],o[2],v);
  return{O:{x:L.x+v.x,y:L.y+v.y,z:L.z+v.z},q:qMul(xq,qLook(B.d[0],B.d[1],B.d[2],B.u[0],B.u[1],B.u[2],q0()),q0()),bay:true}}
function lrEnter(){const P=S.player,L=lrLairOf(P);if(LR)return'';if(!L||!W||!W.player)return'Dock at your Lair to walk it.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The Lair is walked by the pilot at the dock.';
  const lv=(L.lvl||1)>=2?2:1,me=lrMine(),bs=lrBerthed(L),Pl=lrPlan(lv,lrDims([me,bs])),fr=lrFrame(L,lv);
  LR={L,lid:L.id,lv,Pl,sid:L.sid,surf:!!L.surf,bay:fr.bay,O:fr.O,q:fr.q,x:0,z:0,y:0,yaw:0,pitch:0,keys:{},mode:'walk',panel:null,bob:0,mx:-1,my:-1,sel:L.sid,room:'hangar',t0:S.T,mapT:-9};
  LR.me=me;lrStations(LR);LR.x=LR.rampAt.x+3.4;LR.z=LR.rampAt.z+1.6;LR.yaw=-.5;try{lrResume(LR)}catch(e){}
  $('dock').hidden=true;try{$('hud').classList.add('htroom')}catch(e){}cam.snap=true;try{SFX.clunk&&SFX.clunk()}catch(e){}htLock();
  flash('Your Lair. W A S D walk (Shift runs), the mouse looks (click to capture it), F uses what you stand at. Q brings the dock menu back; the ☰ button lists every screen here.');return''}
// (5 Dec 2026, user) the dock menu and the walk are two views of one place: "Walk around" on the dock puts you on your feet and
// leaves a small panel top left; Q (or a click on that panel) brings the full dock menu straight back, and "Walk around" from
// there puts you where you stood. The quick list of stations stays on the on-screen button and the kiosks.
let LR_LAST=null;
function lrPlaceKey(H){return H.site?(H.dk==='col'?'col:'+H.cid:'st:'+H.sid):'lair:'+H.lid}
function lrMenu(){const H=LR;if(!H)return;if(H.mode!=='walk')lrStand();if(H.panel)lrPanel(null);LR_LAST={k:lrPlaceKey(H),x:H.x,z:H.z,y:H.y,yaw:H.yaw,dist:H.dist};lrLeave(true);try{if($('dock').hidden)openDock('home')}catch(e){}flash('The dock menu. "Walk around" puts you back where you stood.')}
function lrResume(H){const L=LR_LAST;if(!L||L.k!==lrPlaceKey(H)||!H.Pl)return;const f=lrFloorAt(H.Pl,L.x,L.z,L.y);if(f&&lrFreeAt(H,L.x,L.z,f.y)){H.x=L.x;H.z=L.z;H.y=f.y;H.yaw=L.yaw;H.room=f.room}}
function lrFreeMeshes(H){for(const m of[H.rm,H.rm&&H.rm.glass,H.rm&&H.rm.field&&H.rm.field.pane,H.rm&&H.rm.field&&H.rm.field.rim])if(m)try{G.deleteBuffer(m.buf)}catch(e){}H.rm=null}
function lrLeave(quiet){const H=LR;if(!H)return;LR=null;htFree();lrPanelHide();try{$('hud').classList.remove('htroom')}catch(e){}try{lrFreeMeshes(H)}catch(e){}cam.snap=true;
  try{if(H.panel==='co'){$('company').hidden=true;$('map').hidden=true;$('help').hidden=true}}catch(e){}
  const at=S&&S.player&&S.player.docked===(H.dk||'lair')&&W&&W.player;
  if(at&&!quiet){try{SFX.clunk&&SFX.clunk()}catch(e){}$('dock').hidden=true;openDock('home');flash('Back aboard, in the bay.')}
  else if(at&&$('dock').hidden){try{openDock('home')}catch(e){}}else if(at){try{renderDock()}catch(e){}}}
function lrResting(){return!!(LR&&LR.mode==='lie')}
// ---- the stations, and using them
function lrNear(){const H=LR;if(!H||H.mode!=='walk')return null;let best=null,bd=LRM.use;for(const s of H.st||[]){if(Math.abs(s.y-H.y)>1.4)continue;const d=hyp(s.x-H.x,s.z-H.z);if(d<bd){bd=d;best=s}}return best}
function lrStand(){const H=LR;if(!H||H.mode==='walk')return;H.mode='walk';if(H.back){H.x=H.back.x;H.z=H.back.z;H.yaw=H.back.yaw}H.pitch=0;H.back=null;const d=Math.max(0,S.T-(H.lieT||S.T));flash(`You get up. ${d>=60?`You rested ${fmtT(d)} of the galaxy's time.`:''}`);try{lrRestSync()}catch(e){}}
function lrUse(){const H=LR;if(!H)return;if(H.mode!=='walk'){lrStand();return}const s=lrNear();if(!s)return;lrUseS(s)}
// using a station (where you stand, or picked from the quick menu or a kiosk). H.site is the place's own code when it is not
// a Lair (the Depot: 685_depotroom.js)
function lrUseS(s){const H=LR;if(!H||!s)return;
  if(s.shut){flash(s.why||'That is the Lair owner\'s to use.',true);return}
  if(s.id==='ramp'){lrLeave();return}
  if(s.kiosk){lrFast(true);return}
  if(s.id==='bed'){H.back={x:H.x,z:H.z,yaw:H.yaw};H.mode='lie';H.yaw=H.by=H.Pl.bed.lie===undefined?-Math.PI/2:H.Pl.bed.lie;H.pitch=H.bp=.04;H.lieT=S.T;try{lrRestSync()}catch(e){}
    const n=H.site&&H.site.coolTxt||`${LRM.cool} times faster again`;flash(NET.on?`You lie down. Heat cools ${n} while you rest. F gets you up.`:`You lie down. The galaxy's clock runs ${LRM.warp} times faster and heat cools ${n} while you rest. F gets you up.`);return}
  if(s.vendor){H.vdi=s.vdi;dockErr='';lrPanel('vendor');return}
  if(s.id==='lockr'){if(H.R&&typeof drRole==='function'&&drRole(H.R)==='guest'){flash('That is not your locker.');return}lrPanel('loadout');return}
  if(H.site){H.site.use(H,s);return}
  if(s.id==='term'){lrDock('upg');return}if(s.id==='cargo'){lrDock('storage');return}if(s.id==='shop'){lrDock('fab');return}
  if(s.id==='con'){lrPanel('co');if(LR)LR.viaMenu=false;return}
  lrPanel(s.id)}
// ---- the quick menu (5 Dec 2026, user: "walking is nice but the dock menu gave fast access"): Q (or the Quick menu button, or
// a kiosk in any room) lists every station you may use here. From Q or the button, picking one stands you at it, facing it,
// with its screen open; from a kiosk the screen opens where you stand. Closing the screen leaves you on your feet there.
function lrFastList(H){return(H.st||[]).filter(s=>!s.shut&&!s.kiosk)}
function lrFast(kiosk){const H=LR;if(!H)return;if(H.mode!=='walk')lrStand();H.fastK=!!kiosk;lrPanel('fast')}
function lrFastGo(i){const H=LR;if(!H)return;const s=lrFastList(H)[i];if(!s)return;const k=H.fastK;lrPanel(null);
  if(!k){H.x=s.sx===undefined?s.x:s.sx;H.z=s.sz===undefined?s.z:s.sz;H.y=s.y;const f=lrFloorAt(H.Pl,H.x,H.z,H.y);if(f)H.room=f.room;const a=s.a||[s.x,s.z];if(Math.hypot(a[0]-H.x,a[1]-H.z)>.05)H.yaw=Math.atan2(a[0]-H.x,a[1]-H.z);H.pitch=-.08;cam.snap=true}
  lrUseS(s)}
function lrFastHtml(H){const L=lrFastList(H),RN=H.site&&H.site.rooms||{hangar:'The bay',gallery:'The bay',ctl:'Control room',bed:'Quarters',bunk:'Crew bunk room'};let h=`<div class="c-title" style="font-size:19px">Quick list</div><div class="c-sub" style="margin:4px 0 10px">${H.fastK?'This kiosk opens any screen here, where you stand.':'Pick a station: you are taken to it and its screen opens.'}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;text-align:left">`;
  L.forEach((s,i)=>{h+=`<button class="btn sm" type="button" data-lr="fast" data-arg="${i}" style="text-align:left;white-space:normal"><b>${esc(s.name)}</b>${i<9?` <kbd>${i+1}</kbd>`:''}<br><span class="note" style="margin:0">${esc(RN[s.room]||'')}${s.sub?' · '+esc(s.sub):''}</span></button>`});
  return h+`</div><div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div>`}
// a kiosk: a pedestal with a tilted pane and a lit crown (the same in every walkable interior)
function lrKioskMesh(g,x,y,z,yaw,glow,col){const q=cvRy(yaw||0),C=col||[.35,.85,1],f=(a,b,c,lq)=>{const v={x:0,y:0,z:0};qRot(q,a,b,c,v);return g.set(x+v.x,y+v.y,z+v.z,lq?qMul(q,lq,q0()):q)};
  f(0,.05,0).box(.7,.1,.6,[.16,.17,.2]);f(0,.6,-.05).box(.34,1.1,.26,[.24,.26,.3]);f(0,1.28,.02,cvRx(-.45)).box(.74,.5,.06,[.05,.055,.07]);f(0,1.285,.055,cvRx(-.45)).box(.64,.4,.02,C,.85);
  f(0,1.62,-.12).box(.8,.05,.12,C,.9);for(const sx of[-1,1])f(sx*.38,1.3,-.1).box(.04,.66,.05,[.3,.32,.36]);if(glow){const v={x:0,y:0,z:0};qRot(q,0,1.4,.5,v);glow.push([x+v.x,y+v.y,z+v.z,C,.3,2.6])}}
// the dock itself, on one of its tabs, over the room
function lrDock(tab){const H=LR;if(!H)return;lrPanelHide();H.panel='dock';H.keys={};htFree();try{$('dock').hidden=true;openDock(tab);dockTab=tab;renderDock()}catch(e){lrErr(e)}}
function lrAct(act,arg){dockErr='';try{dockClick(act,String(arg===undefined?'':arg))}catch(e){lrErr(e);dockErr='That did not work.'}const H=LR;if(H&&H.panel&&H.panel!=='dock'&&H.panel!=='co')lrPanelDraw()}
// ---- the panels: the scrub bench, the berth, the Lair console, the map table, the quarters' console (company, news)
function lrPanelEl(id,html){let el=document.getElementById(id);if(!el||!el.dataset||el.dataset.lrp!=='1'){el=document.createElement(id==='lrNews'?'section':'div');el.id=id;el.dataset.lrp='1';
    el.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-lr]');if(b&&b!==el&&!b.disabled)lrPanelAct(b.dataset.lr,b.dataset.arg)});htHost().appendChild(el)}
  if(el._h!==html){el.innerHTML=html;el._h=html}el.hidden=false;return el}
function lrPanelHide(){for(const id of['lrMenu','lrNews'])try{const el=document.getElementById(id);if(el&&el.dataset&&el.dataset.lrp==='1')el.hidden=true}catch(e){}}
function lrStolen(P){const o=[];for(const k in P.stol||{}){const n=Math.min(stolTot(P,k),P.cargo[k]||0);if(n>0&&ITEMS[k])o.push({k,n,all:P.cargo[k]||0,by:Object.keys(P.stol[k]).filter(f=>P.stol[k][f]>0)})}return o}
function lrPanelHtml(k){if(k==='fast')return lrFastHtml(LR);if(k==='loadout')return bdLockerHtml(LR);if(k==='vendor')return vdHtml(LR);if(LR.site&&k!=='menu')return LR.site.panelHtml(LR,k);const H=LR,P=S.player,L=H.L,HN=c=>esc(FAC(P.faction).hulls[c]||CLASSES[c].name),T=(t,s)=>`<div class="c-title" style="font-size:19px">${t}</div><div class="c-sub" style="margin:4px 0 12px">${s}</div>`,
    X=`<button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button>`,msg=dockErr?`<div class="note" style="margin:10px 0 0;color:${/^✓|🧺/.test(dockErr)?'var(--good,#7fe3a0)':'var(--amber)'}">${esc(dockErr)}</div>`:'';
  if(k==='menu')return T('Quarters console','Your company\'s books, or the galaxy\'s news.')+`<div class="act" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn pri" type="button" data-lr="co">Company screen <kbd>1</kbd></button><button class="btn pri" type="button" data-lr="news">General news <kbd>2</kbd></button>${X}</div>`;
  if(k==='scrub'){const st=lrStolen(P),room=lairStash(L)-invMass(L.stash),lt=L.lt||[];
    let h=T('Scrub-tags bench',`Stolen goods put in the stash lose their tags after ${fmtT(LAUND.base)} and ${LAUND.perT} s a tonne. Taken out sooner, they come out still tagged.`);
    h+=st.length?`<div style="text-align:left">`+st.map(s=>`<div class="act" style="margin:4px 0;justify-content:space-between;gap:10px"><span>${s.n} stolen ${esc(ITEMS[s.k].name)} <span class="note" style="margin:0">(${s.by.map(f=>esc(FACTIONS[f].short)).join(', ')}${s.all>s.n?`; ${s.all} aboard`:''})</span></span><button class="btn sm" type="button" data-lr="scrub1" data-arg="${s.k}">Scrub</button></div>`).join('')+`</div>`
      :`<div class="note" style="margin:0 0 8px">Nothing in your hold carries a stolen tag.</div>`;
    if(lt.length)h+=`<div class="note" style="margin:8px 0 0;text-align:left">On the bench: ${lt.map(b=>`${b.n} ${esc(ITEMS[b.k].name)} (clean in ${fmtT(Math.max(0,b.until-S.T))})`).join(' · ')}</div>`;
    h+=`<div class="note" style="margin:8px 0">Stash ${invMass(L.stash)}/${lairStash(L)} t${room<=0?' · full':''}</div><div class="act" style="justify-content:center;gap:8px;flex-wrap:wrap">${st.length?`<button class="btn pri" type="button" data-lr="scruball">Scrub all <kbd>1</kbd></button>`:''}${X}</div>`;return h+msg}
  if(k==='berth'){let h=T('Second berth',L.berth?`Your ${HN(L.berth.cls)} is berthed here.`:L.berthIn?`Your ${HN(L.berthIn.rec.cls)} arrives in about ${Math.max(1,Math.ceil((L.berthIn.eta-S.T)/60))} min, by Compact freighter.`:'Empty. One of your ships stored in a Hangar can be brought here.');
    if(L.berth)h+=`<div class="act" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn pri" type="button" data-lr="swap">Fly the ${HN(L.berth.cls)} (berth the ${HN(P.cls)}) <kbd>1</kbd></button>${X}</div>`;
    else{if(!L.berthIn){const list=(P.ships||[]).map((r,i)=>({r,i,q:lbQuote(P,L,i)})).filter(x=>x.q);
        h+=list.length?list.map(x=>`<div class="act" style="margin:3px 0;justify-content:center"><button class="btn sm" type="button" data-lr="order" data-arg="${x.i}">${HN(x.r.cls)} from ${esc(x.r.at&&typeof vaultName==='function'?vaultName(x.r.at):'a hangar')} · ${fmt(x.q.fee)} cr · about ${Math.ceil(x.q.secs/60)} min</button></div>`).join(''):`<div class="note" style="margin:0 0 8px">Store a ship in a Hangar first, then have it brought here.</div>`}
      h+=`<div class="act" style="justify-content:center;margin-top:8px">${X}</div>`}return h+msg}
  if(k==='up'){const two=(L.lvl||1)>=2,have=Object.assign({},L.stash);for(const i in P.cargo)have[i]=(have[i]||0)+P.cargo[i];const lack=lackText(LAIR_B.up,have);
    let h=T('Lair console',`${esc(DEF[L.sid].name)} · level ${L.lvl||1} · hull ${Math.round(L.hull/LAIR_B.hull*100)}% · stash ${invMass(L.stash)}/${lairStash(L)} t`);
    if(two)h+=`<div class="note" style="margin:0 0 10px">Level 2: a ${LAIR_B.stash[2]} t stash, the workshop and forge with no fee, the second berth, the crew bunk room, and the map table's reach to neighbouring systems.</div><div class="act" style="justify-content:center">${X}</div>`;
    else h+=`<div class="note" style="margin:0 0 6px;text-align:left"><b>Level 2 adds</b> a ${LAIR_B.stash[2]} t stash (now ${LAIR_B.stash[1]} t), a workshop and forge with no fee, a berth for a second ship, a crew bunk room, a larger bay with a crane, and the control room's reach to neighbouring systems.</div>
      <div class="note" style="margin:0 0 10px;text-align:left"><b>Cost</b> (from your hold or the stash): ${Object.keys(LAIR_B.up).map(i=>`${LAIR_B.up[i]} ${esc(ITEMS[i].name)} <span style="color:${(have[i]||0)>=LAIR_B.up[i]?'var(--good,#7fe3a0)':'var(--amber)'}">(${have[i]||0})</span>`).join(' · ')}${lack?`<br>Missing: ${esc(lack)}.`:''}</div>
      <div class="act" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn pri" type="button" data-lr="lairup"${lack?' disabled':''}>Upgrade to level 2 <kbd>1</kbd></button>${X}</div>`;return h+msg}
  if(k==='map'){const N=[L.sid,...(NEIGH[L.sid]||[])];return T('Map table','The big map shows one system: this one, or a neighbour one jump away.')+`<div class="act" style="justify-content:center;gap:8px;flex-wrap:wrap">${N.map((s,i)=>`<button class="btn${H.sel===s?' pri':''}" type="button" data-lr="sel" data-arg="${s}">${esc(DEF[s].name)}${s===L.sid?' (here)':''} · ${lrTraffic(s).length} <kbd>${i+1}</kbd></button>`).join('')}</div><div class="act" style="justify-content:center;margin-top:10px">${X}</div>`}
  return''}
function lrPanelDraw(){const H=LR;if(!H||!H.panel||H.panel==='dock'||H.panel==='co'||H.panel==='news')return;const el=lrPanelEl('lrMenu',lrPanelHtml(H.panel));el.className='';
  el.style.cssText='position:absolute;left:50%;top:58%;transform:translate(-50%,-50%);z-index:6;background:rgba(8,10,16,.93);border:1px solid rgba(240,178,74,.55);border-radius:10px;padding:16px 20px;min-width:340px;max-width:min(640px,92vw);text-align:center'}
function lrPanel(k){const H=LR;if(!H)return;if(k==='menu')k=null;lrPanelHide();if(H.panel==='co'&&k!=='co')try{$('company').hidden=true;$('map').hidden=true;$('help').hidden=true}catch(e){}
  if(H.panel==='dock'&&k!=='dock')try{$('dock').hidden=true}catch(e){}
  H.panel=k;if(!k){htLock();return}htFree();H.keys={};dockErr='';
  if(k==='news'){let h='';try{h=newsReportHtml(S.player)}catch(e){h='<div class="empty">No news yet.</div>'}
    const el=lrPanelEl('lrNews',`<div class="console"><div class="c-head"><div><div class="c-title">General news</div><div class="c-sub">The galaxy's news, newest first</div></div><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div><div class="c-body">${h}</div></div>`);el.className='sheet'}
  else if(k==='co'){H.viaMenu=true;try{if($('company').hidden)toggleCompany();if($('company').hidden)H.panel=null}catch(e){lrErr(e);H.panel=null}if(!H.panel)htLock()}
  else lrPanelDraw()}
function lrPanelAct(a,arg){const H=LR;if(!H)return;const P=S.player,L=H.L;
  if(a==='x'){lrPanel(null);return}if(a==='lo'){try{bdLockerAct(arg)}catch(e){lrErr(e)}lrPanelDraw();return}if(a==='vdtab'){try{vdTabAct(H,arg)}catch(e){lrErr(e)}if(LR&&LR.panel==='vendor')lrPanelDraw();return}if(a==='vd'){try{vdAct(H,arg)}catch(e){lrErr(e)}if(LR&&LR.panel==='vendor')lrPanelDraw();return}if(a==='menu'||a==='co'||a==='news'){lrPanel(a);return}if(a==='fast'){lrFastGo(+arg);return}if(H.site){H.site.panelAct(H,a,arg);return}
  if(a==='sel'){if(arg===L.sid||(H.lv>=2&&(NEIGH[L.sid]||[]).includes(arg))){H.sel=arg;H.mapT=-9}lrPanel(null);return}
  if(!lrOwner(L))return;
  if(a==='scrub1'){lrAct('mv',arg+':in:all');return}
  if(a==='scruball'){const st=lrStolen(P),out=[];for(const s of st){lrAct('mv',s.k+':in:all');if(dockErr)out.push(dockErr)}dockErr=out.join(' ');lrPanelDraw();return}
  if(a==='swap'){lrAct('lbswap',L.id);return}if(a==='order'){lrAct('lborder',arg);return}if(a==='lairup'){lrAct('lairup',L.id);return}}
function lrPanelKey(n){const H=LR,k=H.panel;if(k==='fast'){lrFastGo(n-1);return}if(H.site&&k!=='menu'){H.site.panelKey(H,n);return}if(k==='menu')lrPanel(n===1?'co':n===2?'news':k);else if(k==='scrub'&&n===1)lrPanelAct('scruball');else if(k==='berth'&&n===1&&H.L.berth)lrPanelAct('swap');
  else if(k==='up'&&n===1&&(H.L.lvl||1)<2)lrPanelAct('lairup');else if(k==='map'){const N=[H.L.sid,...(NEIGH[H.L.sid]||[])];if(N[n-1])lrPanelAct('sel',N[n-1])}}
// ---- input in the Lair: our own key state (the dock's and the flight keys are held off), mouse look
addEventListener('keydown',ev=>{const H=LR;if(!H||!running)return;if(htTyping(ev))return;const c=ev.code;if(/^F\d+$/.test(c))return;
  if(H.panel==='dock'){if(c==='Escape'||c==='KeyF'){lrPanel(null);ev.stopImmediatePropagation();ev.preventDefault()}return}
  if(ev.ctrlKey||ev.metaKey||ev.altKey){ev.stopImmediatePropagation();return}
  if(H.panel==='co'){if(c==='Escape'){try{$('company').hidden=true;$('map').hidden=true;$('help').hidden=true}catch(e){}lrPanel(H.viaMenu?'menu':null);ev.stopImmediatePropagation();ev.preventDefault()}return}
  ev.stopImmediatePropagation();ev.preventDefault();if(ev.repeat)return;
  if(H.panel){const d=/^(Digit|Numpad)([1-9])$/.exec(c);if(c==='KeyJ'&&H.panel==='journal'){lrPanel(null);return}if(c==='Escape'||c==='KeyF')lrPanel(H.panel==='news'?'menu':null);else if(d)lrPanelKey(+d[2]);return}
  H.keys[c]=true;if(H.site&&H.site.def&&H.site.def.onKey){try{H.site.def.onKey(H,c)}catch(e){lrErr(e)}return}if(c==='KeyF'||c==='Enter')lrUse();else if(c==='KeyQ')lrMenu();else if(c==='KeyJ'&&typeof wkJournalKey==='function'){try{wkJournalKey(H)}catch(e){lrErr(e)}}else if(c==='KeyY'&&typeof bdPubDraw==='function'){try{bdPubDraw(H)}catch(e){lrErr(e)}}else if(c==='Escape'&&H.mode!=='walk')lrStand()},true);
addEventListener('keyup',ev=>{const H=LR;if(!H)return;H.keys[ev.code]=false;if(H.panel!=='co'&&H.panel!=='dock')ev.stopImmediatePropagation()},true);
addEventListener('blur',()=>{if(LR)LR.keys={}});
// (8 Dec 2026) the view turns only while the pointer is locked: a free cursor turns nothing (plock.js shows "click to look")
addEventListener('mousemove',ev=>{const H=LR;if(!H)return;if(H.panel)return;const lock=!!document.pointerLockElement,k=.0024;H.mx=lock?-1:ev.clientX;H.my=lock?-1:ev.clientY;if(!lock){ev.stopImmediatePropagation();return}if(H.plkSkip){H.plkSkip=0;if(Math.abs(ev.movementX||0)>PLK.jump||Math.abs(ev.movementY||0)>PLK.jump){ev.stopImmediatePropagation();return}}
  H.yaw-=(ev.movementX||0)*k;H.pitch=clamp(H.pitch-(ev.movementY||0)*k,-1.3,1.3);
  if(H.mode!=='walk'){H.yaw=clamp(H.yaw,H.by-.8,H.by+.8);H.pitch=clamp(H.pitch,H.bp-.5,H.bp+.6)}ev.stopImmediatePropagation()},true);
addEventListener('mousedown',ev=>{const H=LR;if(!H||H.panel)return;const g=$('gl');if(ev.target===g||ev.target===$('ov')){if(!document.pointerLockElement){htLock();ev.stopImmediatePropagation();ev.preventDefault();return}if(H.site&&H.site.def&&H.site.def.onMouse)try{H.site.def.onMouse(H,ev.button,1)}catch(e){lrErr(e)}htLock();ev.stopImmediatePropagation();ev.preventDefault()}},true);
{const o=ejectReset;ejectReset=function(){if(LR&&!LR.panel&&S&&S.player&&S.player.docked===(LR.dk||'lair'))return;return o.apply(this,arguments)}}
// ---- each step: walk the deck, the stairs and the rooms
function lrFloorAt(Pl,x,z,y){let best=null,room=null;const G0=LR_SG,Zs=G0&&G0.zones===Pl.zones&&G0.zn===Pl.zones.length?(G0.zm.get(Math.floor(x/G0.C)*65536+Math.floor(z/G0.C))||[]):Pl.zones;for(const Z of Zs){if(x<Z[0]||x>Z[1]||z<Z[2]||z>Z[3])continue;if(Z.lock&&LR&&LR.Pl===Pl&&!LR.priv)continue;if(Z.gate&&LR&&LR.Pl===Pl&&LR.gates&&LR.gates[Z.gate]&&!LR.gates[Z.gate].open)continue;const zy=Z.ramp?Z.ramp(z):Z.y;if(Math.abs(zy-y)>.55)continue;if(Z.ramp)return{y:zy,room:Z.room};if(best===null||Math.abs(zy-y)<Math.abs(best-y)){best=zy;room=Z.room}}return best===null?null:{y:best,room}}
// (9 Dec 2026) the shape audit and the reach check (iwAutoSolid, run each time a place is built) ask lrFreeAt hundreds of
// thousands of times; while they run, the solids are binned on a 2 m grid (lrSolGrid) and each ask reads only its own cell.
// The floor zones are binned the same way (lrFloorAt), in their own order. The grids are built for one call and the arrays they were made from, so walking and every other caller go as before.
let LR_SG=null;
function lrSolGrid(sol){const C=2,b=LRM.body,m=new Map();for(const s of sol){const ax=Math.floor((s[0]-s[2]-b)/C),bx=Math.floor((s[0]+s[2]+b)/C),az=Math.floor((s[1]-s[3]-b)/C),bz=Math.floor((s[1]+s[3]+b)/C);
    if((bx-ax+1)*(bz-az+1)>4000)return null;for(let ix=ax;ix<=bx;ix++)for(let iz=az;iz<=bz;iz++){const k=ix*65536+iz;let L=m.get(k);if(!L)m.set(k,L=[]);L.push(s)}}return{sol,n:sol.length,C,b,m}}
function lrZoneGrid(g,zones){if(!g||!zones)return g;const C=g.C,m=new Map();for(const Z of zones){const ax=Math.floor(Z[0]/C),bx=Math.floor(Z[1]/C),az=Math.floor(Z[2]/C),bz=Math.floor(Z[3]/C);
    if((bx-ax+1)*(bz-az+1)>40000)return g;for(let ix=ax;ix<=bx;ix++)for(let iz=az;iz<=bz;iz++){const k=ix*65536+iz;let L=m.get(k);if(!L)m.set(k,L=[]);L.push(Z)}}g.zones=zones;g.zn=zones.length;g.zm=m;return g}
function lrSolWith(H,fn){const sv=LR_SG;try{LR_SG=H&&H.Pl&&H.Pl.sol?lrZoneGrid(lrSolGrid(H.Pl.sol),H.Pl.zones):null}catch(e){LR_SG=null}try{return fn()}finally{LR_SG=sv}}
function lrFreeAt(H,x,z,y){const b=LRM.body,G0=LR_SG,sol=H.Pl.sol;if(G0&&G0.sol===sol&&G0.n===sol.length&&G0.b===b){const L=G0.m.get(Math.floor(x/G0.C)*65536+Math.floor(z/G0.C));if(L)for(const s of L){if(Math.abs(s[4]-y)>=.45)continue;if(Math.abs(x-s[0])<s[2]+b&&Math.abs(z-s[1])<s[3]+b)return false}}
  else for(const s of sol){if(Math.abs(s[4]-y)>=.45)continue;if(Math.abs(x-s[0])<s[2]+b&&Math.abs(z-s[1])<s[3]+b)return false}
  if(y<.45)for(const s of H.dyn||[])if(Math.abs(x-s[0])<s[2]+b&&Math.abs(z-s[1])<s[3]+b)return false;return true}
function lrTry(H,x,z){const f=lrFloorAt(H.Pl,x,z,H.y);if(!f||!lrFreeAt(H,x,z,f.y))return false;H.x=x;H.z=z;H.y=f.y;H.room=f.room;return true}
function lrRefresh(H){const P=S.player,p=W.player,L=H.L,lv=(L.lvl||1)>=2?2:1,key=[lv,p.cls,L.berth?L.berth.cls:L.berthIn?'in':'-',lrOwner(L)?1:0].join('|');if(H.key===key)return;H.key=key;
  H.me=lrMine();H.bs=lrBerthed(L);const Pl=lrPlan(lv,lrDims([H.me,H.bs]));
  // the level or the hulls have changed: the place is rebuilt round you (at the Lair console if you stood upstairs, else by your ship)
  if(Pl!==H.Pl){const up=H.y>2.5;lrFreeMeshes(H);H.lv=lv;H.Pl=Pl;const fr=lrFrame(L,lv);H.O=fr.O;H.q=fr.q;H.bay=fr.bay;H.mode='walk';H.mapT=-9;cam.snap=true;H.flash=.6;try{SFX.clunk&&SFX.clunk()}catch(e){}
    if(up){const u=Pl.up;H.x=u.x-1.3;H.z=u.z;H.y=Pl.F;H.room='ctl'}else{H.y=0;H.room='hangar';H.x=1e9}}
  H.st=lrStations(H);H.dyn=[];const sp=H.Pl.ship;if(H.me)H.dyn.push([sp.x,sp.z,H.me.lw,H.me.ll]);H.dyn.push([H.rampAt.x,H.rampAt.z,1.35,.6]);
  if(H.bs){const b=H.Pl.berth;H.dyn.push([b.x,b.z,H.bs.lw,H.bs.ll])}
  if(H.y<.45&&(H.x>1e8||!lrFloorAt(H.Pl,H.x,H.z,0)||!lrFreeAt(H,H.x,H.z,0))){H.x=H.rampAt.x+3.4;H.z=H.rampAt.z+1.6}}
function lrTick(dt){const H=LR;if(!H)return;const P=S&&S.player;
  if(H.site){if(!P||!W||!W.player||W.dead||!H.site.alive(H)){lrLeave(true);return}H.site.refresh(H)}
  else{const L=S&&(S.lairs||[]).find(x=>x.id===H.lid);   /* a guest's copy of the Lair is a new object after every sync */
    if(!P||!L||!W||!W.player||P.docked!=='lair'||P.lairId!==H.lid||W.dead||L.hull<=0){lrLeave(true);return}H.L=L;
    lrRefresh(H)}
  {const dk=!$('dock').hidden;if(H.panel==='dock'){if(!dk){H.panel=null;htLock()}}else if(dk){lrLeave(true);return}}
  {let open=false;try{open=!$('company').hidden||!$('map').hidden||!$('help').hidden}catch(e){}if(H.panel==='co'){if(!open)lrPanel(H.viaMenu?'menu':null)}else if(open&&H.panel!=='dock'){lrPanelHide();H.panel='co';H.viaMenu=false;H.keys={};htFree()}}
  if(H.flash>0)H.flash-=dt;
  if(H.panel&&H.panel!=='dock'&&H.panel!=='co'&&H.panel!=='news'&&(H.pT=(H.pT||0)+dt)>.5){H.pT=0;const el=document.getElementById('lrMenu');if(!(el&&el.matches(':hover')))lrPanelDraw()}
  if(H.panel||H.mode!=='walk')return;
  const K=H.keys,f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0),s=(K.KeyD?1:0)-(K.KeyA?1:0);if(K.ArrowLeft)H.yaw+=1.8*dt;if(K.ArrowRight)H.yaw-=1.8*dt;if(!f&&!s)return;
  const sy=Math.sin(H.yaw),cy=Math.cos(H.yaw),v=LRM.walk*(H.room==='hangar'||H.room==='gallery'||H.room==='hall'?1:.75)*(K.ShiftLeft||K.ShiftRight?LRM.run:1)*(H.spd===undefined?1:H.spd)*Math.min(dt,.1)*((f&&s)?.71:1),nx=H.x+(sy*f-cy*s)*v,nz=H.z+(cy*f+sy*s)*v;
  if(!lrTry(H,nx,nz)&&!lrTry(H,nx,H.z))lrTry(H,H.x,nz);H.bob+=dt*8}
// the bed's clock: the whole step run LRM.warp times a frame, single player only (as the hotel's bed)
{const o=step;step=function(dt){const r=o.apply(this,arguments);try{if(LR){if(lrResting()&&!NET.on&&S&&running&&W&&!S.won)for(let i=1;i<LRM.warp&&LR&&lrResting();i++)o.call(this,dt);if(LR)lrTick(dt)}}catch(e){lrErr(e)}return r}}
// heat cools LRM.cool times faster again while you lie on the bed (on top of lying low at a Lair)
{const o=scanStep;scanStep=function(dt){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.unb){const cool=P=>{const h=P&&P.heat;if(!h)return;for(const f in h){h[f]=Math.max(0,h[f]-SM.cool*(LRM.cool-1)*dt);if(!h[f])delete h[f]}};
    if(lrResting()){cool(S.player);if(LR.site&&LR.site.cool2)cool(S.player)}if(NET.host&&S.pilots)for(const pid in S.pilots){const P=S.pilots[pid];if(P&&P.lrRest&&(P.docked==='lair'||P.docked==='station')){cool(P);if(P.docked==='station')cool(P)}}}}catch(e){lrErr(e)}return r}}
// any other way out of the bay (launching, a new sector, a new game, quitting) ends the walk
{const o=undock;undock=function(){if(LR)lrLeave(true);return o.apply(this,arguments)}}
{const o=enterSector;enterSector=function(){if(LR)lrLeave(true);return o.apply(this,arguments)}}
{const o=startWith;startWith=function(){if(LR){const H=LR;LR=null;lrPanelHide();try{$('hud').classList.remove('htroom');lrFreeMeshes(H)}catch(e){}}return o.apply(this,arguments)}}
{const o=quitGame;quitGame=function(){if(LR)lrLeave(true);return o.apply(this,arguments)}}
// ---- the camera at your eyes
const _lrv={x:0,y:0,z:0},_lrq={x:0,y:0,z:0,w:1},_lrq2={x:0,y:0,z:0,w:1},_lrP={x:0,y:0,z:0},_lrP2={x:0,y:0,z:0};
function lrEye(H,o){if(H.mode==='lie'){const b=H.Pl.bed;o.x=b.ex===undefined?b.x+.45:b.ex;o.y=(b.y===undefined?H.Pl.F:b.y)+1.02;o.z=b.ez===undefined?b.z:b.ez}else{o.x=H.x+(H.ex||0);o.y=H.y+LRM.eye+Math.sin(H.bob||0)*.025+(H.ey||0);o.z=H.z+(H.ez||0)}return o}
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{const H=LR;if(H&&W){const e=lrEye(H,_lrP);qRot(H.q,e.x,e.y,e.z,_lrv);cam.x=H.O.x+_lrv.x;cam.y=H.O.y+_lrv.y;cam.z=H.O.z+_lrv.z;
    qMul(H.q,qAxis(0,1,0,H.yaw,_lrq),_lrq2);qMul(_lrq2,qAxis(1,0,0,-H.pitch,_lrq),cam.q);if(H.roll){qMul(cam.q,qAxis(0,0,1,H.roll,_lrq),_lrq2);cam.q.x=_lrq2.x;cam.q.y=_lrq2.y;cam.q.z=_lrq2.z;cam.q.w=_lrq2.w}cam.fov=cam.fovBase||62}}catch(e){lrErr(e)}return r}}
// a big hull on its cradle can reach through the hangar's walls into the next room (the user, 9 Dec 2026: "Bleed from the
// ship's rings into the store"): seen from a room other than its own, a hull whose bounds reach into that room isn't drawn
function lrHullBleeds(H,sp,h){const Rs=H.Pl&&H.Pl.rooms,R=Rs&&H.room&&Rs[H.room];if(!R||R.x0===undefined)return false;
  const inR=r=>sp.x>=r.x0-.5&&sp.x<=r.x1+.5&&sp.z>=r.z0-.5&&sp.z<=r.z1+.5&&(sp.y||0)>=(r.y||0)-1&&(sp.y||0)<=(r.y||0)+(r.h||6);if(inR(R))return false;
  return sp.x+h.hw>R.x0&&sp.x-h.hw<R.x1&&sp.z+h.hl>R.z0&&sp.z-h.hl<R.z1}
// ---- drawing (after the world, depth cleared): the place, the ships on their cradles, the boarding steps, the forge's fire
const LR_P=new Float32Array(16),LR_V=new Float32Array(16),LR_VP=new Float32Array(16);
function lrDrawRoom(){const H=LR,Pl=H.Pl,t=W.t,cr0=CAMREL;if(!H.rm)H.rm=H.site?H.site.build(H):lrBuild(H.Pl,H.surf);if(!H.st){if(H.site)H.site.refresh(H);else lrRefresh(H)}
  const f=1/Math.tan(cam.fov*Math.PI/360),n=LRM.n,fa=LRM.far;LR_P.fill(0);LR_P[0]=f/(VW/VH);LR_P[5]=f;LR_P[10]=(fa+n)/(n-fa);LR_P[11]=-1;LR_P[14]=2*fa*n/(n-fa);for(let i=0;i<16;i++)LR_V[i]=V[i];LR_V[12]=LR_V[13]=LR_V[14]=0;mMul(LR_VP,LR_P,LR_V);
  G.clear(G.DEPTH_BUFFER_BIT);G.enable(G.DEPTH_TEST);G.depthMask(true);G.depthFunc(G.LEQUAL);G.disable(G.BLEND);G.useProgram(PM.p);G.uniformMatrix4fv(PM.u.uVP,false,LR_VP);CAMREL=false;curMesh=null;
  try{const fl=1+.014*Math.sin(t*5.3)+.008*Math.sin(t*13.7);qRot(H.q,.25,.9,.35,_lrv);
    G.uniform3f(PM.u.uL,_lrv.x,_lrv.y,_lrv.z);G.uniform3f(PM.u.uSun,.2,.19,.17);G.uniform3f(PM.u.uAmb,.78*fl,.77*fl,.76*fl);if(H.site&&H.site.light)try{H.site.light(H,fl)}catch(e){lrErr(e)}
    const rel=(x,y,z,q,sx,sy,sz)=>{qRot(H.q,x,y,z,_lrv);mModel(MM,H.O.x+_lrv.x-cam.x,H.O.y+_lrv.y-cam.y,H.O.z+_lrv.z-cam.z,q||H.q,sx||1,sy||sx||1,sz||sx||1)};
    rel(0,0,0);drawMesh(H.rm,MM);
    // the ships: yours on its cradle, the berthed one beside it; the boarding steps at your hull
    G.uniform3f(PM.u.uSun,.62,.58,.5);G.uniform3f(PM.u.uAmb,.36,.35,.35);
    const hull=(sp,h)=>{if(!h||lrHullBleeds(H,sp,h))return;rel(sp.x,(sp.y||0)+h.y,sp.z,H.q,h.s);drawMesh(h.m.hull,MM);if(h.m.rim)drawMesh(h.m.rim,MM)};
    if(MDL.ready){if(H.site)for(const e of H.site.hulls(H))hull(e.sp,e.h);else{hull(Pl.ship,H.me);if(Pl.berth)hull(Pl.berth,H.bs)}}
    if(H.site&&H.site.live)try{H.site.live(H,rel,t)}catch(e){lrErr(e)}
    if(!H.site&&typeof iwBots==='function')try{iwBots(H,rel,t)}catch(e){lrErr(e)}
    G.uniform3f(PM.u.uSun,.3,.28,.25);G.uniform3f(PM.u.uAmb,.6,.6,.6);
    if(H.rampAt){const k=clamp(((H.me?H.me.y:1.6)-.2)/1.56,.5,2.4);rel(H.rampAt.x+1.6,0,H.rampAt.z,H.q,1,k,1);drawMesh(lrUnit('steps'),MM)}
    // (graphics, 9 Dec 2026, prototype) contact shadows under what stands on the floor (…_walkfx.js)
    if(typeof wkShadows==='function')try{wkShadows(H,rel)}catch(e){lrErr(e)}
    // added as light: the pressure curtain and the window glass, the forge's fire
    G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);rel(0,0,0);drawMesh(H.rm.glass,MM,ONE3,ZERO3,.035+.008*Math.sin(t*2.1));if(H.rm.field)lrFieldDraw(H,H.rm.field,rel,t);{const fo=H.site?H.Pl.fit:{x:Pl.term.x,y:2.25,z:Pl.term.z-.6,r:.8};if(fo)try{lrFitHolo(H,rel,t,fo)}catch(e){lrErr(e)}}
    const flame=htUnit('flame'),disc=htUnit('disc'),cube=htUnit('cube'),c=[1,.45,.12],c2=[1,.85,.5];
    // (11 Dec 2026, Matt: the fire "is trying to light that person on fire") a fire's row of flames runs along its hearth (ax, az) and
    // its glow and sparks go out of the hearth's mouth (nx, nz); a fire without them is the lair forge's, mouth to -x
    for(const fi of H.rm.fires){const pu=1+.1*Math.sin(t*5.3)+.06*Math.sin(t*13.7),ax=fi.ax==null?0:fi.ax,az=fi.az==null?1:fi.az,nx=fi.nx==null?-1:fi.nx,nz=fi.nz==null?0:fi.nz,xn=Math.abs(nx)>Math.abs(nz);
      rel(fi.x+nx*.6,.02,fi.z+nz*.6,H.q,xn?1.6:1.3,1,xn?1.3:1.6);drawMesh(disc,MM,c,ZERO3,.16*pu);
      for(let i=0;i<5;i++){const u=(i-2)/2,hh=.35+.3*(.5+.5*Math.sin(t*3.1+i*1.7))+.08*Math.sin(t*9.3+i*2.3);rel(fi.x+ax*u*fi.w,fi.y,fi.z+az*u*fi.w,H.q,.26,hh,.26);drawMesh(flame,MM,c,ZERO3,.4);rel(fi.x+ax*u*fi.w,fi.y,fi.z+az*u*fi.w,H.q,.12,hh*.7,.12);drawMesh(flame,MM,c2,ZERO3,.55)}
      for(let i=0;i<6;i++){const u=(t*(.35+i*.06)+i*.37)%1,o=.1+u*.5,a=Math.sin(i*2.4)*fi.w;rel(fi.x+nx*o+ax*a,fi.y+.2+u*1.1,fi.z+nz*o+az*a,H.q,.02);drawMesh(cube,MM,c2,ZERO3,.9*(1-u))}}
    // (Matt, 11 Dec 2026) the fountains' moving water (967_fountain.js)
    if(typeof fwDraw==='function')try{fwDraw(H,rel,t)}catch(e){lrErr(e)}
    if(H.site&&H.site.def&&H.site.def.post)try{H.site.def.post(H,rel,t)}catch(e){lrErr(e)}
    if(!H.site&&H.pubB&&typeof bdPubPost==='function')try{bdPubPost(H,rel,t)}catch(e){lrErr(e)}
    // last of all, the weapon in your hands: it clears the depth buffer, so nothing in the room may be drawn after it
    if(H._bdHands&&typeof bdViewHands==='function')try{bdViewHands(H,t)}catch(e){lrErr(e)}
  }finally{G.depthMask(true);G.disable(G.BLEND);CAMREL=cr0;curMesh=null}}
{const o=draw3D;draw3D=function(){const r=o.apply(this,arguments);try{if(LR&&W&&G)lrDrawRoom()}catch(e){lrErr(e)}return r}}
// ---- the control room's map: one system from above. Its gates, rocks, planet, station, outpost and your Lair; the ships
// there now (a loaded system) and every tracked ship there off-screen (capitals, convoys, scouts, raids)
function lrTraffic(sid){const o=[],w=WORLDS[sid];if(w)for(const e of w.ents){if(e.type!=='ship'||!e.alive||e.role==='limpet'||e.role==='drone')continue;o.push({x:e.x,z:e.z,side:e.side,me:!!(e.isPlayer||e.rp),big:e.role==='frigate'||(e.st&&e.st.radius>60),name:e.tok&&e.tok.name||(e.isPlayer||e.rp?e.pname||'pilot':''),live:1,vx:e.vx||0,vz:e.vz||0,th:sxThreat(e)})}
  for(const[arr,big,r]of[['frigates',1,1100],['traders',0,1700],['scouts',0,2200],['raids',0,1400]])for(const t of S[arr]||[]){if(t.sector!==sid||(w&&t.live))continue;const h=prHash(arr+':'+(t.id||t.name||o.length)),a=(h%6283)/1000+S.T*.004*(1+(h>>8)%3),rr=r*(.7+((h>>12)%60)/100);
    o.push({x:Math.cos(a)*rr,z:Math.sin(a)*rr,side:t.side||t.att||'neutral',mine:fMine(t),big:!!big,name:big?t.name||'':'',th:sxThreat(t),kind:arr})}
  return o}
function lrMapDraw(H){const sid=H.sel,cv=H.mapCv||(H.mapCv=document.createElement('canvas')),N=LRM.map;if(cv.width!==N){cv.width=N;cv.height=N}const c=cv.getContext('2d'),s=S.sectors[sid],w=WORLDS[sid],SF='"Saira Semi Condensed",sans-serif';
  c.fillStyle='#04070d';c.fillRect(0,0,N,N);let R=2600;for(const g of GATES[sid]||[])R=Math.max(R,hyp(g.x,g.z)+500);const k=(N/2-22)/R,X=x=>N/2+x*k,Y=z=>N/2+z*k;
  c.strokeStyle='rgba(60,90,130,.45)';c.lineWidth=1;for(const r of[.25,.5,.75,1]){c.beginPath();c.arc(N/2,N/2,(N/2-22)*r,0,TAU);c.stroke()}c.beginPath();c.moveTo(N/2,10);c.lineTo(N/2,N-10);c.moveTo(10,N/2);c.lineTo(N-10,N/2);c.stroke();
  {const a=(S.T*.5)%TAU;c.strokeStyle='rgba(110,190,255,.22)';c.beginPath();c.moveTo(N/2,N/2);c.lineTo(N/2+Math.cos(a)*(N/2-22),N/2+Math.sin(a)*(N/2-22));c.stroke()}
  for(const a of s.ast||[]){c.fillStyle=a.rift?'#ff4fc8':'rgba(170,160,140,.6)';const r=Math.max(1.5,astR(a)*k*1.3);c.fillRect(X(a.x)-r/2,Y(a.z)-r/2,r,r)}
  c.font=`600 17px ${SF}`;c.textAlign='left';
  for(const g of GATES[sid]||[]){const dn=S.gateDown&&S.gateDown[gateKey(sid,g.to)];c.strokeStyle=dn?'#7f5a5a':'#6fb7ff';c.lineWidth=1.5;c.strokeRect(X(g.x)-5,Y(g.z)-5,10,10);c.fillStyle=dn?'#a07a7a':'#9fd0ff';const nm=DEF[g.to]?DEF[g.to].name:'';c.textAlign=X(g.x)>N*.7?'right':'left';c.fillText(nm,X(g.x)+(X(g.x)>N*.7?-9:9),Y(g.z)+4)}
  c.textAlign='left';
  if(PLANETS[sid]){const p=PLANETS[sid],n=(S.cols||[]).filter(q=>q.sid===sid).length;c.fillStyle='rgba(90,130,170,.35)';c.beginPath();c.arc(46,N-46,26,0,TAU);c.fill();c.strokeStyle='#8fb8dd';c.beginPath();c.arc(46,N-46,26,0,TAU);c.stroke();c.fillStyle='#cfe3ff';c.fillText(`${p.name} · ${p.type}${n?` · ${n} colon${n===1?'y':'ies'}`:''}`,80,N-40);c.fillStyle='rgba(180,200,225,.7)';c.font=`500 14px ${SF}`;c.fillText('below the lanes',80,N-24);c.font=`600 17px ${SF}`}
  const R0=S.stations[sid];if(R0){c.fillStyle=sideCol(R0.owner==='player'?'player':R0.owner);c.beginPath();c.arc(X(R0.x),Y(R0.z),7,0,TAU);c.fill();c.fillStyle='#ece4cf';c.fillText(R0.name,X(R0.x)+11,Y(R0.z)+4)}
  for(const id in S.outposts||{}){const o=S.outposts[id];if(o.sector!==sid)continue;const E=w&&w.outpostEnt,ox=E?E.x:-1500,oz=E?E.z:900;c.strokeStyle=sideCol(o.owner||'neutral');c.lineWidth=2;c.beginPath();c.moveTo(X(ox),Y(oz)-7);c.lineTo(X(ox)+7,Y(oz)+5);c.lineTo(X(ox)-7,Y(oz)+5);c.closePath();c.stroke();c.fillStyle='#cfd6e4';c.fillText(o.name,X(ox)+11,Y(oz)+4)}
  for(const L of S.lairs||[])if(L.sid===sid&&L.hull>0&&L.pid===pkeyOf(S.player)){c.strokeStyle=PLAYER_COL;c.lineWidth=2;c.beginPath();c.arc(X(L.x),Y(L.z),6,0,TAU);c.stroke();c.beginPath();c.arc(X(L.x),Y(L.z),11+2*Math.sin(S.T*3),0,TAU);c.globalAlpha=.4;c.stroke();c.globalAlpha=1;c.fillStyle=PLAYER_COL;c.fillText(L===H.L?'THIS LAIR':'YOUR LAIR',X(L.x)+14,Y(L.z)+4)}
  const T=lrTraffic(sid);let th=0;c.font=`500 14px ${SF}`;
  for(const e of T){const x=X(e.x),y=Y(e.z),col=e.me?'#ffffff':e.mine?PLAYER_COL:sideCol(e.side);if(e.th)th++;c.fillStyle=col;c.beginPath();c.arc(x,y,e.big?4.5:2.6,0,TAU);c.fill();
    if(e.live&&(e.vx||e.vz)){const l=hyp(e.vx,e.vz)||1;c.strokeStyle=col;c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+e.vx/l*9,y+e.vz/l*9);c.stroke()}
    if(e.th){c.strokeStyle='#ff5d4f';c.lineWidth=1;c.beginPath();c.arc(x,y,e.big?8:6,0,TAU);c.stroke()}if(e.name){c.fillStyle='rgba(230,235,245,.85)';c.fillText(e.name,x+7,y-5)}}
  H.mapInfo={n:T.length,th,live:!!w,sid}}
// ---- the overlay: writing on the screens, names where things stand, the prompt
function lrProj(H,x,y,z,o){qRot(H.q,x,y,z,_lrv);const dx=H.O.x+_lrv.x-cam.x,dy=H.O.y+_lrv.y-cam.y,dz=H.O.z+_lrv.z-cam.z;qRot(cam.q,1,0,0,_lrP2);const rx=-(dx*_lrP2.x+dy*_lrP2.y+dz*_lrP2.z);qRot(cam.q,0,1,0,_lrP2);const uy=dx*_lrP2.x+dy*_lrP2.y+dz*_lrP2.z;qRot(cam.q,0,0,1,_lrP2);const fz=dx*_lrP2.x+dy*_lrP2.y+dz*_lrP2.z;
  const f=1/Math.tan(cam.fov*Math.PI/360);o.behind=fz<.15;o.d=hyp(dx,dy,dz);const w=Math.max(fz,.15);o.x=(rx*f/(VW/VH)/w+1)/2*VW;o.y=(1-uy*f/w)/2*VH;return o}
// a flat screen in the room: a (top left), b (top right), c (bottom left) as the reader sees them; fn draws on it in w by h
// (5 Dec 2026, user: "the live map changes angle when the player moves") a screen used to be laid on with one affine map of
// its three corners, so its picture slid against its frame as you moved. It is drawn once into its own canvas and laid on in
// tiles, each from its own projected corners, so it sits in true perspective and stays put on its wall
const LR_SCV={};
function lrScreen(H,a,b,c0,w,h,fn){const A=lrProj(H,a[0],a[1],a[2],{}),B=lrProj(H,b[0],b[1],b[2],{}),C=lrProj(H,c0[0],c0[1],c0[2],{}),D=lrProj(H,b[0]+c0[0]-a[0],b[1]+c0[1]-a[1],b[2]+c0[2]-a[2],{});
  if((A.behind&&B.behind&&C.behind&&D.behind)||Math.min(A.d,B.d,C.d,D.d)>90)return false;const k=w+'x'+h;let cv=LR_SCV[k];if(!cv){cv=LR_SCV[k]=document.createElement('canvas');cv.width=w;cv.height=h}
  // facing: the reader's side of the screen (a to b runs left to right, a to c top to bottom)
  {const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c0[0]-a[0],vy=c0[1]-a[1],vz=c0[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;qRot(H.q,nx,ny,nz,_lrv);const e=lrEye(H,_lrP);qRot(H.q,a[0]-e.x,a[1]-e.y,a[2]-e.z,_lrP2);if(_lrv.x*_lrP2.x+_lrv.y*_lrP2.y+_lrv.z*_lrP2.z<=0)return false}
  const c2=cv.getContext('2d');c2.setTransform(1,0,0,1,0,0);c2.clearRect(0,0,w,h);try{fn(c2,w,h)}catch(e){lrErr(e)}
  const NX=Math.max(4,Math.min(12,Math.round(w/90))),NY=Math.max(3,Math.min(10,Math.round(h/90))),P=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const u=i/NX,v=j/NY;P.push(lrProj(H,a[0]+(b[0]-a[0])*u+(c0[0]-a[0])*v,a[1]+(b[1]-a[1])*u+(c0[1]-a[1])*v,a[2]+(b[2]-a[2])*u+(c0[2]-a[2])*v,{}))}
  const c=octx,cw=w/NX,ch=h/NY;c.save();for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const p0=P[j*(NX+1)+i],p1=P[j*(NX+1)+i+1],p2=P[(j+1)*(NX+1)+i],p3=P[(j+1)*(NX+1)+i+1];if(p0.behind||p1.behind||p2.behind||p3.behind)continue;
      c.setTransform(DPR*(p1.x-p0.x)/cw,DPR*(p1.y-p0.y)/cw,DPR*(p2.x-p0.x)/ch,DPR*(p2.y-p0.y)/ch,DPR*p0.x,DPR*p0.y);c.drawImage(cv,i*cw,j*ch,cw,ch,0,0,cw+.8,ch+.8)}
  c.restore();return true}
function lrHeatLine(P){try{return htHeatLine(P)}catch(e){return''}}
function lrOverlay(){if(LR.site){LR.site.overlay(LR);return}const H=LR,c=octx,P=S.player,p=W.player,Pl=H.Pl,L=H.L,F=Pl.F,o={x:0,y:0,d:0,behind:false},SF='"Saira Semi Condensed",sans-serif';c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,VW,VH);
  if(H.flash>0){c.fillStyle=`rgba(225,232,255,${.35*clamp(H.flash/.3,0,1)})`;c.fillRect(0,0,VW,VH)}
  const walk=H.mode==='walk'&&!H.panel;
  // the status board by the terminal: your ship, as it stands (repairs and rearming are done on docking)
  if(p&&H.room==='hangar'&&H.y<1&&!H.panel){const t=Pl.term,z=t.z-.84;lrScreen(H,[t.x+1.5,2.98,z],[t.x+4.3,2.98,z],[t.x+1.5,1.33,z],560,330,(c,w,h)=>{const R=htShipLines(P,p);c.textAlign='left';c.fillStyle='#bfe9ff';c.font=`700 30px ${SF}`;c.fillText(R.nm.toUpperCase().slice(0,30),18,40);
      c.font=`500 19px ${SF}`;c.fillStyle='rgba(190,215,235,.85)';c.fillText(`IN THE BAY · REPAIRED AND REARMED ON DOCKING`,18,68);
      R.rows.forEach((r,i)=>{const y=112+i*38;c.font=`600 21px ${SF}`;c.fillStyle='rgba(200,220,240,.9)';c.fillText(r[0],18,y);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(120,y-17,210,18);c.fillStyle=r[3];c.fillRect(120,y-17,210*r[1]/100,18);c.fillStyle='rgba(225,235,245,.95)';c.fillText(`${r[1]}%  ${r[2]}`,344,y)});
      c.font=`500 19px ${SF}`;c.fillStyle='rgba(160,200,220,.85)';c.fillText(`Stash ${invMass(L.stash)} / ${lairStash(L)} t · ${lrHeatLine(P)}`,18,270);c.fillText('Umbilicals: fuel ✓ coolant ✓ data ✓',18,298)})}
  // the big map in the control room
  if(H.room==='ctl'&&H.panel!=='dock'&&H.panel!=='co'&&H.panel!=='news'){if(W.t-H.mapT>.5||W.t<H.mapT){H.mapT=W.t;try{lrMapDraw(H)}catch(e){lrErr(e)}}
    const q=Pl.mapQ,ww=(q.x1-q.x0),hh=q.y1-q.y0,pw=Math.round(560*ww/hh);lrScreen(H,[q.x0,q.y1,q.z],[q.x1,q.y1,q.z],[q.x0,q.y0,q.z],pw,560,(c,w,h)=>{if(H.mapCv)c.drawImage(H.mapCv,0,0,h,h);const I=H.mapInfo||{},x=h+18;c.textAlign='left';
      c.fillStyle='#ece4cf';c.font=`700 42px ${SF}`;c.fillText(DEF[H.sel].name.toUpperCase().slice(0,22),x,52);c.font=`500 26px ${SF}`;c.fillStyle='#9fb4cf';c.fillText(H.sel===L.sid?'this Lair\'s system':'one jump away',x,88);
      c.fillStyle=I.live?'#7fe3a0':'#f0b24a';c.fillText(I.live?'● LIVE':'● TRACKED',x,130);c.fillStyle='#cfd6e4';c.fillText(`${I.n||0} ship${I.n===1?'':'s'}`,x+190,130);c.fillStyle=I.th?'#ff8f6b':'#8c93a3';c.fillText(`${I.th||0} threat${I.th===1?'':'s'}`,x+310,130);
      c.fillStyle='#9fb4cf';c.font=`600 22px ${SF}`;c.fillText(Pl.two?'NEIGHBOURS · AT THE MAP TABLE':'NEIGHBOURS · NEEDS LEVEL 2',x,196);c.font=`500 26px ${SF}`;
      (NEIGH[L.sid]||[]).slice(0,9).forEach((s,i)=>{const y=236+i*36;c.fillStyle=H.sel===s?'#f0b24a':Pl.two?'#cfd6e4':'#6b7385';c.fillText(`${H.sel===s?'▸ ':''}${DEF[s].name}`,x,y);if(Pl.two){c.textAlign='right';c.fillText(String(lrTraffic(s).length),w-14,y);c.textAlign='left'}})})}
  if(H.room==='bed'&&H.panel!=='dock'&&H.panel!=='co'&&H.panel!=='news'){const q=Pl.newsQ;lrScreen(H,[q.x0,q.y1,q.z],[q.x1,q.y1,q.z],[q.x0,q.y0,q.z],760,316,(c,w,h)=>lrNewsScreen(c,w,h,SF))}
  c.setTransform(DPR,0,0,DPR,0,0);c.textAlign='center';
  // the bunk room's plaques: one per crew you employ at your depots
  if(Pl.two&&H.room==='bunk'&&walk){let cr=[];try{cr=lrOwner(L)?lairCrews(P):[]}catch(e){}Pl.bunks.forEach((b,i)=>{const q=lrProj(H,b.x-b.sx*1.05,b.y+.55,b.z,o);if(q.behind||q.d>9)return;const m=cr[i];c.font=`700 12px ${SF}`;c.fillStyle=m?'#f0d28c':'rgba(160,168,182,.7)';c.fillText(m?String(m.name||'Crew').toUpperCase():'EMPTY BUNK',q.x,q.y);
      if(m){c.font=`500 11px ${SF}`;c.fillStyle='rgba(215,222,235,.9)';let hn=m.cls;try{hn=hullName(P.faction,m.cls)||CLASSES[m.cls].name}catch(e){}c.fillText(`${hn} · ${m.job||'idle'} · ${m.at}`,q.x,q.y+14)}})
    const q=lrProj(H,0,3.6,-Pl.D-Pl.bunkD+.5,o);if(typeof iwBoard==='function'&&IW_ART.on){iwBoard(H,0,3.6,-Pl.D-Pl.bunkD+.1,0,1,`Crew quarters · ${cr.length} on the roll`,'',{});c.setTransform(DPR,0,0,DPR,0,0);c.textAlign='center'}else if(!q.behind&&q.d<14){c.font=`700 12px ${SF}`;c.fillStyle='rgba(240,210,140,.9)';c.fillText(`CREW QUARTERS · ${cr.length} ON THE ROLL`,q.x,q.y)}}
  // signs over the berths
  if(walk&&H.room==='hangar'){const sg=(sp,h,a,b,col)=>{const q=lrProj(H,sp.x,(h?h.top:2.2)+1.6,sp.z,o);if(q.behind||q.d>70||q.d<5)return;c.font=`700 13px ${SF}`;c.fillStyle=col;c.fillText(a,q.x,q.y);c.font=`500 11px ${SF}`;c.fillStyle='rgba(200,210,225,.75)';c.fillText(b,q.x,q.y+14)};
    let nm='';try{nm=`${hullName(P.faction,P.cls)} · ${CLASSES[P.cls].name}`}catch(e){nm=String(P.cls)}sg(Pl.ship,H.me,nm.toUpperCase(),'your ship','#bfe9ff');
    if(Pl.berth){const R=lrOwner(L)?lairBerthRec(L):null;let bn='';try{if(R)bn=`${hullName(P.faction,R.cls)} · ${CLASSES[R.cls].name}`}catch(e){bn=R?String(R.cls):''}
      sg(Pl.berth,H.bs,R?bn.toUpperCase():lrOwner(L)&&L.berthIn?'ON ITS WAY':'EMPTY BERTH',R?'berthed':lrOwner(L)&&L.berthIn?`arrives in about ${Math.max(1,Math.ceil((L.berthIn.eta-S.T)/60))} min`:'the second berth',R?'#bfe9ff':'rgba(200,208,222,.8)')}}
  // stations
  const near=lrNear();if(walk){for(const s of H.st||[]){if(Math.abs(s.y-H.y)>2.6)continue;if((s.y>1)!==(H.y>2.5)&&H.room!=='hangar')continue;const q=lrProj(H,s.a?s.a[0]:s.x,s.y+(s.id==='bed'?1.3:s.ly||2.25)-.06,s.a?s.a[1]:s.z,o);if(q.behind||q.d>(s.y>1||H.room==='bunk'?12:46))continue;const on=near===s;c.font=`700 ${on?15:13}px ${SF}`;c.fillStyle=on?'#ffd27a':s.shut?'rgba(170,176,190,.6)':'rgba(235,245,255,.95)';c.fillText((s.label||s.name).toUpperCase(),q.x,q.y);c.font=`500 11px ${SF}`;c.fillStyle='rgba(200,210,225,.7)';c.fillText(s.sub,q.x,q.y+14)}
    const S0=Pl.stair,up=H.y>2.5,q=lrProj(H,S0.x1-.6,(up?F:0)+2.2,up?S0.top+.4:S0.foot-.4,o);if(!q.behind&&q.d<40&&(H.room==='hangar'||H.room==='gallery')){c.font=`600 11px ${SF}`;c.fillStyle='rgba(200,210,225,.6)';c.fillText(up?'STAIRS DOWN · THE DECK':'STAIRS · CONTROL ROOM',q.x,q.y)}
    const dr=(x,y,z,t)=>{if(typeof iwBoard==='function'&&IW_ART.on){iwBoard(H,x,y,z,0,0,t,'',{max:2.2});c.setTransform(DPR,0,0,DPR,0,0);c.textAlign='center';return}const q=lrProj(H,x,y,z,o);if(!q.behind&&q.d<30&&q.d>1.5){c.font=`600 11px ${SF}`;c.fillStyle='rgba(200,210,225,.6)';c.fillText(t,q.x,q.y)}};
    if(H.room==='gallery')dr(0,F+2.95,-Pl.D,'CONTROL ROOM');if(H.room==='ctl'){dr(3,F+2.65,Pl.zc1+.1,'QUARTERS');dr(0,F+2.65,Pl.zc0-.1,'THE BAY')}if(H.room==='bed')dr(3,F+2.65,Pl.zb1-.1,'CONTROL ROOM');
    if(Pl.two&&H.room==='hangar'&&H.y<1)dr(0,3.05,-Pl.D,'CREW BUNK ROOM');if(H.room==='bunk')dr(0,2.75,Pl.zc0-.1,'THE BAY')}
  if(!H.panel){c.fillStyle='rgba(240,240,240,.75)';c.fillRect(VW/2-1.5,VH/2-1.5,3,3)}
  // the top line and the prompt
  const RN={hangar:'the bay',gallery:'the gallery',ctl:'control room',bed:'quarters',bunk:'crew bunk room'};c.font=`600 13px ${SF}`;c.fillStyle='rgba(236,228,207,.92)';
  c.fillText(`${lrOwner(L)?'Your Lair':'A Lair'} · ${DEF[L.sid].name} · level ${H.lv} · ${RN[H.room]||''}`,VW/2,28);
  if(H.panel)return;c.fillStyle='#f0b24a';let pr;
  if(H.mode==='lie')pr='F — get up';
  else pr=near?(near.shut?`${near.name}: the Lair owner's to use`:`F — ${({ramp:'the boarding steps: back to the dock screen',term:'use the terminal (layout and fit)',cargo:'open the cargo area (hold and stash)',scrub:'use the scrub-tags bench',berth:'use the berth\'s terminal',shop:'use the workshop (fabricate)',map:'use the map table',up:'use the Lair console',bed:'lie down on the bed',con:'use the console (the Company screen)',news:'read the news'})[near.id]||'use the kiosk: every screen of the Lair'}`):'W A S D walk (Shift runs) · the mouse looks (click captures it, Esc frees it) · F uses what you stand at · Q the dock menu · ☰ every screen here';
  c.fillText(pr,VW/2,VH*.84);c.font=`500 12px ${SF}`;c.fillStyle='rgba(207,214,228,.85)';
  if(H.mode==='lie')c.fillText(`Resting · ${NET.on?'':`the galaxy's clock ×${LRM.warp} · `}lying low ×${LAIR_B.cool}, the bed ×${LRM.cool} again · ${lrHeatLine(P)} · rested ${fmtT(Math.max(0,S.T-(H.lieT||S.T)))}`,VW/2,VH*.84+18);
  else c.fillText(`${fmt(P.credits)} cr · hold ${invMass(P.cargo)}/${p?p.st.cargo:0} t · stash ${invMass(L.stash)}/${lairStash(L)} t · ${lrHeatLine(P)}`,VW/2,VH*.84+18)}
{const o=drawOverlay;drawOverlay=function(){const H=LR;if(!H||!W||!S||!S.player)return o.apply(this,arguments);try{const h=$('hud');if(h&&!h.classList.contains('htroom'))h.classList.add('htroom')}catch(e){}try{lrOverlay()}catch(e){lrErr(e)}}}
// ---- the dock: "Walk the Lair" on the Overview at your Lair; a way back to your feet while a station has the dock open
function lrCardHtml(L,vis){const two=(L.lvl||1)>=2;if(vis)return`<div class="rcard" style="margin-top:12px"><div class="rt"><span>The Lair · on foot</span><span class="rv">visiting</span></div><div class="note" style="margin:0">You are a visitor here: your ship is repaired and can rearm. Step off onto the bay deck and walk the Lair: the control room's map, the quarters' bed and console are open to you; the stash, the scrub-tags bench, the berth, the workshop and the Lair console are its owner's.</div><div class="act"><button class="btn pri" type="button" data-act="lairwalk">Walk around</button></div></div>`;return`<div class="rcard" style="margin-top:12px"><div class="rt"><span>The Lair · on foot</span><span class="rv">level ${L.lvl||1}</span></div><div class="note" style="margin:0">Step off your ship onto the bay deck: the cargo area and the scrub-tags bench, the terminal for your ship's fit${two?', the second berth, the workshop and forge, the crew bunk room':''}, and up the stairs the control room with its live map and your quarters. The boarding steps bring you back here.</div><div class="act"><button class="btn pri" type="button" data-act="lairwalk">Walk around</button></div></div>`}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(c&&(c.lairRec||c.lairVisit)&&!LR&&lrOpenOK()&&P===S.player&&!(CTX&&CTX!==NET.me))h+=lrCardHtml(c.lairRec||c.lairVisit,!c.lairRec)}catch(e){lrErr(e)}return h}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='lairwalk'){dockErr='';let m='';try{m=lrEnter()}catch(e){lrErr(e);LR=null;m='The Lair\'s deck is closed just now.'}if(m){dockErr=m;try{renderDock()}catch(e){}}return}
  if(act==='lrback'){if(LR)lrPanel(null);return}return o.apply(this,arguments)},'679_lairroom');}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(LR&&LR.panel==='dock'){const t=$('dTabs');if(t&&!t.querySelector('[data-act="lrback"]'))t.insertAdjacentHTML('afterbegin','<div class="act" style="margin:0 0 8px"><button class="btn pri sm" type="button" data-act="lrback">◀ Back on foot <kbd>Esc</kbd></button></div>')}}catch(e){lrErr(e)}return r},'679_lairroom');}
// ---- guests: lying down tells the host, which cools that pilot's heat faster (scanStep above)
let lrRestSent=false;
function lrRestSync(){if(!NET.cl)return;const on=lrResting();if(on!==lrRestSent){lrRestSent=on;netSend({t:'lrrest',on:on?1:0})}}
{const o=lrTick;lrTick=function(dt){const r=o.apply(this,arguments);try{lrRestSync()}catch(e){lrErr(e)}return r}}
{const o=lrLeave;lrLeave=function(){const r=o.apply(this,arguments);try{lrRestSync()}catch(e){lrErr(e)}return r}}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='lrrest'){const c=MP.cl[L.peer],P=c&&S&&S.pilots[c.pid];if(P)P.lrRest=m.on&&(P.docked==='lair'||P.docked==='station')?1:0;return}return o.apply(this,arguments)}}
{const o=hUndock;hUndock=function(pid,m){const P=S.pilots[pid];if(P)P.lrRest=0;return o.apply(this,arguments)}}

// ---------------------------------------------------------------------------------------------------------------------------
// Visiting (4 Dec 2026, user: co-op guests "dock at and walk the host's Lair (seeing only their own ship)"). In a multiplayer
// session any pilot can dock at any other pilot's Lair in the session (the host's, or another guest's; the host at a guest's):
// every pilot sees the others' Lairs (in their owners' company colours), E docks within 260 m as at your own, and the host
// checks a guest's docking as it does at the guest's own Lair. A visitor's dock has no stash, workshop or shipyard: its hull
// is repaired on docking and it can rearm (LV_OK: the only dock actions a visitor may take; everything else, on the dock or
// through the Company screen, is refused, so nothing of the owner's can be moved, upgraded, swapped or converted). The walk
// is the one above with lrOwner false: the visitor's own ship in the bay, an empty second cradle, the owner's stations shut.
// A visitor is put back in space when the Lair goes (destroyed, or raised to a Depot).
const LV_OK=new Set(['rearm','repair']),LV_NONE=Object.freeze({});
function lvName(pid){try{const r=(MP.roster||[]).find(x=>x[0]===pid);if(r&&r[1])return r[1];const O=lairOwner({pid});if(O&&O.name)return O.name}catch(e){}return'another pilot'}
// the Lair P is docked at when it is not P's own (P is the pilot the code is running for: S.player)
function lvVisit(P){if(!P||P.docked!=='lair'||!S||S.unb)return null;const L=(S.lairs||[]).find(x=>x.id===P.lairId);return L&&L.pid!==pkeyOf(P)?L:null}
function lvLost(P){return!!(P&&P.docked==='lair'&&S&&!S.unb&&P.lairId!=null&&!(S.lairs||[]).some(x=>x.id===P.lairId&&x.hull>0))}
function lvOther(){if(!NET.on||!W||!S||S.unb||S.training)return null;const p=W.player,k=curPid()||'me';if(!p)return null;let best=null,bd=260;for(const L of S.lairs||[]){if(L.sid!==W.sid||!(L.hull>0)||L.pid===k||L.build>S.T)continue;const d=d3(L,p);if(d<bd){bd=d;best=L}}return best}
{const o=lairNear;lairNear=function(){return o.apply(this,arguments)||lvOther()}}
// a guest's copy of a Lair is a new object after every sync: the slide into the bay keeps hold of it by its id
{const o=lairInUpdate;lairInUpdate=function(dt){try{const D=W.lairIn;if(D&&D.L&&!(S.lairs||[]).includes(D.L)){const L=(S.lairs||[]).find(x=>x.id===D.L.id);if(L)D.L=L}}catch(e){}return o.apply(this,arguments)}}
{const o=lairDock;lairDock=function(L){if(!L||S.unb||L.pid===(curPid()||'me'))return o.apply(this,arguments);const P=S.player,p=W.player;try{SFX.lair()}catch(e){}if(p.stealth){p.stealth=false;p.masked=false;p.maskR=0}if(p.landed)p.landed=null;try{recallPlayerDrones()}catch(e){}W.tgt=null;
  p.x=L.x;p.y=L.y;p.z=L.z;p.vx=p.vy=p.vz=0;P.docked='lair';P.lairId=L.id;if(NET.cl)netSend({t:'dock',d:'lair',id:L.id,x:L.x,y:L.y,z:L.z});p.hull=p.st.hull;p.shield=p.st.sCap;   /* the host repairs a guest as it accepts the docking (hDock below) */
  openDock('home');feed(`Docked at ${lvName(L.pid)}'s Lair as a visitor: repaired.`,'good')}}
// the others' Lairs, drawn as your own is (of the one you are walking, only what stands outside its mouth)
{const o=lairDrawB;lairDrawB=function(){const r=o.apply(this,arguments);try{if(NET.on&&S&&!S.unb&&bmReady()){const k=curPid()||'me';for(const L of S.lairs||[]){if(L.sid!==W.sid||!(L.hull>0)||L.pid===k||!inView(L.x,L.y,L.z,140))continue;
      qAxis(.2,1,.1,.6,_xq);qNorm(_xq);mModel(MM,L.x,L.y,L.z,_xq,1,1,1);let m;LR_OUT=LR&&LR.lid===L.id&&LR.bay?1:0;try{m=bmLair(L.lvl||1,'co:'+coCol(L.pid))}finally{LR_OUT=0}drawMesh(m,MM);lairBayFx(L,_xq);sprite(L.x,L.y+100,L.z,10+3*Math.sin(W.t*3),L.build>S.T?[.9,.6,.3]:[.85,.8,.55],.6)}}}catch(e){lrErr(e)}return r}}
// the visitor's dock: no stash, no workshop; the dock's own actions are held to LV_OK
{const o=dockCtx;dockCtx=function(){const c=o.apply(this,arguments);try{if(c&&c.kind==='lair'&&S&&!S.unb){const P=S.player,L=lvVisit(P);if(L||lvLost(P)){c.name=L?`${lvName(L.pid)}'s Lair`:'Lair';c.sub=L?`Visiting · level ${L.lvl||1} · ${DEF[L.sid].name} · repairs and rearming`:'This Lair is gone: launch';
      c.owner='player';c.storage=LV_NONE;c.storageName='Lair stash';c.fab=false;c.forge=false;c.fee=false;c.works=false;c.hulls=false;delete c.lairRec;c.visitor=true;if(L)c.lairVisit=L}}}catch(e){lrErr(e)}return c}}
{DOCK_ACT.on(null,o=>function(act,arg){const P=S&&S.player;if(P&&(lvVisit(P)||lvLost(P))&&!LV_OK.has(act)){dockErr='That is the Lair owner\'s: a visitor can repair and rearm here.';return}return o.apply(this,arguments)},'679_lairroom');}
{const o=dockTabsX;dockTabsX=function(tabs,c,P){const r=o.apply(this,arguments);try{if(c&&c.visitor)for(let i=tabs.length-1;i>=0;i--)if(['fab','storage','ship','bmjobs','bmk','refit','works'].includes(tabs[i][0]))tabs.splice(i,1)}catch(e){}return r}}
// host: a guest docking at another pilot's Lair; its dock actions; visitors put out when the Lair goes
{const o=hDock;hDock=function(c,m){if(!(m&&m.d==='lair')||S.unb)return o.apply(this,arguments);const pid=c.pid,P=S.pilots[pid],L=(S.lairs||[]).find(x=>x.id===+m.id);if(!P||!L||L.pid===pid)return o.apply(this,arguments);
  const e=MP.rp[pid];let ok=!!e&&L.sid===P.sector&&L.hull>0&&!(L.build>S.T);
  if(ok){if(isFinite(+m.x)&&isFinite(+m.y)&&isFinite(+m.z)&&hyp(e.x-m.x,e.y-m.y,e.z-m.z)<2500){e.x=+m.x;e.y=+m.y;e.z=+m.z}ok=d3(L,e)<320}
  if(!ok){send(c.L,{t:'nodock'});return}
  despawnRP(pid,true);P.docked='lair';P.lairId=L.id;P.vx=P.vy=P.vz=0;P.limpetUsed=false;delete MP.inp[pid];if(MP.hook)delete MP.hook[pid];
  try{const st=fitStats(P);P.hull=st.hull;P.shield=st.sCap}catch(x){}
  try{if(P.convoy&&P.sector===P.convoy.dest)runAs(pid,()=>convoyEnd(true))}catch(x){}netRoster();try{sendPR(c,false,true)}catch(x){}}}
{const o=hostRecv;hostRecv=function(L,m){try{if(m&&m.t==='act'&&S&&!S.unb){const c=MP.cl[L.peer],pid=c&&c.pid,P=pid&&S.pilots[pid];if(P&&P.docked==='lair'&&runAs(pid,()=>!!lvVisit(S.player))){
      let err='';if(!LV_OK.has(String(m.act)))err='That is the Lair owner\'s: a visitor can repair and rearm here.';else try{err=runAs(pid,()=>{dockErr='';dockAction(String(m.act),String(m.arg||''));return dockErr})}catch(x){err='That did not work.'}
      send(L,{t:'actr',err});sendPR(c,false,true);send(L,syncMsg(c));return}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
function lvSweep(){if(!S||S.unb||NET.cl)return;
  if(NET.host&&S.pilots)for(const pid in S.pilots){const P=S.pilots[pid];if(!P||P.docked!=='lair')continue;if(!runAs(pid,()=>lvLost(S.player)))continue;P.docked=null;P.lairId=null;P.lrRest=0;try{spawnRP(pid)}catch(e){}const c=readyCl().find(x=>x.pid===pid);if(c){send(c.L,{t:'kick'});sendPR(c,false,true)}netRoster()}
  const P=S.player;if(P&&W&&W.player&&lvLost(P)){try{undock();flash('The Lair is gone: you are back in space.',true)}catch(e){lrErr(e)}}}
{const o=scanStep;scanStep=function(dt){const r=o.apply(this,arguments);try{lvSweep()}catch(e){lrErr(e)}return r}}

// ---------------------------------------------------------------------------------------------------------------------------
// Flying in through the mouth (5 Dec 2026, user: a hull flying into a Lair must not pass through the rock). Docking used to
// slide the ship straight from wherever it was to the Lair's centre, through the rock. Now it flies the bay's axis: clear of
// the rock if it starts beside or behind it, to a point in front of the mouth, then nose-first along the deck into the hangar
// (as far in as the hangar is deep: a hull longer than the hangar goes out of sight with its stern still in the door).
// Launching puts it back in front of the mouth, heading out. The Unbound's Lairs of the first game keep the old slide.
function lrAxisPath(L,p,ox,oy,oz){const lv=(L.lvl||1)>=2?2:1,fr=lrFrame(L,lv);if(!fr.bay)return null;const B=MDL.i['by_lair'+lv].bay,K=BM.K.lair,h=lrMine()||{y:6,hl:p.st.radius*1.25,hw:p.st.radius*1.25},dep=(B.dp||1.3)*K;
  const qi={x:-fr.q.x,y:-fr.q.y,z:-fr.q.z,w:fr.q.w},s={x:0,y:0,z:0};qRot(qi,ox-fr.O.x,oy-fr.O.y,oz-fr.O.z,s);
  const az=h.hl+40,zr=Math.min(h.hl+5,Math.max(dep-h.hl-3,dep*.5)),pts=[[s.x,s.y,s.z]];
  if(s.z<az-1){const Rc=115+Math.max(h.hw,h.hl)*.6;let dx=s.x,dy=s.y-h.y,rl=Math.hypot(dx,dy);if(L.surf&&dy<0){dy=Math.abs(dy)+1;rl=Math.hypot(dx,dy)}if(rl<1){dx=1;dy=0;rl=1}
    const k=Math.max(1,Rc/rl),x1=dx*k,y1=h.y+dy*k;if(k>1.001)pts.push([x1,y1,s.z]);pts.push([x1,y1,az])}
  pts.push([0,h.y,az]);pts.push([0,h.y,-zr]);
  const W3=pts.map(a=>{const v={x:0,y:0,z:0};qRot(fr.q,a[0],a[1],a[2],v);return{x:fr.O.x+v.x,y:fr.O.y+v.y,z:fr.O.z+v.z}}),seg=[];let T=0;
  for(let i=1;i<W3.length;i++){const d=d3(W3[i-1],W3[i]),last=i===W3.length-1,dur=Math.max(last?1.2:.45,d/(last?75:170));seg.push({a:W3[i-1],b:W3[i],t0:T,dur,last});T+=dur}
  const n={x:0,y:0,z:0},u={x:0,y:0,z:0};qRot(fr.q,0,0,-1,n);qRot(fr.q,0,1,0,u);return{seg,T,qIn:qLook(n.x,n.y,n.z,u.x,u.y,u.z,q0())}}
{const o=lairInUpdate;lairInUpdate=function(dt){const D=W.lairIn,p=W.player;if(D&&D.L&&!(S.lairs||[]).includes(D.L)){const L2=(S.lairs||[]).find(x=>x.id===D.L.id);if(L2)D.L=L2}const L=D&&D.L;if(!L||S.unb||!bmReady())return o.apply(this,arguments);
  if(W.dead||!p.alive||!(L.hull>0)||!(S.lairs||[]).includes(L)){W.lairIn=null;return}
  try{if(!D.path)D.path=lrAxisPath(L,p,D.ox,D.oy,D.oz)}catch(e){lrErr(e);D.path=null}if(!D.path)return o.apply(this,arguments);
  D.t+=dt;const P=D.path,sm=k=>k*k*(3-2*k);let g=P.seg[P.seg.length-1];for(const q of P.seg)if(D.t<q.t0+q.dur){g=q;break}
  const k=sm(clamp((D.t-g.t0)/g.dur,0,1));p.x=g.a.x+(g.b.x-g.a.x)*k;p.y=g.a.y+(g.b.y-g.a.y)*k;p.z=g.a.z+(g.b.z-g.a.z)*k;p.vx=p.vy=p.vz=0;p.wx=p.wy=p.wz=0;p.thrusting=true;p.boosting=false;p.mining=null;
  const i=P.seg.indexOf(g);if(i>=P.seg.length-2)qSlerp(p.q,P.qIn,Math.min(1,dt*3.5));else faceTo(p,g.b,dt*3);
  if(D.t>=P.T){W.lairIn=null;p.thrusting=false;lairDock(L)}}}
// launching: out of the mouth (the dock's own undock picks a direction with rdir: for a Lair it is the way the bay faces)
{const o=undock;undock=function(){const P=S&&S.player;if(!P||P.docked!=='lair'||S.unb||typeof lairOut!=='function')return o.apply(this,arguments);const keep=rdir;rdir=function(){return lairOut()};try{return o.apply(this,arguments)}finally{rdir=keep}}}
