// ==== The Jobs board: a job type, then filters within it; corvette jobs seen from any hull (Matt, 11 Dec 2026; persistent test copy only)
// Matt asked first for the Fight tab to become Bounties (with culls), Escorts, Raids, Guard and Brood, then (same day): "Actually split
// it into two buttons, first button defaults to the ship type you have, Mine/Haul/Fight. Then you can filter or sort those jobs. The new
// categories now become filters under fight. We'll look at other jobs filters next or create them where you see them."
// So the board has two rows. The first is the job type (Haul, Mine, Fight, Scout, Scavenge, Corvette), opened on your hull's type
// (a corvette opens on Corvette). The second filters the chosen type (the Sort stays above the list); a filter shows only when it
// has jobs. Neither row has an All button (Matt): nothing picked is all, and clicking the picked type or filter again turns it off.
//   Fight     Bounties (bounties and culls, Wanted posters, the Dread Pirate, assassinations), Escorts (supply, refit-parts and maker
//             convoys: the old separate Escort tab is folded in), Raids (convoy raids and plunder, strikes, interdiction, sabotage,
//             capital hunts, outpost claims, air support for an attacker), Guard (Defend contracts, counter-attacks, guarding a miner,
//             breaking a gate lock, air support for a defender, pod rescues, defending a power's depot), Brood (every fight job against the Brood)
//   Haul      Freight (freight, makers' freight, contracts), Deliveries (freeport requests, Riftstone), Front line (blockade runs,
//             front-line resupply), Planets (colony, rig and gas jobs)
//   Mine      Ore contracts, Maker quotas
//   Scout     Beacons, Recon, Surveys
//   Scavenge  In space, On planets: every wreck you know of (2108_scavenge.js)
//   Corvette  Combat, Frontier, Intel, Black market, Field (the contract's kind)
// Depot missions (394_depotwork.js) had a Depot type of their own; (Matt, 26 Dec 2026: "Shouldn't depot missions be categorized into
// the main missions?") each now sits with the work it is: Convoy in under Fight / Escorts, Defend under Fight / Guard (Brood when the
// Brood are coming), Sweep under Fight / Raids, Picket under Fight / Guard, Recover the wreck under Scavenge / In space. The row still says which depot to fly to, and they are still taken only there.
// Anything else lands in Other. Only the board sorts this way: each job keeps its own kind for everything else (the job you fly and its
// issuer's bounties, Comms jobs, the HUD); the board puts the kinds back once it is drawn.
// Corvette jobs were only listed while you flew a corvette, so in any other hull the Corvette tab read 0 though every power's
// station and every freeport posts two or three. They are now listed in any hull too, marked "Needs a corvette", and taken in one.
const JOB_SUB={fight:[['bounty','Bounties'],['escort','Escorts'],['raid','Raids'],['guard','Guard'],['brood','Brood']],
  haul:[['freight','Freight'],['deliver','Deliveries'],['front','Front line'],['planet','Planets']],mine:[['contract','Ore contracts'],['quota','Maker quotas']],
  scout:[['beacon','Beacons'],['recon','Recon'],['survey','Surveys']],
  scav:[['space','In space'],['land','On planets']],
  corv:[['combat','Combat'],['frontier','Frontier'],['intel','Intel'],['black','Black market'],['field','Field']]};
// a depot mission's kind: its type and filter on the board
const JB_DPM={def:['fight','guard'],swp:['fight','raid'],conv:['fight','escort'],pick:['fight','guard'],wreck:['scav','space']};
function jcDpm(j){if(j.ty!=='depot'&&j._ty0!=='depot')return null;const m=dpmAll().find(x=>'dpm:'+x.id===String(j.id));if(!m)return null;
  return m.k==='def'&&m.who==='brood'?['fight','brood']:JB_DPM[m.k]||null}
let JB_CAT=false,jobSub='all',JC_ALL=[];
// a fight job's filter
function jobCat(j){const t=String(j.title||'').replace(/<[^>]+>/g,'');if(/\bBrood\b/i.test(t))return'brood';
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
  return j._ty0==='cvesc'?'escort':'raid'}
// any row's filter within its type (null: Other)
function jobSubOf(j){const dm=jcDpm(j);if(dm)return dm[1];const ty=j.ty,pre=jobPre(j.id),t=String(j.title||'').replace(/<[^>]+>/g,'');
  if(ty==='fight')return jobCat(j);
  if(ty==='haul')return['fr','mf','k'].includes(pre)?'freight':['r','rs'].includes(pre)?'deliver':['b','s'].includes(pre)?'front':['pjx','gj'].includes(pre)?'planet':null;
  if(ty==='mine')return pre==='k'?'contract':pre==='oq'?'quota':null;
  if(ty==='scav')return j._scv||'land';
  if(ty==='scout'){if(pre==='bm'||/^Beacon/i.test(t))return'beacon';if(/^Recon/i.test(t)||(pre==='pjx'&&/recon/i.test(t)))return'recon';if(pre==='gj'||pre==='pjx'||/Prospect|Survey/i.test(t))return'survey';return null}
  if(ty==='corv')return/Combat/.test(t)?'combat':/Frontier/.test(t)?'frontier':/Intel/.test(t)?'intel':/Black-market/.test(t)?'black':/Field|Compact/.test(t)?'field':null;
  return null}
// the board's types: the old Escort and Depot missions tabs are folded into the others
function jcTypes(T){const o={};for(const k of['haul','mine','fight','scout','scav',...Object.keys(T)]){if(k==='cvesc'||k==='depot'||!T[k])continue;o[k]=T[k]}return o}
// ---- corvette jobs on the board in any hull: listed, marked, not taken
JOBS_H.on(null,o=>function(c,P,srcs){const out=o.apply(this,arguments);try{if(S.unb||S.training||!c||c.kind!=='station'||!P||P.cls==='corvette'||!Array.isArray(out))return out;
  const gold=!((pxOf(P).cnt||{}).cvgold);
  for(const J of cvJobOffers(c,P)){const sid=(J.steps.find(s=>s.sid)||{}).sid||null,hops=sid&&HOP[P.sector]?HOP[P.sector][sid]||0:0,tot=cvJobTotal(J)+cvJobBonus(J),mods=[...new Set(J.steps.map(s=>cvJobNeeds(s.k)).filter(Boolean))].map(k=>cvMod(k)[1]).join(' · ')||'any corvette';
    out.push({id:J.id,by:J.f,sid:sid||P.sector,ty:'corv',title:`${gold?'★ ':''}${esc(J.title)} · ${J.steps.length} tasks`,sub:esc(J.steps.map(s=>cvJobName(s.k)).join(', '))+' · '+esc(mods),hops,where:hops?`${hops} jump${hops>1?'s':''}`:'here',payN:tot,
      pay:`${fmt(tot)} cr${gold?' · ★ story bonus':''}`,gold,need:'Needs a corvette: fly one here (Hangar or shipyard) to take it',btn:null,
      detail:()=>cvJobDetail(J,P,false)})}}catch(e){console.error(e)}return out},'987_jobcats');
// a row that sits under another type on the board: refit-parts escorts under Fight, depot missions with their work, fallen wrecks under Scavenge
function jcMove(j){if(j.ty==='cvesc')return'fight';if(j.ty==='depot'){const d=jcDpm(j);return d?d[0]:'fight'}if(j.ty==='mine'&&jobPre(j.id)==='pjx')return'scav';return null}
// (the layer that gives the rows their type and filter is in 2108_scavenge.js: it must be the outermost)
// the two rows, counted on every job (a job several powers offer counts once, as on the board)
function jcBar(){const rows=JC_ALL.filter(j=>!(String(j.id).startsWith('bmr:')||j.bm)),seen=new Set(),U=[];for(const j of rows){const k=jbKey(j)||j.id;if(seen.has(k))continue;seen.add(k);U.push(j)}
  const n=f=>U.filter(f).length,btn=(act,k,lab,on,c)=>`<button class="cov${on?' on':''}" type="button" data-act="${act}" data-arg="${k}" aria-pressed="${on}">${lab} ${c}</button>`;
  let h=`<div class="coviews jctype">${Object.entries(JOB_TY).map(([k,lab])=>btn('jfil',k,lab,jobFilter===k,n(j=>j.ty===k))).join('')}</div>`;
  const D=JOB_SUB[jobFilter];if(D){const T=U.filter(j=>j.ty===jobFilter),L=[...D.filter(([k])=>T.some(j=>j._sub===k)||jobSub===k)];if(T.some(j=>!j._sub))L.push(['other','Other']);
    h+=`<div class="coviews jcsub" style="margin-top:-4px;font-size:.92em;opacity:.95"><span class="lab" style="margin:0 6px 0 0;align-self:center">Filter</span>${L.map(([k,lab])=>btn('jsub',k,lab,jobSub===k,T.filter(j=>(j._sub||'other')===k).length)).join('')}</div>`}
  return h}
{const o=jbBoard;jbBoard=function(c,P){if(JB_BM||!S||S.unb)return o.apply(this,arguments);
  const T0=Object.assign({},JOB_TY),fresh=jbDefKey!==(P.cls+'|'+jbDockN);for(const k in JOB_TY)delete JOB_TY[k];Object.assign(JOB_TY,jcTypes(T0));JB_CAT=true;
  try{if(fresh){jobSub='all';if(P.cls==='corvette'&&!S.training){jbDefKey=P.cls+'|'+jbDockN;jobFilter='corv';jobSel=null}}
    if(!JOB_SUB[jobFilter])jobSub='all';
    let h=o.apply(this,arguments);
    // a filter that has emptied: back to the type's All
    if(jobSub!=='all'&&!JC_ALL.some(j=>j.ty===jobFilter&&(j._sub||'other')===jobSub)){jobSub='all';for(const j of JOBS_LAST||[])if(j._ty0){j.ty=j._ty0;delete j._ty0}h=o.apply(this,arguments)}
    h=h.replace(/<div class="coviews">[\s\S]*?<\/div>/,jcBar());
    if(jobSub!=='all')h=h.replace('No jobs of this kind right now. Try All.','No jobs of this kind right now.');
    return h}
  finally{JB_CAT=false;for(const k in JOB_TY)delete JOB_TY[k];Object.assign(JOB_TY,T0);for(const j of JOBS_LAST||[])if(j._ty0){j.ty=j._ty0;delete j._ty0}}}}
// the filter row's clicks; a new type starts on its All
// (Matt, 11 Dec 2026: "Don't have all, default to all and if something is clicked a second time turn off that filter and go back to
// all") no All buttons: nothing picked is all; clicking the picked type or filter again turns it off
DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='jsub'){jobSub=String(arg)===jobSub?'all':String(arg);jobSel=null;renderDock();return}
  if(act==='jfil'&&!JB_BM&&String(arg)===jobFilter&&jobFilter!=='all'){jobFilter='all';jobSub='all';jobSel=null;renderDock();return}if(act==='jfil'&&arg!==jobFilter)jobSub='all';return o.apply(this,arguments)},'987_jobcats');
// ---- (Matt, 11 Dec 2026: "The filters on the jobs menus don't resize the entire screen its jarring. Just resize the jobs screen
// inside the window (so default to max size have open space when its smaller)") on the Jobs tab the dock window keeps its full
// height whatever the filter shows; the list changes inside it and a short one leaves open space below.
try{const st=document.createElement('style');st.textContent='#dock.jbfull>.console{height:100%}#dock.jbfull #dBody{flex:1 1 auto}';document.head.appendChild(st)}catch(e){console.error(e)}
RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const d=document.getElementById('dock');if(d)d.classList.toggle('jbfull',typeof dockTab!=='undefined'&&dockTab==='jobs'&&!!S&&!S.unb)}catch(e){}return r},'987_jobcats');
