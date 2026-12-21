//@src persist/1679_gfxrooms.js
// ============================================================ Graphics overhaul, phase 5: interiors and on foot (Matt, 14 Dec 2026)
// From the plan Matt approved: "modular sci-fi interiors for stations, corvettes and the tavern, plus better animated characters".
// A look pass on every place you walk (stations and depots, the Lair, boarded ships, wrecks and ruins, colony streets, the
// hotel) and on the bridges you sit in, on Medium and High only. Low and the galaxy server's own page draw exactly as before.
// Nothing here touches a room's layout, its use points, doors or what blocks you.
//  - materials: the room's own surfaces (floors, walls and ceilings, found from the room plan as the room is built) carry the
//    art pack's room textures by place: deck plates, wall and ceiling panels in stations; cleaner non-slip decks and bulkheads
//    aboard ships; wooden boards, panelled walls and plaster in a tavern, a bedroom and the hotel; scorched, rusted plate in a
//    wreck; carved stone blocks and slabs in a ruin; paving slabs on a colony street. Furniture and fittings get a plain
//    brushed finish instead of the old plate seams. The walk look's own drawn plates (892_walklook.js) stand down while this draws.
//  - lighting: the lamps a room is built with (its glow list) light it per pixel: the nearest eight throw pools of light with
//    a soft shine on the deck, the rest stay baked into the room as before; corners, the foot of every wall and the floor
//    round furniture are darkened a little (worked out from the boxes of the rooms nearest you); lit strips, lamps and screens
//    are a little brighter so the bloom picks them up. A tavern's lamps are warm; a wreck's red emergency lamps pulse.
//  - people: the same lamps light the walk's people, robots and parked hulls, with a soft rim light, so they sit in the room.
//    Found on the way: since phase 3 the walk's skinned people (895_walkpeople.js) and the bridge crews failed to compile on
//    the persistent copy (their shader is made from the mesh shader's finished source; phase 3's hull material and the suits'
//    pattern, 940_suits.js, both declare a uniform named uSc, and the people's vertex half lacked phase 3's varying), so the
//    old jointed figures were drawn in their place. Fixed here: a shader made from finished source is compiled as it stands.
// See "Graphics overhaul, phase 5: interiors and on foot" in PLANETFALL_DESIGN.md.
const RRM={on:true,N:12,err:null,live:false,cur:-1,rm:null,th:null,
  // how much of the lamps' light stays baked into the room's vertices (the per-pixel pools make up the rest near you)
  bake:.5,gain:6.5,soft:2.2,rad:.8,reach:.8,ahead:6,
  // by quality: material amount, the pools' gain, how much brighter lit parts are, the corners' darkening
  Q:{medium:{mat:.85,lit:.85,em:.12,ao:.5},high:{mat:1,lit:1,em:.2,ao:.62}},
  rim:.55,
  cnt:{mat:0,lit:0,ppl:0,br:0,tag:0,build:0,ht:0},
  Lp:new Float32Array(36),Lc:new Float32Array(48),Ba:new Float32Array(16),Bb:new Float32Array(16),Zx:new Float32Array(8),Zy:new Float32Array(8),
  // the places. A, B: the two textures bound; f, c, w: floor, ceiling and wall, each a list of [texture 0|1, channel, weight];
  // z*: the same inside a zone (a tavern, a bedroom; on a colony, the street); t, zt: a tint for floor, ceiling and wall;
  // s: tiles per metre (floor, ceiling, wall); rust, grime, grain; gloss: the deck's shine; amb: the ambient's share
  TH:{
    station:{A:'roomA',B:'roomC',f:[[0,0,1]],c:[[0,2,1]],w:[[0,1,1]],zf:[[1,0,1]],zc:[[1,2,1]],zw:[[1,1,1]],zt:[[1.9,1.42,1],[1.12,1.06,.98],[1.4,1.18,.95]],s:[1/2.4,1/4,1/2.6],rust:0,grime:.14,grain:.03,gloss:.6,amb:.8,warm:.6},
    ship:{A:'roomB',B:'roomA',f:[[0,0,1]],c:[[0,2,1]],w:[[0,1,1]],s:[1/2.4,1/3.2,1/2.6],rust:0,grime:.07,grain:.022,gloss:.75,amb:.8},
    wreck:{A:'roomD',B:'roomB',f:[[0,0,.7],[1,0,.3]],c:[[0,0,.6],[1,2,.4]],w:[[0,0,.55],[1,1,.45]],s:[1/2.4,1/3.2,1/2.6],rust:.75,grime:.3,grain:.05,gloss:.12,amb:.82},
    ruin:{A:'roomD',B:'roomD',f:[[0,2,1]],c:[[0,1,1]],w:[[0,1,1]],s:[1/3,1/3.4,1/3.2],rust:0,grime:.26,grain:.05,gloss:.08,amb:.86},
    street:{A:'roomA',B:'groundA',f:[[0,0,1]],c:[[0,2,1]],w:[[0,1,1]],zf:[[1,2,1]],zc:[[0,2,1]],zw:[[0,1,1]],zt:[[1.06,1.05,1.02],[1,1,1],[1,1,1]],s:[1/2.4,1/4,1/2.6],rust:0,grime:.16,grain:.035,gloss:.25,amb:.94,lit:.4},
    hotel:{A:'roomC',B:'roomA',f:[[0,0,1]],c:[[0,2,1]],w:[[0,1,1]],t:[[1.5,1.2,.95],[1.06,1.03,.98],[1.18,1.08,.96]],s:[1/2.4,1/3,1/2.6],rust:0,grime:.06,grain:.025,gloss:.4,amb:1}}};
// ---- the mesh shader's new lines. uRx (material amount, the lamps' gain, lit parts' lift, time) is zero on every draw outside a
// walk, so flight and everything in it draw as before. A shader made from the mesh shader's finished source (the walk's
// people) already holds every phase's lines: it is compiled as it stands, with the varyings its fragment half needs.
function rrmRawProgram(vs,fs,attrs){const p=G.createProgram();G.attachShader(p,shader(G.VERTEX_SHADER,vs));G.attachShader(p,shader(G.FRAGMENT_SHADER,fs));attrs.forEach((a,i)=>G.bindAttribLocation(p,i,a));G.linkProgram(p);
  if(!G.getProgramParameter(p,G.LINK_STATUS))throw new Error(G.getProgramInfoLog(p));const u={},n=G.getProgramParameter(p,G.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const inf=G.getActiveUniform(p,i);u[inf.name]=G.getUniformLocation(p,inf.name)}return{p,u}}
{const o=program;program=function(vs,fs,at){
  const V1='varying vec3 vO,vON;',V2='vD=length(w.xyz);',A1='void main(){',A2='else if(uTx.x<0.)c*=mix(wsuit(),1.,clamp(vC.a,0.,1.));',A3='vec3 col=mix(lit,c,vC.a)+uEm;',A4='if(uRoll>0.){';
  if(typeof fs!=='string'||typeof vs!=='string'||fs.indexOf('uniform vec4 uTx;')<0||vs.indexOf(V1)<0||vs.indexOf(V2)<0)return o.call(this,vs,fs,at);
  if(fs.indexOf('rgxHull(')>=0){let v=vs;
    if(fs.indexOf('vSV')>=0&&v.indexOf('vSV')<0)v=v.replace(V1,V1+'varying vec3 vSV;uniform vec3 uSv;').replace(V2,V2+'vSV=normalize(uSv-w.xyz);');
    if(fs.indexOf('vRW')>=0&&v.indexOf('vRW')<0)v=v.replace(V1,V1+'varying vec3 vRW;').replace(V2,V2+'vRW=w.xyz;');
    // the suits' pattern (940_suits.js) and phase 3's hull material both declare a uniform named uSc: one declaration serves
    if(fs.indexOf('uniform vec3 uSa,uSb,uSc,uSd;')>=0)fs=fs.replace('uniform vec3 uSc,uSl,uSp;','uniform vec3 uSl,uSp;');
    return rrmRawProgram(v,fs,at)}
  if(RGX.srv||fs.indexOf(A1)<0||fs.indexOf(A2)<0||fs.indexOf(A3)<0||fs.indexOf(A4)<0)return o.call(this,vs,fs,at);
  const v2=vs.replace(V1,V1+'varying vec3 vRW;').replace(V2,V2+'vRW=w.xyz;');
  const f2=fs.replace(A1,'uniform sampler2D uRA,uRB;uniform vec4 uRx,uRy,uRw;uniform vec3 uRs;uniform mat3 uRMa,uRMb,uRZa,uRZb,uRT,uRZT;uniform vec4 uRZx[2];uniform vec4 uRZy[2];uniform vec4 uRBa[4];uniform vec4 uRBb[4];uniform vec3 uRLp[12];uniform vec4 uRLc[12];varying vec3 vRW;'+A1)
    // the material: floor, ceiling or wall by the face's own direction; the room's own surfaces carry a doubled normal (rrmTag)
    .replace(A2,A2+'float rrG=0.;if(uRx.x>0.){float rl=length(vON);vec3 rn=vON/(rl+1e-5),ra=abs(rn);vec2 uv;float rk;'
      +'if(ra.y>=ra.x&&ra.y>=ra.z){uv=vO.xz;rk=rn.y>0.?0.:1.;}else if(ra.x>ra.z){uv=vec2(vO.z,-vO.y);rk=2.;}else{uv=vec2(vO.x,-vO.y);rk=2.;}'
      +'float sh=mix(1.,step(1.5,rl),uRy.x),zn=0.;for(int i=0;i<2;i++){vec4 za=uRZx[i];vec4 zb=uRZy[i];if(vO.x>za.x&&vO.x<za.z&&vO.z>za.y&&vO.z<za.w&&vO.y>zb.x&&vO.y<zb.y)zn=1.;}'
      +'vec3 ma,mb,tn;float sc;if(rk<.5){ma=mix(uRMa[0],uRZa[0],zn);mb=mix(uRMb[0],uRZb[0],zn);tn=mix(uRT[0],uRZT[0],zn);sc=uRs.x;}'
      +'else if(rk<1.5){ma=mix(uRMa[1],uRZa[1],zn);mb=mix(uRMb[1],uRZb[1],zn);tn=mix(uRT[1],uRZT[1],zn);sc=uRs.y;}'
      +'else{ma=mix(uRMa[2],uRZa[2],zn);mb=mix(uRMb[2],uRZb[2],zn);tn=mix(uRT[2],uRZT[2],zn);sc=uRs.z;}'
      +'vec2 tu=uv*sc;float m=(dot(texture2D(uRA,tu).rgb,ma)+dot(texture2D(uRB,tu).rgb,mb))*1.25;'
      +'float gr=wn(uv*.55)*.6+wn(uv*2.1)*.4,nz=wh(floor(uv*96.)*.0713+vec2(rk*3.1,1.7))*2.-1.,lo=wn(uv*.19+vec2(7.3,2.1));m*=.9+.2*lo;'
      +'float ke=1.-clamp(vC.a,0.,1.);m=mix(1.,m,sh)*(1.+nz*uRw.z)*(1.-uRw.y*mix(.6,1.,sh)*smoothstep(.38,.9,gr));c*=mix(1.,m,uRx.x*ke);c*=mix(vec3(1.),tn,sh*ke);'
      +'if(uRw.x>0.){float rs=smoothstep(.42,.72,wn(uv*.37+vec2(3.1,9.2))*.6+wn(uv*1.7)*.4);c=mix(c,c*vec3(1.5,.82,.46)+vec3(.012,.005,0.),rs*uRw.x*ke);}'
      +'rrG=uRy.y*ke*mix(.25,rk<.5?1.:.3,sh);}')
    // the light: corners darkened from the boxes of the rooms nearest you, then the nearest lamps' pools and their shine
    .replace(A4,'if(uRx.y>0.&&uA>.999){vec3 rq=vON/(length(vON)+1e-5);float ao=1.;'
      +'for(int i=0;i<4;i++){vec4 ba=uRBa[i];vec4 bb=uRBb[i];if(bb.z>0.&&vO.x>ba.x-.03&&vO.x<ba.z+.03&&vO.z>ba.y-.03&&vO.z<ba.w+.03&&vO.y>bb.x-.03&&vO.y<bb.y+.03){'
      +'float dx=max(min(vO.x-ba.x,ba.z-vO.x),0.),dz=max(min(vO.z-ba.y,ba.w-vO.z),0.),df=max(vO.y-bb.x,0.),dc=max(bb.y-vO.y,0.);'
      +'float av=(1.-.85*exp(-dx*1.8)*(1.-abs(rq.x)))*(1.-.85*exp(-dz*1.8)*(1.-abs(rq.z)))*(1.-.85*exp(-df*2.4)*(1.-max(rq.y,0.)))*(1.-.6*exp(-dc*1.5)*(1.-max(-rq.y,0.)));ao=mix(1.,av,bb.z);break;}}'
      +'vec3 pl=vec3(0.),sp=vec3(0.),vv=normalize(-vRW);float rim=pow(1.-max(dot(n,vv),0.),2.5);'
      +'for(int i=0;i<12;i++){vec4 lc=uRLc[i];vec3 dv=uRLp[i]-vRW;float dd=dot(dv,dv),lq=exp(-dd*lc.a);vec3 ld=dv*inversesqrt(dd+.001);float nd=max(dot(n,ld),0.);'
      +'pl+=lc.rgb*lq*(.3+.7*nd);sp+=lc.rgb*lq*pow(max(dot(n,normalize(ld+vv)),0.),48.);}'
      +'pl=pl/(1.+.6*pl);lit=(lit*uRy.w+c*pl*uRx.y*(1.+uRy.z*rim))*ao+sp*rrG*ao;}'+A4)
    .replace(A3,A3+'if(uRx.x>0.)col+=c*clamp(vC.a,0.,1.)*uRx.z;');
  try{return o.call(this,v2,f2,at)}catch(e){RRM.err='shader: '+String(e&&e.message||e);console.warn('room look off:',e);return o.call(this,vs,fs,at)}}}
const rrmU=(P,k)=>P.u[k]||P.u[k+'[0]'];
function rrmQ(){return RRM.on&&!RGX.srv?RRM.Q[RGX.q]||null:null}
// ---- as a room is built: its lamps are kept for the per-pixel pools (and baked in at a lower strength), and the faces that are
// the room's own floors, ceilings and walls get a doubled normal, which the shader reads (lighting uses the normal's direction only)
// Beds and other furniture are never the room's own surface (Matt, 21 Dec 2026: "The bed is made of metal?"): a bed's frame
// and mattress tops are over 1.4 m both ways, so the size rule below took them for floor and drew deck boards on them. EX: the
// boxes ([x0,x1,z0,z1,y0,y1]) of the beds, bunks and seating in the room being built; a face whose middle is inside one is left alone.
// RRM.soft=0 marks them as before (for a before-and-after).
const RRM_SOFT=new Set(['bed','bunk','sofa','booth','bench','table','longtable','desk','bar']);
function rrmSoftBoxes(P){const E=[];for(const p of(P&&P.props)||[]){if(!RRM_SOFT.has(p.k))continue;const y=p.y||0;for(const b of iwPropBoxes(p))E.push([b[0]-.15,b[1]+.15,b[2]-.15,b[3]+.15,y+.05,y+2.5])}return E}
function rrmBedBox(x,z,y,h){return[x-h,x+h,z-h,z+h,y+.05,y+2.2]}
function rrmTag(d,P,EX){let n=0;const L=[];if(P&&P.rooms)for(const k in P.rooms){const R=P.rooms[k];if(R&&R.x1>R.x0&&R.z1>R.z0)L.push(R)}
  if(RRM.soft===0)EX=[];else if(!EX)EX=rrmSoftBoxes(P);
  for(let i=0;i+29<d.length;i+=30){const nx=d[i+3],ny=d[i+4],nz=d[i+5];if(nx*nx+ny*ny+nz*nz>1.5)continue;if(d[i+9]>.3)continue;
    const x0=Math.min(d[i],d[i+10],d[i+20]),x1=Math.max(d[i],d[i+10],d[i+20]),y0=Math.min(d[i+1],d[i+11],d[i+21]),y1=Math.max(d[i+1],d[i+11],d[i+21]),z0=Math.min(d[i+2],d[i+12],d[i+22]),z1=Math.max(d[i+2],d[i+12],d[i+22]);let hit=false;
    if(EX.length){const mx=(x0+x1)/2,my=(y0+y1)/2,mz=(z0+z1)/2;if(EX.some(e=>mx>e[0]&&mx<e[1]&&mz>e[2]&&mz<e[3]&&my>e[4]&&my<e[5]))continue}
    if(Math.abs(ny)>.99){if(y1-y0>.01)continue;const cx=(x0+x1)/2,cz=(z0+z1)/2;
      hit=x1-x0>1.4&&z1-z0>1.4;
      if(!hit)for(const R of L){if(cx<R.x0-.3||cx>R.x1+.3||cz<R.z0-.3||cz>R.z1+.3)continue;if(ny>0?Math.abs(y0-R.y)<.009:Math.abs(y0-(R.y+R.h))<.02){hit=true;break}}}
    else if(Math.abs(nx)>.99||Math.abs(nz)>.99){const xw=Math.abs(nx)>.99,p0=xw?x0:z0,p1=xw?x1:z1;if(p1-p0>.01)continue;const ca=xw?(z0+z1)/2:(x0+x1)/2,cy=(y0+y1)/2;
      hit=y1-y0>1.4&&(xw?z1-z0:x1-x0)>1.4;
      if(!hit)for(const R of L){if(cy<R.y-.1||cy>R.y+R.h+.1)continue;const a0=xw?R.z0:R.x0,a1=xw?R.z1:R.x1;if(ca<a0-.3||ca>a1+.3)continue;const f0=xw?R.x0:R.z0,f1=xw?R.x1:R.z1;if(Math.abs(p0-f0)<.03||Math.abs(p0-f1)<.03){hit=true;break}}}
    if(hit){for(let j=0;j<3;j++){const o=i+j*10;d[o+3]*=2;d[o+4]*=2;d[o+5]*=2}n++}}
  return n}
{const o=lrBake;lrBake=function(d,glow,amb){const Q=rrmQ();if(!Q||!RRM.bld)return o.apply(this,arguments);
  try{RRM.bld.glow=(glow||[]).map(L=>[L[0],L[1],L[2],L[3]?[L[3][0],L[3][1],L[3][2]]:[1,1,1],L[4]||0,L[5]||1]);RRM.bld.tags=rrmTag(d,RRM.bld.P,RRM.bld.ex);RRM.cnt.tag+=RRM.bld.tags}catch(e){RRM.err='build: '+String(e&&e.message||e);return o.apply(this,arguments)}
  return o.call(this,d,(glow||[]).map(L=>{const M=L.slice();M[4]=(L[4]||0)*RRM.bake;return M}),amb)}}
function rrmBuilt(rm){const B=RRM.bld;RRM.bld=null;if(rm&&B&&B.glow){rm._rr={glow:B.glow,tags:B.tags>0,P:B.P};RRM.cnt.build++}return rm}
{const o=iwBuild;iwBuild=function(P){RRM.bld=rrmQ()?{P}:null;try{return rrmBuilt(o.apply(this,arguments))}finally{RRM.bld=null}}}
{const o=lrBuild;lrBuild=function(Pl){RRM.bld=rrmQ()?{P:null,ex:Pl&&Pl.bed?[rrmBedBox(Pl.bed.x,Pl.bed.z,Pl.bed.y===undefined?Pl.F||0:Pl.bed.y,1.35)]:[]}:null;try{return rrmBuilt(o.apply(this,arguments))}finally{RRM.bld=null}}}
// the hotel room has no lamp list of its own: its big flat faces are marked as the room's surfaces after it is built
{const o=htBuild;htBuild=function(li){const rm=o.apply(this,arguments);try{if(rrmQ()&&rm&&rm.data&&rm.buf&&!rm._rr){const b=HT_LAY[li]&&HT_LAY[li].bed,n=rrmTag(rm.data,null,b?[rrmBedBox(b.x,b.z,HTL.F2,1.35)]:[]);if(n){G.bindBuffer(G.ARRAY_BUFFER,rm.buf);G.bufferSubData(G.ARRAY_BUFFER,0,rm.data);curMesh=null}rm._rr={glow:[],tags:n>0,P:null};RRM.cnt.tag+=n}}catch(e){RRM.err='hotel build: '+String(e&&e.message||e)}return rm}}
// a change between Low and the others rebuilds the room you stand in (the bake and the marks differ)
{const o=rgxSetQ;rgxSetQ=function(q){const a=RGX.q==='low';const r=o.apply(this,arguments);try{if(a!==(RGX.q==='low')){if(typeof LR!=='undefined'&&LR)LR.rm=null;if(typeof HT!=='undefined'&&HT)HT.rm=null}}catch(e){}return r}}
// ---- which look a place takes
function rrmTheme(H,hotel){if(hotel)return'hotel';const S0=H.Pl&&H.Pl.S;if(S0&&S0.key==='brood')return'brood';
  try{if(typeof BD_WRK!=='undefined'&&H.site===BD_WRK)return H.Pl&&H.Pl.wk&&H.Pl.wk.ruin?'ruin':'wreck'}catch(e){}
  try{if((typeof BD_SHIP!=='undefined'&&H.site===BD_SHIP)||(typeof BD_DRILL!=='undefined'&&H.site===BD_DRILL))return'ship'}catch(e){}
  try{if(typeof CW_SITE!=='undefined'&&H.site===CW_SITE)return'street'}catch(e){}
  return'station'}
const _rrM=new Float32Array(9),_rrv={x:0,y:0,z:0};
function rrmMask(L,tex){_rrM.fill(0);for(let s=0;s<3;s++)for(const e of L[s]||[])if(e[0]===tex)_rrM[s*3+e[1]]+=e[2];return _rrM}
function rrmTint(L){for(let s=0;s<3;s++){const c=L&&L[s]||[1,1,1];_rrM[s*3]=c[0];_rrM[s*3+1]=c[1];_rrM[s*3+2]=c[2]}return _rrM}
// the material's uniforms for a place (the textures on units 6 and 7); false if its textures are not in yet
function rrmMatOn(T){const u=PM.u,a=rgxArtTex(T.A),b=rgxArtTex(T.B);if(!a||!b||!u.uRx)return false;
  G.activeTexture(G.TEXTURE6);G.bindTexture(G.TEXTURE_2D,a);G.uniform1i(u.uRA,6);G.activeTexture(G.TEXTURE7);G.bindTexture(G.TEXTURE_2D,b);G.uniform1i(u.uRB,7);G.activeTexture(G.TEXTURE0);
  const F=[T.f,T.c,T.w],Z=[T.zf||T.f,T.zc||T.c,T.zw||T.w];
  G.uniformMatrix3fv(u.uRMa,false,rrmMask(F,0));G.uniformMatrix3fv(u.uRMb,false,rrmMask(F,1));G.uniformMatrix3fv(u.uRZa,false,rrmMask(Z,0));G.uniformMatrix3fv(u.uRZb,false,rrmMask(Z,1));
  G.uniformMatrix3fv(u.uRT,false,rrmTint(T.t));G.uniformMatrix3fv(u.uRZT,false,rrmTint(T.zt||T.t));G.uniform3f(u.uRs,T.s[0],T.s[1],T.s[2]);G.uniform4f(u.uRw,T.rust,T.grime,T.grain,0);return true}
function rrmRoomDist(R,x,y,z){const dx=Math.max(R.x0-x,0,x-R.x1),dz=Math.max(R.z0-z,0,z-R.z1),dy=Math.max(R.y-y-1,0,y-(R.y+R.h));return Math.hypot(dx,dz,dy*3)}
// the lamps nearest you, as the shaders take them (camera-relative); each fades out as it falls to ninth place, so none pops
function rrmLamps(H,T,Q,zones){const G0=H.rm._rr.glow,Lp=RRM.Lp,Lc=RRM.Lc,N=RRM.N;Lp.fill(0);Lc.fill(0);if(!G0.length||!(Math.abs(H.x)<1e7))return 0;
  // each lamp's reach (at least down to the deck you stand on) and what it gives where you stand: the strongest are taken
  const rx=H.x+Math.sin(H.yaw||0)*RRM.ahead,rz=H.z+Math.cos(H.yaw||0)*RRM.ahead;
  const best=[];for(let i=0;i<G0.length;i++){const L=G0[i];if(!(L[4]>0))continue;const re=Math.max(L[5]*RRM.rad,Math.min(9,(L[1]-H.y)*RRM.reach)),dd=(L[0]-rx)**2+(L[1]-H.y-1.2)**2+(L[2]-rz)**2,sc=L[4]*Math.exp(-dd/(re*re*5+40));
    if(best.length<=N||sc>best[best.length-1][0]){let j=best.length;best.push(null);while(j>0&&best[j-1][0]<sc){best[j]=best[j-1];j--}best[j]=[sc,i,re];if(best.length>N+1)best.pop()}}
  if(!best.length)return 0;const s9=best.length>N?best[N][0]:0,s1=best[0][0],t=W.t||0;let out=1;
  try{const R=H.Pl&&H.Pl.rooms&&H.Pl.rooms[H.room];if(R&&R.sky&&typeof htNight==='function')out=.2+.8*clamp(htNight(),0,1)}catch(e){}
  let n=0;for(let j=0;j<best.length&&j<N;j++){const L=G0[best[j][1]],sc=best[j][0],re=best[j][2];let w=s9<=0?1:clamp((sc-s9)/Math.max(1e-6,s9*.6),0,1);if(w<=0)continue;
    let c0=L[3][0],c1=L[3][1],c2=L[3][2];
    if(T.warm)for(const z of zones)if(L[0]>z.x0&&L[0]<z.x1&&L[2]>z.z0&&L[2]<z.z1&&L[1]>z.y&&L[1]<z.y+z.h+.5){const k=T.warm;c0=c0*(1-k)+1.05*k;c1=c1*(1-k)+.72*k;c2=c2*(1-k)+.4*k;break}
    // a wreck's red emergency lamps pulse, each in its own time
    if(c0>.7&&c1<.45&&c2<.45&&RRM.th==='wreck')w*=.55+.45*Math.sin(t*2.6+best[j][1]*1.7);
    const k=L[4]/(1+RRM.soft*L[4])*RRM.gain*Q.lit*(T.lit||1)*w*out;qRot(H.q,L[0],L[1],L[2],_rrv);
    Lp[n*3]=H.O.x+_rrv.x-cam.x;Lp[n*3+1]=H.O.y+_rrv.y-cam.y;Lp[n*3+2]=H.O.z+_rrv.z-cam.z;Lc[n*4]=c0*k;Lc[n*4+1]=c1*k;Lc[n*4+2]=c2*k;Lc[n*4+3]=1/(re*re);n++}
  return n}
function rrmLampsTo(P,amb,rim){const a=rrmU(P,'uRLp'),b=rrmU(P,'uRLc');if(a)G.uniform3fv(a,RRM.Lp);if(b)G.uniform4fv(b,RRM.Lc);if(P.u.uRy)G.uniform4f(P.u.uRy,0,0,rim,amb)}
// the start of a room's frame: everything the shaders need, and the walk look's own plates switched off for this frame
function rrmBegin(H,hotel){const Q=rrmQ();if(!Q||!H||!H.rm||!H.rm._rr||!PM||!PM.u.uRx||typeof WKLOOK==='undefined'||!WKLOOK.on||!WKLOOK.tex)return false;
  const th=rrmTheme(H,hotel),T=RRM.TH[th]||RRM.TH.station,u=PM.u,rr=H.rm._rr;G.useProgram(PM.p);RRM.th=th;
  const mat=th!=='brood'&&rrmMatOn(T);
  // zones (a tavern and a bedroom in a station; the open street on a colony) and the boxes of the rooms nearest you
  const Zx=RRM.Zx,Zy=RRM.Zy,Ba=RRM.Ba,Bb=RRM.Bb,zones=[];Zx.fill(0);Zy.fill(0);Ba.fill(0);Bb.fill(0);
  const rooms=[];if(rr.P&&rr.P.rooms)for(const k in rr.P.rooms){const R=rr.P.rooms[k];if(R&&R.x1>R.x0&&R.z1>R.z0&&R.h>0)rooms.push(R)}
  if(rooms.length&&Math.abs(H.x)<1e7){for(const R of rooms)R._rd=rrmRoomDist(R,H.x,H.y,H.z);rooms.sort((a,b)=>a._rd-b._rd);
    if(T.zf)for(const R of rooms){if(zones.length>=2)break;if(th==='street'?R.sky:(R.use==='tavern'||R.use==='bed'||R.id==='tavern'||R.id==='bed'))zones.push(R)}
    zones.forEach((R,i)=>{Zx[i*4]=R.x0-.25;Zx[i*4+1]=R.z0-.25;Zx[i*4+2]=R.x1+.25;Zx[i*4+3]=R.z1+.25;Zy[i*4]=R.y-.3;Zy[i*4+1]=R.y+R.h+.3});
    for(let i=0;i<4&&i<rooms.length;i++){const R=rooms[i],no=R.no||{},out=R.sky?1e4:0;Ba[i*4]=no.w||out?-1e4:R.x0;Ba[i*4+1]=no.n||out?-1e4:R.z0;Ba[i*4+2]=no.e||out?1e4:R.x1;Ba[i*4+3]=no.s||out?1e4:R.z1;Bb[i*4]=R.y;Bb[i*4+1]=R.sky||R.noceil?1e4:R.y+R.h;Bb[i*4+2]=Q.ao}}
  G.uniform4fv(rrmU(PM,'uRZx'),Zx);G.uniform4fv(rrmU(PM,'uRZy'),Zy);G.uniform4fv(rrmU(PM,'uRBa'),Ba);G.uniform4fv(rrmU(PM,'uRBb'),Bb);
  const nl=rrmLamps(H,T,Q,zones);rrmLampsTo(PM,nl?T.amb:1,0);
  RRM.T=T;RRM.q=Q;RRM.mat=mat;RRM.lit=nl?1:0;RRM.amb=nl?T.amb:1;RRM.tags=rr.tags?1:0;RRM.rm=H.rm;RRM.cur=-1;RRM.live=true;
  // even with no lamp near, the corners are darkened: the light block runs with a gain too small to see
  RRM.lg=nl?1:.0001;
  if(mat){RRM.tx0=WKLOOK.tx[0];WKLOOK.tx[0]=0}else RRM.tx0=null;
  if(nl)RRM.cnt.lit++;return true}
function rrmEnd(){RRM.live=false;RRM.rm=null;if(RRM.tx0!=null){WKLOOK.tx[0]=RRM.tx0;RRM.tx0=null}
  try{G.useProgram(PM.p);G.uniform4f(PM.u.uRx,0,0,0,0);G.uniform4f(PM.u.uRy,0,0,0,1);
    const g=typeof WKP!=='undefined'&&WKP.gl;if(g&&g.P.u.uRx){G.useProgram(g.P.p);G.uniform4f(g.P.u.uRx,0,0,0,0);G.useProgram(PM.p)}}catch(e){}}
// the room's own mesh takes the material; everything else drawn in the room's frame (robots, hulls, helmets, guns) the lamps only
{const o=drawMesh;drawMesh=function(m){
  if(RRM.live){const md=m===RRM.rm?1:0;if(md!==RRM.cur){RRM.cur=md;const u=PM.u,T=RRM.T,Q=RRM.q;
      if(md){G.uniform4f(u.uRx,RRM.mat?Q.mat:0,RRM.lg,Q.em,(W&&W.t||0)%600);G.uniform4f(u.uRy,RRM.tags,T.gloss,0,RRM.amb);if(RRM.mat)RRM.cnt.mat++}
      else{G.uniform4f(u.uRx,0,RRM.lit?.35:0,0,0);G.uniform4f(u.uRy,0,0,RRM.rim*.5,RRM.amb)}}
    return o.apply(this,arguments)}
  // a bridge you sit in (capitals, the corvette), drawn in flight: the ship's deck and bulkheads, no lamps
  if(m&&m._wlBr){const Q=rrmQ();if(Q&&PM&&PM.u.uRx&&typeof WKLOOK!=='undefined'&&WKLOOK.on&&WKLOOK.tex){let on=false,t0=WKLOOK.tx[0];
      try{on=rrmMatOn(RRM.TH.ship);if(on){G.uniform4f(PM.u.uRx,Q.mat,0,Q.em,0);G.uniform4f(PM.u.uRy,0,RRM.TH.ship.gloss,0,1);G.uniform4fv(rrmU(PM,'uRZx'),RRM.Zx.fill(0));WKLOOK.tx[0]=0;RRM.cnt.br++}}catch(e){on=false}
      if(on)try{return o.apply(this,arguments)}finally{WKLOOK.tx[0]=t0;G.uniform4f(PM.u.uRx,0,0,0,0)}}}
  return o.apply(this,arguments)}}
{const o=lrDrawRoom;lrDrawRoom=function(){let on=false;try{on=rrmBegin(LR,false)}catch(e){if(!RRM.err)RRM.err='begin: '+String(e&&e.message||e);on=RRM.live}try{return o.apply(this,arguments)}finally{if(on||RRM.live)rrmEnd()}}}
{const o=htDrawRoom;htDrawRoom=function(){let on=false;try{on=rrmBegin(HT,true);if(on)RRM.cnt.ht++}catch(e){if(!RRM.err)RRM.err='hotel: '+String(e&&e.message||e);on=RRM.live}try{return o.apply(this,arguments)}finally{if(on||RRM.live)rrmEnd()}}}
// the walk's people take the same lamps, with a rim light
{const o=wpDraw;wpDraw=function(H){if(RRM.live&&RRM.lit)try{const g=wpInit(),P=g.P;if(P.u.uRx){G.useProgram(P.p);G.uniform4f(P.u.uRx,0,.8,0,0);rrmLampsTo(P,RRM.amb,RRM.rim);RRM.cnt.ppl++}}catch(e){}return o.apply(this,arguments)}}
