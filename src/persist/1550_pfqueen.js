//@src persist/1550_pfqueen.js
// A declared player faction can call the Brood Queen, as the powers can (Matt, 14 Dec 2026: "Player faction should have the same
// score and can trigger the queen"). 975_queen21.js rolls QUEEN21.chance each time one of the three powers climbs to QUEEN21.at
// systems; here each declared faction rolls the same way on its Ascendancy count (1298_ascprog.js's ascpPfCounts: the systems whose
// Station or Depot its head or a company member owns, a colony of theirs there adding ½, a system the Unbound disrupt not counting),
// and rolls again only after falling to QUEEN21.rearm and climbing back. S.q21pf[k]: true once faction k ('pf:<head id>') has rolled.
function q21PfTick(){if(NET.cl||!S||S.glen!=='persist'||S.training)return;const pc=ascpPfCounts(),R=S.q21pf=S.q21pf||{};
  for(const k of ascpPfKeys()){const n=pc[k]||0;if(R[k]&&n<=QUEEN21.rearm)R[k]=false;
    if(!R[k]&&n>=QUEEN21.at){R[k]=true;if(!S.dev&&Math.random()<QUEEN21.chance){dvqStart();
      if(S.dev&&!STRAT_SIM())allFeed(`⚠ The Brood answers ${ascpName(k)}, grown to ${ascpNum(n)} systems: no side can ascend until the Devouring is over.`,'bad')}}}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{q21PfTick()}catch(e){console.error(e)}return r},'1550_pfqueen');
