//@src 16zzzzzzzzzz_unblairs.js
// ============================================================ the Unbound's forward lairs (1 Dec 2026)
// The user: "Unbound should establish lairs further out from the Wrack so they can ambush away from Scrapheart." The galaxy runs
// showed why they barely raided: every raid launched from the Wrack haven (3 jumps of reach) or a pirate capital, so the lanes
// they could reach were few. Now the Unbound build up to ULR.max lairs of their own, paid from their stores like a pilot's Lair
// (LAIR.cost), in quiet space (LAIR.kinds, no station, not a home system) at least ULR.minHop jumps from the Wrack, picked where
// the most hostile convoy routes pass. Each is a raid and prowl source with the haven's reach. A lair is a record on S.unbLairs.
// Open question for the user: it has no model in open space yet and nothing attacks it.
const ULR={max:3,minHop:3,chance:.02,cool:900};
function unbLairs(){return S.unbLairs=S.unbLairs||[]}
function unbLairSpot(){const c=[];for(const d of SECTOR_DEFS){const id=d.id;if(d.home||!LAIR.kinds.includes(d.kind)||S.stations[id]||(HOP.wr&&(HOP.wr[id]??0)<ULR.minHop))continue;
    if(unbLairs().some(L=>L.sid===id))continue;let w=1;for(const t of S.traders||[])if(t.kind==='haul'&&t.side!=='pirate'&&(t.path||[]).includes(id))w++;c.push([id,w])}
  return c.length?wpickArr(c):null}
function unbLairTick(){if(NET.cl||!S||S.training)return;const H=S.stations&&S.stations.wr;if(!H||H.owner!=='pirate')return;
  if(unbLairs().length>=ULR.max||S.T<(S.unbLairT||0)||Math.random()>ULR.chance)return;const st=S.econ.stock.pirate;if(!st||!haveIn(LAIR.cost,[st]))return;
  const sid=unbLairSpot();if(!sid)return;const fort={};takeFrom(LAIR.cost,[st]);inv.addAll(fort,LAIR.cost);
  unbLairs().push({id:S.nextId++,sid,fort,T0:S.T});S.unbLairT=S.T+ULR.cool;if(covered(sid))feed(`Rumour: the Unbound have set up a lair in ${DEF[sid].name}.`,'warn')}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{unbLairTick()}catch(e){console.error(e)}return r}}
// a lair launches raids and prowls with the haven's reach (kits from the Unbound's stores)
{const o=raidSources;raidSources=function(side){const L=o.apply(this,arguments);if(side==='pirate'&&S.econ&&S.econ.stock.pirate)for(const x of unbLairs())L.push({sid:x.sid,srcs:[S.econ.stock.pirate],cap:null,reach:RAID.reachHaven,deep:false});return L}}
