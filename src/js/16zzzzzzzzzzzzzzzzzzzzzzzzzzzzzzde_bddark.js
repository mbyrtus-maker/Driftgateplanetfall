//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzde_bddark.js
// ============================================================ a power's home core, stormed: disabled, never owned (the user, 6 Dec 2026)
// "If you assault a power's home core you can disable it for an amount of time but never own it." Taking a home core's command
// centre (on foot, or with companies) changes no ownership: the core goes DARK for BDK.disT game seconds, the way a freeport the
// Brood knocks out does (16zzh_fpdark.js): no docking (the owner's ships too), market, jobs or shipyard; its guns silent and its
// shield down; no garrison wing or miner launched from it; capital ships on its slip stop building; its upgrade stock does not
// refill; haulers bound for it hold off a jump short. Nothing is moved or destroyed (the ledger stays exact); then it relights
// by itself. Other cores, depots and Stations keep the keep / hand-over choice. UNTUNED.
const BDK={disT:2700};
function bdHomeCore(R){return!!R&&R.kind==='core'&&FAC_IDS.includes(R.owner)&&FAC_HOME(R.owner)===R.sid}
function bdDark(sid){const D=S&&S.coreDark;return!!(D&&D[sid]&&S.T<D[sid])}
function bdDarkLeft(sid){return bdDark(sid)?Math.max(0,S.coreDark[sid]-S.T):0}
function bdDarken(R,P){const sid=R.sid;S.coreDark=S.coreDark||{};S.coreDark[sid]=S.T+BDK.disT;R.shield=0;
  for(const Q of[S.player,...Object.values(S.pilots||{})])if(Q&&Q.sector===sid&&Q.docked==='station'&&Q!==P)Q.docked=null;
  try{if(W&&W.sid===sid&&W.stationEnt)W.stationEnt.offline=W.t+BDK.disT}catch(e){}
  if(P&&FAC_IDS.includes(R.owner))try{standHit(P,R.owner,60,'station')}catch(e){}
  allFeed(`⚔ ${R.name} is disabled: its command centre was stormed. Dark for ${Math.round(BDK.disT/60)} minutes (no docking, market, shipyard or launches; guns silent).`,'warn')}
// the command console of a home core: disable it (the only choice)
{const o=asbBaseWin;asbBaseWin=function(t,P){const R=t&&t.e&&t.e.rec;if(bdHomeCore(R)){bdDarken(R,P);return}return o.apply(this,arguments)}}
{const o=bdKeepBase;bdKeepBase=function(R,P){if(bdHomeCore(R)){bdDarken(R,P);return}return o.apply(this,arguments)}}
{const o=bdBasePrizeHtml;bdBasePrizeHtml=function(H){const E=W.bdOn&&W.bdOn.e,R=E&&E.rec;if(!bdHomeCore(R))return o.apply(this,arguments);const left=Math.max(0,Math.floor(H.bd.A));
  return`<div class="c-title" style="font-size:19px">${esc(H.mis.name)}: the command centre is yours</div><div class="c-sub" style="margin:4px 0 12px">A power's home station is never taken: you can only disable it. ${left} of ${H.mis.st.n} compan${H.mis.st.n===1?'y':'ies'} left.</div>
<div class="act" style="justify-content:center"><button class="btn pri" type="button" data-lr="pz" data-arg="take">Disable it · ${Math.round(BDK.disT/60)} minutes</button></div><div class="note" style="margin:10px 0 0">Dark: no docking, market, shipyard or launches, guns silent and shield down; nothing in it is lost. It relights by itself.</div>`}}
// what dark means
{const o=canDock;canDock=function(E){if(E&&E.rec&&bdDark(E.rec.sid))return false;return o.apply(this,arguments)}}
{const o=stHostile;stHostile=function(SE,e){if(SE&&SE.rec&&bdDark(SE.rec.sid))return false;return o.apply(this,arguments)}}
{const o=dockCtx;dockCtx=function(){const c=o.apply(this,arguments);try{const P=S.player;if(c&&c.kind==='station'&&bdDark(P.sector)){c.market=null;c.contracts=false;c.hulls=false;c.sub=`${c.name} · Disabled: ${Math.ceil(bdDarkLeft(P.sector)/60)} min`}}catch(e){}return c}}
{const o=grLive;grLive=function(){if(W&&bdDark(W.sid))return;return o.apply(this,arguments)}}
{const o=mrLive;mrLive=function(){if(W&&bdDark(W.sid))return;return o.apply(this,arguments)}}
{const o=upgStockTick;upgStockTick=function(){const hid=[];for(const sid in(S&&S.coreDark)||{}){const R=S.stations[sid];if(R&&R.kind==='core'&&bdDark(sid)){R.kind='coreDark';hid.push(R)}}try{return o.apply(this,arguments)}finally{for(const R of hid)R.kind='core'}}}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{if(NET.cl||!S||!S.coreDark)return r;const dS=Math.max(0,S.T-(S.coreDarkT||S.T));S.coreDarkT=S.T;
    for(const sid in S.coreDark){const R=S.stations[sid];
      if(S.T>=S.coreDark[sid]){delete S.coreDark[sid];if(R){R.shield=Math.round(R.sMax*.3)}if(W&&W.sid===sid&&W.stationEnt)W.stationEnt.offline=0;allFeed(`${R?R.name:'The station'} is lit again.`,'news');continue}
      if(R)R.shield=0;if(W&&W.sid===sid&&W.stationEnt){W.stationEnt.shield=0;W.stationEnt.offline=Math.max(W.stationEnt.offline||0,W.t+5)}
      // its slip stops; haulers bound for it hold off a jump short
      for(const ev of S.events||[])if(ev.sector===sid&&ev.stage==='building'&&ev.until)ev.until+=dS;
      for(const t of S.traders||[])if(t.to===sid&&t.leg>=t.path.length-2)t.next=Math.max(t.next,S.T+15)}}catch(e){console.error(e)}return r}}
// on the map's sector panel and the target line: how long it stays dark
{const o=mpHtml;mpHtml=function(sid){const h=o.apply(this,arguments);try{if(bdDark(sid))return h.replace('<div class="note" style="margin:4px 0 10px">Held by',`<div class="note" style="margin:4px 0 6px;color:#ff9a8a"><b>Disabled: ${Math.ceil(bdDarkLeft(sid)/60)} min</b> · its command centre was stormed</div><div class="note" style="margin:4px 0 10px">Held by`)}catch(e){}return h}}
// your companies come home from a disabled core (there is nothing to hold)
{const o=bdBaseWin;bdBaseWin=function(X,left){const home=bdHomeCore(X&&X.e&&X.e.rec),r=o.apply(this,arguments);if(home)try{const P=S.player;P.troops=Math.max(P.troops|0,Math.min(pwCap(),left|0))}catch(e){}return r}}
