// ==== Any ship turns hostile on your third hit, and you can lock it (Matt, 12 Dec 2026: "If I fire on an hit a ship like 3 times it
// should turn hostile. I need to be able to lock those targets. 1 or 2 hits could be a mistake." / "Not just powers any ship.";
// persistent test copy only)
// A contractor's guns hit any power's ship and any independent pilot (hostAt, 100_expansion.js). Until now the first hit on a power's
// ship already cost standing and set a minute of aggro with that power (standHit, 02b_standing.js), and on the galaxy server that
// aggro lived only on the server: its ships fought back, but a guest's own screen never knew, so lockable() refused the target
// ("Target a hostile first"). An independent never turned hostile at all, and another company's crews could not be hit.
// Now, per ship and per pilot, for a power's or the Compact's ship, an independent pilot, or another company's crew ship:
//   * hits 1 and 2 cost nothing (no standing, no aggro, the ship doesn't fight back) and the shooter is warned; a hit counts once
//     per HF.gap s (a burst or a laser sweep is one hit), and the count is forgotten HF.forget s after the last one;
//   * the 3rd hit (or destroying the ship first) is an attack: that ship turns hostile to the shooter (lockable, fights back) until
//     HF.foeT s after the last hit. For a power's ship, the first two hits' damage and every hit after also go to standing as
//     before, and the power's ships fight back for STAND.aggro s, refreshed by each hit. Independents and crews cost no standing;
//   * a pilot already hostile to that power (aggro running, standing Hostile) is not counted: every hit counts as before.
// Another human pilot's ship, your own ships and the Brood/Unbound (always hostile) are left as they were.
// The server sends each guest its aggro (seconds left per power) and the ids of the ships hostile to it, when they change and every
// HF.sync ms, so the guest's targeting, lock ring and missiles agree with the server. That also fixes the other aggro sources
// for guests (running from customs, a refused tribute, a planetfall gate launch).
// (Matt, 23 Dec 2026: "after firing ola missile or hitting one more than once it should turn hostile no matter who it is") the
// 2nd hit now, and any missile launched at it (2066_keeplock.js); the 1st is still forgiven
const HF={need:2,gap:.75,forget:20,foeT:90,sync:1000};
let HF_MUTE=0,HF_CUR=null,HF_SKIP=0;
function hfOn(){return!!S&&!S.unb&&!S.training}
function hfKey(k){return!k||isMe(k)?'me':k}
// the pilot key of a pilot's own ship entity ('me' for the host's own), or null
function hfPilotKey(e){return!e?null:e.isPlayer?'me':e.rp?e.rp:null}
// whose company crew ship this is ('me' for the host's own), or null
function hfCrewOwner(e){try{if(!e||e.side!=='player')return null;if(e.crewR!=null){const R=S.stations&&S.stations[e.crewR];return R?hfKey(R.pid||'me'):null}
  if(e.crRun!=null){const r=crRunOf(e.crRun);return r?hfKey(r.pid||'me'):null}}catch(err){}return null}
// what kind of ship the counting covers: 'pow' (a power's or the Compact's), 'ind' (an independent pilot), 'co' (another company's crew)
function hfKind(e,k){if(!e||e.type!=='ship'||e.isPlayer||e.rp||e.role==='drone'||e.outId||e.outW)return null;if(e.indId)return'ind';
  if(STAND_POW.includes(e.side))return'pow';const o=hfCrewOwner(e);return o&&o!==hfKey(k)&&!pvpMates(o==='me'?NET.me||'me':o,isMe(k)?NET.me||'me':k)?'co':null}
function hfSay(k,P,t){try{if(P===S.player||isMe(k))flash(t,true);else if(NET.host)netMsg(k,'flash',t,true)}catch(e){}}
function hfShipName(e,kind){try{if(kind==='ind')return`independent pilot${e.pname?' ('+e.pname+')':''}`;if(kind==='co')return`company crew ship${e.pname?' ('+e.pname+')':''}`;
  return`${FACTIONS[e.side]?FACTIONS[e.side].short:sideName(e.side)} ${killNoun(e)}`}catch(err){return'ship'}}
// is ship e hostile to the pilot with key k (by the hits it took)
function hfFoe(e,k){const F=e&&e.hfFoe;if(!F||!k)return false;const t=F[hfKey(k)];return!!t&&t>S.T}
// standHit is muted while a pilot's first hits on a ship are being forgiven
{const o=standHit;standHit=function(){if(HF_MUTE)return;return o.apply(this,arguments)}}
{const o=dmgRec;dmgRec=function(e,src,at,d){if(HF_SKIP)return o.apply(this,arguments);
  let k=null,P=null,kind=null;try{if(hfOn()&&!NET.cl&&d>0&&e){k=at&&at.gk?at.gk:at&&at.src&&at.src.rp?at.src.rp:src==='player'?'me':null;P=k?xPilotOfKey(k):null;kind=P?hfKind(e,k):null;
    if(kind==='pow'&&(P.sworn||pilotHostile(P,e.side)))kind=null}}catch(err){kind=null}
  if(!kind)return o.apply(this,arguments);
  const K=hfKey(k),M=e.hfN||(e.hfN={});let R=M[K];if(R&&S.T-R.t>HF.forget)R=null;if(!R)R=M[K]={n:0,t:-99,dmg:0,on:hfFoe(e,k)?1:0};
  if(R.on){R.t=S.T;(e.hfFoe||(e.hfFoe={}))[K]=S.T+HF.foeT;const r=o.apply(this,arguments);hfPush(k,P);return r}
  if(S.T-R.t>=HF.gap){R.n++;R.t=S.T}
  let r;HF_MUTE++;try{r=o.apply(this,arguments)}finally{HF_MUTE--}R.dmg+=d;
  if(R.n>=HF.need||e.hull<=0||!e.alive){R.on=1;const pend=R.dmg;R.dmg=0;(e.hfFoe||(e.hfFoe={}))[K]=S.T+HF.foeT;
    if(kind==='pow')standHit(P,e.side,pend,e.role==='trader'||e.role==='hauler'?'convoy':'ship');
    if(e.alive&&e.hull>0)hfSay(k,P,kind==='pow'?`⚠ You attacked a ${hfShipName(e,kind)}: ${FACTIONS[e.side]?FACTIONS[e.side].short:sideName(e.side)}'s ships fight back, and it costs standing.`:`⚠ You attacked an ${hfShipName(e,kind)}: it fights back.`.replace('an company','a company'));
    hfPush(k,P,true)}
  else hfSay(k,P,`Careful: you hit ${kind==='pow'?'a ':kind==='ind'?'an ':'a '}${hfShipName(e,kind)} (${R.n} of ${HF.need}). ${R.n>=HF.need-1?'One more hit':`${HF.need-R.n} more hits`} and it turns hostile.`);
  return r}}
// a contractor's (or any pilot's) guns hit another company's crew ships; never your own
{const o=hostAt;hostAt=function(side,src,e){try{if(hfOn()&&src&&e&&e.type==='ship'){const sk=hfPilotKey(src);
  if(sk&&hfKind(e,sk)==='co')return true;
  if(src.hfFoe){const tk=hfPilotKey(e);if(tk&&hfFoe(src,tk))return true}}}catch(err){}return o.apply(this,arguments)}}
// a ship provoked by a pilot sees that pilot as hostile while it thinks (targeting, threat checks)
// and turns on that pilot when it is near: independents, crews and traders have their own flight that never fights, so a provoked
// ship within HF.near m of a pilot it is hostile to fights that pilot first (its weapons, as any AI ship fights)
HF.near=3500;
function hfTarget(e){let b=null,bd=HF.near;for(const x of W.ents){if(x.type!=='ship'||!x.alive||!(x.isPlayer||x.rp))continue;if(x.isPlayer&&(S.player.docked||W.dead))continue;if(!hfFoe(e,hfPilotKey(x)))continue;const d=d3(x,e);if(d<bd){bd=d;b=x}}return b}
{const o=npcThink;npcThink=function(e,dt){const c=HF_CUR;HF_CUR=e&&e.hfFoe?e:null;try{if(HF_CUR&&!NET.cl&&e.role!=='limpet'&&e.role!=='frigate'&&!jamDark(e)){const t=hfTarget(e);
  if(t){const ai=e.ai;ai.t-=dt;e.life+=dt;e.mining=null;e.thrusting=false;ai.tgt=t;fight(e,t,dt);return}}return o.apply(this,arguments)}finally{HF_CUR=c}}}
{const o=hostE;hostE=function(a,e){try{if(HF_CUR&&e&&e!==HF_CUR){const tk=hfPilotKey(e);if(tk&&hfFoe(HF_CUR,tk))return true}}catch(err){}return o.apply(this,arguments)}}
// its guns hit that pilot: an NPC's rounds only test hostility by side (shotsUpdate), so its rounds at a pilot it was provoked by
// are tested here first
{const o=shotsUpdate;shotsUpdate=function(dt){try{if(hfOn()&&!NET.cl&&W&&W.shots&&W.shots.length){let tg=null;
  for(const b of W.shots){const s=b.src;if(!s||!s.hfFoe||s.isPlayer||s.rp||b.ttl<=0)continue;if(!tg){tg=[];for(const x of W.ents)if(x.type==='ship'&&x.alive&&(x.isPlayer||x.rp)&&!(x.isPlayer&&(S.player.docked||W.dead)))tg.push(x)}
    const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt,nz=b.z+b.vz*dt;for(const p of tg){if(!hfFoe(s,hfPilotKey(p))||hostE(b.side,p))continue;
      if(segHit(b.x,b.y,b.z,nx,ny,nz,p,p.st.radius*1.15+5)){damageShip(p,b.dmg,b.side,b,b.cap?'capital':'kinetic');b.ttl=0;break}}}}}catch(err){console.error(err)}return o.apply(this,arguments)}}
// a ship of no power (an independent: fac 'neutral') had never fired before; it fires in the Compact's freeport colours, drawn as
// Halcyon's rounds (fire() reads a faction's shot style)
{const o=fire;fire=function(e){if(e&&!e.isPlayer&&e.side!=='pirate'&&e.fac&&!FAC(e.fac)){const f=e.fac;e.fac='halcyon';try{return o.apply(this,arguments)}finally{e.fac=f}}return o.apply(this,arguments)}}
// lock and the T list: a ship hostile to you by its hits
function hfMineFoe(e){if(!e||e.type!=='ship'||!e.alive)return false;if(NET.cl)return!!(W&&W.hfFoeIds&&W.hfFoeIds.has(String(e.id)));return hfFoe(e,'me')}
{const o=lockable;lockable=function(t){const r=o.apply(this,arguments);try{if(!r&&t&&t.kind==='ship'&&validTgt(t)&&hfMineFoe(t.ref))return t.ref}catch(err){}return r}}
{const o=hostileList;hostileList=function(){const r=o.apply(this,arguments);try{const p=W.player;let add=false;for(const e of W.ents)if(!e.isPlayer&&!r.includes(e)&&hfMineFoe(e)&&seenShip(e)){r.push(e);add=true}
  if(add&&p)r.sort((a,b)=>d3(a,p)-d3(b,p))}catch(err){}return r}}
// server: a guest's aggro (seconds left per power) and the ships hostile to it in its system
function hfAggroOf(P){const a={};for(const f in(P&&P.aggro)||{}){const s=P.aggro[f]-S.T;if(s>0)a[f]=Math.ceil(s)}return a}
function hfFoesOf(pid){const P=S.pilots&&S.pilots[pid],w=P&&WORLDS[P.sector],ids=[];if(w)for(const e of w.ents)if(e.alive&&e.hfFoe&&hfFoe(e,pid))ids.push(String(e.id));return ids}
function hfMsg(pid){const P=S.pilots[pid];return{t:'hfag',a:hfAggroOf(P),f:hfFoesOf(pid)}}
function hfPush(k,P,now){try{if(!NET.host||!P||P===S.player||isMe(k))return;const pid=Object.keys(S.pilots||{}).find(x=>S.pilots[x]===P);if(!pid)return;
  const t=performance.now();if(!now&&P._hfSent&&t-P._hfSent<HF.sync/2)return;P._hfSent=t;const c=readyCl().find(x=>x.pid===pid);if(c)send(c.L,hfMsg(pid))}catch(e){console.error(e)}}
WORLD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(NET.host&&S&&S.pilots){const t=performance.now();if(!HF.at||t-HF.at>=HF.sync){HF.at=t;
  for(const c of readyCl()){const P=S.pilots[c.pid];if(!P)continue;const m=hfMsg(c.pid),key=Object.keys(m.a).join(',')+'|'+m.f.join(',');if(key==='|'&&!P._hfLast)continue;P._hfLast=key==='|'?'':key;send(c.L,m)}}}}catch(e){console.error(e)}return r},'1289_hitflip');
// guest: take the server's aggro and hostile ships as they stand
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='hfag'){try{const P=S&&S.player;if(P){const A={};for(const f in m.a||{})if(STAND_POW.includes(f)||f==='pirate')A[f]=S.T+(+m.a[f]||0);P.aggro=A}
  if(W)W.hfFoeIds=new Set((m.f||[]).map(String))}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
