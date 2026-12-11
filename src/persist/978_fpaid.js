//@src persist/978_fpaid.js
// The Freeports fund the underdogs (Matt, 10 Dec 2026). In the 600-hour run the Compact's treasury (S.econ.treasury.neutral)
// grew from 2.4M to 40M by day 25 while Varkesh went broke around day 16 and Halcyon drained by day 20: the powers' money
// drained one way into the freeports. Matt: "The Freeports will then donate money to the war efforts of the two powers that are
// behind. I'll let you choose the amount and cadence."
// Every FPAID.every seconds (3 game hours) the Compact keeps FPAID.reserve (3M) and gives FPAID.share (30%) of what it holds above
// that, split evenly between the two powers holding the fewest systems (the leader gets nothing; ties go to the poorer power).
// Credits only move between wallets, so the ledger stays exact. At the run's 1.6–2.5M a day of growth this is roughly 0.4M per
// trailing power every 3 hours once the surplus has built up.
const FPAID={every:3*3600,reserve:3e6,share:.3,min:20000};
function fpaidTick(){if(NET.cl||!S||S.glen!=='persist'||S.training)return;if(S.T<(S.fpaidT||0))return;S.fpaidT=S.T+FPAID.every;
  const T=S.econ.treasury,sur=(T.neutral||0)-FPAID.reserve;if(sur<=0)return;const give=Math.floor(sur*FPAID.share/2);if(give<FPAID.min)return;
  const cc=controlCounts(),L=FAC_IDS.slice().sort((a,b)=>((cc[a]||0)-(cc[b]||0))||((T[a]||0)-(T[b]||0))).slice(0,2);
  for(const f of L){T.neutral-=give;T[f]=(T[f]||0)+give}
  S.fpaidLog=S.fpaidLog||[];S.fpaidLog.push([Math.round(S.T/3600),L,give]);if(S.fpaidLog.length>200)S.fpaidLog.shift();
  allFeed(`The Freeport Compact donates ${give.toLocaleString()} cr each to the war efforts of ${L.map(f=>FACTIONS[f].name).join(' and ')}.`,'news')}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{fpaidTick()}catch(e){console.error(e)}return r},'978_fpaid');
