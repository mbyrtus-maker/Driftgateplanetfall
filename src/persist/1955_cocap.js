//@src persist/1955_cocap.js
// A company holds at most 6 systems until it declares a faction (Matt, 21 Dec 2026: "We should probably put a limit on what a
// company can own, otherwise they could buy 24 systems and then declare as a faction"; he chose "Cap at 6 until declared").
// An undeclared company faces none of a leading faction's pressure (the powers' truce and sieges, strain, the Brood's hunt:
// 1557_pflead.js) and its bases don't count toward Ascendancy (1298_ascprog.js), so it could quietly gather 24 systems and then
// declare onto the Ascendancy clock. Now:
// - a company that has not declared (its head, or the declared faction its pilot belongs to, has no P.decl) holds at most
//   CCAP.max systems, counting every Depot and Station of its head and its company members (1112_comembers.js);
// - at the cap, building a Depot (a Depot Kit, or a Lair upgraded) and buying a deed are refused, with the reason;
// - a base it would take by force or from inside (storming one to keep it, 691_boarding.js bdKeepBase, or a flip, dlGive)
//   declares for the Freeport Compact instead (a rebel base, which anyone may then buy as a rebel deed);
// - a company already past the cap keeps what it holds; it adds nothing until it declares. Retaking its own fallen base is
//   always allowed. A declared faction has no cap (a faction that loses its last Station falls back under it).
// 6 is where overreach strain starts for a declared faction (OVR.from). Persistent galaxy only. PLANETFALL_DESIGN.md,
// "An undeclared company holds at most 6 systems".
const CCAP={max:6};
function ccapOn(){return!!(S&&!S.training&&S.glen==='persist')}
function ccapHead(pid){let o=null;try{o=cmMemberOf(pid)}catch(e){}return o||pid}
// is P's company (or faction) declared?
function ccapDecl(P){if(!P)return false;if(P.decl&&!P.retired)return true;try{const F=facFounder(P);if(F&&F.decl)return true}catch(e){}
  try{if(ascpPfOf(pkeyOf(P)))return true}catch(e){}return false}
// systems held by P's company: its head's and its members' Depots and Stations
function ccapCount(P){const h=ccapHead(pkeyOf(P));let n=0;for(const sid in S.stations||{}){const R=S.stations[sid];if(R&&R.owner==='player'&&ccapHead(R.pid||'me')===h)n++}return n}
function ccapFull(P){return!!(ccapOn()&&P&&!P.sworn&&!ccapDecl(P)&&ccapCount(P)>=CCAP.max)}
function ccapWhy(P){if(!ccapFull(P))return'';const n=ccapCount(P);
  return`Your company holds ${n} system${n===1?'':'s'}: a company that hasn't declared a faction holds at most ${CCAP.max}. Declare a faction (Company screen, Allegiance; it takes a Station of the head's own) to hold more.`}
// a base an undeclared company at its cap would take goes to the Freeport Compact instead
function ccapRebel(R,P,how){const prev=R.owner,sid=R.sid;if(prev==='player'&&R.stock){inv.addAll(dStore(R),R.stock);R.stock={}}
  R.owner='neutral';delete R.pid;R.sell={};R.buy={};R.crew=[];delete R.was;R.rebel={from:prev,T:S.T,fav:{}};
  R.name=`${DEF[sid].name} ${R.pst?'Station':'Depot'}`;if(S.distress)S.distress=S.distress.filter(d=>d.sid!==sid);try{sectorOwnerReset()}catch(e){}
  try{fallSwap(sid,R,'neutral')}catch(e){}
  const nm=(()=>{try{return coName(P)}catch(e){return'A company'}})();
  if(!STRAT_SIM())allFeed(`⚑ ${R.name} (${DEF[sid].name}) was ${how} by ${nm}, but a company that hasn't declared a faction holds at most ${CCAP.max} systems: its garrison has declared for the Freeport Compact.`,'news');
  return prev}
{const o=depFresh;depFresh=function(P){const w=ccapWhy(P);if(w)return w;return o.apply(this,arguments)}}
{const o=depFromLair;depFromLair=function(P,L){const w=ccapWhy(P);if(w)return w;return o.apply(this,arguments)}}
{const o=dlWhy;dlWhy=function(P,R){const r=o.apply(this,arguments);if(r)return r;return ccapWhy(P)}}
{const o=dlGive;dlGive=function(R,P){if(R&&P&&ccapFull(P)&&!(R.owner==='player'&&ccapHead(R.pid||'me')===ccapHead(pkeyOf(P))))return ccapRebel(R,P,'taken from inside');return o.apply(this,arguments)}}
{const o=bdKeepBase;bdKeepBase=function(R,P){if(R&&P&&ccapFull(P)){const prev=R.owner;ccapRebel(R,P,'stormed');R.hull=Math.round(R.hMax*.33);R.shield=0;
    if(FAC_IDS.includes(prev))try{standHit(P,prev,60,'station')}catch(e){}
    try{feed(`Your company holds ${CCAP.max} systems and hasn't declared a faction: ${DEF[R.sid].name}'s garrison went over to the Freeport Compact. Declare to keep what you take.`,'warn')}catch(e){}return}
  return o.apply(this,arguments)}}
