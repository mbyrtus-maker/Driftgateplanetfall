//@src persist/2177_riotdeed.js
// No deed to a Depot that would rebel at once (Matt, 31 Dec 2026: "Yes", asked to stop the stand-in buying Hushfall Depot over and
// over; PLANETFALL_DESIGN.md, "No deed where your own colony riots"). A faction's base rebels when most of the faction's colonies in
// its system are Rioting or worse (pflOvrHour, 1557_pflead.js, checked every minute). His colony Rime Rest in Hushfall stood at
// loyalty 0, so the Depot left within a minute of each purchase, and the stand-in bought its rebel deed again ten minutes later.
// - Nobody in a declared faction is sold a deed that would be lost that way: the broker says which colony riots (dlWhy, so the
//   stand-in, the broker's list and the purchase itself all follow it).
// - The stand-in waits for more than that: most of the faction's colonies there must be Content or better, or strain would soon turn
//   the base over again. It buys another system's deed meanwhile.
// A colony sold with the deed isn't counted: it starts afresh under its new owner. No goods or credits move here.
let RDQ_AI=false;
// the faction's own colonies in this system that stand at state st or worse, when they are most of them
function rdqBad(P,sid,st){if(typeof pflOn!=='function'||!pflOn())return null;const k=ascpPfOf(pkeyOf(P));if(!k)return null;
  const L=(S.cols||[]).filter(c=>c.sid===sid&&c.owner==='player'&&ascpPfOf(c.pid)===k),B=L.filter(c=>loyState(c)>=st);
  return B.length*2>L.length?B[0]:null}
{const o=dlWhy;dlWhy=function(P,R){const r=o.apply(this,arguments);if(r||!R||dlBrood(R))return r;
  try{const c=rdqBad(P,R.sid,RDQ_AI?2:3);
    if(c)return`Your colony ${c.name} there is ${loyState(c)>=3?'rioting':'restless'}: the base would rebel again within a minute. Raise its loyalty to ${LOY.st[2][1]} first (stock what it needs, guard it, burn any Brood nests near it).`}catch(e){console.error(e)}
  return r}}
{const o=rgExpand;rgExpand=function(){RDQ_AI=true;try{return o.apply(this,arguments)}finally{RDQ_AI=false}}}
