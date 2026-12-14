//@src persist/1556_minespread.js
// Miners spread across the rocks (Matt, 14 Dec 2026: "And why is every miner mining the same rock", a screenshot of ten
// miners beaming one asteroid on the galaxy server). Persistent test copy only. See "Miners spread across the rocks" in
// PLANETFALL_DESIGN.md.
// Why they piled up: every in-view rock picker chose the nearest rock with no idea who else was on it.
//  - a company's crews (157_crews.js / 304_crewruns.js crewRock): the rock nearest the base, the same rock for every crew of
//    that base, every time;
//  - independents (340_indep.js indRock), mining contract takers (301_contract.js) and 'near'/'home' pilot traits
//    (343_ptraits.js ptRock): the nearest rock, so ships launched together all chose the same one;
//  - the powers' and the Brood's miners (10_combat.js): the nearest rock plus up to 400 m of noise (most ships launch from
//    one station, so the noise rarely beat the gap), and half of them the nearest feeding-ground point with no noise at all.
// Now every picker counts the ships already on each rock (any ship whose ai.ast is that rock) and passes over a rock with
// MSP.cap on it while a less crowded one is left; among the rest it still takes the nearest (with a little noise), so the
// pickers' own rules (the trait's preference, a wanted ore, feeding grounds for the Brood) are kept. A miner whose rock is
// crowded past the cap moves on every few seconds when a rock two or more ships emptier exists, so saved galaxies spread
// too. Mining itself, rates and the ledger are untouched: only which rock a ship flies to changes. Host/server only.
const MSP={cap:2,noise:300,re:5};
// ships on each rock or point (ai.ast), not counting `skip`
function mspClaims(skip){const m=new Map();for(const x of W.ents){if(x===skip||!x.ai||!x.ai.ast)continue;m.set(x.ai.ast,(m.get(x.ai.ast)||0)+1)}return m}
// the nearest rock in L to `from` with fewer than MSP.cap ships on it, else the least crowded (nearest among those)
function mspPick(e,L,from,C){if(!L||!L.length)return null;C=C||mspClaims(e);from=from||e;let lo=1e9;for(const a of L)lo=Math.min(lo,C.get(a)||0);
  const ok=L.filter(a=>(C.get(a)||0)<Math.max(MSP.cap,lo+1));let best=null,bd=1e18;for(const a of ok){const d=d3(a,from)+rnd(MSP.noise);if(d<bd){bd=d;best=a}}return best}
// the rocks a picker may use in this system
function mspRocks(s,noRift){return s.ast.filter(x=>!x.comet&&!(noRift&&x.rift)&&oreTotal(x)>0)}
// a company's crews: spread around the base rather than all on the one nearest it
{const o=crewRock;crewRock=function(e,b){try{if(W&&S.sectors[W.sid])return mspPick(e,mspRocks(S.sectors[W.sid],true),b)}catch(err){console.error(err)}return o.apply(this,arguments)}}
// pilot traits keep their preference, among the rocks not already crowded
{const o=ptRock;ptRock=function(e,L,SE){try{if(L&&L.length>1){const C=mspClaims(e);let lo=1e9;for(const a of L)lo=Math.min(lo,C.get(a)||0);const ok=L.filter(a=>(C.get(a)||0)<Math.max(MSP.cap,lo+1));if(ok.length)return o.call(this,e,ok,SE)}}catch(err){console.error(err)}return o.apply(this,arguments)}}
// independents: the wanted ore first, then the trait, then the nearest uncrowded rock
{const o=indRock;indRock=function(e,s,I){try{const L=mspRocks(s);if(!L.length)return null;const want=I&&I.run&&I.run.want;
  if(want){const w=L.filter(a=>(a.ore[want]||0)>0);if(w.length)return mspPick(e,w,e)}
  const a=ptRock(e,L,W.stationEnt);if(a)return a;return mspPick(e,L,e)}catch(err){console.error(err)}return o.apply(this,arguments)}}
// is this miner's rock (still) there?
function mspValid(a,s){return !!a&&(a.wpt?oreTotal(a)>0:s.ast.includes(a))}
// a miner on a crowded rock moves on when one two or more ships emptier is left
function mspRebalance(e,s,dt){const ai=e.ai;ai.mspT=(ai.mspT==null?rnd(MSP.re):ai.mspT)-dt;if(ai.mspT>0)return;ai.mspT=MSP.re*rnd(.8,1.2);
  const a=ai.ast;if(!a)return;const C=mspClaims(e),n=C.get(a)||0;if(n<MSP.cap)return;
  const L=a.wpt?wptsIn(s).filter(x=>!x.train):mspRocks(s);let lo=1e9;for(const x of L)if(x!==a)lo=Math.min(lo,C.get(x)||0);
  if(lo<=n-1){ai.ast=null;ai.mo=null}}
{const o=npcThink;npcThink=function(e,dt){try{if(e&&e.ai&&!NET.cl&&W&&!S.training&&!e.gfId&&!e.cvMine){const s=S.sectors[W.sid];
  const mineR=s&&((e.crewId&&e.job==='mine')||(e.indId)||(e.pjRun)||(e.role==='miner'&&e.ai.state!=='return'));
  if(mineR){const ai=e.ai;
    // the powers' and the Brood's miners (and contract takers) pick here, before the old nearest-rock pick sees an empty slot
    if(mspValid(ai.ast,s))mspRebalance(e,s,dt);
    if(!mspValid(ai.ast,s)&&!e.crewId&&!e.indId){ai.ast=null;const tp=typeof ptP==='function'&&e.role==='miner'?ptP(e):null;
      if(!(tp&&tp.rock)){let L;if(e.pjRun)L=mspRocks(s);else{const wp=wptsIn(s).filter(x=>!x.train);L=wp.length&&(e.side==='brood'||Math.random()<.5)?wp:s.ast.filter(x=>!x.comet)}
        const a=mspPick(e,L,e);if(a)ai.ast=a}}}}}catch(err){console.error(err)}return o.apply(this,arguments)}}
