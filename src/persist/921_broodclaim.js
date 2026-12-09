//@src persist/921_broodclaim.js
// The Brood's hold isn't held back by the 24-hour wait (the user, 9 Dec 2026: "No 24-hour wait for the Brood"):
// LEN.floor keeps powers from ascending in a galaxy's first day and within a day of the last Ascendancy, but the Brood holding
// VIC_NEED systems starts its clock at once, so an early Brood surge can become a Devouring.
// (Matt, 9 Dec 2026: "Also put a less severe timer in the brood") the Brood's wait is BRCLAIM.cut shorter than the powers': its hold
// can start 12 h into a galaxy and 12 h after the last Ascendancy (the powers wait 24 h for both).
const BRCLAIM={cut:43200};
{const o=victoryTick;victoryTick=function(){if(!S||S.training||S.glen!=='persist')return o.apply(this,arguments);
  const n=controlCounts(),b=n.brood||0;let top=true;for(const k in n)if(k!=='brood'&&n[k]>b)top=false;
  if(b>=VIC_NEED&&top&&ascArmed('brood')&&!S.dev&&LEN.floor>S.T){const f=LEN.floor;LEN.floor=Math.max(0,f-BRCLAIM.cut);try{return o.apply(this,arguments)}finally{LEN.floor=f}}
  return o.apply(this,arguments)}}
