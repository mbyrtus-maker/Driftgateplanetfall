// ==== The Jobs board's fight jobs in five kinds, and corvette jobs seen from any hull (Matt, 11 Dec 2026; persistent test copy only)
// Matt: "In the job menu create some new categories instead of Fight - Bounties (add culls here as well), Escorts, Raids, Guard -
// Create a separate category for Brood (all brood missions here). Corvette is still strangely 0 jobs."
// The board's Fight tab becomes five tabs (Haul, Mine, Bounties, Escorts, Raids, Guard, Brood, Scout, ...):
//   Bounties  bounties and culls (an Unbound cull, a war bounty), outlaws' Wanted posters, the Dread Pirate, an assassination
//   Escorts   convoy escorts (the powers' supply and refit-parts convoys: the old separate Escort tab joins here), makers' freighters
//   Raids     convoy raids and plunder, strikes, interdiction, sabotage, capital hunts, outpost claims, air support for an attacker
//   Guard     Defend contracts, counter-attacks, guarding a miner, breaking a gate lock, air support for a defender, pod rescues
//   Brood     every job against the Brood (a Brood hunt, a purge, a raid on a Brood convoy, a defence against a swarm), from any kind
// Only the board is sorted this way: each job keeps its own kind (fight) for everything else (the job you fly, its issuer's bounties,
// the Comms jobs list, the HUD), so the board puts its rows' kinds back once it is drawn. Combat hulls open the board on All.
// Corvette jobs were only listed while you flew a corvette, so in any other hull the Corvette tab read 0 though every power's
// station and every freeport posts two or three. They are now listed in any hull too, marked "Needs a corvette", and taken in one.
const JOB_CAT={bounty:'Bounties',escort:'Escorts',raid:'Raids',guard:'Guard',brood:'Brood'};
let JB_CAT=false;
const JB_CAT_SH={bounty:'15,2 18,11 28,11 20,17 23,27 15,21 7,27 10,17 2,11 12,11',escort:'15,3 26,9 26,18 15,27 4,18 4,9',raid:'15,2 24,26 15,20 6,26',guard:'4,4 26,4 26,16 15,27 4,16',brood:'15,3 24,8 27,18 19,27 11,27 3,18 6,8'};
Object.assign(JB_SH,JB_CAT_SH);
// the kind a board row is shown under (null: its own)
function jobCat(j){if(!j||j.pin)return null;const ty=j.ty;if(ty!=='fight'&&ty!=='cvesc'&&ty!=='haul'&&ty!=='mine'&&ty!=='scout')return null;
  const t=String(j.title||'').replace(/<[^>]+>/g,'');if(/\bBrood\b/i.test(t))return'brood';if(ty==='haul'||ty==='mine'||ty==='scout')return null;
  const pre=jobPre(j.id),id=String(j.id).slice(pre.length+1);
  try{
    if(pre==='bty'){const b=btyAll().find(x=>String(x.id)===id);return b&&b.vs==='brood'?'brood':'bounty'}
    if(pre==='dfj'){const d=dfjAll().find(x=>String(x.id)===id);return d&&d.att==='brood'?'brood':'guard'}
    if(pre==='olw'||pre==='dp')return'bounty';
    if(pre==='ce'||pre==='mfe'||pre==='cve')return'escort';
    if(pre==='igd'||pre==='gl')return'guard';
    if(pre==='cv'){const t2=(S.traders||[]).find(x=>String(x.id)===id.split(':')[0]);return t2&&t2.side==='brood'?'brood':'raid'}
    if(pre==='cl')return'raid';
    if(pre==='bk')return/^Assassinate/i.test(t)?'bounty':'raid';
    if(pre==='op'){const ev=(S.events||[]).find(x=>String(x.id)===id);if(ev&&ev.att==='brood')return'brood';return/^Join the push/.test(String(j.sub||''))?'raid':'guard'}
    if(pre==='o'){const C=myCamp(),o=C&&sideOf(C).find(x=>String(x.id)===id);if(o&&(o.kind==='purge'||o.vs==='brood'||o.att==='brood'))return'brood';return o&&o.kind==='counter'?'guard':'raid'}
    if(pre==='pw'){const[sid,side]=id.split(':'),w=S.pw&&S.pw[sid]&&S.pw[sid].war;if(!w)return'raid';const foe=side===w.att?w.def:w.att;return foe==='brood'?'brood':side===w.att?'raid':'guard'}
    if(pre==='pjx')return'guard';
  }catch(e){}
  return ty==='cvesc'?'escort':'raid'}
// the board's kinds: Fight's place taken by the five, the old Escort tab folded into Escorts, "Depot missions" shortened to
// Depot so the tabs keep to one line
function jcTypes(T){const o={};for(const k in T){if(k==='fight')Object.assign(o,JOB_CAT);else if(k==='cvesc')continue;else o[k]=k==='depot'?'Depot':T[k]}for(const k in JOB_CAT)if(!o[k])o[k]=JOB_CAT[k];return o}
// while the board is drawn: the five kinds in your hull's order (so the jobs your hull is for still come first)
{const o=jobFit;jobFit=function(){const L=o.apply(this,arguments);if(!JB_CAT)return L;const out=[];for(const k of L)if(k==='fight')out.push(...Object.keys(JOB_CAT));else out.push(k);return out}}
// the rows get their board kind (outermost layer: every other file's rows are in by now)
JOBS_H.on(null,o=>function(){const out=o.apply(this,arguments);if(JB_CAT&&Array.isArray(out))for(const j of out){const c=jobCat(j);if(c&&!j._ty0){j._ty0=j.ty;j.ty=c}}return out},'987_jobcats');
{const o=jbBoard;jbBoard=function(c,P){if(JB_BM||!S||S.unb)return o.apply(this,arguments);
  const T0=Object.assign({},JOB_TY),T1=jcTypes(T0),fresh=jbDefKey!==(P.cls+'|'+jbDockN);for(const k in JOB_TY)delete JOB_TY[k];Object.assign(JOB_TY,T1);JB_CAT=true;
  try{let h=o.apply(this,arguments);
    // a combat hull opens on All (its jobs are now in five tabs), still ranked first
    if(fresh&&JOB_CAT[jobFilter]){jobFilter='all';jobSel=null;for(const j of JOBS_LAST||[])if(j._ty0){j.ty=j._ty0;delete j._ty0}h=o.apply(this,arguments)}
    return h}
  finally{JB_CAT=false;for(const k in JOB_TY)delete JOB_TY[k];Object.assign(JOB_TY,T0);for(const j of JOBS_LAST||[])if(j._ty0){j.ty=j._ty0;delete j._ty0}}}}
// ---- corvette jobs on the board in any hull: listed, marked, not taken
JOBS_H.on(null,o=>function(c,P,srcs){const out=o.apply(this,arguments);try{if(S.unb||S.training||!c||c.kind!=='station'||!P||P.cls==='corvette'||!Array.isArray(out))return out;
  const gold=!((pxOf(P).cnt||{}).cvgold);
  for(const J of cvJobOffers(c,P)){const sid=(J.steps.find(s=>s.sid)||{}).sid||null,hops=sid&&HOP[P.sector]?HOP[P.sector][sid]||0:0,tot=cvJobTotal(J)+cvJobBonus(J),mods=[...new Set(J.steps.map(s=>cvJobNeeds(s.k)).filter(Boolean))].map(k=>cvMod(k)[1]).join(' · ')||'any corvette';
    out.push({id:J.id,by:J.f,sid:sid||P.sector,ty:'corv',title:`${gold?'★ ':''}${esc(J.title)} · ${J.steps.length} tasks`,sub:esc(J.steps.map(s=>cvJobName(s.k)).join(', '))+' · '+esc(mods),hops,where:hops?`${hops} jump${hops>1?'s':''}`:'here',payN:tot,
      pay:`${fmt(tot)} cr${gold?' · ★ story bonus':''}`,gold,need:'Needs a corvette: fly one here (Hangar or shipyard) to take it',btn:null,
      detail:()=>cvJobDetail(J,P,false)})}}catch(e){console.error(e)}return out},'987_jobcats');
