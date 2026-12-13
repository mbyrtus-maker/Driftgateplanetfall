//@src persist/1355_baypass.js
// ============================================================ docking bays: on the hull, roomier, a second graphics pass (Matt, 13 Dec 2026; persistent galaxy only)
// Matt: "That bay. Isn't even on the ship" (a Freehold Escort, seen from astern), then "Add a second graphical pass on all the
// bays to add a little more space on the corvettes docking". Graphics only: who may dock where, the timings and every message
// are unchanged (643_bays.js, 646_baydock.js).
//  - The Freehold Escort (dz_marshal) carries its 'bay' point 1.21 model units aft, past the stern, where 643's belly bay
//    (a mouth set on the hull straight above or below the point) found no hull and was left floating behind the engines. It
//    now opens downward from the flat of its keel forward of the wings, like the other lines' Escorts. Every other capital's
//    bay meets its hull (checked on all 15 capital models).
//  - A corvette is about 132 m long and up to 90 m across; the bays were cut for fighters (a capital's mouth 28 to 52 m
//    wide, a station's 58). Capital bays are now BPS.cap times as large (a carrier's BPS.car, as far as the next door allows), stations', depots' and outposts' BPS.st times, and
//    deeper, so a corvette's wings clear the frame as it flies in. The Unbound Ravager's bays stay as they were: its main
//    batteries stand 1.8 m from them (tools/tests/bay_dock.py section 1).
//  - The frame gets the line's guide lights round its face, chevrons on the sill pointing in, a hazard-striped lip and a lit
//    bay number over the mouth; the hangar behind gets a landing pad marked out on its deck, docking clamps either side of
//    it and a floodlight gantry.
const BPS={cap:1.45,car:2,st:1.6,dep:1.3};
BAY.cap.dz_marshal=[{o:[0,-.2,.25],n:[0,-1,0],u:[1,0,0],w:.16,h:.085,d:.16}];
// the capitals' bays, larger (the specs are in the model's units and seated on the hull from these)
{const o=baySpecs;baySpecs=function(mk,e){const L=o.apply(this,arguments);if(!L||!L.length||e&&e.side==='brood')return L;if(L._bps)return L;
  // the Ravager's bays sit 1.8 m from its main batteries: no room to grow them
  if(mk==='dz_ravager')return L;
  const car=e&&e.tok&&isCar(e.tok),f=car?BPS.car:BPS.cap;
  // as large as the hull allows: no wider than halfway to the next mouth on the same face
  const R=L.map((sp,i)=>{let w=sp.w*f;for(let j=0;j<L.length;j++){if(j===i)continue;const q=L[j];if(Math.abs(q.n[0]-sp.n[0])+Math.abs(q.n[1]-sp.n[1])+Math.abs(q.n[2]-sp.n[2])>.1)continue;const dd=Math.hypot(q.o[0]-sp.o[0],q.o[1]-sp.o[1],q.o[2]-sp.o[2]);w=Math.min(w,dd/2-.008)}
    const g=Math.max(1,w/sp.w);return Object.assign({},sp,{w,h:sp.h*Math.min(f,g*1.05),d:sp.d*BPS.dep})});R._bps=1;if(BAY.cap[mk]===L)BAY.cap[mk]=R;return R}}
// the stations', depots' and outposts' bays, larger (their mouths are sized in metres from the station's radius)
{const o=bayDescs;bayDescs=function(E){const D=o.apply(this,arguments);try{if(D&&D.length&&E&&(E.type==='station'||E.type==='outpost')&&!D._bps){for(const b of D){if(b.sty==='brood')continue;b.w*=BPS.st;b.h*=BPS.st;b.d*=BPS.dep;b.zb*=BPS.st}D._bps=1}}catch(e){}return D}}
// ---- the frame: guide lights, chevrons, a hazard lip and the bay number
{const o=bayFrameMesh;bayFrameMesh=function(sty,w,h,zb){const base=o.apply(this,arguments);if(sty==='brood'||!base||!base.data)return base;const key='byf2'+sty+Math.round(w*8)+'_'+Math.round(h*8)+'_'+Math.round(zb*8);if(MESH[key])return MESH[key];
  const g=new GB();g.d=Array.from(base.data);g.T=null;const S0=BAY.sty[sty],C=bayPal(sty),lamp=S0.lamp,O=bayOutline(sty,w,h),t=h*(sty==='varkesh'?.42:sty==='ostrova'?.2:.3),zf=h*(sty==='varkesh'?.34:.24),O1=bayGrow(O,t*.55),n=O1.length,HZ=[.95,.72,.12],BK=[.07,.07,.08];
  // guide lights round the face, every so often along the outline, alternating the line's light and its accent
  let per=0;for(let i=0;i<n;i++){const a=O1[i],b=O1[(i+1)%n];per+=Math.hypot(b[0]-a[0],b[1]-a[1])}const step=per/Math.max(10,Math.round(per/(h*.42)));let acc=0,k=0;
  for(let i=0;i<n;i++){const a=O1[i],b=O1[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);while(acc<=L){const f=acc/L,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;g.set(x,y,zf+h*.02).box(h*.07,h*.07,h*.05,k++%2?C.ac:lamp,1);acc+=step}acc-=L}
  // chevrons on the sill, pointing in toward the mouth
  for(let c=-2;c<=2;c++){const x=c*w*.32;for(const s of[-1,1])g.set(x+s*w*.045,-(h+t*.5),zf+h*.02,qAxis(0,0,1,s*.6,q0())).box(w*.1,h*.05,h*.03,lamp,.95)}
  // a hazard-striped lip along the bottom of the mouth
  const ns=Math.max(6,Math.round(w*1.6/(h*.22)));for(let j=0;j<ns;j++){const x=-w*.86+(j+.5)*w*1.72/ns;g.set(x,-h*.98,zf*.6,qAxis(0,0,1,.5,q0())).box(w*1.72/ns*.5,h*.06,zf*.8,j%2?HZ:BK,j%2?.25:0)}
  // the bay number over the mouth, lit
  g.set(0,h+t*.95,zf+h*.02).box(w*.36,h*.2,h*.04,BK,0);g.set(0,h+t*.95,zf+h*.05).box(w*.3,h*.13,h*.02,mixC(lamp,[1,1,1],.3),.9);
  for(const s of[-1,1])g.set(s*w*.24,h+t*.95,zf+h*.06).box(h*.06,h*.06,h*.02,HZ,1);
  g.T=null;return MESH[key]=g.upload()}}
// ---- the hangar: a landing pad, clamps and a floodlight gantry
{const o=bayInteriorMesh;bayInteriorMesh=function(sty,w,h,d){const base=o.apply(this,arguments);if(sty==='brood'||!base||!base.data)return base;const key='byi2'+sty+Math.round(w*8)+'_'+Math.round(h*8)+'_'+Math.round(d*8);if(MESH[key])return MESH[key];
  const g=new GB();g.d=Array.from(base.data);g.T=null;const S0=BAY.sty[sty],lamp=S0.lamp,X=w*1.5,yF=-h*1.02,yC=h*1.55,Z=-d,e=h*.014,HZ=[.95,.72,.12],DK=scaleC(S0.deck,.55);
  // the pad: an outlined rectangle with corner marks and a centre ring, mid-hangar
  const pz=Z*.55,pw=w*.62,pd=Math.min(d*.32,w*.9);for(const s of[-1,1]){g.set(s*pw,yF+e*2,pz).box(w*.03,e,pd*2,HZ,.7);g.set(0,yF+e*2,pz+s*pd).box(pw*2,e,w*.03,HZ,.7)}
  for(let i=0;i<16;i++){const a=i/16*TAU;g.set(Math.cos(a)*pw*.45,yF+e*2.2,pz+Math.sin(a)*pw*.45,qAxis(0,1,0,-a,q0())).box(w*.025,e,pw*.16,lamp,.85)}
  // clamps either side of the pad
  for(const s of[-1,1])for(const z of[pz-pd*.6,pz+pd*.6]){g.set(s*(pw+w*.12),yF+h*.12,z).box(w*.12,h*.24,w*.14,DK,.1);g.set(s*(pw+w*.05),yF+h*.2,z).box(w*.08,h*.06,w*.1,HZ,.4)}
  // a floodlight gantry across the hangar over the pad
  g.set(0,yC-h*.2,pz).box(X*1.9,h*.1,h*.14,DK,.1);for(let i=-2;i<=2;i++)g.set(i*X*.36,yC-h*.3,pz).box(w*.12,h*.06,h*.12,mixC(lamp,[1,1,1],.4),1);
  g.T=null;const m=g.upload();m.yF=base.yF;m.X=base.X;return MESH[key]=m}}
