// ==== Docking on the galaxy server does a guest's arrival work (Matt, 13 Dec 2026: "Do a bug sweep as guest on persistent server to
// make sure there are no other host only bugs"; persistent test copy only)
// Docking does work beyond opening the screen: freight and black-market runs hand over their goods and pay, a courier's or a
// company's job counts the stop, a convoy job's step completes, the fixers note the station as a contact (black-market work), and
// the drone bay and shields are seen to. All of it was written as wrappers on openDock, which runs on the docking pilot's own
// screen. A guest's openDock runs on the guest, where most of it is skipped (!NET.cl) or undone by the next state sync, and the
// server's dock handler (hDock) opened no dock screen, so on the galaxy server none of it happened for a pilot:
//  - freight (601_paybal) taken from the Jobs board could never be delivered, and freight can't be sold, so it sat in the hold;
//  - black-market runs (121_smuggling, 139_wrack, 514_unbjoin), convoy-job legs (574_cvjobs) and company job stops (502_pjobs) were
//    never handed over or paid;
//  - no station was ever a black-market contact (187_blackmarket), so a guest had no black-market offers and "Request work" said
//    "Dock at a power's station first" while docked at one.
// Now the server, when it has docked a guest, runs openDock for them inside runAs (so every wrapper works on that pilot, as for
// the host), with the dock screen itself kept off the server's page. The guest's own screen no longer pretends to deliver freight.
let DKA_QUIET=0;
function dkaArrive(pid){const P=S.pilots&&S.pilots[pid];if(!P||!P.docked)return;const D=$('dock'),hid=D?D.hidden:true,oTab=dockTab,oErr=dockErr;
  DKA_QUIET++;try{runAs(pid,()=>{openDock()})}catch(e){console.error(e)}finally{DKA_QUIET--;if(D)D.hidden=hid;dockTab=oTab;dockErr=oErr}
  const c=Object.values(MP.cl).find(x=>x.pid===pid&&x.ready);if(c)try{sendPR(c,false,true);send(c.L,syncMsg(c))}catch(e){console.error(e)}}
// the dock screen is not drawn on the server's page while it does a guest's arrival
RDOCK_H.on(null,o=>function(){if(DKA_QUIET)return;return o.apply(this,arguments)},'1499_dockarrive');
{const o=hDock;hDock=function(c,m){const pid=c&&c.pid,P=pid&&S.pilots&&S.pilots[pid],was=P&&P.docked;const r=o.apply(this,arguments);
  try{if(S&&S.glen==='persist'&&NET.host&&P&&!was&&P.docked)dkaArrive(pid)}catch(e){console.error(e)}return r}}
// a guest's screen: freight is delivered by the server (it was handed over and paid only on the guest's copy, then undone)
{const o=frDeliver;frDeliver=function(){if(NET.cl)return;return o.apply(this,arguments)}}
// a pilot already docked when they join (or docked before this build) knows that station's fixers too
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(NET.host&&S&&S.pilots&&!S.unb)for(const pid in S.pilots){const P=S.pilots[pid];if(P&&P.docked==='station'&&S.stations[P.sector]){P.bmMet=P.bmMet||{};P.bmMet[P.sector]=1}}}catch(e){console.error(e)}return r},'1499_dockarrive');}
