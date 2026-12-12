//@src persist/1115_coofficers.js
// ============================================================ Officers run the company's bases (Matt, 12 Dec 2026)
// "Officers should be able to run bases." Persistent galaxy copy only; builds on 1112_comembers.js. A member of rank 3 (Officer)
// or up gets "Run <company>'s bases" in Members. The Company screen then shows the owner's company (Overview, Holdings, Jobs,
// Products) under a banner, and its buttons act for the company: crews (hire, set to work, let go), guards, markets and fees,
// posted jobs, base upgrades, Station buildings, capital ships, patrols and escorts, the production queue and the overseer.
// They are paid for exactly as when the owner clicks them: from the company treasury. Kept to the owner: the treasury's
// deposit and withdraw, the company profile, the brand, declaring a faction, the black market, and anything needing the owner
// docked at a base (building modules from the dock). Members and Identity stay your own while you run the company.
// On the server the guest's order carries `as` (the owner's id); the host checks the rank and the list below, then runs the
// order as the owner (runAs) and notes it in the company's log. No goods move by this file: the ledger is untouched.
const CMO_ACTS=new Set(['crewjob','crewhire','crewfire','hgguard','feeset','cofeeall','mkset','depotup','staup','stabld','capbld','zmpatrol','zmescort','pjpost','pjcancel','pqdev','pqcancel','ovset','ovdis','rgset','rgsleep','rgwake','rgdis']);
const CMO_WORD={crewjob:'set a crew to work',crewhire:'hired a crew',crewfire:'let a crew go',hgguard:'sent a guard',feeset:'set a fee',cofeeall:'set the fees',mkset:'changed a market',depotup:'upgraded a base',staup:'upgraded a Station',stabld:'built a Station building',capbld:'ordered a capital ship',zmpatrol:'ordered a patrol',zmescort:'ordered an escort',pjpost:'posted a job',pjcancel:'cancelled a job',pqdev:'queued production',pqcancel:'cancelled production',ovset:'set the overseer',ovdis:'dismissed the overseer'};
const CMO_RANK=3;
let cmAs=null,CMO_SW=null;
function cmoOK(own,pid){return!!own&&own!==pid&&cmLive(own)&&coFunded(cmPil(own))&&cmRankIn(own,pid)>=CMO_RANK}
// (the guest) is the Company screen running someone else's company right now?
function cmoReal(){return CMO_SW||cmMe()}
function cmoActive(){if(!cmAs||!CMON()||!NET.cl)return false;if(!cmoOK(cmAs,cmoReal())){cmAs=null;return false}return true}
function cmoSwapSec(){return coSec!=='members'&&coSec!=='identity'}
// (while swapped, S.player is the owner's record: CMO_SW keeps who is really at the screen, and a nested call doesn't swap again)
function cmoWith(fn){if(CMO_SW)return fn();const own=cmPil(cmAs),o0=S.player;if(!own)return fn();CMO_SW=cmMe();S.player=own;try{return fn()}finally{S.player=o0;CMO_SW=null}}
// ---- the host: an order carrying `as` runs as the owner, if the sender's rank allows and the order is a base order
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='act'&&m.as&&NET.host){try{const c=MP.cl[L.peer],pid=c&&c.ready&&c.pid,own=String(m.as);if(!pid||!S.pilots[pid])return;
      let err='';if(!CMON())err='Company members are for the persistent galaxy.';else if(!cmoOK(own,pid))err=`Only Officers and up of ${cmCoName(own)} run its bases.`;
      else if(!CMO_ACTS.has(m.act))err='That is for the company\'s owner.';
      else{try{err=runAs(own,()=>{dockErr='';dockAction(m.act,String(m.arg||''));return dockErr})}catch(x){err='That did not work.';console.error(x)}
        if(!/^(No |Not |Only |You |That |Nothing|Can't)/.test(err||'')){const C=cmCo(own);cmLog(C,`${cmName(pid)} (${CM_RANK[cmRankIn(own,pid)].n}) ${CMO_WORD[m.act]||m.act}`);cmBroadcast()}
        try{const oc=readyCl().find(x=>x.pid===own);if(oc)sendPR(oc,false,true)}catch(x){}}
      send(L,{t:'actr',err:String(err||''),co:1});try{send(L,syncMsg(c))}catch(x){}}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
// ---- the guest: orders from the Company screen carry `as` while running the company
{const o=netSend;netSend=function(m){try{if(m&&m.t==='act'&&cmoActive()&&cmoSwapSec()&&$('company')&&!$('company').hidden&&!m.as)m.as=cmAs}catch(e){}return o.apply(this,arguments)}}
{const o=coClick;coClick=function(act,arg){
  if(act==='cmorun'){if(cmoOK(String(arg),cmMe())){cmAs=String(arg);uxGo('holdings');coErr=''}else coErr='Only Officers and up run the company\'s bases.';renderCompany();return}
  if(act==='cmoback'){cmAs=null;coErr='';uxGo('overview');renderCompany();return}
  if(act!=='cm'&&act!=='sec'&&cmoActive()&&cmoSwapSec()){if(act==='uxdev'){coErr='Building modules needs the owner docked at the base.';renderCompany();return}return cmoWith(()=>o.apply(this,arguments))}
  return o.apply(this,arguments)}}
{const o=renderCompany;renderCompany=function(){if(!cmoActive())return o.apply(this,arguments);const el=$('company');if(!el||el.hidden)return o.apply(this,arguments);
  const r=cmoSwapSec()?cmoWith(()=>o.apply(this,arguments)):o.apply(this,arguments);
  try{const tb=$('coTabs'),B=$('coBody'),own=cmAs,R=CM_RANK[cmRankIn(own,cmoReal())];if(tb){const b=tb.querySelector('button[data-arg="identity"]');if(b)b.remove()}
    if(coSec==='identity'){coSec='holdings';return renderCompany()}
    if(B&&cmoSwapSec())B.insertAdjacentHTML('afterbegin',`<div class="uxgoal" style="margin:0 0 12px;border-color:#7ad9a7aa;background:#7ad9a70d"><span style="flex:1">Running <b>${esc(cmCoName(own))}</b> for ${esc(cmName(own))} as ${esc(R.n)}: crews, markets, jobs and upgrades here are paid from the company treasury.</span><button class="btn sm" type="button" data-co="cmoback">Back to my own</button></div>`);
    $('coTitle').textContent=cmCoName(own)}catch(e){console.error(e)}return r}}
// the Members section: the way in, for Officers and up
{const o=cmHtml;cmHtml=function(P){let h=o.apply(this,arguments);try{const me=cmMe(),mem=cmMemberOf(me);if(mem&&cmoOK(mem,me)&&NET.cl){
      const btn=`<div class="uxgoal" style="margin:0 0 10px"><span style="flex:1">As ${esc(CM_RANK[cmRankIn(mem,me)].n)} you run ${esc(cmCoName(mem))}'s bases: crews, markets, jobs, upgrades and buildings, paid from its treasury.</span><button class="btn sm pri" type="button" data-co="cmorun" data-arg="${esc(mem)}">Run ${esc(cmCoName(mem))}'s bases</button></div>`;
      const i=h.indexOf('<div class="act" style="margin:0 0 8px;display:flex');h=i>=0?h.slice(0,i)+btn+h.slice(i):h+btn}}catch(e){console.error(e)}return h}}
