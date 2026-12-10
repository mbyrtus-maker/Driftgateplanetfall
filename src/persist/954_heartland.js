//@src persist/954_heartland.js
// The Bloom's heartland, part 2 (the systems themselves are in 899_heartmap.js): each heartland system has an overgrown planet, and
// its traffic is the Bloom's own (Brood patrols and grazers, as at the hive) rather than a power home's miners, patrols and haulers.
PLANETS.rb={name:'Rootmother',type:'jungle'};PLANETS.sp={name:'Sporewell',type:'jungle'};
{const o=popWants;popWants=function(){const d=W&&DEF[W.sid];if(d&&d.heart)return[['patrol','brood',2,1,4],['miner','brood',3,1]];return o.apply(this,arguments)}}
// The heartland is a floor, not a head start: it isn't counted in a side's systems (controlCounts), as the freeports aren't. Every rule
// that reads the Brood's size (its ramp, the surge bar, the powers' Brood check and the Accord, the leaders, Ascendancy's 24 of 42)
// was set for a Brood that opens on the Bloom alone; counting the heartland, the Brood opened on 3 against the powers' 2.5, the
// powers' Brood check (more systems than this power) fired at once and held them back from neutral space, and a smoke run had the
// Brood on 36 of 48 systems by hour 3. The heartland still gives the Brood two Bloom Nodes that graze, grow ships and can't be lost.
function heartHeld(){let k=0;for(const d of SECTOR_DEFS)if(d.heart&&sectorOwner(d.id)==='brood')k++;return k}
{const o=controlCounts;controlCounts=function(){const n=o.apply(this,arguments);for(const d of SECTOR_DEFS)if(d.heart){const w=sectorOwner(d.id);if(n[w])n[w]-=1}return n}}
// The powers don't strike at the heartland: a Bloom Node there sits behind the hive, and razing it wins nothing (only the Brood may build
// there, and the system stays the Brood's). Without this the powers sent fleet after fleet through the Bloom at it in the first hour,
// and their losses next to Brood space filled the surge meter (a smoke run: 8 strikes at the heartland in 60 minutes, then the
// Brood surged across the galaxy). planOffensive doesn't see the heartland's stations when a power plans.
{const o=planOffensive;planOffensive=function(f){if(!FAC_IDS.includes(f))return o.apply(this,arguments);const hid={};
  for(const d of SECTOR_DEFS)if(d.heart&&S.stations[d.id]&&S.stations[d.id].owner==='brood'){hid[d.id]=S.stations[d.id];delete S.stations[d.id]}
  try{return o.apply(this,arguments)}finally{for(const k in hid)if(!S.stations[k])S.stations[k]=hid[k]}}}
