// ==== A contractor's beacon flip shows on a guest's screen, and the beacon says why it won't flip (Matt, 12 Dec 2026: "I have a
// beacon rig, a scout ship, and selected intel for Ostrova and was unable to flip a beacon"; persistent test copy only)
// The server (the host) runs the flip: a scout hull with its beacon rig, a power picked under "Intel work for" (Neutral standing
// or better), held within BCN_R of an open or fading beacon for BCN_T seconds of game time. A guest's screen only kept its own
// guess at the progress, and that guess (beaconLocal, 06_events.js) counted only for pilots sworn to a faction: a contractor doing
// intel work saw "Flipping beacon 0%" for the whole hold, and a power's beacon held by its own side read as one to flip.
// Now the host sends each guest in the system the real hold (side, progress, contested) a few times a second, the guest shows it,
// and the chip names the side the pilot flips for and why a beacon can't be flipped right now.
const BHD={every:300,fresh:1500};
function bhdSide(P){P=P||S.player;if(!P)return null;return P.sworn||intelFor(P)}
// host: the hold in this world, to every guest whose pilot is in this system
{const o=beaconWorld;beaconWorld=function(dt){const r=o.apply(this,arguments);try{if(NET.host&&W&&S.beacons&&S.beacons[W.sid]){const now=performance.now();
  if(!W.bhdAt||now-W.bhdAt>=BHD.every){const F=W.bcnF||{};const sid=W.sid,live=F.t>0||F.cont;if(live||W.bhdLive){W.bhdAt=now;W.bhdLive=live;
    const m={t:'bcnp',sid,side:F.side||null,ft:+(F.t||0).toFixed(2),cont:!!F.cont,by:F.by||null};
    for(const c of readyCl()){const P=S.pilots&&S.pilots[c.pid];if(P&&P.sector===sid&&!P.docked)send(c.L,m)}}}}}catch(e){console.error(e)}return r}}
// guest: take the host's hold as it stands
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='bcnp'){try{if(W&&W.sid===m.sid){const F=W.bcnF||(W.bcnF={side:null,t:0,cont:false});
  F.side=m.side;F.t=Math.min(BCN_T,m.ft||0);F.cont=!!m.cont;F.by=m.by;W.bhdT=performance.now()}}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
// guest, each frame: between the host's reports, run on from its last one for a moment (smooth), never past it by much; with no
// report for a while, the guess of old, for the side the pilot actually flips for
{const o=beaconLocal;beaconLocal=function(dt){try{const F=W.bcnF||(W.bcnF={side:null,t:0,cont:false}),age=W.bhdT?performance.now()-W.bhdT:1e9;
  if(age<BHD.fresh){if(F.side&&F.t>0&&!F.cont&&age<BHD.every*2)F.t=Math.min(BCN_T,F.t+dt*.5);return}
  const B=S.beacons&&S.beacons[W.sid],p=W.player,P=S.player,side=bhdSide(P);
  if(!B||!p||P.docked||!isScoutCls(P.cls)||!side||(loadOn()&&!S.unb&&!smxN(P,'bdev'))||!bcnCan(B,side)||d3(p,B)>BCN_R){F.t=Math.max(0,F.t-dt*2);if(!F.t)F.side=null;return}
  F.side=side;F.t=Math.min(BCN_T,F.t+dt*((P.lvl||0)>=1?BCN_T/7:1))}catch(e){console.error(e);return o.apply(this,arguments)}}}
// why a beacon in reach won't flip, for a contractor (a sworn pilot keeps the chip it had); null when nothing stops it
function bhdWhy(P){if(P.sworn||S.unb||S.training)return null;
  const j=P.job,jf=j&&j.kind==='scout'?j.by:null,want=FAC_IDS.includes(jf)?jf:P.intelFor;
  if(!want)return['Beacon: pick a power under "Intel work for" at a station\'s Jobs tab (Scout or Corvette), then hold within '+BCN_R+' m to flip it for them','warn'];
  if(standOf(want,P)<STAND.dock)return[`Beacon: your standing with ${FAC(want).short} is too low for intel work (it needs Neutral or better)`,'bad'];
  return null}
{const o=beaconChip;beaconChip=function(){const r=o.apply(this,arguments);try{const P=S.player,B=S.beacons&&S.beacons[W.sid],p=W.player;
  if(!P||!B||!p||P.docked||P.sworn||S.unb||!isScoutCls(P.cls))return r;const d=d3(p,B);if(d>BCN_R*3)return r;
  if(loadOn()&&!smxN(P,'bdev'))return r;
  const why=bhdWhy(P);if(why)return why;const side=intelFor(P),F=W.bcnF||{},st=bcnState(B),left=fmtT(bcnLeft(B)),sh=FAC(side).short;
  if(F.cont)return['Beacon contested: another side\'s scout is on it, so nobody makes progress','bad'];
  if(B.owner===side){if(st==='locked')return[`Beacon held by ${sh} · secured ${left}${B.by&&isMe(B.by)?' · yours, paying '+BCN_RES+' cr/min':''}: nothing to flip`,'good'];
    if(d<=BCN_R)return[`Beacon fading: re-securing it for ${sh} ${Math.round(clamp((F.t||0)/BCN_T,0,1)*100)}% · hold within ${BCN_R} m · ${left} to neutral`,'warn'];
    return[`Beacon held by ${sh}, fading: close to ${BCN_R} m (${fmt(Math.round(d-BCN_R))} m to go) to re-secure it`,'warn']}
  if(B.owner&&st==='locked')return[`Beacon secured by ${FAC(B.owner).short}: it can be flipped for ${sh} in ${left}`,'bad'];
  if(d>BCN_R)return[`Beacon ${fmt(Math.round(d-BCN_R))} m out of flip range (${BCN_R} m): close in to flip it for ${sh}`,'warn'];
  return[`Flipping beacon for ${sh} ${Math.round(clamp((F.t||0)/BCN_T,0,1)*100)}% · hold within ${BCN_R} m`,'warn']}catch(e){console.error(e)}return r}}
