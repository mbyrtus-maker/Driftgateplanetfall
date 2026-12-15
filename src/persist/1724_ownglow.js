//@src persist/1724_ownglow.js
// ===== Your own afterburner no longer hides your ship (Matt, 15 Dec 2026) =====
// Matt, in the Yeoman: "little heavy in that I can't even see my ship" / "Thats the afterburner view". From the chase camera,
// straight astern, every one of the corvette's seven nozzles drew its full light: the old glow (engGlow, a coloured sprite
// and a white core), the plume's end-on disc (a wide halo and a white core, pulled towards the camera so it sat in front of
// the hull), and the graphics pass's halo and afterburner flare (1673_gfxships.js). Seven sets of additive light overlapping
// at the stern, then the bloom, made one white-yellow blob as wide as the ship, with the ship lost inside it.
// Now, for your own ship only (seen from the chase camera), the engine light is shared out: each nozzle's light is scaled by
// how many nozzles the hull has (a two-nozzle fighter looks as before, the Yeoman's seven share about half each), its glow
// sprites are smaller, and the end-on disc is no longer pulled out towards the camera, so it stays behind the nozzle and the
// hull in front of it shows. Other ships and the in-flight look from the side are unchanged. Display only, every quality.
// See "Your own afterburner no longer hides your ship" in PLANETFALL_DESIGN.md.
const OGL={size:.6,pull:.15,base:2,n:0,hit:0};
// the scale for a nozzle at (ex,ey,ez): 1 unless it is one of the player's own ship's (light, size, pull)
function oglOwn(ex,ey,ez){const p=W.player;if(!p||!p.alive||!p.st)return null;const r=p.st.radius*1.25*1.3;
  if(Math.abs(ex-p.x)>r||Math.abs(ey-p.y)>r||Math.abs(ez-p.z)>r)return null;
  const m=shipMesh(meshFac(p),p.cls),n=m&&m.eng?m.eng.length:1;OGL.hit++;return{a:Math.min(1,Math.sqrt(OGL.base/Math.max(1,n))),s:OGL.size,p:OGL.pull}}
engGlow=function(ex,ey,ez,rr,fl,c){const g=oglOwn(ex,ey,ez),ka=g?g.a:1,ks=g?g.s:1;let dx=cam.x-ex,dy=cam.y-ey,dz=cam.z-ez;const l=hyp(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;
  const k=Math.max(0,dx*_f.x+dy*_f.y+dz*_f.z),o=rr*3*fl*k;
  sprite(ex+_f.x*o,ey+_f.y*o,ez+_f.z*o,rr*3*fl*ks,c,.85*ka);sprite(ex+_f.x*o*1.02,ey+_f.y*o*1.02,ez+_f.z*o*1.02,rr*1.3*fl*ks,[1,1,1],.75*ka)};
plume=function(ex,ey,ez,fx,fy,fz,rr,sc,boost,c,t,ph){const g=oglOwn(ex,ey,ez),ka=g?g.a:1,ks=g?g.s:1,kp=g?g.p:1;
  let vx=ex-cam.x,vy=ey-cam.y,vz=ez-cam.z;const vl=hyp(vx,vy,vz)||1;vx/=vl;vy/=vl;vz/=vl;
  const cx=fy*vz-fz*vy,cy=fz*vx-fx*vz,cz=fx*vy-fy*vx,sn=hyp(cx,cy,cz),side=clamp((sn-.06)/.4,0,1),aft=Math.max(0,-(fx*vx+fy*vy+fz*vz)),end=aft*(1-side);
  const n=.5*Math.sin(t*31+ph)+.5*Math.sin(t*53.7+ph*2.3),fl=1+.07*n,br=(boost?1.25:1)*(1+.09*n)*ka,L=(rr*5+sc*.5)*(boost?1.75:1)*fl;
  if(side>0){const a=side*br;
    if(boost)plumeStrip(ex,ey,ez,fx,fy,fz,L*1.15,rr*2.5,rr*.6,c,.1,0,.16*a);
    plumeStrip(ex,ey,ez,fx,fy,fz,L,rr*(boost?2.5:2.1),rr*.45,c,.35,0,.65*a);
    plumeStrip(ex,ey,ez,fx,fy,fz,L*(boost?.5:.42),rr*(boost?.9:.75),rr*.15,c,.9,.55,.85*a)}
  if(end>.02){const k=rr*3*(boost?1.9:1.25),o=k*aft*kp;
    sprite(ex-vx*o,ey-vy*o,ez-vz*o,rr*(boost?6.5:5.2)*fl*ks,c,.3*end*br);sprite(ex-vx*o*1.03,ey-vy*o*1.03,ez-vz*o*1.03,rr*(boost?2.4:1.9)*fl*ks,PL_W,.65*end*br)}};
// the graphics pass's halos and flares (1673_gfxships.js rshEngines), the same rule for your own ship
rshEngines=function(C,t){const f=RSH._a,u=RSH._b,hi=RGX.q==='high';OGL.n++;
  for(const e of W.ents){if(e.type!=='ship'||!e.alive||e.role==='limpet')continue;if(e.isPlayer&&(S.player.docked||W.dead||cam.mode==='cockpit'))continue;if(W.bridge&&e===W.bridge.f)continue;
    const sc=e.st.radius*1.25;if(!inView(e.x,e.y,e.z,sc*3))continue;const cd=Math.hypot(e.x-cam.x,e.y-cam.y,e.z-cam.z);if(cd>sc*260)continue;
    const m=shipMesh(meshFac(e),e.cls);if(!m||!m.eng||!m.eng.length)continue;const th=rshThrust(e,t),own=e===W.player,ka=own?Math.min(1,Math.sqrt(OGL.base/m.eng.length)):1,ks=own?OGL.size:1;
    const c=rgb((e.isPlayer?S.player.trail:e.trail)||(e.isPlayer?FAC(e.fac).col:sideCol(e.side))),hot=mixC(c,[1,1,1],.55),fk=1+.06*Math.sin(t*37+sc);qRot(e.q,0,0,-1,f);
    for(const en of m.eng){qRot(e.q,en[0]*sc,en[1]*sc,en[2]*sc,u);const ex=e.x+u.x,ey=e.y+u.y,ez=e.z+u.z,rr=en[3]*sc;RSH.cnt.eng++;
      rfxCard(ex+f.x*rr*.6,ey+f.y*rr*.6,ez+f.z*rr*.6,rr*(2.6+3.4*th)*fk*ks,0,C.glow,c,(.07+.15*th)*ka,0);
      if(th>.7)rfxCard(ex+f.x*rr*.5,ey+f.y*rr*.5,ez+f.z*rr*.5,rr*(2.5+3*th)*fk*ks,.4+sc,C.flare,hot,(th-.7)*.8*ka,0);
      if(hi&&th>.3&&cd<sc*90&&RSH.hz.length<64)RSH.hz.push([ex,ey,ez,f.x,f.y,f.z,rr*(9+16*th)+sc*.4,rr*(2+1.6*th),(th-.3)*1.4*clamp(rr*90/cd,0,1)])}}};
