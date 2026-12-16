//@src persist/1787_spawnkiosk.js
// ============================================================ A teleporter kiosk where you step off your ship (Matt, 16 Dec 2026; persistent galaxy only)
// Matt: "Also put a teleport kiosk right where you load after you dock and hit 'walk around' so that you don't have to walk the
// entire length of your ship".
// "Walk around" at a dock stands you by your ship's boarding steps (a Station's or Depot's hangar, the Lair's bay) or on the
// colony's pad. A big hull (a corvette, a capital) fills the hangar, so the nearest kiosk was a long walk away. Now every such
// place has a kiosk (a teleporter, 1709_kiosktp.js, with its pad, 1712_kioskpad.js) a few steps from where you appear:
//  - Where: 2.4 to 4.2 m from the spot "Walk around" puts you on, on the same floor and in the same room, in the direction you face
//    as near as can be, facing you. It keeps 0.35 m clear of every wall, prop, hull and the boarding steps (and the spot you
//    stand at to use it is open floor), 2.4 m from the steps and from any doorway, and 2 m from anyone standing there.
//  - If the spot you are put on is inside something (at a public Station the berth's fence could stand on it), you are put on
//    the nearest open floor instead, on the boarding steps' side. The kiosk's use spot must be a short walk from you.
//  - Only where none is already near: a place with a kiosk within 7 m of the spawn spot gets none.
//  - Places: Stations and Depots (yours, other pilots', the powers'), colonies, and the Lair. Not boardings, wrecks, ruins, hotels
//    or the concept room (no dock spawn there).
// The Lair's kiosks now carry the same "Kiosk · teleporter" label as everywhere else.
// It is a kiosk like any other: the same Teleport list and screens. Nothing is held, paid or stored.
// See PLANETFALL_DESIGN.md, "A teleporter kiosk where you step off your ship".
const SKK={st:.25,near:7,r:[2.4,3,3.6,4.2],n:24,clr:.35,ramp:2.4,door:2.4,npc:2,hw:.4,hd:.35,use:.95};
// is a kiosk box at (x,z) clear of solids and hulls (with SKK.clr to spare), on one floor of the given room all round?
function skkClear(Pl,dyn,x,z,y,yaw,room){const c=Math.cos(yaw),s=Math.sin(yaw),m=SKK.clr;
  // the kiosk's corners (its box turns with it) and its centre must all stand on floor of that room
  for(const[a,b]of[[0,0],[SKK.hw+m,SKK.hd+m],[-SKK.hw-m,SKK.hd+m],[SKK.hw+m,-SKK.hd-m],[-SKK.hw-m,-SKK.hd-m]]){const px=x+a*c+b*s,pz=z-a*s+b*c,f=lrFloorAt(Pl,px,pz,y);if(!f||f.room!==room||Math.abs(f.y-y)>.05)return false}
  // the solid it adds is axis-aligned (iwPlan's P.so), so test that box
  const hw=SKK.hw+m,hd=SKK.hd+m;for(const q of Pl.sol){if(Math.abs((q[4]||0)-y)>=1.6)continue;if(Math.abs(x-q[0])<q[2]+hw&&Math.abs(z-q[1])<q[3]+hd)return false}
  if(y<.45)for(const q of dyn||[])if(Math.abs(x-q[0])<q[2]+hw&&Math.abs(z-q[1])<q[3]+hd)return false;return true}
// is (x,z) open floor of that room you could stand on?
function skkStand(Pl,dyn,x,z,y,room){const f=lrFloorAt(Pl,x,z,y);if(!f||f.room!==room)return false;const b=LRM.body;for(const q of Pl.sol){if(Math.abs((q[4]||0)-y)>=.45)continue;if(Math.abs(x-q[0])<q[2]+b&&Math.abs(z-q[1])<q[3]+b)return false}
  if(y<.45)for(const q of dyn||[])if(Math.abs(x-q[0])<q[2]+b&&Math.abs(z-q[1])<q[3]+b)return false;return true}
// the spot for a kiosk near the spawn spot sp=[x,z,yaw,y], or null. kio: the kiosks already there ([x,z,y,...]); ramp: {x,z}
// the floor you can walk to from (sx,sz) within R m (cells of SKK.st), as a Set of cell keys
function skkReach(Pl,dyn,sx,sz,y,room,R){const st=SKK.st,K=(x,z)=>Math.round(x/st)+','+Math.round(z/st),seen=new Set([K(sx,sz)]),Q=[[sx,sz]];let qi=0;
  while(qi<Q.length){const[x,z]=Q[qi++];for(const[dx,dz]of[[st,0],[-st,0],[0,st],[0,-st]]){const nx=x+dx,nz=z+dz,k=K(nx,nz);if(seen.has(k)||hyp(nx-sx,nz-sz)>R)continue;seen.add(k);if(skkStand(Pl,dyn,nx,nz,y,room))Q.push([nx,nz]);else seen.add('x'+k)}}
  const out=new Set();for(const k of seen)if(k[0]!=='x'&&!seen.has('x'+k))out.add(k);return{has:(x,z)=>out.has(K(x,z))}}
function skkSpot(Pl,dyn,sp,kio,ramp){const sx=sp[0],sz=sp[1],y=sp[3]||0,fy=sp[2]||0,f0=lrFloorAt(Pl,sx,sz,y);if(!f0)return null;
  for(const k of kio||[])if(Math.abs((k[2]||0)-f0.y)<1.4&&hyp(k[0]-sx,k[1]-sz)<SKK.near)return null;
  // the kiosk's use spot must be a short walk from you (not across a fence or a hull)
  const reach=skkReach(Pl,dyn,sx,sz,f0.y,f0.room,SKK.r[SKK.r.length-1]+SKK.use+1.5);
  const doors=[];for(const d of Pl.doors||[]){const x=d.x!==undefined?d.x:d[0],z=d.z!==undefined?d.z:d[1];if(isFinite(x)&&isFinite(z))doors.push([x,z])}
  const ppl=[];for(const n of Pl.npc||[])if(n&&n.x!==undefined&&Math.abs((n.y||0)-f0.y)<1.4)ppl.push([n.x,n.z]);
  let best=null,bs=1e9;
  for(const r of SKK.r)for(let i=0;i<SKK.n;i++){const da=(i%2?1:-1)*Math.ceil(i/2)*2*Math.PI/SKK.n,a=fy+da,x=sx+Math.sin(a)*r,z=sz+Math.cos(a)*r;
    // the kiosk faces you: its front (sin yaw, cos yaw) points back at the spawn spot
    const yaw=Math.atan2(sx-x,sz-z),ux=x+Math.sin(yaw)*SKK.use,uz=z+Math.cos(yaw)*SKK.use;
    if(ramp&&hyp(x-ramp.x,z-ramp.z)<SKK.ramp)continue;if(doors.some(d=>hyp(d[0]-x,d[1]-z)<SKK.door))continue;if(ppl.some(p=>hyp(p[0]-x,p[1]-z)<SKK.npc))continue;
    if(!skkClear(Pl,dyn,x,z,f0.y,yaw,f0.room)||!skkStand(Pl,dyn,ux,uz,f0.y,f0.room)||!reach.has(ux,uz))continue;
    // nearest to straight ahead, then nearest to you
    const s=Math.abs(da)*3+r;if(s<bs){bs=s;best={x,z,y:f0.y,yaw}}}
  return best}
// a Station's, Depot's or colony's plan: the kiosk joins the plan (its solid, station, mesh and pad come with P.kiosk)
// where "Walk around" stands you, if that is inside something (at a public Station the berth's fence can stand on it): the
// nearest open floor of that room, leaning toward the boarding steps so you stay on their side
function skkFreeSpawn(P){const sp=P.spawn,y=sp[3]||0,f0=lrFloorAt(P,sp[0],sp[1],y);if(!f0||skkStand(P,P.dyn,sp[0],sp[1],y,f0.room))return;
  const rs=P.st.find(s=>s.id==='ramp');let best=null,bs=1e9;for(let r=.25;r<=3;r+=.25)for(let i=0;i<32;i++){const a=i*Math.PI/16,x=sp[0]+Math.sin(a)*r,z=sp[1]+Math.cos(a)*r;if(!skkStand(P,P.dyn,x,z,y,f0.room))continue;
    const s=r+(rs?.5*hyp(rs.x-x,rs.z-z):0);if(s<bs){bs=s;best=[x,z]}}
  if(best){P.spawn=[best[0],best[1],sp[2],sp[3]]}}
function skkPlan(P,H){try{if(!P||!P.spawn||!P.kiosk||P.skk)return P;P.skk=1;try{skkFreeSpawn(P)}catch(e){lrErr(e)}const o=skkSpot(P,P.dyn,P.spawn,P.kiosks,P.rampAt);if(o){P.kiosk(o.x,o.z,o.y,o.yaw);P.skk=o}}catch(e){lrErr(e)}return P}
for(const SITE of[DR_SITE,CW_SITE]){const d=SITE.def,o=d.plan;d.plan=function(H){return skkPlan(o.apply(this,arguments),H)}}
// the Lair: its plan is shared between visits (LR_PLAN) and the spawn spot follows your hull, so the kiosk is placed the first
// time the plan's stations are worked out, before its mesh is built, and kept with the plan
{const o=lrStations;lrStations=function(H){let st=o.apply(this,arguments);try{const Pl=H&&H.Pl;if(Pl&&!Pl.skk&&H.rampAt&&Pl.kiosks){Pl.skk=1;
      const ra=H.rampAt,dyn=[[Pl.ship.x,Pl.ship.z,(H.me||{lw:1.6}).lw,(H.me||{ll:6}).ll],[ra.x,ra.z,1.35,.6]];if(H.bs&&Pl.berth)dyn.push([Pl.berth.x,Pl.berth.z,H.bs.lw,H.bs.ll]);
      const s=skkSpot(Pl,dyn,[ra.x+3.4,ra.z+1.6,-.5,0],Pl.kiosks,ra);
      if(s){const n=Pl.kiosks.reduce((m,k)=>Math.max(m,k[4]||0),0)+1;Pl.kiosks.push([s.x,s.z,s.y,s.yaw,n]);Pl.sol.push([s.x,s.z,.4,.35,s.y]);Pl.skk=s;if(H.rm)try{lrFreeMeshes(H)}catch(e){}st=o.apply(this,arguments)}}
    // the Lair's kiosks say what they are now, as everywhere else (1709_kiosktp.js)
    for(const k of st||[])if(k.kiosk){k.name='Kiosk · teleporter';k.sub='teleport to another area, or open any screen here'}}catch(e){lrErr(e)}return st}}
