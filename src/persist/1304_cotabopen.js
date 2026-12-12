//@src persist/1304_cotabopen.js
// ============================================================ the dock's Company tab opens the Company screen (Matt, 12 Dec 2026)
// "Company tab should open the company screen once its been created. The current profile page should be moved to identity once
// its been made and the initial treasury installed." Persistent test copy only (main is deprecated).
// Before: the dock's Company tab (481_coux.js, dcompHtml) showed the setup page; once the company was set up and funded it showed a
// header with an "Open the Company screen" button over the whole profile, the same profile the Company screen has under Identity →
// Profile. Now:
//  - Before the company has its treasury (coFunded false: no name saved or no deposit yet) the tab is the setup page, unchanged.
//  - Once it has its treasury, the tab (a click or its number key) opens the Company screen as key 0 does: where you left it, the
//    Overview the first time. The dock's tab you were on stays selected underneath; closing the Company screen returns to it.
//  - The profile (name with its Rename button, look, fees, the treasury's deposit and withdraw) lives only in Company → Identity →
//    Profile. The moment the deposit goes in (at once on the host; with the server's reply and sync for a guest) the dock leaves
//    the setup page for its Overview and the Company screen opens at Identity → Profile, so the pilot sees where the profile went.
//  - A pilot who only runs someone else's company (an Officer, 1115_coofficers.js) has no company of their own: the tab stays
//    their setup page.
// UI only: nothing in S changes, no action is sent, the ledger is untouched.
function ctoFunded(){try{return!!(S&&!S.unb&&S.player&&(!S.training||S.training.by)&&typeof coFunded==='function'&&coFunded(S.player))}catch(e){return false}}
// open the Company screen (where it was, or at a section given as uxgo's "sec:sub")
function ctoOpen(at){const el=$('company');if(!el||!S)return;if(at){coClick('uxgo',at);return}
  el.hidden=false;if($('map'))$('map').hidden=true;if($('help'))$('help').hidden=true;coErr='';renderCompany()}
// the tab's click
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='tab'&&arg==='dcomp'&&ctoFunded()){dockErr='';ctoOpen();return}return o.apply(this,arguments)},'1304_cotabopen');}
// the tab's number key
{const o=dockTop;dockTop=function(i){try{const T=DOCK_TOP[i];if(T&&T[0]==='company'&&ctoFunded()){dockErr='';ctoOpen();return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// on the setup page when the treasury goes in (or sent there by another button): leave it for the Overview and open Identity → Profile
{RDOCK_H.on(null,o=>function(){try{if(dockTab==='dcomp'&&ctoFunded()){dockTab='home';const dk=$('dock');if(dk&&!dk.hidden)setTimeout(()=>{try{ctoOpen('identity:profile')}catch(e){console.error(e)}},0)}}catch(e){console.error(e)}
  return o.apply(this,arguments)},'1304_cotabopen');}
