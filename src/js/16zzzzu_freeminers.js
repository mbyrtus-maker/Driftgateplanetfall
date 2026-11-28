//@src 16zzzzu_freeminers.js
// ============================================================ a new base's three Light Miners (user, 25 Nov 2026)
// "When you establish a depot (and this goes for faction powers as well) or a station it comes with 3 free light miners.
// They begin working for free for that depot / station." A Depot founded by you or by a power, and a Station you upgrade
// to, starts with FM.n Light Miners already on its miner roster: no wages, no build wait and no materials (a starter miner
// carries no kit, so nothing is made from nothing), launched at once. Miners lost later are rebuilt from the store as before
// (a Light Miner's kit is 2 Alloy Plate, 2 Conduit and spare drones; your Depot Kit's makings go into the new store for that).
const FM={n:3,cls:'skiff'};
function fmKit(srcs){const ld=loadout('miner',1,FM.cls),dr=ld.drone||0;delete ld.drone;if(!takeFrom(ld,srcs))return null;
  let have=0;for(const s of srcs)have+=s.drone||0;const n=Math.min(dr,have);if(n>0){takeFrom({drone:n},srcs);ld.drone=n}return ld}
function fmSeed(R,extra){if(NET.cl||!R||!S.stations[R.sid])return 0;const key='S.'+R.sid,st=mrSite(key);if(!st||!mrOn(st))return 0;
  const M=(S.mrs=S.mrs||{}),f=st.owner;let ro=M[key];if(!ro||ro.f!==f)ro=M[key]={f,sid:R.sid,m:[],t:S.T,nid:1};let n=0;
  // (user, 25 Nov 2026: "Miners are not launching from my depot") truly free: a starter miner carries no kit (a roster miner's
  // hull is not a good; its kit is only what a rebuild costs), so no goods are needed and none are made
  while(ro.m.length<FM.n){ro.m.push({id:ro.nid++,c:FM.cls,load:{},live:false,next:S.T,free:1});n++}R.fm=1;
  // (user, 25 Nov 2026: "Just established a depot I'm not seeing the miners launch?") they launched 15-30 s later, on the next
  // population pass; now they come out of the base at once when you are in its system
  if(n){ro.t=S.T+MR.build;try{if(W&&W.sid===R.sid)mrLive(false)}catch(e){console.error(e)}}return n}
function fmMsg(n){return n?` ${n} Light Miner${n>1?'s':''} came with it and ${n>1?'are':'is'} heading out to mine this system, free (no wages).`:''}
// your Depot: the kit's miner makings go into its store, then the three Light Miners are fitted from them
dmBuilt=function(P,before,srcs){const R=Object.values(S.stations).find(x=>dmOn(x)&&!before.has(x.sid));if(!R)return'';const mk={};for(const k in DM.kit){const n=Math.min(DM.kit[k],countIn(k,srcs));if(n>0)mk[k]=n}
  if(Object.keys(mk).length){takeFrom(mk,srcs);inv.addAll(R.stock=R.stock||{},mk)}const n=fmSeed(R);if(n)return fmMsg(n);const m=dmSeed(R);
  return m?` ${m} miner${m>1?'s':''} launched from its store: they mine this system.`:` It has no miners yet: put ${lackText(DM.kit,{})} in its store and it builds them.`};
// your Station: topped up to three if its depot had fewer
{const o=staUp;staUp=function(P,R){const r=o.apply(this,arguments);try{if(String(r).startsWith('✓')&&R&&R.pst)return r+fmMsg(fmSeed(R))}catch(e){console.error(e)}return r}}
// a power's new depot
{const o=completeBuild;completeBuild=function(ev,src){const had=!!S.stations[ev.sector],r=o.apply(this,arguments);try{const R=S.stations[ev.sector];if(!had&&R&&FACTIONS[R.owner]&&R.kind==='depot')fmSeed(R,[src])}catch(e){console.error(e)}return r}}
// ---- (user, 25 Nov 2026: "Why when I establish a depot do the unbound and brood head straight for it", then: "newly
// established player depots get a grace period for 20 minutes") your first Depot is off every side's strike list for
// DGR.t seconds (planOffensive skips a station whose R.grace is still ahead). It was the Unbound's only legal target, and
// one of the Brood's best, the moment it went up.
const DGR={t:1200};let dgrNew=false;
// (user, 25 Nov 2026: "Grace period only applies to 1st player created depot for that established player faction") once per
// company: P.depGrace marks it used
{const o=depMake;depMake=function(P){const R=o.apply(this,arguments);dgrNew=false;try{if(R&&P&&!P.depGrace){R.grace=S.T+DGR.t;P.depGrace=1;dgrNew=true}}catch(e){}return R}}
function dgrMsg(r){const g=dgrNew;dgrNew=false;return String(r).startsWith('✓')&&g?r+` Your first Depot: no strike will target it for ${Math.round(DGR.t/60)} minutes.`:r}
{const o=depFresh;depFresh=function(P){return dgrMsg(o.apply(this,arguments))}}
{const o=depFromLair;depFromLair=function(P,L){return dgrMsg(o.apply(this,arguments))}}
// a depot of yours from before (its miners may have been lost to the roster bug fixed on 25 Nov, and a store with no
// makings never rebuilt them) gets its three free Light Miners once
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.stations)for(const sid in S.stations){const R=S.stations[sid];if(R&&R.owner==='player'&&R.kind==='depot'&&!R.fm)fmSeed(R)}}catch(e){console.error(e)}return r}}
// ---- (user, 28 Nov 2026: option 3, "We are breaking our economy time for this so we can fast track the galaxy a little") the
// Brood's match for the powers' free miners: each new Bloom Node grows its FM.n grazers at once (the economy exception is
// written down in CLAUDE.md). A war check after the powers' free miners had the Brood at 2% of galaxies (20% before).
FM.brood=3;
function fmBrood(){if(NET.cl||!S||S.training)return;for(const R of bloomNodes())if(!R.fm){const n0=FM.n;FM.n=FM.brood;try{fmSeed(R)}finally{FM.n=n0}}}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{fmBrood()}catch(e){console.error(e)}return r}}
