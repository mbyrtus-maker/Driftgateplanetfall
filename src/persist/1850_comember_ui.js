//@src persist/1850_comember_ui.js
// ============================================================ a company member's Company screen is the company's (Matt, 21 Dec 2026)
// "GMan has joined the company and is an officer but the company screen doesn't allow him to do anything but setup a company (which
// he should not be able to do while an officer in another company)." Persistent test copy only; builds on 1112_comembers.js and
// 1115_coofficers.js. Before, a member who owns no company of their own opened the Company screen (key 0) on their own empty
// company ("Set up your company"), and the dock's Company tab was the setup page; running the company took finding Members →
// "Run <company>'s bases". Now, for a member of a company who has no funded company of their own:
//  - Officer and up: the Company screen always runs the company (Overview, Holdings, Jobs, Products, as 1115 does after its
//    button), with no "Back to my own" (there is none). Members is still there. A demotion below Officer ends it at once.
//  - Recruit and Associate: the Company screen opens on Members (their company, their rank, pay in and draw); the sections for a
//    company of their own are hidden, as they have none.
//  - Setting up a company of your own is refused while you are a member of another (the server refuses `coprof`'s first save;
//    leave the company first). The dock's Company tab opens the Company screen instead of the setup page, Allegiance's
//    "Set up my company" and the dock's next-step hint point to the company you are in.
// A pilot who already owns a company and is also a member elsewhere keeps both as before. UI and one refusal: nothing in S
// changes, no goods or credits move, the ledger is untouched.
// (the guest) the company I am a member of, if I own none of my own; with my rank in it
function cmuMem(){try{if(!CMON()||!S||!S.player||S.unb)return null;const me=typeof cmoReal==='function'?cmoReal():cmMe(),P=cmPil(me)||S.player;if(coFunded(P))return null;
  const own=cmMemberOf(me);if(!own||!cmLive(own)||!coFunded(cmPil(own)))return null;return{own,me,r:cmRankIn(own,me)}}catch(e){return null}}
// ---- the server: no company of your own while you are a member of another
{const o=coSave;coSave=function(P,arg){try{if(P&&CMON()&&!coFunded(P)){const own=cmMemberOf(pkeyOf(P));if(own)return`You are a member of ${cmCoName(own)}: a pilot belongs to one company. Leave it (Company screen → Members) before setting up your own.`}}catch(e){console.error(e)}
  return o.apply(this,arguments)}}
// ---- the Company screen
{const o=renderCompany;renderCompany=function(){const el=$('company');let M=null;
  if(el&&!el.hidden&&NET.cl&&(M=cmuMem())){
    if(M.r>=CMO_RANK){if(cmAs!==M.own&&!CMO_SW){cmAs=M.own;if(coSec==='identity')coSec='overview'}}
    else{if(cmAs)cmAs=null;if(coSec!=='members'){coSec='members';coTab=uxTabFor(coSec);coUxTab=coTab}}}
  const r=o.apply(this,arguments);
  try{if(M&&el&&!el.hidden){const tb=$('coTabs'),B=$('coBody');
      if(M.r>=CMO_RANK){const b=B&&B.querySelector('button[data-co="cmoback"]');if(b)b.remove();
        if(coSec==='members'&&B){const g=[...B.querySelectorAll('button[data-co="cmorun"]')];for(const x of g){const box=x.closest('.uxgoal');if(box)box.remove()}}}
      else{if(tb)for(const b of [...tb.querySelectorAll('button[data-arg]')])if(b.dataset.arg!=='members')b.remove();
        if(B&&coSec==='members'&&!B.querySelector('.cmu-note'))B.insertAdjacentHTML('afterbegin',`<div class="uxgoal cmu-note" style="margin:0 0 12px"><span style="flex:1">You are ${/^[AEIOU]/.test(CM_RANK[M.r].n)?'an':'a'} ${esc(CM_RANK[M.r].n)} of <b>${esc(cmCoName(M.own))}</b>. Officers and up run its bases (crews, markets, jobs, upgrades) from this screen; ask ${esc(cmName(M.own))} for a promotion.</span></div>`)}
      $('coTitle').textContent=cmCoName(M.own)}}catch(e){console.error(e)}
  return r}}
// "Back to my own" means nothing without a company of your own
{const o=coClick;coClick=function(act,arg){if(act==='cmoback'&&NET.cl&&cmuMem()&&cmuMem().r>=CMO_RANK){coErr='';uxGo('overview');renderCompany();return}return o.apply(this,arguments)}}
// ---- the dock: the Company tab, its number key and Allegiance's button open the Company screen
function cmuOpen(){const el=$('company');if(!el)return;el.hidden=false;if($('map'))$('map').hidden=true;if($('help'))$('help').hidden=true;coErr='';renderCompany()}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(((act==='tab'&&arg==='dcomp')||act==='coprof')&&NET.cl&&cmuMem()){dockErr='';cmuOpen();return}return o.apply(this,arguments)},'1850_comember_ui');}
{const o=dockTop;dockTop=function(i){try{const T=DOCK_TOP[i];if(T&&T[0]==='company'&&NET.cl&&cmuMem()){dockErr='';cmuOpen();return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const M=NET.cl&&cmuMem(),B=$('dBody');if(M&&B){const run=M.r>=CMO_RANK,co=esc(cmCoName(M.own)),rk=esc(CM_RANK[M.r].n);
      const art=/^[AEIOU]/.test(rk)?'an':'a',txt=run?`You are ${art} ${rk} of ${co}: you run its bases from the Company screen.`:`You are ${art} ${rk} of ${co}.`;
      if(dockTab==='dcomp')B.innerHTML=`<div id="dcoBody"><div class="uxgoal" style="margin:0 0 14px"><span style="flex:1">${txt} A pilot belongs to one company, so you can't set up your own while you are in it.</span><button class="btn sm pri" type="button" data-act="coprof">Open the Company screen ›</button></div></div>`;
      else for(const b of [...B.querySelectorAll('button[data-act="coprof"]')]){b.textContent='Open the Company screen';const s=b.previousElementSibling;if(s&&/set up your company/i.test(s.textContent))s.textContent=txt}}}catch(e){console.error(e)}return r},'1850_comember_ui');}
// the dock's next-step hint offers the company you are in, not setting up your own
{const o=nextStep;nextStep=function(c,P){const s=o.apply(this,arguments);try{if(s&&s.act==='coprof'&&NET.cl){const M=cmuMem();if(M){const co=cmCoName(M.own);
      return M.r>=CMO_RANK?{t:`Run ${co}'s bases`,d:`As ${CM_RANK[M.r].n} you run its crews, markets, jobs and upgrades from the Company screen, paid from its treasury.`,act:'coprof',arg:'',btn:'Company screen'}
        :{t:`Your company: ${co}`,d:`You are ${/^[AEIOU]/.test(CM_RANK[M.r].n)?'an':'a'} ${CM_RANK[M.r].n}. Pay into its treasury from the Company screen's Members section.`,act:'coprof',arg:'',btn:'Company screen'}}}}catch(e){console.error(e)}return s}}
