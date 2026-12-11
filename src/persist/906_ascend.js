//@src persist/906_ascend.js
// Persistent galaxy step 3a: Ascendancy replaces the galaxy win (PLANETFALL_DESIGN.md, "Proposal: the persistent galaxy" 2 and
// "Galaxy ending and Ascendancy" in the clocks review). The galaxy never ends:
// - Holding ASC.need (24) systems for ASC.hold (4 h since 10 Dec 2026) makes a power the Hegemon: every pilot is told, pilots sworn to it (or a
//   declared faction's owner, for 'player') earn a full Legend point and every other pilot half a point, kept in the server's
//   pilot records (PERSIST.srv.rec). The galaxy goes on and the save is kept.
// - Holding ASC.need (24) systems for ASC.hold (6 h) makes a power the Hegemon: every pilot is told, pilots sworn to it (or a
//   declared faction's owner, for 'player') earn a Victory, kept in the server's pilot records (PERSIST.srv.rec.vic). Since
//   11 Dec 2026 an Ascendancy gives no Legend points (they come from achievements: 958_legendach.js). The galaxy goes on.
// - No Ascendancy before the galaxy's first ASC.first (24 h), nor within ASC.gap (24 h) of the last.
// - A side that ascended is disarmed until it falls below ASC.rearm (14) systems and climbs back.
// - The Brood completing the hold is a Devouring (step 5 adds the chrysalis and the Queen); for now it is logged, disarms the Brood
//   the same way, and the galaxy goes on.
// S.asc: the galaxy's record of Ascendancies and Devourings [{side,T,n,kind}]; S.hegemon: the current Hegemon (or null).
const ASC={need:24,hold:14400,first:86400,gap:86400,rearm:14,tempo:2,truceAt:20,full:1,half:.5};
// hold 4 h, was 6 h (Matt, 10 Dec 2026, "Shorter hold (4 h instead of 6)"): with the Brood as a constant menace, leaders reached 24 in 14 of 20 galaxies but held it only minutes to about 5 hours.
LEN_SET.persist={quiet:0,full:0,bq:1,floor:ASC.first,hold:ASC.hold,need:ASC.need,tempo:ASC.tempo,truce:1,truceAt:ASC.truceAt};
LEN_INFO.persist=['Persistent','The galaxy never ends.'];
LEN_NEW='persist';
{const o=lenPickDraw;lenPickDraw=function(){LEN_NEW='persist';const el=$('glens');if(el){el.innerHTML=`<div class="note" style="margin:0;padding:4px 0">Persistent galaxy: it never ends. ${ASC.need} systems held for ${ASC.hold/3600} hours makes a power the Hegemon (an Ascendancy), and the galaxy goes on.</div>`;return}return o.apply(this,arguments)}}
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);try{if(S&&!S.training){S.glen='persist';S.asc=S.asc||[];S.ascArm=S.ascArm||{};lenApply()}}catch(e){console.error(e)}return r}}
// the floor moves: never within ASC.gap of the last Ascendancy
{const o=lenApply;lenApply=function(){const r=o.apply(this,arguments);try{if(S&&S.glen==='persist'){const last=(S.asc||[]).length?S.asc[S.asc.length-1].T:-1e12;LEN.floor=Math.max(ASC.first,last+ASC.gap)}}catch(e){}return r}}
const ascArmed=sd=>!S.ascArm||S.ascArm[sd]!==false;
{const o=victoryTick;victoryTick=function(){if(!S||S.training||S.glen!=='persist')return o.apply(this,arguments);
  const n=controlCounts();S.ascArm=S.ascArm||{};
  for(const sd in S.ascArm)if(S.ascArm[sd]===false&&(n[sd]||0)<ASC.rearm){S.ascArm[sd]=true;if(!STRAT_SIM())allFeed(`${sd==='brood'?'The Brood':sideName(sd)} has fallen to ${n[sd]||0} systems: it could rise to Ascendancy again.`,'news');if(S.hegemon===sd)S.hegemon=null}
  const over=Object.keys(n).filter(k=>n[k]>=VIC_NEED);
  if(over.length&&!over.some(ascArmed)){try{broodWatch(n)}catch(e){}S.victory=null;S.vicLastT=S.T;return}
  return o.apply(this,arguments)}}
function ascLegend(side){const R=PERSIST.srv.rec,got=[];
  for(const pid in S.pilots||{}){const P=S.pilots[pid];if(!P||(MP.server&&pid===NET.me))continue;
    const full=side!=='brood'&&(P.sworn===side||(side==='player'&&!!P.decl));if(!full)continue;
    const r=R[pid]=R[pid]||{leg:{lvl:0,pts:0},name:P.name};r.vic=(r.vic||0)+1;P.vicN=r.vic;
    (r.asc=r.asc||[]).push({side,T:Math.round(S.T),vic:1});got.push([pid,r.vic])}
  return got}
function ascend(side,how){const n=controlCounts(),kind=side==='brood'?'devouring':'ascendancy';
  S.asc=S.asc||[];S.asc.push({side,T:Math.round(S.T),n:{...n},kind});S.ascArm=S.ascArm||{};S.ascArm[side]=false;S.victory=null;S.vicLastT=S.T;
  if(kind==='ascendancy')S.hegemon=side;lenApply();
  const got=kind==='ascendancy'?ascLegend(side):[];
  if(STRAT_SIM())return;
  const msg=kind==='devouring'?`☠ The Devouring: the Brood has held ${n.brood||0} systems for ${Math.round(WIN_TIME/3600)} hours. The galaxy goes on.`:
    `👑 Ascendancy: ${sideName(side)} has held ${n[side]||0} systems for ${Math.round(WIN_TIME/3600)} hours and is now the Hegemon. Pilots sworn to it earn a Victory. The galaxy goes on; no new Ascendancy for ${Math.round(ASC.gap/3600)} hours.`;
  allFeed(msg,kind==='devouring'?'bad':'good');try{if(running)flash(msg)}catch(e){}
  if(NET.host)for(const c of readyCl()){const g=got.find(x=>x[0]===c.pid);if(g)feedTo(c.pid,`★ Victory: you were sworn to the new Hegemon (${g[1]} in all).`,'good');send(c.L,{t:'msg',k:'flash',a:[msg]})}}
{const o=galaxyWon;galaxyWon=function(side,how){if(!S||S.training||S.glen!=='persist')return o.apply(this,arguments);
  if(NET.cl)return;if(!ascArmed(side)){S.victory=null;return}ascend(side,how)}}
