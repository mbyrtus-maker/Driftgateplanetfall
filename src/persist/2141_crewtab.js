//@src persist/2141_crewtab.js
// ==== The Company screen's Jobs tab: no longer blank, and crews in a tab of their own (Matt, 30 Dec 2026; persistent test copy only)
// "Right now the jobs screen is blank": his list still held jobs the overseer had posted for Cindermoss Hold, a colony that has since
// left him. pjTitle knew a base by its station, or by a colony you still own; for one you lost it read a name off nothing and threw,
// so the whole Jobs view failed and the plain list of crews drawn under it (130_depots.js) showed instead, with no jobs.
// A posted job now names its base whoever holds it.
{const o=pjTitle;pjTitle=function(j){const k=j&&j.sid;if(!k||!S||S.stations[k]||DEF[k])return o.apply(this,arguments);
  const c=(S.cols||[]).find(x=>'C'+x.id===k);S.stations[k]={sid:k,name:c?c.name:'a lost colony'};
  try{return o.apply(this,arguments)}finally{delete S.stations[k]}}}
// "Probably leave crew on a separate tab now": Jobs (what you posted, and + Post a job), Crews (your pilots, and + Hire a pilot),
// Black market. The same view draws both; this picks the half, and keeps the pick on the right to that half.
coSub.jobs='posted';
{const o=uxSubs;uxSubs=function(sec){const V=o.apply(this,arguments);return sec==='jobs'&&V?[['posted','Jobs'],...V.map(v=>v[0]==='crews'?['crews','Crews']:v)]:V}}
{const o=jbHtml;jbHtml=function(P){if(!uxOn()||coSec!=='jobs')return o.apply(this,arguments);
  const out=coSub.jobs==='posted',D=myDepots(P),k=pkeyOf(P),
    keys=out?[...pjList().filter(j=>j.pid===k).slice(-12).reverse().map(j=>'p:'+j.id),'post']:[...D.flatMap(R=>(R.crew||[]).map(c=>`c:${R.sid}:${c.id}`)),'hire'];
  coV.crews=out?'out':'mine';if(!keys.includes(coPk.crews))coPk.crews=keys[0];
  let h=o.apply(this,arguments);
  h=h.replace(/<button class="cov[^"]*" type="button" data-co="cov" data-arg="crews:[^>]*>[^<]*<\/button>/g,'')
    .replace(out?/<button class="cov amber"[^>]*data-arg="crews:hire">[^<]*<\/button>/:/<button class="cov amber"[^>]*data-arg="crews:post">[^<]*<\/button>/,'');
  if(D.length&&keys.length===1)h=h.replace(/<div class="colist">(<div class="empty">[^<]*<\/div>)?/,()=>`<div class="colist"><div class="empty">${out?'No posted jobs yet.':'No crews yet.'}</div>`);
  return h}}
