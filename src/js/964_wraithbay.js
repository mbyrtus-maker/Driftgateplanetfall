//@src 964_wraithbay.js
// ============================================================ the Wraith's launcher bay (Matt, 11 Dec 2026)
// Matt: "You can change out its missile launchers as well. It can hold 2 torpedoes, 4 swarm missiles, or 6 regular missiles."
// The Wraith's built-in swarm batteries become a fifth weapon slot, the launcher bay, which takes one launcher part, swapped at
// a dock like any other part:
//   Missile launcher  6 missiles   (+1 a grade above 1)   rearmed at a dock, as on every hull
//   Torpedo launcher  2 torpedoes  (+1 a grade above 1)   rearmed at a dock; the Wraith is the one non-bomber that takes it
//   Swarm launcher    4 swarm pods (+1 a grade above 1)   reload in flight, as swarm pods always have
// The Swarm launcher is a new part (pt_swarm), built from components like the others; it fits only the Wraith's bay.
// Swapping to a different kind of launcher empties the bay's payload (missiles don't turn into torpedoes).
// Training and the Unbound (loadOn() false) keep the old Wraith: two swarm batteries and no rack.
// The Wraith's other edges (free at any core Shipyard once unlocked, shields up while stealthed) are in 05/11/15/145.
const WRB={slot:4,cap:{missile:6,torpedo:2,swarm:4},kinds:['missile','torpedo','swarm']};
WPN.swarm={name:'Swarm launcher',desc:'Wraith launcher bay only. Four swarm pods that reload in flight, a pod more a grade.'};
PART.swarm='pt_swarm';PART_RC.swarm={plate:2,wire:2,coil:1};PART_COL.swarm='#ff8fc0';
ITEMS.pt_swarm={name:WPN.swarm.name,recipe:PART_RC.swarm,col:PART_COL.swarm,part:'swarm',trTxt:'Standard: no strength, no weakness. Every station keeps a few.'};ITEM_ORDER.push('pt_swarm');CRAFTABLE.push('pt_swarm');
HULL_SLOTS.wraith.w=['gun','gun','laser','laser','missile'];
function wrbOn(P){return!!P&&P.cls==='wraith'&&loadOn()}
// what the launcher bay holds: 'missile', 'torpedo', 'swarm' or ''
function wrbKind(P){if(!wrbOn(P))return'';const k=fitOf(P).w[WRB.slot]||'';return WRB.kinds.includes(k)?k:''}
function wrbCap(P,k){const F=fitOf(P);return WRB.cap[k]+((F.g&&F.g[WRB.slot])||1)-1}
// run fn with the Wraith counted as a torpedo hull while its bay holds a torpedo launcher (firing, rearming, the dock and HUD)
function wrbTorp(P,fn){if(wrbKind(P)!=='torpedo')return fn();const C=CLASSES.wraith,t=C.torp;C.torp=true;try{return fn()}finally{C.torp=t}}
// slots: guns and lasers in the first four, a launcher in the bay; the Swarm launcher fits nowhere else
{const o=wpnOK;wpnOK=function(cls,k,i){if(cls==='wraith'){if(i===WRB.slot)return WRB.kinds.includes(k);if(WRB.kinds.includes(k))return false}else if(k==='swarm')return false;return o.apply(this,arguments)}}
// a Wraith fitted before the bay existed gains the empty fifth slot
{const o=fitOf;fitOf=function(P){const F=o.apply(this,arguments);if(P&&P.cls==='wraith'&&F.cls==='wraith'&&Array.isArray(F.w)&&F.w.length===WRB.slot){F.w.push('');F.g.push(1);if(F.wi)F.wi.push(null)}return F}}
{const o=pRack;pRack=function(P){if(!wrbOn(P))return o.apply(this,arguments);const k=wrbKind(P);if(k!=='missile'&&k!=='torpedo')return 0;return wrbCap(P,k)+(typeof mkTr==='function'?mkTr(P,k,'mag',true):0)}}
{const o=swarmCap;swarmCap=function(P){if(!wrbOn(P))return o.apply(this,arguments);return wrbKind(P)==='swarm'?wrbCap(P,'swarm'):0}}
// a different kind of launcher in the bay starts empty
{const o=fitDo;fitDo=function(c,P,arg){if(!wrbOn(P))return o.apply(this,arguments);const k0=wrbKind(P),r=o.apply(this,arguments),k1=wrbKind(P);
  if(k0!==k1){P.rack=0;P.mslT=0;P.swarm=k1==='swarm'?0:Math.min(P.swarm||0,swarmCap(P));P.swT=0;if(typeof r==='string'&&r.startsWith('✓')&&k1&&k1!=='swarm')return r+' The bay starts empty: rearm to load it.'}
  if((P.swarm||0)>swarmCap(P))P.swarm=swarmCap(P);return r}}
{const o=fireSwarm;fireSwarm=function(){const P=S&&S.player;if(wrbOn(P)&&!swarmCap(P)){flash(`No swarm launcher in the bay: fit one at a dock.`,true);return}return o.apply(this,arguments)}}
{const o=fireMissile;fireMissile=function(){const P=S&&S.player,a=arguments;return wrbTorp(P,()=>o.apply(this,a))}}
{const o=hMissile;hMissile=function(pid,m){const P=S.pilots&&S.pilots[pid],a=arguments;if(m&&m.k==='s'&&wrbOn(P)&&!swarmCap(P))return;return wrbTorp(P,()=>o.apply(this,a))}}
{const o=rearmQuote;rearmQuote=function(P){const a=arguments;return wrbTorp(P,()=>o.apply(this,a))}}
{const o=rearmDo;rearmDo=function(c,P){const a=arguments;return wrbTorp(P,()=>o.apply(this,a))}}
{const o=loadoutHtml;loadoutHtml=function(c,P){const a=arguments;return wrbTorp(P,()=>o.apply(this,a))}}
HUD_H.on(null,o=>function(){const a=arguments;return wrbTorp(S&&S.player,()=>o.apply(this,a))},'964_wraithbay');
RDOCK_H.on(null,o=>function(){const a=arguments;return wrbTorp(S&&S.player,()=>o.apply(this,a))},'964_wraithbay');
