// ============================================================ Survey jobs: a marked area where a scan is sure to find a deposit (Matt, 12 Dec 2026)
// "For doing a sweep for prospecting that needs to be a job that identifies an area that you can scan to successfully find one,
// just randomly flying over a colony takes a long time." "Then update the story with those extra steps." Persistent galaxy only.
//  1. Survey jobs. Each power keeps up to SVJ.per of them on the Jobs board (its own stations, and the freeports, within SVJ.near
//     jumps of the world). A job names one solid world and marks a round area on it (SVJ.areaR in radius) that lies
//     over a real deposit: the centre is at most SVJ.off from it, so anywhere inside the ring is within the survey's 1.8 km.
//     Take it, fly a Scout under 600 m over the ring (marked on your HUD on that world, with the route set to its system), and
//     the deposit is yours: charted on your HUD, in your survey data, and paid at once from the power's treasury (credits move
//     treasury to pilot, as every planet job; no goods move). The job runs on the server for every guest's ship (it rides the
//     survey tick that 1088_storyhow.js already runs for guests).
//     The old "Survey contract" (502_pjobs.js: three random areas, nothing certain under them, and its flight check never ran for
//     a guest) is no longer posted; one already taken can still be finished or dropped.
//  2. A deposit charted by another pilot still counts for you. prSurveyTick skips any deposit already revealed (`s.rev` is one
//     flag for the whole galaxy), so on the server, once anyone had charted a world's deposits, no other pilot could survey
//     there at all. Now a Scout low over an already-charted deposit adds it to its own survey data too.
//  3. The story (Act II): a new step "Take a survey job" before the survey step, which now says to fly the job's marked area.
//     A pilot who already surveyed gets the new step at once, so nobody partway through is held back.
// The powers do not learn the deposit from the job (their rig choices, and so faction balance, are left as they were).
const SVJ={per:2,every:240,life:2400,hold:3600,areaR:900,off:500,agl:600,pay:550,payHop:120,near:4,max:2};
function svjS(){return(S.svj=S.svj||{n:1,L:[],t:{}})}
function svjL(){return svjS().L}
function svjById(id){return svjL().find(j=>String(j.id)===String(id))||null}
function svjMine(P){const k=pkeyOf(P);return svjL().filter(j=>j.taker===k)}
function svjHops(a,b){return HOP[a]&&HOP[a][b]!=null?HOP[a][b]:9}
function svjSite(j){return prSites(j.sid)[j.i]||null}
// ---- the powers post them (host, every strategic tick)
function svjTick(){if(NET.cl||!S||S.training||!S.pres||!S.econ)return;const Q=svjS(),L=Q.L,T=S.T;Q.t=Q.t||{};
  for(let i=L.length-1;i>=0;i--){const j=L[i];if(!svjSite(j)||T>j.until){if(j.taker)try{keyFeed(j.taker,`Your survey job on ${PLANETS[j.sid].name} ran out.`,'warn')}catch(e){}L.splice(i,1)}}
  // the old survey contracts are no longer posted: clear any left on the board untaken
  try{if(S.pjx&&S.pjx.L)S.pjx.L=S.pjx.L.filter(j=>!(j.kind==='survey'&&!j.taken))}catch(e){}
  for(const f of FAC_IDS){const home=FAC_HOME(f),B=S.stations[home];if(!B||B.owner!==f||!HOP[home])continue;if(L.filter(j=>j.f===f&&!j.taker).length>=SVJ.per||(Q.t[f]||0)>T)continue;
    Q.t[f]=T+SVJ.every*rnd(.6,1.2);const C=[];
    for(const sid in PLANETS){if(!pfSolid(sid)||svjHops(home,sid)>SVJ.near)continue;for(const s of prSites(sid)){if(s.m||s.rig||L.some(j=>j.sid===sid&&j.i===s.i))continue;C.push({sid,s,w:s.rev?1:3})}}
    if(!C.length)continue;let x=Math.random()*C.reduce((a,c)=>a+c.w,0),c=C[0];for(const o of C){x-=o.w;if(x<=0){c=o;break}}
    const a=Math.random()*TAU,d=Math.random()*SVJ.off,h=svjHops(home,c.sid);
    L.push({id:Q.n++,f,sid:c.sid,i:c.s.i,x:Math.round(c.s.x+Math.cos(a)*d),z:Math.round(c.s.z+Math.sin(a)*d),r:SVJ.areaR,pay:SVJ.pay+SVJ.payHop*h,T0:T,until:T+SVJ.life,taker:null})}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{svjTick()}catch(e){console.error(e)}return r},'1118_survjobs');}
// the old contract is not posted any more
{const o=pjxAdd;pjxAdd=function(j){if(j&&j.kind==='survey')return null;return o.apply(this,arguments)}}
// ---- taking and dropping (host; a guest's click goes to the server as an act)
function svjHow(j){return`Fly a Scout to ${PLANETS[j.sid].name} (through its planetary gate) and come down under ${SVJ.agl} m over the marked area: a ring on your HUD on that world. A deposit lies under it, so a pass inside the ring charts it. Paid on the spot.`}
function svjTake(P,id){const j=svjById(id);if(!j)return'That job is over.';const k=pkeyOf(P);if(j.taker===k)return'You have this job already.';if(j.taker)return'Another pilot has taken this job.';
  if(svjMine(P).length>=SVJ.max)return`You can hold ${SVJ.max} survey jobs at once.`;if(typeof pilotHostile==='function'&&pilotHostile(P,j.f))return`${fShort(j.f)} won't hire you.`;
  j.taker=k;j.until=Math.max(j.until,S.T+SVJ.hold);P.route=j.sid;stEv(P,'svjob');
  return`✓ Survey job taken for ${FACTIONS[j.f].name}. ${svjHow(j)}${PR_SCOUT.has(P.cls)?'':' You are not in a Scout: only a Scout can read the ground.'}`}
function svjDrop(P,id){const j=svjById(id);if(!j||j.taker!==pkeyOf(P))return'That job isn\'t yours.';j.taker=null;j.until=Math.max(j.until,S.T+300);return'Survey job dropped: it\'s back on the board.'}
{DOCK_ACT.on(['svjtake','svjdrop'],o=>function(act,arg){if(act!=='svjtake'&&act!=='svjdrop')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}
  dockErr=act==='svjtake'?svjTake(S.player,arg):svjDrop(S.player,arg);try{renderDock()}catch(e){}},'1118_survjobs');}
// ---- the Jobs board
{JOBS_H.on(null,o=>function(c,P){const out=o.apply(this,arguments);try{if(S.training||S.unb||!c||c.kind==='rig')return out;const k=pkeyOf(P);
  for(const j of svjL()){const mine=j.taker===k,hop=svjHops(P.sector,j.sid);if(!mine&&(j.taker||hop>SVJ.near||!(c.owner===j.f||c.owner==='neutral')))continue;
    const pl=PLANETS[j.sid].name,where=hop?`${hop} jump${hop>1?'s':''}`:'here';
    let title=`Survey: chart a marked area of ${pl} for ${fShort(j.f)}`,need='';const sub=`a Scout under ${SVJ.agl} m over the marked area finds a deposit · ${Math.max(0,Math.round((j.until-S.T)/60))} min left`;
    if(mine){title='★ '+title+' (yours)';need=PR_SCOUT.has(P.cls)?'':'Needs a Scout: only a Scout can read the ground.'}
    out.push({id:'svj:'+j.id,by:j.f,sid:j.sid,ty:'scout',title:esc(title),sub:esc(sub),hops:hop,where,payN:j.pay,pay:`${fmt(j.pay)} cr`,need,
      btn:mine?['croute',j.sid,'Set course']:['svjtake',j.id,'Take job'],btn2:mine?['svjdrop',j.id,'Drop job']:null,
      detail:()=>`<p class="note" style="margin:0">${esc(svjHow(j))}</p>`})}}catch(e){console.error(e)}return out},'1118_survjobs');}
// ---- in flight: the scan (runs inside prSurveyTick, which the host runs for its own ship and the server for every guest's)
function svjScan(){const p=W&&W.player,P=S.player;if(NET.cl||!p||!P||P.docked||W.dead||!pfIn(p)||!pfSolid(W.sid))return;const L=svjMine(P).filter(j=>j.sid===W.sid);if(!L.length)return;
  if(!prScout()){if((p.svjNag||0)<W.t){p.svjNag=W.t+20;if(L.some(j=>hyp(p.x-j.x,p.z-j.z)<=j.r))flash('Survey area: only a Scout can read the ground.',true)}return}
  if(pfAgl(p)>SVJ.agl)return;
  for(const j of L){if(hyp(p.x-j.x,p.z-j.z)>j.r)continue;const s=svjSite(j);svjL().splice(svjL().indexOf(j),1);if(!s)continue;
    s.rev=1;s.kn=s.kn||{};s.kn.player=1;prData(s,W.sid);
    const T=S.econ.treasury,pay=Math.max(0,Math.min(j.pay,Math.floor(T[j.f]||0)));T[j.f]=(T[j.f]||0)-pay;P.credits+=pay;try{standWork(P,j.f,1,'a survey')}catch(e){}stEv(P,'svjdone');
    SFX.ping&&SFX.ping();flash(`Survey: ${ITEMS[s.k].name} deposit ${(hyp(s.x-p.x,s.z-p.z)/1000).toFixed(1)} km away. Survey job done: +${fmt(pay)} cr from ${fShort(j.f)}.`);
    feed(`✓ Survey job for ${FACTIONS[j.f].name}: a ${ITEMS[s.k].name} deposit on ${PLANETS[W.sid].name} charted (marked on your HUD). +${fmt(pay)} cr.`,'good')}}
// a deposit someone else already charted still goes into your survey data when you fly over it
function svjShared(){const p=W&&W.player,P=S.player;if(NET.cl||!p||!P||P.docked||W.dead||!pfIn(p)||!pfSolid(W.sid)||!prScout()||pfAgl(p)>PR.survAgl)return;
  for(const s of prSites(W.sid)){if(!s.rev||s.m||hyp(s.x-p.x,s.z-p.z)>PR.survR||(P.svd||[]).some(x=>x.sid===W.sid&&x.i===s.i))continue;prData(s,W.sid);SFX.ping&&SFX.ping();
    flash(`Survey: ${ITEMS[s.k].name} deposit ${(hyp(s.x-p.x,s.z-p.z)/1000).toFixed(1)} km away (already charted by another pilot). Land within ${PR.sampR} m and press ${kb('mine')} for a core sample.`);
    feed(`Survey of ${PLANETS[W.sid].name}: a ${ITEMS[s.k].name} deposit (marked on your HUD).`,'info')}}
{const o=prSurveyTick;prSurveyTick=function(){try{svjScan()}catch(e){console.error(e)}const r=o.apply(this,arguments);try{svjShared()}catch(e){console.error(e)}return r}}
// ---- HUD: the marked area as a ring on the ground, a marker over its centre, and a line when you're in it but too high
function svjRing(c,j,col){const N=40,pts=[];for(let i=0;i<=N;i++){const a=i/N*TAU,x=j.x+Math.cos(a)*j.r,z=j.z+Math.sin(a)*j.r;let h=0;try{h=pfH(W.sid,x,z)}catch(e){}pts.push(proj(x,PF.Y+Math.max(h,0)+25,z))}
  c.strokeStyle=col;c.lineWidth=2;c.setLineDash([8,6]);c.beginPath();let pen=false;for(const q of pts){if(q.behind||q.d>16000){pen=false;continue}if(pen)c.lineTo(q.x,q.y);else{c.moveTo(q.x,q.y);pen=true}}c.stroke();c.setLineDash([])}
{const o=pfHud;pfHud=function(){const r=o.apply(this,arguments);try{const c=octx,p=W&&W.player,P=S&&S.player;if(!p||!P||P.docked||W.dead||W.bridge||!pfIn(p)||!pfSolid(W.sid))return r;
  const L=svjMine(P).filter(j=>j.sid===W.sid);if(!L.length)return r;c.save();
  for(const j of L){const col='rgba(130,230,255,.95)';svjRing(c,j,col);let h=0;try{h=pfH(W.sid,j.x,j.z)}catch(e){}prMark(c,j.x,PF.Y+Math.max(h,0)+160,j.z,col,`Survey area (under ${SVJ.agl} m)`,11);
    const inR=hyp(p.x-j.x,p.z-j.z)<=j.r;c.font='600 12px "JetBrains Mono",monospace';c.textAlign='left';c.fillStyle=col;
    const msg=!PR_SCOUT.has(P.cls)?'SURVEY JOB · needs a Scout':inR?(pfAgl(p)>SVJ.agl?`SURVEY AREA · go lower: under ${SVJ.agl} m`:'SURVEY AREA · reading the ground…'):`SURVEY JOB · marked area ${(hyp(p.x-j.x,p.z-j.z)/1000).toFixed(1)} km`;
    c.fillText(msg,VW/2+150,VH/2+30)}
  c.restore()}catch(e){console.error(e)}return r}}
// ---- the galaxy map: a world with your survey job says so
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{const pl=PLANETS[mapSel],el=$('mapSide');if(pl&&el&&S.player){const L=svjMine(S.player).filter(j=>j.sid===mapSel);
  if(L.length){const nt=[...el.querySelectorAll('.note')].find(n=>/^Planet:/.test(n.textContent));const t=`Your survey job${L.length>1?'s':''} here: fly a Scout under ${SVJ.agl} m over the marked area (a ring on your HUD on the surface). A deposit is certain there.`;
    if(nt)nt.insertAdjacentHTML('afterend',`<div class="note" style="margin:0 0 8px;color:#82e6ff">${esc(t)}</div>`)}}}catch(e){}return r}}
// ---- the story: Act II gets "Take a survey job", and the survey step points at the job's marked area
(function(){if(typeof ACTS==='undefined')return;const A2=ACTS.find(a=>a.n===2);if(!A2)return;const i=A2.steps.findIndex(s=>s[0]==='ii_survey');if(i<0)return;
  A2.steps[i][1]='Fly a survey job\'s marked area low in a Scout and chart its deposit';
  if(!A2.steps.some(s=>s[0]==='ii_svjob'))A2.steps.splice(i,0,['ii_svjob','Take a survey job from a station\'s Jobs board',300,P=>stCt(P,'svjob')>=1||stSvd(P,false)>=1||!!(stOf(P).done||{}).ii_survey])})();
function svjNear(P){return svjL().filter(j=>!j.taker&&svjHops(P.sector,j.sid)<=SVJ.near).map(j=>({j,h:svjHops(P.sector,j.sid)})).sort((a,b)=>a.h-b.h)}
if(typeof A2_HOW!=='undefined')Object.assign(A2_HOW,{
  ii_svjob:P=>{const L=svjNear(P);return[`Dock at a power's station or a freeport, open Jobs (Scout jobs, Survey) and take a "Survey: chart a marked area" job. It marks an area on a solid world where a deposit is certain, and sets your course there. Counts when you take it.`,
    L.length?`Survey jobs on the board near you: ${L.slice(0,3).map(o=>`${PLANETS[o.j.sid].name} for ${fShort(o.j.f)} (${a2Jumps(o.h)}, ${fmt(o.j.pay)} cr)`).join(', ')}.`:'No survey jobs near you right now: the powers post new ones every few minutes.']},
  ii_survey:P=>{const M=svjMine(P);return[`Fly a Scout through the job's world's planetary gate and come down under ${SVJ.agl} m inside the ring marked on your HUD: the deposit under it shows up with a "Survey:" message and the job pays. (A Scout under 600 m anywhere on a solid world also charts any deposit within 1.8 km, but the job's area is the sure way.) Fly under 300 m and you find ruins at the same time.`,
    (M.length?`Your survey job${M.length>1?'s':''}: ${M.map(j=>`${PLANETS[j.sid].name} (${a2Jumps(a2Hops(j.sid,P))})`).join(', ')}. `:'')+(stSvd(P,false)?`Deposits surveyed: ${stSvd(P,false)}.`:'No deposits surveyed yet.')]}});
