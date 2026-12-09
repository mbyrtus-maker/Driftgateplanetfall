// ============================================================ STEP 8c ART: the Builders' gear (8 Dec 2026; Fable; graphics only)
// The two unique on-foot items of the ancient vaults (16…yo_hunt.js) get their own look. No rule, number or store is touched.
// The language both share, "gate-metal": a dark blue-black metal with pale worn edges, no bolts and no vents, cut with seams
// that hold a cold blue-white light, and broken rings (a driftgate in small) wherever the thing does its work.
//   The Builder's lance   in the hand: no barrel, two tines with an open channel between them, three broken rings that turn
//                         about the channel (they whirl and slide back at a shot), a lit core, an open-frame stock, dorsal
//                         fins (its heat shows there). Its beam: a thin blue-white line in a violet sheath that hangs for a
//                         moment, with rings opening along it and one at the strike. Other pilots see it in your hands.
//   Gate-weave            on a pilot seen by others: dark scale-weave with lit seams, a gate emblem on the chest, a broken
//                         halo behind the helmet (the pilot's own colour stays on their trim). Your own arms in first
//                         person wear it. On the HUD the armour icon and bar become a gate ring and a woven blue bar.
//   The vault's drones    (16…yp_vdrone.js) GHOSTLIGHT a slim shard with one eye, a figure of light with echoes while it is out
//                         through the walls; HALO a lens in a wide ring, its ward bands of gold light turning about you;
//                         KEYSTONE an arch's wedge stone with a keyhole and teeth; SPINDLE a small lance, firing the lance's beam.
// Co-op: the host tells guests who carries which (m.ga on the boarding snapshot: looks only).
const GA={M:[.17,.19,.27],P:[.3,.33,.43],E:[.44,.48,.6],D:[.07,.08,.12],L:[.55,.85,1],V:[.62,.5,1],beamC:[5/9,7/9,1],trailT:.55,arm:false,dv:null,dph:0,W:[1,1,1],q1:{x:0,y:0,z:0,w:1},q2:{x:0,y:0,z:0,w:1},q3:{x:0,y:0,z:0,w:1},c:new Float32Array(3)};
// an arc of a ring about the z axis: a square tube, its inner face lit
function gaArc(g,R,r,d,a0,a1,n,col,ci,em,eo){for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,P=(t,rr,z)=>[Math.cos(t)*rr,Math.sin(t)*rr,z],C=[Math.cos((a+b)/2)*R,Math.sin((a+b)/2)*R,0];
    g.quad(P(a,R+r,-d),P(b,R+r,-d),P(b,R+r,d),P(a,R+r,d),col,eo||0,C);g.quad(P(a,R-r,-d),P(b,R-r,-d),P(b,R-r,d),P(a,R-r,d),ci,em,C);g.quad(P(a,R-r,d),P(b,R-r,d),P(b,R+r,d),P(a,R+r,d),col,eo||0,C);g.quad(P(a,R-r,-d),P(b,R-r,-d),P(b,R+r,-d),P(a,R+r,-d),col,eo||0,C);
    if(i===0)g.quad(P(a,R-r,-d),P(a,R+r,-d),P(a,R+r,d),P(a,R-r,d),col,eo||0,C);if(i===n-1)g.quad(P(b,R-r,-d),P(b,R+r,-d),P(b,R+r,d),P(b,R-r,d),col,eo||0,C)}}
function gaMesh(k){const key='ga_'+k;if(MESH[key])return MESH[key];const g=new GB(),M=GA.M,P=GA.P,E=GA.E,D=GA.D,L=GA.L,V=GA.V,rx=cvRx(Math.PI/2),rz=qAxis(0,0,1,Math.PI/2,{x:0,y:0,z:0,w:1});
  if(k==='gun_gatelance'){
    // the body: a faceted block with a pale worn back-plate; the cell seats under it as in the rifle
    bdExt(g,[[-.14,-.04],[.3,-.05],[.4,-.015],[.4,.05],[.3,.085],[-.05,.085],[-.14,.05]],.066,.014,M);bdExt(g,[[-.06,.083],[.28,.083],[.33,.101],[-.02,.101]],.04,.008,E);
    bdExt(g,[[.22,-.045],[.36,-.045],[.34,-.09],[.24,-.09]],.056,.012,P);
    // two tines and the open channel between them (the beam forms there): the upper runs long, the lower stops short
    bdExt(g,[[.4,.04],[1.1,.042],[1.2,.05],[1.12,.068],[.4,.085]],.03,.008,M);bdExt(g,[[.4,-.05],[.9,-.022],[1.0,-.012],[.96,-.004],[.4,-.004]],.03,.008,M);
    bdExt(g,[[.4,-.004],[.4,.04],[.46,.04],[.5,.018],[.46,-.004]],.05,.01,P);
    // dorsal fins along the upper tine (they shed the heat)
    for(let i=0;i<4;i++){const z=.5+i*.15;bdExt(g,[[z,.064],[z+.085,.064],[z+.03,.104-i*.006]],.007,.002,E)}
    // an open-frame stock: an upper bar, a lower strut, a curved butt
    bdExt(g,[[-.13,.05],[-.13,.02],[-.44,-.015],[-.47,.03],[-.44,.062]],.04,.01,M);bdExt(g,[[-.13,-.04],[-.13,-.012],[-.43,-.08],[-.47,-.1],[-.44,-.112]],.03,.008,M);bdExt(g,[[-.44,-.116],[-.485,-.106],[-.497,.052],[-.455,.064]],.052,.012,E);
    // the grip: a plain dark wedge with a touch-plate in place of a trigger
    bdExt(g,[[-.075,-.04],[-.01,-.04],[-.045,-.175],[-.105,-.165]],.04,.012,D);g.set(0,-.075,-.012,cvRx(-.27)).box(.014,.04,.004,L,.7);
    // the core seen through a six-sided port on each side, in a dark collar
    for(const sd of[-1,1]){g.set(sd*.0325,.02,.12,rz).cyl(.036,.036,.004,6,D);g.set(sd*.035,.02,.12,rz).cyl(.026,.026,.003,6,V,.9);g.set(sd*.0368,.02,.12,rz).cyl(.012,.012,.002,6,L,1);
      // seams of light: one long line and a run of slanted marks (no two the same length)
      g.set(sd*.0336,.064,.12).box(.002,.004,.42,L,.8);for(let i=0;i<5;i++)g.set(sd*.0336,-.012,-.06+i*.035+(i>2?.19:0),cvRx(.9)).box(.002,.016+(i*7%4)*.006,.004,L,.7);
      g.set(sd*.0156,.062,.78).box(.002,.003,.6,L,.6)}
    // the channel's lit walls, and a shard that hangs at its mouth
    g.set(0,.0395,.78).box(.01,.002,.66,L,.9);g.set(0,-.0035,.7).box(.01,.002,.5,L,.9);g.set(0,.018,1.075,rx).cyl(.0125,.001,.035,4,L,1);g.set(0,.018,1.04,rx).cyl(.001,.0125,.035,4,L,1);
    // the sight: a standing ring with a lit point, a low fork behind
    g.set(0,.106,.3).box(.008,.012,.012,M);g.T=null;g.set(0,.134,.3);gaArc(g,.02,.0035,.004,0,TAU,10,E,L,.6);g.set(0,.134,.3).box(.004,.004,.002,L,1);for(const sd of[-1,1])g.set(sd*.012,.108,-.02).box(.005,.016,.012,E)}
  else if(k==='vent_gatelance'){for(let i=0;i<4;i++){const z=.5+i*.15;g.T=null;bdExt(g,[[z,.066],[z+.08,.066],[z+.03,.1-i*.006]],.009,.002,[1,1,1],1)}g.set(0,.0395,.78).box(.011,.003,.66,[1,1,1],1)}
  // the channel's light and the core, drawn as light over the gun
  else if(k==='glow_gatelance'){g.set(0,.018,.74).box(.006,.03,.6,[1,1,1],1);for(const sd of[-1,1])g.set(sd*.037,.02,.12,rz).cyl(.024,.024,.002,6,[1,1,1],1);g.set(0,.018,1.058,rx).cyl(.016,.016,.07,4,[1,1,1],1)}
  // one of the lance's rings: three arcs with gaps, a stud on each (radius 1: it is scaled where it is drawn)
  else if(k==='ring'){for(let i=0;i<3;i++){const a=i*TAU/3;gaArc(g,1,.13,.1,a+.17,a+TAU/3-.17,6,E,L,.9);g.set(Math.cos(a+TAU/6)*1.15,Math.sin(a+TAU/6)*1.15,0,qAxis(0,0,1,a+TAU/6,{x:0,y:0,z:0,w:1})).box(.14,.3,.26,M)}}
  // the same ring as light (the beam's rings)
  else if(k==='ringfx'){for(let i=0;i<3;i++){const a=i*TAU/3;gaArc(g,1,.06,.03,a+.17,a+TAU/3-.17,6,[1,1,1],[1,1,1],1,1)}}
  // your own arm in gate-weave: the standard sleeve's shape in dark weave, lit bands, scale plates along the forearm
  else if(k==='arm_gw'){const S1=P,S2=[.13,.15,.22];
    g.set(0,0,-.2,rx).cyl(.058,.047,.3,12,S1);g.set(0,0,-.37,rx).cyl(.064,.058,.06,12,S2);g.set(0,-.012,-.425,null,1,.95,1).sphere(.07,5,9,D);g.set(0,-.17,-.52,cvRx(.56)).cyl(.076,.066,.34,12,S1);g.set(0,-.2,-.535,cvRx(.56)).cyl(.08,.074,.12,12,S2);g.set(0,-.33,-.62,cvRx(.56)).cyl(.09,.08,.08,12,S2);g.set(0,.012,-.16,rx).cyl(.05,.043,.17,12,S2);g.set(0,0,-.045,rx).cyl(.049,.044,.03,12,D);
    for(const z of[-.075,-.33])g.set(0,0,z,rx).cyl(z<-.2?.0655:.052,z<-.2?.0655:.052,.008,12,GA.L,.9,false);for(let i=0;i<4;i++)g.set(0,.057-i*.0012,-.1-i*.052,qAxis(0,1,0,Math.PI/4,{x:0,y:0,z:0,w:1})).box(.03,.006,.03,E);g.set(0,.06,-.18).box(.004,.003,.2,GA.L,.8);
    g.set(0,-.005,.01,null,1,.82,1.15).sphere(.046,6,10,D);for(let i=0;i<4;i++){g.set(0,.026-i*.021,.058,rz).cyl(.0115,.0115,.074,7,S2);g.set(.036,.026-i*.021,.04,cvRx(Math.PI/2)).cyl(.011,.011,.04,7,S2)}g.set(-.03,.04,.03,cvRx(1.1)).cyl(.013,.011,.06,7,S2);g.set(0,.035,-.01).box(.05,.012,.04,S1);g.set(0,.042,-.01).box(.028,.003,.018,GA.L,.8)}
  // the lance as others see it carried (the scale and grip of the figures' own gun)
  else if(k==='lance3'){g.set(0,.05,.08).box(.05,.09,.3,M);g.set(0,.098,.08).box(.03,.012,.24,E);g.set(0,.06,-.15).box(.034,.03,.2,M);g.set(0,.005,-.14,cvRx(-.25)).box(.026,.024,.2,M);g.set(0,.02,-.255).box(.044,.13,.03,E);g.set(0,-.03,.02,cvRx(.3)).box(.035,.1,.045,D);
    g.set(0,.09,.5).box(.024,.024,.56,M);g.set(0,.018,.42).box(.024,.02,.4,M);g.set(0,.054,.44).box(.008,.05,.42,L,1);for(const sd of[-1,1]){g.set(sd*.026,.05,.1).box(.003,.045,.045,V,1);g.set(sd*.026,.08,.1).box(.003,.006,.24,L,.9)}
    for(const z of[.38,.56]){g.T=null;g.set(0,.054,z);gaArc(g,.052,.009,.012,0,TAU,8,E,L,.9)}for(let i=0;i<3;i++)g.set(0,.112,.36+i*.14).box(.006,.03,.06,E)}
  // ---- the vault's four Builder drones (16…yp_vdrone.js): no rotors, each rides on four small broken rings; its light is its own colour
  else if(k==='dr_rotor'){g.set(0,0,0,rx);for(let i=0;i<3;i++){const a=i*TAU/3;gaArc(g,.08,.012,.008,a+.3,a+TAU/3-.3,4,E,L,.9)}}
  else if(k==='dr_none'){g.tri([0,0,0],[0,1e-5,0],[1e-5,0,0],D)}
  else if(k==='wardring'){for(let i=0;i<3;i++){const a=i*TAU/3;gaArc(g,1,.011,.011,a+.1,a+TAU/3-.1,10,[1,1,1],[1,1,1],1,1)}}
  else if(k.startsWith('dr_')){const Lc=(BRD.drones[k.slice(3)]||{col:L}).col,M=[.25,.28,.39],P=[.38,.42,.54],E=[.56,.6,.72];
    if(k==='dr_vphase'){
      // GHOSTLIGHT: a slim shard with one large eye and two swept fins
      bdExt(g,[[-.3,0],[-.05,.05],[.2,.035],[.3,0],[.18,-.03],[-.08,-.04]],.1,.035,M);bdExt(g,[[-.2,.03],[.1,.045],[.02,.062],[-.16,.05]],.05,.01,E);g.set(0,.0,.275).sphere(.042,5,8,Lc,1);g.set(0,.0,.25,rx).cyl(.05,.05,.02,8,D);
      g.set(0,.064,-.04).box(.006,.004,.24,Lc,.9);for(const sd of[-1,1]){g.set(sd*.07,0,-.12,qAxis(0,0,1,-sd*1.1,{x:0,y:0,z:0,w:1}));bdExt(g,[[-.2,0],[.12,0],[-.14,.1]],.008,.002,E);g.set(sd*.052,.0,.05).box(.003,.008,.2,Lc,.8)}}
    else if(k==='dr_vward'){
      // HALO: a lens-shaped core in a wide flat ring, a small lit crown over it
      g.set(0,0,0).cyl(.14,.14,.03,8,M);g.set(0,.035,0).cyl(.14,.06,.04,8,P);g.set(0,-.035,0).cyl(.06,.14,.04,8,P);g.set(0,0,0).cyl(.143,.143,.012,8,Lc,1,false);g.set(0,.06,0).cyl(.04,.04,.012,8,Lc,1);
      g.set(0,0,0,rx);gaArc(g,.225,.014,.007,0,TAU,16,E,Lc,1);g.set(0,.11,0,rx);for(let i=0;i<3;i++){const a=i*TAU/3;gaArc(g,.08,.007,.006,a+.2,a+TAU/3-.2,4,E,Lc,1,.3)}g.set(0,0,.143).box(.06,.018,.008,Lc,1)}
    else if(k==='dr_vkey'){
      // KEYSTONE: the wedge stone of an arch, a keyhole cut in its face, three teeth below
      g.set(0,0,0,cvRy(Math.PI/2));bdExt(g,[[-.09,-.08],[.09,-.08],[.14,.09],[-.14,.09]],.2,.03,M);g.set(0,.096,0).box(.25,.012,.17,E);g.set(0,.104,0).box(.2,.003,.012,Lc,.9);
      for(const sz of[-1,1]){g.set(0,.035,sz*.101,qAxis(0,0,1,Math.PI/4,{x:0,y:0,z:0,w:1})).box(.04,.04,.004,Lc,1);g.set(0,-.02,sz*.101).box(.014,.07,.004,Lc,1)}
      for(let i=0;i<3;i++)g.set(-.05+i*.05,-.105-(i%2)*.012,0).box(.022,.05+(i%2)*.024,.07,P);for(const sx of[-1,1])g.set(sx*.118,.0,0,qAxis(0,0,1,-sx*.29,{x:0,y:0,z:0,w:1})).box(.003,.12,.012,Lc,.8)}
    else{
      // SPINDLE: a spindle with the lance's own two tines and channel ahead of it, rings about them, tail vanes
      g.set(0,0,-.13,rx).cyl(.02,.065,.2,6,M);g.set(0,0,.03,rx).cyl(.065,.04,.12,6,P);g.set(0,.03,.2).box(.02,.016,.28,M);g.set(0,-.03,.17).box(.02,.016,.2,M);g.set(0,0,.19).box(.006,.044,.2,GA.L,1);
      for(const z of[.14,.25]){g.T=null;g.set(0,0,z);gaArc(g,z>.2?.046:.056,.008,.01,0,TAU,8,E,GA.L,.9)}for(const sd of[-1,1]){g.set(sd*.058,0,-.03).box(.003,.012,.1,Lc,.9);g.set(sd*.03,0,-.14,qAxis(0,0,1,-sd*Math.PI/2,{x:0,y:0,z:0,w:1}));bdExt(g,[[-.12,0],[.06,0],[-.1,.09]],.008,.002,E)}
      g.T=null;bdExt(g,[[-.26,.02],[-.06,.04],[-.22,.12]],.008,.002,E);g.set(0,0,-.235).sphere(.022,4,6,Lc,1)}}
  g.T=null;return MESH[key]=g.upload()}
{const o=bdGunMesh;bdGunMesh=function(k){if(k==='arm'&&GA.arm)return gaMesh('arm_gw');if(k==='gun_gatelance'||k==='vent_gatelance')return gaMesh(k);return o.apply(this,arguments)}}
BD_VW.gatelance={m:'gun_gatelance',v:'vent_gatelance',cell:[-.13,.3,1],two:1,fwd:.08};BD_MUZ.gatelance=1.24;
// ---- in the hand: the gun (the view-model code draws it from BD_VW), then its rings, turning, and its light
function gaViewLance(H,B,t,at,gx,gy,gz,VS,sw){const since=t-(B.lastShot===undefined?-9:B.lastShot),u=clamp(since/.9,0,1),e=1-(1-u)*(1-u)*(1-u),fl=(1-u)*(1-u),h=clamp(B.heat/BRD.heatMax,0,1),dead=sw>=0&&sw<.4;
  const put=(ly,lz,sc,spin)=>{qRot(_bgq2,0,ly*VS,lz*VS,_bgv);const ox=_bgv.x,oy=_bgv.y,oz=_bgv.z;qRot(cam.q,gx,gy,gz,_bgv);let q=_bgq2;if(spin){qMul(_bgq2,qAxis(0,0,1,spin,GA.q1),GA.q2);q=GA.q2}mModel(MM,_bgv.x+ox,_bgv.y+oy,_bgv.z+oz,q,VS*sc,VS*sc,VS*sc)};
  const R=[[.56,.05,1],[.76,.043,-1],[.95,.036,1]];
  // a third of a turn at each shot (the arcs repeat every third, so the ring is back where it began), and a slide back
  for(let i=0;i<3;i++){const r=R[i];put(.018,r[0]-.07*fl*(1-i*.25),r[1],r[2]*(t*(.35+i*.12)+e*TAU/3)+i);GA.c[0]=1+fl;GA.c[1]=1+fl;GA.c[2]=1+fl;drawMesh(gaMesh('ring'),MM,GA.c)}
  G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);const a=dead?.06:(.3+.1*Math.sin(t*2.3)+.9*fl)*(B.lock>0?.5+.4*Math.sin(t*14):1);
  GA.c[0]=GA.L[0]+(1-GA.L[0])*Math.max(h,fl);GA.c[1]=GA.L[1]+(.95-GA.L[1])*fl;GA.c[2]=1;put(0,0,1,0);drawMesh(gaMesh('glow_gatelance'),MM,GA.c,ZERO3,a);
  for(let i=0;i<3;i++){const r=R[i];put(.018,r[0]-.07*fl*(1-i*.25),r[1]*.93,r[2]*(t*(.35+i*.12)+e*TAU/3)+i);drawMesh(gaMesh('ringfx'),MM,GA.c,ZERO3,dead?.05:.25+.75*fl)}
  G.disable(G.BLEND);G.depthMask(true)}
{const o=bdViewGun;bdViewGun=function(H,B,t,at,gx,gy,gz,VS,sw){const gw=!!(B&&B.arm==='gateweave'),a0=BD_ARM[0],a1=BD_ARM[1],a2=BD_ARM[2];if(gw){GA.arm=true;BD_ARM[0]=BD_ARM[1]=BD_ARM[2]=1}
  try{o.apply(this,arguments)}finally{GA.arm=false;BD_ARM[0]=a0;BD_ARM[1]=a1;BD_ARM[2]=a2}
  if(B&&B.wpn==='gatelance'&&!(H&&H.manEmp))try{gaViewLance(H,B,t,at,gx,gy,gz,VS,sw)}catch(e){lrErr(e)}}}
// ---- the beam: the lance's shots are marked as they are made (a colour, a width: nothing a rule reads)
{const o=bdShoot;bdShoot=function(H){const B=H&&H.bd,n0=B&&B.fx?B.fx.length:0;const r=o.apply(this,arguments);try{if(B&&B.wpn==='gatelance'&&B.fx)for(let i=n0;i<B.fx.length;i++){const q=B.fx[i];q.c=GA.beamC;q.w=.03;q.gl=1}}catch(e){}return r}}
// a guest is sent a beam's colour in ninths: the lance's own colour is how a guest knows it
function gaIsLance(q){if(q.gl||q.lance)return true;const c=q.c;return!!c&&Math.round(c[0]*9)===5&&Math.round(c[1]*9)===7&&Math.round(c[2]*9)===9}
function gaBeams(H,rel,t){const B=H.bd;if(!B)return;let T=H._gaTr||(H._gaTr=[]);
  for(const q of B.fx||[])if(!q._ga&&gaIsLance(q)){q._ga=1;let a=q.a;if(!a)try{a=bdBeamFrom(H,q)}catch(e){}if(a&&q.b)T.push({a:[a[0],a[1],a[2]],b:[q.b[0],q.b[1],q.b[2]],t:q.t})}
  if(!T.length)return;if(T.some(q=>t-q.t>=GA.trailT||t<q.t))T=H._gaTr=T.filter(q=>t-q.t<GA.trailT&&t>=q.t);if(!T.length)return;
  const cube=htUnit('cube'),ring=gaMesh('ringfx'),c=GA.c;G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  for(const q of T){const dx=q.b[0]-q.a[0],dy=q.b[1]-q.a[1],dz=q.b[2]-q.a[2],L=Math.hypot(dx,dy,dz)||1,u=(t-q.t)/GA.trailT,k=1-u;qMul(H.q,qLook(dx,dy,dz,0,1,0,GA.q1),GA.q2);
    // the line that hangs, in its violet sheath
    {const w=.008+.022*k*k;rel((q.a[0]+q.b[0])/2,(q.a[1]+q.b[1])/2,(q.a[2]+q.b[2])/2,GA.q2,w,w,L);c[0]=.75;c[1]=.92;c[2]=1;drawMesh(cube,MM,c,ZERO3,k*k);
      rel((q.a[0]+q.b[0])/2,(q.a[1]+q.b[1])/2,(q.a[2]+q.b[2])/2,GA.q2,w*2.4,w*2.4,L);c[0]=.3;c[1]=.22;c[2]=.85;drawMesh(cube,MM,c,ZERO3,.3*k)}
    // rings opening along it, turning (alternately each way), and one at the strike
    const n=Math.min(10,Math.floor(L/2.4));c[0]=GA.L[0];c[1]=GA.L[1];c[2]=GA.L[2];
    for(let i=1;i<=n;i++){const s=i/(n+1),uu=clamp(u*1.6-s*.5,0,1);if(uu<=0||uu>=1)continue;qMul(GA.q2,qAxis(0,0,1,(i%2?1:-1)*(t*3+i),GA.q3),GA.q3);rel(q.a[0]+dx*s,q.a[1]+dy*s,q.a[2]+dz*s,GA.q3,.07+.22*uu);drawMesh(ring,MM,c,ZERO3,(1-uu)*.9)}
    qMul(GA.q2,qAxis(0,0,1,t*4,GA.q3),GA.q3);rel(q.b[0]-dx/L*.05,q.b[1]-dy/L*.05,q.b[2]-dz/L*.05,GA.q3,.12+.6*u);drawMesh(ring,MM,c,ZERO3,k);rel(q.b[0],q.b[1],q.b[2],GA.q2,.28*k*k);c[0]=.8;c[1]=.95;c[2]=1;drawMesh(cube,MM,c,ZERO3,k)}
  G.disable(G.BLEND);G.depthMask(true)}
// ---- the vault's drones: each its own model in place of the standard drone's (the standard drawing does the placing and banking)
{const o=bdDroneMesh2;bdDroneMesh2=function(part){if(GA.dv)return gaMesh(GA.dph?'dr_none':part==='blade'?'dr_rotor':'dr_'+GA.dv);return o.apply(this,arguments)}}
// GHOSTLIGHT out through the walls: not solid at all, a flickering figure of light, three fading echoes behind it, a ring about it
function gaDroneFx(H,rel,t){const B=H.bd,D=B.drone;if(!D||!D.vk||D.offT)return;const ph=D.vk==='vphase'&&D.scout&&D.scout.phase,c=GA.c,K=BRD.drones[D.vk];
  qMul(H.q,qAxis(0,1,0,D.yw===undefined?H.yaw:D.yw,GA.q1),GA.q2);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  if(ph){const sp=Math.hypot(D.vx||0,D.vz||0)||1,ux=(D.vx||0)/sp,uz=(D.vz||0)/sp,fl=.55+.25*Math.sin(t*31)+.2*Math.sin(t*47+1),m=gaMesh('dr_vphase');G.disable(G.DEPTH_TEST);
    for(let i=3;i>=0;i--){const d=i*.28*Math.min(1,sp/3);c[0]=2.2;c[1]=3;c[2]=3.6;rel(D.x-ux*d,D.y,D.z-uz*d,GA.q2,1+i*.06);drawMesh(m,MM,c,ZERO3,fl*(i?.28/i:.85))}
    qMul(H.q,qAxis(0,1,0,t*2.2,GA.q1),GA.q3);c[0]=K.col[0];c[1]=K.col[1];c[2]=K.col[2];rel(D.x,D.y,D.z,GA.q3,.34+.05*Math.sin(t*5));drawMesh(gaMesh('wardring'),MM,c,ZERO3,.7*fl);
    qMul(H.q,qMul(qAxis(0,1,0,-t*1.7,GA.q1),qAxis(1,0,0,Math.PI/2,GA.q3),GA.q3),GA.q3);rel(D.x,D.y,D.z,GA.q3,.42);drawMesh(gaMesh('wardring'),MM,c,ZERO3,.5*fl);G.enable(G.DEPTH_TEST)}
  // HALO with its ward up: its ring burns
  else if(D.vk==='vward'&&B.ward&&t<B.ward.until){qMul(H.q,qMul(qAxis(0,1,0,t*1.5,GA.q1),qAxis(1,0,0,Math.PI/2,GA.q3),GA.q3),GA.q3);c[0]=K.col[0];c[1]=K.col[1];c[2]=K.col[2];rel(D.x,D.y,D.z,GA.q3,.3+.03*Math.sin(t*6));drawMesh(gaMesh('wardring'),MM,c,ZERO3,.8)}
  G.disable(G.BLEND);G.depthMask(true)}
// the ward about you (you stand inside it): bands of light turning about you, in HALO's colour; fainter as its pool drains, a
// white flash when it takes a hit, fading out in its last half second
function gaWard(H,rel,t){const B=H.bd,W0=B.ward;if(!W0||t>=W0.until||B.down)return;const fr=clamp(W0.pool/(W0.max||1),0,1),hit=clamp(1-(t-(W0.hitT===undefined?-9:W0.hitT))/.3,0,1),end=clamp((W0.until-t)/.5,0,1),a=((.09+.25*fr)*(.85+.15*Math.sin(t*3))+.45*hit)*end;
  const e=bdEye(H),cx=e[0],cy=e[1]-.72,cz=e[2],R=1.5,K=BRD.drones.vward||{col:[1,.85,.45]},c=GA.c,m=gaMesh('wardring');c[0]=K.col[0]+(1-K.col[0])*hit;c[1]=K.col[1]+(1-K.col[1])*hit;c[2]=K.col[2]+(1-K.col[2])*hit;
  G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  // level bands (none at eye height), then three upright ones turning
  const hs=[-1.05,-.4,1.3];for(let i=0;i<3;i++){const h=hs[i],r=Math.sqrt(R*R-h*h);qMul(H.q,qMul(qAxis(0,1,0,(i%2?-1:1)*t*.6+i,GA.q1),qAxis(1,0,0,Math.PI/2,GA.q3),GA.q3),GA.q3);rel(cx,cy+h,cz,GA.q3,r);drawMesh(m,MM,c,ZERO3,a)}
  for(let i=0;i<3;i++){qMul(H.q,qMul(qAxis(0,1,0,t*.35+i*Math.PI/3,GA.q1),qAxis(0,0,1,t*.5*(i%2?1:-1),GA.q3),GA.q3),GA.q3);rel(cx,cy,cz,GA.q3,R*(1+hit*.04));drawMesh(m,MM,c,ZERO3,a*.8)}
  G.disable(G.BLEND);G.depthMask(true)}
// SPINDLE's shots are the lance's own beam (the colour is what a guest is sent)
{const o=bdDroneTick;bdDroneTick=function(H,dt){const B=H&&H.bd,n=B&&B.fx?B.fx.length:0;const r=o.apply(this,arguments);try{if(B&&B.fx)for(let i=n;i<B.fx.length;i++)if(B.fx[i].lance){B.fx[i].c=GA.beamC;B.fx[i].gl=1}}catch(e){}return r}}
// (the sites hold bdView and bdHud themselves, so the hooks go on each fighting site's own post and hud)
function gaSites(){const L=[];for(const ST of[typeof BD_SHIP==='object'?BD_SHIP:null,typeof BD_WRK==='object'?BD_WRK:null,typeof BD_DRILL==='object'?BD_DRILL:null])if(ST&&ST.def&&!L.includes(ST))L.push(ST);return L}
for(const ST of gaSites()){const o=ST.def.post;if(!o)continue;ST.def.post=function(H,rel,t){const B=H&&H.bd,D=B&&B.drone,T=D&&D.vk&&BRD.drones[D.vk]?BRD.drones[D.k||'combat']:null,c0=T&&T.col;
  if(T){GA.dv=D.vk;GA.dph=D.vk==='vphase'&&D.scout&&D.scout.phase&&!D.offT?1:0;T.col=GA.W}let r;try{r=o.apply(this,arguments)}finally{GA.dv=null;if(T)T.col=c0}
  try{if(B){gaDroneFx(H,rel,t);gaWard(H,rel,t);gaBeams(H,rel,t)}}catch(e){lrErr(e)}return r}}
// ---- seen by others: the lance in a pilot's hands, gate-weave on a pilot's body
{const o=iwGunMesh;iwGunMesh=function(L){if(L&&L.gl)return gaMesh('lance3');return o.apply(this,arguments)}}
{const o=IW_ART.kit;IW_ART.kit=function(k,L,B,SP){if(L.kit!=='gateweave')return o?o.apply(this,arguments):undefined;const P=GA.P,E=GA.E,D=GA.D,Lt=GA.L,M=GA.M;
  if(k==='torso'){
    // a chest plate with the gate on it (a lit ring), rows of scales below, two seams of light from shoulder to belt
    B(0,.4,.132,.34,.17,.02,P);SP(0,.4,.146,.062,.062,.008,D);SP(0,.4,.15,.047,.047,.007,Lt,.95);SP(0,.4,.154,.027,.027,.007,D);
    for(let r=0;r<3;r++)for(let i=0;i<(r%2?3:4);i++)SP((i-(r%2?1:1.5))*.085,.265-r*.062,.128,.05,.042,.014,r%2?E:P);
    for(const s of[-1,1]){B(s*.165,.3,.134,.007,.42,.006,Lt,.8);B(s*.205,.525,0,.13,.035,.27,P);B(s*.272,.525,0,.006,.02,.2,Lt,.8)}B(0,.09,.134,.32,.007,.006,Lt,.7);
    // the back: a ridge of plates with a lit spine, and a broken halo that stands behind the helmet
    for(let i=0;i<4;i++)B(0,.15+i*.1,-.135,.11-.012*i,.075,.03,i%2?E:P);B(0,.3,-.153,.012,.38,.005,Lt,.85);
    for(let i=0;i<5;i++){if(i===2)continue;const a=(.2+i*.15)*Math.PI,x=Math.cos(a)*.235,y=.63+Math.sin(a)*.235;B(x,y,-.15,.06,.06,.024,E);B(x,y,-.136,.024,.024,.008,Lt,1)}B(0,.6,-.15,.03,.1,.024,M)}
  else if(k==='pelvis'){B(0,.1,0,.39,.045,.26,E);for(const s of[-1,1])B(s*.14,-.03,.105,.1,.15,.02,P);B(0,.1,.132,.05,.03,.01,Lt,.9)}
  else if(k==='head'){B(0,.385,-.01,.03,.03,.22,E);B(0,.305,.142,.15,.01,.02,Lt,1);for(const s of[-1,1])B(s*.15,.14,.05,.02,.1,.13,P)}
  else if(k==='uarmL'||k==='uarmR'){const s=k==='uarmL'?1:-1;SP(s*.02,-.02,0,.115,.06,.12,P);B(s*.02,-.095,0,.15,.02,.16,E);B(s*.078,-.17,0,.006,.12,.03,Lt,.75)}
  else if(k==='farm'){B(0,-.16,0,.125,.15,.135,P);B(0,-.245,0,.132,.012,.142,Lt,.85);B(0,-.08,0,.132,.012,.142,E)}
  else if(k==='thigh'){B(0,-.18,.09,.12,.22,.02,P);B(0,-.31,.094,.09,.008,.014,Lt,.75);for(const s of[-1,1])B(s*.08,-.2,0,.012,.26,.1,E)}
  else if(k==='shin'){SP(0,0,.055,.08,.08,.07,E);B(0,-.2,.085,.11,.27,.025,P);B(0,-.2,.1,.008,.2,.006,Lt,.85)}}}
// what a pilot's figure wears: the weave changes its metal (never the pilot's own colour, L.C) and gives every wearer the helmet
function gaWear(L,weave,lance){if(!L)return;L.gl=lance?1:0;
  if(weave&&L.kit!=='gateweave'){L._ga={A:L.A,B:L.B,V:L.V,vi:L.vi,kit:L.kit};L.A=GA.M;L.B=GA.P;L.V=[.1,.2,.34];L.vi=0;L.kit='gateweave'}
  else if(!weave&&L.kit==='gateweave'&&L._ga){L.A=L._ga.A;L.B=L._ga.B;L.V=L._ga.V;L.vi=L._ga.vi;L.kit=L._ga.kit;L._ga=null}}
// the host: each guest's figure from what they carry; what guests are told (the host's own gear, and each other's)
{const o=bdcHostTick;bdcHostTick=function(H,dt){const r=o.apply(this,arguments);try{if(H&&H.bd&&H.bd.mates)for(const M of bdMates(H.bd))if(M.nn&&M.nn.fig&&M.B)gaWear(M.nn.fig.L,M.B.arm==='gateweave',M.B.wpn==='gatelance')}catch(e){lrErr(e)}return r}}
{const o=bdcSnap;bdcSnap=function(H,M){const out=o.apply(this,arguments);try{const B=H.bd,row=(id,b)=>{const w=b.wpn==='gatelance'?1:0,a=b.arm==='gateweave'?1:0;return w||a?[id,w,a]:null},ga=[row(NET.me,B)];for(const m of bdMates(B))if(m!==M&&m.B)ga.push(row(m.pid,m.B));const L=ga.filter(Boolean);if(L.length)out.ga=L}catch(e){}return out}}
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{const by={};for(const x of m.ga||[])by[x[0]]=x;for(const id in H.cg.pl){const n=H.cg.pl[id],x=by[id];if(n&&n.fig)gaWear(n.fig.L,!!(x&&x[2]),!!(x&&x[1]))}}catch(e){lrErr(e)}return r}}
// ---- the HUD: gate-weave's own armour icon and bar; a small gate mark by the lance's name
function gaHudRing(c,x,y,R,col,lw){c.strokeStyle=col;c.lineWidth=lw;for(let i=0;i<3;i++){const a=i*TAU/3-Math.PI/2+.22;c.beginPath();c.arc(x,y,R,a,a+TAU/3-.44);c.stroke()}}
function gaHud(H,c,SF){try{const B=H&&H.bd;if(!B||B.hide||B.down)return;const gC='#9fdcff';
    if(B.arm==='gateweave'){const x=54,y=VH-74,w=196,v=clamp(B.armor/(B.armorMax||BRD.armor),0,1);c.save();
      // the icon: a broken ring about a woven knot
      c.fillStyle='rgb(10,13,20)';c.beginPath();c.arc(38,VH-69,11.5,0,TAU);c.fill();gaHudRing(c,38,VH-69,8.4,gC,1.8);c.strokeStyle=gC;c.lineWidth=1.3;c.beginPath();c.moveTo(38,VH-73.4);c.lineTo(42.4,VH-69);c.lineTo(38,VH-64.6);c.lineTo(33.6,VH-69);c.closePath();c.stroke();c.fillStyle='#e6f6ff';c.fillRect(37,VH-70,2,2);
      // the bar: dark gate-metal, a cold blue fill, the weave cut across it
      c.fillStyle='rgb(18,23,34)';c.fillRect(x,y,w,10);const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#4f9fe0');g.addColorStop(1,'#bfeaff');c.fillStyle=g;c.fillRect(x,y,w*v,10);
      c.beginPath();c.rect(x,y,w*v,10);c.clip();c.strokeStyle='rgba(10,16,30,.5)';c.lineWidth=1;c.beginPath();for(let i=-10;i<w;i+=7){c.moveTo(x+i,y+10);c.lineTo(x+i+10,y);c.moveTo(x+i,y);c.lineTo(x+i+10,y+10)}c.stroke();c.restore()}
    if(B.wpn==='gatelance'&&!H.manEmp){c.save();c.font=`700 11px ${SF}`;const hx=VW-262,tw=c.measureText(bdW(B).name.toUpperCase()).width;gaHudRing(c,hx+tw+12,VH-88,4.6,gC,1.5);c.fillStyle='#e6f6ff';c.fillRect(hx+tw+11,VH-89,2,2);c.restore()}}catch(e){lrErr(e)}}
for(const ST of gaSites()){const o=ST.def.hud;if(!o)continue;ST.def.hud=function(H,c,SF,near){const r=o.apply(this,arguments);gaHud(H,c,SF);return r}}
