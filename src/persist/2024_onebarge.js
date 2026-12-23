//@src persist/2024_onebarge.js
// ============================================================ One Mining barge per asteroid field (Matt, 22 Dec 2026; persistent galaxy only)
// Matt, with a screenshot of six Sluices piled up in one field: "LOL no. There's should be like 1 barge for multiple miners in a roid
// farm." The overseer's "better gear" step moves its weakest miner up to the next hull it can afford, and 2009_mbarge.js had put the
// barge on the end of that ladder, so every Heavy Miner of a rich company became a barge. See PLANETFALL_DESIGN.md, "One Mining barge per field".
//  - A base has at most one crew with a Mining barge, whoever hires it.
//  - The overseer hires one only for a base with OBG.miners other crews mining; with the hangar full of Heavy Miners it swaps one of
//    them for the barge. No other miner ever moves up to one.
//  - The Bulk Freighter sat on the end of the haulers' ladder the same way: an overseer now keeps one per base.
//  - Extra barge crews in a running galaxy keep their pilot and job and go back to Heavy Miners. What the company paid for the barge
//    over a Heavy Miner comes back from the Freeport Compact, which it was paid to.
const OBG={miners:2,every:60,back:'dredger'};
function obgHas(R,cls){return(R&&R.crew||[]).filter(c=>c.cls===cls).length}
function obgMiners(R){return(R.crew||[]).filter(c=>c.job==='mine'&&c.cls!=='mbarge'&&DEP.mine[c.cls]).length}
function obgRich(P,cls,k){return(S.econ.treasury[P.co&&P.co.w]||0)>=hullPrice(cls)*k&&hullRatingOK(P,cls)}
{const o=crewHire;crewHire=function(R,P,cls){if(cls==='mbarge'&&obgHas(R,'mbarge'))return`${R.name} has a Mining barge already: one serves all the miners in its field.`;return o.apply(this,arguments)}}
{const o=ovHireCls;ovHireCls=function(P,R){let c=o.apply(this,arguments);try{if(c==='mbarge'&&obgMiners(R)<OBG.miners)c=OV_G.mine.slice().reverse().find(k=>hullRatingOK(P,k))||null;
  if(c==='bulkfr'&&obgHas(R,'bulkfr'))c=['bulker','freighter','courier'].find(k=>hullRatingOK(P,k))||null}catch(e){console.error(e)}return c}}
// the ladders for this base: the big hull is a rung only while the base has none
{const o=ovCrewGrow;ovCrewGrow=function(P,R){const m=OV_G.mine,h=OV_G.haul,C=(R.crew||[]).filter(c=>m.includes(c.cls));
  const barge=!obgHas(R,'mbarge')&&obgMiners(R)>OBG.miners&&C.every(c=>c.cls===OBG.back)&&obgRich(P,'mbarge',MB.ovK);
  OV_G.mine=barge?[...m,'mbarge']:m;OV_G.haul=obgHas(R,'bulkfr')||!obgRich(P,'bulkfr',BF.ovK)?h.filter(k=>k!=='bulkfr'):h;try{return o.apply(this,arguments)}finally{OV_G.mine=m;OV_G.haul=h}}}
// ---- a galaxy that has them already
function obgTidy(){for(const id in S.stations){const R=S.stations[id];if(!R||R.owner!=='player')continue;const L=(R.crew||[]).filter(c=>c.cls==='mbarge');
  const P=xPilotOfKey(R.pid||'me'),A=P&&P.ov&&P.ov.crew0&&P.ov.crew0[R.sid];if(A){let n=0;for(let i=0;i<A.length;i++)if(A[i]==='mbarge'&&n++)A[i]=OBG.back}
  if(L.length<2)continue;let cr=0;const each=Math.max(0,hullPrice('mbarge')-Math.max(800,hullPrice(OBG.back)));
  for(const c of L.slice(1)){for(const k in WORLDS)for(const e of WORLDS[k].ents.slice())if(e.crewId===c.id&&e.alive)inW(WORLDS[k],()=>despawn(e));
    c.cls=OBG.back;delete c.mb;if(P)cr+=coFunded(P)?transfer('neutral',P.co.w,each):runAs(P===S.player?null:pkeyOf(P),()=>transfer('neutral','player',each))}
  if(cr)eco(R,'hire',cr,'extra Mining barges handed back');
  if(P)keyFeed(R.pid||'me',`${R.name}: one Mining barge stays with its miners; ${L.length-1} extra ${L.length>2?'crews go':'crew goes'} back to Heavy Miners. ${fmt(cr)} cr came back.`,'good')}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training&&S.T>=(S.obgT||0)){S.obgT=S.T+OBG.every;obgTidy()}}catch(e){console.error(e)}return r},'2024_onebarge');}
