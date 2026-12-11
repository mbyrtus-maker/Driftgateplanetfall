//@src 928_unbhold.js
// ============================================================ Unbound plunder fits in their holds (Matt, 10 Dec 2026)
// A raid used to carry off 10% of the owner's whole faction stock (UNBRAID.share), about 1,800 t an assault and 1.6M t a galaxy
// in 8 days, far more than the raiders could carry (economy rule: as if pilots were doing it). Now a raid takes at most what
// the raiding ships can hold: the summed holds of the Unbound ships in the system (live), or of the assault's ships (out of
// view, the offensive's cls), never more than the 10% share. The take is spread across the goods in proportion, as before.
// Outposts (unbOutPlunder) keep taking their own small stock.
const UNBHOLD={min:40};
function unbHoldCap(sid){let c=0;
  if(W&&W.sid===sid){for(const e of W.ents)if(e.npc&&e.alive&&e.hull>0&&sideNorm(e.side)==='pirate'&&e.type==='ship'){const K=CLASSES[e.cls];c+=e.tok?400:(K&&K.cargo)||40}}
  else{const ev=(S.events||[]).filter(v=>v.type==='offensive'&&v.att==='pirate'&&v.sector===sid).pop();if(ev&&ev.cls)for(const k of ev.cls){const K=CLASSES[k];c+=(K&&K.cargo)||40}}
  return Math.max(UNBHOLD.min,c)}
{const o=unbPlunder;unbPlunder=function(R){if(!R)return o.apply(this,arguments);const owner=R.owner,st=owner==='neutral'?R.stock||{}:S.econ.stock[owner]||{};
  const share={};for(const k in st){const m=Math.floor((st[k]||0)*UNBRAID.share);if(m>0)share[k]=m}
  const tot=invMass(share),cap=unbHoldCap(R.sid);if(tot<=cap)return o.apply(this,arguments);
  const f=cap/tot,got={};for(const k in share){const m=Math.floor(share[k]*f);if(m>0)got[k]=inv.take(st,k,m)}
  if(Object.keys(got).length)frShip('pirate',R.sid,got,'plunder','plunder');return got}}
