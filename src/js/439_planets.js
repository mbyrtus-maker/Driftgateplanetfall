//@src 439_planets.js
// ============================================================ Planetfall, phase 1: planets, planetary gates and surfaces
// (Planetfall design doc, 23 Nov 2026) Fifteen planets. The nine solid worlds have a planetary shield and a gate 3-5x a
// jumpgate's size: fly through it inside the 50-140 m/s speed band to reach the surface, and leave through the same ring,
// which hangs in the surface sky. Gas giants are in place but have no gate yet (probing is phase 2).
// A surface lives in its own system's world, far below space (y = PF.Y), so every system keeps running as it does:
// the host still simulates it, guests build the same ground from the planet's seed, saves keep the position.
// Surfaces bring lift, drag and gravity, terrain that blocks radar and sight, ground landings with the Landing kit,
// surface Lairs (found only by a scout within 2 km with line of sight) and a 40-minute day.
const PF={PRESS:500,Y:-200000,HALF:12000,EDGE:11000,CEIL:7400,RING:4800,RR:420,BAND:[50,140],G:24,N:254,DAY:2400,LOSE:8,NIGHT_SEE:1050,LAIR_SEE:2000,CRASH:50,BOOM:40};
// (user, 24 Nov 2026: "Need to explode if you collide with terrain or buildings.") Touching the ground or a building faster than
// PF.BOOM (40 m/s, well under any ship's stall speed) destroys the ship; slower than that (settling to land, a nudge while hovering
// in a VTOL) it still just bumps.
function pfCrash(e,what){if(NET.cl||!e||!e.alive||e.inJump||e.ghost)return false;try{fxSpark(e,'#ffb070',30)}catch(err){}
  if(e.isPlayer&&W===LW){feed(`💥 You flew into ${what} at ${Math.round(hyp(e.vx,e.vy,e.vz))} m/s.`,'bad');flash(`Crashed into ${what}.`,true)}
  e.shield=0;damageShip(e,e.hull+1e6,null,e,'kinetic');return!e.alive}
const PLANETS={
  hp:{name:'Calder',type:'jungle'},vb:{name:'Vorhaal',type:'jungle'},os:{name:'Thalassa',type:'ocean'},
  hu:{name:'Rime',type:'ice'},dl:{name:'Glacis',type:'ice'},qs:{name:'Hoarfrost',type:'ice'},
  cv:{name:'Coldlight Major',type:'gas',hue:[.62,.74,.86]},bw:{name:'Brinewell Giant',type:'gas',ring:1,hue:[.78,.64,.48]},fh:{name:'Fathom',type:'gas',ring:1,hue:[.48,.62,.78]},
  ke:{name:'Anvil',type:'rock'},ci:{name:'Cindermoss',type:'jungle'},sh:{name:'Shoalmere',type:'ocean'},
  ud:{name:'Umbra',type:'gas',hue:[.6,.5,.7]},cd:{name:'Corona Major',type:'gas',ring:1,hue:[.86,.7,.46]},ae:{name:'Ashen Giant',type:'gas',hue:[.66,.62,.58]}};
const PF_TYPE={rock:'rock world',jungle:'jungle world',ocean:'ocean world',ice:'ice world',gas:'gas giant'};
// look of each world type: sky horizon and zenith by day, sunlight, ambient light and fog density
const PTY={
  rock:{hor:[.86,.62,.44],zen:[.34,.44,.64],sun:[1,.9,.74],amb:[.3,.25,.22],fog:8.5e-5,sp:[.62,.38,.24]},
  jungle:{hor:[.66,.78,.72],zen:[.28,.46,.62],sun:[1,.96,.84],amb:[.24,.29,.25],fog:1.15e-4,sp:[.22,.42,.2]},
  ocean:{hor:[.7,.82,.92],zen:[.22,.42,.72],sun:[1,.97,.9],amb:[.25,.28,.33],fog:7e-5,sp:[.16,.34,.62]},
  ice:{hor:[.72,.8,.9],zen:[.3,.46,.74],sun:[.84,.85,.84],amb:[.25,.28,.34],fog:7.5e-5,sp:[.82,.88,.94]}};
const PF_NIGHT={hor:[.05,.06,.1],zen:[.01,.015,.04],amb:[.07,.08,.12],moon:[.32,.36,.48]};
function pfIn(e){return!!e&&e.y<PF.Y/2}
function pfSurf(sid){return!!PLANETS[sid]}
function pfSolid(sid){const p=PLANETS[sid];return!!p&&p.type!=='gas'}
function pfGas(sid){const p=PLANETS[sid];return!!p&&p.type==='gas'}
// a world's sky and light: fixed for solid worlds, from its colour for a gas giant
function pfLookOf(sid){const pl=PLANETS[sid];if(pl.type!=='gas')return PTY[pl.type];const h=pl.hue;return pl._lk||(pl._lk={hor:pfMix(h,[1,1,1],.35),zen:scaleC(h,.55),sun:[1,.95,.86],amb:scaleC(h,.34),fog:9e-5,sp:h,cloud:pfMix(h,[1,1,1],.2)})}
// ---- noise for terrain and planet colours
function pfHash(x,y,s){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,982451653))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function pfVN(x,y,s){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
  const a=pfHash(ix,iy,s),b=pfHash(ix+1,iy,s),c=pfHash(ix,iy+1,s),d=pfHash(ix+1,iy+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function pfFbm(x,y,s,o){let t=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){t+=pfVN(x*f,y*f,s+i*17)*a;n+=a;a*=.5;f*=2.03}return t/n}
function pfRidge(x,y,s,o){let t=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){const v=1-Math.abs(pfVN(x*f,y*f,s+i*31)*2-1);t+=v*v*a;n+=a;a*=.5;f*=2.1}return t/n}
function pfSm(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
function pfMix(a,b,k){return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]}
// ---- terrain height at a surface point (local metres): canyons cut deep enough to hide a ship from radar
function pfHt(ty,x,z,s){let h,w=0;const F=pfFbm,Rg=pfRidge;
  if(ty==='gas')return{h:F(x/2200,z/2200,s,5)*260-130+Rg(x/900,z/900,s+4,3)*90,w:0};
  const cv=Math.abs(F(x/4600+F(z/3000,x/3000,s+5,2)*.9,z/4600,s+9,3)-.5);
  if(ty==='rock'){h=320+F(x/5200,z/5200,s,5)*760+Rg(x/2700,z/2700,s+3,4)*980;const st=150,q=h/st,fq=q-Math.floor(q);h=(Math.floor(q)+pfSm(.62,.96,fq))*st;const k=pfSm(.05,.012,cv);h=h*(1-k)+(55+F(x/700,z/700,s+7,2)*40)*k}
  else if(ty==='jungle'){h=140+F(x/3900,z/3900,s,6)*960+Rg(x/2100,z/2100,s+3,4)*380;const k=pfSm(.045,.01,cv);h=h*(1-k)+(28+F(x/600,z/600,s+7,2)*20)*k}
  else if(ty==='ice'){h=160+F(x/6200,z/6200,s,5)*520+Rg(x/1700,z/1700,s+3,4)*340;const cr=Math.abs(F(x/2300,z/2300,s+11,3)-.5),k=pfSm(.03,.006,cr);h-=k*300;const k2=pfSm(.05,.014,cv);h-=k2*220}
  else{const raw=F(x/4700,z/4700,s,6)*1700-1180+Rg(x/2300,z/2300,s+3,4)*560;w=raw<0?1:0;h=Math.max(raw,0)}
  const r=hyp(x,z);if(r<2600){const k=pfSm(2600,1300,r);h=h*(1-k)+Math.min(h,160)*k}
  const m=Math.max(Math.abs(x),Math.abs(z));if(m>9600){const k=pfSm(9600,11900,m);h+=k*1700;if(k>.4)w=0}
  return{h,w}}
const PFG={},PFM={},PFP={};
function pfGrid(sid){if(PFG[sid])return PFG[sid];const pl=PLANETS[sid],N=PF.N,n1=N+1,cell=PF.HALF*2/N,h=new Float32Array(n1*n1),wet=new Uint8Array(n1*n1),s=hashStr(sid+'terrain')%100000;
  for(let j=0;j<n1;j++)for(let i=0;i<n1;i++){const r=pfHt(pl.type,-PF.HALF+i*cell,-PF.HALF+j*cell,s);h[j*n1+i]=r.h;wet[j*n1+i]=r.w}
  return PFG[sid]={h,wet,N,n1,cell,s}}
function pfH(sid,x,z){if(!pfSurf(sid))return 0;const g=pfGrid(sid);let fx=(x+PF.HALF)/g.cell,fz=(z+PF.HALF)/g.cell;fx=clamp(fx,0,g.N-.001);fz=clamp(fz,0,g.N-.001);
  const i=fx|0,j=fz|0,u=fx-i,v=fz-j,n=g.n1,H=g.h,a=H[j*n+i],b=H[j*n+i+1],c=H[(j+1)*n+i],d=H[(j+1)*n+i+1];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function pfNrm(sid,x,z){const e=30,hx=(pfH(sid,x+e,z)-pfH(sid,x-e,z))/(2*e),hz=(pfH(sid,x,z+e)-pfH(sid,x,z-e))/(2*e),l=hyp(hx,1,hz);return[-hx/l,1/l,-hz/l]}
function pfAgl(e){return e.y-PF.Y-pfH(W.sid,e.x,e.z)}
// ---- where a system's planet and its gate sit in space: the gate goes on the side with the most room between jumpgates
// (user, 25 Nov 2026: "move the depots and stations further away from the planetary gates") the ring stands 4.4 km out
// (it was 3.4 km): the stations at a system's heart are that far from it, and 490_ringclear.js keeps rocks and new
// stations clear of it
const PF_RD=4400;
function pfGeo(sid){if(PFP[sid])return PFP[sid];const pl=PLANETS[sid];if(!pl)return null;const gs=GATES[sid]||[];let best=null,bs=-9;
  for(let i=0;i<24;i++){const a=i/24*TAU,dx=Math.cos(a),dz=Math.sin(a);let mn=9;for(const g of gs){const l=hyp(g.x,g.z)||1,c=(g.x*dx+g.z*dz)/l;mn=Math.min(mn,1-c)}const sc=mn+pfHash(i,7,hashStr(sid))*.05;if(sc>bs){bs=sc;best={x:dx,z:dz}}}
  const ny=-.18,l=hyp(best.x,ny,best.z),n={x:best.x/l,y:ny/l,z:best.z/l},gas=pl.type==='gas',R=gas?66000:50000,D=gas?92000:72000;
  const G={sid,pl,n,R,c:{x:n.x*D,y:n.y*D-9000,z:n.z*D},ring:{x:Math.round(n.x*PF_RD),y:Math.round(n.y*PF_RD),z:Math.round(n.z*PF_RD),pg:'space',sid},sring:{x:0,y:PF.Y+PF.RING,z:0,pg:'surf',sid}};
  {const yw=(hashStr(sid+'ring')%628)/100,c=Math.cos(70*Math.PI/180),sn=Math.sin(70*Math.PI/180);G.sax={x:Math.sin(yw)*c,y:sn,z:Math.cos(yw)*c}}
  return PFP[sid]=G}
// where a point sits against the exit ring: along its axis (negative = below and in front, where you climb in from) and off it
function pfSAx(g,o){const a=g.sax,R=g.sring,x=o.x-R.x,y=o.y-R.y,z=o.z-R.z,al=x*a.x+y*a.y+z*a.z;return{al,lat:hyp(x-a.x*al,y-a.y*al,z-a.z*al)}}
function pfRingT(){if(!W||!W.player)return null;const g=pfGeo(W.sid);if(!g||!g.ring)return null;return{kind:'pgate',ref:pfIn(W.player)?g.sring:g.ring}}
// ---- day and night: a 40-minute day on the galaxy clock, so host and guests see the same sky
function pfDay(sid){const ph=((S.T+(hashStr(sid+'day')%PF.DAY))/PF.DAY)%1,a=ph*TAU,cx=Math.cos(a);let x=cx*.85,y=Math.sin(a),z=.35+cx*.1;const l=hyp(x,y,z);x/=l;y/=l;z/=l;
  return{x,y,z,k:clamp((y+.08)/.3,0,1),hr:(ph*24+6)%24}}
function pfNight(sid){return pfDay(sid).k<.15}
function pfClock(sid){const d=pfDay(sid),h=Math.floor(d.hr),m=Math.floor((d.hr-h)*60);return`${d.k<.15?'night':d.k<.7?(d.hr<12?'dawn':'dusk'):'day'} · ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')} local`}
// ---- line of sight across the ground (cached a fifth of a second per pair)
function pfLOS(a,b){if(!W||!pfSurf(W.sid))return true;const ka=a.id!==undefined?a.id:(a.isPlayer?'player':null),kb2=b.id!==undefined?b.id:(b.isPlayer?'player':null),key=ka!==null&&kb2!==null?ka+'|'+kb2:null;
  W._pfl=W._pfl||{};if(key){const c=W._pfl[key];if(c&&W.t-c.t<.2)return c.v}
  const sid=W.sid,ax=a.x,ay=a.y-PF.Y,az=a.z,bx=b.x,by=b.y-PF.Y,bz=b.z,d=hyp(bx-ax,bz-az),n=Math.min(70,Math.ceil(d/110));let v=true;
  for(let i=1;i<n;i++){const t=i/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t,z=az+(bz-az)*t;if(y<pfH(sid,x,z)+6){v=false;break}}
  if(key){W._pfl[key]={t:W.t,v};if(Object.keys(W._pfl).length>400)W._pfl={}}return v}
function pfIdOf(e){return e.id!==undefined?e.id:e.isPlayer?'player':'?'}
function pfRecent(from,t){const m=from._pfs;return!!(m&&m[pfIdOf(t)]!==undefined&&W.t-m[pfIdOf(t)]<PF.LOSE)}
function pfMark(from,t){(from._pfs||(from._pfs={}))[pfIdOf(t)]=W.t}
// anything on the other side of the planetary shield is out of sight; on a surface, terrain blocks it, and an AI that
// had you in sight keeps tracking you for 8 s after you break line of sight. At night patrols see 30% less far.
{const o=mHid;mHid=function(t,from){if(o.apply(this,arguments))return true;if(!t||!from||!W)return false;const a=pfIn(t),b=pfIn(from);if(a!==b)return true;if(!a)return false;
  const d=d3(t,from);if(d<250){pfMark(from,t);return false}
  if(from.npc&&pfNight(W.sid)&&d>PF.NIGHT_SEE)return!pfRecent(from,t);
  if(pfLOS(t,from)){pfMark(from,t);return false}return!pfRecent(from,t)}}
{const o=seenShip;seenShip=function(e){const p=W&&W.player;if(p&&e&&pfIn(e)!==pfIn(p))return false;if(p&&e&&pfIn(p)&&e.npc&&hostile('player',e.side)&&d3(e,p)>250&&!pfLOS(e,p))return false;return o.apply(this,arguments)}}
// targets: only what is on your side of the shield, plus the planetary gate
{const o=targetables;targetables=function(){const out=o.apply(this,arguments);if(!W||!W.player)return out;const sf=pfIn(W.player),r=out.filter(t=>{const R=t.ref;return!R||R.y===undefined||pfIn(R)===sf}),pg=pfRingT();if(pg)r.push(pg);return r}}
{const o=validTgt;validTgt=function(t){if(t&&t.kind==='pgate')return!!(W&&W.player&&t.ref&&t.ref.sid===W.sid&&pfIn(t.ref)===pfIn(W.player));return o.apply(this,arguments)}}
// ---- atmosphere: laden handling counts twice; lift, gravity and drag act on your ship
{const o=handling;handling=function(e){const H=o.apply(this,arguments);if(H===H_ONE||!e||!pfIn(e))return H;return{L:H.L,turn:H.turn*H.turn,ag:H.ag*H.ag,thr:H.thr*H.thr,spd:H.spd*H.spd,lat:H.lat*H.lat,kick:H.kick*H.kick}}}
function pfAero(cls,st){const C=CLASSES[cls]||{},a=clamp(C.agile||1,.5,1.5),mx=(st&&st.maxSpd)||220;return{stall:Math.min(mx*.45,mx*.27/Math.sqrt(a)),drag:clamp(1/a,.65,1.7),bank:.75*a,bite:2.4*a}}
const _pfa=q0(),_pfr={x:0,y:0,z:0};
// flying in air (after Ace of the Airways' model, its Zephyr jet in particular): the ship flies along its nose at a speed of
// its own. The engine spools toward the throttle (W full, nothing held a cruise idle, S idle-down; the afterburner adds more)
// and gives less push when slow; climbing trades speed for height and diving gives it back; hard pulls bleed speed; a bank
// slices the nose round; below the stall the nose drops and she sinks. Control authority grows with airspeed. No forces
// fighting each other, so the flight path is smooth.
function pfFly(dt){const p=W&&W.player,P=S.player;if(!p||!pfIn(p)||P.docked||W.dead||p.landed||W.docking||W.lairIn||W.bridge||W.gunseat||W.detach){if(p)p.pfSpd=null;return}
  if(apOn){p.pfSpd=null;p.vy-=PF.G*.35*dt;return}
  if(p.pfHover){pfHoverFly(p,dt);return}
  const A=pfAero(P.cls,p.st),C=CLASSES[P.cls]||{},H=handling(p),top=(p.st.maxSpd||200)*H.spd,stall=A.stall;
  qRot(p.q,0,0,1,_f);const fx=_f.x,fy=_f.y,fz=_f.z;qRot(p.q,1,0,0,_pfr);const bank=Math.asin(clamp(_pfr.y,-1,1));
  if(p.pfSpd==null||W.t-(p.pfBump||-9)<.35){p.pfSpd=hyp(p.vx,p.vy,p.vz);p.pfSpool=p.thrusting?1:.45;if(W.t-(p.pfBump||-9)<.35)return}
  let v=p.pfSpd;const auth=clamp((v-stall*.55)/(stall*.9),.22,1);p.pfAuth=auth;p.pfQ=v/stall;
  // the engine: spools toward the throttle; a jet is short of push until it's moving
  const want=keys.KeyS?0:p.boosting?1.6*(C.boost||1):p.thrusting?1:.45;p.pfSpool=p.pfSpool==null?want:p.pfSpool+(want-p.pfSpool)*Math.min(1,dt*(want>p.pfSpool?.6:.9));
  const acc=(p.st.thrust||150)*.12*H.thr,push=p.pfSpool*(.55+.45*Math.min(1,v/(top*.55)));
  let a=acc*(push*1.04-v/top)*1.7;a-=PF.G*fy*(fy>0?.65:.8);a-=Math.abs(PF_PITCH)*auth*v*.025;v=clamp(v+a*dt,8,top*(p.boosting?1.95*(C.boost||1):1.25));p.pfSpd=v;
  // a banked ship slices round toward the low wing; a stalled nose drops
  if(Math.abs(bank)>.03&&Math.abs(fy)<.95){qMul(qAxis(0,1,0,-Math.sin(bank)*A.bank*auth*dt,_pfa),p.q,p.q)}
  // hands off the pitch and nearly level, she settles to level flight (as a pilot pulls through a banked turn). A climb or a
  // dive held hands-off stays a climb or a dive: the trim used to pull every climb under 35 degrees back toward level, which
  // fought a pilot holding a climb (user, 23 Nov: "climbing the controls are fighting me"); it fades in smoothly now
  {const hf=clamp(1-Math.abs(PF_PITCH)/.08,0,1)*clamp(1-Math.abs(fy)/.14,0,1);if(v>=stall&&hf>0){const ax=fz,az=-fx,al=hyp(ax,az);if(al>.01)qMul(qAxis(ax/al,0,az/al,fy*.8*hf*dt,_pfa),p.q,p.q)}}
  if(v<stall&&fy>-.9){const k=Math.min(.25,(1-v/stall)*.8*dt),ax=fz,az=-fx,al=hyp(ax,az);if(al>.01)qMul(qAxis(ax/al,0,az/al,k,_pfa),p.q,p.q);if(v<stall*.8&&W.t-(W.pfSt||0)>8&&pfAgl(p)>60){W.pfSt=W.t;flash('Stall! Lower the nose and add throttle.',true)}}
  qNorm(p.q);qRot(p.q,0,0,1,_f);
  // velocity along the nose, plus a sink when below the stall
  const sink=v<stall?(stall-v)*.9:0;p.vx=_f.x*v;p.vy=_f.y*v-sink;p.vz=_f.z*v}
// ---- VTOL hover (user, 24 Nov 2026: "space ships can lift off, hover and descend like helicopters, need keys for that in
// atmosphere"). In a planet's air X switches between wing flight and hover (in space X is still flight assist); lifting off from
// the ground starts in hover. Hovering: W climbs, S descends, nothing held holds your height (Shift climbs faster); tip the nose down
// to move forward and up to back off; A and D slide sideways; the mouse turns you. Ease down onto the ground under 12 m/s and she
// settles and lands. Switch back to wing flight (X) and the engines swing aft: she leaves along her nose at flying speed.
const PF_HV={up:60,boostUp:100,down:55,fwd:80,back:25,side:30,tilt:.6,acc:1.6,land:12};
function pfHoverFly(p,dt){const P=S.player;p.pfSpd=null;p.pfAuth=1;p.thrusting=false;p.boosting=false;const V=p._hv=p._hv||{x:p.vx,y:p.vy,z:p.vz};
  qRot(p.q,0,0,1,_f);let fx=_f.x,fy=_f.y,fz=_f.z;const hl=hyp(fx,fz)||1e-3;
  // keep her level across (no roll) and the nose within the tilt limit
  let pit=Math.asin(clamp(fy,-1,1));const lim=Math.asin(PF_HV.tilt);if(Math.abs(pit)>lim)pit=Math.sign(pit)*lim;
  const hx=fx/hl,hz=fz/hl,cp=Math.cos(pit);qLook(hx*cp,Math.sin(pit),hz*cp,0,1,0,p.q);
  const k=clamp(-Math.sin(pit)/PF_HV.tilt,-1,1),fw=k>0?k*PF_HV.fwd:k*PF_HV.back;qRot(p.q,1,0,0,_pfr);const rx=_pfr.x,rz=_pfr.z,rl=hyp(rx,rz)||1;
  const sd=(keys.KeyD?1:0)-(keys.KeyA?1:0),ag=pfSolid(W.sid)?pfAgl(p)-p.st.radius:1e9,vy=keys.KeyW?(keys.ShiftLeft||keys.ShiftRight?PF_HV.boostUp:PF_HV.up):keys.KeyS?-Math.min(PF_HV.down,Math.max(5,ag*.5)):0;   // a flare near the ground: the descent eases to a touchdown
  const tx=hx*fw+rx/rl*sd*PF_HV.side,tz=hz*fw+rz/rl*sd*PF_HV.side,a=Math.min(1,dt*PF_HV.acc);
  V.x+=(tx-V.x)*a;V.z+=(tz-V.z)*a;V.y+=(vy-V.y)*Math.min(1,dt*2.2);p.vx=V.x;p.vy=V.y;p.vz=V.z;
  // touchdown: slow and on the ground, she lands
  if(!NET.cl&&pfSolid(W.sid)&&p.vy<=0&&pfAgl(p)-p.st.radius<4&&hyp(p.vx,p.vy,p.vz)<PF_HV.land){const c=landCandidate();if(c&&landOn(c.a))flash('Touchdown. W or F to lift off.')}}
function pfHoverSet(on){const p=W&&W.player;if(!p||!pfIn(p))return false;p.pfHover=!!on;p._hv=on?{x:p.vx,y:p.vy,z:p.vz}:null;if(on){p.pfSpd=null;flash('Hover: W climb · S descend · nose down to move forward, up to back off · A/D slide · X for wing flight.')}else{const A=pfAero(S.player.cls,p.st);p.pfSpd=Math.max(hyp(p.vx,p.vy,p.vz),A.stall*1.05);p.pfSpool=1;flash('Wing flight: the engines swing aft and she accelerates to flying speed along the nose.')}return true}
// lifting off from the ground starts you in hover, rising
{const o=liftOff;liftOff=function(){const p=W&&W.player,on=!!(p&&p.landed&&p.landed.pfg);const r=o.apply(this,arguments);if(on&&p&&pfIn(p)){p.pfHover=true;p.vx=p.vz=0;p.vy=PF_HV.up*.6;p._hv={x:0,y:p.vy,z:0};flash('Lifting off in hover: W climb · S descend · nose down to move forward · X for wing flight.')}return r}}
// in air the stick is a wing's controls: left and right bank the ship into the turn (the bank does the turning, with a
// touch of rudder), and every control has less bite at low airspeed
let PF_YAW=0,PF_PITCH=0;
{const o=steerInput;steerInput=function(){const r=o.apply(this,arguments);PF_YAW=0;PF_PITCH=0;try{const p=W&&W.player;if(p&&pfIn(p)&&!p.landed&&!S.player.docked&&!apOn&&p.pfHover){return{yaw:r.yaw*.55,pitch:r.pitch*.55}}if(p&&pfIn(p)&&!p.landed&&!S.player.docked&&!apOn){const a=p.pfAuth==null?1:p.pfAuth;PF_YAW=r.yaw;PF_PITCH=r.pitch;return{yaw:r.yaw*.04*a,pitch:r.pitch*a}}}catch(e){}return r}}
// the roll the stick asks for: bank toward up to about 60 degrees in the direction of the turn, level again when centred
function pfRollIn(){const p=W&&W.player;if(!p||!pfIn(p)||p.landed||apOn)return 0;qRot(p.q,1,0,0,_pfr);const b=Math.asin(clamp(_pfr.y,-1,1)),want=-PF_YAW*1.05;return clamp((want-b)*2.2,-1,1)}
{const o=playerUpdate;playerUpdate=function(dt){const r=o.apply(this,arguments);try{pfFly(dt)}catch(e){frameErr('planet flight',e)}return r}}
// ---- crossing the planetary gate
function pfBandOk(sp,e){const P=e||(W&&W.player);return sp<=((P&&P.st&&P.st.maxSpd)||300)*1.04}
// gate control scans a ship coming in and tells it to slow down if it's over cruise speed
// gate control: on the way in it scans your hold against the system owner's contraband list (a Scan masker can hide it)
// and checks your standing; fail and passage is refused, and if you keep coming the gate station launches its fighters
function pfGateOwner(sid){const o=sectorOwner(sid);return FAC_IDS.includes(o)?o:null}
function pfGateScan(P){if(typeof pfBroodGate==='function'&&pfBroodGate(W.sid))return{kind:'brood',f:'brood'};const f=pfGateOwner(W.sid);if(!f)return{kind:'free'};if(S.player.sworn===f||(P.faction&&P.faction===f&&P.sworn===f))return{kind:'clear',f};
  if(hostile('player',f))return{kind:'hostile',f};const L=contraFor(P,f);if(!L.length)return{kind:'clear',f};
  if(fitHas(P,'smask')){const g=fitUG(P,'smask'),see=clamp(.5-.12*(g-1)+.05*(factionTier(f)-1),.05,.85);if(Math.random()>see)return{kind:'masked',f}}
  return{kind:'contra',f,L}}
// (user, 25 Nov 2026: "reduce planetary gate scan range its a little far out") was 3.2 km ahead / 3.3 km out / 1.6 km below
const PF_SCN={ahead:1900,r:2000,surf:1100};
function pfScanTick(){const p=W&&W.player;if(!p||W!==LW||S.player.docked||W.dead||!pfSurf(W.sid))return;const g=pfGeo(W.sid),pl=PLANETS[W.sid],P=S.player,inS=pfIn(p);let near=false;
  if(inS){near=d3(p,g.sring)<PF_SCN.surf&&pfSAx(g,p).al<0}else{const n=g.n,al=(p.x-g.ring.x)*n.x+(p.y-g.ring.y)*n.y+(p.z-g.ring.z)*n.z;near=al<0&&al>-PF_SCN.ahead&&d3(p,g.ring)<PF_SCN.r}
  if(!near){if(W.pfScan&&W.t-W.pfScan.t>30)W.pfScan=null;else if(W.pfScan)W.pfScan.away=1;return}
  if(W.pfScan&&W.pfScan.away&&W.t-W.pfScan.t>30)W.pfScan=null;const sp=hyp(p.vx,p.vy,p.vz),ok=pfBandOk(sp,p);
  if(!W.pfScan){const r=inS?{kind:'clear'}:pfGateScan(P),F=r.f?FACTIONS[r.f].short+' ':'',hn=hullName(P.faction,P.cls);W.pfScan={t:W.t,ok:null,res:r,deny:r.kind==='contra'||r.kind==='hostile'||r.kind==='brood'};
    if(inS&&typeof pfBroodGate==='function'&&pfBroodGate(W.sid))feed(`⛔ The Brood's exit ring over ${pl.name} doesn't scan. It wakes as you climb toward it.`,'bad');
    else if(inS)feed(`📡 ${pl.name} gate control: cleared to leave. Climb through the ring at any speed.`,'good');
    else if(r.kind==='free')feed(`📡 ${pl.name} gate: no power holds this system, so nobody checks your hold. Cleared for ${pl.type==='gas'?'the upper atmosphere':'descent'}.`,'good');
    else if(r.kind==='clear'||r.kind==='masked')feed(`📡 ${F}gate control at ${pl.name}: scanning your ${hn}… clean. Cleared for ${pl.type==='gas'?'the upper atmosphere':'descent'}. Hold below top speed.${r.kind==='masked'?' (Your scan masker held.)':''}`,'good');
    else if(r.kind==='brood'){feed(`⛔ The Brood gate at ${pl.name} doesn't scan. It wakes: a swarm is boiling out of the hive masses at you.`,'bad');flash(`The Brood hold ${pl.name}: its gate's swarm is launching.`,true);W.pfScan.launched=1;if(!(W.player._brSw&&W.t-W.player._brSw<BRS.again))pfBroodSwarm(W.player,false)}
    else if(r.kind==='hostile'){feed(`⛔ ${F}gate control at ${pl.name}: hostile vessel. Defence fighters launching.`,'bad');flash(`${pl.name} gate control: you are hostile here. Fighters launching.`,true);pfGateLaunch(r.f)}
    else{const tx=r.L.map(x=>`${x.n} ${ITEMS[x.k].name}`).join(', ');feed(`⛔ ${F}gate control at ${pl.name}: contraband aboard (${tx}). Turn back or the gate's fighters launch, and they will chase you down through the ring.`,'bad');flash(`Contraband found. Turn back, or the gate's fighters launch and chase you down.`,true);smHeat(P,r.f,8,'contraband at a planetary gate')}}
  const Sc=W.pfScan;if(Sc.deny&&!Sc.launched&&(W.t-Sc.t>14||d3(p,inS?g.sring:g.ring)<1100))pfGateLaunch(Sc.res.f);
  if(!inS&&W.t-Sc.t>1.2&&Sc.ok!==ok&&!Sc.deny){Sc.ok=ok;if(!ok)flash(`${pl.name} gate control: slow down. Cut the afterburner: the ring only passes ships below top speed.`,true)}}
// the gate station's defence fighters: three of the system owner's fighters out of its hangars, hunting you for 90 s
function pfGateLaunch(f){const Sc=W.pfScan;if(Sc)Sc.launched=1;if(NET.cl||!f||!FACTIONS[f])return;const g=pfGeo(W.sid),p=W.player,P=S.player,n=g.n;(P.aggro||(P.aggro={}))[f]=S.T+120;
  const BR=f==='brood',NG=BR?5:3;for(let i=0;i<NG;i++){const e=makeNPC('patrol',f,BR?(i<2?'striker':'mite'):i?'interceptor':'striker',Math.min(3,factionTier(f)),{},'stock:'+f),a=i/NG*TAU+rnd(-.3,.3),c=Math.cos(a),sn=Math.sin(a),ux=-n.z,uz=n.x,ul=hyp(ux,uz)||1;
    e.x=g.ring.x+(ux/ul*c)*600-n.x*120;e.y=g.ring.y+sn*600-n.y*120;e.z=g.ring.z+(uz/ul*c)*600-n.z*120;e.vx=-n.x*120;e.vy=-n.y*120;e.vz=-n.z*120;qLook(-n.x,-n.y,-n.z,0,1,0,e.q);
    e.ai.tgt=p;e.ai.hunt=p;e.ai.huntUntil=W.t+90;e.ai.retireAt=W.t+150;e.pfGate=1;W.ents.push(e);if(!MUTE)fxWarp(e,sideCol(f))}
  feed(BR?`⚠ A Brood swarm poured out of the ${PLANETS[W.sid].name} gate.`:`⚠ ${FACTIONS[f].short} defence fighters launched from the ${PLANETS[W.sid].name} gate station.`,'bad')}

function pfFade(){try{$('fade').style.opacity=.85;setTimeout(()=>{$('fade').style.opacity=0},180)}catch(e){}}
function pfToSurf(e){const sp=Math.max(60,hyp(e.vx,e.vy,e.vz));qRot(e.q,0,0,1,_f);let hx=_f.x,hz=_f.z,hl=hyp(hx,hz);if(hl<.2){hx=1;hz=0;hl=1}hx/=hl;hz/=hl;
  const A=pfGeo(W.sid).sax,hl2=hyp(A.x,A.z)||1;hx=-A.x/hl2;hz=-A.z/hl2;const dx=hx*.94,dy=-.34,dz=hz*.94,j=e.isPlayer?0:1;e.x=-A.x*160+rnd(-140,140)*j;e.y=PF.Y+PF.RING-A.y*160+rnd(-40,40)*j;e.z=-A.z*160+rnd(-140,140)*j;e.vx=dx*sp;e.vy=dy*sp;e.vz=dz*sp;qLook(dx,dy,dz,0,1,0,e.q);e._pfZ=1}
function pfToSpace(e){const g=pfGeo(W.sid),n=g.n,sp=Math.max(60,hyp(e.vx,e.vy,e.vz)),j=e.isPlayer?0:1;
  e.x=g.ring.x-n.x*260+rnd(-120,120)*j;e.y=g.ring.y-n.y*260+rnd(-120,120)*j;e.z=g.ring.z-n.z*260+rnd(-120,120)*j;e.vx=-n.x*sp;e.vy=-n.y*sp;e.vz=-n.z*sp;qLook(-n.x,-n.y,-n.z,0,1,0,e.q);e._pfZ=0}
function pfPlayerThrough(e,down){const pl=PLANETS[W.sid];if(down)pfToSurf(e);else pfToSpace(e);pfFade();cam.snap=true;W.pfFx={t0:W.t,down,gas:pl.type==='gas'};cam.fov+=down?16:12;W.shake=Math.max(W.shake||0,down?.6:.4);try{SFX.jump()}catch(err){}
  if(W.tgt&&W.tgt.kind!=='pgate')W.tgt=null;if(apOn&&W.tgt&&W.tgt.kind==='pgate'){apOn=false;W.apSet=null}W.tgt=null;
  flash(down?(pl.type==='gas'?`Through the gate into the upper atmosphere of ${pl.name}. Below the cloud tops sight is short; deep down the pressure crushes hulls. The exit ring hangs overhead.`:`Through the planetary gate: ${pl.name}, ${PF_TYPE[pl.type]}. The exit ring hangs overhead; fly up through it to leave.`):`Back through the planetary gate into ${DEF[W.sid].name}.`)}
function pfBounce(e,nx,ny,nz,dt){e.x-=e.vx*dt;e.y-=e.vy*dt;e.z-=e.vz*dt;const vn=e.vx*nx+e.vy*ny+e.vz*nz;e.vx-=nx*vn*1.6;e.vy-=ny*vn*1.6;e.vz-=nz*vn*1.6;W.shake=Math.max(W.shake||0,.45);
  if(e.isPlayer&&W.t-(W.pfBnc||0)>1.5){W.pfBnc=W.t;flash(`Gate control turned you away: too fast. Drop below top speed (no afterburner) and come round again.`,true)}}
// called from physics() for every ship after it moves: returns true for a ship on a surface (it skips the space edge)
function pfPhys(e,dt){const pl=W&&PLANETS[W.sid];if(!pl||!pfSurf(W.sid)){return pfIn(e)}const g=pfGeo(W.sid);
  const want=e.npc&&W.t-(e._pfWant||-9)<2;
  if(!pfIn(e)){if(e.rp)return false;const c=g.ring,n=g.n,ax=e.x-c.x,ay=e.y-c.y,az=e.z-c.z,a1=ax*n.x+ay*n.y+az*n.z,a0=a1-(e.vx*n.x+e.vy*n.y+e.vz*n.z)*dt;
    if(a0<0&&a1>=0){const lx=ax-n.x*a1,ly=ay-n.y*a1,lz=az-n.z*a1;if(hyp(lx,ly,lz)<PF.RR*.9){if(e.isPlayer){const Sc=W.pfScan;if(Sc&&Sc.deny&&!Sc.launched)pfGateLaunch(Sc.res.f);if(pfBandOk(hyp(e.vx,e.vy,e.vz),e))pfPlayerThrough(e,true);else pfBounce(e,n.x,n.y,n.z,dt);return pfIn(e)}if(e.npc){pfToSurf(e);return true}}}
    if(want&&hyp(ax,ay,az)<220){pfToSurf(e);return true}return false}
  const lx=e.x,lz=e.z,ly=e.y-PF.Y;
  if(!e.rp){const ZA=pfSAx(g,e),a0=ZA.al-(e.vx*g.sax.x+e.vy*g.sax.y+e.vz*g.sax.z)*dt;if(a0<0&&ZA.al>=0&&ZA.lat<PF.RR*.9){if(e.isPlayer){pfPlayerThrough(e,false);return false}else if(e.npc){pfToSpace(e);return false}}
    if(want&&hyp(lx,ly-PF.RING,lz)<240){pfToSpace(e);return false}}
  const m=Math.max(Math.abs(lx),Math.abs(lz));if(m>PF.EDGE){const k=(m-PF.EDGE)*.6+60;if(Math.abs(lx)>PF.EDGE)e.vx-=Math.sign(lx)*k*dt;if(Math.abs(lz)>PF.EDGE)e.vz-=Math.sign(lz)*k*dt;if(e.isPlayer&&W.t-(W.pfEdge||0)>6){W.pfEdge=W.t;flash('The edge of the landing region: the gate\'s survey stops here.')}}
  if(ly>PF.CEIL)e.vy-=((ly-PF.CEIL)*.5+30)*dt;
  if(e.landed||e.rp)return true;
  const h=pfH(W.sid,lx,lz),R=((e.st&&e.st.radius)||10)*.8;
  if(pfGas(W.sid)){if(e.npc){const wt=h+120+R;if(ly<wt)e.vy+=Math.min(600,(wt-ly)*4)*dt;return true}const dp=h-ly;if(ly<-2600)e.vy+=(-2600-ly)*1.5*dt;
    if(e.isPlayer&&dp>PF.PRESS&&!NET.cl){damageShip(e,(dp-PF.PRESS)*.03*dt,null);if(W.t-(W.pfPr||0)>4){W.pfPr=W.t;flash(`Pressure! ${Math.round(dp)} m into the cloud deck. Climb before it crushes your hull.`,true)}}return true}
  if(e.npc){const ah=pfH(W.sid,lx+e.vx*1.6,lz+e.vz*1.6),wt=Math.max(h,ah)+70+R;if(ly<wt)e.vy+=Math.min(600,(wt-ly)*4)*dt}
  if(ly<h+R){const n=pfNrm(W.sid,lx,lz),vn=e.vx*n[0]+e.vy*n[1]+e.vz*n[2];e.y=PF.Y+h+R;
    if(vn<0&&(e.isPlayer||e.npc)&&hyp(e.vx,e.vy,e.vz)>PF.BOOM&&!e.landed&&pfCrash(e,'the ground'))return true;
    if(vn<0){e.vx-=1.5*vn*n[0];e.vy-=1.5*vn*n[1];e.vz-=1.5*vn*n[2];if(e.isPlayer){e.pfBump=W.t;W.shake=Math.max(W.shake||0,Math.min(1,-vn/120));if(-vn>PF.CRASH&&!NET.cl){damageShip(e,(-vn-PF.CRASH)*.45,null);if(W.t-(W.pfCr||0)>1.5){W.pfCr=W.t;fxSpark(e,'#d8b48a',10);flash('Ground strike! Pull up.',true)}}}}}
  return true}
// AI ships go through the gate when what they steer for is on the other side of the shield
{const o=steer;steer=function(e,tx,ty,tz,dt,arrive,mul){if(e&&e.npc&&W&&pfSurf(W.sid)&&(ty<PF.Y/2)!==pfIn(e)){const g=pfGeo(W.sid);e._pfWant=W.t;
    if(pfIn(e)){const ly=e.y-PF.Y,d=hyp(e.x,e.z);if(d>300){const fly=Math.max(pfH(W.sid,e.x,e.z)+400,Math.min(PF.RING-250,ly+200));return o.call(this,e,0,PF.Y+fly,0,dt,false,mul)}return o.call(this,e,0,PF.Y+PF.RING+150,0,dt,false,mul)}
    return o.call(this,e,g.ring.x+g.n.x*80,g.ring.y+g.n.y*80,g.ring.z+g.n.z*80,dt,false,mul)}return o.apply(this,arguments)}}
// shots and missiles stop at the ground
{const o=shotsUpdate;shotsUpdate=function(dt){if(W&&pfSolid(W.sid)){for(const b of W.shots)if(b.y<PF.Y/2&&b.ttl>0){const x=b.x+b.vx*dt,z=b.z+b.vz*dt;if(b.y+b.vy*dt-PF.Y<pfH(W.sid,x,z)){b.ttl=0;if(!MUTE&&Math.random()<.4)fxSpark(b,'#cdb08a',2)}}
    for(const m of W.missiles)if(m.y<PF.Y/2&&m.ttl>0&&m.y-PF.Y<pfH(W.sid,m.x,m.z)+2)m.ttl=0}return o.apply(this,arguments)}}
// ---- who follows you through: hostiles that had you in their sights, a few seconds behind (host and single player)
function pfFollowScan(){if(NET.cl||!W||!pfSurf(W.sid))return;const pil=W.ents.filter(e=>e.type==='ship'&&e.alive&&(e.isPlayer||e.rp));W.pfQ=W.pfQ||[];
  for(const P of pil){const z=pfIn(P)?1:0;if(P._pfLz===undefined){P._pfLz=z;P._pfLp={x:P.x,y:P.y,z:P.z};continue}
    if(P._pfLz!==z){const L=P._pfLp;for(const e of W.ents){if(e.type!=='ship'||!e.alive||!e.npc||pfIn(e)===!!z||e.role==='frigate')continue;const ch=e.ai&&(e.ai.tgt===P||e.ai.hunt===P),d=hyp(e.x-L.x,e.y-L.y,e.z-L.z);
        if(ch&&(e.pfGate&&d<9000||d<3500&&hostE(e.side,P)))W.pfQ.push({e,P,at:W.t+(e.pfGate?3:5)+d/260})}
      P._pfLz=z}
    P._pfLp={x:P.x,y:P.y,z:P.z}}
  for(let i=W.pfQ.length-1;i>=0;i--){const q=W.pfQ[i];if(W.t<q.at)continue;W.pfQ.splice(i,1);const e=q.e,P=q.P;if(!e.alive||!W.ents.includes(e)||!P.alive||pfIn(e)===pfIn(P))continue;
    if(pfIn(P))pfToSurf(e);else pfToSpace(e);if(e.ai){e.ai.tgt=P;e.ai.hunt=P;e.ai.huntUntil=W.t+60;e.ai.t=1}pfMark(e,P);
    if(P.isPlayer&&W===LW&&W.t-(W.pfFol||0)>4){W.pfFol=W.t;feed(`⚠ ${sideName(e.side)} ships followed you through the planetary gate.`,'bad')}}}
// a patrol that loses you behind the terrain gives up and climbs out: a clean escape, with no extra heat
function pfLostTick(){if(NET.cl||!W||!pfSurf(W.sid))return;const pil=W.ents.filter(e=>e.type==='ship'&&e.alive&&(e.isPlayer||e.rp)&&pfIn(e));if(!pil.length)return;
  for(const e of W.ents){if(e.type!=='ship'||!e.alive||!e.npc||!pfIn(e)||!e.ai)continue;const T=e.ai.tgt&&pil.includes(e.ai.tgt)?e.ai.tgt:e.ai.hunt&&pil.includes(e.ai.hunt)?e.ai.hunt:null;
    if(T){e._pfCh=T;e._pfChT=W.t;continue}const C=e._pfCh;if(!C||W.t-e._pfChT>2)continue;e._pfCh=null;if(!pil.includes(C)||pfLOS(e,C))continue;
    if(e.ai.hunt===C)e.ai.hunt=null;if(['patrol','raider','pirate','strike','escort','screen'].includes(e.role))e.role='leave';
    if(C.isPlayer&&W===LW&&W.t-(W.pfLost||0)>6){W.pfLost=W.t;feed(`You lost the ${sideName(e.side)} ${e.role==='leave'?'patrol':'ship'} behind the terrain. Clean escape: no extra heat.`,'good')}}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(W&&PLANETS[W.sid]){pfFollowScan();pfLostTick();pfTgtFix();pfScanTick()}}catch(e){frameErr('planets',e)}return r},'439_planets');}
function pfTgtFix(){if(W!==LW||!W.player)return;const T=W.tgt;if(T&&T.ref&&T.ref.y!==undefined&&pfIn(T.ref)!==pfIn(W.player))W.tgt=T.kind==='pgate'?pfRingT():null}
// ---- autopilot: flies you through the planetary gate at a safe speed, and over the ground to the exit ring
{const o=apTarget;apTarget=function(){const T=o.apply(this,arguments),p=W&&W.player;if(!p||!T||!T.ref||T.ref.y===undefined)return T;if(pfIn(T.ref)!==pfIn(p))return pfRingT()||T;return T}}
function pfAuto(p,R,dt){const g=pfGeo(W.sid),mul=95/(p.st.maxSpd||200);
  if(!pfIn(p)){const n=g.n,ax=p.x-R.x,ay=p.y-R.y,az=p.z-R.z,al=ax*n.x+ay*n.y+az*n.z,lat=hyp(ax-n.x*al,ay-n.y*al,az-n.z*al);
    if(al<0&&al>-900&&lat<180){faceDir(p,n.x,n.y,n.z,dt);steer(p,R.x+n.x*500,R.y+n.y*500,R.z+n.z*500,dt,false,mul);p.thrusting=true;return true}
    const A={x:R.x-n.x*700,y:R.y-n.y*700,z:R.z-n.z*700},er=faceDir(p,A.x-p.x,A.y-p.y,A.z-p.z,dt);if(er<.7)steer(p,A.x,A.y,A.z,dt,true,1);else brake(p,dt*.4);p.thrusting=er<.7;return true}
  const A=g.sax,SR=g.sring,Z=pfSAx(g,p);
  if(Z.al<0&&Z.al>-900&&Z.lat<170){faceDir(p,A.x,A.y,A.z,dt);steer(p,SR.x+A.x*500,SR.y+A.y*500,SR.z+A.z*500,dt,false,mul);p.thrusting=true;return true}
  const Ax=SR.x-A.x*700,Ay=SR.y-A.y*700-PF.Y,Az=SR.z-A.z*700,lx=p.x,lz=p.z,ly=p.y-PF.Y,dh=hyp(Ax-lx,Az-lz);
  let hm=pfH(W.sid,lx,lz);const ux=(Ax-lx)/(dh||1),uz=(Az-lz)/(dh||1);for(let s2=200;s2<=1400;s2+=200)hm=Math.max(hm,pfH(W.sid,lx+ux*Math.min(s2,dh),lz+uz*Math.min(s2,dh)));
  const near=dh<700,ty=near?Math.max(hm+150,Ay):Math.max(hm+380,Math.min(ly,Ay)),tx=near?Ax:lx+ux*900,tz=near?Az:lz+uz*900;
  faceDir(p,tx-lx,ty-ly,tz-lz,dt);steer(p,tx,PF.Y+ty,tz,dt,near,near?.55:.85);p.thrusting=true;return true}
{const o=autopilot;autopilot=function(p,dt){const T=apTarget();if(T&&T.kind==='pgate'&&T.ref){W.tgt=T;W.apSet=T;return pfAuto(p,T.ref,dt)}return o.apply(this,arguments)}}
// ---- the Scan masker: a utility part that hides contraband from planetary gate scans (each grade lowers the gate's chance)
UTIL.smask={name:'Scan masker',desc:'Masks your hold from planetary gate scans: contraband reads clean unless the gate scanner beats it (about half the time at grade 1, less each grade).'};
PART.smask='pt_smask';PART_RC.smask={wire:2,coil:1};PART_COL.smask='#b48cff';ITEMS.pt_smask={name:UTIL.smask.name,recipe:PART_RC.smask,col:PART_COL.smask,part:'smask'};ITEM_ORDER.push('pt_smask');CRAFTABLE.push('pt_smask');try{BR_PLAIN.push('smask')}catch(e){}
{const o=partsSeed;partsSeed=function(){o.apply(this,arguments);const R=S.stations&&S.stations.wr;if(R&&R.owner==='pirate')inv.add(mkStock(R),'pt_smask',4)}}
// black-market work: a quiet buyer at a power's station wants scan maskers (make them, or buy them at Scrapheart, and bring them in)
{const o=fixerTick;fixerTick=function(){const r=o.apply(this,arguments);try{if(NET.cl||S.training||S.unb)return r;S.bm=S.bm||[];if(Math.random()<.06&&S.bm.filter(x=>x.mask&&!x.taken&&S.T<x.until).length<2){
    const ps=Object.keys(S.stations).filter(sid=>FAC_IDS.includes(S.stations[sid].owner)&&sid!=='wr');if(ps.length){const at=pick(ps),D=S.stations[at],rating=D.kind==='core'?'Severe':'Heavy';
      S.bm.push({id:S.nextId++,kind:'sell',mask:1,from:at,to:at,f:D.owner,buyer:D.owner,item:'pt_smask',n:ri(2,5),rating,unit:Math.round(baseValue('pt_smask')*(1.6+BMX.sellK[rating])),until:S.T+1500})}}}catch(e){console.error(e)}return r}}
// ---- the Landing kit works on the ground too: slow below the landing speed near the ground and press F
{const o=landCandidate;landCandidate=function(){const r=o.apply(this,arguments),p=W&&W.player;if(!p||!pfIn(p))return r;if(!pfSolid(W.sid))return null;if(loadOn()&&!fitHas(S.player,'land'))return null;
  if(S.player.docked||W.dead||p.landed||W.docking||W.bridge)return null;const a=pfAgl(p)-p.st.radius;return a<60?{a:{pfGround:1,id:-1},d:Math.max(0,a)}:null}}
{const o=landOn;landOn=function(a){if(!a||!a.pfGround)return o.apply(this,arguments);const p=W.player;apOn=false;if(hyp(p.vx,p.vy,p.vz)>LAND_SPD){flash(`Too fast to land. Slow below ${LAND_SPD} m/s.`,true);return false}
  qRot(p.q,0,0,1,_f);const n=pfNrm(W.sid,p.x,p.z);p.landed={pfg:1,aid:-1,nx:n[0],ny:n[1],nz:n[2],t:W.t,x:p.x,z:p.z,yaw:Math.atan2(_f.x,_f.z)};pfGroundPlace(p,p.landed);
  p.vx=p.vy=p.vz=0;p.wx=p.wy=p.wz=0;p.mining=null;p.thrusting=p.boosting=false;p.masked=true;p.shield=0;p.boot=0;unTargetPlayer(p);for(const m of W.missiles)if(m.tgt===p)m.tgt=null;if(W.lock){W.lock.p=0;W.lock.locked=false}
  if(NET.cl)netSend({t:'land',on:1});SFX.clunk();flash(`Landed. Systems down: you are off enemy sensors beyond ${MASK_NEAR} m. F to lift off.`);return true}}
function pfGroundPlace(p,L){const h=pfH(W.sid,L.x,L.z),n=pfNrm(W.sid,L.x,L.z);L.nx=n[0];L.ny=n[1];L.nz=n[2];const bl=shipBelly(p)+1.5;p.x=L.x+n[0]*bl;p.y=PF.Y+h+n[1]*bl;p.z=L.z+n[2]*bl;
  let fx=Math.sin(L.yaw),fz=Math.cos(L.yaw);const fd=fx*n[0]+fz*n[2];let Fx=fx-n[0]*fd,Fy=-n[1]*fd,Fz=fz-n[2]*fd;const l=hyp(Fx,Fy,Fz)||1;qLook(Fx/l,Fy/l,Fz/l,n[0],n[1],n[2],p.q)}
{const o=landedTick;landedTick=function(dt){const p=W.player,L=p&&p.landed;if(!L||!L.pfg)return o.apply(this,arguments);p.vx=p.vy=p.vz=0;p.shield=0;p.thrusting=p.boosting=false;p.mining=null;
  const si=steerInput();if(Math.abs(si.yaw)>.02)L.yaw-=si.yaw*p.st.turn*.5*dt;pfGroundPlace(p,L)}}
// ---- surface Lairs: built on the ground of any solid world, found only by a hostile scout within 2 km with line of sight
{const o=lairSpot;lairSpot=function(P){const p=W&&W.player;if(!p||!pfIn(p)||!pfSurf(W.sid))return o.apply(this,arguments);if(pfGas(W.sid))return{why:'A gas giant has no ground to hide a Lair in.'};if(lairHere())return{why:'You already have a Lair in this system.'};
  if(lairsOf(P).length>=LAIR_B.max)return{why:`You have ${LAIR_B.max} Lairs, the most one pilot can keep.`};if(pfAgl(p)>400)return{why:'Fly within 400 m of the ground to set down a surface Lair.'};
  const a={pfGround:1,x:p.x,z:p.z};if(!haveIn(LAIR_B.cost,[P.cargo]))return{why:`You need ${lackText(LAIR_B.cost,P.cargo)} in your hold.`,a};return{a}}}
{const o=lairMake;lairMake=function(P,a){if(!a||!a.pfGround)return o.apply(this,arguments);const force={};takeFrom(LAIR_B.cost,[P.cargo]);inv.addAll(force,LAIR_B.cost);
  const x=Math.round(a.x+rnd(-90,90)),z=Math.round(a.z+rnd(-90,90)),L={id:S.nextId++,pid:pkeyOf(P),sid:W.sid,x,y:Math.round(PF.Y+pfH(W.sid,x,z)+30),z,stash:{},fort:force,hull:LAIR_B.hull,seen:{},lvl:1,build:S.T+LAIR_B.build,surf:1};
  (S.lairs=S.lairs||[]).push(L);const msg=`⛏ Building your Lair in the ground of ${PLANETS[W.sid].name} (${LAIR_B.build} s). Only a hostile scout within ${fmt(PF.LAIR_SEE)} m with line of sight can find it.`;keyFeed(L.pid,msg,'good');return msg}}
{const o=lairWorldB;lairWorldB=function(dt){const sv=[];for(const L of S.lairs||[])if(L.surf&&L.sid===W.sid)sv.push([L,Object.assign({},L.seen)]);const r=o.apply(this,arguments);
  for(const[L,before]of sv)for(const f in L.seen)if(!before[f]){const ok=W.ents.some(e=>e.type==='ship'&&e.alive&&e.npc&&e.role==='scout'&&e.side===f&&pfIn(e)&&d3(e,L)<PF.LAIR_SEE&&pfLOS(e,L));if(!ok)delete L.seen[f]}return r}}
// ---- the camera stays above the ground
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{if(W&&pfSolid(W.sid)&&cam.y<PF.Y/2){const h=pfH(W.sid,cam.x,cam.z)+6;if(cam.y-PF.Y<h)cam.y=PF.Y+h}}catch(e){}return r}}
// ============================================================ drawing
let PT=null,PK=null,PKM=null;const PFV=new Float32Array(16);let PFVP=new Float32Array(16);
function pfGL(){if(PT)return;
  // (24 Nov: the user found the ground "really blurry" up close. Colour came only from the grid's corners, 125 m apart. The grid is
  // finer now (94 m) and the shader adds detail per pixel: three scales of grain (9 m, 60 m, 260 m) that fade out with distance before
  // they can shimmer, a bump from the 25 m grain so the light catches it, and rock showing on steep ground with a hard edge.)
  PT=program(`attribute vec3 aP;attribute vec3 aN;attribute vec4 aC;uniform mat4 uVP;uniform vec3 uRel;uniform float uFog;varying vec3 vN;varying vec4 vC;varying float vF;varying vec3 vV;varying vec3 vP;varying float vD;void main(){vec3 w=aP+uRel;vN=aN;vC=aC;vP=aP;float d=length(w);vD=d;vV=-w/(d+1e-3);vF=1.-exp(-d*uFog);gl_Position=uVP*vec4(w,1.);}`,
    `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uL,uSun,uAmb,uFogC,uRock;uniform float uDet;varying vec3 vN;varying vec4 vC;varying float vF;varying vec3 vV;varying vec3 vP;varying float vD;
float h2(vec2 p){p=mod(p,4096.);return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.25+vn(p*4.07+3.3)*.125+vn(p*8.11+1.7)*.0625;}
void main(){vec3 n0=normalize(vN),n=n0;vec3 c=vC.rgb;
  if(vC.a<.5&&uDet>0.){vec2 q=vP.xz;float f1=1.-clamp(vD/900.,0.,1.),f2=1.-clamp(vD/4500.,0.,1.),f3=1.-clamp(vD/14000.,0.,1.);
    float a=fb(q/9.),b=fb(q/60.),e=vn(q/260.);
    c*=1.+((a-.47)*.5*f1+(b-.47)*.42*f2+(e-.5)*.3*f3)*uDet;
    float sl=smoothstep(.3,.42,1.-n0.y);c=mix(c,uRock*(.82+a*.36),sl*.85*uDet);
    if(f2>0.){float s=1.8,gx=fb((q+vec2(s,0.))/25.)-fb((q-vec2(s,0.))/25.),gz=fb((q+vec2(0.,s))/25.)-fb((q-vec2(0.,s))/25.);n=normalize(n0+vec3(-gx,0.,-gz)*2.4*f2*uDet);}}
  float d=max(dot(n,uL),0.);c=c*(uAmb+uSun*d);if(vC.a>.5){vec3 h=normalize(uL+normalize(vV));c+=uSun*pow(max(dot(n,h),0.),70.)*.55;}gl_FragColor=vec4(mix(c,uFogC,clamp(vF,0.,1.)),1.);}`,['aP','aN','aC']);
  PK=program(`attribute vec3 aP;uniform mat4 uVP;varying vec3 vD;void main(){vD=aP;vec4 p=uVP*vec4(aP*800.,1.);gl_Position=p.xyww;}`,
    `precision mediump float;uniform vec3 uZen,uHor,uL,uSunC;uniform float uNight;varying vec3 vD;void main(){vec3 d=normalize(vD);float t=clamp(d.y,0.,1.);vec3 c=mix(uHor,uZen,pow(t,.55));if(d.y<0.)c=uHor*.82;float s=max(dot(d,uL),0.);c+=uSunC*(pow(s,900.)*4.+pow(s,10.)*.22*(1.-uNight));gl_FragColor=vec4(c,1.);}`,['aP']);
  const a=[],P=(t,p)=>[Math.sin(t)*Math.cos(p),Math.cos(t),Math.sin(t)*Math.sin(p)];for(let i=0;i<14;i++)for(let j=0;j<24;j++){const t1=i/14*Math.PI,t2=(i+1)/14*Math.PI,p1=j/24*TAU,p2=(j+1)/24*TAU;a.push(...P(t1,p1),...P(t1,p2),...P(t2,p2),...P(t1,p1),...P(t2,p2),...P(t2,p1))}
  PKM={buf:G.createBuffer(),n:a.length/3};G.bindBuffer(G.ARRAY_BUFFER,PKM.buf);G.bufferData(G.ARRAY_BUFFER,new Float32Array(a),G.STATIC_DRAW)}
function pfCol(ty,h,sl,w,x,z,s,sid){const nz=pfVN(x/300,z/300,s+50);let c;
  if(ty==='gas'){const L=pfLookOf(sid),b=Math.sin(z/1300+pfFbm(x/3000,z/3000,s+8,3)*4)*.5+.5;c=pfMix(scaleC(L.sp,.78),L.cloud,clamp(b*.6+(h+130)/520,0,1));return c}
  if(ty==='rock'){c=pfMix([.56,.37,.25],[.74,.55,.38],clamp(h/1500,0,1));if(sl>.4)c=pfMix(c,[.36,.24,.18],pfSm(.4,.75,sl));if(h<120)c=pfMix(c,[.46,.3,.21],.6)}
  else if(ty==='jungle'){c=pfMix([.12,.3,.12],[.3,.4,.18],clamp(h/1200,0,1));if(sl>.4)c=pfMix(c,[.34,.27,.18],pfSm(.4,.75,sl));if(h<60)c=[.18,.3,.26]}
  else if(ty==='ice'){c=pfMix([.68,.74,.83],[.86,.9,.95],clamp(h/900,0,1));if(sl>.3)c=pfMix(c,[.38,.46,.57],pfSm(.3,.7,sl));if(h<60)c=[.5,.6,.72]}
  else{if(w)c=pfMix([.07,.22,.38],[.12,.32,.48],nz);else{c=h<35?[.78,.72,.55]:pfMix([.24,.42,.22],[.48,.47,.42],clamp(h/900,0,1));if(sl>.4)c=pfMix(c,[.4,.38,.34],pfSm(.4,.75,sl))}}
  const v=.9+nz*.2;return[c[0]*v,c[1]*v,c[2]*v]}
function pfMesh(sid){if(PFM[sid])return PFM[sid];const g=pfGrid(sid),n=g.n1,H=g.h,ty=PLANETS[sid].type,vb=new Float32Array(n*n*10),ib=new Uint16Array(g.N*g.N*6),cl=g.cell;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,x=-PF.HALF+i*cl,z=-PF.HALF+j*cl,h=H[k],hx=(H[j*n+Math.min(n-1,i+1)]-H[j*n+Math.max(0,i-1)])/(2*cl),hz=(H[Math.min(n-1,j+1)*n+i]-H[Math.max(0,j-1)*n+i])/(2*cl),l=hyp(hx,1,hz),w=g.wet[k];
    const nx=w?0:-hx/l,ny=w?1:1/l,nz=w?0:-hz/l,c=pfCol(ty,h,1-ny,w,x,z,g.s,sid),o=k*10;vb[o]=x;vb[o+1]=h;vb[o+2]=z;vb[o+3]=nx;vb[o+4]=ny;vb[o+5]=nz;vb[o+6]=c[0];vb[o+7]=c[1];vb[o+8]=c[2];vb[o+9]=w?1:0}
  let q=0;for(let j=0;j<g.N;j++)for(let i=0;i<g.N;i++){const a=j*n+i,b=a+1,c=a+n,d=c+1;ib[q++]=a;ib[q++]=c;ib[q++]=b;ib[q++]=b;ib[q++]=c;ib[q++]=d}
  const M={vb:G.createBuffer(),ib:G.createBuffer(),n:ib.length};G.bindBuffer(G.ARRAY_BUFFER,M.vb);G.bufferData(G.ARRAY_BUFFER,vb,G.STATIC_DRAW);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,M.ib);G.bufferData(G.ELEMENT_ARRAY_BUFFER,ib,G.STATIC_DRAW);return PFM[sid]=M}
// a planet seen from space: a vast smooth lit sphere beyond the system's edge (100 km across, its surface about 19 km past the gate,
// so you can never reach it: the system's edge turns you back long before), with continents, ice, cloud or gas bands with continents, ice, cloud or gas bands (normals from the sphere itself)
// (24 Nov: the user found the globes blurry: a finer grid, 192 x 384, one more octave of detail, colours worked out once per
// grid point, and only the current system's globe kept in memory)
function pfPlanetMesh(sid){const key='pfpl'+sid;if(MESH[key])return MESH[key];for(const k in MESH)if(k.startsWith('pfpl')&&k!==key){try{G.deleteBuffer(MESH[k].buf);if(MESH[k].rings)G.deleteBuffer(MESH[k].rings.buf)}catch(e){}delete MESH[k]}
  const pl=PLANETS[sid],s=hashStr(sid+'globe')%100000,NL=192,NM=384;
  const col=v=>{const u=Math.atan2(v[2],v[0]),la=v[1],n=pfFbm(v[0]*2.2+3,v[2]*2.2+v[1]*1.7,s,6),n2=pfVN(v[0]*9+u,v[1]*9,s+3);
    if(pl.type==='gas'){const b=Math.sin(la*14+n*3)*.5+.5,h=pl.hue;return pfMix(scaleC(h,.7),[Math.min(1,h[0]*1.12),Math.min(1,h[1]*1.1),Math.min(1,h[2]*1.08)],b*.8+n2*.2)}
    if(Math.abs(la)>.88)return[.86,.88,.92];
    if(pl.type==='ocean'){if(n2>.8)return[.86,.88,.92];return n>.56?pfMix([.28,.42,.24],[.5,.46,.38],(n-.56)*3):pfMix([.06,.17,.38],[.1,.27,.5],n)}
    if(pl.type==='ice')return n>.6?[.5,.56,.66]:pfMix([.66,.72,.82],[.84,.88,.94],n);
    if(pl.type==='jungle'){if(n2>.84)return[.82,.84,.86];return n<.4?[.1,.24,.32]:pfMix([.12,.3,.12],[.3,.38,.18],(n-.4)*2)}
    return pfMix([.5,.3,.2],[.74,.56,.4],n)};
  const P=(t,p)=>[Math.sin(t)*Math.cos(p),Math.cos(t),Math.sin(t)*Math.sin(p)],PT=[],CT=[];
  for(let i=0;i<=NL;i++)for(let j=0;j<=NM;j++){const v=P(i/NL*Math.PI,j/NM*TAU);PT.push(v);CT.push(col(v))}
  const arr=new Float32Array(NL*NM*60);let o=0;const V=q=>{const v=PT[q],c=CT[q];arr[o++]=v[0];arr[o++]=v[1];arr[o++]=v[2];arr[o++]=v[0];arr[o++]=v[1];arr[o++]=v[2];arr[o++]=c[0];arr[o++]=c[1];arr[o++]=c[2];arr[o++]=0};
  for(let i=0;i<NL;i++)for(let j=0;j<NM;j++){const a=i*(NM+1)+j,b=a+1,e=a+NM+1,c=e+1;V(a);V(c);V(b);V(a);V(e);V(c)}
  const buf=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,buf);G.bufferData(G.ARRAY_BUFFER,arr,G.STATIC_DRAW);const M={buf,n:arr.length/10,mode:G.TRIANGLES};
  if(pl.type==='gas'&&pl.ring){const r=[],B=[[1.32,1.52,.62],[1.56,1.86,.9],[1.9,1.97,.5],[2.02,2.24,.75]],NS=180,h=pl.hue,v=(x,y,z,ny,c)=>r.push(x,y,z,0,ny,0,c[0],c[1],c[2],.08);
    for(const[a,b,k]of B){const c=pfMix(scaleC(h,k),[.9,.88,.84],.35);for(let i=0;i<NS;i++){const t1=i/NS*TAU,t2=(i+1)/NS*TAU,c1=Math.cos(t1),s1=Math.sin(t1),c2=Math.cos(t2),s2=Math.sin(t2);
      v(c1*a,0,s1*a,1,c);v(c2*b,0,s2*b,1,c);v(c2*a,0,s2*a,1,c);v(c1*a,0,s1*a,1,c);v(c1*b,0,s1*b,1,c);v(c2*b,0,s2*b,1,c);
      v(c1*a,0,s1*a,-1,c);v(c2*a,0,s2*a,-1,c);v(c2*b,0,s2*b,-1,c);v(c1*a,0,s1*a,-1,c);v(c2*b,0,s2*b,-1,c);v(c1*b,0,s1*b,-1,c)}}
    const ra=new Float32Array(r),rb=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,rb);G.bufferData(G.ARRAY_BUFFER,ra,G.STATIC_DRAW);M.rings={buf:rb,n:ra.length/10,mode:G.TRIANGLES}}
  return MESH[key]=M}
const PF_ROCK={rock:[.38,.25,.19],jungle:[.33,.27,.19],ice:[.42,.49,.6],ocean:[.42,.4,.36]};
const PF_GATE_TINT=[.78,.8,.84],PF_RQ=q0(),_pfq=q0(),_pfq2=q0(),PF_NOH=new Float32Array([0,1,0,1,0,1,0,1,0,1,0,1]);
function pfGateStation(fac){const key='pfgs'+fac;if(MESH[key])return MESH[key];const g=new GB(),H=[.4,.42,.46],D=[.2,.21,.24],L=[.56,.58,.61],K=[.11,.12,.14],fc=rgb(sideCol(fac)||'#8c91a5'),AM=[1,.78,.42],PI=Math.PI;
  const Q=a=>qAxis(0,0,1,a,q0()),P=(r,t,z)=>[Math.cos(t)*r,Math.sin(t)*r,z];
  // a curved slab: angles a0..a1, radii r1..r2, z0..z1; step is the arc of one facet, alt shades every other facet
  const sec=(a0,a1,r1,r2,z0,z1,col,em,alt,step)=>{g.T=null;const N=Math.max(1,Math.ceil((a1-a0)/(step||.06)-1e-6)),full=a1-a0>TAU-.001;for(let i=0;i<N;i++){const t0=a0+(a1-a0)*i/N,t1=a0+(a1-a0)*(i+1)/N,c=alt&&i%2?scaleC(col,alt):col,C=P((r1+r2)/2,(t0+t1)/2,(z0+z1)/2);
    g.quad(P(r1,t0,z1),P(r2,t0,z1),P(r2,t1,z1),P(r1,t1,z1),c,em,C);g.quad(P(r1,t0,z0),P(r1,t1,z0),P(r2,t1,z0),P(r2,t0,z0),c,em,C);
    g.quad(P(r2,t0,z0),P(r2,t1,z0),P(r2,t1,z1),P(r2,t0,z1),c,em,C);g.quad(P(r1,t0,z0),P(r1,t0,z1),P(r1,t1,z1),P(r1,t1,z0),c,em,C);
    if(!full&&i===0)g.quad(P(r1,t0,z0),P(r2,t0,z0),P(r2,t0,z1),P(r1,t0,z1),c,em,C);if(!full&&i===N-1)g.quad(P(r1,t1,z0),P(r2,t1,z0),P(r2,t1,z1),P(r1,t1,z1),c,em,C)}};
  // sym: a slab mirrored about the ring's plane; dec: a thin plate on both faces of such a slab; wall: a plate on both halves between two heights
  const sym=(a0,a1,r1,r2,h,col,em,alt)=>sec(a0,a1,r1,r2,-h,h,col,em,alt);
  const dec=(a0,a1,r1,r2,h,t,col,em,step)=>{sec(a0,a1,r1,r2,h,h+t,col,em,0,step);sec(a0,a1,r1,r2,-h-t,-h,col,em,0,step)};
  const wall=(a0,a1,r1,r2,z0,z1,col,em)=>{sec(a0,a1,r1,r2,z0,z1,col,em,0,.09);sec(a0,a1,r1,r2,-z1,-z0,col,em,0,.09)};
  // blk: a box at radius r and angle a (rl along the radius, tw across it, zd along the axis), off shifts it sideways
  const blk=(r,a,z,rl,tw,zd,col,em,off)=>{const o=off||0;g.set(Math.cos(a)*r-Math.sin(a)*o,Math.sin(a)*r+Math.cos(a)*o,z,Q(a)).box(rl,tw,zd,col,em||0)};
  const beam=(p,q,w,col)=>{const dx=q[0]-p[0],dy=q[1]-p[1];g.set((p[0]+q[0])/2,(p[1]+q[1])/2,p[2],Q(Math.atan2(dy,dx))).box(Math.hypot(dx,dy),w,w,col,0)};
  // the inner rail round the gate, the broad outer deck with its hull plates, the owner's stripe and the rim lights
  sym(0,TAU,446,468,9,D,0,.9);sym(0,TAU,700,792,12,H,0,.93);sym(0,TAU,792,800,7,fc,.2);
  for(let k=0;k<36;k++){const a=k*TAU/36;dec(a+.025,a+.15,710+(k%2)*8,782-(k%3)*10,12,2,k%3===1?D:L,0,.09);if(k%3===0)blk(803,a+.087,0,6,14,8,AM,.95)}
  const W2=.78,R=[448,496,544,592,640,700],Hh=[14,30,48,68,90];
  for(let s2=0;s2<2;s2++){const c=s2*PI;
    // a stadium hangar section: five tiers stepping up outward, a shoulder down to the deck
    for(let i=0;i<5;i++){const r1=R[i],r2=R[i+1],h=Hh[i],lo=i?Hh[i-1]:0;sym(c-W2,c+W2,r1,r2,h,i%2?L:H,0,.94);
      // seating rows on the tread, bay openings in the riser facing the gate (dark recesses, some lit), ribs between the bays
      dec(c-W2+.04,c+W2-.04,r1+(r2-r1)*.42,r1+(r2-r1)*.56,h,1.5,D,0,.09);dec(c-W2+.04,c+W2-.04,r2-9,r2-4,h,1.5,K,0,.09);
      const nb=7+i,bw=(2*W2-.1)/nb;for(let b=0;b<nb;b++){const b0=c-W2+.05+b*bw;if(i){wall(b0+bw*.12,b0+bw*.88,r1-4,r1,lo+3,h-3,K,0);if((b+i)%3!==1)wall(b0+bw*.2,b0+bw*.8,r1-5.5,r1-4,lo+5,lo+5+(h-lo)*.3,AM,.9)}
        if(b)blk((r1+r2)/2,b0,0,r2-r1-2,7,2*h+5,i%2?H:D)}}
    sym(c-W2,c+W2,700,742,40,H,0,.94);dec(c-W2+.03,c+W2-.03,676,688,90,2,fc,.18,.09);dec(c-W2+.05,c+W2-.05,650,664,90,1.5,D,0,.09);dec(c-W2+.05,c+W2-.05,712,730,40,1.5,D,0,.09);
    for(let b=0;b<9;b++){const a=c+(b-4)*.17;blk(743,a,0,5,44,52,K);blk(745,a,0,3,30,26,AM,.9)}
    for(const e of[-1,1]){const a=c+e*W2;
      // the end buttress of the section, a dark cap along its top, a tower on the inner rim and a lit mast
      blk(597,a,0,294,36,196,L);blk(597,a,0,270,14,202,D);blk(752,a,0,40,50,96,H);blk(474,a,0,40,46,224,H);blk(474,a,0,22,24,236,D);
      for(const zs of[-1,1]){blk(474,a,zs*119,10,10,4,AM,1);blk(690,a,zs*101,14,14,4,AM,1);blk(560,a,zs*101,10,10,3,AM,.9)}}}
  for(let s2=0;s2<2;s2++){const a0=s2*PI+W2+.03,a1=(s2+1)*PI-W2-.03,am=(a0+a1)/2,n=10;
    // the truss arc between the sections: a mid rail, posts and a zigzag of braces from the inner rail to the deck
    sym(a0,a1,578,590,5,D);
    for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n;beam(P(460,a,0),P(706,a,0),9,D);if(k<n){const b=a0+(a1-a0)*(k+1)/n;beam(P(k%2?704:462,a,0),P(k%2?462:704,b,0),12,L)}}
    // a service block on the deck at the middle of the arc, with a control tower, and a small dock on the inner rail
    sym(am-.21,am+.21,690,776,28,L,0,.93);sym(am-.14,am+.14,700,756,44,H,0,.93);dec(am-.12,am+.12,712,744,44,2,D,0,.09);dec(am-.2,am+.2,762,772,28,2,fc,.18,.09);
    for(let b=-2;b<=2;b++){blk(688,am+b*.075,0,4,34,36,K);blk(686.5,am+b*.075,0,2,22,16,AM,.9)}
    blk(728,am,0,26,30,170,D);blk(728,am,0,14,16,200,H);sym(am-.1,am+.1,446,486,20,H,0,.93);blk(470,am,0,20,22,110,D);
    for(const zs of[-1,1]){blk(728,am,zs*101,8,8,4,AM,1);blk(470,am,zs*56,8,8,4,AM,1)}}
  for(const[a,Rt]of[[.44,992],[-.44,992],[PI+.44,992],[PI-.44,992],[PI/2+.36,930],[PI/2-.36,930],[-PI/2+.36,930],[-PI/2-.36,930],[PI/2,880],[-PI/2,880]]){
    // a radial docking spine: a root block on the rim, the boom, two cross arms carrying pods with lit noses, and a tip light
    blk(812,a,0,44,30,20,H);blk(840,a,0,20,18,14,D);blk((796+Rt)/2,a,0,Rt-796,9,9,L);blk(Rt-44,a,0,8,92,8,D);blk(Rt-100,a,0,7,50,7,D);
    for(const o of[-40,-15,15,40]){blk(Rt-40,a,0,34,11,11,H,0,o);blk(Rt-21,a,0,5,6,6,AM,1,o)}
    for(const o of[-22,22]){blk(Rt-98,a,0,26,10,10,H,0,o);blk(Rt-83,a,0,4,5,5,AM,1,o)}
    blk(Rt+3,a,0,8,8,8,AM,1)}
  return MESH[key]=g.upload()}
// the surface sky (called from draw3D in place of space's sky and stars): returns false off a surface
function pfSky(){if(!W||!pfSurf(W.sid)||!(cam.y<PF.Y/2))return false;pfGL();const pl=PLANETS[W.sid],T=pfLookOf(W.sid),D=pfDay(W.sid),k=D.k,dusk=clamp(1-Math.abs(D.y)*3.2,0,1)*(D.y>-.2?1:0);
  let hor=pfMix(PF_NIGHT.hor,T.hor,k),zen=pfMix(PF_NIGHT.zen,T.zen,k);hor=pfMix(hor,[.95,.56,.34],dusk*.45);
  const moon={x:-.42,y:.72,z:.33},night=k<.5,L=night?moon:{x:D.x,y:Math.max(D.y,.02),z:D.z},sunC=night?scaleC(PF_NIGHT.moon,(1-k)*.8):scaleC(pfMix(T.sun,[1,.66,.42],dusk*.6),k);
  W.pfLook={hor,zen,L,sunC,amb:pfMix(PF_NIGHT.amb,T.amb,k),fog:T.fog,night:1-k};
  if(pl.type==='gas'){const dp=pfH(W.sid,cam.x,cam.z)-(cam.y-PF.Y);if(dp>0){const q=clamp(dp/250,0,1),fc=scaleC(T.cloud,.35+.6*k);hor=pfMix(hor,fc,q);zen=pfMix(zen,fc,q);W.pfLook.hor=hor;W.pfLook.fog=T.fog*(1+q*40)}}
  SCN.sun={x:L.x,y:L.y,z:L.z};SCN.sunCol=night?scaleC(PF_NIGHT.moon,.55):sunC;SCN.amb=W.pfLook.amb;
  for(let i=0;i<16;i++)PFV[i]=V[i];PFV[12]=PFV[13]=PFV[14]=0;PFVP=mMul(PFVP,Pm,PFV)||PFVP;
  G.useProgram(PK.p);G.uniformMatrix4fv(PK.u.uVP,false,PFVP);G.uniform3fv(PK.u.uZen,zen);G.uniform3fv(PK.u.uHor,hor);G.uniform3f(PK.u.uL,D.x,D.y,D.z);G.uniform3fv(PK.u.uSunC,D.y>-.05?scaleC(T.sun,1):[0,0,0]);G.uniform1f(PK.u.uNight,1-k);
  G.bindBuffer(G.ARRAY_BUFFER,PKM.buf);attribs([3],3);G.drawArrays(G.TRIANGLES,0,PKM.n);
  if(k<.5&&!(pl.type==='gas'&&pfH(W.sid,cam.x,cam.z)>cam.y-PF.Y)){G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.useProgram(PP.p);G.uniformMatrix4fv(PP.u.uVP,false,VP);G.uniform3f(PP.u.uOff,cam.x,cam.y,cam.z);G.uniform1f(PP.u.uPx,DPR*1.4);G.bindBuffer(G.ARRAY_BUFFER,GEN.stars.buf);attribs([3,4,1],8);G.drawArrays(G.POINTS,0,GEN.stars.n);G.disable(G.BLEND)}
  return true}
// the ground, the exit ring overhead, and from space the planet and its gate (called from draw3D once depth is on)
function pfScene(){if(!W)return;const pl=PLANETS[W.sid];if(!pl)return;pfGL();const g=pfGeo(W.sid);
  if(pfSurf(W.sid)&&cam.y<PF.Y/2){const M=pfMesh(W.sid),Lk=W.pfLook;if(!Lk)return;G.useProgram(PT.p);G.uniformMatrix4fv(PT.u.uVP,false,PFVP);G.uniform3f(PT.u.uRel,-cam.x,PF.Y-cam.y,-cam.z);G.uniform1f(PT.u.uFog,Lk.fog);
    G.uniform3f(PT.u.uL,Lk.L.x,Lk.L.y,Lk.L.z);G.uniform3fv(PT.u.uSun,Lk.night>.5?scaleC(PF_NIGHT.moon,.45):Lk.sunC);G.uniform3fv(PT.u.uAmb,Lk.amb);G.uniform3fv(PT.u.uFogC,Lk.hor);{const ty=PLANETS[W.sid].type,R=PF_ROCK[ty]||[.4,.38,.34];G.uniform3fv(PT.u.uRock,R);G.uniform1f(PT.u.uDet,ty==='gas'?0:1)}
    G.bindBuffer(G.ARRAY_BUFFER,M.vb);attribs([3,3,4],10);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,M.ib);G.drawElements(G.TRIANGLES,M.n,G.UNSIGNED_SHORT,0);
    useMesh();const k=PF.RR/110;const A=g.sax;qLook(A.x,A.y,A.z,0,1,0,PF_RQ);qMul(PF_RQ,qAxis(0,0,1,W.t*.1,_pfq2),_pfq);mModel(MM,0,PF.Y+PF.RING,0,_pfq,k,k,k);drawMesh(GEN.gate,MM,PF_GATE_TINT);return}
  if(cam.y<PF.Y/2)return;useMesh();const R=g.R;mModel(MM,g.c.x,g.c.y,g.c.z,q0(),R,R,R);{const PMm=pfPlanetMesh(W.sid);drawMesh(PMm,MM,ONE3,ZERO3);if(PMm.rings){const n=g.n,ux=-n.x*n.y,uy=1-n.y*n.y,uz=-n.z*n.y,ul=hyp(ux,uy,uz)||1,ca=.42,sa=.91,Y={x:-n.x*ca+ux/ul*sa,y:-n.y*ca+uy/ul*sa,z:-n.z*ca+uz/ul*sa},Xl=hyp(Y.z,Y.x)||1,X={x:Y.z/Xl,y:0,z:-Y.x/Xl},Z={x:X.y*Y.z-X.z*Y.y,y:X.z*Y.x-X.x*Y.z,z:X.x*Y.y-X.y*Y.x};qFromBasis(X,Y,Z,_pfq);qNorm(_pfq);mModel(MM,g.c.x,g.c.y,g.c.z,_pfq,R,R,R);drawMesh(PMm.rings,MM)}
    // the atmosphere: a rim of light round the limb, drawn with the shield shader on a sphere a little larger than the planet
    try{const A=R*1.012,hc=pfLookOf(W.sid).hor;G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);useShieldFx();mModel(MM,g.c.x,g.c.y,g.c.z,q0(),A,A,A);
      G.uniformMatrix4fv(PSH.u.uM,false,MM);G.uniform3f(PSH.u.uS,A,A,A);G.uniform3fv(PSH.u.uC,scaleC(hc,.28));G.uniform1f(PSH.u.uR,1);G.uniform1f(PSH.u.uA,0);G.uniform4fv(PSH.u['uH[0]'],PF_NOH);
      const m=GEN.shield;G.bindBuffer(G.ARRAY_BUFFER,m.buf);attribs([3,3,4],10);G.drawArrays(m.mode,0,m.n)}finally{G.disable(G.BLEND);G.depthMask(true);useMesh()}}
  if(g.ring&&inView(g.ring.x,g.ring.y,g.ring.z,1000)){const k=PF.RR/110,n=g.n;qLook(n.x,n.y,n.z,0,1,0,PF_RQ);qMul(PF_RQ,qAxis(0,0,1,W.t*.08,_pfq2),_pfq);mModel(MM,g.ring.x,g.ring.y,g.ring.z,_pfq,k,k,k);drawMesh(GEN.gate,MM,PF_GATE_TINT);mModel(MM,g.ring.x,g.ring.y,g.ring.z,PF_RQ,1,1,1);drawMesh(pfGateStation(pfGateOwner(W.sid)||'neutral'),MM)}}
{const o=draw3D;draw3D=function(){const sv={sun:SCN.sun,sunCol:SCN.sunCol,amb:SCN.amb};try{return o.apply(this,arguments)}finally{SCN.sun=sv.sun;SCN.sunCol=sv.sunCol;SCN.amb=sv.amb}}}
// ---- HUD: altitude, pull-up warning, the gate's speed band and where the ring is
// the gate transit seen from the cockpit: down, a flash then plasma and streaks of cloud rushing past, fading to sky;
// up, streaks of air thinning to a dark sky and the first stars
function pfTransitFx(c){const F=W&&W.pfFx;if(!F)return;const a=W.t-F.t0,D=1.3;   // (24 Nov: was 2.6 s; the user found it lingered after the ring)
  if(a>D){W.pfFx=null;return}const k=1-a/D,cx=VW/2,cy=VH/2,Rr=Math.hypot(VW,VH)*.62,now=performance.now()/1000;c.save();
  if(a<.15){c.fillStyle=`rgba(255,244,225,${(1-a/.15)*.9})`;c.fillRect(0,0,VW,VH)}
  const hot=F.down&&!F.gas,col=hot?[255,150,70]:F.down?[230,236,245]:[170,200,255];
  const g=c.createRadialGradient(cx,cy,Rr*.25,cx,cy,Rr);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(1,`rgba(${col},${(hot?.6:.4)*k})`);c.fillStyle=g;c.fillRect(0,0,VW,VH);
  c.lineCap='round';for(let i=0;i<140;i++){const an=pfHash(i,5,77)*TAU,sd=pfHash(i,9,31),u=(sd+now*(1.1+k*1.8))%1,r0=Rr*u*u,len=Rr*(.05+.3*k)*u,wh=i%3===0;
    c.strokeStyle=wh?`rgba(255,250,240,${.55*k})`:`rgba(${col},${.5*k})`;c.lineWidth=1+u*3*k;c.beginPath();c.moveTo(cx+Math.cos(an)*r0,cy+Math.sin(an)*r0);c.lineTo(cx+Math.cos(an)*(r0+len),cy+Math.sin(an)*(r0+len));c.stroke()}
  c.font='800 22px "Big Shoulders Display",sans-serif';c.textAlign='center';c.fillStyle=`rgba(236,228,207,${Math.min(1,k*1.6)})`;const pl=PLANETS[W.sid];
  c.fillText(F.down?(F.gas?`ENTERING ${pl.name.toUpperCase()} · UPPER ATMOSPHERE`:`ATMOSPHERIC ENTRY · ${pl.name.toUpperCase()}`):`CLEAR OF ${pl.name.toUpperCase()} · ${DEF[W.sid].name.toUpperCase()}`,cx,cy-150);c.restore()}
function pfBandHud(c,sp,y){const p=W.player,ok=pfBandOk(sp,p),x=VW/2,top=Math.round(p.st.maxSpd||0);c.fillStyle='rgba(5,7,13,.62)';c.fillRect(x-170,y-24,340,30);c.font='600 12px "Saira Semi Condensed",sans-serif';c.textAlign='center';
  const BRd=typeof pfBroodGate==='function'&&pfBroodGate(W.sid),Sc=W.pfScan,bad=!BRd&&Sc&&Sc.deny;c.fillStyle=BRd||bad?'#f07a6a':ok?'#7ad9a7':'#f0b24a';c.fillText(BRd?`BROOD GATE · NO SCAN · ${Math.round(sp)} m/s`:bad?`GATE SCAN · FAILED · FIGHTERS ON YOU · ${Math.round(sp)} m/s`:ok?`GATE SCAN · CLEARED · ${Math.round(sp)} m/s`:`GATE CONTROL · SLOW DOWN · ${Math.round(sp)} m/s, top speed ${top}`,x,y-5)}
function pfRingMark(c,R,label){const P=proj(R.x,R.y,R.z);if(P.behind)return;const r=clamp(PF.RR*VH/(P.d*1.2),8,60);c.strokeStyle='rgba(240,178,74,.75)';c.lineWidth=1.5;c.beginPath();c.arc(P.x,P.y,r,0,TAU);c.stroke();
  c.font='600 12px "Saira Semi Condensed",sans-serif';c.textAlign='center';c.fillStyle='rgba(240,178,74,.95)';c.fillText(`${label} · ${P.d>1000?(P.d/1000).toFixed(1)+' km':Math.round(P.d)+' m'}`,P.x,P.y-r-6)}
function pfHud(){const c=octx,p=W&&W.player;if(!p||!W||S.player.docked||W.dead||W.bridge)return;const pl=PLANETS[W.sid];if(!pl)return;const g=pfGeo(W.sid);c.save();
  if(pfIn(p)&&pfGas(W.sid)){const a=pfAgl(p),x=VW/2+150,y=VH/2-6;c.font='600 13px "JetBrains Mono",monospace';c.textAlign='left';c.fillStyle=a<-PF.PRESS?'#ff5d4f':'rgba(236,228,207,.9)';
    c.fillText(a>=0?`ALT ${fmt(Math.round(a))} m above cloud tops`:`CLOUD DECK ${fmt(Math.round(-a))} m deep`,x,y);c.fillStyle='rgba(140,145,165,.95)';c.fillText(`${p.vy>=0?'▲':'▼'} ${Math.abs(Math.round(p.vy))} m/s`,x,y+17);if(a<-PF.PRESS)c.fillText('PRESSURE · hull failing',x,y+34);
    pfRingMark(c,g.sring,'EXIT RING');const d=d3(p,g.sring);if(d<1800&&pfSAx(g,p).al<0)pfBandHud(c,hyp(p.vx,p.vy,p.vz),VH/2-118)}
  else if(pfIn(p)&&pfSurf(W.sid)){const agl=pfAgl(p),vy=p.vy,x=VW/2+150,y=VH/2-6;c.font='600 13px "JetBrains Mono",monospace';c.textAlign='left';c.fillStyle=agl<120?'#ff5d4f':'rgba(236,228,207,.85)';
    c.fillText(`ALT ${fmt(Math.max(0,Math.round(agl)))} m`,x,y);c.fillStyle='rgba(140,145,165,.95)';c.fillText(`${vy>=0?'▲':'▼'} ${Math.abs(Math.round(vy))} m/s`,x,y+17);if(agl<150&&!p.landed)c.fillText(agl<60?'LOW · below radar ridges':'LOW',x,y+34);
    if(!p.landed&&agl<170&&vy<-25&&agl/(-vy)<3.5){c.font='800 28px "Big Shoulders Display",sans-serif';c.textAlign='center';c.fillStyle=`rgba(255,93,79,${.6+.4*Math.sin(W.t*12)})`;c.fillText('PULL UP',VW/2,VH/2-74)}
    pfRingMark(c,g.sring,'EXIT RING');const d=d3(p,g.sring);if(d<1800&&pfSAx(g,p).al<0)pfBandHud(c,hyp(p.vx,p.vy,p.vz),VH/2-118)}
  else if(g.ring){const d=d3(p,g.ring);if(d<14000&&!(W.tgt&&W.tgt.ref===g.ring))pfRingMark(c,g.ring,`PLANETARY GATE · ${pl.name.toUpperCase()}`);const n=g.n,al=(p.x-g.ring.x)*n.x+(p.y-g.ring.y)*n.y+(p.z-g.ring.z)*n.z;if(d<2600&&al<0)pfBandHud(c,hyp(p.vx,p.vy,p.vz),VH/2-118)}
  c.restore()}
// on a surface, space's gates, station, outpost, comets and pilots across the shield are left off the markers and radar
function pfHideSpace(fn){const p=W&&W.player;if(!p||!pfSurf(W.sid)||!pfIn(p))return fn();const sid=W.sid,sec=S.sectors[sid],g0=GATES[sid],se=W.stationEnt,oe=W.outpostEnt,a0=sec.ast,pn=[];
  for(const e of W.ents)if(e.pname&&!pfIn(e)){pn.push([e,e.pname]);e.pname=undefined}
  GATES[sid]=[];W.stationEnt=null;W.outpostEnt=null;sec.ast=[];
  try{return fn()}finally{GATES[sid]=g0;W.stationEnt=se;W.outpostEnt=oe;sec.ast=a0;for(const[e,n]of pn)e.pname=n}}
function pfShade(){const c=octx,p=W&&W.player;if(!p||!pfSurf(W.sid)||!pfIn(p)||S.player.docked)return;const k=W.pfLook?1-.55*W.pfLook.night:1;
  let g=c.createLinearGradient(0,0,0,210);g.addColorStop(0,`rgba(5,7,13,${.5*k})`);g.addColorStop(1,'rgba(5,7,13,0)');c.fillStyle=g;c.fillRect(0,0,VW,210);
  g=c.createLinearGradient(0,VH-300,0,VH);g.addColorStop(0,'rgba(5,7,13,0)');g.addColorStop(1,`rgba(5,7,13,${.55*k})`);c.fillStyle=g;c.fillRect(0,VH-300,VW,300)}
{const o=drawOverlay;drawOverlay=function(){const r=pfHideSpace(()=>o.apply(this,arguments));try{pfShade();pfHud();pfTransitFx(octx)}catch(e){frameErr('planet HUD',e)}return r}}
{const o=drawRadar;drawRadar=function(){return pfHideSpace(()=>o.apply(this,arguments))}}
{HUD_H.on(null,o=>function(){const r=pfHideSpace(()=>o.apply(this,arguments));try{pfHudText()}catch(e){frameErr('planet HUD text',e)}return r},'439_planets');}
function pfHudText(){try{$('hud').classList.toggle('pfs',!!(W&&W.player&&!S.player.docked&&pfSurf(W.sid)&&pfIn(W.player)))}catch(e){}if(!W||!W.player||S.player.docked)return;const pl=PLANETS[W.sid];if(!pl)return;const p=W.player,g=pfGeo(W.sid),on=pfIn(p)&&pfSurf(W.sid);
  if(on){$('hSub').textContent=`${pl.type==='gas'?'Upper atmosphere of':'Surface of'} ${pl.name} · ${PF_TYPE[pl.type]} · ${pfClock(W.sid)}`;const pr=$('hPrompt');if(pr&&/asteroid/.test(pr.innerHTML))pr.innerHTML=pr.innerHTML.replace('on this asteroid','here').replace('on the asteroid','on the ground')}
  if(W.tgt&&W.tgt.kind==='pgate'){const R=W.tgt.ref,d=Math.round(d3(p,R)),sp=Math.round(hyp(p.vx,p.vy,p.vz));
    $('hTgt').innerHTML=`<div class="tp"><div class="tn">${on?'Exit ring':'Planetary gate'}</div><div class="ts">${on?`Back to ${esc(DEF[W.sid].name)} · fly up through it`:`To ${pl.type==='gas'?'the upper atmosphere':'the surface'} of ${esc(pl.name)}, ${PF_TYPE[pl.type]}`}</div><div class="row">Range<b>${fmt(d)} m</b></div><div class="row">Your speed<b style="color:${pfBandOk(sp)?'var(--ok)':'var(--amber)'}">${sp} m/s</b></div><div class="ts">Gate control clears ships below top speed · ${kb('autopilot')} autopilot flies you through</div></div>`}}
// ---- the galaxy map: a planet beside each system that has one
{const o=drawMap;drawMap=function(){const r=o.apply(this,arguments);try{const w=mcv.clientWidth,h=mcv.clientHeight,c=mctx;c.save();for(const sid in PLANETS){if(!DEF[sid])continue;const[x,y]=mapXY(DEF[sid],w,h),pl=PLANETS[sid],col=pfLookOf(sid).sp,X=x+15,Y=y-13;
    c.fillStyle=`rgb(${col.map(v=>Math.round(v*255)).join(',')})`;c.beginPath();c.arc(X,Y,4.5,0,TAU);c.fill();c.strokeStyle='rgba(5,7,13,.9)';c.lineWidth=1;c.stroke();if(pl.type==='gas'){c.strokeStyle='rgba(236,228,207,.7)';c.beginPath();c.ellipse(X,Y,8,2.4,-.3,0,TAU);c.stroke()}}c.restore()}catch(e){}return r}}
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{const pl=PLANETS[mapSel],el=$('mapSide');if(pl&&el){const t=`${esc(pl.name)} · ${PF_TYPE[pl.type]}${pl.type==='gas'?' · gate to the upper atmosphere':' · planetary gate open'}`,nt=el.querySelector('.mpmin .note')||el.querySelector('.note'),kv=el.querySelector('.kv');if(!nt&&kv)kv.insertAdjacentHTML('beforeend',`<span>Planet</span><b>${t}</b>`);else if(nt)nt.insertAdjacentHTML('afterend',`<div class="note" style="margin:0 0 8px">Planet: <b style="color:var(--ivory)">${t}</b></div>`)}}catch(e){}return r}}
// the hover readout under the altimeter
{const o=pfHud;pfHud=function(){const r=o.apply(this,arguments);try{const p=W&&W.player;if(p&&p.pfHover&&pfIn(p)&&!S.player.docked&&!W.dead){const c=octx;c.save();c.font='600 12px "Saira Semi Condensed",sans-serif';c.textAlign='left';c.fillStyle='#8fd3ff';
  c.fillText(`HOVER · ${p.vy>=0?'▲':'▼'} ${Math.abs(Math.round(p.vy))} m/s · W up · S down · X wing flight`,VW/2+150,VH/2+56);c.restore()}}catch(e){}return r}}
// W while landed on a planet lifts off too (wrapped last, outside the surface landing's own tick)
{const o=landedTick;landedTick=function(dt){const p=W.player;if(p&&p.landed&&p.landed.pfg&&keys.KeyW&&W.t-(p.landed.t||0)>.6){liftOff();return}return o.apply(this,arguments)}}
