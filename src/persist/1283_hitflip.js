// ==== A power's ship turns hostile on your third hit, and you can lock it (Matt, 12 Dec 2026: "If I fire on an hit a ship like 3
// times it should turn hostile. I need to be able to lock those targets. 1 or 2 hits could be a mistake."; persistent test copy only)
// A contractor's guns hit any power's ship (hostAt, 100_expansion.js). Until now the first hit already cost standing and set a minute
// of aggro with that power (standHit, 02b_standing.js), and on the galaxy server that aggro lived only on the server: the server's
// ships fought back, but a guest's own screen never knew, so lockable() refused the target ("Target a hostile first").
// Now, per ship and per pilot:
//   * hits 1 and 2 cost nothing (no standing, no aggro) and the shooter is warned; a hit counts once per HF.gap s (a burst or a
//     laser sweep is one hit), and the count is forgotten HF.forget s after the last one;
//   * the 3rd hit (or destroying the ship first) is an attack: the first two hits' damage and every hit after go to standing as
//     before, and the power's ships fight back for STAND.aggro s, refreshed by each hit: the ship is hostile and lockable;
//   * a pilot already hostile to that power (aggro running, standing Hostile) is not counted: every hit counts as before.
// The server sends each guest its aggro (seconds left per power) when it changes and every HF.sync ms, so the guest's targeting,
// lock ring and missiles see the same hostility as the server's ships. That also fixes the other aggro sources for guests
// (running from customs, a refused tribute, a planetfall gate launch).
const HF={need:3,gap:.75,forget:20,sync:1000};
let HF_MUTE=0;
function hfOn(){return!!S&&!S.unb&&!S.training}
function hfSay(k,P,t){try{if(P===S.player||isMe(k))flash(t,true);else if(NET.host)netMsg(k,'flash',t,true)}catch(e){}}
function hfShipName(e){try{return`${FACTIONS[e.side]?FACTIONS[e.side].short:sideName(e.side)} ${killNoun(e)}`}catch(err){return'ship'}}
// standHit is muted while a pilot's first hits on a ship are being forgiven
{const o=standHit;standHit=function(){if(HF_MUTE)return;return o.apply(this,arguments)}}
{const o=dmgRec;dmgRec=function(e,src,at,d){
  let k=null,P=null;try{if(hfOn()&&!NET.cl&&d>0&&e&&!e.isPlayer&&!e.rp&&STAND_POW.includes(e.side)){k=at&&at.gk?at.gk:at&&at.src&&at.src.rp?at.src.rp:src==='player'?'me':null;P=k?xPilotOfKey(k):null;
    if(P&&(P.sworn||pilotHostile(P,e.side)))P=null}}catch(err){P=null}
  if(!P)return o.apply(this,arguments);
  const M=e.hfN||(e.hfN={});let R=M[k];if(R&&S.T-R.t>HF.forget)R=null;if(!R)R=M[k]={n:0,t:-99,dmg:0,on:0};
  if(R.on){R.t=S.T;const r=o.apply(this,arguments);hfPush(k,P);return r}
  if(S.T-R.t>=HF.gap){R.n++;R.t=S.T}
  let r;HF_MUTE++;try{r=o.apply(this,arguments)}finally{HF_MUTE--}R.dmg+=d;
  if(R.n>=HF.need||e.hull<=0||!e.alive){R.on=1;const pend=R.dmg;R.dmg=0;
    standHit(P,e.side,pend,e.role==='trader'||e.role==='hauler'?'convoy':'ship');
    if(e.alive&&e.hull>0)hfSay(k,P,`⚠ You attacked a ${hfShipName(e)}: ${FACTIONS[e.side]?FACTIONS[e.side].short:sideName(e.side)}'s ships fight back, and it costs standing.`);
    hfPush(k,P,true)}
  else hfSay(k,P,`Careful: you hit a ${hfShipName(e)} (${R.n} of ${HF.need}). ${R.n>=HF.need-1?'One more hit':'A third hit'} and it turns hostile.`);
  return r}}
// server: a guest's aggro, as seconds left per power
function hfAggroOf(P){const a={};for(const f in(P&&P.aggro)||{}){const s=P.aggro[f]-S.T;if(s>0)a[f]=Math.ceil(s)}return a}
function hfPush(k,P,now){try{if(!NET.host||!P||P===S.player||isMe(k))return;const pid=Object.keys(S.pilots||{}).find(x=>S.pilots[x]===P);if(!pid)return;
  const t=performance.now();if(!now&&P._hfSent&&t-P._hfSent<HF.sync/2)return;P._hfSent=t;const c=readyCl().find(x=>x.pid===pid);if(c)send(c.L,{t:'hfag',a:hfAggroOf(P)})}catch(e){console.error(e)}}
WORLD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(NET.host&&S&&S.pilots){const t=performance.now();if(!HF.at||t-HF.at>=HF.sync){HF.at=t;
  for(const c of readyCl()){const P=S.pilots[c.pid];if(!P)continue;const a=hfAggroOf(P),key=Object.keys(a).join(',');if(!key&&!P._hfLast)continue;P._hfLast=key;send(c.L,{t:'hfag',a})}}}}catch(e){console.error(e)}return r},'1283_hitflip');
// guest: take the server's aggro as it stands
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='hfag'){try{const P=S&&S.player;if(P){const A={};for(const f in m.a||{})if(STAND_POW.includes(f)||f==='pirate')A[f]=S.T+(+m.a[f]||0);P.aggro=A}}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
