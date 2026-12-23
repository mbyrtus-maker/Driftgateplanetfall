//@src persist/1991_bcnpay.js
// ==== Beacons last 4 hours, AI scouts leave most held ones alone, and riskier systems pay more (Matt, 22 Dec 2026: "Beacons
// should stay flipped a lot longer on the persistent server the rest of the timings are ok" / "Beacons should also increase pay
// based on risk"; persistent test copy only)
// - A held beacon still locks for 3 minutes; the open time after it, before it drops to neutral, is 4 hours (BCN_FADE, set in
//   CONST.txt). The 10-second hold and the 10-minute limit on a pilot's pay stay.
// - 4 hours alone did little: AI scouts took half of all beacons out of their power's own space within about 20 minutes. An AI
//   scout now takes a held beacon only from a power it is hostile to, and less often (a chance of BPK.ai each 10 s, in view and out
//   of view). Neutral beacons and pilots' own flips are as before.
// - The flip bonus, the pay a minute and a mission's bounty follow the system's risk: x1 in safe space, x1.6 in deep or contested
//   space (as risky freight and surveys pay), x2.5 in a pirate den, a hive or a Brood-held system. The power pays it, as before.
const BPK={k:[1,FRT.riskK,2.5],lab:['','risky system','very dangerous system'],flip:BCN_FLIP,res:BCN_RES,ai:.05,aiG:.02,soon:600,n:0,tick:0};
function bpkTier(sid){const d=DEF[sid];if(!d)return 0;return d.kind==='den'||broodHeld(sid)?2:frRisk(sid)?1:0}
function bpkK(sid){return BPK.k[bpkTier(sid)]}
// run fn with the bonus and residual of this system in force, and long times written in hours
function bpkAt(sid,fn){const a=BCN_FLIP,b=BCN_RES,k=bpkK(sid);BCN_FLIP=Math.round(BPK.flip*k/5)*5;BCN_RES=Math.round(BPK.res*k);BPK.n++;
  try{return fn()}finally{BCN_FLIP=a;BCN_RES=b;BPK.n--}}
{const o=fmtT;fmtT=function(t){if(BPK.n>0&&t>=3600){const m=Math.floor(t/60);return`${Math.floor(m/60)} h ${m%60} min`}return o.apply(this,arguments)}}
{const o=keyFeed;keyFeed=function(k,msg){if(BPK.n>0&&typeof msg==='string'){const a=[...arguments];a[1]=msg.replace(`within ${BCN_FADE/60} minutes`,`within ${BCN_FADE/3600} hours`);return o.apply(this,a)}return o.apply(this,arguments)}}

// ---- AI scouts and held beacons. A flip with no pilot behind it (by null) is an AI's
function bpkAiMay(B,side){return!B||!B.owner||B.owner===side||hostile(side,B.owner)}
{const o=beaconFlip;beaconFlip=function(sid,side,by){const B=S.beacons&&S.beacons[sid],me=this,ar=arguments;
  if(B&&B.owner&&B.owner!==side&&!by){if(!bpkAiMay(B,side))return;
    // out of view beaconTick has already rolled .22 (.08 at a hostile station): thin it to BPK.ai (BPK.aiG)
    if(BPK.tick){const R=S.stations[sid],g=R&&R.owner&&hostile(side,R.owner);if(Math.random()>(g?BPK.aiG/.08:BPK.ai/.22))return}}
  return bpkAt(sid,()=>o.apply(me,ar))}}
{const o=beaconSecure;beaconSecure=function(sid){const me=this,ar=arguments;return bpkAt(sid,()=>o.apply(me,ar))}}
// in view: a scout rolls the same chance every 10 s, then goes for it until it is flipped
{const o=scoutBeaconGoal;scoutBeaconGoal=function(e){const B=o.apply(this,arguments);if(!B||!B.owner||B.owner===e.side)return B;
  if(!bpkAiMay(B,e.side))return null;const key=B.owner+':'+B.T;
  if(e.bpkGo===key)return B;
  if(e.bpkAt==null||S.T>=e.bpkAt){e.bpkAt=S.T+10;const R=S.stations[W.sid],g=R&&R.owner&&hostile(e.side,R.owner);if(Math.random()<(g?BPK.aiG:BPK.ai)){e.bpkGo=key;return B}}
  return null}}
// and one only passing a rival's beacon doesn't flip it
{const o=bcnFlipper;bcnFlipper=function(e){const r=o.apply(this,arguments);if(!r||r.by||!e.npc)return r;const B=S.beacons&&S.beacons[W.sid];
  if(!B||!B.owner||B.owner===r.side||bcnState(B)==='locked')return r;
  if(!bpkAiMay(B,r.side))return null;return e.bcnJob||e.bpkGo===B.owner+':'+B.T?r:null}}
{const o=capBeaconJob;capBeaconJob=function(M,f){const B=o.apply(this,arguments);return B&&!bpkAiMay(B,f)?null:B}}

// ---- pay a minute by risk: paid here for each system, so the loop inside finds nothing left to pay
const bpkResid=fbScoutWrap(function(){for(const sid in S.beacons){const B=S.beacons[sid];if(!B.owner||!B.by)continue;
  const end=Math.min(bcnSec(B)+BCN_LOCK+BCN_FADE,(B.byT||B.T||0)+BCN_RES_T);
  bpkAt(sid,()=>{while(S.T-B.pay>=BCN_EVERY&&B.pay+BCN_EVERY<=end){const k=B.by;if(!isMe(k)&&NET.on&&!(S.pilots&&S.pilots[k])){B.pay+=BCN_EVERY;break}
    B.pay+=BCN_EVERY;payKey(k,B.owner,BCN_RES)}})}});
{const o=beaconTick;beaconTick=function(){if(NET.cl||!S.beacons)return o.apply(this,arguments);try{bpkResid()}catch(e){console.error(e)}
  BPK.tick=1;try{return o.apply(this,arguments)}finally{BPK.tick=0}}}
// ---- a mission's bounty by risk, set once as it is posted
{const o=bcnMissionsTick;bcnMissionsTick=function(){const old=new Set();for(const f in S.bcnMis||{})for(const m of S.bcnMis[f]||[])old.add(m.id);const r=o.apply(this,arguments);
  if(!NET.cl)for(const f in S.bcnMis||{})for(const m of S.bcnMis[f]||[])if(!old.has(m.id)&&!m.rk){m.rk=bpkK(m.sid);m.reward=Math.round(m.reward*m.rk/5)*5}return r}}

// ---- the screens: each system's own figures
{const o=beaconChip;beaconChip=function(){const me=this,ar=arguments;return W?bpkAt(W.sid,()=>o.apply(me,ar)):o.apply(me,ar)}}
HUD_H.on(null,o=>function(){const me=this,ar=arguments;return W?bpkAt(W.sid,()=>o.apply(me,ar)):o.apply(me,ar)},'1991_bcnpay');
JOBS_H.on(null,o=>function(){const L=o.apply(this,arguments);if(Array.isArray(L))for(const j of L)if(j&&String(j.id).startsWith('bm:')&&j.sid){const t=bpkTier(j.sid);
  if(t)j.sub=`${j.sub} · ${BPK.lab[t]}, pays ×${BPK.k[t]}`;const d=j.detail;if(typeof d==='function')j.detail=function(){const me=this,ar=arguments;return bpkAt(j.sid,()=>d.apply(me,ar))}}return L},'1991_bcnpay');
{const o=missionsHtml;missionsHtml=function(){const h=o.apply(this,arguments);return typeof h==='string'?h.replace(`usual ${BCN_FLIP} cr flip bonus and ${BCN_RES} cr/min residual`,`usual ${BCN_FLIP} cr flip bonus and ${BCN_RES} cr/min residual, more in riskier systems,`):h}}
// the map's side panel: the time left in hours, your own pay there, and what a flip pays in this system
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{const el=$('mapSide'),B=S&&S.beacons&&S.beacons[mapSel];if(B&&el){
  const s=[...el.querySelectorAll('.kv > span')].find(x=>x.textContent==='Beacon'),b=s&&s.nextElementSibling;if(b&&!el.querySelector('.bpkmap'))bpkAt(mapSel,()=>{
    const st=bcnState(B),mine=B.by&&isMe(B.by);
    if(B.owner)b.textContent=`${FAC(B.owner).short}${B.T?' · held '+fmtT(S.T-B.T):''} · ${st==='locked'?'secured '+fmtT(bcnLeft(B)):'can be flipped, neutral in '+fmtT(bcnLeft(B))}${mine?` · yours, ${BCN_RES} cr/min`:''}`;
    const t=bpkTier(mapSel);b.insertAdjacentHTML('afterend',`<span class="bpkmap">Beacon pay</span><b>${BCN_FLIP} cr a flip, ${BCN_RES} cr/min${t?` · ${BPK.lab[t]} ×${BPK.k[t]}`:''}</b>`)})}}catch(e){console.error(e)}return r}}
