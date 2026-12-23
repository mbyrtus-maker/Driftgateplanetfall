//@src persist/1817_walkpeers.js
// ==== Pilots see each other walking at a station or colony (Matt, 20 Dec 2026; the persistent test copy only)
// Matt: "Pilots can't see each other walking around when at the same station." Until now another pilot docked at the same
// station was drawn standing still at one of the tavern's guest spots (685_depotroom.js / 688_colwalk.js, P.gspots), whether
// they were walking the rooms or sitting in the dock menu; where they really walked was never sent anywhere.
//  - A guest on foot at a station or a colony (DR_SITE, CW_SITE) sends the server where it stands WPR.hz (12) times a second: the
//    place (lrPlaceKey, and a colony's district), x, y, z and which way it faces. The server keeps it only if that pilot is
//    really docked there, and answers with every other pilot on foot at the same place in the last WPR.stale s.
//  - The guest draws each of them where they are (eased between updates, walking when they move, standing when they stop),
//    with their name and company colour, on any deck and in any room its own copy of the place has a floor for. A pilot who
//    walks no longer also stands at a tavern guest spot; pilots docked but still in the menu keep the guest spots as before.
//  - Boarding, wreck and ruin walks are not touched (they have their own co-op mirrors).
const WPR={hz:12,stale:6,lerp:12,moveV:.35};
function wprSite(H){return!!H&&!H.mirror&&(H.site===DR_SITE||H.site===CW_SITE)}
function wprKey(H){return lrPlaceKey(H)+(H.dk==='col'?':'+(H.dist||'port'):'')}
// (21 Dec 2026) Matt: "I don't see Gman in … my company's depot". Each pilot's copy of a station is laid out round their own ship
// and, for the owner, their stored ships (685_depotroom.js drPlan: the hangar's depth follows them), so every room behind the
// hangar stands at a different z on each screen (102 m apart at Matt's Depot). A position is therefore also sent relative to
// the room it is in, as a fraction of the room's width and length (rooms other than the hangar are the same size on every
// screen; a hangar of another length is stretched to fit), and each screen places it in its own copy of that room. A message without a room (an older page) is placed as it stands.
function wprAnchor(Pl,room){if(!Pl||room==null||!Pl.zones)return null;const c=Pl._wprA&&Pl._wprA.n===Pl.zones.length?Pl._wprA:(Pl._wprA={n:Pl.zones.length,m:{}});
  if(room in c.m)return c.m[room];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const Z of Pl.zones){if(Z.room!==room)continue;x0=Math.min(x0,Z[0]);x1=Math.max(x1,Z[1]);z0=Math.min(z0,Z[2]);z1=Math.max(z1,Z[3])}
  return c.m[room]=x0<x1&&z0<z1?[x0,x1-x0,z0,z1-z0]:null}
// ---- the guest: send where it stands, draw the others
function wprSend(H,dt){H.wpT=(H.wpT||0)-dt;if(H.wpT>0)return;H.wpT=1/WPR.hz;if(!MP.host||!MP.host.open)return;
  const r2=v=>Math.round(v*100)/100;try{
    // (21 Dec 2026) sitting or lying (1898_furseats.js): the seat's place and the way it faces, and the pose
    const pp=typeof furPeerPose==='function'?furPeerPose(H):null,X=pp?pp.x:H.x,Z=pp?pp.z:H.z;
    const m={t:'wpos',k:wprKey(H),x:r2(X),y:r2(H.y||0),z:r2(Z),yaw:r2(pp?pp.yaw:H.yaw||0)},A=wprAnchor(H.Pl,H.room),B=typeof hbSpot==='function'?hbSpot(H.Pl,H.room):null;
    // (23 Dec 2026) in a hangar bay: whose bay, and metres from its ship (2033_hangarbays.js)
    if(B){m.r=hbRoomOut(String(H.room));m.rx=r2(X-B[0].x);m.rz=r2(Z-B[0].z)}
    else if(A){const r4=v=>Math.round(v*1e4)/1e4;m.r=String(H.room);m.rx=r4((X-A[0])/A[1]);m.rz=r4((Z-A[2])/A[3])}
    if(pp){m.ps=pp.ps;m.sy=pp.sy;if(pp.up)m.up=1}send(MP.host,m)}catch(e){}}
function wprApply(m){const H=LR;if(!wprSite(H))return;if(m.k!==wprKey(H)){H.wpk=null;return}H.wpk={at:performance.now(),p:m.p||[]}}
function wprLive(H,dt){const now=performance.now(),W0=H.wpw||(H.wpw={}),live=H.wpk&&now-H.wpk.at<WPR.stale*1000?H.wpk.p:[],seen={};
  for(const r of live){let[pid,name,x,y,z,yaw,rm,rx,rz,ps,sy,up]=r;const num=typeof rx==='number'&&typeof rz==='number';if(num&&typeof rm==='string'&&/^bay_/.test(rm)&&typeof hbPlace==='function'){const q=hbPlace(H.Pl,hbRoomIn(H.Pl,rm),rx,rz);if(!q)continue;x=q[0];z=q[1];rm=null}const A=rm!=null&&num?wprAnchor(H.Pl,rm):null;if(A){x=A[0]+rx*A[1];z=A[2]+rz*A[3]}if(typeof x!=='number'||!isFinite(x)||!isFinite(z))continue;const f=lrFloorAt(H.Pl,x,z,y||0);if(!f)continue;seen[pid]=1;
    let n=W0[pid];if(!n){let col=[.7,.8,.9];try{col=hexRGB(coCol(pid))}catch(e){}n=W0[pid]={pid,x,z,y:f.y,yaw,name:String(name||'pilot'),sub:'pilot',tint:mixC(col,[.8,.8,.8],.4),room:f.room,walker:1}}
    // a pilot sitting (ps 1) or lying (ps 2) on a seat sy m over the floor: the seated loop holds the hips .54 m over the body's
    // root, a body laid on its back lies .11 m over the mattress
    ps=ps===1||ps===2?ps:0;sy=typeof sy==='number'&&isFinite(sy)?clamp(sy,0,3):0;n.ps=ps;n.sy=sy;n.up=up?1:0;
    n.tx=x;n.tz=z;n.ty=f.y+(ps===1?sy-.54:ps===2?sy+.11:0);n.tyaw=yaw;n.room=f.room;n.name=String(name||n.name)}
  for(const pid in W0)if(!seen[pid])delete W0[pid];
  const k=Math.min(1,dt*WPR.lerp);
  for(const pid in W0){const n=W0[pid],ox=n.x,oz=n.z;n.x+=(n.tx-n.x)*k;n.z+=(n.tz-n.z)*k;if(Math.abs(n.ty-n.y)>1.5)n.y=n.ty;else n.y+=(n.ty-n.y)*k;
    n.yaw+=Math.atan2(Math.sin(n.tyaw-n.yaw),Math.cos(n.tyaw-n.yaw))*k;
    const v=dt>0?Math.hypot(n.x-ox,n.z-oz)/dt:0,mv=v>WPR.moveV||Math.hypot(n.tx-n.x,n.tz-n.z)>.25;
    if(n.fig){if(n.ps&&!mv){n.fig.act=n.ps===1?'sit':'lie';n.fig.sit=n.ps===1}else{n.fig.act=mv?'walk':'idle';n.fig.sit=false}}}
  // the guest list: the site's own (pilots in the menu, at the guest spots) without anyone walking, then the walkers
  const names=new Set(Object.values(W0).map(n=>n.name));
  const base=(H.guests||[]).filter(g=>!g.walker&&!names.has(g.name));H.guests=base.concat(Object.values(W0))}
{const o=lrTick;lrTick=function(dt){const r=o.apply(this,arguments);try{const H=LR;if(NET.cl&&wprSite(H)){wprSend(H,dt);wprLive(H,dt)}}catch(e){lrErr(e)}return r}}
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='wpeers'){try{wprApply(m)}catch(e){}return}return o.apply(this,arguments)}}
// ---- the server: keep each pilot's place, answer with the others at the same place
function wprAt(P,k){if(!P||!P.docked||typeof k!=='string')return false;const a=k.split(':');
  if(a[0]==='st')return P.docked==='station'&&P.sector===a[1];
  if(a[0]==='col')return P.docked==='col'&&String(P.colId)===a[1];return false}
function wprHost(c,m){const P=S.pilots&&S.pilots[c.pid];if(!P)return;const n=v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<5000;
  if(!wprAt(P,m.k)||!n(m.x)||!n(m.z)){delete(MP.wpos||{})[c.pid];return}
  const now=performance.now(),Wp=MP.wpos||(MP.wpos={});Wp[c.pid]={k:m.k,x:m.x,y:n(m.y)?m.y:0,z:m.z,yaw:n(m.yaw)?m.yaw:0,at:now,r:typeof m.r==='string'&&n(m.rx)&&n(m.rz)?m.r.slice(0,64):null,rx:m.rx,rz:m.rz,
    ps:m.ps===1||m.ps===2?m.ps:0,sy:n(m.sy)?clamp(m.sy,0,3):0,up:m.up?1:0};
  const p=[];for(const pid in Wp){if(pid===c.pid)continue;const q=Wp[pid],Q=S.pilots[pid];if(now-q.at>WPR.stale*1000||q.k!==m.k||!Q||!wprAt(Q,q.k)){if(now-q.at>WPR.stale*4000)delete Wp[pid];continue}
    const e=q.r?[pid,Q.name||'pilot',q.x,q.y,q.z,q.yaw,q.r,q.rx,q.rz]:[pid,Q.name||'pilot',q.x,q.y,q.z,q.yaw];if(q.ps){while(e.length<9)e.push(null);e.push(q.ps,q.sy,q.up)}p.push(e)}
  send(c.L,{t:'wpeers',k:m.k,p})}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='wpos'){const c=MP.cl[L.peer];if(c&&c.ready)try{wprHost(c,m)}catch(e){lrErr(e)}return}return o.apply(this,arguments)}}
