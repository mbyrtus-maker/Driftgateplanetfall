//@src persist/1595_nestdef.js
// Brood nests defend themselves and call for help (Matt, 14 Dec 2026: "Brood nests should probably call for help and also have some
// defense of their own"). Persistent galaxy copy only; runs on the host (the galaxy server).
//  - Defence: a live nest spits a glob of acid at the nearest pilot's ship (a guest's, or the host's own) within NDF.R of it, every
//    NDF.cd seconds while it has a clear line to the ship over the ground, aimed ahead of the ship at the glob's own speed. It is an ordinary Brood shot (W.shots), so the ground stops it,
//    and it is slow enough to dodge.
//  - Call for help: when a nest loses health (to any shot, missile or torpedo), it screams. Up to NDF.n Brood warships already in
//    that system (combat roles, not on another call) turn on the pilot nearest the nest and hunt them for NDF.hunt seconds from when they reach them; they fly
//    down through the planet's gate (439_planets.js steer; flown there by this file while the pilot is out of their sight). One scream per planet every NDF.callCd seconds. No ship
//    is made: if no Brood warship is in the system, nobody comes (the economy rule; Matt chose real ships).
// Nothing is made or moved: the ledger is untouched.
const NDF={R:1300,cd:2.2,spd:520,dmg:22,ttl:3.2,n:4,hunt:75,callCd:40,reach:2600,max:210};
const NDF_S={};
function ndfOf(sid){return NDF_S[sid]||(NDF_S[sid]={nh:{},cd:{},callT:-1e9,ans:[]})}
// the pilots' ships in this world: guests' (MP.rp) and the host's own while it flies here
function ndfPilots(){const out=[];for(const e of W.ents)if(e&&e.type==='ship'&&e.alive&&(e.rp||e.isPlayer)&&pfIn(e)){if(e.isPlayer&&(S.player.docked||W.dead))continue;out.push(e)}return out}
function ndfNearest(L,n,R,los){let b=null,bd=R;const M={x:n.x,y:n.y+16,z:n.z};for(const e of L){const d=d3(e,n);if(d<bd&&(!los||pfLOS(M,e))){bd=d;b=e}}return b}
function ndfSpit(n,T){const sx=n.x,sy=n.y+16,sz=n.z,dx0=T.x-sx,dy0=T.y-sy,dz0=T.z-sz,tt=hyp(dx0,dy0,dz0)/NDF.spd;
  const ax=T.x+(T.vx||0)*tt-sx,ay=T.y+(T.vy||0)*tt-sy,az=T.z+(T.vz||0)*tt-sz,l=hyp(ax,ay,az)||1;
  W.shots.push({x:sx,y:sy,z:sz,vx:ax/l*NDF.spd,vy:ay/l*NDF.spd,vz:az/l*NDF.spd,dmg:NDF.dmg,side:'brood',src:n,ttl:NDF.ttl,col:'#9be35a',nest:1});
  try{if(!MUTE&&fxSpark)fxSpark({x:sx,y:sy,z:sz},'#9be35a',4)}catch(e){}}
function ndfCall(sid,st,att,n){st.callT=S.T;const busy=new Set(st.ans.filter(a=>a.e.alive&&a.until>W.t).map(a=>a.e));
  const C=W.ents.filter(e=>e&&e.type==='ship'&&e.alive&&e.npc&&e.side==='brood'&&!busy.has(e)&&e.ai&&['patrol','raider','strike','escort','screen'].includes(e.role)&&e.role!=='limpet').sort((a,b)=>d3(a,att)-d3(b,att)).slice(0,NDF.n);
  for(const e of C){st.ans.push({e,att,until:W.t+NDF.hunt,end:W.t+NDF.max});e.ai.tgt=att;e.ai.hunt=att;e.ai.huntUntil=W.t+NDF.hunt}
  const who=att.rp||(att.isPlayer?'me':null),pl=PLANETS[sid].name;
  if(who){const msg=C.length?`☣ A Brood nest on ${pl} screams: ${C.length} Brood ship${C.length>1?'s':''} in the system answer${C.length>1?'':'s'} and come for you.`:`☣ A Brood nest on ${pl} screams, but no Brood ship is in the system to answer.`;try{keyFeed(who,msg,C.length?'bad':'warn')}catch(e){}}
  return C.length}
function ndfStep(dt){const sid=W.sid,w=S.pw&&S.pw[sid];if(!w||!(w.creep>0)||!PLANETS[sid])return;const st=ndfOf(sid),L=ntList(sid);
  // answering ships keep their quarry (the AI would drop a target more than 5 km off)
  st.ans=st.ans.filter(a=>a.e.alive&&W.ents.includes(a.e)&&a.att.alive&&W.ents.includes(a.att)&&a.until>W.t);
  for(const a of st.ans){
    // the hunt's NDF.hunt seconds run once the ship has reached its quarry (NDF.max in all): the flight down through the gate takes most of a minute
    if(!a.met){if(pfIn(a.e)===pfIn(a.att)&&d3(a.e,a.att)<NDF.reach)a.met=1;a.until=Math.min(a.end,W.t+NDF.hunt)}
    // the nest keeps calling: hills, low flight, night and storms don't hide the pilot from the ships it called (a cloak still does)
    const id=pfIdOf(a.att);pfMark(a.e,a.att);(a.e._wxs||(a.e._wxs={}))[id]=W.t;
    a.e._ndf=a.until;a.e._ndfAtt=a.att;a.e.ai.tgt=a.att;a.e.ai.t=Math.max(a.e.ai.t||0,.5);a.e.ai.hunt=a.att;a.e.ai.huntUntil=a.until}
  if(!L.length)return;const P=ndfPilots(),nh=w.nh||{};let hurt=null;
  for(const n of L){const h=nh[n.i]==null?CRP.nestHp:nh[n.i],was=st.nh[n.i];st.nh[n.i]=h;if(was!=null&&h<was-.01&&!hurt)hurt=n;
    if(!P.length)continue;st.cd[n.i]=(st.cd[n.i]||0)-dt;if(st.cd[n.i]>0)continue;const T=ndfNearest(P,n,NDF.R,true);if(!T)continue;st.cd[n.i]=NDF.cd*(.85+Math.random()*.3);ndfSpit(n,T)}
  if(hurt&&S.T-st.callT>=NDF.callCd){const att=ndfNearest(P,hurt,3000);if(att)ndfCall(sid,st,att,hurt)}}
// an answering ship pulls out of a dive before the ground: the lower it is over the ground ahead, the slower it may sink
function ndfPull(e,dt){if(!pfIn(e)||!pfSolid(W.sid))return;let g=-1e9;for(const s of[0,.8,1.6,2.4])g=Math.max(g,pfH(W.sid,e.x+e.vx*s,e.z+e.vz*s));
  const v=clamp((g+60+e.st.radius-(e.y-PF.Y))*.9,-400,220);if(e.vy<v)e.vy=Math.min(v,e.vy+1200*dt)}
// An answering ship on the other side of the planet's gate from its quarry flies there through the ring (the normal AI drops a quarry it
// can't see, and a pilot on the surface is hidden from space); on the same side it goes straight for its quarry. (Matt, 25 Dec 2026:
// "they did not attack me they just sat for 30 seconds nad disappeared") Before, a ship that came out of the ring 5 to 7 km from the
// pilot was handed back to the normal AI, which couldn't see that far over the hills: it dropped the pilot, went back to its patrol
// in space through the same ring, was sent down again, and so on round the gate until the hunt ran out.
{const o=npcThink;npcThink=function(e,dt){try{const t=e&&e._ndfAtt;if(t&&e.npc&&e._ndf>W.t&&t.alive&&W.ents.includes(t)&&PLANETS[W.sid]&&!NET.cl&&!jamDark(e)){
  if(pfIn(t)!==pfIn(e)){e.ai.t-=dt;e.mining=null;steer(e,t.x,t.y,t.z,dt,false,1.2);const v=hyp(e.vx,e.vy,e.vz);if(v>5)faceDir(e,e.vx,e.vy,e.vz,dt);e.thrusting=true;return}
  if(!mHid(t,e)){e.ai.t-=dt;e.life+=dt;e.mining=null;e.boosting=false;e.ai.tgt=t;
    // far off it flies in over the hills (the AI's own ground avoidance looks only 1.6 s ahead); in gun reach it fights
    if(d3(t,e)>1500){const up=pfIn(e)?260:0;steer(e,t.x,t.y+up,t.z,dt,false,1.2);const v=hyp(e.vx,e.vy,e.vz);if(v>5)faceDir(e,e.vx,e.vy,e.vz,dt);e.thrusting=true}else fight(e,t,dt);ndfPull(e,dt);return}}}catch(err){console.error(err)}return o.apply(this,arguments)}}
{const o=shotsUpdate;shotsUpdate=function(dt){try{if(S&&S.glen==='persist'&&!NET.cl&&W&&PLANETS[W.sid])ndfStep(dt)}catch(e){console.error(e)}return o.apply(this,arguments)}}
