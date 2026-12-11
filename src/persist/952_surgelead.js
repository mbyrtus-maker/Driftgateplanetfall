//@src persist/952_surgelead.js
// The Brood surges at a power that grows too big (Matt, 10 Dec 2026: "When a power moves from 16 systems into 20 the brood should
// attack that power with a surge"). A power reaching SURGELD.at systems sets off a Brood surge against it, whatever the surge meter
// holds: the wave goes to that power's system on the edge of Brood space with the most salvage lately (else the richest), built from
// the Brood's stores like any surge (319_surge.js), and empties the meter as any surge does. It fires once; the power must fall back to
// SURGELD.rearm systems before it can set off another. It waits while another surge is under way, while the power has no system next to
// Brood space, or while the Brood can't field a wave that wins (trying again every SURGELD.retry seconds); it doesn't wait out the
// 30-minute gap between surges. Same in view and out of view.
// (Matt, 10 Dec 2026: surges fired too often, about 7 a galaxy) re-arm at 12, not 16, and only the power with the most systems sets one off.
const SURGELD={at:20,rearm:12,retry:120};
let SURGE_ONLY=null;
{const o=surgeTargets;surgeTargets=function(){const L=o.apply(this,arguments);if(!SURGE_ONLY||!L)return L;const f=SURGE_ONLY;
  const r=L.filter(x=>x.tgt.st?(S.stations[x.tgt.st]&&S.stations[x.tgt.st].owner===f):(S.outposts[x.tgt.out]&&S.outposts[x.tgt.out].owner===f));return r.length?r:null}}
function surgeLeadTick(){if(NET.cl||!S||S.training||S.glen!=='persist')return;const g=surgeOf(),A=S.surgeLd=S.surgeLd||{},n=controlCounts();
  for(const f of FAC_IDS){const c=n[f]||0,a=A[f]=A[f]||{};if(c<=SURGELD.rearm){a.done=0;continue}
    if(a.done||c<SURGELD.at||g.live||S.T<(a.retry||0))continue;
    if(FAC_IDS.some(x=>x!==f&&(n[x]||0)>c))continue;
    let ok=false;SURGE_ONLY=f;try{ok=surgeLaunch()}finally{SURGE_ONLY=null}
    if(ok){a.done=1;g.half=0;(S.surgeLdLog=S.surgeLdLog||[]).push([Math.round(S.T),f,c]);if(S.surgeLdLog.length>60)S.surgeLdLog.shift();
      if(!STRAT_SIM())allFeed(`☣ The Bloom turns on ${sideName(f)}: ${c} systems, and the Brood has noticed.`,'warn')}
    else a.retry=S.T+SURGELD.retry;
    break}}
{TICK_H.on(null,o=>function(){const x=o.apply(this,arguments);try{surgeLeadTick()}catch(e){console.error(e)}return x},'952_surgelead');}
