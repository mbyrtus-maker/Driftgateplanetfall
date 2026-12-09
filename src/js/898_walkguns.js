// ============================================================ walk look: guns from the Kenney Blaster Kit (9 Dec 2026)
// The user: "Going to need to do a pass on guns and small props/drones as well." With the walk look on (WKLOOK.on), the
// guns people carry and the guns in your own hands are the Kenney Blaster Kit's (CC0; tools/guns.py packs them into the
// gunpk tag), slimmed and painted in the livery: light and mid metal, dark parts, and the accent in the faction's colour.
// A gun's heat glow (the old "vent" meshes) is a small emitter at its muzzle. WGUN.on=false brings back the old guns.
const WGUN={on:true,
  // your own guns (the shotgun and the silenced pistol-and-sword keep their own models: the user, 9 Dec 2026, "Your silenced
  // pistol and shotgun are better muzzles"): kit gun, length (m), and the shift (x, y, z) that puts its grip in your hand and its fore-end on your other glove
  fp:{gun:['g',.74,[-.045,-.04,-.02]],gun_rifle:['e',1.25,[-.045,-.04,-.02]],gun_pistol:['a',.38,[0,-.075,-.03],1,[.85,.85]]},
  // people's guns by livery
  npc:{halcyon:'a',varkesh:'q',ostrova:'l',unbound:'r',company:'j',civ:'n'},npcLen:.62,slim:[.56,.66],
  // how much of the faction colour the accent panels take (the rest is the body metal)
  acc:.15};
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
  if(glow){const mz=G0.muz,rx=qAxis(1,0,0,Math.PI/2,{x:0,y:0,z:0,w:1});g.set(0,mz[1]*len*SL[1],mz[2]*len+(muz?.047:.002),rx).cyl(.011,.011,.004,8,W,1);g.T=null;strip(W,1)}
  else{for(let i=0;i<G0.r.length;i++){const r=G0.r[i],o=i*9;g.tri([v[o]*sx,v[o+1]*sy,v[o+2]*sz],[v[o+3]*sx,v[o+4]*sy,v[o+5]*sz],[v[o+6]*sx,v[o+7]*sy,v[o+8]*sz],pal[r],0)}strip(pal[4],.85)}
  // a muzzle in the old guns' style (a shroud, a dark ring and a lit emitter) on a kit gun that asks for one
  if(muz&&!glow){const mz=G0.muz,yy=mz[1]*len*SL[1],zz=mz[2]*len,rx=qAxis(1,0,0,Math.PI/2,{x:0,y:0,z:0,w:1});g.set(0,yy,zz+.018,rx).cyl(.016,.018,.036,10,pal[2]);g.set(0,yy,zz+.04,rx).cyl(.019,.019,.008,10,pal[1]);for(const dz of[.006,.022])g.set(0,yy,zz+dz,rx).cyl(.0175,.0175,.004,10,[.07,.07,.08]);g.set(0,yy,zz+.0445,rx).cyl(.009,.009,.003,8,pal[4],1);g.T=null}
  if(off[0]||off[1]||off[2])for(let i=0;i<g.d.length;i+=10){g.d[i]+=off[0];g.d[i+1]+=off[1];g.d[i+2]+=off[2]}
  const m=g.upload();m._muz=[off[0],G0.muz[1]*len*SL[1]+off[1],G0.muz[2]*len+off[2]+(muz?.046:0)];return MESH[key]=m}
// your own guns
{const o=bdGunMesh;bdGunMesh=function(k){if(wgOn()){const f=WGUN.fp[k];if(f)return wgMesh(f[0],f[1],wgPal(null,[.62,.64,.68],[.3,.32,.37],[.1,.11,.135],k==='gun_pistolS'?[.35,.9,1]:[.95,.6,.15]),false,f[2],f[3],f[4]);
    let vk={vent:'gun',vent_rifle:'gun_rifle',vent_pistol:'gun_pistol'}[k];try{if(k==='vent_pistol'&&LR&&LR.bd&&LR.bd.wpn==='psword')vk=null}catch(e){}if(vk){const f2=WGUN.fp[vk];return wgMesh(f2[0],f2[1],null,true,f2[2],f2[3],f2[4])}}
  return o.apply(this,arguments)}}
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
