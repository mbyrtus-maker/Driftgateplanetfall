//@src persist/1020_recruits.js
// Players hire crews for cash (Matt, 11 Dec 2026: "ok for players. Remove the need to hire recruits from colonies. Just let them
// hire for cash."). Persistent galaxy copy only. 487_colcrew.js made every crew hire take a recruit raised by a colony (from the
// base's quarters, a colony of yours in its system, or your ship); here a pilot's or company's hire (a player, a guest, or the
// company overseer, all through crewHire) needs none: the hull's price from your credits and the wages, as before the recruits.
// No recruit is taken, the Recruits bar and the colony's Recruits card are gone, and Take aboard is refused. Colonies still
// raise recruits (recTick), which nothing uses now; recruits already aboard or ashore are simply unused. No goods move: the
// ledger is untouched. The AI powers never hired through crewHire and are unchanged.
const RCASH=()=>!!(S&&S.glen==='persist');
{const o=crpAvail;crpAvail=function(R,P){return RCASH()?Infinity:o.apply(this,arguments)}}
{const o=crpTake;crpTake=function(R,P){return RCASH()?null:o.apply(this,arguments)}}
{const o=crpLine;crpLine=function(R,P,dock){return RCASH()?'':o.apply(this,arguments)}}
{const o=coHtml;coHtml=function(c,P){const h=o.apply(this,arguments);if(!RCASH()||typeof h!=='string')return h;
  // (later layers may add their own lines inside the card, so only the recruit part is cut and the card keeps the rest)
  return h.replace(/(<div class="rcard" style="margin-top:10px">)<div class="rt"><span>Recruits<\/span>[\s\S]*?Take as many as fit<\/button><\/div>/,'$1').replace(/<div class="rcard" style="margin-top:10px"><\/div>/,'')}}
{DOCK_ACT.on(['crpaboard'],o=>function(act,arg){if(RCASH()){dockErr='Crews are hired for cash at your bases now: no recruits needed.';return}return o.apply(this,arguments)},'1020_recruits');}
