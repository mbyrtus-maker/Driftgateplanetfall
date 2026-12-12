//@src persist/1283_ownship.js
// ============================================================ "Ship here" to your own base (Matt, 12 Dec 2026; persistent galaxy only)
// Matt, at his own Station: "When I click 'Ship here' from a vault elsewhere I get: Can't ship from there: Goods ship only to a
// station with your hangar." PR 177 (1184_ownyard.js) let your own base's Hangar use its Depot store, but the shipping order
// (`shipv`) still ran without it, so shipQuote's vault check refused. Now the order runs the same way as the Hangar's actions,
// and a shipment bound for a base you own lands in its Depot store (where the dock shows your goods), not in a vault of yours
// there that no screen opens. Ledger: unchanged (goods only change places).
{DOCK_ACT.on(['shipv'],o=>function(act,arg){const P=S.player;if(act!=='shipv'||!oyBase(P))return o.apply(this,arguments);return oyRun(P,()=>o.apply(this,arguments))},'1283_ownship');}
function osBase(P,sid){const R=sid&&S.stations[sid];return R&&R.owner==='player'&&(R.pid||'me')===pkeyOf(P)&&R.stock?R:null}
{const o=shipArrive;shipArrive=function(t){try{const w=t&&t.own;if(w&&!w.wk&&typeof w.to==='string'&&!w.to.startsWith('o:')){const P=isMe(w.k)?S.player:S.pilots&&S.pilots[w.k],R=P&&osBase(P,w.to);
    if(R){const what=haulWhat(t);inv.addAll(R.stock,t.load);t.load={};keyFeed(w.k,`📦 Your shipment reached ${R.name}'s Depot store: ${what}.`,'good');return}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
