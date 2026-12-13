//@src persist/1424_drone4.js
// ==== Guard drones: four on every drone-bay craft, the bigger hulls' drones stronger (Matt, 13 Dec 2026: "Change on guard
// drones. Each craft gets 4. Light to Heavy. Just increase their effectiveness at medium and heavy from light."; persistent
// test copy only)
// Before: Light Miner and Light Hauler 2 guard drones, Medium 3, Heavy 4 (signature hulls kept their base hull's count). Now
// every hull with a drone bay carries 4, and the size class sets how good each drone is: Light x1, Medium x1.25, Heavy x1.5 on
// the drone's hull, shields and damage. It stacks with the Drone controller's grade and maker. The size is read from the
// hull's old count (2 Light, 3 Medium, 4 Heavy), so a signature hull converted from a Medium or Heavy keeps its size.
// It applies to everyone flying these hulls: pilots (host and guests on the server) and the AI's miners and haulers, whose kit
// now carries 4 drones (built from plate, wire and coil as before). The corvette's Hangar is unchanged (2 drones a berth).
const DR4={n:4,k:{2:1,3:1.25,4:1.5}};
for(const id in CLASSES){const C=CLASSES[id];if(!C||!(C.drones>0)||C.dsz)continue;const old=C.drones;C.dsz=DR4.k[Math.min(4,Math.max(2,old))]||1;C.drones=DR4.n;
  if(typeof C.desc==='string')C.desc=C.desc.replace(/\b\d guard drones\b/,`${DR4.n} guard drones${C.dsz>1?` (+${Math.round((C.dsz-1)*100)}% tougher, harder-hitting)`:''}`)}
function dr4K(cls){return(CLASSES[cls]&&CLASSES[cls].dsz)||1}
// scale a launched drone once, by its mother ship's size class
function dr4Size(d,z){if(!d||d._dsz||z===1)return;d._dsz=1;const h0=d.st.hull,s0=d.st.sCap;d.st={...d.st,hull:h0*z,sCap:s0*z,dmg:d.st.dmg*z};
  d.hull=Math.min(d.st.hull,(d.hull||h0)*z);d.shield=Math.min(d.st.sCap,(d.shield||0)*z)}
// pilots' drones (host's own launch, a guest's ship on the server, a guest corvette's hangar): every path calls drnBuff
{const o=drnBuff;drnBuff=function(P,L){const r=o.apply(this,arguments);try{if(P&&drnCtl(P).on){const z=dr4K(P.cls);for(const d of L||[])if(d&&!d.cvMine)dr4Size(d,z)}}catch(e){console.error(e)}return r}}
// the AI's miners, haulers and garrison ships
{const o=deployDrones;deployDrones=function(e){const r=o.apply(this,arguments);try{const z=dr4K(e&&e.cls);for(const d of(e&&e.drones)||[])dr4Size(d,z)}catch(err){console.error(err)}return r}}
