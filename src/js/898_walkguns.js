// ============================================================ walk look: guns from the Kenney Blaster Kit (9 Dec 2026)
// The user: "Going to need to do a pass on guns and small props/drones as well." With the walk look on (WKLOOK.on), the
// guns people carry and the guns in your own hands are the Kenney Blaster Kit's (CC0; tools/guns.py packs them into the
// gunpk tag), slimmed and painted in the livery: light and mid metal, dark parts, and the accent in the faction's colour.
// A gun's heat glow (the old "vent" meshes) is a small emitter at its muzzle. WGUN.on=false brings back the old guns.
const WGUN={on:true,
  // your own guns: kit gun, length (m), the shift (x, y, z) that puts its grip in your hand and its fore-end on your other glove,
  // an old-style muzzle (see wgMuzzle), and a slim (x, y) of its own
  fp:{gun:['g',.74,[-.045,-.04,-.02]],gun_rifle:['e',1.25,[-.045,-.04,-.02]],gun_shotgun:['p',.62,[-.045,-.04,-.02],'shot'],gun_pistol:['a',.38,[0,-.1,-.09],1,[.85,.85]],gun_pistolS:['k',.32,[0,-.06,-.04],'sil',[.85,.85]]},
  // where your other hand takes each long gun (from the gun's place: x to the left, y up, z ahead; then its turn and its roll):
  // on the fore-end, not beside it (Matt, 11 Dec 2026: "First person the left hand is floating")
  lh:{carbine:[.04,-.055,.3,-.6,.6],rifle:[.04,-.055,.38,-.6,.6],shotgun:[.04,-.055,.28,-.6,.6]},
  // people's guns by livery
  npc:{halcyon:'a',varkesh:'q',ostrova:'l',unbound:'r',company:'j',civ:'n'},npcLen:.62,slim:[.56,.66],
  // where along the barrel (of the way from the grip to the muzzle) the other hand takes a person's gun
  fore:.6,
  // how much of the faction colour the accent panels take (the rest is the body metal)
  acc:.15,
  // how far each old-style muzzle reaches past the kit gun's own
  muzL:{1:.046,sil:.265,shot:.335-.14},
  // how far back over the kit gun's barrel a muzzle starts (the shotgun's block sleeves its twin barrels)
  muzB:{shot:.14}};
let _wgD=null;
function wgData(){if(_wgD===null){try{const el=document.getElementById('gunpk');_wgD=el?JSON.parse(el.textContent):false}catch(e){_wgD=false}}return _wgD}
function wgOn(){return WGUN.on&&typeof WKLOOK==='object'&&WKLOOK.on&&!!wgData()}
// pal: [light, mid, dark, accent panels, lit strips]; glow: only the muzzle emitter, for the heat overlay
function wgPal(L,M,M2,D,A){const k=WGUN.acc;return[M,M2,D,[M[0]+(A[0]-M[0])*k,M[1]+(A[1]-M[1])*k,M[2]+(A[2]-M[2])*k],A]}
function wgMesh(id,len,pal,glow,off,muz,sl){off=off||[0,0,0];const SL=sl||WGUN.slim;const key='wg|'+id+'|'+len+'|'+off.join(',')+'|'+(muz?'m|':'')+(sl?sl.join(',')+'|':'')+(glow?'g':pal.map(c=>c.map(v=>Math.round(v*31)).join('.')).join('|'));if(MESH[key])return MESH[key];
  const G0=wgData()[id],g=new GB(),v=G0.v,sx=len*SL[0]/2000,sy=len*SL[1]/2000,sz=len/2000,W=[1,1,1];
  // the old guns' lit strips down each side (the user, 9 Dec 2026: "combine your look with the new look"): along the upper body
  const hw=G0.w/2*len*SL[0]+.0015,sy0=(G0.h[0]+(G0.h[1]-G0.h[0])*.68)*len*SL[1],stl=(G0.muz[2]-G0.tail)*len*.36,sz0=(G0.tail+(G0.muz[2]-G0.tail)*.55)*len;
  const strip=(col,em)=>{for(const sd of[-1,1])g.set(sd*hw,sy0,sz0).box(.003,.009,stl,col,em);g.T=null};
  if(glow){const mz=G0.muz,rx=qAxis(1,0,0,Math.PI/2,{x:0,y:0,z:0,w:1});g.set(0,mz[1]*len*SL[1],mz[2]*len+(WGUN.muzL[muz]||0)+.002,rx).cyl(.011,.011,.004,8,W,1);g.T=null;strip(W,1)}
  else{for(let i=0;i<G0.r.length;i++){const r=G0.r[i],o=i*9;g.tri([v[o]*sx,v[o+1]*sy,v[o+2]*sz],[v[o+3]*sx,v[o+4]*sy,v[o+5]*sz],[v[o+6]*sx,v[o+7]*sy,v[o+8]*sz],pal[r],0)}strip(pal[4],.85)}
  // a muzzle from the old guns on a kit gun that asks for one (the user, 9 Dec 2026: the old muzzles were good, the new bodies more
  // detailed): 1 a short shroud and lit tip, 'sil' the old silenced pistol's suppressor, 'shot' the old shotgun's emitter block
  if(muz&&!glow){const mz=G0.muz,yy=mz[1]*len*SL[1],zz=mz[2]*len-(WGUN.muzB[muz]||0),h=wgMuzzle(muz,pal);for(let k=0;k<h.d.length;k+=10){h.d[k+1]+=yy;h.d[k+2]+=zz}for(const x of h.d)g.d.push(x)}
  if(off[0]||off[1]||off[2])for(let i=0;i<g.d.length;i+=10){g.d[i]+=off[0];g.d[i+1]+=off[1];g.d[i+2]+=off[2]}
  const m=g.upload();m._muz=[off[0],G0.muz[1]*len*SL[1]+off[1],G0.muz[2]*len+off[2]+(WGUN.muzL[muz]||0)];m._tail=G0.tail*len+off[2];m._fore=G0.muz[2]*len*WGUN.fore+off[2];m._forey=G0.muz[1]*len*SL[1]+off[1]-.03;return MESH[key]=m}
// your own guns
{const o=bdGunMesh;bdGunMesh=function(k){if(wgOn()){const f=WGUN.fp[k];if(f)return wgMesh(f[0],f[1],wgPal(null,[.62,.64,.68],[.3,.32,.37],[.1,.11,.135],k==='gun_pistolS'?[.35,.9,1]:[.95,.6,.15]),false,f[2],f[3],f[4]);
    let vk={vent:'gun',vent_rifle:'gun_rifle',vent_shotgun:'gun_shotgun',vent_pistol:'gun_pistol'}[k];try{if(k==='vent_pistol'&&LR&&LR.bd&&LR.bd.wpn==='psword')vk='gun_pistolS'}catch(e){}if(vk){const f2=WGUN.fp[vk];return wgMesh(f2[0],f2[1],null,true,f2[2],f2[3],f2[4])}}
  return o.apply(this,arguments)}}
function wgLH(w){return wgOn()?WGUN.lh[w]||null:null}
// people's guns
{const o=iwGunMesh;iwGunMesh=function(L){if(!wgOn()||!L||L.gl)return o.apply(this,arguments);const st=L.style,id=WGUN.npc[st]||WGUN.npc.civ,
    M=st==='halcyon'?[.8,.82,.85]:st==='ostrova'?[.36,.33,.46]:st==='unbound'?[.5,.4,.3]:[.52,.54,.58],M2=scaleC(M,.55),D=[.09,.09,.11];
  const m=wgMesh(id,WGUN.npcLen,wgPal(L,M,M2,D,L.C));m._wlG=1;return m}}
// ---- robots, drones, turrets, grenades and the guns: painted with the rooms' panels and grime at a finer scale (WKLOOK.px)
function wgT(m){if(m)m._wlT=1;return m}
{const o=iwBotMesh;iwBotMesh=function(){return wgT(o.apply(this,arguments))}}
{const o=bdRobotMesh;bdRobotMesh=function(){return wgT(o.apply(this,arguments))}}
{const o=bdDroneMesh2;bdDroneMesh2=function(){return wgT(o.apply(this,arguments))}}
{const o=bdTurretMesh;bdTurretMesh=function(){return wgT(o.apply(this,arguments))}}
{const o=bdGrenMesh;bdGrenMesh=function(){return wgT(o.apply(this,arguments))}}
{const o=wgMesh;wgMesh=function(id,len,pal,glow){const m=o.apply(this,arguments);return glow?m:wgT(m)}}
// the old guns' muzzles, built at the kit gun's muzzle (z forward from 0); pal as wgMesh's
function wgMuzzle(k,pal){const g=new GB(),rx=qAxis(1,0,0,Math.PI/2,{x:0,y:0,z:0,w:1}),D=pal[2],M2=pal[1],A=pal[4],K=[.07,.07,.08];
  if(k==='sil'){g.set(0,0,.015,rx).cyl(.018,.03,.03,10,[.16,.17,.2]);g.set(0,0,.135,rx).cyl(.034,.034,.21,10,[.3,.32,.36]);for(const z of[.06,.1,.14,.18,.22])g.set(0,0,z,rx).cyl(.0365,.0365,.012,10,K);g.set(0,0,.245,rx).cyl(.034,.026,.012,10,K);g.set(0,0,.253,rx).cyl(.012,.012,.004,8,[.3,.6,.7],.6);g.set(0,.036,.13).box(.008,.004,.16,A,.7)}
  else if(k==='shot'){g.T=null;bdExt(g,[[0,-.052],[.28,-.052],[.33,-.03],[.33,.033],[.28,.052],[0,.052]],.11,.02,M2);bdExt(g,[[.04,-.057],[.23,-.057],[.21,-.104],[.06,-.104]],.074,.014,D);for(let i=0;i<4;i++)g.set(0,-.082,.08+i*.04).box(.078,.03,.008,[.03,.03,.04]);
    for(const x of[-.034,0,.034]){g.set(x,0,.335,rx).cyl(.015,.015,.02,8,D);g.set(x,0,.347,rx).cyl(.011,.011,.004,8,A,.9)}for(const sd of[-1,1])for(let i=0;i<4;i++)g.set(sd*.0555,0,.06+i*.06,cvRx(-.5)).box(.004,.05,.016,[.03,.03,.04])}
  else{g.set(0,0,.018,rx).cyl(.016,.018,.036,10,D);g.set(0,0,.04,rx).cyl(.019,.019,.008,10,M2);for(const dz of[.006,.022])g.set(0,0,dz,rx).cyl(.0175,.0175,.004,10,K);g.set(0,0,.0445,rx).cyl(.009,.009,.003,8,A,1)}
  g.T=null;return g}
