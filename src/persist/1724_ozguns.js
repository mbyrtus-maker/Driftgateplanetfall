// ============================================================ On-foot guns: the Ozea pack (15 Dec 2026)
// Matt bought Ozea Studio's "Low Poly Sci-Fi Modular Weapons Pack D-007" and chose "Replace the current guns": its pistol, SMG,
// assault rifle and shotgun take the place of the walk look's Kenney guns for the pistols (the dual pistols and the silenced
// pistol beside the sword), the carbine, the rifle and the shotgun: in your own hands, on the people who carry guns, and on the
// racks and vendors' walls that draw the same meshes. The models are used under Ozea Studio's licence; the source pack is not in
// this repository (1721_ozgundata.js holds only the game's own packed form, made by tools/ozea_guns.py).
// The pack's own look is kept: the dark blue-grey body, black parts, pale metal, the cyan strips lit; where the pack is orange
// the gun takes the accent the old guns took (your own guns the game's orange, the silenced pistol cyan, people's guns their
// livery's colour). A gun's heat shows on its lit strips and at its muzzle. The magazine is the gun's cell: it hums (a lit bar
// down each side), drops out spent in a swap and a fresh one comes up; the shotgun, which has no magazine, keeps the game's own
// cell under its receiver. The first-person arms (1718_fparms.js) grip each gun at its own pistol grip and fore-end.
// Looks only. OZG.on=false or ?ozguns=0: the Kenney guns again. The gate lance keeps its own look.
const OZG={on:true,rdy:false,err:null,G:null,cur:null,
  // the pack's roles in the game's colours: pale metal, body, black, (accent: by gun), lit
  col:{L:[.74,.76,.8],B:[.2,.225,.29],K:[.05,.052,.065],C:[.1,.8,1]},lit:.9,
  // each model (the pack's own size, metres; y up, z ahead, the origin at the top of the pistol grip): muz the muzzle, grip the
  // middle of the pistol grip where the palm closes, fore the fore-end's underside where the other hand goes, mag the magazine's
  // seat (its middle), magB how far below that its foot is, bar the lit bar on the magazine (y, z, height)
  spec:{pistol:{muz:[.112,.295],grip:[-.006,-.01],mag:[-.05,-.02],magB:.05},
        smg:{muz:[.102,.456],grip:[-.008,-.012],fore:[.03,.335],mag:[-.085,.235],magB:.115,bar:[-.07,.235,.1]},
        rifle:{muz:[.125,.663],grip:[-.008,-.012],fore:[.035,.43],mag:[-.06,.235],magB:.085,bar:[-.06,.235,.09]},
        shotgun:{muz:[.115,.756],grip:[-.008,-.012],fore:[.025,.56],cell:[-.045,.235,.8]}},
  // your own guns, by the game's mesh key: the model, its size, where the model's origin sits in the view gun's frame (x to the
  // left, y up, z ahead), sil: the old suppressor on its muzzle
  fp:{gun:{id:'smg',k:.75,off:[-.045,-.064,-.02]},gun_rifle:{id:'rifle',k:.75,off:[-.045,-.064,-.02]},gun_shotgun:{id:'shotgun',k:.72,off:[-.045,-.064,-.02]},
      gun_pistol:{id:'pistol',k:.8,off:[0,-.068,-.09]},gun_pistolS:{id:'pistol',k:.8,off:[0,-.068,-.09],sil:1}},
  vent:{vent:'gun',vent_rifle:'gun_rifle',vent_shotgun:'gun_shotgun',vent_pistol:'gun_pistol'},
  wpn:{carbine:'gun',rifle:'gun_rifle',shotgun:'gun_shotgun',pistols:'gun_pistol',psword:'gun_pistolS'},
  // the hands on each gun, on top of the model's own grip and fore-end spots (in the gun's frame, the model's size already in):
  // trig, fore: a shift of the hand; H: built-in hands of 1718_fparms.js (FPR.H) this gun changes
  hand:{carbine:{fore:[.012,-.012,0],H:{trig:{f:[0,-.14,.99]}}},rifle:{fore:[.012,-.012,0],H:{trig:{f:[0,-.14,.99]}}},shotgun:{fore:[.012,-.012,0],H:{trig:{f:[0,-.14,.99]}}},
        pistols:{H:{pistolR:{f:[0,-.14,.99]},pistolL:{f:[0,-.14,.99]}}},psword:{H:{pistolS:{f:[0,-.14,.99]}}}},
  // the hand that takes the magazine in a swap: under its foot
  cellH:{f:[-.75,-.1,.6],n:[-.2,1,0],e:[.25,-.3,-.2],curl:'grip'},
  // people's guns by livery, and their size
  npc:{halcyon:'rifle',varkesh:'shotgun',ostrova:'smg',unbound:'smg',company:'rifle',civ:'smg'},npcK:{smg:.8,rifle:.74,shotgun:.72,pistol:.9},
  // grime and panel lines as the kit guns took them (the walk look's fine texture)
  tex:false};
try{if(/[?&]ozguns=0/.test(location.search))OZG.on=false}catch(e){}
// ---- the models: unpacked once (gzip), then ready
(async()=>{try{if(typeof OZGD!=='object'||typeof DecompressionStream==='undefined')return;
  const b=atob(OZGD.gz),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  const buf=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),Gs={};let o=0;
  for(const k in OZGD.g){const m=OZGD.g[k];Gs[k]={V:new Int16Array(buf.slice(o,o+m.nv*6)),T:new Uint16Array(buf.slice(o+m.nv*6,o+m.nv*6+m.nt*6)),R:new Uint8Array(buf.slice(o+m.nv*6+m.nt*6,o+m.nv*6+m.nt*7)),lo:m.lo,hi:m.hi,nt:m.nt};o+=m.nv*6+m.nt*7}
  OZG.G=Gs;OZG.rdy=true}catch(e){OZG.err=e}})();
function ozgOn(){return OZG.on&&OZG.rdy&&typeof wgOn==='function'&&wgOn()}
function ozgNone(){if(MESH.ozg_none)return MESH.ozg_none;const g=new GB();g.tri([0,0,0],[0,0,0],[0,0,0],[0,0,0]);return MESH.ozg_none=g.upload()}
// a gun's mesh. o: {k size, off [x,y,z], A accent, part 'all'|'gun'|'mag'|'bar', glow (the heat overlay: lit strips and muzzle), sil}
function ozgMesh(id,o){const S=OZG.spec[id],key='ozg|'+id+'|'+JSON.stringify(o)+JSON.stringify(S)+JSON.stringify(OZG.col)+OZG.lit+OZG.tex;if(MESH[key])return MESH[key];
  const D=OZG.G[id],g=new GB(),V=D.V,T=D.T,R=D.R,k=o.k,s=k/OZGD.u,off=o.off||[0,0,0],part=o.part||'all',C=OZG.col,A=o.A||[.95,.6,.15],pal=[C.L,C.B,C.K,A,C.C],W1=[1,1,1];
  // a magazine is built about its seat, so the game can place it as it places a cell
  const pm=part==='mag'||part==='bar',ox=off[0],oy=pm?-S.mag[0]*k:off[1],oz=pm?-S.mag[1]*k:off[2],P=i=>[V[i*3]*s+ox,V[i*3+1]*s+oy,V[i*3+2]*s+oz];
  const rx=qAxis(1,0,0,Math.PI/2,{x:0,y:0,z:0,w:1}),my=S.muz[0]*k+off[1],mz=S.muz[1]*k+off[2],sl=o.sil?.265:0;
  if(part==='bar'){if(S.bar){const hw=(D.hi[0])*k+.0012;for(const sd of[-1,1])g.set(ox+sd*hw,oy+S.bar[0]*k,oz+S.bar[1]*k).box(.0024,S.bar[2]*k,.012,W1,1)}else g.tri([0,0,0],[0,0,0],[0,0,0],W1)}
  else{for(let i=0;i<D.nt;i++){const r=R[i],mg=r&16,rl=r&15;if(part==='gun'&&mg)continue;if(part==='mag'&&!mg)continue;if(o.glow&&rl!==4)continue;
      g.tri(P(T[i*3]),P(T[i*3+1]),P(T[i*3+2]),o.glow?W1:pal[rl],o.glow?1:rl===4?OZG.lit:0)}
    if(o.glow){g.set(off[0],my,mz+sl+.002,rx).cyl(.011,.011,.004,8,W1,1);g.T=null}
    // the old silenced pistol's suppressor on the pistol's muzzle
    else if(o.sil&&typeof wgMuzzle==='function'){const h=wgMuzzle('sil',pal);for(let q=0;q<h.d.length;q+=10){h.d[q]+=off[0];h.d[q+1]+=my;h.d[q+2]+=mz-.012}for(const x of h.d)g.d.push(x)}}
  g.T=null;const m=g.upload();
  m._muz=[off[0],my,mz+sl];m._tail=D.lo[2]*k+off[2];if(S.fore){m._fore=S.fore[1]*k+off[2];m._forey=S.fore[0]*k+off[1]}else{m._fore=S.muz[1]*k*.55+off[2];m._forey=my-.05}
  if(OZG.tex&&!o.glow&&part!=='bar')m._wlT=1;return MESH[key]=m}
// ---- your own guns (and the racks and vendors' walls, which draw the same meshes)
function ozgFp(k,part,glow){const f=OZG.fp[k],S=OZG.spec[f.id],o={k:f.k,off:f.off,part:part||'all'};if(glow)o.glow=1;else o.A=k==='gun_pistolS'?[.35,.9,1]:[.95,.6,.15];if(f.sil&&part!=='mag'&&part!=='bar')o.sil=1;return ozgMesh(f.id,o)}
{const o=bdGunMesh;bdGunMesh=function(k){if(!ozgOn())return o.apply(this,arguments);
  const cur=OZG.cur;
  if(k==='cell'&&cur&&cur.S.mag){
    // the magazine is the cell: note where the game puts it and how it glows; it is drawn after the arms (see below)
    if(cur.hid)cur.hid=0;else if(cur.n<cur.L.length){const c=cur.L[cur.n++];c.M.set(MM);c.t[0]=_bgc[0];c.t[1]=_bgc[1];c.t[2]=_bgc[2]}
    return ozgNone()}
  let fk=OZG.fp[k]?k:null,glow=false;
  if(!fk&&OZG.vent[k]){fk=OZG.vent[k];glow=true;try{if(k==='vent_pistol'&&LR&&LR.bd&&LR.bd.wpn==='psword')fk='gun_pistolS'}catch(e){}}
  if(!fk)return o.apply(this,arguments);
  // the layers below still see the call (the arms note the gun's place there, and hide the off hand's gun for a grenade)
  const r=o.apply(this,arguments);if(r===MESH.fpr_none||r===MESH.fpa_none){if(cur&&!glow)cur.hid=1;return r}
  if(cur&&!glow)cur.hid=0;
  return ozgFp(fk,cur&&cur.S.mag&&!glow?'gun':'all',glow)}}
// ---- people's guns, in their livery's accent
{const o=iwGunMesh;iwGunMesh=function(L){if(!ozgOn()||!L||L.gl)return o.apply(this,arguments);const id=OZG.npc[L.style]||OZG.npc.civ;
  const m=ozgMesh(id,{k:OZG.npcK[id],A:[L.C[0],L.C[1],L.C[2]].map(v=>Math.round(v*31)/31)});m._wlG=1;return m}}
// ---- the view: while the game draws a gun this file replaces, its cell seat, its grips and its hands are the new model's
function ozgView(wpn){const mk=OZG.wpn[wpn],f=mk&&OZG.fp[mk];if(!f)return null;const S=OZG.spec[f.id],k=f.k,off=f.off,hd=OZG.hand[wpn]||{},key=wpn+'|'+JSON.stringify([f,S,hd,OZG.cellH]);
  if(OZG._vw&&OZG._vw[key])return OZG._vw[key];
  const V0=BD_VW[wpn],tr=hd.trig||[0,0,0],grip=[off[0]+tr[0],off[1]+S.grip[0]*k+tr[1],off[2]+S.grip[1]*k+tr[2]],v={S,f,H:{},w:null};
  // the cell's seat: the magazine's own, or the shotgun's under its receiver
  const cs=S.mag?[off[1]+S.mag[0]*k,off[2]+S.mag[1]*k,1]:[off[1]+S.cell[0]*k,off[2]+S.cell[1]*k,S.cell[2]];
  v.vw=Object.assign({},V0,{cell:cs});
  if(V0.two){const fo=hd.fore||[0,0,0];v.w=Object.assign({},typeof FPA==='object'&&FPA.w[wpn]||{},{grip,fore:[off[0]+fo[0],fo[1],fo[2]]});
    v.H.cell=Object.assign({},OZG.cellH,{p:[off[0],-(S.mag?S.magB*k:.05)-.012,0]})}
  else{const h0=typeof FPR==='object'?FPR.H:null;if(h0){const g=k2=>Object.assign({},OZG._H0[k2],{p:grip,_ok:0});if(V0.dual){v.H.pistolR=g('pistolR');v.H.pistolL=g('pistolL')}else v.H.pistolS=g('pistolS')}}
  if(hd.H)for(const n in hd.H)v.H[n]=Object.assign({},v.H[n]||OZG._H0[n]||{},hd.H[n],{_ok:0});
  (OZG._vw||(OZG._vw={}))[key]=v;return v}
const _ozgT=new Float32Array(3);
{const o=bdViewGun;bdViewGun=function(H,B,t,at,gx,gy,gz,VS,sw){
  if(!ozgOn()||!B||OZG.cur||!OZG.wpn[B.wpn]||!BD_VW[B.wpn])return o.apply(this,arguments);
  let v=null;try{if(typeof FPR==='object'&&!OZG._H0){OZG._H0={};for(const n of['pistolR','pistolL','pistolS','cell','trig','fore']){const h=FPR.H[n];OZG._H0[n]={p:h.p,f:h.f,n:h.n,e:h.e,curl:h.curl}}}v=ozgView(B.wpn)}catch(e){OZG.err=e;v=null}
  if(!v)return o.apply(this,arguments);
  const wpn=B.wpn,vw0=BD_VW[wpn],fa=typeof FPA==='object'&&v.w?FPA.w[wpn]:null,fr=typeof FPR==='object'?FPR.H:null,h0={};
  const cur=OZG._cur||(OZG._cur={L:Array.from({length:4},()=>({M:new Float32Array(16),t:new Float32Array(3)})),n:0});cur.n=0;cur.hid=0;cur.S=v.S;
  BD_VW[wpn]=v.vw;if(fa)FPA.w[wpn]=v.w;if(fr)for(const n in v.H){h0[n]=fr[n];fr[n]=v.H[n]}
  OZG.cur=cur;
  try{o.apply(this,arguments)}
  finally{OZG.cur=null;BD_VW[wpn]=vw0;if(fa)FPA.w[wpn]=fa;if(fr)for(const n in h0){v.H[n]=fr[n];fr[n]=h0[n]}}
  // the magazines, where the game put its cells: spent ones dim, and each one's lit bar in the cell's own glow
  if(cur.n&&!(B.holA>=.98))try{const mk=OZG.wpn[wpn],mag=ozgFp(mk,'mag'),bar=v.S.bar?ozgFp(mk,'bar'):null;
    for(let i=0;i<cur.n;i++){const c=cur.L[i],dim=c.t[2]<.2;_ozgT[0]=_ozgT[1]=_ozgT[2]=dim?.55:1;drawMesh(mag,c.M,_ozgT);if(bar){const gl=c.t[2];c.t[0]=.2*gl;c.t[1]=.85*gl;c.t[2]=gl;drawMesh(bar,c.M,c.t)}}}catch(e){OZG.err=e}}}
