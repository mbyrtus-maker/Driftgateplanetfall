//@src 939_capretreat.js
// ============================================================ capitals retreat at 40% (Matt, 11 Dec 2026)
// Matt: "Capitals should retreat when they only have 40% left of hull+shields. Unless their assault calculation shows they are
// above 50% win rate. So two calcs (oh look I'm at 40% hull+shields) (odds of winning <= 50 then retreat else fight!) Brood
// never retreat."
// Every strategic tick (10 s), live and out of view, a power's capital (not a pilot's, not the Brood's; the Unbound keep their
// own rule, home under 55%: pirOrders) checks its hull and shields against full. Live that is the ship's hull + shields; out of
// view only hull is tracked (the off-screen tables put the damage straight on the hull, shields folded in), so hull alone.
// At CRT.at or under it reckons its side's odds in the system from the live tables (lfOdds: its side's capitals there against
// the hostile capitals and a hostile station there). At CRT.odds or under, or with nothing hostile left (it goes to be
// repaired), it retreats: it heads for the nearest friendly Depot or Station (yard repair, 936_yardrep.js) and stays there
// until repaired to CRT.back. Above CRT.odds it fights on and checks again the next tick.
// Capitals get no other repair (the old free +3% a tick out of sight is gone), except Varkesh's own out of combat.
const CRT={at:.4,odds:.5,back:.9};
function crtFrac(t){const E=t.live?frigEnt(t):null;if(E&&E.st)return(Math.max(0,E.hull)+Math.max(0,E.shield||0))/Math.max(1,E.st.hull+(E.st.sCap||0));
  return Math.max(0,t.hull)/Math.max(1,capHullMax(t))}
function crtHull(t){const E=t.live?frigEnt(t):null;return E&&E.st?E.hull/Math.max(1,E.st.hull):t.hull/Math.max(1,capHullMax(t))}
function crtFoes(t){const B=[];for(const o of S.frigates||[])if(o!==t&&o.hull>0&&o.sector===t.sector&&hostE(t.side,o))B.push(lfCapUnit(o));
  const R=S.stations[t.sector];if(R&&R.hull>0&&hostileStationAt(t.sector,t.side)){const u=lfStUnit(R);if(u)B.push(u)}return B}
function crtOdds(t){const B=crtFoes(t);if(!B.length)return null;const A=(S.frigates||[]).filter(o=>o.hull>0&&o.sector===t.sector&&o.side===t.side).map(lfCapUnit);
  try{const r=lfOdds(A,B);return r&&isFinite(r.p)?r.p:.5}catch(e){return .5}}
function crtHome(t){let best=null,bh=1e9;for(const k in S.stations){const R=S.stations[k];if(!R||R.owner!==t.side||!(R.hull>0)||R.kind==='free')continue;
    const h=HOP[k]&&HOP[k][t.sector];if(h!=null&&h<bh){bh=h;best=k}}return best||capBase(t)}
function crtSide(t){return!!t&&FAC_IDS.includes(t.side)&&!fOwn(t)&&!t.dummy}
function crtTick(){if(NET.cl||!S||S.training)return;
  for(const t of S.frigates||[]){if(!(t.hull>0)||!crtSide(t)){if(t.crt)delete t.crt;continue}
    if(t.crt){if(t.sector===t.crt&&crtHull(t)>=CRT.back){delete t.crt;continue}
      const R=S.stations[t.crt];if(!R||R.owner!==t.side||!(R.hull>0))t.crt=crtHome(t);if(t.dest!==t.crt){t.dest=t.crt;t.jumpTo=null;t.call=null}continue}
    if(crtFrac(t)>CRT.at)continue;const p=crtOdds(t);t.crtP=p;if(p!=null&&p>CRT.odds)continue;
    t.crt=crtHome(t);t.crtT=S.T;S.crtN=(S.crtN||0)+1;t.dest=t.crt;t.jumpTo=null;t.call=null;
    if(t.sector!==t.crt&&(friendSide(t.side)||covered(t.sector)))feed(`${fShort(t.side)} ${capName(t).toLowerCase()} ${t.name} is badly damaged and falls back to ${DEF[t.crt].name} for repairs.`,friendSide(t.side)?'warn':'news')}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{crtTick()}catch(e){frameErr('capital retreat',e)}return r},'939_capretreat');
// a retreating capital's orders are its repair base (outermost, over the capital groups' orders)
{const o=frigOrders;frigOrders=function(t){if(t&&t.crt&&crtSide(t))return t.crt;return o.apply(this,arguments)}}
