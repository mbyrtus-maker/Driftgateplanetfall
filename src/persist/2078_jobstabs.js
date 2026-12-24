// ==== The Jobs tab: Current and Black Market, with the intel pick under Scout and Corvette (Matt, 24 Dec 2026; persistent galaxy only)
// Matt: "Under 'Jobs' Just show 'Current' and 'Black Market', Move intel under Scout and corvette jobs."
// The dock's Jobs tab has two views: Current (the job board, was "Jobs") and Black Market. Hire pilots, which a sworn pilot also had
// there at their own power's stations, is now under Pilot. The "Intel work for" line no longer stands above every job: it shows with
// the Scout and Corvette types picked, between the type and filter buttons and the list. What it does is unchanged (112_intel.js).
{const J=DOCK_TOP.find(g=>g[0]==='jobs'),T=DOCK_TOP.find(g=>g[0]==='pilot');
  if(J&&T&&J[2].includes('hire')){J[2]=J[2].filter(k=>k!=='hire');T[2].push('hire')}}
{const o=dockTabsX;dockTabsX=function(tabs){const r=o.apply(this,arguments);try{if(S&&!S.unb)for(const t of tabs){if(t[0]==='jobs')t[1]='Current';else if(t[0]==='bmjobs')t[1]='Black Market'}}catch(e){console.error(e)}return r}}
const JT_INTEL=new Set(['scout','corv']);
// jobsHtml puts the line above the board: held back while it draws, and placed by the board itself, which knows the type picked
let JT_IN=null;
{const o=intelBarHtml;intelBarHtml=function(){const h=o.apply(this,arguments);if(!JT_IN)return h;JT_IN.h=h;return''}}
{const o=jobsHtml;jobsHtml=function(){if(!S||S.unb)return o.apply(this,arguments);const was=JT_IN;JT_IN={h:''};try{return o.apply(this,arguments)}finally{JT_IN=was}}}
{const o=jbBoard;jbBoard=function(){const h=o.apply(this,arguments);if(!JT_IN||!JT_IN.h||JB_BM||!JT_INTEL.has(jobFilter))return h;
  const i=h.search(/<div class="(?:cowrap jb2|empty)">/);return i<0?JT_IN.h+h:h.slice(0,i)+JT_IN.h+h.slice(i)}}
// the texts that say where to find it
GD_NOTES.intel=()=>'New on the Jobs board, under Scout and Corvette: "Intel work for" picks the power your beacon flips, limpets and scans are done for.';
try{const A=ACTS.find(a=>a.n===1),s=A&&A.steps.find(s=>s[0]==='i_intel');
  if(s)s[1]='Sell your intel to a power: at a station\'s Jobs tab, under Scout or Corvette, pick a power by "Intel work for", or buy a Control Marker in its Market'}catch(e){console.error(e)}
