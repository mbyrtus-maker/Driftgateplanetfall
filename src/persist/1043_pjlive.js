// ==== A posted job's contractor never stuck "live" without a ship (Matt, 11 Dec 2026; persistent test copy only)
// Matt: "is that conduit ever coming?" His Supply job (20 Conduit to Cinder Reach Depot), taken by an independent, showed
// "under way" with "16666666051:50 left" and never arrived.
// Two faults:
//   - The run was stuck. While a contractor's ship flies in an open system its run is marked live (301_contract.js), and the
//     clock out of sight skips live runs: the ship itself delivers. A save keeps the ship's hold on the run but also keeps the
//     live mark, so when the galaxy is loaded again (the server restarts, for instance after a new build) there is no ship and no
//     clock: the job waits forever. Only opening that very system again would have put the ship back. Now the host's job clock
//     drops the live mark from any run whose ship is in no open system, and the run carries on along the lanes with its load
//     (respawned at once if its system is open). A job stuck this way finishes on its own once this build is running.
//   - The time left was a placeholder. A taken job's due time is 10^12 s once a contractor flies it (the run, not a timer, ends
//     it), and the Company screen's Jobs page printed it as hours left. It now shows where the contractor is ("in Glass
//     Shallows, 2 jumps out", "on guard, 12:00 left", "mining: 8 of 20 t"), from the run; the host copies that line onto the job
//     so a guest sees it too.
function pjlShip(r){for(const sid in WORLDS){const w=WORLDS[sid];if(w&&w.ents)for(const e of w.ents)if(e.pjRun===r.id)return e}return null}
function pjlFix(){if(NET.cl||!S)return;for(const r of S.pjRuns||[]){if(!r.live||pjlShip(r))continue;r.live=false;r.respawn=false;
    const sid=r.state==='work'?r.depot:r.sector,w=WORLDS[sid];if(w)try{inW(w,()=>pjSpawn(r,false))}catch(e){console.error(e)}}
  for(const j of pjList())if(j.state==='taken'){let t='';try{t=pjRunLine(j)}catch(e){}j.line=t||(j.due>1e11?'signing on':'')}}
{const o=pjRunsTick;pjRunsTick=function(){try{pjlFix()}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the Company screen's Jobs page: where the contractor is, not the placeholder
function pjlText(h){if(typeof h!=='string'||!S)return h;for(const j of pjList()){if(j.state!=='taken'||!(j.due>1e11))continue;let t=j.line||'';try{t=pjRunLine(j)||t}catch(e){}
    const old=`${fmtT(Math.max(0,j.due-S.T))} left`;if(h.includes(old))h=h.split(old).join(esc(t||'under way'))}return h}
// Every job under way has the same placeholder time, so the first one's line was put on all of them ("Bring 1 Station Kit … prospecting
// Corona Major", Matt, 30 Dec 2026: "confusing and conflicting text"). While the page is drawn each has a time of its own.
function pjlDraw(draw){const L=S?pjList().filter(j=>j.state==='taken'&&j.due>1e11):[],d=L.map(j=>j.due);L.forEach((j,i)=>j.due=1e12+S.T+i*60);
  try{return pjlText(draw())}finally{L.forEach((j,i)=>j.due=d[i])}}
{const o=jbHtml;jbHtml=function(){const a=arguments,t=this;return pjlDraw(()=>o.apply(t,a))}}
{const o=jbDetail;jbDetail=function(){const a=arguments,t=this;return pjlDraw(()=>o.apply(t,a))}}
