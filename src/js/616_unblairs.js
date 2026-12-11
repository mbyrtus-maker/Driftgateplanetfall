//@src 616_unblairs.js
// ============================================================ the Unbound's forward lairs (1 Dec 2026)
// The user: "Unbound should establish lairs further out from the Wrack so they can ambush away from Scrapheart." The galaxy runs
// showed why they barely raided: every raid launched from the Wrack haven (3 jumps of reach) or a pirate capital, so the lanes
// they could reach were few. Now the Unbound build up to ULR.max lairs of their own, paid from their stores like a pilot's Lair
// (LAIR.cost), in quiet space (LAIR.kinds, no station, not a home system) at least ULR.minHop jumps from the Wrack, picked where
// the most hostile convoy routes pass. Each is a raid and prowl source with the haven's reach. A lair is a record on S.unbLairs.
// Open question for the user: it has no model in open space yet and nothing attacks it.
const ULR={max:3,minHop:3,chance:.02,cool:900};
function unbLairs(){return S.unbLairs=S.unbLairs||[]}
function unbLairSpot(){const c=[];for(const d of SECTOR_DEFS){const id=d.id;if(d.home||!LAIR.kinds.includes(d.kind)||S.stations[id]||brSys(id)||(HOP.wr&&(HOP.wr[id]??0)<ULR.minHop))continue;
    if(unbLairs().some(L=>L.sid===id))continue;let w=1;for(const t of S.traders||[])if(t.kind==='haul'&&t.side!=='pirate'&&(t.path||[]).includes(id))w++;c.push([id,w])}
  return c.length?wpickArr(c):null}
function unbLairTick(){if(NET.cl||!S||S.training)return;const H=S.stations&&S.stations.wr;if(!H||H.owner!=='pirate')return;
  if(unbLairs().length>=ULR.max||S.T<(S.unbLairT||0)||Math.random()>ULR.chance)return;const st=S.econ.stock.pirate;if(!st||!haveIn(LAIR.cost,[st]))return;
  const sid=unbLairSpot();if(!sid)return;const fort={};takeFrom(LAIR.cost,[st]);inv.addAll(fort,LAIR.cost);
  unbLairs().push({id:S.nextId++,sid,fort,T0:S.T});S.unbLairT=S.T+ULR.cool;if(covered(sid))feed(`Rumour: the Unbound have set up a lair in ${DEF[sid].name}.`,'warn')}
// (4 Dec 2026) the ledger counts a lair's fort (its Depot Frame and plate): it was left out, and each lair the Unbound set up
// showed as 240 units of iron, copper and iridium gone (the galaxy runs' "stray copper drift")
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L.Stations;for(const x of S.unbLairs||[]){const v=invVec(x.fort||{});for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}}catch(e){}return r},'616_unblairs');}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{unbLairTick()}catch(e){console.error(e)}return r},'616_unblairs');}
// a lair launches raids and prowls with the haven's reach (kits from the Unbound's stores)
{const o=raidSources;raidSources=function(side){const L=o.apply(this,arguments);if(side==='pirate'&&S.econ&&S.econ.stock.pirate)for(const x of unbLairs())L.push({sid:x.sid,srcs:[S.econ.stock.pirate],cap:null,reach:RAID.reachHaven,deep:false});return L}}
// each lair is its own raiding base: it tries for a raid (or a prowl) on its own, and every lair raises how many Unbound parties
// can be out at once (RAID.max.pirate, PRW.max.pirate; +ULR.perMax each), so more lairs mean more raids, not only more reach
ULR.perMax=2;ULR.raid=.01;ULR.prowl=.04;
{const o=raidDispatch;raidDispatch=function(){const x=o.apply(this,arguments);try{if(NET.cl||!S||S.T<300)return x;const Ls=unbLairs();if(!Ls.length)return x;
    const extra=ULR.perMax*Ls.length,mine=()=>(S.raids||[]).filter(r=>r.side==='pirate'&&!r.ret&&!r.strike).length;
    for(const Lr of Ls){if(mine()>=Math.max(RAID.max.pirate,PRW.max.pirate)+extra)break;if((S.raids||[]).some(r=>r.side==='pirate'&&r.src===Lr.sid&&S.T-r.T0<RAID.cool))continue;
      const src={sid:Lr.sid,srcs:[S.econ.stock.pirate],cap:null,reach:RAID.reachHaven,deep:false};
      if(Math.random()<ULR.raid){const pk=raidPick('pirate',[src]);if(pk){const kit=raidShips('pirate',src.srcs);if(kit)raidSend('pirate',pk,kit)}}
      else if(Math.random()<ULR.prowl){const G=prwGrounds('pirate',src);if(G.length){const kit=raidShips('pirate',src.srcs);if(kit){const r=raidSend('pirate',{src,tgt:null,dep:null,c:wpickArr(G)},kit);if(r){r.prowl=true;if(r.path.length===1&&r.state!=='wait'){r.state='wait';r.until=S.T+RAID.wait}}}}}}}catch(e){console.error(e)}return x}}
