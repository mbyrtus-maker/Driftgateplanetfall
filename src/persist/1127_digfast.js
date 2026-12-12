//@src persist/1127_digfast.js
// ============================================================ Laser digging at 1% a second, and the hold a find needs (Matt, 12 Dec 2026; persistent galaxy only)
// "Mining the ancient wreck takes forever. Please speed up the progression of the laser mining", then (after 4x faster): "ok no.
// 1% per second. Also you need to tell the player what size hull they need to hold the core turns out I need 57t on a medium
// miner is only 49t". Every dig site (RU.sz[..].lt, 517_ruins.js) now takes 100 s of beam in any miner that can cut it (the Vault
// still takes a Heavy Miner). The core cut is still the last 20% with the same rule. A find comes out whole into your hold at the
// end (ruRecover), so the journal and the dig readout now say how many tonnes it needs free, against what you have, from the start.
const DIG_T=100;
for(const k in RU.sz){const D=RU.sz[k];if(D&&D.lt)D.lt=D.lt.map(v=>v>0?DIG_T:0)}
function rlTime(sec){sec=Math.max(0,Math.round(sec));return sec<120?`${sec} s`:`${Math.round(sec/6)/10} min`}
rlMins=function(s,heavy){return RU.sz[s.sz].lt[heavy?1:0]*(1-(s.dig||0))}
function digNeed(s){return Math.ceil(invMass(s.loot||{}))}
function digRoom(P,p){const cap=p&&p.st&&p.st.cargo!=null?p.st.cargo:(fitStats(P).cargo||0);return Math.floor(cap-invMass(P.cargo||{}))}
// the readout while digging says so as soon as the hold can't take it
{const o=ruDig;ruDig=function(p,P,s,dt){const r=o.apply(this,arguments);try{if(!s.spent&&s.dig<.99&&ruDigRate(P,s)>0){const m=digNeed(s),room=digRoom(P,p);
  if(m>room)ldSay(p,`${ruName(s)}: ${Math.floor(s.dig*100)}% · hold too small: it needs ${m} t free, you have ${room} t. Empty your hold or bring a bigger miner.`,true)}}catch(e){console.error(e)}return r}}
