//@src 967_fountain.js
// ============================================================ the concourse fountain (Matt, 11 Dec 2026)
// Matt, of the fountain on a Station's concourse: "If this is a water feature its a long ways away". The old one was a flat blue
// disc in a ring with a dark post standing in it, which read as a lamp post. It is now a three-tier sci-fi water feature:
//   a wide dark basin on a plinth, a glowing band and glowing slits round its wall, a lit rim and a pool of water;
//   a pedestal carrying a middle bowl, a slim column with light strips carrying a small top bowl, and a spout on top.
// The water moves (fwDraw, drawn as light after the room, like the forge's fire): a jet plays from the spout and its drops
// fall into the top bowl, a sheet of water spills over each bowl's lip with streaks running down it, and rings spread over
// each pool where the water lands, with splashes at the foot of each sheet. Same footprint style as before, a little wider
// (radius 2.1); wherever a 'fount' prop stands (Station concourses, colony parks and squares, the Heights) it is this one.
// The light is cyan whatever the style; the body is dark metal, pale on curved (Halcyon) styles, rust-brown on scrap ones.
const FW={r:2.1,water:[.25,.72,1],glow:[.35,.92,1],near:46};
IW_SOL.fount=[FW.r,FW.r];
IW_ART.draw.fount=X=>{const{f,GL,S0}=X,N=12,TAU2=Math.PI*2,
    BODY=S0.curves?[.78,.8,.84]:S0.scrap?[.3,.24,.2]:[.11,.12,.14],TRIM=S0.curves?[.9,.91,.93]:S0.scrap?[.42,.33,.24]:[.2,.22,.25],BLK=[.05,.055,.065],
    GW=FW.glow,WT=[.1,.42,.6],WT2=[.14,.5,.68];
  // the basin: a plinth, a wall flaring to its foot with a glowing band and slits, a rim, the pool
  f(0,.05,0).cyl(FW.r+.04,FW.r,.1,N,BLK);
  f(0,.36,0).cyl(2.02,1.94,.52,N,BODY);
  f(0,.18,0).cyl(2.03,2.02,.06,N,TRIM);
  f(0,.34,0).cyl(1.995,1.99,.05,N,GW,1);
  for(let i=0;i<N;i++){const an=(i+.5)/N*TAU2,r=1.975;f(Math.cos(an)*r,.48,Math.sin(an)*r,cvRy(Math.PI/2-an)).box(i&1?.5:.07,i&1?.1:.18,.03,i&1?scaleC(BODY,.45):GW,i&1?0:1)}
  f(0,.64,0).torus(1.97,.08,N*2,4,TRIM);
  f(0,.64,0).cyl(1.92,1.92,.02,N,WT,.35);
  f(0,.655,0).torus(1.84,.02,N*2,3,GW,1);
  // the pedestal and the middle bowl
  f(0,.95,0).cyl(.62,.48,.62,8,BODY);
  f(0,.72,0).cyl(.66,.66,.08,8,TRIM);
  for(let i=0;i<4;i++){const an=i/4*TAU2+Math.PI/4,r=.56;f(Math.cos(an)*r,.95,Math.sin(an)*r,cvRy(Math.PI/2-an)).box(.07,.42,.04,GW,1)}
  f(0,1.43,0).cyl(.46,1.2,.34,N,BODY);
  f(0,1.5,0).cyl(1.06,1.11,.05,N,GW,1);
  f(0,1.62,0).torus(1.19,.055,N*2,4,TRIM);
  f(0,1.635,0).cyl(1.13,1.13,.02,N,WT2,.4);
  // the column with its light strips, the top bowl and the spout
  f(0,2.05,0).cyl(.27,.22,.8,8,BODY);
  for(let i=0;i<4;i++){const an=i/4*TAU2,r=.25;f(Math.cos(an)*r,2.05,Math.sin(an)*r,cvRy(Math.PI/2-an)).box(.05,.62,.03,GW,1)}
  f(0,1.7,0).cyl(.34,.34,.06,8,TRIM);f(0,2.42,0).cyl(.3,.3,.06,8,TRIM);
  f(0,2.55,0).cyl(.18,.56,.2,N,BODY);
  f(0,2.6,0).cyl(.48,.5,.03,N,GW,1);
  f(0,2.66,0).torus(.54,.035,N*2,4,TRIM);
  f(0,2.665,0).cyl(.5,.5,.02,N,WT2,.45);
  f(0,2.8,0).cyl(.08,.06,.28,6,TRIM);f(0,2.95,0).cyl(.1,.1,.03,8,GW,1);
  GL(0,.9,0,GW,.45,4.6);GL(0,2.3,0,GW,.3,3.2)};
// unit meshes for the water, drawn as light: an open band, and a sheet that widens 13% to its foot (both 1 high, radius 1 on top)
function fwUnit(k){const key='fw_'+k;if(MESH[key])return MESH[key];const g=new GB(),Wt=[1,1,1];
  if(k==='band')g.set(0,0,0).cyl(1,1,1,18,Wt,1,false);else if(k==='sheet')g.set(0,-.5,0).cyl(1.13,1,1,18,Wt,1,false);
  return MESH[key]=g.upload()}
function fwDraw(H,rel,t){const Pl=H.Pl;if(!Pl||!Pl.props)return;if(!Pl._fw||Pl._fwN!==Pl.props.length){Pl._fw=Pl.props.filter(p=>p.k==='fount');Pl._fwN=Pl.props.length}if(!Pl._fw.length)return;
  const band=fwUnit('band'),sheet=fwUnit('sheet'),ring=htUnit('ring'),disc=htUnit('disc'),cube=htUnit('cube'),C=FW.water,C2=[.7,.95,1],TAU2=Math.PI*2,q=H.q;
  for(const p of Pl._fw){if(Math.hypot(p.x-(H.x||0),p.z-(H.z||0))>FW.near)continue;const x=p.x,z=p.z,y=p.y||0,ph=(x*1.7+z*.9)%7;
    // a shimmer on each pool
    rel(x,y+.655,z,q,1.9,1,1.9);drawMesh(disc,MM,C,ZERO3,.05+.025*Math.sin(t*1.7+ph));
    rel(x,y+1.65,z,q,1.1,1,1.1);drawMesh(disc,MM,C,ZERO3,.05+.025*Math.sin(t*2.1+ph));
    // the jet from the spout, and its drops falling into the top bowl
    {const jh=.42+.06*Math.sin(t*6.1+ph)+.03*Math.sin(t*13+ph);rel(x,y+2.96+jh/2,z,q,.035,jh,.035);drawMesh(band,MM,C2,ZERO3,.55);rel(x,y+2.96+jh/2,z,q,.07,jh*.8,.07);drawMesh(band,MM,C,ZERO3,.22)
      for(let i=0;i<10;i++){const u=(t*.9+i/10+ph)%1,an=i/10*TAU2+i*.7,r=.06+.38*u,yy=2.96+jh*.8+(1.2*u-1.75*u*u)*.9;rel(x+Math.cos(an)*r,y+Math.max(2.67,yy),z+Math.sin(an)*r,q,.025);drawMesh(cube,MM,C2,ZERO3,.75*(1-u*.6))}}
    // a sheet spilling over each bowl's lip (top: radius .55 from 2.67 to 1.65; middle: radius 1.22 from 1.64 to .66), streams of
    // drops falling down it
    for(const[r0,y0,hh,n]of[[.55,2.67,1.02,12],[1.22,1.645,.985,26]]){rel(x,y+y0,z,q,r0,hh,r0);drawMesh(sheet,MM,C,ZERO3,.14+.03*Math.sin(t*3+r0));
      for(let k=0;k<n;k++){const an=k/n*TAU2+(k&1)*.13;for(let j=0;j<2;j++){const u=(t*.95+j/2+((k*.618)%1))%1,yy=y0-u*u*hh,rr=r0*(1+.13*u*u)+.01,sl=.12+.3*u;rel(x+Math.cos(an)*rr,y+yy-sl/2,z+Math.sin(an)*rr,q,.03,sl,.03);drawMesh(cube,MM,C2,ZERO3,.5*(1-u*.5))}}
      // rings spreading where it lands, splashes at its foot
      const yf=y0-hh+.012,rf=r0*1.13;for(let i=0;i<3;i++){const u=(t*.45+i/3+ph*.2)%1,rr=rf*(.92+.62*u)*(r0<1?1:.98);if(r0>1&&rr>1.86)continue;rel(x,y+yf,z,q,Math.min(rr,r0>1?1.86:1.1),1,Math.min(rr,r0>1?1.86:1.1));drawMesh(ring,MM,C,ZERO3,.4*(1-u))}
      for(let i=0;i<(r0>1?14:7);i++){const m=r0>1?14:7,u=(t*1.6+i*.37+ph)%1,an=i/m*TAU2+Math.floor(t*1.6+i*.37)*.9,rr=rf+.12*u;rel(x+Math.cos(an)*rr,y+yf+.16*Math.sin(u*Math.PI),z+Math.sin(an)*rr,q,.022);drawMesh(cube,MM,C2,ZERO3,.7*(1-u))}}}}
