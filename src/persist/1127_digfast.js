//@src persist/1127_digfast.js
// ============================================================ Laser digging four times faster (Matt, 12 Dec 2026; persistent galaxy only)
// "Mining the ancient wreck takes forever. Please speed up the progression of the laser mining." Every dig site's beam time
// (RU.sz[..].lt, Medium/Light then Heavy Miner, 517_ruins.js) is a quarter of what it was: a Small ruin 90 s (45 s Heavy), a
// Large ruin or an ancient wreck 4 min (2 min), a capital wreck 5 min (2.5), the Vault 3.75 min (Heavy only). The core cut is
// still the last 20% and the same rule (beam off over 3 s cracks it). What a dig yields is unchanged.
const DIGFAST=4;
for(const k in RU.sz){const D=RU.sz[k];if(D&&D.lt)D.lt=D.lt.map(v=>v/DIGFAST)}
function rlTime(sec){sec=Math.max(0,Math.round(sec));return sec<120?`${sec} s`:`${Math.round(sec/6)/10} min`}
rlMins=function(s,heavy){return RU.sz[s.sz].lt[heavy?1:0]*(1-(s.dig||0))}
