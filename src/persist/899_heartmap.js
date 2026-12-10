//@src persist/899_heartmap.js
// The Bloom's heartland (Matt, 10 Dec 2026: "add 2 more bloom systems to the map that start as heartland for the brood with planets").
// Persistent build only, loaded right after 02_state.js (src/persist/EARLY.txt) so every table built from the map later (HOP, the
// pirates' routes, the ore lists) includes them. Two deep systems behind the Bloom, each linked only to it, so a power reaches them
// through the hive. Each is a Brood home system (home:'brood'), as the powers' frontier systems are theirs: the game starts a Bloom
// Node there, only the Brood may build there, and with no station the system still counts as the Brood's. Each has a planet
// (951_heartland.js adds them to PLANETS). Brood systems that can be held go from 42 to 44; Ascendancy still needs 24, a majority.
const HEART=[{id:'rb',name:'The Rootbed',x:0.44,y:0.535,kind:'deep',home:'brood',heart:1,ores:{fe:4,cu:3,ir:3,xc:2}},
  {id:'sp',name:'Sporefall',x:0.56,y:0.535,kind:'deep',home:'brood',heart:1,ores:{fe:3,cu:4,ir:3,xc:2}}];
function heartGates(d){return NEIGH[d.id].map(n=>{const e=DEF[n],a=Math.atan2(e.y-d.y,e.x-d.x),h=Math.round(((hashStr(d.id+n)%2400)-1200)*1.25);return{to:n,x:Math.round(Math.cos(a)*2500*SPACE),y:h,z:Math.round(Math.sin(a)*2500*SPACE)}})}
for(const d of HEART){SECTOR_DEFS.push(d);DEF[d.id]=d;NEIGH[d.id]=['bl'];NEIGH.bl.push(d.id);LINKS.push(['bl',d.id])}
for(const id of ['bl',...HEART.map(d=>d.id)])GATES[id]=heartGates(DEF[id]);
