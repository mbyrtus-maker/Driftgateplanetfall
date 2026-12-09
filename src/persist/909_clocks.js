//@src persist/909_clocks.js
// Persistent galaxy step 3b: the clocks (PLANETFALL_DESIGN.md, "the server is the master, and every clock reviewed").
// Galaxy clocks, changed rule by rule (never a global speed), the same in view and out of view. Starting values for the week-long
// run, untuned. The war tempo (2) and the Ascendancy clocks are in 906_ascend.js (LEN_SET.persist).
REL.drift/=ASC.tempo;          // alliances drift at the war's slower pace
WE.tau=3*3600;                 // war weariness fades over hours, to match longer wars
LEAD_OUST.tenure=6*3600;LEAD_OUST.grace=24*3600;   // a leader rules for days
DECL.propEvery=3600;           // a declared faction's proposals: hourly (the regent answers while its founder is away)
SURGE.warn=900;                // a Brood surge is announced 15 minutes ahead
CRP.grow*=.23;CRP.wither*=.23; // creep covers a world in about a day, not 5.5 h
LOY.breakT=12*3600;            // a rioting colony breaks away after 12 h, not 30 min
DP.season=24*3600;             // the Dread Pirate's season lasts a day
// Pilot clocks count only while that pilot is online (the server's own pilot is always online). While a pilot is offline: their
// heat and customs heat stay where they were, their jammer memory does not age, and every job they hold (any record in the galaxy
// with until and taker/taken set to them) has its deadline pushed on by the time they are away, so it is still theirs next time.
const PCLK={every:60};
function pclkOffline(){const on=new Set(readyCl().map(c=>c.pid));on.add(NET.me);return Object.keys(S.pilots||{}).filter(k=>!on.has(k))}
function pclkShift(keys,dt){const seen=new Set(),walk=(o,d)=>{if(!o||typeof o!=='object'||seen.has(o)||d>4)return;seen.add(o);
    if(Array.isArray(o)){for(const x of o)walk(x,d+1);return}
    if(typeof o.until==='number'&&(keys.has(o.taker)||keys.has(o.taken))){o.until+=dt;if(typeof o.takeT==='number')o.takeT+=dt}
    for(const k in o){const v=o[k];if(v&&typeof v==='object')walk(v,d+1)}};
  for(const k in S){if(k==='pilots'||k==='player')continue;walk(S[k],0)}}
function pclkTick(){if(!MP.server||!NET.host||!S||!S.pilots)return;const off=pclkOffline(),now=S.T;
  for(const pid in S.pilots){const P=S.pilots[pid];if(!P)continue;
    if(!off.includes(pid)){if(P.pOff)delete P.pOff;continue}
    if(!P.pOff)P.pOff={T:now,heat:JSON.parse(JSON.stringify(P.heat||{})),acc:0};
    P.heat=JSON.parse(JSON.stringify(P.pOff.heat));}
  S.pclkT=S.pclkT==null?now:S.pclkT;const dt=now-S.pclkT;if(dt<PCLK.every)return;S.pclkT=now;if(!off.length)return;
  for(const pid of off){const P=S.pilots[pid];if(P.jamT)for(const f in P.jamT)P.jamT[f]+=dt;if(P.pxg&&P.pxg.dest)for(const s in P.pxg.dest)P.pxg.dest[s]=P.pxg.dest[s].map(t=>t+dt)}
  pclkShift(new Set(off),dt)}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{pclkTick()}catch(e){console.error(e)}return r},'909_clocks');
