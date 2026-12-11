// ==== Red alert on foot (Matt, 11 Dec 2026; the persistent test copy only: normal galaxies are retired)
// "If you are walking around a station that gets attacked, red lights should start swirling in the station and people should run
// for cover and/or battlestations." "When it resets to green, they resume what they were doing."
// While you walk a Station or Depot (DR_SITE) and it is under attack, the place goes to red alert:
//  - UNDER ATTACK: a real fight, not a stray shot (raAttacked: any hull damage, or the shield down RA.shield of its strength, or
//    RA.long seconds of fire), seen from the station's shield and hull dropping while you are aboard (so a guest sees it too, from
//    the synced record) and its entity's lastHit. RA.force (true/false) overrides it for tests.
//  - THE LIGHTS: the room's light turns red and dims, a red key light sweeps round the walls (its direction turns at RA.spin), and a
//    rotating red beacon over every doorway of the rooms near you throws two turning beams and a red patch on the deck. A red
//    vignette pulses at the screen's edge with a RED ALERT banner. All of it fades in and out over RA.fade seconds.
//  - THE KLAXON and the announcement: the boarding alarm's siren every RA.klaxT seconds (RA.klaxon), and a line on the screen when
//    the alert starts and when it ends.
//  - THE PEOPLE: each takes a moment to react (RA.react), then runs, round what stands in the room, to:
//      guards: a post either side of a doorway of their room, weapon up, watching the door;
//      crew and officers: a free console in their room (a crew hand already at one stays and works it faster); crew with none work a
//        wall panel, officers with none stand in the room and direct;
//      everyone else (civilians, pilots, drinkers at the bar): cover behind the nearest solid thing (a table, a crate, a console),
//        away from the doors, crouched; or a wall away from the doors when there is nothing to hide behind;
//      anyone you deal with at a counter or a station (a barkeep, a vendor, a contact) ducks where they stand, so they stay usable.
//    They never leave their room, so the place's doors and stations stay as they were.
//  - ALL CLEAR: when the station has gone RA.hold seconds without a hit, the lights wind down and each person walks back to where they would be
//    now, and carries on (a seated drinker sits back down, a porter picks up his round again).
// Nothing here touches the economy, the save or the host's simulation: it is how the walk looks and sounds.
const RA={on:true,hold:30,gap:8,shield:.15,hull:0,long:12,fade:1.2,spin:3.2,klaxon:true,klaxT:2.4,vol:.45,run:[4,4.9],back:1.5,react:[.25,1.5],backReact:[.2,1.6],
  force:null,near:1.6,doorKeep:2.8,space:.95,beaconR:30,cell:.5,
  col:[1,.14,.08]};
// is the station under attack? Not for a stray shot or a few seconds of fire (Matt, 11 Dec 2026: "if the battle is just a few
// seconds, its probably not worth triggering the alarm, but if the shields are dropping significantly or hull is scratched
// definitely red alert"). A FIGHT is hits on the station (its shield or hull seen to drop, or its entity's lastHit moving) with no
// gap longer than RA.gap seconds. Red alert sounds when, in one fight, the hull loses anything at all, or the shield loses
// RA.shield of its full strength, or the fight has gone on RA.long seconds. Once on it holds until RA.hold seconds pass with no hit.
// (records what it saw on H, never on the station's record)
function raAttacked(H){if(RA.force!=null)return!!RA.force;const R=H.R;if(!R||!W)return false;const t=W.t,s=R.shield||0,h=R.hull||0;
  const SE=W.stationEnt&&W.sid===R.sid?W.stationEnt:null,lh=SE&&SE.lastHit!=null?SE.lastHit:null;
  let ds=0,dh=0,hit=false;if(H._raS!==undefined){ds=Math.max(0,H._raS-s);dh=Math.max(0,H._raHl-h);hit=ds>1e-3||dh>1e-3}
  if(lh!=null&&H._raLH!==undefined&&lh>H._raLH&&t-lh<1)hit=true;H._raS=s;H._raHl=h;H._raLH=lh;
  if(hit){let F=H._raF;if(!F||t-F.last>RA.gap)F=H._raF={t0:t,last:t,sh:0,hl:0};F.last=t;F.sh+=ds;F.hl+=dh;H._raHit=t}
  const F=H._raF;if(H._raOn)return H._raHit!=null&&t-H._raHit<RA.hold;
  if(!F||t-F.last>RA.gap)return false;return F.hl>RA.hull*(R.hMax||1)||F.sh>=RA.shield*(R.sMax||1e9)||F.last-F.t0>=RA.long}
const raRnd=(n,salt,a)=>{const h=prHash('ra:'+salt+':'+(n.ph||0)+':'+(n.x||0)+':'+(n.room||''));return a[0]+(a[1]-a[0])*((h%1000)/1000)};
// ---- a room's walking grid: its floor kept a body's width off its walls and everything solid in it
function raGrid(Pl,id){const C=Pl._raG||(Pl._raG={});if(C[id])return C[id];const R=Pl.rooms[id];if(!R)return null;const y=R.y||0,c=Math.max(RA.cell,Math.max(R.x1-R.x0,R.z1-R.z0)/220),
    nx=Math.max(1,Math.ceil((R.x1-R.x0)/c)),nz=Math.max(1,Math.ceil((R.z1-R.z0)/c)),ok=new Uint8Array(nx*nz),sol=(Pl.sol||[]).filter(q=>Math.abs((q[4]||0)-y)<.6&&q[0]+q[2]>R.x0-1&&q[0]-q[2]<R.x1+1&&q[1]+q[3]>R.z0-1&&q[1]-q[3]<R.z1+1);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=R.x0+(i+.5)*c,z=R.z0+(j+.5)*c;if(x<R.x0+.35||x>R.x1-.35||z<R.z0+.35||z>R.z1-.35)continue;let f=true;for(const q of sol)if(Math.abs(x-q[0])<q[2]+.3&&Math.abs(z-q[1])<q[3]+.3){f=false;break}if(f)ok[j*nx+i]=1}
  return C[id]={R,y,c,nx,nz,ok,sol}}
function raCell(g,x,z){return[Math.floor((x-g.R.x0)/g.c),Math.floor((z-g.R.z0)/g.c)]}
function raFree(g,x,z){const[i,j]=raCell(g,x,z);return i>=0&&j>=0&&i<g.nx&&j<g.nz&&!!g.ok[j*g.nx+i]}
function raLine(g,ax,az,bx,bz){const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/(g.c*.5)));for(let k=1;k<n;k++){const u=k/n;if(!raFree(g,ax+(bx-ax)*u,az+(bz-az)*u))return false}return true}
// the nearest free cell to a point (its centre), or null
function raSnap(g,x,z){const[i0,j0]=raCell(g,x,z);let b=null,bd=1e9;for(let r=0;r<=8&&!b;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const i=i0+di,j=j0+dj;if(i<0||j<0||i>=g.nx||j>=g.nz||!g.ok[j*g.nx+i])continue;const d=di*di+dj*dj;if(d<bd){bd=d;b=[i,j]}}return b}
// a way across the room from a to b: straight where it is clear, else A* over the grid pulled straight; straight if there is none
function raRoute(Pl,id,ax,az,bx,bz){const g=raGrid(Pl,id);if(!g||raLine(g,ax,az,bx,bz))return[[ax,az],[bx,bz]];const s=raSnap(g,ax,az),e=raSnap(g,bx,bz);if(!s||!e)return[[ax,az],[bx,bz]];
  const nx=g.nx,N=g.ok.length,S0=s[1]*nx+s[0],E0=e[1]*nx+e[0],Gc=new Float32Array(N).fill(1e9),Fs=new Float32Array(N),F=new Int32Array(N).fill(-1),shut=new Uint8Array(N),h=k=>Math.hypot(k%nx-e[0],((k/nx)|0)-e[1]);Gc[S0]=0;Fs[S0]=h(S0);let it=0,found=false;
  // a binary heap on Fs
  const hp=[S0],push=k=>{hp.push(k);let i=hp.length-1;while(i>0){const q=(i-1)>>1;if(Fs[hp[q]]<=Fs[k])break;hp[i]=hp[q];i=q}hp[i]=k},pop=()=>{const top=hp[0],last=hp.pop();if(hp.length){let i=0;const n=hp.length;for(;;){const l=2*i+1;let m=i;if(l<n&&Fs[hp[l]]<Fs[last])m=l;if(l+1<n&&Fs[hp[l+1]]<(m===i?Fs[last]:Fs[hp[m]]))m=l+1;if(m===i)break;hp[i]=hp[m];i=m}hp[i]=last}return top};
  while(hp.length&&it++<80000){const cur=pop();if(shut[cur])continue;shut[cur]=1;if(cur===E0){found=true;break}
    const ci=cur%nx,cj=(cur/nx)|0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=ci+di,b=cj+dj;if(a<0||b<0||a>=nx||b>=g.nz)continue;const k=b*nx+a;if(!g.ok[k]||shut[k])continue;if(di&&dj&&(!g.ok[cj*nx+a]||!g.ok[b*nx+ci]))continue;const v=Gc[cur]+(di&&dj?1.414:1);if(v<Gc[k]){Gc[k]=v;F[k]=cur;Fs[k]=v+h(k);push(k)}}}
  if(!found)return[[ax,az],[bx,bz]];const pts=[];for(let k=E0;k>=0&&k!==S0;k=F[k])pts.unshift([g.R.x0+(k%nx+.5)*g.c,g.R.z0+(((k/nx)|0)+.5)*g.c]);pts.push([bx,bz]);
  const out=[[ax,az]];let px=ax,pz=az,i=0;while(i<pts.length){let j=pts.length-1;while(j>i&&!raLine(g,px,pz,pts[j][0],pts[j][1]))j--;out.push(pts[j]);px=pts[j][0];pz=pts[j][1];i=j+1}return out}
// ---- where people go
function raDoors(Pl,id){return(Pl.doors||[]).filter(D=>D.A&&D.B&&(D.A.id===id||D.B.id===id))}
// a doorway's inward normal for a room: [nx, nz]
function raIn(D,R){const cx=(R.x0+R.x1)/2,cz=(R.z0+R.z1)/2;return D.ax==='n'||D.ax==='s'?[0,cz>=D.z?1:-1]:[cx>=D.x?1:-1,0]}
function raNearDoor(Pl,id,x,z){let b=1e9;for(const D of raDoors(Pl,id))b=Math.min(b,Math.hypot(x-D.x,z-D.z));return b}
function raClaimed(H,x,z,sp){for(const q of H._raCl||[])if(Math.hypot(q[0]-x,q[1]-z)<(sp||RA.space))return true;return false}
function raClaim(H,x,z){(H._raCl=H._raCl||[]).push([x,z])}
// the room's spots, worked out once a plan: cover (beside something solid, away from doors), walls, guard posts, consoles
function raSpots(Pl,id){const C=Pl._raP||(Pl._raP={});if(C[id])return C[id];const g=raGrid(Pl,id);if(!g)return C[id]={cover:[],wall:[],guard:[],con:[]};const R=g.R,y=g.y,o={cover:[],wall:[],guard:[],con:[]},nd=(x,z)=>raNearDoor(Pl,id,x,z);
  for(const q of g.sol){if(q[0]<R.x0||q[0]>R.x1||q[1]<R.z0||q[1]>R.z1)continue;if(q[2]<.2&&q[3]<.2)continue;
    for(const[sx,sz]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=q[0]+sx*(q[2]+.55),z=q[1]+sz*(q[3]+.55);if(!raFree(g,x,z)||nd(x,z)<RA.doorKeep)continue;o.cover.push({x,z,yaw:Math.atan2(q[0]-x,q[1]-z),dd:nd(x,z)})}}
  const wl=(x,z,yaw)=>{if(raFree(g,x,z)&&nd(x,z)>=RA.doorKeep)o.wall.push({x,z,yaw,dd:nd(x,z)})};
  for(let x=R.x0+1;x<=R.x1-1;x+=1.5){wl(x,R.z0+.6,Math.PI);wl(x,R.z1-.6,0)}for(let z=R.z0+1;z<=R.z1-1;z+=1.5){wl(R.x0+.6,z,-Math.PI/2);wl(R.x1-.6,z,Math.PI/2)}
  for(const D of raDoors(Pl,id)){if(Math.abs((D.y||0)-y)>.6)continue;const n=raIn(D,R),tx=-n[1],tz=n[0],off=(D.w||2.4)/2+.55;
    for(const s of[-1,1]){const x=D.x+n[0]*1.3+tx*off*s,z=D.z+n[1]*1.3+tz*off*s;if(raFree(g,x,z))o.guard.push({x,z,yaw:Math.atan2(D.x-x,D.z-z)})}}
  for(const p of Pl.props||[]){if(p.k!=='console'||Math.abs((p.y||0)-y)>.6||p.x<R.x0||p.x>R.x1||p.z<R.z0||p.z>R.z1)continue;const yw=p.yaw||0,x=p.x+Math.sin(yw)*1.2,z=p.z+Math.cos(yw)*1.2;if(raFree(g,x,z))o.con.push({x,z,yaw:yw+Math.PI})}
  return C[id]=o}
// the best free spot of a list for someone at (x, z): the nearest, with a pull away from the doors for cover
function raPick(H,L,x,z,away){let b=null,bv=1e9;for(const s of L){if(raClaimed(H,s.x,s.z))continue;const v=Math.hypot(s.x-x,s.z-z)-(away?Math.min(s.dd||0,10)*.45:0);if(v<bv){bv=v;b=s}}return b}
// the original placing (the person's ordinary round), keeping its turning state as it was
let _raOrigAt=null;
function raOrig(n,t){const yw=n._yw,yt=n._yt,o=_raOrigAt(n,t,{});n._yw=yw;n._yt=yt;return o}
// one person's orders when the alert sounds: where to, how to stand there, how fast
function raAssign(H,n,i){const Pl=H.Pl,t=W.t;if(n.fall||n.dead||n._ra||n._raNo)return;let F=n.fig;if(!F)try{F=iwCast(H,n,i)}catch(e){n._raNo=1;return}
  const id=n.room,R=Pl.rooms[id];if(!R||!F||!F.L){n._raNo=1;return}const role=F.L.role,p=raOrig(n,t),y=n.y||0;
  const save={act:F.act,sit:F.sit,armed:F.armed,had:Object.prototype.hasOwnProperty.call(F,'armed')};
  const A={state:'go',t0:t+raRnd(n,'re',RA.react),sp:raRnd(n,'sp',RA.run)*(role==='guard'?1.08:1),save,room:id,Pl};
  // tied to a counter or a station: duck there
  const tied=(Pl.st||[]).some(s=>Math.abs((s.y||0)-y)<1&&(Math.hypot(s.x-p.x,s.z-p.z)<RA.near||(s.a&&Math.hypot(s.a[0]-p.x,s.a[1]-p.z)<RA.near)))&&!n.path;
  const sp=raSpots(Pl,id);let dst=null,act='crouch',armed=false;
  if(role==='guard'){dst=raPick(H,sp.guard,p.x,p.z);act='aim';armed=true;if(!dst){const c=raSnap(raGrid(Pl,id),(R.x0+R.x1)/2,(R.z0+R.z1)/2),g=raGrid(Pl,id);if(c){const x=R.x0+(c[0]+.5)*g.c,z=R.z0+(c[1]+.5)*g.c,D=raDoors(Pl,id)[0];dst={x,z,yaw:D?Math.atan2(D.x-x,D.z-z):p.yaw}}}}
  else if(role==='crew'||role==='officer'){const own=sp.con.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<1.5&&!raClaimed(H,s.x,s.z,.5));dst=own||raPick(H,sp.con,p.x,p.z);act='work';
    if(!dst&&role==='crew')dst=raPick(H,sp.wall,p.x,p.z);
    if(!dst&&role==='officer'){act='wave';const g=raGrid(Pl,id),c=raSnap(g,(R.x0+R.x1)/2,(R.z0+R.z1)/2);if(c){const x=R.x0+(c[0]+.5)*g.c,z=R.z0+(c[1]+.5)*g.c;if(!raClaimed(H,x,z))dst={x,z,yaw:p.yaw}}}}
  if(tied&&role!=='guard'){A.stay=true;A.act='crouch';A.armed=false;A.face=p.yaw;A.dst=[p.x,p.z];n._ra=A;return}
  if(!dst){act='crouch';armed=false;dst=raPick(H,sp.cover,p.x,p.z,true)||raPick(H,sp.wall,p.x,p.z,true)}
  if(!dst){A.stay=true;A.act='crouch';A.armed=false;A.face=p.yaw;A.dst=[p.x,p.z];n._ra=A;return}
  raClaim(H,dst.x,dst.z);A.dst=[dst.x,dst.z];A.face=dst.yaw;A.act=act;A.armed=armed;n._ra=A}
// where a plan puts someone at time t: [x, z, yaw, moving]
function raAlong(A,t){const P=A.pts;if(!P||t<A.t0)return null;let d=(t-A.t0)*A.sp;for(let i=1;i<P.length;i++){const L=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(d<=L&&L>1e-6){const k=d/L;return[P[i-1][0]+(P[i][0]-P[i-1][0])*k,P[i-1][1]+(P[i][1]-P[i-1][1])*k,Math.atan2(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]),true]}d-=L}const e=P[P.length-1];return[e[0],e[1],A.face,false]}
function raLen(P){let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return L}
function raRestore(n,A){const F=n.fig;if(F&&A.save){F.act=A.save.act;F.sit=A.save.sit;if(A.save.had)F.armed=A.save.armed;else delete F.armed}delete n._ra}
// the person's place and act this frame, over their ordinary one (o: what the ordinary placing gave)
function raPlace(n,A,t,o){const F=n.fig;
  if(A.state==='go'){if(t<A.t0)return;if(A.stay){if(F){F.act=A.act;F.sit=false;F.armed=A.armed}return}
    if(!A.pts){A.pts=raRoute(A.Pl,A.room,o.x,o.z,A.dst[0],A.dst[1])}const q=raAlong(A,t);if(!q)return;o.x=q[0];o.z=q[1];
    if(q[3]){const yw=q[2];A.yw=A.yw===undefined?yw:A.yw+Math.atan2(Math.sin(yw-A.yw),Math.cos(yw-A.yw))*.35;o.yaw=A.yw;if(F){F.act='walk';F.sit=false;F.armed=A.act==='aim'}}
    else{A.yw=undefined;o.yaw=A.face;if(F){F.act=A.act;F.sit=false;F.armed=A.armed}}return}
  if(A.state==='back'){if(t<A.t0){const e=A.pts[0];o.x=e[0];o.z=e[1];o.yaw=A.face;if(F){F.act=A.act;F.sit=false;F.armed=A.armed}return}
    const q=raAlong(A,t);if(!q||!q[3]){raRestore(n,A);return}o.x=q[0];o.z=q[1];const yw=q[2];A.yw=A.yw===undefined?yw:A.yw+Math.atan2(Math.sin(yw-A.yw),Math.cos(yw-A.yw))*.35;o.yaw=A.yw;if(F){F.act='walk';F.sit=false;F.armed=false}}}
// all clear: each walks back to where their ordinary round has them by the time they arrive
function raStandDown(H){const t=W.t;for(const n of H.Pl.npc||[]){const A=n._ra;if(!A)continue;if(A.state==='back')continue;
    if(A.stay||t<A.t0||!A.pts){raRestore(n,A);continue}const q=raAlong(A,t)||[A.dst[0],A.dst[1],A.face,false];
    const t0=t+raRnd(n,'bk',RA.backReact);let tgt=raOrig(n,t0),P=raRoute(A.Pl,A.room,q[0],q[1],tgt.x,tgt.z);for(let k=0;k<2;k++){tgt=raOrig(n,t0+raLen(P)/RA.back);P=raRoute(A.Pl,A.room,q[0],q[1],tgt.x,tgt.z)}
    if(raLen(P)<.15){raRestore(n,A);continue}
    n._ra={state:'back',t0,sp:RA.back,pts:P,face:q[2],act:A.act,armed:A.armed,save:A.save,room:A.room,Pl:A.Pl}}
  H._raCl=[]}
{const o=iwPersonAt;_raOrigAt=o;iwPersonAt=function(n,t,out){const r=o.apply(this,arguments);const A=n&&n._ra;if(A)try{raPlace(n,A,t,out)}catch(e){lrErr(e);delete n._ra}return r}}
// ---- the screen: a red vignette and the banner
function raHud(H,k){let el=document.getElementById('raAlert');if(!el){if(k<=0)return;el=document.createElement('div');el.id='raAlert';
    el.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:6;opacity:0;box-shadow:inset 0 0 160px 40px rgba(255,20,10,.55);background:radial-gradient(ellipse at center,rgba(255,0,0,0) 55%,rgba(255,25,10,.22) 100%)';
    el.innerHTML='<div style="position:absolute;top:64px;left:50%;transform:translateX(-50%);padding:6px 22px;border:2px solid #ff4a3a;background:rgba(40,0,0,.55);color:#ffd4cc;font:700 22px/1.2 \'Saira Semi Condensed\',sans-serif;letter-spacing:.18em;text-shadow:0 0 8px #ff2a1a;white-space:nowrap">⚠ RED ALERT <span style="font-weight:500;letter-spacing:.06em;font-size:16px;opacity:.85" id="raAlertSub"></span></div>';document.body.appendChild(el)}
  if(k<=0){el.style.display='none';return}el.style.display='';const t=W.t,pu=.5+.5*Math.sin(t*RA.spin);el.style.opacity=String(k*(.55+.45*pu));
  const sub=document.getElementById('raAlertSub'),txt=H&&H.R?`· ${H.R.name||'station'} under attack`:'';if(sub&&sub.textContent!==txt)sub.textContent=txt}
// ---- each step of the walk: the alert on and off, its fade, the klaxon, and orders for anyone not yet given them
function raTick(H){if(!RA.on||!H||!H.Pl||!W)return;const t=W.t,dt=clamp(t-(H._raLT===undefined?t:H._raLT),0,.25);H._raLT=t;const want=raAttacked(H);
  if(H._raPl!==H.Pl){H._raPl=H.Pl;H._raCl=[]}
  if(want&&!H._raOn){H._raOn=true;H._raCl=[];H._raSnd=t;try{flash(`RED ALERT: ${H.R&&H.R.name||'the station'} is under attack. All hands to battle stations; civilians take cover.`,true)}catch(e){}}
  else if(!want&&H._raOn){H._raOn=false;H._raF=null;raStandDown(H);try{flash('All clear. Stand down from red alert.')}catch(e){}}
  H._raK=clamp((H._raK||0)+(H._raOn?1:-1)*dt/RA.fade,0,1);
  if(H._raOn){const L=H.Pl.npc||[];for(let i=0;i<L.length;i++)if(!L[i]._ra&&!L[i]._raNo)raAssign(H,L[i],i);
    if(RA.klaxon&&t>=(H._raSnd||0)){H._raSnd=t+RA.klaxT;try{if(!MUTE&&auOK()&&AU.on.sfx)BD_SFX.alarm(RA.vol)}catch(e){}}}
  raHud(H,LR===H?H._raK:0)}
{const o=DR_SITE.def.tick;DR_SITE.def.tick=function(H){const r=o?o.apply(this,arguments):undefined;try{raTick(H)}catch(e){lrErr(e)}return r}}
{const o=lrLeave;lrLeave=function(){const H=LR;const r=o.apply(this,arguments);try{if(H&&H.Pl){for(const n of H.Pl.npc||[])if(n._ra)raRestore(n,n._ra);H._raOn=false;H._raK=0}raHud(null,0)}catch(e){lrErr(e)}return r}}
// ---- the light: the room goes red and dim, and a red key light sweeps round the walls
const _raV={x:0,y:0,z:0};
function raLight(H){const k=H._raK||0;if(k<=0||!PM.u.uAmb)return;const t=W.t,pu=.5+.5*Math.sin(t*RA.spin*2),a=G.getUniform(PM.p,PM.u.uAmb);
  G.uniform3f(PM.u.uAmb,a[0]*(1-.4*k)+.16*k*pu+.05*k,a[1]*(1-.66*k),a[2]*(1-.66*k));const ang=t*RA.spin;qRot(H.q,Math.sin(ang),.18,Math.cos(ang),_raV);const m=Math.hypot(_raV.x,_raV.y,_raV.z)||1;
  G.uniform3f(PM.u.uL,_raV.x/m,_raV.y/m,_raV.z/m);if(PM.u.uSun)G.uniform3f(PM.u.uSun,.7*k,.07*k,.05*k)}
{const o=DR_SITE.light;DR_SITE.light=function(H){const r=o?o.apply(this,arguments):undefined;try{raLight(H)}catch(e){lrErr(e)}return r}}
// ---- the beacons: over each doorway of the rooms near you, on the room's side, a lamp turning two beams, and its red on the deck
const _raQ={x:0,y:0,z:0,w:1},_raQ2={x:0,y:0,z:0,w:1},_raC=new Float32Array(3),_raHC=new Float32Array([.12,.12,.13]);
function raBeacons(H){const P=H.Pl,o=[];for(const id in P.rooms){const R=P.rooms[id],y=R.y||0;if(Math.abs(y-H.y)>3.5)continue;const dx=Math.max(R.x0-H.x,0,H.x-R.x1),dz=Math.max(R.z0-H.z,0,H.z-R.z1);if(Math.hypot(dx,dz)>RA.beaconR)continue;
    for(const D of raDoors(P,id)){if(Math.abs((D.y||0)-y)>.6)continue;const n=raIn(D,R);o.push({x:D.x+n[0]*.2,z:D.z+n[1]*.2,y:(D.y||0)+(D.top||2.7)+.28,R,ph:(D.x*.37+D.z*.11)})}}
  return o}
function raDraw(H,rel,t){const k=H._raK||0;if(k<=0)return;const cube=htUnit('cube'),disc=htUnit('disc'),c=RA.col,L=raBeacons(H);
  G.disable(G.BLEND);G.depthMask(true);for(const b of L){rel(b.x,b.y-.05,b.z,H.q,.26,.1,.26);drawMesh(cube,MM,_raHC)}
  G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  for(const b of L){const sp=t*RA.spin*2.2+b.ph,R=b.R;rel(b.x,b.y+.08,b.z,H.q,.17,.17,.17);_raC[0]=c[0];_raC[1]=c[1];_raC[2]=c[2];drawMesh(cube,MM,_raC,ZERO3,k*(.75+.25*Math.sin(t*9)));
    for(let i=0;i<2;i++){const a=sp+i*Math.PI,sx=Math.sin(a),sz=Math.cos(a);qMul(H.q,qAxis(0,1,0,a,_raQ),_raQ2);
      rel(b.x+sx*.6,b.y+.08,b.z+sz*.6,_raQ2,.07,.06,1.2);drawMesh(cube,MM,_raC,ZERO3,.32*k);rel(b.x+sx*1.5,b.y+.08,b.z+sz*1.5,_raQ2,.2,.14,1.8);drawMesh(cube,MM,_raC,ZERO3,.09*k);
      // the beam's patch on the deck, where it falls inside the room
      const fx=b.x+sx*2.6,fz=b.z+sz*2.6;if(fx>R.x0+.3&&fx<R.x1-.3&&fz>R.z0+.3&&fz<R.z1-.3){rel(fx,(R.y||0)+.03,fz,H.q,1.5,1,1.5);drawMesh(disc,MM,_raC,ZERO3,.13*k)}}}}
{const o=DR_SITE.def.post;DR_SITE.def.post=function(H,rel,t){const r=o?o.apply(this,arguments):undefined;try{if(RA.on)raDraw(H,rel,t)}catch(e){lrErr(e)}return r}}
