//@src persist/1307_cotabopen.js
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
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='tab'&&arg==='dcomp'&&ctoFunded()){dockErr='';ctoOpen();return}return o.apply(this,arguments)},'1307_cotabopen');}
// the tab's number key
{const o=dockTop;dockTop=function(i){try{const T=DOCK_TOP[i];if(T&&T[0]==='company'&&ctoFunded()){dockErr='';ctoOpen();return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// on the setup page when the treasury goes in (or sent there by another button): leave it for the Overview and open Identity → Profile
{RDOCK_H.on(null,o=>function(){try{if(dockTab==='dcomp'&&ctoFunded()){dockTab='home';const dk=$('dock');if(dk&&!dk.hidden)setTimeout(()=>{try{ctoOpen('identity:profile')}catch(e){console.error(e)}},0)}}catch(e){console.error(e)}
  return o.apply(this,arguments)},'1307_cotabopen');}
// ---- the treasury's buttons on Overview → Summary too (Matt, 12 Dec 2026: "The treasury buttons should duplicate in the new overview
// screen"): the same Deposit and Withdraw buttons as Identity → Profile, under the tiles, for the company's owner (an Officer running
// someone else's company never gets them, as on the Profile). They send the same cotr action, run by the server for a guest.
function ctoTrBtns(P){if(!P||!coFunded(P)||(typeof CMO_SW!=='undefined'&&CMO_SW))return'';const t=S.econ.treasury[P.co.w]||0;
  return`<div class="act" style="margin:10px 0 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span class="lab" style="margin:0 6px 0 0">Treasury</span>${[10000,50000].map(n=>`<button class="btn sm" type="button" data-co="cotr" data-arg="in:${n}" ${P.credits<n?'disabled':''}>Deposit ${fmt(n)}</button>`).join('')}${[10000,50000].map(n=>`<button class="btn sm" type="button" data-co="cotr" data-arg="out:${n}" ${t<n?'disabled':''}>Withdraw ${fmt(n)}</button>`).join('')}<button class="btn sm" type="button" data-co="cotr" data-arg="out:all" ${t<1?'disabled':''}>Withdraw all</button></div>`}
{const o=uxOverview;uxOverview=function(P){const h=o.apply(this,arguments);try{const b=ctoTrBtns(P);if(!b)return h;const k=h.indexOf('<div class="lab" style="margin-top:14px">Needs you');
    return k>=0?h.slice(0,k)+b+h.slice(k):b+h}catch(e){console.error(e)}return h}}
