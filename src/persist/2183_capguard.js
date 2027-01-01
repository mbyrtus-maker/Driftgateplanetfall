//@src persist/2183_capguard.js
// ==== The powers' idle capitals guard their own systems (Matt, 1 Jan 2027: "wtf is going on here", nine capitals of three powers parked
// at Rustmere; he chose "Hunt the Queen, then guard home"; persistent test copy only)
// frigOrders (04_strategy.js) gives a system with no station a bonus and marks down every system somebody else holds. With the truce on
// and his faction holding most of the map, the only empty systems left were Rustmere and Starless Fold, so 12 of the powers' 14
// capitals sat there for half a day with nobody to fight. The hunt for the Queen is in 1322_queenhunt.js. Here:
//  1. a carrier, destroyer or escort with no group whose pick is an empty system with nothing in it to fight guards one of its own side's stations instead:
//     one under attack first, then one next to an enemy, then the nearest, and one no other lead of its side is guarding.
//  2. on its way there, or to the Queen, it (and an escort on its way to its lead) goes round systems whose guns would fire on it when there is a way round (psvHop).
//  3. an escort falling back for repairs, or hunting the Queen, is let go by its group (655_capgroup.js): the group's orders took it back
//     every tick, so a badly damaged Halcyon escort stood at Rustmere for a day.
const CPG={on:true,hop:.5,same:4,edge:1,hit:6,stay:1};
function cpgOn(){return!!(CPG.on&&S&&!S.training&&!NET.cl&&S.glen==='persist')}
// nothing to do at sid: no station, and no enemy capital
function cpgIdleAt(t,sid){const R=S.stations[sid];return!(R&&R.hull>0)&&!(S.frigates||[]).some(o=>o!==t&&o.hull>0&&o.sector===sid&&hostE(t.side,o))}
function cpgPost(t){let best=null,bs=-1e9;for(const sid in S.stations){const R=S.stations[sid];if(!R||R.owner!==t.side||!(R.hull>0)||R.rebel||!HOP[t.sector]||HOP[t.sector][sid]==null)continue;
    let sc=-CPG.hop*HOP[t.sector][sid]+(sid===t.sector?CPG.stay:0);
    for(const o of S.frigates||[])if(o!==t&&o.hull>0&&o.side===t.side&&!isEsc(o)&&!o.qh&&(o.dest||o.sector)===sid)sc-=CPG.same;
    if((NEIGH[sid]||[]).some(n=>{const N=S.stations[n];return N&&N.hull>0&&hostile(t.side,N.owner)}))sc+=CPG.edge;
    if((S.events||[]).some(e=>e.type==='offensive'&&e.sector===sid&&e.stage!=='done'&&e.att!==t.side))sc+=CPG.hit;
    if(sc>bs){bs=sc;best=sid}}return best}
{const o=frigOrders;frigOrders=function(t){const s=o.apply(this,arguments);try{if(s&&cpgOn()&&cgSide(t)&&!(isEsc(t)&&t.grp!=null)&&!t.qh&&!t.crt&&cpgIdleAt(t,s)){const g=cpgPost(t);if(g){t.gd=g;return g}}}catch(e){console.error(e)}return s}}
{const o=frigHop;frigHop=function(t){const n=o.apply(this,arguments);try{if(n&&n!==t.dest&&!t.jumpTo&&cpgOn()&&cgSide(t)&&(t.qh||t.gd&&t.gd===t.dest||isEsc(t)&&t.grp!=null))return psvHop(t)||n}catch(e){console.error(e)}return n}}
let CPG_PRE=0;
{const o=cgSide;cgSide=function(t){if(CPG_PRE&&t&&isEsc(t)&&(t.crt||t.qh))return false;return o.apply(this,arguments)}}
{const o=cgPre;cgPre=function(){if(!cpgOn())return o.apply(this,arguments);CPG_PRE=1;try{return o.apply(this,arguments)}finally{CPG_PRE=0}}}
