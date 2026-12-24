//@src persist/2072_stntab.js
// ============================================================ the dock's Station tab goes into the Company screen (Matt, 24 Dec 2026)
// "Remove the 'Your station - level' - this entire line. Roll station into company if it isn't already and then remove the station
// tab." Persistent galaxy only; screens only: every order is the same one as before, so the ledger is untouched.
//  - The dock has no Station tab. Its one view, Manage, was Company → Holdings drawn again for the base you are docked at. What only
//    Manage had is in Holdings now: Post a job for a Depot or Station, building modules as a company Officer docked there, "Who can
//    run this base", and how long a base is safe from strikes (on Status).
//  - Docking at a base or colony you run picks it in Holdings, where it reads "docked here".
//  - Everything that led to Manage (the consoles and desks on foot, old links) opens Holdings on the same view.
//  - A pilot let in to run someone else's base (by its owner, or as an officer of the owner's faction) finds it in their own
//    Company → Holdings while docked there. If they have no Company screen of their own yet, the Company tab leads to it.
//  - An outpost's own page moves to a sub-tab of Overview.
//  - The line under the dock's title (level, system, buildings) is gone at your own Depots and Stations: Status has all of it. It
//    comes back only while the base is knocked out, when it says for how long.
const STB={on:0,sel:null,at:'',tabs:['manage','works','bjobs','bco']};
{const i=DOCK_TOP.findIndex(g=>g[0]==='station'),h=DOCK_TOP.find(g=>g[0]==='home');if(i>=0){const T=DOCK_TOP.splice(i,1)[0];if(h)for(const k of T[2])if(!h[2].includes(k))h[2].push(k)}}
function stnOK(){return!!(S&&!S.unb&&!S.training&&S.player&&S.player.docked)}
// the base or colony you are docked at and may run: {key, R or C, kind, mine}
function stnHere(){try{if(!stnOK())return null;const P=S.player,c=dockCtx();if(!c)return null;
  if(c.kind==='col')return c.col&&ccMineOf(c.col,P)?{key:'C:'+c.col.id,C:c.col,kind:'Colony',mine:true}:null;
  const R=c.kind==='station'&&c.ownBase&&!c.haven?S.stations[P.sector]:null;return R&&R.owner==='player'?{key:'D:'+R.sid,R,kind:R.pst?'Station':'Depot',mine:!!c.baseOwner}:null}catch(e){console.error(e);return null}}
// someone else's base you run, when the Company screen isn't already showing its owner's company
function stnVisit(){if(CMO_SW||cmoActive())return null;const b=stnHere();if(!b||b.mine)return null;const M=NET.cl&&cmuMem();return M&&M.r>=CMO_RANK&&M.own===drKey(b.R.pid)?null:b}
// open Holdings at the base you are docked at
function stnGo(sub){const b=stnHere();if(!b)return false;if(b.mine&&cmAs)cmAs=null;hfPick='all';coErr='';uxGo('holdings:'+b.key+':'+(sub||'status'));return true}
function stnOpen(sub){if(!stnGo(sub))return false;const el=$('company');el.hidden=false;if($('map'))$('map').hidden=true;if($('help'))$('help').hidden=true;renderCompany();return true}
// ---- the dock
{const o=dockTabsX;dockTabsX=function(tabs,c,P){const r=o.apply(this,arguments);if(stnOK()&&c&&!c.haven)for(let i=tabs.length-1;i>=0;i--)if(STB.tabs.includes(tabs[i][0]))tabs.splice(i,1);return r}}
{RDOCK_H.on(null,o=>function(){let go=null;
  try{if(stnOK()){const P=S.player,at=P.sector+':'+P.docked+':'+(P.colId||''),b=stnHere();if(b&&STB.at!==at)coSel=b.key;STB.at=at;
      if(STB.tabs.includes(dockTab)&&b&&!$('dock').hidden){go=dockTab==='works'?'modules':dockTab==='bjobs'?'post':dockTab==='bco'?'status':coHSub;dockTab='home'}}else STB.at=''}catch(e){console.error(e)}
  const r=o.apply(this,arguments);
  try{const c=S&&S.player&&S.player.docked?dockCtx():null;$('dSub').style.display=c&&c.kind==='station'&&c.baseOwner&&!bdDark(S.player.sector)?'none':'';
    const B=$('dBody'),b=dockTab==='dcomp'&&stnHere(),f=b&&b.R&&B&&B.querySelector('#dcoBody');
    if(f&&!f.querySelector('.stnrun'))f.insertAdjacentHTML('afterbegin',`<div class="uxgoal stnrun" style="margin:0 0 14px"><span style="flex:1">You can run <b>${esc(b.R.name)}</b>: its crews, market, jobs and buildings.</span><button class="btn sm pri" type="button" data-act="stnrun">Run this base ›</button></div>`);
    if(go)stnOpen(go)}catch(e){console.error(e)}
  return r},'2072_stntab');}
// a member below Officer has no Holdings of their own: the Company tab opens the base they were let in to run
function stnLow(){const M=NET.cl&&cmuMem();return!!(M&&M.r<CMO_RANK&&stnVisit())}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='stnrun'||(act==='tab'&&arg==='dcomp'&&stnLow())){dockErr='';stnOpen('status');return}return o.apply(this,arguments)},'2072_stntab');}
{const o=dockTop;dockTop=function(i){const T=DOCK_TOP[i];if(T&&T[0]==='company'&&stnOK()&&stnLow()){dockErr='';stnOpen('status');return}return o.apply(this,arguments)}}
// on foot: the consoles and desks open the Company screen itself, and closing it is back to walking
{const o=lrDock;lrDock=function(tab){if(LR&&STB.tabs.includes(tab)&&stnGo(tab==='works'?'modules':tab==='bjobs'?'post':coHSub)){lrPanel('co');if(LR)LR.viaMenu=false;return}return o.apply(this,arguments)}}
// ---- the Company screen
{const o=cmuMem;cmuMem=function(){return STB.on?null:o.apply(this,arguments)}}
{const o=uxBases;uxBases=function(P){const L=o.apply(this,arguments),b=STB.on&&!CMO_SW?STB.on:null;if(b&&!L.some(x=>x.key===b.key))L.unshift({key:b.key,R:b.R,kind:b.kind});return L}}
{const o=renderCompany;renderCompany=function(){const el=$('company');if(STB.on||!el||el.hidden)return o.apply(this,arguments);
  let low=false;const v=coSec==='holdings'?stnVisit():null;if(v)low=stnLow();
  STB.on=v||0;STB.sel=v&&coSel===v.key?v.key:null;try{const r=o.apply(this,arguments);
    if(low)for(const b of [...$('coTabs').querySelectorAll('button[data-arg]')])if(!['holdings','members'].includes(b.dataset.arg))b.remove();return r}finally{STB.on=0;STB.sel=null}}}
{const o=uxHolding;uxHolding=function(P){if(STB.sel)coSel=STB.sel;return o.apply(this,arguments)}}
{const o=uxHoldList;uxHoldList=function(P){const keep=coSel,v=STB.on||null;let h=o.apply(this,arguments);
  try{if(v&&!h.includes(`data-arg="${v.key}"`)){const on=keep===v.key;if(on){coSel=keep;h=h.replace(/<button class="corow on"/g,'<button class="corow"').replace(/stroke="#f0b24a"/g,'stroke="#5a647c"')}
      const row=`<button class="corow${on?' on':''}" type="button" data-co="cosel" data-arg="${v.key}">${coIco(v.R.pst?'15,2 27,9 27,21 15,28 3,21 3,9':GI_SH.comp,on?'#f0b24a':'#5a647c')}<span><b>${esc(v.R.name)}</b><br><span class="note" style="margin:0">${v.kind} · ${esc(drOwnerName(v.R))}'s</span></span><span></span><span class="cost"></span></button>`;
      h=h.replace(/<div class="empty">No bases yet\.[^<]*<\/div>/,'');const i=h.indexOf('<div class="colist">');h=i>=0?h.slice(0,i+20)+row+h.slice(i+20):row+h}
    const b=stnReal(stnHere);if(b){const i=h.indexOf(`data-co="cosel" data-arg="${b.key}">`),j=i>=0?h.indexOf('</b>',i):-1;if(j>=0)h=h.slice(0,j+4)+' <span class="mass" style="margin:0;color:var(--ok,#7ad9a7)">docked here</span>'+h.slice(j+4)}}catch(e){console.error(e)}
  return h}}
// while an Officer's screen shows the owner's company, S.player is the owner's record: ask as the pilot who is really here
function stnReal(fn){if(!CMO_SW)return fn();const Q=cmPil(CMO_SW),p=S.player;if(!Q)return null;S.player=Q;try{return fn()}finally{S.player=p}}
// Post a job, at every Depot and Station in Holdings (a colony had it already); the crews are on their own view
{const o=uxHSubs;uxHSubs=function(b){const V=o.apply(this,arguments);return b&&b.R&&!V.some(v=>v[0]==='post')?[...V,['post','Post a job']]:V}}
function stnPost(P,R){const h=djHtml(dockCtx(),P,R),i=h.search(/<div class="h3" style="margin-top:22px">Post a job/);return i>=0?h.slice(i).replace('margin-top:22px','margin-top:4px'):h}
{const o=uxBaseView;uxBaseView=function(P,b,dock){if(!b||!b.R||coHSub!=='post')return o.apply(this,arguments);
  return`<div class="lab">${b.kind}</div><div class="ldname"><b>${esc(uxBaseName(b))}</b></div>${uxStrip(uxHSubs(b),'post','hsub')}${stnPost(P,b.R)}`}}
{const o=bbStatus;bbStatus=function(P,R){return(R.grace>S.T?`<div class="note" style="margin:0 0 6px;color:#7ad9a7">Safe from strikes for ${fmtT(R.grace-S.T)}</div>`:'')+o.apply(this,arguments)}}
// an Officer docked at the company's base builds its modules, as on Manage: the button is live and the order goes as the Officer's own
function stnOffAt(sid){return!!CMO_SW&&!!stnReal(()=>{const b=stnHere();return b&&b.R&&b.R.sid===sid})}
{const o=bbWorks;bbWorks=function(P,R,dock){const x=o.apply(this,arguments);if(!dock&&stnOffAt(R.sid)){x.w=x.w.replace(/<div class="note" style="margin:0 0 8px;color:#f0b24a">Dock at [^<]*<\/div>/,'').replace(/(data-co="uxdev" data-arg="[^"]*") disabled/g,'$1')}
  if(P.docked!=='station'||P.sector!==R.sid)x.acc='';return x}}
{const o=coClick;coClick=function(act,arg){if(act==='uxdev'&&NET.cl&&cmoActive()){const[sid,k]=String(arg).split(':'),b=stnHere();
    if(b&&b.R&&b.R.sid===sid){const a=cmAs;cmAs=null;try{netSend({t:'act',act:'dev',arg:k})}finally{cmAs=a}coErr='Working…';renderCompany();return}}
  return o.apply(this,arguments)}}
// the dock's own buttons inside those views (posting a job, who can run this base) work here too
$('company').addEventListener('click',e=>{const b=e.target.closest('[data-co],[data-act]');if(!b||b.disabled||b.dataset.co||!S||!S.player)return;const act=b.dataset.act,arg=b.dataset.arg||'';
  if(['pjf','pjpost','pjcancel'].includes(act)){coClick(act,arg);return}if(act!=='baseacc')return;
  if(NET.cl){netSend({t:'act',act,arg});coErr='Working…'}else{dockErr='';dockAction(act,arg);coErr=dockErr}renderCompany()});
