//@src persist/1712_kioskpad.js
// ============================================================ A teleporter pad at every kiosk (Matt, 15 Dec 2026; persistent galaxy only)
// Matt: "Change the kiosk terminals, add a teleporter and have it take you to different areas of your walk around".
// The walk-around kiosks become teleporters (the panel and the jump itself are another file's work). This file is only the look:
// every kiosk (`lrKioskMesh`, 679_lairroom.js: Stations, Depots, colonies, the Lair, every walkable interior) gets a flat pad on
// the floor in front of it, centred on the spot where a pilot stands to use it (0.95 m out along the kiosk's facing).
// The pad: a dark octagonal base plate 0.62 m in radius, a grey outer rim, a lit ring and a lit centre emitter in the kiosk's own
// colour, four lit ticks between them, and one soft glow. It is 3.5 cm tall at most and adds no solids, so you walk over it; its
// nearest edge is 5 cm clear of the kiosk's foot. Every face sits 5 mm or more off the floor and each layer's top is its own
// height, so nothing shares a plane (see "The corvette's bridge and upper deck stop flickering" in PLANETFALL_DESIGN.md).
// Graphics only: no rule, store, solid or station of the walk changes.
const KP_PAD={out:.95,r:.62};
function kpPadMesh(g,x,y,z,yaw,glow,col){const q=cvRy(yaw||0),C=col||[.35,.85,1],T=Math.tan(Math.PI/8),v={x:0,y:0,z:0},
    f=(a,b,c,ry)=>{qRot(q,a,b,c+KP_PAD.out,v);return g.set(x+v.x,y+v.y,z+v.z,ry?qMul(q,cvRy(ry),q0()):q)},
    // an octagonal plate of radius r (to its flats) from four crossed slabs, each top 1 mm apart; a ring of eight segments
    oct=(r,y0,y1,c,em)=>{for(let i=0;i<4;i++){const t=y1-i*.001;f(0,(y0+t)/2,0,i*Math.PI/4).box(2*r,t-y0,2*r*T,c,em)}},
    ring=(r,w,y0,y1,c,em)=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;f(Math.sin(a)*r,(y0+y1)/2,Math.cos(a)*r,a).box(2*(r+w/2)*T,y1-y0,w,c,em)}};
  oct(KP_PAD.r,.005,.018,[.07,.075,.09]);
  ring(KP_PAD.r-.035,.07,.006,.035,[.26,.28,.32]);
  ring(.47,.05,.007,.03,C,.95);
  oct(.3,.006,.024,[.13,.14,.17]);
  oct(.13,.007,.031,C,.8);
  for(let i=0;i<4;i++){const a=Math.PI/8+i*Math.PI/2;f(Math.sin(a)*.38,.0165,Math.cos(a)*.38,a).box(.035,.019,.1,C,.7)}
  if(glow){qRot(q,0,.35,KP_PAD.out,v);glow.push([x+v.x,y+v.y,z+v.z,C,.22,1.7])}}
{const o=lrKioskMesh;lrKioskMesh=function(g,x,y,z,yaw,glow,col){const r=o.apply(this,arguments);try{kpPadMesh(g,x,y,z,yaw,glow,col)}catch(e){}return r}}
