//@src persist/2057_outlawgate.js
// ==== A wanted outlaw that jumps out is gone from the system (Matt, 23 Dec 2026: "Alex took a warrant job for Vesna Kroll he
// appeared to jump systems then teleported back into the system we were in and killed Alex."; persistent test copy only)
// An outlaw's place (C.sector) moved only on its spree's timetable (922_outlaws.js, olwTick). When its ship broke off and jumped
// through a gate (150 s with nobody to shoot, a wing cut down to two, a cautious leader's or a skittish pilot's break-off), the
// timetable still had it prowling here, so the next strategic tick made it a new ship, whole, with a full wing, 1.5 to 3.5 km from
// the pilots. Now the ship and the record agree:
//   * the gate a ship leaves by is the way its outlaw goes: broken off, it runs for home gate by gate and does not turn to fight;
//     on its timetable, it takes the gate of its next leg, and the timetable waits until the ship has jumped, docked or died;
//   * it keeps its damage and its losses (C.hurt: hull, shield, wingmen left) from system to system until it is home;
//   * home, it docks at the station that harbours it (or its hulk) instead of jumping away, and it sets out from there;
//   * at another station of its sponsor's it can shelter: it stays in for OLG.hide s, then moves on;
//   * it no longer runs from a fight it is winning ("Target of warrant keeps running when Alex gets close", Matt, the same day). It
//     went for a warrant holder only for 300 s after its ship was made; a pilot who came later and stood neutral with its flag was
//     nobody to it, and after 150 s it left. Now it turns on a warrant holder (a Cutthroat or Duelist: any pilot) within OLG.near,
//     even on its way to a gate, and its timetable waits for the fight. Losing its wing, or its sponsor's cautious leader, no longer
//     sends it home: only its own pilot trait breaks it off (a Turncoat below 60% hull);
//   * pilots in the system are told where it jumped, so a hunter can follow.
const OLG={near:5000,hide:300,shT:60,lifeMax:100,hopRun:20};
function olgRec(e){return e&&e.type==='ship'&&(e.outId||e.outW)&&!NET.cl&&S&&S.outl?olwById(e.outId||e.outW):null}
function olgOut(C){return!!C&&C.st!=='dead'&&C.st!=='caught'}
function olgHome(C){C.st='home';C.run=null;C.hurt=null;C.hideT=0;C.sector=olwHome(C);C.next=S.T+rnd(OUT.rest[0],OUT.rest[1])}
function olgNote(C,x){C.hurt={h:clamp(x.e.hull/(x.e.st.hull||1),.02,1),s:clamp((x.e.shield||0)/(x.e.st.sCap||1),0,1),w:C.wN==null?9:C.wN,T:S.T}}
function olgLeaving(e){return e.role==='leave'||e.role==='flee'}
// the system its ship makes for: the next leg on the timetable (olGo), else one jump toward home
function olgTo(C,e){const sid=W.sid;if(C.sector!==sid)return C.sector;const r=C.run;if(e.olGo&&r&&r.path[r.leg]===sid&&r.path[r.leg+1])return r.path[r.leg+1];const h=olwHome(C);return h===sid?null:trPath(sid,h)[1]||null}
function olgGate(e){const C=olgRec(e);if(!olgOut(C))return null;const to=olgTo(C,e);return to?(GATES[W.sid]||[]).find(g=>g.to===to&&!S.gateDown[gateKey(W.sid,to)])||null:null}
{const o=nearestGate;nearestGate=function(e){return olgGate(e)||o.apply(this,arguments)}}
{const o=fleeGate;fleeGate=function(e){return olgGate(e)||o.apply(this,arguments)}}
// once it runs, it runs: a ship a pilot has fought turned back on any pilot within HF.near m (1289_hitflip.js), so a broken-off
// outlaw circled the pilots instead of making for the gate
{const o=hfTarget;hfTarget=function(e){if(e&&(e.outId||e.outW)&&olgLeaving(e))return null;return o.apply(this,arguments)}}
// leaving on the timetable, not breaking off
{const o=olwLeave;olwLeave=function(C){const x=olwEnt(C);if(x)for(const m of x.w.ents)if(m.alive&&(m===x.e||m.outW===C.id)&&!olgLeaving(m))m.olGo=1;return o.apply(this,arguments)}}
// whom it goes for: the nearest pilot in flight holding its warrant (a Cutthroat or a Duelist: any pilot its flag would let it hit)
function olgMark(C,w,e){const any=olwTr(C).hunt;let b=null,bd=OLG.near;for(const P of allPilots()){if(!P||P.docked||P.sector!==w.sid)continue;const k=pkeyOf(P);if(!(C.hunt||{})[k]&&!(any&&(!C.marq||P.sworn!==C.marq)))continue;
  const p=pilotEntIn(w,k);if(!p||!p.alive||p.landed||(p.isPlayer&&w.dead)||inW(w,()=>mHid(p,e)))continue;const d=d3(p,e);if(d<bd){bd=d;b=p}}return b}
// go for them: the whole wing, back from the way to the gate too, unless it has broken off
function olgFight(C,x){if(olgLeaving(x.e)&&!x.e.olGo)return false;const T=olgMark(C,x.w,x.e);if(!T)return false;const role=olwSide(C)==='pirate'?'pirate':'raider';
  for(const m of x.w.ents)if(m.alive&&m.ai&&(m===x.e||m.outW===C.id)){if(olgLeaving(m)){if(!m.olGo)continue;m.role=role;m.olGo=0;m.gj=null}m.ai.hunt=T;m.ai.huntUntil=x.w.t+30}return true}
// a wing cut down to two is not a reason to run (08_world.js groupsUpdate), nor is its sponsor's leader's caution (106_leaders.js)
{const o=groupsUpdate;groupsUpdate=function(){const L=[];if(!NET.cl)for(const id in W.groups){const g=W.groups[id];if(g.members.some(m=>m.outId||m.outW)){L.push([g,g.n0]);g.n0=0}}try{return o.apply(this,arguments)}finally{for(const[g,n]of L)g.n0=n}}}
let OLG_TH=false;
{const o=leadP;leadP=function(){const p=o.apply(this,arguments);return OLG_TH&&p&&p.breakoff?Object.assign({},p,{breakoff:0}):p}}
// before the timetable runs: note the damage, and hold it while the ship is still in the system
{const o=olwTick;olwTick=function(){if(olwOn()&&!NET.cl&&S.outl)for(const C of olwLive())try{const x=olwEnt(C),r=C.run;
    if(C.st==='home'){C.hurt=null;continue}
    if(!x||!r||x.w.sid!==C.sector)continue;olgNote(C,x);
    if(!r.run&&olgFight(C,x)){if(r.k==='prowl')r.until=Math.max(r.until,S.T+20);else r.next=Math.max(r.next,S.T+20);continue}
    if(r.k!=='prowl'&&S.T>=r.next&&(r.k==='home'||r.leg<r.path.length-1)){if(!olgLeaving(x.e))olwLeave(C);r.next=S.T+1}}catch(e){console.error(e)}
  return o.apply(this,arguments)}}
// its ship has left the system: through a gate, or in at a dock
function olgGone(C,e){const sid=W.sid,h=olwHome(C),gated=!!(e.gj&&e.gj.t>=GATE_HOLD),to=gated?e.gj.g.to:null,r=C.run;olgNote(C,{e,w:W});
  if(!gated){if(sid===h)olgHome(C);else{C.hideT=S.T+OLG.hide;C.run={k:'home',path:trPath(sid,h),leg:0,next:C.hideT}}return}
  olwSeen(C,sid,true);C.sector=to;
  if(e.olGo&&r&&r.path[r.leg]===sid&&r.path[r.leg+1]===to){r.leg++;r.next=S.T+(r.run?OLG.hopRun:OUT.hop)}
  else C.run={k:'home',run:1,path:[sid].concat(trPath(to,h)),leg:1,next:S.T+OLG.hopRun};
  const hp=Math.round(C.hurt.h*100);for(const P of allPilots())if(P&&!P.docked&&P.sector===sid)keyFeed(pkeyOf(P),`☠ ${olwLabel(C)} has jumped out to ${DEF[to].name}${hp<100?`, hull at ${hp}%`:''}.`,(C.hunt||{})[pkeyOf(P)]?'warn':'info')}
{const o=despawn;despawn=function(e){let C=null;try{C=e&&e.alive&&e.outId&&!e.outW&&!e.killed?olgRec(e):null;if(C&&(!olgOut(C)||C.st!=='out'||C.sector!==W.sid))C=null}catch(x){}
  if(C)try{olgGone(C,e)}catch(x){console.error(x)}return o.apply(this,arguments)}}
// the next ship: not while it shelters; with the hull, shield and wing it left with; from its own dock when it sets out
{const o=olwLiveSpawn;olwLiveSpawn=function(C){if((C.hideT||0)>S.T)return null;return o.apply(this,arguments)}}
// (wingmen left: those not shot down, whichever of them jumped first)
{const o=killShip;killShip=function(e){try{if(e&&e.outW&&!NET.cl){const C=olgRec(e);if(C&&C.wN>0)C.wN--;if(C&&C.hurt&&C.wN!=null)C.hurt.w=Math.min(C.hurt.w,C.wN)}}catch(x){}return o.apply(this,arguments)}}
let OLG_W=null;
{const o=olwTr;olwTr=function(){const t=o.apply(this,arguments);return OLG_W==null?t:Object.assign({},t,{wing:Math.min(t.wing|0,OLG_W)})}}
{const o=olwWing;olwWing=function(C,arrive){const H=C.hurt,r=C.run;OLG_W=H?H.w:null;let g;try{g=o.apply(this,arguments)}finally{OLG_W=null}if(!g)return g;C.wN=g.members.length-1;
  try{const e=g.members[0];if(H){e.hull=e.st.hull*H.h;e.shield=e.st.sCap*Math.min(1,H.s+(S.T-H.T)/OLG.shT)}
    const D=!arrive&&W.sid===olwHome(C)&&olgDock(C);if(D){const q=rdir(),R=D.r+160;g.members.forEach((m,i)=>{m.x=D.x+q.x*R+i*45;m.y=D.y+q.y*60+i*12;m.z=D.z+q.z*R;faceInstant(m,q.x||1,0,q.z)})}
    if(r&&r.run)for(const m of g.members){m.role='leave';m.olGo=1;m.ai.hunt=null;m.ai.tgt=null}}catch(x){console.error(x)}return g}}
// home: the station that harbours it, or its hulk
function olgDock(C){if(C.lair)return C.lair.sid===W.sid?{x:C.lair.x,y:C.lair.y,z:C.lair.z,r:C.lair.R}:null;const T=W.stationEnt;return T&&C.home&&C.home.sid===W.sid?{x:T.x,y:T.y,z:T.z,r:(T.st&&T.st.radius)||170}:null}
{const o=npcThink;npcThink=function(e,dt){const C=e&&e.alive&&(e.outId||e.outW)?olgRec(e):null;if(!olgOut(C)||e.role==='drone')return o.apply(this,arguments);
  if(e.outId&&!e.outW&&(e.olgT||0)<=W.t){e.olgT=W.t+1;const r=C.run;if(C.st==='out'&&r&&!r.run&&C.sector===W.sid)olgFight(C,{e,w:W})}
  // its own trait's break-off (343_ptraits.js), which a ship already fighting a pilot never reached (1289_hitflip.js)
  if(!olgLeaving(e)||e.olGo){const P=ptP(e);if(P&&P.brk&&!P.stay&&e.hull<e.st.hull*P.brk&&(e.ai.tgt||W.t-(e.lastHit||-99)<10)){e.role='leave';e.olGo=0;e.ai.tgt=null;e.ai.hunt=null}}
  // on its spree it stays as long as its timetable says, whoever is or isn't there to shoot
  if(!olgLeaving(e))e.life=Math.min(e.life,OLG.lifeMax);
  else if(W.sid===olwHome(C)&&(C.sector===W.sid)&&!jamDark(e)&&!(e.olGo&&C.run&&C.run.k==='out')){const D=olgDock(C);if(D){e.ai.t-=dt;e.life+=dt;e.mining=null;e.gj=null;e.boosting=e.role==='flee';steer(e,D.x,D.y,D.z,dt,true,1.2);faceTo(e,D,dt);
    if(d3(e,D)<D.r+90)despawn(e);return}}
  OLG_TH=true;try{return o.apply(this,arguments)}finally{OLG_TH=false}}}
