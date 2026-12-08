//@src 16zzzzzzzzzzzzzzzzz_bays.js
// ============================================================ docking bays (Planetfall, 2 Dec 2026)
// The user: "Graphics work on docking bays. Should be glowing transparent blueish doors that allow you to see the internal
// hangar bay slightly as you approach. These would apply to stations, carriers, the corvette module, destroyers, escorts
// (they allow players to dock). The ships disappear once 'docked' and they launch from the same bay when they depart."
// Presentation only: no rule, price, permission or multiplayer message changes. What this file adds:
//  - a bay at every docking port of a station, depot or outpost, on every capital ship (a carrier's two bow bays, an
//    escort's and a destroyer's belly bay, the Ravager's, the Brood's membranes) and on a corvette's Hangar Bay module;
//    (2 Dec 2026: the carriers have no flight deck and are built round their hangars, with more bays than two: BAY.car)
//  - each bay is a collar set on the hull round a recessed mouth, a translucent glowing field across the mouth (a soft
//    ripple and shimmer, brightest at its rim), and a lit hangar behind it: deck, lamps, ribs, a parked craft. The hangar
//    is drawn only through the mouth (a stencil portal), so it can sit inside any hull without cutting the model. The
//    field thins as you come closer and as you face it squarely, so the hangar shows more clearly on approach;
//  - each line has its own bay: Halcyon rounded and pale with teal light, Varkesh an armoured chamfered jaw with amber
//    lamps, Ostrova a pointed arch with a halo ring and crystal pylons, the Unbound a patched scrap frame whose field
//    flickers, the freeports and the Freehold a plain work bay; the Brood has no field at all but a veined membrane;
//  - docking flies in through the field and launching comes back out through it: your own ship at a port (the existing 5 s
//    docking, its end point moved inside the bay), on a capital ship (the berth is now the bay: no ship is left clamped to
//    the hull), a carrier's craft (launched from the bow bays, landing craft fly into them), AI ships that dock at a
//    station (they fly into the nearest bay as they leave the world) and that launch from one, and a corvette's hangar
//    (drones, your own fighter, a guest).
// State is untouched: a ship that the game removes is removed at the same moment as before; what flies into the bay after
// that is a drawing of it (W.bayFx). Launch points move to the bay mouth.
const BAY={proud:5,far:70,cull:420,ghostMax:24,st:null,
  // field colours (centre, rim) and hangar light per line; mode 0 a steady field, .5 a flickering one, 1 a membrane
  sty:{halcyon:{c:[.16,.5,1],c2:[.5,.84,1],lamp:[.72,.95,1],deck:[.5,.54,.58],wall:[.4,.44,.5],mode:0},
    varkesh:{c:[.14,.4,1],c2:[.46,.7,1],lamp:[1,.66,.3],deck:[.3,.29,.29],wall:[.24,.23,.24],mode:0},
    ostrova:{c:[.3,.36,1],c2:[.66,.6,1],lamp:[.74,.62,1],deck:[.4,.38,.5],wall:[.3,.28,.42],mode:0},
    pirate:{c:[.18,.48,.95],c2:[.55,.8,1],lamp:[1,.78,.42],deck:[.36,.32,.27],wall:[.27,.24,.2],mode:.5},
    brood:{c:[.18,.62,.6],c2:[.62,1,.82],lamp:[.75,1,.5],deck:[.34,.2,.24],wall:[.26,.15,.19],mode:1},
    free:{c:[.18,.5,1],c2:[.55,.82,1],lamp:[.95,.95,.88],deck:[.44,.44,.43],wall:[.34,.34,.35],mode:0}},
  // capital ships' bays, in model units: a ray from o along -n finds the hull; w, h half-sizes of the mouth, d its depth
  cap:{}};
const _byq=q0(),_byq2=q0(),_byv={x:0,y:0,z:0},_byw={x:0,y:0,z:0,nx:0,ny:0,nz:1,ux:0,uy:1,uz:0,q:q0(),b:null},_byw2={x:0,y:0,z:0,nx:0,ny:0,nz:1,ux:0,uy:1,uz:0,q:q0(),b:null};
// (2 Dec 2026) the carriers are built round their hangars, with no flight deck: a bay at each of the model's own 'bay'
// points, in the order the model lists them (launches and landings take them in turn, so the order alternates sides).
// Each entry: the way that mouth faces (n; forward when left out), its up (u) and its size where it differs.
BAY.car={dz_sovereign:[{},{},{},{}],dz_bastille:[{},{},{}],dz_homestead:[{},{}],
  dz_cathedral:[{},{n:[-1,0,0]},{},{n:[1,0,0]}],
  dz_ravager:[{w:.09,h:.05,d:.26},{n:[0,-1,0],u:[1,0,0],w:.1,h:.055,d:.15}],
  // (2 Dec 2026, the user) the Halcyon destroyer's bay opens aft under its stern, the Ostrova destroyer's downward from the
  // gondola under its keel spar
  dz_peregrine:[{n:[0,0,-1],w:.1,h:.055,d:.3}],dz_prism:[{n:[0,-1,0],u:[1,0,0],w:.13,h:.07,d:.16}]};
function bayStyOf(fac){const f=fmFac(fac);return f==='pirate'?'pirate':f==='brood'?'brood':BAY.sty[f]?f:'free'}
// ---- where the bays are
// a model's surface along a ray (model units): the nearest hit, or -1
function bayRay(name,o,d){const M=MDL.i[name];if(!M)return-1;const P=new Int16Array(MDL.b,M.o,M.n*9),k=(M.k==='ship'?1:(M.h||1))/32767,c=M.k==='ship'?[0,0,0]:(M.c||[0,0,0]);let best=-1;
  for(let t=0;t<M.n;t++){const q=t*9,ax=P[q]*k+c[0],ay=P[q+1]*k+c[1],az=P[q+2]*k+c[2],e1x=P[q+3]*k+c[0]-ax,e1y=P[q+4]*k+c[1]-ay,e1z=P[q+5]*k+c[2]-az,e2x=P[q+6]*k+c[0]-ax,e2y=P[q+7]*k+c[1]-ay,e2z=P[q+8]*k+c[2]-az;
    const px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-12)continue;const inv=1/det,tx=o[0]-ax,ty=o[1]-ay,tz=o[2]-az,u=(tx*px+ty*py+tz*pz)*inv;if(u<0||u>1)continue;
    const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)*inv;if(v<0||u+v>1)continue;const s=(e2x*qx+e2y*qy+e2z*qz)*inv;if(s>1e-5&&(best<0||s<best))best=s}
  return best}
function bayRayMesh(D,o,d){let best=-1;for(let q=0;q+29<D.length;q+=30){const ax=D[q],ay=D[q+1],az=D[q+2],e1x=D[q+10]-ax,e1y=D[q+11]-ay,e1z=D[q+12]-az,e2x=D[q+20]-ax,e2y=D[q+21]-ay,e2z=D[q+22]-az;
    const px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-9)continue;const inv=1/det,tx=o[0]-ax,ty=o[1]-ay,tz=o[2]-az,u=(tx*px+ty*py+tz*pz)*inv;if(u<0||u>1)continue;
    const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)*inv;if(v<0||u+v>1)continue;const s=(e2x*qx+e2y*qy+e2z*qz)*inv;if(s>1e-4&&(best<0||s<best))best=s}return best}
function bayCross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
// set a mouth on a model's hull: sample the hull under the mouth, sit the mouth just clear of its highest point and give
// the collar a skirt down to its lowest (zb), so no gap shows between collar and hull
function baySeat(name,sp){const n=sp.n,u=sp.u,r=bayCross(u,n),neg=[-n[0],-n[1],-n[2]];let lo=1e9,hi=-1e9;
  for(const[a,b]of[[0,0],[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8],[.9,0],[-.9,0],[0,.9],[0,-.9]]){const o=[sp.o[0]+r[0]*a*sp.w+u[0]*b*sp.h+n[0],sp.o[1]+r[1]*a*sp.w+u[1]*b*sp.h+n[1],sp.o[2]+r[2]*a*sp.w+u[2]*b*sp.h+n[2]],t=bayRay(name,o,neg);if(t<0)continue;if(t<lo)lo=t;if(t>hi)hi=t}
  if(lo>1e8){lo=1;hi=1}const lift=(sp.lift||0)+.004,k=1-lo+lift;return{p:[sp.o[0]+n[0]*k,sp.o[1]+n[1]*k,sp.o[2]+n[2]*k],zb:Math.min(hi-lo,sp.h*1.6)+lift+sp.h*.12}}
function bayMk(p,n,u,w,h,d,sty,zb){return{p,n,u,w,h,d,sty,zb,qb:qLook(n[0],n[1],n[2],u[0],u[1],u[2],q0())}}
// the model a capital ship is drawn with
function bayCapMdl(e){if(!e||!e.tok)return null;if(e.side==='pirate')return isCar(e.tok)&&mdlHas('dz_ravager')?'dz_ravager':null;const k=capMdlKey(e);return k&&MDL.i[k]?k:null}
// a capital model's bay specs: the table's, else from the model's own 'bay' sub-target points (carriers: the bow doors;
// escorts: the belly; the Hive Ship: its flank pores), else a belly bay forward of the keel
function baySpecs(mk,e){if(BAY.cap[mk])return BAY.cap[mk];const M=MDL.i[mk],sb=M.sub&&M.sub.bay,car=e.tok&&isCar(e.tok),br=e.side==='brood';
  if(sb&&sb.length&&!br&&BAY.car[mk]){const T=BAY.car[mk];return sb.slice(0,T.length).map((p,i)=>{const t=T[i]||{},n=t.n||[0,0,1];return{o:[p[0]-n[0]*.02,p[1]-n[1]*.02,p[2]-n[2]*.02],n,u:t.u||[0,1,0],w:t.w||.075,h:t.h||.042,d:t.d||.3}})}
  if(sb&&sb.length&&car&&!br)return sb.slice(0,2).map(p=>({o:[p[0],p[1],p[2]-.02],n:[0,0,1],u:[0,1,0],w:.075,h:.042,d:.3}));
  if(sb&&sb.length&&br)return sb.map(p=>({o:[p[0]*.9,p[1],p[2]],n:[Math.sign(p[0]),0,0],u:[0,1,0],w:.085,h:.06,d:.2}));
  if(sb&&sb.length)return[{o:[sb[0][0],sb[0][1]+.05,sb[0][2]],n:[0,-1,0],u:[1,0,0],w:.16,h:.085,d:.16}];
  return[{o:[0,-.05,br?.1:.2],n:[0,-1,0],u:[1,0,0],w:br?.14:.15,h:br?.1:.08,d:.15}]}
function bayDescs(E){if(!E||!MDL.ready)return null;
  if(E.type==='station'||E.type==='outpost'){const nm=portName(E),P=nm&&mdlPorts(nm);if(!P||!P.length)return null;const st=E.type==='station',k=st?(E.sc||1):1,R=E.r||95,sty=bayStyOf(st?E.fac:(E.o&&E.o.owner)||'neutral'),key=nm+':'+k+':'+R+':'+sty;if(E._bayK===key)return E._bayD;
    const hw=clamp(R*.12,16,30),hh=hw*.46,d=hw*2.7;E._bayK=key;
    let data=null;try{const m=st?stationMesh(E.fac,E.kind):outpostMesh(opModel(E.o),E.o.owner);data=(m.core||m).data||null}catch(e){}
    return E._bayD=P.map(v=>{const l=Math.hypot(v[0],v[2])||1,n=[v[0]/l,0,v[2]/l];let pr=BAY.proud;
      // sit the mouth clear of whatever the model carries at the arm's tip
      if(data){let hi=-1e9;for(let ia=-4;ia<=4;ia++)for(let ib=-3;ib<=3;ib++){const a=ia/4*1.05,b=ib/3*1.1;const o=[v[0]+n[0]*90+n[2]*a*hw/k,v[1]+b*hh/k,v[2]+n[2]*90-n[0]*a*hw/k],t=bayRayMesh(data,o,[-n[0],0,-n[2]]);if(t>0&&t<150&&90-t>hi)hi=90-t}if(hi>-1e8)pr=clamp(hi*k+2,-hw,hw*2)}
      const b=bayMk([v[0]*k+n[0]*pr,v[1]*k,v[2]*k+n[2]*pr],n,[0,1,0],hw,hh,d,sty,hw*.9);b.pr=pr;return b})}
  if(E.type!=='ship'||!E.alive||!E.st)return null;const sc=E.st.radius*1.25;
  if(E.cls==='corvette'){if(E.fac==='brood'||E.side==='pirate')return null;const X=E.isPlayer&&S&&S.player?S.player:E,F=cvFit(X.cvm);if(!F.includes('hangar'))return null;const M=cvMdlOf(E);if(!M||!M.so||!M.sn)return null;
    const sty=bayStyOf(E.isPlayer?S.player.faction:E.fac),key='cv'+F.join(',')+sty+sc;if(E._bayK===key)return E._bayD;E._bayK=key;const out=[];
    F.forEach((m,i)=>{if(m!=='hangar'||!M.so[i]||!M.sn[i])return;const so=M.so[i],sn=M.sn[i],s=sn[3],Rm=cvRot([sn[0],sn[1],sn[2]]),T=(x,y,z)=>[Rm[0]*x+Rm[1]*y+Rm[2]*z,Rm[3]*x+Rm[4]*y+Rm[5]*z,Rm[6]*x+Rm[7]*y+Rm[8]*z];
      const C=BAY.pod,pp=T(C.p[0],C.p[1],C.p[2]),n=T(C.n[0],C.n[1],C.n[2]),u=T(C.u[0],C.u[1],C.u[2]);
      out.push(bayMk([(so[0]+sn[0]*.03*s+pp[0]*s)*sc,(so[1]+sn[1]*.03*s+pp[1]*s)*sc,(so[2]+sn[2]*.03*s+pp[2]*s)*sc],n,u,C.w*s*sc,C.h*s*sc,C.d*s*sc,sty,C.zb*s*sc))});
    return E._bayD=out.length?out:null}
  if(E.role!=='frigate'||!E.tok)return null;const mk=bayCapMdl(E);if(!mk)return null;const sty=bayStyOf(E.side==='pirate'?'pirate':E.fac),key=mk+sty+sc;if(E._bayK===key)return E._bayD;E._bayK=key;
  BAY.seat=BAY.seat||{};const SP=baySpecs(mk,E),ST=BAY.seat[mk]||(BAY.seat[mk]=SP.map(sp=>baySeat(mk,sp)));
  return E._bayD=SP.map((sp,i)=>bayMk(ST[i].p.map(v=>v*sc),sp.n,sp.u,sp.w*sc,sp.h*sc,sp.d*sc,sty,ST[i].zb*sc))}
// the corvette's Hangar Bay pod, in the pod's own frame (base on y=0, nose +z). (2 Dec 2026, the user: "On the corvettes the
// hangar module should be facing outward as if in top of the module.") The mouth is the pod's roof, opening away from the
// hull along its socket's own way out (up on a dorsal socket, out to the side on a flank one); it was the pod's forward face.
BAY.pod={p:[0,.428,0],n:[0,1,0],u:[1,0,0],w:.37,h:.15,d:.5,zb:.035};
function bayHostQ(E){if(E.type==='outpost')return qMul(E.q||Q_ID,qAxis(0,1,0,W.t*.03,_byq2),_byq);return E.q||Q_ID}
// bay i of host E in the world right now: mouth centre, outward normal, up, orientation
function bayWorld(E,i,out){const D=bayDescs(E);if(!D||!D.length)return null;const b=D[((i|0)%D.length+D.length)%D.length],q=bayHostQ(E);out=out||_byw;
  qRot(q,b.p[0],b.p[1],b.p[2],_byv);out.x=E.x+_byv.x;out.y=E.y+_byv.y;out.z=E.z+_byv.z;qRot(q,b.n[0],b.n[1],b.n[2],_byv);out.nx=_byv.x;out.ny=_byv.y;out.nz=_byv.z;
  qRot(q,b.u[0],b.u[1],b.u[2],_byv);out.ux=_byv.x;out.uy=_byv.y;out.uz=_byv.z;qMul(q,b.qb,out.q);out.b=b;return out}
function bayNearest(E,pos){const D=bayDescs(E);if(!D||!D.length)return-1;let bi=0,bd=1e18;for(let i=0;i<D.length;i++){const w=bayWorld(E,i,_byw2),d=(w.x-pos.x)**2+(w.y-pos.y)**2+(w.z-pos.z)**2;if(d<bd){bd=d;bi=i}}return bi}

// ---- the art
function bayOutline(sty,w,h){const P=[],N=28;
  if(sty==='halcyon'){for(let i=0;i<N;i++){const a=i/N*TAU,c=Math.cos(a),s=Math.sin(a);P.push([w*Math.sign(c)*Math.sqrt(Math.abs(c)),h*Math.sign(s)*Math.sqrt(Math.abs(s))])}return P}
  if(sty==='varkesh'){const c=h*.55;return[[-w+c,-h],[0,-h],[w-c,-h],[w,-h+c],[w,h-c],[w-c,h],[0,h],[-w+c,h],[-w,h-c],[-w,-h+c]]}
  if(sty==='ostrova'){const y0=-h*.15,r=1.6*w,ph=Math.acos(.375),ys=(h-y0)/(r*Math.sin(ph)),R=[];for(let k=0;k<=7;k++){const a=ph*k/7;R.push([-.6*w+r*Math.cos(a),y0+r*Math.sin(a)*ys])}
    P.push([-w,-h],[0,-h],[w,-h]);for(const p of R)P.push(p);for(let k=R.length-2;k>=0;k--)P.push([-R[k][0],R[k][1]]);return P}
  if(sty==='pirate')return[[-w,-h*.86],[-w*.2,-h],[w*.86,-h*.94],[w,-h*.3],[w*.93,h*.78],[w*.3,h],[-w*.78,h*.88],[-w*1.02,h*.2]];
  if(sty==='brood'){for(let i=0;i<N;i++){const a=i/N*TAU,r=1+.09*Math.sin(3*a+1)+.05*Math.sin(5*a+.4);P.push([w*r*Math.cos(a),h*r*Math.sin(a)])}return P}
  const c=h*.22;return[[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c]]}
// a polygon set outward by t (mitred)
function bayGrow(P,t){const n=P.length,O=[];for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n];let n1x=b[1]-a[1],n1y=a[0]-b[0],n2x=c[1]-b[1],n2y=b[0]-c[0];const l1=Math.hypot(n1x,n1y)||1,l2=Math.hypot(n2x,n2y)||1;n1x/=l1;n1y/=l1;n2x/=l2;n2y/=l2;
    let mx=n1x+n2x,my=n1y+n2y;const ml=Math.hypot(mx,my)||1;mx/=ml;my/=ml;const k=t/Math.max(.45,mx*n1x+my*n1y);O.push([b[0]+mx*k,b[1]+my*k])}return O}
function bayPal(sty){const f=sty==='free'?'neutral':sty,P=mdlPal(f).c;return{lt:P[0],md:P[1],dk:P[2],ac:P[3],gl:P[5]}}
// the mouth: a fan whose 'normal' carries (x/h, y/h, 0 at the centre to 1 at the rim) for the field shader
function bayMouthMesh(sty,w,h){const key='bym'+sty+Math.round(w*8)+'_'+Math.round(h*8);if(MESH[key])return MESH[key];const O=bayOutline(sty,w,h),d=[],n=O.length;
  for(let i=0;i<n;i++){const a=O[i],b=O[(i+1)%n];d.push(0,0,0,0,0,0,1,1,1,0,a[0],a[1],0,a[0]/h,a[1]/h,1,1,1,1,0,b[0],b[1],0,b[0]/h,b[1]/h,1,1,1,1,0)}
  const arr=new Float32Array(d),buf=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,buf);G.bufferData(G.ARRAY_BUFFER,arr,G.STATIC_DRAW);curMesh=null;return MESH[key]={buf,n:arr.length/10,mode:G.TRIANGLES}}
// the collar round the mouth (the mouth sits zf back from the collar's face) and each line's own fittings
function bayFrameMesh(sty,w,h,zb){const key='byf'+sty+Math.round(w*8)+'_'+Math.round(h*8)+'_'+Math.round(zb*8);if(MESH[key])return MESH[key];const g=new GB(),C=bayPal(sty),S0=BAY.sty[sty],O=bayOutline(sty,w,h),n=O.length;
  const t=h*(sty==='varkesh'?.42:sty==='ostrova'?.2:sty==='brood'?.36:.3),zf=h*(sty==='varkesh'?.34:.24),O1=bayGrow(O,t),O2=bayGrow(O,t*(sty==='halcyon'?2.1:sty==='brood'?1.9:sty==='varkesh'?1.25:1.45));
  const face=sty==='brood'?[.5,.27,.33]:sty==='varkesh'?C.dk:sty==='pirate'?[.36,.32,.27]:C.lt,side=sty==='brood'?[.33,.2,.24]:sty==='pirate'?[.3,.26,.22]:C.md,rim=sty==='brood'?mixC(S0.c2,[.9,.5,.6],.3):S0.c2;
  for(let i=0;i<n;i++){const j=(i+1)%n,a=O[i],b=O[j],a1=O1[i],b1=O1[j],a2=O2[i],b2=O2[j],mx=(a1[0]+b1[0])/2,my=(a1[1]+b1[1])/2,sh=sty==='pirate'?(i%2?1:.78):sty==='brood'?(i%3?1:.82):1;
    g.quad([a[0],a[1],zf],[b[0],b[1],zf],[b1[0],b1[1],zf],[a1[0],a1[1],zf],scaleC(face,sh),0,[mx,my,-1e4]);
    g.quad([a1[0],a1[1],zf],[b1[0],b1[1],zf],[b2[0],b2[1],-zb],[a2[0],a2[1],-zb],scaleC(side,sh),0,[0,0,-zb*.5-h]);
    g.quad([a[0],a[1],0],[b[0],b[1],0],[b[0],b[1],zf],[a[0],a[1],zf],rim,.85,[mx*4,my*4,zf/2])}
  // (5 Dec 2026, user: "The bays at Varkesh Hold look hollow from a view of the back angle") the collar was an open shell: seen
  // from the side or behind you looked into it. It is closed now: a back plate across the whole collar, a wall behind the
  // mouth (the hangar and the field are only drawn from the front, over it), and a sleeve from the mouth back to the plate
  {const bk=scaleC(side,.55),zm=-Math.min(zb*.5,h*.06)-.01;g.T=null;for(let i=0;i<n;i++){const j=(i+1)%n,a=O[i],b=O[j],a2=O2[i],b2=O2[j];
      g.tri([0,0,-zb],[a2[0],a2[1],-zb],[b2[0],b2[1],-zb],bk,0,[0,0,1e4]);g.tri([0,0,zm],[a[0],a[1],zm],[b[0],b[1],zm],scaleC(bk,.5),0,[0,0,-1e4]);
      g.quad([a[0],a[1],zm],[b[0],b[1],zm],[b[0],b[1],-zb],[a[0],a[1],-zb],bk,0,[(a[0]+b[0])*2,(a[1]+b[1])*2,-zb/2]);g.quad([a[0],a[1],0],[b[0],b[1],0],[b[0],b[1],zm],[a[0],a[1],zm],scaleC(bk,.5),0,[(a[0]+b[0])*2,(a[1]+b[1])*2,0])}}
  const lamp=S0.lamp;
  if(sty==='halcyon'){for(const s of[-1,1]){g.set(s*(w+t*1.2),0,zf).sphere(h*.14,6,8,lamp,1);g.set(s*(w+t*1.2),0,zf*.4).box(h*.22,h*.5,zf,C.lt,0)}
    for(const s of[-1,1])g.set(0,s*(h+t*.55),zf+.01*h).box(w*.9,h*.07,h*.04,C.gl,.9)}
  else if(sty==='varkesh'){for(const sx of[-1,1])for(const sy of[-1,1]){g.set(sx*(w+t*.25),sy*(h+t*.2),zf*.6).box(t*1.5,t*1.3,zf*1.9,C.md,0);g.set(sx*(w+t*.25),sy*(h+t*.2),zf*1.58).box(t*.9,t*.26,h*.05,lamp,1)}
    for(let k=-2;k<=2;k++){g.set(k*w*.3,-(h+t*.5),zf+h*.02).box(w*.12,t*.34,h*.04,k%2?C.ac:C.dk,k%2?.7:0)}
    g.set(0,h+t*.62,zf*.5).box(w*1.1,t*.5,zf*1.5,C.md,0)}
  else if(sty==='ostrova'){g.set(0,h*.1,zf+h*.3,QX90).torus(Math.max(w,h)*1.22,h*.05,36,5,S0.c2,.9);
    for(const s of[-1,1]){g.set(s*(w+t*2.4),-h*.1,0,qAxis(1,0,0,Math.PI/2,q0()),1,1,1).cyl(h*.2,.01,h*2.6,6,C.ac,.25,false);g.set(s*(w+t*2.4),-h*.1,-h*.9).box(h*.5,h*.5,h*.7,C.md,0)}}
  else if(sty==='pirate'){const R=mulberry(771);for(let k=0;k<7;k++){const a=k/7*TAU+.3,x=Math.cos(a)*(w+t*.7),y=Math.sin(a)*(h+t*.7);g.set(x,y,zf*.5,qAxis(0,0,1,a+R()*.6,q0())).box(t*(1.4+R()),t*(.7+R()*.6),zf*1.3,scaleC([.42,.37,.3],.7+R()*.5),0)}
    g.set(-w*.7,h+t*.9,zf).sphere(h*.11,5,6,lamp,1);g.set(w*.82,-h-t*.8,zf).sphere(h*.1,5,6,[1,.4,.3],1);g.set(w+t*1.3,h*.1,0,QX90).cyl(h*.07,h*.07,h*1.8,6,[.25,.23,.2],0)}
  else if(sty==='brood'){for(let k=0;k<9;k++){const a=k/9*TAU+.2,x=Math.cos(a)*(w+t*.75),y=Math.sin(a)*(h+t*.75),r=h*(.3+.08*Math.sin(k*2.3));g.set(x,y,zf*.3,null,1.25,1,.8).sphere(r,6,8,k%3?[.46,.25,.31]:[.62,.56,.46],0)}
    for(const k of[1,4,6]){const a=k/9*TAU+.55,x=Math.cos(a)*(w+t*1.5),y=Math.sin(a)*(h+t*1.5);g.set(x,y,zf*.2,qAxis(1,0,0,Math.PI/2,q0())).cyl(h*.11,.01,h*.9,5,[.72,.67,.54],0,false)}}
  else{for(const sx of[-1,1])for(const sy of[-1,1])g.set(sx*(w+t*.5),sy*(h+t*.5),zf).box(t*.5,t*.5,h*.06,lamp,1);g.set(0,h+t*.5,zf+h*.01).box(w*.7,t*.24,h*.03,[1,.76,.36],.8)}
  g.T=null;return MESH[key]=g.upload()}
// the hangar behind the mouth: wider and taller than the mouth, a deck with guide lines, lamp rows, ribs, a back wall
// with a lit gallery, a few crates. Low detail: it only has to read through the field.
function bayInteriorMesh(sty,w,h,d){const key='byi'+sty+Math.round(w*8)+'_'+Math.round(h*8)+'_'+Math.round(d*8);if(MESH[key])return MESH[key];const g=new GB(),S0=BAY.sty[sty],C=bayPal(sty),lamp=S0.lamp,dk=S0.deck,wl=S0.wall;
  const X=w*1.5,yF=-h*1.02,yC=h*1.55,Z=-d,c0=[0,(yF+yC)/2,Z/2],inq=(a,b,c,e,col,em)=>{g.quad(a,b,c,e,col,em,[2*((a[0]+c[0])/2)-c0[0],2*((a[1]+c[1])/2)-c0[1],2*((a[2]+c[2])/2)-c0[2]])};
  const br=sty==='brood';
  inq([-X,yF,.5],[X,yF,.5],[X,yF,Z],[-X,yF,Z],dk,.34);inq([-X,yC,.5],[X,yC,.5],[X,yC,Z],[-X,yC,Z],scaleC(wl,.7),.2);
  inq([-X,yF,.5],[-X,yC,.5],[-X,yC,Z],[-X,yF,Z],wl,.28);inq([X,yF,.5],[X,yC,.5],[X,yC,Z],[X,yF,Z],wl,.28);inq([-X,yF,Z],[X,yF,Z],[X,yC,Z],[-X,yC,Z],scaleC(wl,.85),.3);
  const e=h*.012;
  if(br){for(let k=1;k<=5;k++){const z=Z*k/5.5,rr=h*.2;for(let j=0;j<=8;j++){const a=Math.PI*j/8,x=Math.cos(a)*X*.96,y=yF+Math.sin(a)*(yC-yF)*.97;g.set(x,y,z).sphere(rr,4,6,[.66,.6,.5],.2)}}
    for(let k=0;k<7;k++){const z=Z*(.15+k*.12),s=k%2?1:-1;g.set(s*X*(.55+.3*((k*37)%10)/10),yF+h*.25,z,null,1,.8,1).sphere(h*(.2+.05*(k%3)),6,8,lamp,.95)}
    g.set(0,(yF+yC)/2,Z+h*.2,null,1.3,1,.4).sphere(h*.8,7,10,[.5,.2,.3],.45);g.set(0,(yF+yC)/2,Z+h*.55,null,1,1,.4).sphere(h*.36,6,8,S0.c2,1)}
  else{g.set(0,yF+e,Z*.5).box(w*.07,e,d*.92,lamp,1);for(const s of[-1,1])g.set(s*w*.82,yF+e,Z*.5).box(w*.035,e,d*.92,sty==='varkesh'?[1,.6,.2]:lamp,.8);
    for(let k=0;k<6;k++)g.set((k-2.5)*w*.3,yF+e,-h*.22).box(w*.16,e,h*.16,k%2?[.95,.75,.25]:scaleC(dk,.5),k%2?.8:.2);
    for(const s of[-1,1])for(let k=0;k<4;k++){const z=Z*(.34+k*.17);g.set(s*X*.62,yF+e,z).box(w*.5,e,h*.05,scaleC(lamp,.8),.7)}
    const nr=5;for(let k=1;k<=nr;k++){const z=Z*k/(nr+.5),rt=h*(sty==='varkesh'?.3:.17),rc=sty==='varkesh'?scaleC(C.md,.9):sty==='ostrova'?mixC(C.md,C.ac,.3):C.lt;
      for(const s of[-1,1]){g.set(s*(X-rt*.5),(yF+yC)/2,z).box(rt,yC-yF,rt,rc,.3);g.set(s*(X-rt*1.05),yF+(yC-yF)*.62,z+rt*.6).box(rt*.14,(yC-yF)*.5,rt*.14,lamp,1)}
      if(sty==='ostrova'){for(const s of[-1,1])g.set(s*X*.5,yC-h*.34,z,qAxis(0,0,1,s*-.6,q0())).box(X*1.14,rt*.7,rt,rc,.3)}
      else if(sty==='halcyon'){for(let j=0;j<6;j++){const a=Math.PI*(j+.5)/6,a0=Math.PI*j/6,a1=Math.PI*(j+1)/6;g.set(Math.cos(a)*X*.93,yC-h*.95+Math.sin(a)*h*.9,z,qAxis(0,0,1,Math.atan2(Math.sin(a1)-Math.sin(a0),(Math.cos(a1)-Math.cos(a0))*X*.93/(h*.9)),q0())).box(X*.5,rt*.6,rt,rc,.3)}}
      else g.set(0,yC-rt*.5,z).box(X*2,rt,rt,rc,.3);
      for(const s of[-1,1])g.set(s*X*.42,yC-rt*(sty==='halcyon'||sty==='ostrova'?.2:1.1),z-d/(nr+.5)*.5).box(w*.42,h*.05,d*.07,lamp,1)}
    g.set(0,yF+(yC-yF)*.7,Z+h*.05).box(X*1.2,h*.24,h*.06,mixC(lamp,[1,1,1],.2),1);g.set(0,yF+(yC-yF)*.3,Z+h*.04).box(X*.7,(yC-yF)*.52,h*.05,scaleC(wl,.55),.2);
    for(const s of[-1,1])g.set(s*X*.36,yF+(yC-yF)*.3,Z+h*.07).box(h*.05,(yC-yF)*.52,h*.05,sty==='varkesh'?[1,.55,.2]:lamp,.9);
    const cr=sty==='pirate'?[[-.8,.5,-.3],[-.62,.34,-.34],[-.74,.3,-.52],[-.5,.4,-.7],[.8,.3,-.82],[.3,.36,-.9]]:[[-.82,.42,-.42],[-.8,.3,-.6],[-.66,.34,-.5]];
    for(const[cx,cs,cz]of cr)g.set(cx*X,yF+h*cs*.5,cz*d).box(h*cs*1.3,h*cs,h*cs*1.1,sty==='pirate'?[.45,.36,.24]:scaleC(C.ac,.75),.3)}
  g.T=null;const m=g.upload();m.yF=yF;m.X=X;return MESH[key]=m}
// ---- the field's own shader (the mesh layout's 'normal' is (u, v, rim))
let BAYP=null;
function bayProg(){if(BAYP)return BAYP;const p=program(`attribute vec3 aP;attribute vec3 aN;attribute vec4 aC;uniform mat4 uM,uVP;varying vec3 vU;void main(){vU=aN+aC.xyz*0.;gl_Position=uVP*(uM*vec4(aP,1.));}`,
  `precision mediump float;uniform vec3 uC,uC2;uniform vec4 uF;varying vec3 vU;void main(){float e=vU.z,t=uF.x;vec2 p=vU.xy;
float rim=pow(e,7.)*.8+.22*e*e*e;
float w1=sin(p.y*4.6+t*1.05+sin(p.x*2.7+t*.55)*1.4),w2=sin(p.x*3.9-t*.8+sin(p.y*3.3-t*.45)*1.2);
float rip=.5+.25*(w1+w2);float sh=.5+.5*sin(p.y*38.-t*4.6);float fl=1.-uF.w*(1.-uF.w)*4.*(.22+.22*sin(t*23.)*sin(t*7.3+p.y*3.));
float glow=(uF.z*(.1+.3*rip*rip+.05*sh)+rim*.9)*fl;float veil=clamp(uF.y*(.72+.28*rip)+rim*.55,0.,1.);vec3 col=mix(uC,uC2,clamp(rim+rip*rip*.35,0.,1.));
float v1=pow(1.-abs(sin(p.x*2.6+sin(p.y*3.4+t*.25)*1.7)),7.),v2=pow(1.-abs(sin(p.y*3.1+sin(p.x*2.2-t*.2)*1.9+1.3)),7.);float vein=max(v1,v2)*(1.-e*.4);float pul=.5+.5*sin(t*1.5-length(p)*2.6);
float mg=uF.z*(.12+.14*pul)+vein*.55+rim*.6;vec3 mc=mix(uC,uC2,clamp(vein+rim*.6,0.,1.));float mv=clamp(uF.y*(.9+.2*pul)+vein*.35+rim*.8,0.,1.);
float m=step(.75,uF.w);gl_FragColor=vec4(mix(col*glow,mc*mg,m),mix(veil,mv,m));}`,['aP','aN','aC']);return BAYP=p}
// ---- drawing: collars with the hull, then each mouth as a portal (hangar inside, field over it)
const BAY_L=[],_byMM=new Float32Array(16),_byL=new Float32Array(3),_byA=new Float32Array(3),_byS=new Float32Array(3);
function bayHosts(){const L=[];if(!W||!MDL.ready)return L;const SE=W.stationEnt,OE=W.outpostEnt;if(SE&&SE.fac!=='brood')L.push(SE);if(OE)L.push(OE);
  const hp=S.player.docked||W.dead||(cam.mode==='cockpit'&&!W.cvBr);for(const e of W.ents){if(e.type!=='ship'||!e.alive)continue;if(e.isPlayer&&hp)continue;if(e.role==='frigate'||e.cls==='corvette')L.push(e)}return L}
function bayDrawShip(fac,cls,e,x,y,z,q,sc){const m=shipMesh(fac,cls,e);if(!m||!m.hull)return;mModel(_byMM,x,y,z,q,sc,sc,sc);drawMesh(m.hull,_byMM,ONE3,ZERO3);if(m.rim)drawMesh(m.rim,_byMM)}
function bayDraw(){if(!W||!MDL.ready||!W.player)return;if(BAY.st===null)BAY.st=!!(G.getContextAttributes()||{}).stencil;const t=W.t;BAY_L.length=0;
  for(const E of bayHosts()){const D=bayDescs(E);if(!D)continue;const R=E.type==='ship'?E.st.radius*2.5:(E.r||95)*2.2;if(!inView(E.x,E.y,E.z,R))continue;
    for(let i=0;i<D.length;i++){const w=bayWorld(E,i,_byw),b=w.b,dx=cam.x-w.x,dy=cam.y-w.y,dz=cam.z-w.z,dist=hyp(dx,dy,dz)||1;if(dist>b.w*BAY.cull)continue;
      BAY_L.push({E,i,b,x:w.x,y:w.y,z:w.z,nx:w.nx,ny:w.ny,nz:w.nz,ux:w.ux,uy:w.uy,uz:w.uz,q:qCopy(q0(),w.q),dist,cs:(dx*w.nx+dy*w.ny+dz*w.nz)/dist})}}
  const FX=W.bayFx&&W.bayFx.length?W.bayFx:null;if(!BAY_L.length&&!FX)return;
  useMesh();
  for(const B of BAY_L){mModel(MM,B.x,B.y,B.z,B.q,1,1,1);const dim=B.E.type==='outpost'&&B.E.o.breached;drawMesh(bayFrameMesh(B.b.sty,B.b.w,B.b.h,B.b.zb),MM,dim?[.55,.5,.5]:(B.E.bayTn||ONE3),B.E.bayEm)}
  if(FX)for(const g of FX)if(g.on)bayDrawShip(g.fac,g.cls,g.e,g.x,g.y,g.z,g.q,g.sc);
  BAY_L.sort((a,b)=>b.dist-a.dist);const PF=bayProg();let ref=0;
  for(const B of BAY_L){const b=B.b,sty=BAY.sty[b.sty];if(B.cs<.02)continue;const mouth=bayMouthMesh(b.sty,b.w,b.h),portal=BAY.st&&B.dist<b.w*BAY.far&&ref<250,off=B.E.type==='station'&&B.E.offline||B.E.type==='outpost'&&B.E.o.breached||B.E.type==='ship'&&B.E.tok&&subOff(B.E.tok,'bay')||!!B.E.bayOff;
    mModel(MM,B.x,B.y,B.z,B.q,1,1,1);
    // nearer and squarer: a thinner veil
    const kd=clamp((B.dist-b.w*7)/(b.w*BAY.far*.75),0,1),ka=1-clamp(B.cs,0,1),veil=clamp((sty.mode>=.75?.5:.16)+.56*kd*(2-kd)+.3*ka*ka,0,.92),hk=B.E.bayK==null?1:B.E.bayK,glow=(.6+.7*kd)*(off?.25:1)*hk;   // (3 Dec 2026) a bay in a planet's air takes the haze of its distance: bayTn, bayEm, bayK
    if(portal){ref++;G.enable(G.STENCIL_TEST);if(ref===1){G.stencilMask(255);G.clearStencil(0);G.clear(G.STENCIL_BUFFER_BIT)}
      G.colorMask(false,false,false,false);G.depthMask(false);G.stencilFunc(G.ALWAYS,ref,255);G.stencilOp(G.KEEP,G.KEEP,G.REPLACE);drawMesh(mouth,MM);
      G.stencilFunc(G.EQUAL,ref,255);G.stencilOp(G.KEEP,G.KEEP,G.KEEP);G.depthMask(true);G.depthFunc(G.ALWAYS);G.depthRange(1,1);drawMesh(mouth,MM);G.depthRange(0,1);G.depthFunc(G.LEQUAL);G.colorMask(true,true,true,true);
      // the hangar: lit from its own ceiling, whatever the sun is doing outside
      const lk=off?.35:1;_byL[0]=B.ux*.85+B.nx*.5;_byL[1]=B.uy*.85+B.ny*.5;_byL[2]=B.uz*.85+B.nz*.5;const ll=hyp(_byL[0],_byL[1],_byL[2])||1;G.uniform3f(PM.u.uL,_byL[0]/ll,_byL[1]/ll,_byL[2]/ll);
      _byS[0]=(.5+.4*sty.lamp[0])*lk;_byS[1]=(.5+.4*sty.lamp[1])*lk;_byS[2]=(.5+.4*sty.lamp[2])*lk;_byA[0]=(.3+.14*sty.lamp[0])*lk;_byA[1]=(.3+.14*sty.lamp[1])*lk;_byA[2]=(.3+.14*sty.lamp[2])*lk;G.uniform3fv(PM.u.uSun,_byS);G.uniform3fv(PM.u.uAmb,_byA);
      const im=bayInteriorMesh(b.sty,b.w,b.h,b.d);drawMesh(im,MM,off?[.45,.45,.5]:(B.E.bayTn||ONE3),B.E.bayEm);
      // a craft parked on the deck, in the line's own design
      try{const pf=b.sty==='free'?null:b.sty,pm=pf&&shipMesh(pf,'interceptor');if(pm&&pm.hull){const ps=b.h*.62,px=im.X*.5,py=im.yF+ps*.36,pz=-b.d*.6;qRot(B.q,px,py,pz,_byv);qMul(B.q,qAxis(0,1,0,.5,_byq2),_byq);mModel(_byMM,B.x+_byv.x,B.y+_byv.y,B.z+_byv.z,_byq,ps,ps,ps);drawMesh(pm.hull,_byMM)}}catch(err){}
      // ships on their way in or out show inside the mouth
      for(const e of W.ents){if(e.type!=='ship'||!e.alive||e===B.E)continue;if(e.isPlayer&&(S.player.docked||W.dead))continue;const sc=e.st.radius*1.25,dd=hyp(e.x-B.x,e.y-B.y,e.z-B.z);if(dd>b.d+sc*1.5+b.w)continue;bayDrawShip(meshFac(e),e.role==='limpet'?'limpet':e.cls,e,e.x,e.y,e.z,e.q,sc)}
      if(FX)for(const g of FX)if(g.on&&g.E===B.E)bayDrawShip(g.fac,g.cls,g.e,g.x,g.y,g.z,g.q,g.sc);
      useMesh();mModel(MM,B.x,B.y,B.z,B.q,1,1,1)}
    // the field
    G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE_MINUS_SRC_ALPHA);G.depthMask(false);G.useProgram(PF.p);G.uniformMatrix4fv(PF.u.uVP,false,VP);G.uniformMatrix4fv(PF.u.uM,false,MM);G.uniform3fv(PF.u.uC,sty.c);G.uniform3fv(PF.u.uC2,sty.c2);
    G.uniform4f(PF.u.uF,(t+B.i*1.7)%600,portal?veil:Math.max(veil,.86),glow,sty.mode);G.bindBuffer(G.ARRAY_BUFFER,mouth.buf);attribs([3,3,4],10);curMesh=mouth;G.drawArrays(G.TRIANGLES,0,mouth.n);G.disable(G.BLEND);useMesh();
    if(portal){G.colorMask(false,false,false,false);G.depthMask(true);G.depthFunc(G.ALWAYS);drawMesh(mouth,MM);G.depthFunc(G.LEQUAL);G.colorMask(true,true,true,true);G.disable(G.STENCIL_TEST)}
    G.depthMask(true);
    // the light the field throws: a soft halo off the mouth
    if(!off&&B.dist<b.w*BAY.cull*.6){const c=sty.c,pl=.75+.25*Math.sin(t*1.3+B.i);sprite(B.x+B.nx*b.h*.6,B.y+B.ny*b.h*.6,B.z+B.nz*b.h*.6,b.w*2.3,c,.13*pl*clamp(B.cs*2,0,1)*hk)}}
  G.disable(G.STENCIL_TEST);G.depthFunc(G.LEQUAL);G.depthMask(true);G.disable(G.BLEND);G.colorMask(true,true,true,true);useMesh()}
{const o=drawBerthed;drawBerthed=function(){const r=o.apply(this,arguments);try{bayDraw()}catch(e){if(!bayDraw.err){bayDraw.err=1;console.error(e)}try{G.disable(G.STENCIL_TEST);G.depthRange(0,1);G.depthFunc(G.LEQUAL);G.depthMask(true);G.disable(G.BLEND);G.colorMask(true,true,true,true);useMesh()}catch(e2){}}return r}}
// the old docking collar at a port gives way to the bay: its line of approach lights stays
{const o=prtMesh;let m=null;prtMesh=function(){if(!MDL.ready)return o.apply(this,arguments);if(m)return m;const g=new GB(),GR=[.48,.92,.66];for(const z of[44,60,76,92])for(const s of[-1,1])g.set(s*9,0,z).box(1.6,1.6,1.6,GR,1);g.T=null;return m=g.upload()}}

// ---- flying in and out
// where a ship of half-length sc sits once it is inside bay w (and so out of sight), and the point it lines up on outside
function bayIn(w,sc,o){const k=Math.min(sc*1.1+w.b.h*.3,w.b.d*.8+sc*.2);o.x=w.x-w.nx*k;o.y=w.y-w.ny*k;o.z=w.z-w.nz*k;return o}
// your own ship at a port: the existing docking, with its hold-off point and end point moved onto the bay's axis so the
// last three seconds carry the ship through the field and inside. Timing and everything else is the game's own.
const _byI={x:0,y:0,z:0};
function bayDockPose(D){const p=W.player,E=D.E;if(D.port==null||(D.kind!=='station'&&D.kind!=='outpost'))return;const w=bayWorld(E,D.port,_byw);if(!w)return;const sc=p.st.radius*1.25,fa=sc*2.2+60,sm=k=>k*k*(3-2*k);bayIn(w,sc,_byI);
  const ax=w.x+w.nx*fa,ay=w.y+w.ny*fa,az=w.z+w.nz*fa;let x,y,z;
  if(D.t<2){const k=sm(D.t/2);x=E.x+D.ox+(ax-E.x-D.ox)*k;y=E.y+D.oy+(ay-E.y-D.oy)*k;z=E.z+D.oz+(az-E.z-D.oz)*k}else{const k=sm(Math.min(1,(D.t-2)/(DOCK_T-2)));x=ax+(_byI.x-ax)*k;y=ay+(_byI.y-ay)*k;z=az+(_byI.z-az)*k}
  p.x=x;p.y=y;p.z=z}
{const o=dockingUpdate;dockingUpdate=function(dt){const D=W.docking,r=o.apply(this,arguments);try{if(D&&W.docking===D)bayDockPose(D)}catch(e){}return r}}
// launching from a port: out of the same bay, starting inside it. The game's own undock places the ship off the port; for
// that one call the port is reported as far inside the bay as the ship needs to start behind the field.
let BAY_SH=0;
{const o=portsW;portsW=function(E){const L=o.apply(this,arguments);if(L&&BAY_SH){const D=bayDescs(E);if(D&&D.length===L.length)for(const p of L){p.x-=p.dx*BAY_SH;p.y-=p.dy*BAY_SH;p.z-=p.dz*BAY_SH}}return L}}
{const o=undock;undock=function(){BAY_SH=0;try{const P=S&&S.player,p=W&&W.player;if(P&&p&&P.docked&&P.docked!=='lair'&&P.docked!=='bridge'&&P.docked!=='turret'){const E=P.docked==='station'?W.stationEnt:W.outpostEnt,D=E&&bayDescs(E);if(D&&D.length){const sc=p.st.radius*1.25;const i=W.dockPort!=null&&D[W.dockPort]?W.dockPort:0;BAY_SH=(sc*1.3+25)+Math.min(sc*.9,D[0].d*.7)-(D[i].pr||0)}}}catch(e){BAY_SH=0}
  try{return o.apply(this,arguments)}finally{BAY_SH=0}}}
// a capital ship's berth is its bay: the ship flies in nose first and is gone; leaving the bridge it comes out nose first
function bayCapHas(F){return!!(F&&F.type==='ship'&&F.role==='frigate'&&bayDescs(F))}
{const o=berthPose;berthPose=function(F,i,cls,out){let w=null;try{w=bayCapHas(F)?bayWorld(F,i,_byw):null}catch(e){w=null}if(!w)return o.apply(this,arguments);const sc=(CLASSES[cls]||CLASSES.interceptor).radius*1.25;bayIn(w,sc,out);
  out.nx=w.nx;out.ny=w.ny;out.nz=w.nz;qLook(w.nx,w.ny,w.nz,w.ux,w.uy,w.uz,out.q);out.qIn=qLook(-w.nx,-w.ny,-w.nz,w.ux,w.uy,w.uz,out.qIn||q0());out.bay=1;return out}}
{const o=startDocking;startDocking=function(E,kind){const r=o.apply(this,arguments);try{if(r&&W.docking){const D=W.docking;if(kind==='frigate'&&bayCapHas(E)){D.bayIn=1;flash(`Cleared into ${E.tok.name}'s hangar bay: through the field in ${DOCK_T} s. F to abort.`)}
    else if((kind==='station'||kind==='outpost')&&D.port!=null&&bayDescs(E)){D.bayIn=1;flash(`Cleared into the hangar bay: through the field in ${DOCK_T} s. F to abort.`)}}}catch(e){}return r}}
{const o=drawDocking;drawDocking=function(c){const D=W.docking;if(!D||!D.bayIn)return o.apply(this,arguments);const k=Math.min(1,D.t/DOCK_T),w=Math.min(320,VW*.6),x=VW/2-w/2,y=VH*.72;
  c.fillStyle='rgba(4,10,18,.65)';c.fillRect(x-10,y-26,w+20,46);c.fillStyle='rgba(111,183,255,.25)';c.fillRect(x,y,w,8);c.fillStyle='#6fb7ff';c.fillRect(x,y,w*k,8);
  c.font='700 13px "Big Shoulders Display",sans-serif';c.textAlign='center';c.fillStyle='#cfe6ff';c.fillText(`${D.t<2?'DOCKING · LINING UP ON THE BAY':'DOCKING · THROUGH THE FIELD'}  ${Math.max(0,DOCK_T-D.t).toFixed(1)} s  ·  E TO ABORT`,VW/2,y-9)}}
{const o=exitBridge;exitBridge=function(){const B=W&&W.bridge,F=B&&B.f,r=o.apply(this,arguments);try{if(F&&W.detach&&W.detach.F===F&&bayCapHas(F))flash('Launching through the bay field…')}catch(e){}return r}}

// ---- drawings of ships flying into a bay (the game has already taken the ship in)
function bayGhost(E,src,fac,cls,ent){if(!W||W!==LW||!E||!src||!src.st)return;const i=bayNearest(E,src);if(i<0)return;const L=W.bayFx||(W.bayFx=[]);if(L.length>=BAY.ghostMax)L.shift();const sc=src.st.radius*1.25,w=bayWorld(E,i,_byw),dist=hyp(w.x-src.x,w.y-src.y,w.z-src.z);
  L.push({E,i,fac,cls,e:ent||null,sc,ox:src.x-E.x,oy:src.y-E.y,oz:src.z-E.z,q0:qCopy(q0(),src.q),q:qCopy(q0(),src.q),x:src.x,y:src.y,z:src.z,t:0,dur:clamp(dist/150,1.1,2.6),on:1})}
function bayFxTick(dt){const L=W&&W.bayFx;if(!L||!L.length)return;for(let k=L.length-1;k>=0;k--){const g=L[k],E=g.E;g.t+=dt;const live=E&&(E.type==='ship'?E.alive&&W.ents.includes(E):(E===W.stationEnt||E===W.outpostEnt||bay2Live(E))),w=live&&bayWorld(E,g.i,_byw);if(!w||g.t>=g.dur){L.splice(k,1);continue}
    const u=g.t/g.dur,s=u*u*(3-2*u),fa=g.sc*1.6+w.b.w*.8;bayIn(w,g.sc,_byI);const ax=E.x+g.ox,ay=E.y+g.oy,az=E.z+g.oz,cx=w.x+w.nx*fa,cy=w.y+w.ny*fa,cz=w.z+w.nz*fa,a=(1-s)*(1-s),b=2*s*(1-s),c=s*s;
    g.x=a*ax+b*cx+c*_byI.x;g.y=a*ay+b*cy+c*_byI.y;g.z=a*az+b*cz+c*_byI.z;qCopy(g.q,g.q0);qSlerp(g.q,qLook(-w.nx,-w.ny,-w.nz,w.ux,w.uy,w.uz,_byq),Math.min(1,u*2.2))}}
// a ship the game removes beside a dock (a hauler delivering, a miner coming home, a pilot's run ending, recalled drones)
// is drawn flying into the nearest bay; one removed in a jump flash is not
{const o=fxWarp;fxWarp=function(p,col){try{if(p&&W)p._byWarp=W.t}catch(e){}return o.apply(this,arguments)}}
function bayGhostDock(e){if(!W||W!==LW||!MDL.ready||!e||e.type!=='ship'||!e.alive||!W.ents.includes(e)||e._byWarp===W.t||e.gj||e.role==='frigate'||e.role==='limpet'||e.st.radius>70)return;
  const M=e.mom;if(M&&M.alive&&M!==e&&d3(e,M)<M.st.radius*1.25+450&&bayDescs(M)){bayGhost(M,e,meshFac(e),e.cls,e);return}
  for(const E of[W.stationEnt,W.outpostEnt]){if(!E||!bayDescs(E))continue;if(d3(e,E)>(E.r||95)+140){const i=bayNearest(E,e),w=bayWorld(E,i,_byw2);if(hyp(w.x-e.x,w.y-e.y,w.z-e.z)>280)continue}bayGhost(E,e,meshFac(e),e.cls,e);return}}
{const o=despawn;despawn=function(e){try{bayGhostDock(e)}catch(err){}return o.apply(this,arguments)}}
// a carrier's craft: landing craft fly into a bow bay, launches come out of one (the two bays take turns)
{const o=carStow;carStow=function(M,p){let src=null;try{if(W===LW&&p&&p.alive&&bayDescs(M))src={x:p.x,y:p.y,z:p.z,q:qCopy(q0(),p.q),st:p.st,f:meshFac(p),c:p.cls}}catch(e){}const r=o.apply(this,arguments);try{if(src&&!p.alive)bayGhost(M,src,src.f,src.c,p)}catch(e){}return r}}
function bayLaunch(M,p,spd,i){const D=bayDescs(M);if(!D||!D.length||!p)return false;if(i==null){M._byN=((M._byN|0)+1)%D.length;i=M._byN}const w=bayWorld(M,i,_byw),sc=p.st.radius*1.25,k=Math.min(sc*.8,w.b.d*.6);
  p.x=w.x-w.nx*k;p.y=w.y-w.ny*k;p.z=w.z-w.nz*k;qLook(w.nx,w.ny,w.nz,w.ux,w.uy,w.uz,p.q);p.vx=(M.vx||0)+w.nx*spd;p.vy=(M.vy||0)+w.ny*spd;p.vz=(M.vz||0)+w.nz*spd;return true}
{const o=carLaunch;carLaunch=function(M,cls,wg){const p=o.apply(this,arguments);try{if(p&&MDL.ready)bayLaunch(M,p,120)}catch(e){}return p}}
// AI ships that appear beside a dock launch from its nearest bay instead (the viewed system only; jump-ins are left alone)
function bayScan(){if(!W||W!==LW||NET.cl||!MDL.ready)return;const first=W._byT===undefined;W._byT=W.t;
  for(const e of W.ents){if(e._byS)continue;e._byS=1;if(first||e.type!=='ship'||!e.npc||!e.alive||e.life>.2||e.role==='frigate'||e.role==='flight'||e.role==='limpet'||e.mom||e.tok||e._byWarp!==undefined||e.st.radius>70||e.landed)continue;
    for(const E of[W.stationEnt,W.outpostEnt]){if(!E||d3(e,E)>(E.r||95)+150)continue;const i=bayNearest(E,e);if(i>=0)bayLaunch(E,e,90,i);break}}}
{const o=worldUpdate;worldUpdate=function(dt){const r=o.apply(this,arguments);try{bayScan();if(W===LW)bayFxTick(dt)}catch(e){if(!bayScan.err){bayScan.err=1;console.error(e)}}return r}}
// ---- a corvette's hangar: drones come out of it, your own fighter launches from it and lands in it, a guest lands in it
{const o=launchPlayerDrones;launchPlayerDrones=function(){const p=W&&W.player,had=p&&p.drones?p.drones.slice():[],r=o.apply(this,arguments);try{if(p&&p.cls==='corvette'&&bayDescs(p))for(const d of p.drones||[])if(!had.includes(d)){d._byS=1;bayLaunch(p,d,60)}}catch(e){}return r}}
{const o=cvLaunchOwn;cvLaunchOwn=function(){const r=o.apply(this,arguments);try{const e=cvOwnEnt(),p=W&&W.player;if(e&&p&&S.player.cls!=='corvette'&&bayDescs(e)){bayLaunch(e,p,60);cam.snap=true}}catch(err){}return r}}
{const o=cvLandOwn;cvLandOwn=function(){let src=null;try{const p=W&&W.player,P=S.player;if(p&&P.cls!=='corvette'&&cvOwnEnt())src={x:p.x,y:p.y,z:p.z,q:qCopy(q0(),p.q),st:p.st,f:P.faction,c:P.cls}}catch(err){}const r=o.apply(this,arguments);
  try{if(src&&S.player.cls==='corvette'&&W.player){const p=W.player,d=hyp(src.x-p.x,src.y-p.y,src.z-p.z);if(d<1){qRot(p.q,0,-.4,-1,_byv);const k=p.st.radius*1.25*1.6/(hyp(_byv.x,_byv.y,_byv.z)||1);src.x+=_byv.x*k;src.y+=_byv.y*k;src.z+=_byv.z*k}bayGhost(p,src,src.f,src.c,null)}}catch(err){}return r}}
{const o=cvGuestEnter;cvGuestEnter=function(e){let src=null;try{const p=W&&W.player;if(p&&e)src={x:p.x,y:p.y,z:p.z,q:qCopy(q0(),p.q),st:p.st,f:S.player.faction,c:S.player.cls}}catch(err){}const r=o.apply(this,arguments);try{if(r&&src&&bayDescs(e))bayGhost(e,src,src.f,src.c,null)}catch(err){}return r}}
