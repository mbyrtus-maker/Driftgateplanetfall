//@src persist/2177_riotdeed.js
// No deed to a Depot that would rebel at once (Matt, 31 Dec 2026: "Yes", asked to stop the stand-in buying Hushfall Depot over and
// over; PLANETFALL_DESIGN.md, "No deed where your own colony riots"). A faction's base rebels when most of the faction's colonies in
// its system are Rioting or worse (pflOvrHour, 1557_pflead.js, checked every minute). His colony Rime Rest in Hushfall stood at
// loyalty 0, so the Depot left within a minute of each purchase, and the stand-in bought its rebel deed again ten minutes later.
// - Nobody in a declared faction is sold a deed that would be lost that way: the broker says which colony riots (dlWhy, so the
//   stand-in, the broker's list and the purchase itself all follow it).
// - The stand-in waits for more than that (Matt, 1 Jan 2027: "AI shouldn't buy a system until it returns to a certain contentedness
//   level"): every colony the faction owns there must stand at loyalty RDQ.buy or better, a new colony's own starting loyalty, and no
//   Brood creep may be on its world, or it would soon turn the base over again. It buys another system's deed meanwhile.
// A colony sold with the deed isn't counted: it starts afresh under its new owner. No goods or credits move here (but for the refund at the end).
const RDQ={buy:60,back:4e6,who:'Harbingers',sid:'hu'};
let RDQ_AI=false;
// the faction's own colonies in this system
function rdqCols(P,sid){if(typeof pflOn!=='function'||!pflOn())return[];const k=ascpPfOf(pkeyOf(P));return k?(S.cols||[]).filter(c=>c.sid===sid&&c.owner==='player'&&ascpPfOf(c.pid)===k):[]}
{const o=dlWhy;dlWhy=function(P,R){const r=o.apply(this,arguments);if(r||!R||dlBrood(R))return r;
  try{const L=rdqCols(P,R.sid),B=L.filter(c=>loyState(c)>=3);
    if(B.length*2>L.length)return`Your colony ${B[0].name} there is rioting: the base would rebel again within a minute. Raise its loyalty to ${LOY.st[2][1]} first (stock what it needs, guard it, burn any Brood nests near it).`;
    if(RDQ_AI&&L.length){const c=L.find(c=>loyOf(c)<RDQ.buy);if(c)return`${c.name}'s loyalty is ${Math.round(loyOf(c))}: waiting for ${RDQ.buy}.`;if(S.pw&&S.pw[R.sid]&&S.pw[R.sid].creep>CSW.min)return`Waiting for the Brood creep near ${L[0].name} to be cleared.`}}catch(e){console.error(e)}
  return r}}
{const o=rgExpand;rgExpand=function(){RDQ_AI=true;try{return o.apply(this,arguments)}finally{RDQ_AI=false}}}
// ---- the refund (Matt, 1 Jan 2027: "Restore $4m credits to Harbingers"): what the loop cost goes back to his company treasury, once.
// The Freeport Compact was paid it, so it comes out of the Compact's treasury: nothing is made. Should the Compact be short, it pays
// what it has over 250,000 cr and the rest as it can. Only the galaxy where that faction lost Hushfall this way is touched.
function rdqBack(){const B=S.rdqB;if(B&&B.left<=0)return;let b=B;
  if(!b){const P=Object.values(S.pilots||{}).find(P=>P&&!P.retired&&P.decl&&P.decl.name===RDQ.who&&coFunded(P));if(!P||!(S.rebLog||[]).some(x=>x[1]===RDQ.sid&&x[2]==='pf:'+pkeyOf(P)))return;b=S.rdqB={pid:pkeyOf(P),left:RDQ.back}}
  const P=(S.pilots||{})[b.pid];if(!P||!coFunded(P))return;const n=Math.min(b.left,Math.floor((S.econ.treasury.neutral||0)-250000));if(n<Math.min(b.left,1000))return;
  const got=transfer('neutral',P.co.w,n);if(!(got>0))return;b.left-=got;
  const m=`The Freeport Compact returned ${fmt(got)} cr to ${P.decl?P.decl.name:'your company'}'s treasury for the Hushfall Depot deeds.`;keyFeed(b.pid,`✔ ${m}`,'good');if(P.ov)ovLog(P,m,'good')}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&S.glen==='persist'&&!NET.cl&&!S.training&&S.T>=(S.rdqT||0)){S.rdqT=S.T+60;rdqBack()}}catch(e){console.error(e)}return r},'2177_riotdeed');
