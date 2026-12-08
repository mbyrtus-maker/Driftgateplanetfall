//@src 16zzzzzzzzzzzzzzzzzzzz_landbays.js
// ============================================================ planet landing bays (Planetfall, 3 Dec 2026)
// The user: "Planet landing bays. Keep some of them as they are but some should be converted into the new hangar Bay style
// in the side of a tall building. So you fly into it."
// Where a ship can land or dock on a planet: open ground (the Landing kit), a rig (its crane takes the ship), the Unbound's
// hidden market (a camp you set down in), and a colony's pads: the Spaceport on the ground, and the Market, Shipyard and
// Exchange decks on pylons over the rooftops.
// The rule: open-air business keeps its open pads and indoor business moves into towers. The Spaceport and the Market deck
// stay as they are at every colony, and so do rigs, the hidden market and landing on open ground. In a City and a Metropolis
// the Shipyard and the Exchange each become a tall tower in the midtown with a hangar bay high on its face: the same
// collar, glowing field and lit hangar as the bays in space (16zzzzzzzzzzzzzzzzz_bays.js), in the colony owner's own style.
// An Outpost and a Town have no tower: they keep pads only.
//  - the tower is built in the owner's style: Halcyon a pale round tower with teal light, Varkesh a dark buttressed keep
//    with amber slits, Ostrova a faceted spire with a halo ring and crystal pylons, an independent colony a plain framed
//    port tower with a roof crane, a Freehold (player) colony a grain-elevator of silos under a pitched headhouse, the
//    Unbound a stack of patched scrap tiers, the Brood a chitin spire with a membrane;
//  - it takes a lot of the colony's own layout, in the midtown on the pad's old bearing; the lots in front of the bay are
//    kept low (an approach lane 560 m long), and the face it opens on is the one with the clearest way in;
//  - for the air: a landing ledge under the mouth with a lit centre line, two approach booms with running lights, a red
//    beacon on top, lit windows at night, and the tower, the collar, the hangar and the field all take the haze of their
//    distance (so nothing glows through thick cloud on a gas giant);
//  - docking goes by the mouth: the pad's point is the mouth itself, so the dock prompt, its range (the colony pads' own
//    2.5 km) and the HUD marker are at the mouth. The landing is the colony landing with its own timing (4 to 10 s by
//    distance, then the same 0.7 s): the ship comes round onto the bay's axis, flies in level through the field and is
//    gone inside; leaving takes the same 5.5 s and comes back out through the field along the lane;
//  - the autopilot (with no other destination, within 2.6 km of a tower bay you may use) climbs over the rooftops, comes
//    down at the end of the lane and stands off the mouth: "Arrived at the bay. Press F to dock."
// Graphics and docking position only: who may land, the speed limit, what each pad offers, prices and messages between
// games are the colony pads' own (coDock, coDockNow, dockCtx are called as they were).
// (3 Dec 2026, the user: "move the bays in towers up higher on the tower") the bay stood halfway up its tower; it stands
// LBY.up of the way up now (about two thirds), under the crown. Everything that goes by the mouth reads the one height
// (T.by): the pad's point, the way in and out, the autopilot's stand, the ledge and booms, the solid housing, the lane kept
// low in front. Each tower keeps its design; what stood where the bay now is steps aside: the Halcyon upper light ring and
// the Ostrova halos ride just above and below the portal, the port tower's banner and the elevator's mark hang under the ledge.
const LBY={up:.66,hw:36,hh:17,d:110,hz:12,zb:7,min:104,max:136,seek:1400,clear:560,lane:100,capM:70,mark:2600,off:60,
  at:[0,0,.34,.27],H:[0,0,[0,0,300,0],[0,0,400,500]],n:{yard:'Shipyard bay',exch:'Exchange bay'}};
const LBY_N=[[1,0],[0,1],[-1,0],[0,-1]],LBY_M={};
const _lbw={x:0,y:0,z:0,nx:0,ny:0,nz:1,ux:0,uy:1,uz:0,q:q0(),b:null},_lbI={x:0,y:0,z:0},_lbq={x:0,y:0,z:0,w:1},_lbq2={x:0,y:0,z:0,w:1},_lbTn=new Float32Array(3),_lbEm=new Float32Array(3);
// the building style of a colony: its owner's line (a player's colony is a Freehold settlement once declared)
function lbSty(c){let o=c.owner;if(o==='player'){const P=S.player;o=P.decl||P.sworn==='freehold'?'freehold':(P.sworn||'neutral')}
  return o==='pirate'?'pirate':o==='brood'?'brood':o==='freehold'?'freehold':FAC_IDS.includes(o)?o:'free'}
function lbBaySty(s){return s==='freehold'||s==='free'?'free':s}
// the top of what stands on a lot, above the surface datum
function lbLotBase(sid,o){const f=coFoot(sid,o.x,o.z,o.w,o.d);return pfGas(sid)?f.hi:(coSea(sid)&&f.hi<=4.01?4.2:f.hi+1)}
function lbLotExtra(o){return o.zn==='core'||o.zn==='mid'?Math.max(40,o.h*.25):45}
// ---- the plan: which lots the towers take, which way each bay faces, and the lane kept low in front of it
function lbInLane(T,x,z,n,rad){const dx=x-T.x,dz=z-T.z,al=dx*n[0]+dz*n[1],la=Math.abs(dx*n[1]-dz*n[0]);return al>T.s*.25&&al<LBY.clear+rad&&la<LBY.lane+rad}
// how much stands in the way of a bay on face fi of a tower at T: ground, lots that would have to be cut down, the colony's
// great buildings, the map's edge; a little less for a face that looks away from the centre
function lbFacePen(c,L,T,fi,out){const K=L.cfg,sid=c.sid,n=LBY_N[fi],lim=T.g+T.by-LBY.hh-LBY.capM,half=T.s/2;let pen=0;
  for(let q=half+60;q<=LBY.clear+540;q+=q<LBY.clear?70:180){const x=T.x+n[0]*q,z=T.z+n[1]*q;if(Math.abs(x)>PF.EDGE-300||Math.abs(z)>PF.EDGE-300){pen+=4000;break}if(T.gas)continue;
    for(const s of q<LBY.clear?[-1,0,1]:[0]){const th=coGround(sid,x+n[1]*s*LBY.lane,z-n[0]*s*LBY.lane),top=q<LBY.clear?lim:T.g+T.by-20;if(th>top)pen+=400+(th-top)*6}}
  for(const o of L.B){if(o===T.lot||!lbInLane(T,o.x,o.z,n,Math.max(o.w,o.d)/2))continue;const top=lbLotBase(sid,o)+o.h+lbLotExtra(o);if(top>lim)pen+=top-lim}
  for(const A of K.arcs)if(lbInLane(T,A.x,A.z,n,A.w*.6))pen+=5000;if(lbInLane(T,c.x,c.z,n,150))pen+=5000;if(lbInLane(T,K.pad.x,K.pad.z,n,160))pen+=2000;for(const o of out)if(lbInLane(T,o.x,o.z,n,o.s))pen+=5000;
  return pen-120*((T.x-c.x)*n[0]+(T.z-c.z)*n[1])/(hyp(T.x-c.x,T.z-c.z)||1)}
function lbPlan(c,L){const K=L.cfg,st=c.stage,out=[];if(st<2||!MDL.ready)return out;const sid=c.sid,gas=K.gas,pad=K.pad;
  for(let i=2;i<=st;i++){const a=K.pa+i*TAU/(st+1),dd=K.R*LBY.at[i],tx=c.x+Math.cos(a)*dd,tz=c.z+Math.sin(a)*dd,H=LBY.H[st][i],by=clamp(H*LBY.up,150,H-110);let best=null;
    for(const b of L.B){const dq=hyp(b.x-tx,b.z-tz),s=Math.min(b.w,b.d,LBY.max);if(dq>LBY.seek||s<LBY.min)continue;if(b.zn==='agri'||b.zn==='port'||b.zn==='out')continue;
      if(hyp(b.x-pad.x,b.z-pad.z)<1200||Math.abs(b.x)>PF.EDGE-900||Math.abs(b.z)>PF.EDGE-900)continue;if(out.some(T=>hyp(T.x-b.x,T.z-b.z)<900))continue;
      const f=coFoot(sid,b.x,b.z,s,s),steep=gas?0:f.hi-f.mn;if(steep>60)continue;const wet=!gas&&coSea(sid)&&f.hi<=4.01;
      const T={i,k:PAD_K[i].k,x:b.x,z:b.z,s,H,by,g:gas?f.hi+.6:wet?4.2:f.hi+1,lo:gas?f.hi-40:wet?-9:f.lo,wet,gas,f:0,sty:lbSty(c),lot:b};let bp=1e18;
      for(let fi=0;fi<4;fi++){const pen=lbFacePen(c,L,T,fi,out);if(pen<bp){bp=pen;T.f=fi}}const sc=dq*.6+steep*4+bp;if(!best||sc<best.sc)best={T,sc}}
    if(!best)continue;const T=best.T,n=LBY_N[T.f],lim=T.g+by-LBY.hh-LBY.capM;L.B.splice(L.B.indexOf(T.lot),1);T.lot=null;
    // the lane: nothing tall in front of the mouth
    for(let k=L.B.length-1;k>=0;k--){const o=L.B[k];if(!lbInLane(T,o.x,o.z,n,Math.max(o.w,o.d)/2))continue;const base=lbLotBase(sid,o),ex=lbLotExtra(o);if(base+o.h+ex<=lim)continue;const h=lim-base-45;if(h<10)L.B.splice(k,1);else o.h=Math.min(o.h,h)}
    T.q=qLook(n[0],0,n[1],0,1,0,q0());out.push(T)}
  return out}
{const o=coLay;coLay=function(c){const L=o.apply(this,arguments);try{if(L&&!L.lb){L.lb=[];L.lb=lbPlan(c,L)}}catch(e){console.error(e);if(L)L.lb=L.lb||[]}return L}}
// a tower's own point (x to its right as you face it from inside, z out of the bay's face) in the world's x and z
function lbXZ(T,x,z,o){const n=LBY_N[T.f];o.x=T.x+x*n[1]+z*n[0];o.z=T.z-x*n[0]+z*n[1];return o}
// the towers are solid, like the rest of the colony
function lbSolid(L){if(!L.grid||L.lbPut)return;L.lbPut=1;const A={x:0,z:0},B={x:0,z:0};
  const put=(T,x0,x1,z0,z1,y0,y1)=>{lbXZ(T,x0,z0,A);lbXZ(T,x1,z1,B);const X0=Math.min(A.x,B.x),X1=Math.max(A.x,B.x),Z0=Math.min(A.z,B.z),Z1=Math.max(A.z,B.z);y0+=T.g;y1+=T.g;
    for(let gx=Math.floor(X0/200);gx<=Math.floor(X1/200);gx++)for(let gz=Math.floor(Z0/200);gz<=Math.floor(Z1/200);gz++){const k=gx+','+gz;let a=L.grid.get(k);if(!a)L.grid.set(k,a=[]);a.push({x0:X0,x1:X1,z0:Z0,z1:Z1,y0,y1,lb:1})}};
  for(const T of L.lb){const a=T.s/2,by=T.by,hw=LBY.hw,hh=LBY.hh,zf=a+LBY.hz;put(T,-a*1.08,a*1.08,-a*1.08,a*1.08,T.lo-T.g,T.H*.92);put(T,-a*.4,a*.4,-a*.4,a*.4,T.H*.92,T.H*1.12);
    put(T,-(hw+30),hw+30,a,zf+2,by-hh-22,by+hh+24);if(T.sty!=='brood')put(T,-(hw+15),hw+15,a,zf+38,by-hh-9,by-hh-4)}}
{const o=coBuild;coBuild=function(c){const M=o.apply(this,arguments);try{const L=CO_L[c.id];if(L&&L.lb&&L.lb.length)lbSolid(L)}catch(e){console.error(e)}return M}}
// ---- the pads that are bays: the pad's point is the bay mouth (called from coPads, 16zzzzld_pads.js)
function lbHost(c,T){const n=LBY_N[T.f],zm=T.s/2+LBY.hz+2,E=T.E||(T.E={type:'lbay',lb:T,x:T.x,y:PF.Y+T.g,z:T.z,vx:0,vy:0,vz:0,q:q0(),r:T.H,bayTn:new Float32Array([1,1,1]),bayEm:new Float32Array(3),bayK:1});
  E.col=c.id;E.sid=c.sid;E.fac=c.owner;const sty=lbBaySty(T.sty);if(E._bayK!==sty){E._bayK=sty;E._bayD=[bayMk([n[0]*zm,T.by,n[1]*zm],[n[0],0,n[1]],[0,1,0],LBY.hw,LBY.hh,LBY.d,sty,LBY.zb)]}return E}
function lbPadsFix(c,L,P){if(!L||!L.lb||!L.lb.length)return;const sty=lbSty(c);
  for(const T of L.lb){T.sty=sty;const E=lbHost(c,T),n=LBY_N[T.f],zm=T.s/2+LBY.hz+2,q={i:T.i,...PAD_K[T.i],x:T.x+n[0]*zm,y:PF.Y+T.g+T.by,z:T.z+n[1]*zm,bay:T,bn:LBY.n[T.k]||'Hangar bay'};
    const k=P.findIndex(p=>p.i===T.i);if(k>=0)P[k]=q;else P.push(q);T.pad=q;T.E=E}}
function lbBays(c){const L=c&&CO_L[c.id];if(!L||!L.lb||!L.lb.length||!L.grid)return null;coPads(c);const sty=lbSty(c);for(const T of L.lb)if(T.E&&T.sty!==sty){T.sty=sty;lbHost(c,T)}return L.lb.filter(T=>T.pad&&T.E)}
{const o=bayDescs;bayDescs=function(E){if(E&&E.type==='lbay')return MDL.ready?E._bayD:null;return o.apply(this,arguments)}}
// the bay of the pad a landing or a launch is using, or null for an open pad
function lbCur(c){if(!c||!W||W.coPadC!==c.id||!W.coPadI)return null;const L=CO_L[c.id];if(!L||!L.lb)return null;const q=coPads(c)[W.coPadI];return q&&q.bay&&q.bay.E?q.bay:null}

// ---- the towers
function lbTBox(g,x,z,w0,d0,w1,d1,y0,y1,col,em,roof){const a=w0/2,b=d0/2,p=w1/2,q=d1/2,c=[x,(y0+y1)/2,z];g.T=null;em=em||0;
  g.quad([x-a,y0,z-b],[x+a,y0,z-b],[x+p,y1,z-q],[x-p,y1,z-q],col,em,c);g.quad([x+a,y0,z+b],[x-a,y0,z+b],[x-p,y1,z+q],[x+p,y1,z+q],col,em,c);
  g.quad([x-a,y0,z+b],[x-a,y0,z-b],[x-p,y1,z-q],[x-p,y1,z+q],col,em,c);g.quad([x+a,y0,z-b],[x+a,y0,z+b],[x+p,y1,z+q],[x+p,y1,z-q],col,em,c);
  if(roof!==0)g.quad([x-p,y1,z-q],[x+p,y1,z-q],[x+p,y1,z+q],[x-p,y1,z+q],roof||col,em,[x,y0,z])}
function lbCyl(g,x,z,r0,r1,y0,y1,n,col,em,cap){g.set(x,(y0+y1)/2,z,null,1,1,1).cyl(r0,r1,y1-y0,n,col,em||0,!!cap);g.T=null}
function lbBox(g,x,y,z,w,h,d,col,em,q){g.set(x,y,z,q||null,1,1,1).box(w,h,d,col,em||0);g.T=null}
// what every tower has for the air: the ledge under the mouth, its lit centre line, the approach booms, a beacon
function lbFit(g,T,S){const a=T.s/2,by=T.by,hw=LBY.hw,hh=LBY.hh,zf=a+LBY.hz,y=by-hh-6,RD=[1,.2,.15];
  lbBox(g,0,y,(a*.5+zf+38)/2,hw*2+30,4,zf+38-a*.5,S.deck);for(const s of[-1,1])lbTBox(g,s*hw*.7,a+12,7,8,7,zf+30-a,y-22,y-2,S.rail,0,0);
  lbBox(g,0,y+2.2,zf+18,3,.5,36,S.lamp,1);for(const s of[-1,1])for(let k=0;k<5;k++)lbBox(g,s*(hw+12),y+2.8,zf+4+k*8,2,1.6,2,k%2?S.lamp:[1,.76,.36],1);
  for(const s of[-1,1]){lbBox(g,s*(hw+8),y,zf+38+46,2,2,92,S.rail);for(let k=1;k<=6;k++)lbBox(g,s*(hw+8),y+2.2,zf+38+k*15,2.8,2.4,2.8,k===6?RD:S.lamp,1)}}
function lbMast(g,x,z,y0,h){lbCyl(g,x,z,1.8,.5,y0,y0+h,5,[.46,.48,.52],0,false);lbBox(g,x,y0+h+2.5,z,5,5,5,[1,.2,.15],1)}
// the housing the collar sits on: a block from inside the shaft out to the bay's face
function lbHouse(g,T,mx,my,col){const a=T.s/2,zf=a+LBY.hz;lbBox(g,0,T.by,(a*.2+zf)/2,(LBY.hw+mx)*2,(LBY.hh+my)*2,zf-a*.2,col)}
const LBY_ART={
  // Halcyon: a pale round tower with teal light rings, a flared crown and a glass dome
  halcyon(g,q,T,C){const a=T.s/2,H=T.H,by=T.by,hw=LBY.hw,hh=LBY.hh,zf=a+LBY.hz,PL=[.86,.88,.9],P2=[.7,.74,.78],TL=[.45,.95,.9],GL=[.42,.62,.72],WC=[.74,.9,1];
    lbCyl(g,0,0,a*1.18,a*1.04,T.lo-T.g,16,16,P2,0,true);lbCyl(g,0,0,a*.92,a*.78,16,H*.86,16,PL);
    for(let k=1;k<=9;k++){const u=k/10,yy=16+(H*.86-16)*u,r=a*(.92-.14*u)+.9;if(Math.abs(yy-by)<hh+30)continue;lbCyl(q,0,0,r,r-.1,yy-4,yy+4,16,k%3?WC:TL,.85)}
    for(const u of[.3,.74]){const yy=u>.5?Math.max(H*u,by+hh+26):H*u,r=a*(.92-.14*(yy-16)/(H*.86-16))+2.4;lbCyl(g,0,0,r,r,yy-3,yy+3,16,C.fc,.45,true)}
    lbCyl(g,0,0,a*.78,a*1.04,H*.86,H*.9,16,P2);lbCyl(g,0,0,a*1.04,a*1.04,H*.9,H*.935,16,GL,.2);lbCyl(q,0,0,a*1.04+.8,a*1.04+.8,H*.906,H*.929,16,WC,.9);
    g.set(0,H*.935,0,null,a*1.02,H*.075,a*1.02).sphere(1,6,16,GL,.22);g.T=null;lbCyl(g,0,0,3,.7,H*1.0,H*1.12,6,P2);lbBox(g,0,H*1.12+2.5,0,5,5,5,[1,.2,.15],1);
    // the blister the bay sits in: a block with round ends, teal trim above and below
    lbHouse(g,T,26,18,PL);for(const s of[-1,1]){g.set(s*(hw+26),by,(a*.2+zf)/2,QX90,1,1,1).cyl(hh+18,hh+18,zf-a*.2,14,PL,0,true);g.T=null}
    for(const s of[-1,1])lbBox(g,0,by+s*(hh+13),zf+.4,hw*2+30,2.2,1,TL,.9);
    lbFit(g,T,{deck:P2,rail:[.6,.64,.68],lamp:[.72,.95,1]})},
  // Varkesh: a dark battered keep with corner buttresses, amber slits, an armoured jaw round the bay and stacks on top
  varkesh(g,q,T,C){const a=T.s/2,w=T.s,H=T.H,by=T.by,hw=LBY.hw,hh=LBY.hh,zf=a+LBY.hz,DK=[.31,.3,.32],MD=[.42,.4,.4],K2=[.2,.2,.22],AM=[1,.62,.25];
    lbTBox(g,0,0,w*1.22,w*1.22,w*1.06,w*1.06,T.lo-T.g,22,MD);lbTBox(g,0,0,w*1.04,w*1.04,w*.84,w*.84,22,H*.9,DK);
    for(const sx of[-1,1])for(const sz of[-1,1])lbTBox(g,sx*a*.98,sz*a*.98,w*.26,w*.26,w*.13,w*.13,T.lo-T.g,H*.72,MD);
    lbBox(g,0,H*.93,0,w*.94,H*.06,w*.94,MD);for(let k=0;k<12;k++){const t=k/12*TAU,x=Math.cos(t),z=Math.sin(t),m=Math.max(Math.abs(x),Math.abs(z));lbBox(g,x/m*w*.43,H*.96+5,z/m*w*.43,w*.1,10,w*.1,K2)}
    for(const s of[-1,1]){lbCyl(g,s*w*.2,-w*.12,9,6.5,H*.96,H*1.1,8,K2,0,true);lbCyl(g,s*w*.2,-w*.12,5.6,5.6,H*1.1,H*1.1+1.5,8,AM,1,true)}lbMast(g,0,w*.2,H*.96,H*.1);
    // slits up the faces: amber by night
    for(let fc=0;fc<4;fc++){const qy=qAxis(0,1,0,fc*Math.PI/2,q0());for(let k=-2;k<=2;k++)for(let j=0;j<3;j++){const y0=40+j*(H*.84-40)/3,y1=y0+(H*.84-40)/3-14,ym=(y0+y1)/2,hf=w*(.52-.1*(ym-22)/(H*.9-22))+.5;
        if(fc===0&&Math.abs(k)<2&&y0<by+hh+34&&y1>by-hh-34)continue;lbBox(q,k*w*.13,ym,hf,3,y1-y0,1,AM,.8,qy)}}
    lbBox(g,0,H*.5,-0,w*.9,3,w*.9,C.fc,.4);
    lbHouse(g,T,26,22,K2);lbBox(g,0,by+hh+26,zf-4,hw*2+70,10,20,MD);for(let k=-3;k<=3;k++)lbBox(g,k*hw*.3,by-hh-13,zf+.5,hw*.2,6,1.4,k%2?AM:K2,k%2?.8:0);
    for(const s of[-1,1])lbTBox(g,s*(hw+34),zf-6,14,22,9,16,by-hh-22,by+hh+22,MD);
    lbFit(g,T,{deck:K2,rail:MD,lamp:[1,.66,.3]})},
  // Ostrova: a faceted spire that ends in a crystal, a halo ring round it, two crystal pylons, lancet windows
  ostrova(g,q,T,C){const a=T.s/2,H=T.H,by=T.by,hw=LBY.hw,hh=LBY.hh,zf=a+LBY.hz,ST=[.6,.58,.66],S2=[.44,.42,.52],CR=[.62,.56,.98],VL=[.78,.68,1];
    lbCyl(g,0,0,a*1.2,a*1.02,T.lo-T.g,18,6,S2,0,true);lbCyl(g,0,0,a*.96,a*.6,18,H*.7,6,ST);lbCyl(g,0,0,a*.6,.6,H*.7,H*1.1,6,CR,.3);lbBox(g,0,H*1.1+2,0,4,4,4,[1,.2,.15],1);
    lbCyl(g,0,0,a*.64,a*.64,H*.7-4,H*.7+2,6,C.fc,.5,true);g.set(0,Math.max(H*.8,by+hh+58),0,null,1,1,1).torus(a*1.25,2.4,36,5,VL,.95);g.T=null;g.set(0,Math.min(H*.6,by-hh-34),0,null,1,1,1).torus(a*1.05,1.4,36,4,VL,.9);g.T=null;
    for(const s of[-1,1]){lbCyl(g,s*a*1.55,0,10,.4,T.lo-T.g+10,H*.52,5,CR,.3);lbCyl(g,s*a*1.55,0,15,12,T.lo-T.g,14,6,S2,0,true)}
    // lancets on the six faces
    for(let fc=0;fc<6;fc++){const t=Math.PI/2+fc*Math.PI/3,qy=qAxis(0,1,0,-fc*Math.PI/3,q0());for(const k of[-1,1]){const y0=34,y1=H*.62,ym=(y0+y1)/2;if(fc===0)continue;
        const rm=a*(.96-.36*(ym-18)/(H*.7-18))*.866,sl=Math.atan2(a*.36*.866,H*.7-18),x=k*a*.2;lbBox(q,Math.cos(t)*(rm+.6)+Math.sin(t)*x,ym,Math.sin(t)*(rm+.6)-Math.cos(t)*x,2.6,y1-y0,1,VL,.85,qMul(qy,qAxis(1,0,0,-sl,_lbq2),q0()))}}
    // the portal: a block with a gable over it
    lbHouse(g,T,22,16,ST);{const x=hw+22,y0=by+hh+16,y1=y0+34,z0=a*.2,z1=zf;g.T=null;g.tri([-x,y0,z1],[x,y0,z1],[0,y1,z1],ST,0,[0,y0,0]);g.quad([-x,y0,z0],[-x,y0,z1],[0,y1,z1],[0,y1,z0],S2,0,[0,y0,(z0+z1)/2]);g.quad([x,y0,z0],[x,y0,z1],[0,y1,z1],[0,y1,z0],S2,0,[0,y0,(z0+z1)/2])}
    lbBox(g,0,by+hh+38,zf+.6,3,12,1,VL,.9);lbFit(g,T,{deck:S2,rail:[.5,.48,.6],lamp:[.78,.68,1]})},
  // an independent colony's port tower: a plain framed block in the colony's own walls, a roof crane, a gantry over the bay
  free(g,q,T,C){const a=T.s/2,w=T.s,H=T.H,by=T.by,hw=LBY.hw,hh=LBY.hh,zf=a+LBY.hz,WA=C.PAL.w[1],W2=C.PAL.w[0],DK=[.3,.32,.36],MT=[.46,.48,.52],WW=[1,.84,.54],WC=[.74,.87,1],AM=[1,.76,.36];
    lbBox(g,0,(T.lo-T.g+20)/2,0,w*1.12,20-(T.lo-T.g),w*1.12,C.PAL.fd);lbBox(g,0,(20+H*.88)/2,0,w*.9,H*.88-20,w*.9,WA);
    for(const sx of[-1,1])for(const sz of[-1,1])lbBox(g,sx*a*.92,(T.lo-T.g+H*.9)/2,sz*a*.92,9,H*.9-(T.lo-T.g),9,DK);
    const nb=Math.round(H/42);for(let k=1;k<=nb;k++){const yy=20+(H*.88-20)*k/nb;lbBox(g,0,yy,0,w*.95,3.4,w*.95,DK);const ym=yy-(H*.88-20)/nb*.5;if(Math.abs(ym-by)<hh+26)continue;lbBox(q,0,ym,0,w*.9+1.2,7,w*.9+1.2,k%3?WW:WC,.55+.3*((k*7)%3)/3)}
    lbBox(g,0,H*.905,0,w*.7,H*.05,w*.7,W2);lbBox(g,-w*.2,H*.93+H*.06,-w*.1,6,H*.12,6,DK);lbBox(g,-w*.2+w*.3,H*1.03,-w*.1,w*.95,3.5,4,AM,.15);lbBox(g,-w*.2-w*.12,H*1.03-4,-w*.1,12,8,8,DK);lbMast(g,-w*.2,-w*.1,H*1.05,16);
    for(const s of[-1,1])lbCyl(g,s*w*.2,w*.18,9,9,H*.93,H*.93+16,10,[.8,.8,.77],0,true);
    lbBox(g,0,by-hh-34-H*.12,a*.9+.6,hw*.8,H*.24,1,C.fc,.4);
    lbHouse(g,T,20,16,MT);lbBox(g,0,by+hh+22,zf+16,7,6,44,DK);lbBox(g,0,by+hh+17,zf+34,3,4,3,AM,1);
    for(const s of[-1,1]){lbBox(g,s*(a*.9+14),by-hh-4,0,28,3,w*.5,DK);const cc=[[.75,.3,.22],[.25,.45,.7],[.8,.7,.25]];for(let k=0;k<3;k++)lbBox(g,s*(a*.9+14),by-hh+2.5+(k===2?7:0),(k===2?-.5:k-.5)*18,11,7,15,cc[(k+(s>0?1:0))%3])}
    lbFit(g,T,{deck:DK,rail:MT,lamp:[.95,.95,.88]})},
  // a Freehold settlement's elevator: silos bound with rust bands round a leg, a pitched headhouse, a wind wheel
  freehold(g,q,T,C){const a=T.s/2,w=T.s,H=T.H,by=T.by,hw=LBY.hw,hh=LBY.hh,zf=a+LBY.hz,SI=[.76,.7,.6],RU=[.56,.36,.26],RF=[.5,.3,.24],TM=[.42,.34,.27],WW=[1,.82,.5];
    lbBox(g,0,(T.lo-T.g+12)/2,0,w*1.3,12-(T.lo-T.g),w*1.1,[.44,.42,.4]);lbBox(g,0,(12+H*.8)/2,a*.25,w*.62,H*.8-12,w*.74,[.68,.62,.54]);
    for(const[sx,sz,rr,hh2]of[[-.72,-.05,.42,.7],[.72,-.05,.42,.7],[0,-.62,.46,.76]]){const x=sx*a,z=sz*a,r=rr*a,top=H*hh2;lbCyl(g,x,z,r,r,T.lo-T.g,top,14,SI);lbCyl(g,x,z,r,r*.2,top,top+r*.5,14,RF,0,true);
      for(let k=1;k<8;k++)lbCyl(g,x,z,r+.9,r+.9,top*k/8-1.4,top*k/8+1.4,14,RU,0,false);lbCyl(q,x,z,r+.6,r+.6,top-12,top-7,14,WW,.6)}
    lbBox(g,0,H*.85,0,w*1.24,H*.1,w*.78,[.7,.64,.55]);{const x=w*.66,z=w*.43,y0=H*.9,y1=H*.98;g.T=null;g.quad([-x,y0,z],[x,y0,z],[x,y1,0],[-x,y1,0],RF,0,[0,y0,0]);g.quad([-x,y0,-z],[x,y0,-z],[x,y1,0],[-x,y1,0],RF,0,[0,y0,0]);for(const s of[-1,1])g.tri([s*x,y0,-z],[s*x,y0,z],[s*x,y1,0],[.7,.64,.55],0,[0,y0,0])}
    lbBox(q,0,H*.85,0,w*1.24+1.2,5,w*.78+1.2,WW,.7);for(let k=0;k<5;k++){const yy=30+k*(H*.72-30)/5;if(Math.abs(yy-by)<hh+30)continue;lbBox(q,0,yy,a*.25,w*.62+1.2,4,w*.74+1.2,WW,.6)}
    // the wind wheel on the ridge
    lbBox(g,w*.4,H*.98+12,0,2,24,2,TM);for(let k=0;k<6;k++)lbBox(g,w*.4,H*.98+24,1.6,2.4,22,.6,[.82,.8,.74],0,qAxis(0,0,1,k*Math.PI/6,q0()));lbMast(g,-w*.4,0,H*.98,14);
    lbBox(g,0,Math.min(H*.62,by-hh-36),a*.25+w*.37+.6,w*.3,5,1,C.fc,.4);
    lbHouse(g,T,18,14,TM);{const x=hw+24,y1=by+hh+22,y0=y1-9,z0=zf,z1=zf+22;g.T=null;g.quad([-x,y1,z0],[x,y1,z0],[x,y0,z1],[-x,y0,z1],RF,0,[0,y0-20,z0]);g.quad([-x,y1-.8,z0],[x,y1-.8,z0],[x,y0-.8,z1],[-x,y0-.8,z1],TM,0,[0,y1+20,z1])}
    for(const s of[-1,1])lbBox(g,s*(hw+12),by+hh+4,zf+1.5,3,4,3,WW,1);lbFit(g,T,{deck:TM,rail:[.5,.42,.34],lamp:[1,.86,.6]})},
  // the Unbound: tiers of patched scrap stacked askew, scaffold poles, a wrecked hull through the top, string lights
  pirate(g,q,T,C){const a=T.s/2,w=T.s,H=T.H,by=T.by,hw=LBY.hw,hh=LBY.hh,zf=a+LBY.hz,R=mulberry(4177+T.i*31),SC=[[.44,.38,.3],[.36,.34,.33],[.5,.36,.26],[.3,.3,.32],[.46,.42,.36]],PU=[.75,.45,1],AM=[1,.7,.35];
    const n=7,th=H*.88/n;lbBox(g,0,(T.lo-T.g)/2+2,0,w*1.1,4-(T.lo-T.g),w*1.1,[.3,.28,.26]);
    for(let k=0;k<n;k++){const y0=4+k*th,y1=y0+th-3,bayT=y0<by+hh+26&&y1>by-hh-26,ww=bayT?w*.98:w*(.74+R()*.3),dd2=bayT?w*.98:w*(.74+R()*.3),ox=bayT?0:(R()-.5)*w*.12,oz=bayT?0:(R()-.5)*w*.12,yw=bayT?0:(R()-.5)*.26,qy=qAxis(0,1,0,yw,q0()),col=SC[Math.floor(R()*SC.length)];
      lbBox(g,ox,(y0+y1)/2,oz,ww,y1-y0,dd2,col,0,qy);lbBox(g,ox,y1+1.5,oz,ww*.8,3,dd2*.8,[.2,.19,.18],0,qy);if(!bayT)lbBox(q,ox,y0+(y1-y0)*(.3+R()*.4),oz,ww+1.2,4+R()*4,dd2+1.2,R()<.5?PU:AM,.5+R()*.4,qy);
      for(let j=0;j<3;j++){const fx=R()<.5,sg=R()<.5?-1:1,u=(R()-.5)*.7;if(bayT&&!fx&&sg>0)continue;lbBox(g,ox+(fx?sg*(ww/2+.8):u*ww),y0+(y1-y0)*(.25+R()*.5),oz+(fx?u*dd2:sg*(dd2/2+.8)),fx?1.6:ww*(.14+R()*.2),(y1-y0)*(.2+R()*.3),fx?dd2*(.14+R()*.2):1.6,scaleC(SC[Math.floor(R()*SC.length)],.75+R()*.4),0,qy)}}
    for(const sx of[-1,1])for(const sz of[-1,1])lbBox(g,sx*a*1.08,H*.46,sz*a*1.08,2.2,H*.92,2.2,[.25,.23,.2]);for(let k=1;k<6;k++)for(const sz of[-1,1])if(!(sz>0&&Math.abs(H*.92*k/6-by)<hh+34))lbBox(g,0,H*.92*k/6,sz*a*1.08,w*1.08,1.6,1.6,[.25,.23,.2]);
    // a wrecked hull run through the top tiers, a shack, a crooked mast, a dish
    g.set(-w*.1,H*.8,-w*.05,qMul(qAxis(0,1,0,.7,q0()),qAxis(0,0,1,1.25,_lbq2),q0()),1,1,1).cyl(13,8,w*1.9,10,[.4,.4,.44],0,true);g.T=null;
    lbBox(g,w*.15,H*.9+8,w*.1,w*.4,16,w*.34,SC[2]);lbBox(g,w*.15,H*.9+13,w*.1+w*.17+.6,w*.24,4,1,PU,.9);g.set(-w*.2,H*.9+22,-w*.2,qAxis(0,0,1,.12,q0()),1,1,1).cyl(1.6,.5,46,5,[.25,.23,.2],0,false);g.T=null;lbBox(g,-w*.2-2.6,H*.9+47,-w*.2,4.5,4.5,4.5,[1,.2,.15],1);
    for(let k=0;k<9;k++)lbBox(g,(k-4)*w*.11,by+hh+30+Math.sin(k*1.3)*2.5,a+.9,2,2,1.6,k%2?PU:AM,1);
    lbHouse(g,T,20,16,SC[3]);for(let k=0;k<8;k++){const t=k/8*TAU+.3;lbBox(g,Math.cos(t)*(hw+14),by+Math.sin(t)*(hh+12),zf-1,10+R()*12,7+R()*8,3,scaleC(SC[Math.floor(R()*SC.length)],.8+R()*.4),0,qAxis(0,0,1,t+R()*.6,q0()))}
    lbBox(g,0,by-hh-20,zf+.5,hw*1.2,5,1,PU,.7);lbFit(g,T,{deck:[.3,.27,.23],rail:[.36,.32,.27],lamp:[1,.78,.42]})},
  // the Brood: a chitin spire of swollen segments, bone ribs, root buttresses, glowing sacs; the bay is a mouth in a mound
  brood(g,q,T,C){const a=T.s/2,H=T.H,by=T.by,hw=LBY.hw,hh=LBY.hh,zf=a+LBY.hz,CH=[.21,.25,.18],C2=[.14,.16,.12],BN=[.72,.67,.54],FL=[.48,.26,.32],SA=[.75,1,.5],n=9;
    lbCyl(g,0,0,a*1.3,a*.9,T.lo-T.g,10,10,C2,0,true);
    for(let k=0;k<n;k++){const u=k/(n-1),yy=H*(.06+.84*u),r=a*(1.0-.66*u),x=Math.sin(k*.9)*a*.1*(1-u*.3),z=k===Math.round((by/H-.06)/.84*(n-1))?0:Math.cos(k*1.3)*a*.08;g.set(x,yy,z,null,r,H*.075,r).sphere(1,7,12,k%2?CH:C2,0);g.T=null;
      if(k%2&&k<n-1)for(let j=0;j<3;j++){const t=k*1.7+j*TAU/3;if(Math.sin(t)>.5&&Math.abs(yy-by)<hh+40)continue;g.set(x+Math.cos(t)*r*.93,yy,z+Math.sin(t)*r*.93,null,1,1,1).sphere(a*.11,5,7,SA,.95);g.T=null}}
    for(let k=0;k<6;k++){const t=k/6*TAU+.5;if(Math.abs(t-Math.PI/2)<.5)continue;g.set(Math.cos(t)*a*.86,H*.34,Math.sin(t)*a*.86,qMul(qAxis(0,1,0,-t,q0()),qAxis(0,0,1,.2,_lbq2),q0()),1,1,1).cyl(6,.3,H*.6,5,BN,0,false);g.T=null}
    for(let k=0;k<5;k++){const t=k/5*TAU+.9;g.set(Math.cos(t)*a*1.15,12,Math.sin(t)*a*1.15,qMul(qAxis(0,1,0,-t,q0()),qAxis(0,0,1,-.75,_lbq2),q0()),1,1,1).cyl(13,2,a*1.5,6,C2,0,false);g.T=null}
    g.set(a*.08,H*.99,0,qAxis(0,0,1,-.12,q0()),1,1,1).cyl(a*.2,.3,H*.26,6,BN,0,false);g.T=null;
    // the mound round the mouth, and guide sacs under it where another line would have a ledge
    g.set(0,by,zf-9,QX90,hw+30,1,hh+26).cyl(1,.9,18,18,FL,0,true);g.T=null;g.set(0,by,(a*.2+zf)/2-6,null,hw+36,hh+36,(zf-a*.2)/2).sphere(1,7,12,[.4,.22,.27],0);g.T=null;
    for(let k=0;k<6;k++)for(const s of[-1,1]){g.set(s*(hw+2+k*5),by-hh-24-k*3,zf-4-k*2,null,1,1,1).sphere(3.4-k*.3,5,6,SA,.95);g.T=null}}};
// darker at the foot, like the colony's own walls
function lbShade(g,H){const d=g.d;for(let i=0;i<d.length;i+=10){if(d[i+9]>.4)continue;d[i+9]=Math.max(d[i+9],.08);const k=.72+.28*clamp(d[i+1]/Math.min(140,H*.4),0,1);d[i+6]*=k;d[i+7]*=k;d[i+8]*=k}}
function lbMesh(c,T){const key=T.sty+':'+c.owner+':'+T.s+':'+T.H+':'+T.f;if(T.M&&T.M.key===key)return T.M;if(T.M)try{G.deleteBuffer(T.M.g.buf);G.deleteBuffer(T.M.q.buf)}catch(e){}
  const g=new GB(),q=new GB(),C={fc:rgb(sideCol(c.owner==='player'?'player':c.owner)||'#8c91a5'),PAL:CO_WPAL[PLANETS[c.sid].type]||CO_WPAL.rock};(LBY_ART[T.sty]||LBY_ART.free)(g,q,T,C);
  // what holds it up: a platform over a gas giant, a deck on the water
  if(T.gas){const P=-.6;lbTBox(g,0,0,T.s*.4,T.s*.4,T.s*1.5,T.s*1.5,P-40,P,[.3,.32,.36],0,[.38,.4,.44]);lbTBox(g,0,0,T.s*.2,T.s*.2,T.s*.4,T.s*.4,P-50,P-40,[.5,.85,1],.9,0)}
  else if(T.wet){lbBox(g,0,(-9+3.6)/2-T.g,0,T.s*1.5,12.6,T.s*1.5,[.47,.49,.52]);lbBox(g,0,2.1-T.g,0,T.s*1.5+1.4,1.4,T.s*1.5+1.4,[1,.78,.42],.75)}
  g.T=null;q.T=null;lbShade(g,T.H);if(!q.d.length)q.tri([0,0,0],[0,0,0],[0,0,0],[0,0,0],0);T.M={key,g:g.upload(),q:q.upload()};curMesh=null;return T.M}
// drawn with the colony: the haze of its distance, windows dark glass by day and lit at night
function lbFog(T,o){const y=PF.Y+T.g+T.by,F=coFogAt(T.x,y,T.z);o.F=F;return F}
function lbDraw(c){const B=lbBays(c);if(!B||!B.length)return;const Lk=W.pfLook,hz=Lk?Lk.hor:ZERO3,lk=pfSm(.3,.8,Lk?Lk.night:0),u=PM.u,tk=.12+.88*lk,gk=(1-lk)*(Lk?.4+.6*(1-clamp(Lk.night,0,1)):1);
  useMesh();G.enable(G.DEPTH_TEST);G.depthMask(true);G.disable(G.BLEND);
  for(const T of B){const E=T.E,F=lbFog(T,E),k=1-F;E.bayTn[0]=E.bayTn[1]=E.bayTn[2]=k;E.bayEm[0]=hz[0]*F;E.bayEm[1]=hz[1]*F;E.bayEm[2]=hz[2]*F;E.bayK=k;
    if(!coSee(T.x,PF.Y+T.g+T.H*.5,T.z,T.H))continue;const M=lbMesh(c,T);mModel(MM,T.x,PF.Y+T.g,T.z,T.q,1,1,1);drawMesh(M.g,MM,E.bayTn,E.bayEm);
    const Fq=F*(1-.6*lk),kq=(1-Fq)*tk*(1+.7*lk*F);_lbTn[0]=_lbTn[1]=_lbTn[2]=kq;_lbEm[0]=hz[0]*Fq+CO_GLASS[0]*gk*k;_lbEm[1]=hz[1]*Fq+CO_GLASS[1]*gk*k;_lbEm[2]=hz[2]*Fq+CO_GLASS[2]*gk*k;
    G.enable(G.POLYGON_OFFSET_FILL);G.polygonOffset(-1.5,-6);drawMesh(M.q,MM,_lbTn,_lbEm);G.disable(G.POLYGON_OFFSET_FILL)}
  curMesh=null}
{const o=pfScene;pfScene=function(){const r=o.apply(this,arguments);try{if(W&&MDL.ready&&pfSurf(W.sid)&&cam.y<PF.Y/2){const c=coOf(W.sid);if(c&&c.stage>=2)lbDraw(c)}}catch(e){if(!lbDraw.err){lbDraw.err=1;console.error(e)}}return r}}
// the collars, the hangars and the fields are drawn with the other bays
{const o=bayHosts;bayHosts=function(){const L=o.apply(this,arguments);try{if(W&&MDL.ready&&pfSurf(W.sid)&&cam.y<PF.Y/2){const c=coOf(W.sid),B=c&&c.stage>=2?lbBays(c):null;if(B)for(const T of B)L.push(T.E)}}catch(e){if(!lbBays.err){lbBays.err=1;console.error(e)}}return L}}
// running lights along the approach booms, and the beacon's blink
function lbLights(){if(!W||!MDL.ready||!pfSurf(W.sid)||!(cam.y<PF.Y/2))return;const c=coOf(W.sid),B=c&&c.stage>=2?lbBays(c):null;if(!B)return;const t=W.t,o={x:0,z:0};
  for(const T of B){const k=T.E.bayK;if(k<.08||hyp(T.x-cam.x,T.z-cam.z)>7000)continue;const y0=PF.Y+T.g,zf=T.s/2+LBY.hz,lamp=BAY.sty[lbBaySty(T.sty)].lamp;
    if(T.sty!=='brood')for(let j=1;j<=6;j++){const ph=(t*1.6+j/6)%1,al=Math.pow(1-ph,3)*k;if(al<.05)continue;for(const s of[-1,1]){lbXZ(T,s*(LBY.hw+8),zf+38+(7-j)*15,o);sprite(o.x,y0+T.by-LBY.hh-3.6,o.z,6,lamp,.75*al)}}
    if((t*.9)%1<.3){lbXZ(T,0,0,o);sprite(o.x,y0+T.H*1.12+3,o.z,26,[1,.25,.18],.8*k)}}}
{const o=drawBerthed;drawBerthed=function(){const r=o.apply(this,arguments);try{lbLights()}catch(e){if(!lbLights.err){lbLights.err=1;console.error(e)}}return r}}

// ---- docking by the mouth
// the bay of host E in the world (a shared object)
function lbWorld(T){return bayWorld(T.E,0,_lbw)}
// flying in: round onto the bay's axis, then level through the field and inside. The colony landing's own timing.
function lbLandStart(c,T){const p=W.player,w=lbWorld(T),sc=p.st.radius*1.25,dist=hyp(w.x-p.x,w.y-p.y,w.z-p.z),dur=clamp(dist/170,4,10),fa=sc*2.2+90;bayIn(w,sc,_lbI);
  const A={x:w.x+w.nx*fa,y:w.y,z:w.z+w.nz*fa},fx=p.x-w.x,fz=p.z-w.z,front=fx*w.nx+fz*w.nz;let lx=fx-w.nx*front,lz=fz-w.nz*front,ll=hyp(lx,lz);if(ll<1){lx=w.nz;lz=-w.nx;ll=1}
  const out=clamp(dist*.35,160,380),sw=front<fa?260:0,v=hyp(p.vx,p.vy,p.vz),vk=v>1?Math.min(1.2,300/v):0;
  W.coAnim={k:'land',lb:T.i,c:c.id,t:0,dur,t2:clamp(dur*.4,1.8,3),P0:{x:p.x,y:p.y,z:p.z},P1:{x:p.x+p.vx*vk,y:Math.max(p.y+p.vy*vk,sw?w.y+60:-1e9),z:p.z+p.vz*vk},
    P2:{x:A.x+w.nx*out+lx/ll*sw,y:A.y+(sw?40:0),z:A.z+w.nz*out+lz/ll*sw},P3:A,I:{x:_lbI.x,y:_lbI.y,z:_lbI.z},q0:{...p.q},nx:w.nx,nz:w.nz};
  flash(`${c.name} approach: cleared into the ${(T.pad.bn||'bay').toLowerCase()}. Through the field in ${Math.round(dur)} s.`);if(SFX.dock)SFX.dock()}
function lbTakeoffStart(c,T){const p=W.player,w=lbWorld(T),sc=p.st.radius*1.25;bayIn(w,sc,_lbI);p.x=_lbI.x;p.y=_lbI.y;p.z=_lbI.z;faceInstant(p,w.nx,0,w.nz);p.vx=p.vy=p.vz=0;
  W.coAnim={k:'off',lb:T.i,c:c.id,t:0,dur:5.5,I:{x:_lbI.x,y:_lbI.y,z:_lbI.z},nx:w.nx,nz:w.nz};cam.snap=true;flash('Launching through the bay field…')}
function lbFade(v){try{$('fade').style.opacity=v}catch(e){}}
function lbAnimStep(A,p,dt){A.t+=dt;const u=clamp(A.t/A.dur,0,1),idt=1/Math.max(dt,1e-3);p.thrusting=true;p.boosting=false;p.gear=false;
  if(A.k==='land'){const t1=A.dur-A.t2;let x,y,z;
    if(A.t<t1){const e=coEase(A.t/t1);x=coBez(A.P0.x,A.P1.x,A.P2.x,A.P3.x,e);y=coBez(A.P0.y,A.P1.y,A.P2.y,A.P3.y,e);z=coBez(A.P0.z,A.P1.z,A.P2.z,A.P3.z,e);
      const gy=PF.Y+coGround(W.sid,x,z)+((p.st&&p.st.radius)||12)+40*(1-e);if(e<.97&&y<gy)y=gy;
      const dx=x-p.x,dy=y-p.y,dz=z-p.z;if(hyp(dx,dy,dz)>.01){qLook(dx,dy,dz,0,1,0,_lbq);qSlerp(p.q,_lbq,Math.min(1,dt*4))}if(e>.8)qSlerp(p.q,qLook(-A.nx,0,-A.nz,0,1,0,_lbq),(e-.8)/.2*Math.min(1,dt*8))}
    else{const k=clamp((A.t-t1)/A.t2,0,1),s=k*k*(3-2*k);x=A.P3.x+(A.I.x-A.P3.x)*s;y=A.P3.y+(A.I.y-A.P3.y)*s;z=A.P3.z+(A.I.z-A.P3.z)*s;qSlerp(p.q,qLook(-A.nx,0,-A.nz,0,1,0,_lbq),Math.min(1,dt*8))}
    p.vx=(x-p.x)*idt;p.vy=(y-p.y)*idt;p.vz=(z-p.z)*idt;p.x=x;p.y=y;p.z=z;
    if(u>=1){if(!A.hold){A.hold=W.t;SFX.clunk&&SFX.clunk();lbFade(.9)}if(W.t-A.hold>.7){const c=coById(A.c);W.coAnim=null;p.vx=p.vy=p.vz=0;p.pfSpd=null;setTimeout(()=>lbFade(0),200);if(c)coDockNow(c)}}}
  else{// out along the lane: slowly through the field, then away at flying speed
    const sp=(pfAero(p.cls,p.st).stall||80)*1.6,s=sp*A.dur/2.5*Math.pow(u,2.5),x=A.I.x+A.nx*s,z=A.I.z+A.nz*s,y=A.I.y;p.vx=(x-p.x)*idt;p.vy=0;p.vz=(z-p.z)*idt;p.x=x;p.y=y;p.z=z;qLook(A.nx,0,A.nz,0,1,0,p.q);
    if(u>=1){W.coAnim=null;p.pfSpd=sp;faceInstant(p,A.nx,0,A.nz);p.vx=A.nx*sp;p.vy=0;p.vz=A.nz*sp;W.coPadI=0;W.coPadC=null}}}
{const o=coLandStart;coLandStart=function(c){let T=null;try{T=lbCur(c)}catch(e){T=null}if(!T)return o.apply(this,arguments);return lbLandStart(c,T)}}
{const o=coTakeoffStart;coTakeoffStart=function(c){let T=null;try{T=lbCur(c)}catch(e){T=null}if(!T)return o.apply(this,arguments);return lbTakeoffStart(c,T)}}
{const o=coAnimStep;coAnimStep=function(A,p,dt){if(A&&A.lb)return lbAnimStep(A,p,dt);return o.apply(this,arguments)}}
// docked in a bay, the ship is inside the tower (out of sight behind the field)
{const o=coDockNow;coDockNow=function(c){let T=null;try{T=lbCur(c)}catch(e){T=null}const r=o.apply(this,arguments);try{if(T){const p=W.player,w=lbWorld(T);bayIn(w,p.st.radius*1.25,_lbI);p.x=_lbI.x;p.y=_lbI.y;p.z=_lbI.z;faceInstant(p,-w.nx,0,-w.nz)}}catch(e){console.error(e)}return r}}
// ... and the camera stands off the mouth, swinging a little, where a pad's camera circles the pad
{const o=updateCamera;updateCamera=function(dt){try{const P=S&&S.player;if(P&&W&&P.docked==='col'&&W.coPadC===P.colId){const T=lbCur(coById(P.colId));if(T){const w=lbWorld(T),a=Math.sin(W.t*.11)*.75,d=250,rx=w.nz,rz=-w.nx;
      cam.x=w.x+(w.nx*Math.cos(a)+rx*Math.sin(a))*d;cam.y=w.y+34+12*Math.sin(W.t*.07);cam.z=w.z+(w.nz*Math.cos(a)+rz*Math.sin(a))*d;qLook(w.x-cam.x,w.y+18-cam.y,w.z-cam.z,0,1,0,cam.q);return}}}catch(e){}return o.apply(this,arguments)}}

// ---- the autopilot's way in: over the rooftops to the end of the lane, down it, and to a stand off the mouth
function lbMay(c){return!!c&&!NET.cl&&!(c.owner!=='player'&&hostile('player',c.owner))}
function lbNear(p,max){if(!p||!W||!pfSurf(W.sid)||!pfIn(p))return null;const c=coOf(W.sid),B=c&&c.stage>=2?lbBays(c):null;if(!B)return null;let b=null,bd=max;for(const T of B){const q=T.pad,d=hyp(q.x-p.x,q.y-p.y,q.z-p.z);if(d<bd){bd=d;b=T}}return b?{T:b,d:bd,c}:null}
{const o=validTgt;validTgt=function(t){if(t&&t.kind==='lbay'){const p=W&&W.player,E=t.ref,c=E&&coById(E.col);return!!(p&&c&&c.sid===W.sid&&pfIn(p)&&E.lb&&E.lb.E===E&&CO_L[c.id]&&CO_L[c.id].lb&&CO_L[c.id].lb.includes(E.lb))}return o.apply(this,arguments)}}
{const o=toggleAutopilot;toggleAutopilot=function(){try{const p=W&&W.player;if(p&&!apOn&&!S.player.docked&&!W.dead&&!p.landed&&pfIn(p)&&!apTarget()){const n=lbNear(p,LBY.mark);if(n&&lbMay(n.c))W.tgt={kind:'lbay',ref:n.T.E}}}catch(e){}return o.apply(this,arguments)}}
function lbAuto(p,T,dt){const c=coById(T.E.col),w=lbWorld(T),sc=p.st.radius*1.25,so=LBY.off+sc*1.6,mul=Math.min(1,110/(p.st.maxSpd||200));
  const fx=p.x-w.x,fy=p.y-w.y,fz=p.z-w.z,front=fx*w.nx+fz*w.nz,lat=hyp(fx-w.nx*front,fz-w.nz*front),ex=w.x+w.nx*(LBY.clear-120),ez=w.z+w.nz*(LBY.clear-120),de=hyp(ex-p.x,ez-p.z);
  let tx,ty,tz,last=false,m=mul;
  if(front>so*.4&&front<LBY.clear&&lat<LBY.lane*.7&&Math.abs(fy)<70){tx=w.x+w.nx*so;ty=w.y;tz=w.z+w.nz*so;last=true}
  else if(de<140){tx=ex;ty=w.y;tz=ez}
  else{// over the midtown's roofs; over everything when the way crosses the colony's core
    let top=w.y+320;try{const ax=ex-p.x,az=ez-p.z,t=clamp(((c.x-p.x)*ax+(c.z-p.z)*az)/(ax*ax+az*az||1),0,1);if(hyp(p.x+ax*t-c.x,p.z+az*t-c.z)<CO_R[c.stage]*.2+400)top=Math.max(top,PF.Y+(pfGas(c.sid)?coDeck(c.sid,c.x,c.z):coGround(c.sid,c.x,c.z))+coTop(c)+150)}catch(e){}const low=clamp((top-80-p.y)/300,0,1),run=Math.min(900,de)*(1-low);tx=p.x+(ex-p.x)/(de||1)*run;tz=p.z+(ez-p.z)/(de||1)*run;ty=top;m=.85}
  const dx=tx-p.x,dy=ty-p.y,dz=tz-p.z,d=hyp(dx,dy,dz)||1,err=faceDir(p,last?-fx:dx,last?0:dy*.3,last?-fz:dz,dt);steer(p,tx,ty,tz,dt,true,m);p.thrusting=true;
  if(last&&d<45&&hyp(p.vx,p.vy,p.vz)<40){apOn=false;W.apSet=null;W.tgt=null;try{pfHoverSet(true)}catch(e){}flash('Arrived at the bay. Press F to dock.')}return true}
{const o=autopilot;autopilot=function(p,dt){let T=null;try{T=apTarget()}catch(e){T=null}if(T&&T.kind==='lbay'&&T.ref&&T.ref.lb){W.tgt=T;W.apSet=T;return lbAuto(p,T.ref.lb,dt)}return o.apply(this,arguments)}}

// ---- the HUD: a marker at each bay mouth (the open pads keep their own), and the fly-in's progress
function lbHud(c0){const p=W&&W.player;if(!p||S.player.docked||W.dead||!pfIn(p)||!pfSurf(W.sid))return;const A=W.coAnim;
  if(A&&A.lb){const k=clamp(A.t/A.dur,0,1),w=Math.min(320,VW*.6),x=VW/2-w/2,y=VH*.72;c0.save();c0.fillStyle='rgba(4,10,18,.65)';c0.fillRect(x-10,y-26,w+20,46);c0.fillStyle='rgba(111,183,255,.25)';c0.fillRect(x,y,w,8);c0.fillStyle='#6fb7ff';c0.fillRect(x,y,w*k,8);
    c0.font='700 13px "Big Shoulders Display",sans-serif';c0.textAlign='center';c0.fillStyle='#cfe6ff';c0.fillText(A.k==='off'?'LAUNCHING · THROUGH THE FIELD':`DOCKING · ${A.t<A.dur-A.t2?'LINING UP ON THE BAY':'THROUGH THE FIELD'}  ${Math.max(0,A.dur-A.t).toFixed(1)} s`,VW/2,y-9);c0.restore();return}
  if(A||p.landed)return;const c=coOf(W.sid),B=c&&c.stage>=2?lbBays(c):null;if(!B)return;let near=null;try{near=coNear()}catch(e){}
  c0.save();for(const T of B){const q=T.pad,n=LBY_N[T.f],d=hyp(q.x-p.x,q.y-p.y,q.z-p.z);if(d>14000)continue;const P=proj(q.x+n[0]*8,q.y,q.z+n[1]*8);if(P.behind)continue;const inr=!!(near&&near.pad===q),s=inr?9:7,col=inr?'#8ff0c0':'#6fb7ff',x=clamp(P.x,24,VW-24),y=clamp(P.y,24,VH-24);
    c0.strokeStyle=col;c0.lineWidth=1.6;c0.globalAlpha=.9;c0.beginPath();c0.moveTo(x,y-s);c0.lineTo(x+s,y);c0.lineTo(x,y+s);c0.lineTo(x-s,y);c0.closePath();c0.stroke();
    c0.font='700 11px "Saira Semi Condensed",sans-serif';c0.textAlign='center';c0.fillStyle=col;c0.fillText(`${q.bn.toUpperCase()} · ${Math.round(d)} m${inr?' · IN RANGE':''}`,x,y-s-6)}c0.restore()}
{const o=pfHud;pfHud=function(){const r=o.apply(this,arguments);try{lbHud(octx)}catch(e){if(!lbHud.err){lbHud.err=1;console.error(e)}}return r}}
