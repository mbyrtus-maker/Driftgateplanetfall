//@src persist/1862_cmdesk.js
// ============================================================ a company's Officers run its Depot and Station on foot (Matt, 21 Dec 2026)
// "Company desk on board the Cinder Reach depot an officer can't access it." Persistent test copy only; builds on 1112_comembers.js,
// 1115_coofficers.js and 1850_comember_ui.js. Walking a pilot's base (685_depotroom.js) knew only two kinds of officer: a pilot the
// owner let run the base (baseAcc) and an Officer of the owner's declared faction (P.frank). A company member at Officer rank or up
// (S.cmem) was a guest there: the Company desk, the posting desk, the Works and trading consoles, the Station's private rooms and
// the dock's Manage tab were shut. Now such a member is an officer at every base of their company, on foot and at the dock, with
// the officer's rights 685 already gives (the base's crews, market, jobs, fees, guards, buildings and capitals run as the owner on
// the server). The Company desk's "Company screen" button (key 1) opens the Company screen, which for a member with no company of
// their own runs the company (1850_comember_ui.js). Nothing in S changes and no goods move: the ledger is untouched.
// the pilot's own id (the guest's own record is S.player; on the host P is the guest's record under runAs)
function cmdMe(P){try{if(NET.cl&&(!P||P===S.player))return cmMe();return pkeyOf(P)}catch(e){return null}}
// is P a company Officer (or up) of the base's owner?
function cmdOfficer(R,P){try{if(!CMON()||!R||R.owner!=='player')return false;const ow=drKey(R.pid),me=cmdMe(P);return!!me&&cmoOK(ow,me)}catch(e){return false}}
{const o=drRole;drRole=function(R,P){const r=o.apply(this,arguments);try{if(r==='guest'&&cmdOfficer(R,P||S.player))return'officer'}catch(e){console.error(e)}return r}}
// the Company desk: the Company screen button for a company Officer
// (the site object holds its own references to the panel functions, so its fields are wrapped)
{const o=DR_SITE.def.panelHtml;DR_SITE.def.panelHtml=function(H,k){let h=o.apply(this,arguments);try{if(k==='desk'&&H&&H.role==='officer'&&cmdOfficer(H.R,S.player))
    h=h.replace(/<button class="btn" type="button" disabled title="the owner's alone">Company screen · the owner's<\/button>/,`<button class="btn pri" type="button" data-lr="co">Company screen · run ${esc(cmCoName(drKey(H.R.pid)))} <kbd>1</kbd></button>`)}catch(e){console.error(e)}return h}}
{const o=DR_SITE.def.panelKey;DR_SITE.def.panelKey=function(H,n){try{if(H&&H.panel==='desk'&&n===1&&H.role==='officer'&&cmdOfficer(H.R,S.player)){lrPanel('co');return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
