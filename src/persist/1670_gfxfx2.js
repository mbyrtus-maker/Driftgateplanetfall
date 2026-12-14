// ============================================================ Graphics phase 2, second pass (Matt, 14 Dec 2026)
// "no there are more steps": phase 2's remaining effects, drawn in the effects pass (1661_gfxfx.js) from the atlas cells that
// Kenney's Particle Pack (CC0) adds. Medium and High only, display only; Low draws as before.
//  - muzzle flashes: every new round (W.shots) flashes at its muzzle, a flame pointing along its flight over Binbun's front flash,
//    bigger for capital guns;
//  - beams (lasers, mining lasers, the rail and the lance, W.beams): a wavy energy sheath along the game's own beam and a scorch
//    burst where it strikes;
//  - Brood spores: each spore round is a turning acid splotch trailing a dimmer one;
//  - fire: a ship below a third of its hull burns at one to three spots on its hull (and now and then puffs smoke); wreck cores
//    still hot burn too.
// See "Graphics phase 2: muzzle flashes, beams, spores and fire" in PLANETFALL_DESIGN.md.
const RFX2={mz:[],last:-9,_q:{x:0,y:0,z:0},
  // the size of a muzzle flash (m) by the round's style
  mzL:{capital:70,cap:70,slug:30,lance:40,turret:28,pulse:22,scrap:18,spore:0}};
function rfx2Col(c,d){return Array.isArray(c)?c:typeof c==='string'&&c[0]==='#'?rgb(c):d}
function rfx2Muzzles(C,t){const fresh=t-RFX2.last<.5;RFX2.last=t;
  for(const s of W.shots){if(s._mz)continue;s._mz=1;if(!fresh||s.sty==='spore')continue;const sp=Math.hypot(s.vx,s.vy,s.vz)||1,e=s.src;
    let dx=s.vx-(e&&e.vx||0),dy=s.vy-(e&&e.vy||0),dz=s.vz-(e&&e.vz||0);const dl=Math.hypot(dx,dy,dz)||sp;dx/=dl;dy/=dl;dz/=dl;
    const L=RFX2.mzL[s.cap?'cap':s.sty]||20;if(RFX2.mz.length>=120)RFX2.mz.shift();
    RFX2.mz.push({x:s.x,y:s.y,z:s.z,dx,dy,dz,L,t0:t,c:mixC(rfx2Col(s.col,[1,.8,.5]),[1,.9,.7],.55),r:Math.random()*6.28})}
  RFX2.mz=RFX2.mz.filter(m=>t-m.t0<.09);
  RFX2.cnt.mz+=RFX2.mz.length;for(const m of RFX2.mz){const k=1-(t-m.t0)/.09,L=m.L*(.8+.4*k);
    rfxStreak(m.x,m.y,m.z,m.x+m.dx*L,m.y+m.dy*L,m.z+m.dz*L,L*.3,C.muzzle,m.c,1.5*k,0);rfxCard(m.x,m.y,m.z,L*.32,m.r,C.bfront||C.star,m.c,1.3*k,0)}}
function rfx2Beams(C,t){const f=RFX2._q;
  for(const b of W.beams){const e=b.src;if(!e||!e.alive||(e.isPlayer&&(S.player.docked||W.dead)))continue;qRot(e.q,0,0,1,f);const r=(e.st&&e.st.radius||0)*1.25,mh=b.ml&&typeof gfxMineHead==='function'?gfxMineHead(e,0,1,{x:0,y:0,z:0}):null;
    RFX2.cnt.bm++;const sx=b.o?b.o.x:mh?mh.x:e.x+f.x*r,sy=b.o?b.o.y:mh?mh.y:e.y+f.y*r,sz=b.o?b.o.z:mh?mh.z:e.z+f.z*r,c=rfx2Col(b.col,[1,1,1]),fl=.8+Math.random()*.4,big=(b.ttl||0)>.5||b.rail?2.2:1;
    rfxStreak(sx,sy,sz,b.x,b.y,b.z,6*fl*big,C.beam,c,1.1,0);rfxStreak(sx,sy,sz,b.x,b.y,b.z,3.5*fl*big,C.beam,[1,1,1],.5,0);
    rfxCard(b.x,b.y,b.z,(b.ml?10:16)*fl*big,t*7+b.x*.01,C.scorch,mixC(c,[1,.9,.6],.4),1.2,0)}}
function rfx2Spores(C,t){const acid=[.55,1,.28];
  for(const s of W.shots){if(s.sty!=='spore')continue;RFX2.cnt.sp++;const sp=Math.hypot(s.vx,s.vy,s.vz)||1;
    rfxCard(s.x,s.y,s.z,10,t*3+(s.x%7),C.acid,acid,1.1,0);rfxCard(s.x-s.vx/sp*9,s.y-s.vy/sp*9,s.z-s.vz/sp*9,7,-t*2.5,C.acid,acid,.45,0)}}
function rfx2Fires(C,t){const sec=S.sectors&&S.sectors[W.sid],f=RFX2._q,fire=[1,.55,.2];
  for(const e of W.ents){if(e.type!=='ship'||!e.alive||!e.st||!e.st.hull)continue;const h=e.hull/e.st.hull;if(!(h<.34)||!inView(e.x,e.y,e.z,e.st.radius*2))continue;
    RFX2.cnt.fi++;const R=e.st.radius*1.25,n=h<.12?3:h<.22?2:1,id=e._fxs||(e._fxs=1+Math.random()*97);
    for(let i=0;i<n;i++){const a=(id*2.39+i*2.1)%6.283,el=((id*1.7+i*1.3)%2)-1;qRot(e.q,Math.cos(a)*.5*Math.sqrt(1-el*el),el*.3,Math.sin(a)*.6,f);
      let px=e.x+f.x*R,py=e.y+f.y*R,pz=e.z+f.z*R;const cd=Math.hypot(cam.x-px,cam.y-py,cam.z-pz)||1,ux=(cam.x-px)/cd,uy=(cam.y-py)/cd,uz=(cam.z-pz)/cd,fl=Math.hypot(f.x,f.y,f.z)||1,
        vis=clamp(.6+(f.x*ux+f.y*uy+f.z*uz)/fl,0,1),bi=Math.min(R,cd*.5);if(vis<=0)continue;px+=ux*bi;py+=uy*bi;pz+=uz*bi;const fk=(.75+.35*Math.sin(t*17+i*5+id))*vis;
      rfxCard(px,py,pz,R*.4*(.6+.4*fk),t*(i&1?1.3:-1.1)+i,i&1?C.flame2:C.flame,fire,.95*fk,0);rfxCard(px,py,pz,R*.2,0,C.glow,[1,.6,.3],.35*fk,0);
      if(Math.random()<.08)W.fx.push({x:px,y:py,z:pz,vx:(e.vx||0)*.5+rnd(-6,6),vy:(e.vy||0)*.5+rnd(2,8),vz:(e.vz||0)*.5+rnd(-6,6),life:1.4,max:1.4,c:[.32,.3,.29],sz:R*.16})}}
  for(const w of (sec&&sec.wrecks)||[])for(const pt of w.pts||[]){if(pt.k!=='core'||!(pt.heat>.05)||!inView(pt.x,pt.y,pt.z,30))continue;const fk=.75+.35*Math.sin(t*13+(pt._fxs||(pt._fxs=Math.random()*9)));
    rfxCard(pt.x,pt.y,pt.z,(14+pt.heat*14)*fk,t*.9+pt._fxs,C.flame,fire,1.1*fk,0)}}
RFX2.cnt={mz:0,bm:0,sp:0,fi:0};
RFX.extra.push((C,t)=>{if(!C.muzzle)return;rfx2Muzzles(C,t);rfx2Beams(C,t);rfx2Spores(C,t);rfx2Fires(C,t)});
