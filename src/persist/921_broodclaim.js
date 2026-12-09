//@src persist/921_broodclaim.js
// The Brood's hold isn't held back by the 24-hour wait (proposed 9 Dec 2026 after the first week-long run, waiting on the user):
// LEN.floor keeps powers from ascending in a galaxy's first day and within a day of the last Ascendancy, but the Brood holding
// VIC_NEED systems starts its clock at once, so an early Brood surge can become a Devouring.
{const o=victoryTick;victoryTick=function(){if(!S||S.training||S.glen!=='persist')return o.apply(this,arguments);
  const n=controlCounts(),b=n.brood||0;let top=true;for(const k in n)if(k!=='brood'&&n[k]>b)top=false;
  if(b>=VIC_NEED&&top&&ascArmed('brood')&&!S.dev&&LEN.floor>S.T){const f=LEN.floor;LEN.floor=0;try{return o.apply(this,arguments)}finally{LEN.floor=f}}
  return o.apply(this,arguments)}}
