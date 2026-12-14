//@src persist/1298_ascprog.js
// Progress toward Ascendancy, shown and announced (Matt, 12 Dec 2026: "Ostrava is at 27 systems but I don't see any indication of
// when they hit ascendancy"). The rule is 906_ascend.js's: hold ASC.need (24) systems for ASC.hold (4 h), never before the galaxy's
// first day nor within a day of the last Ascendancy, never while the Devouring lasts (918_devouring.js, 975_queen21.js), and a side
// that ascended waits until it falls below ASC.rearm. Before this, every screen still said "24 systems wins" and the clock's
// messages went through feed(), which on the galaxy server reaches only the server's own pilot, so no pilot ever heard that a
// power's clock had started, stopped or was on hold. Here:
// - the dock's Overview card "The war · 24 systems wins" becomes "Ascendancy": each side's systems against 24, the running clock,
//   and why a side that holds 24 is not on the clock (the Brood Queen, the first day, a recent Ascendancy, already the Hegemon);
// - a HUD chip for the power nearest Ascendancy (from 20 systems), with its clock or what holds it back;
// - the map's "Galaxy control" panel says the same;
// - every pilot is told (allFeed) when a power's clock starts, stops, has an hour and 15 minutes left, or is held back, and why.
// Also a fix: during a Devouring the Containment Accord is forced (918_devouring.js), but coalTick dropped it again within
// seconds whenever the Brood held fewer than ACCORD_OFF systems, and set a truce against the leading power instead, so the powers
// spent the Devouring fighting the leader, not the Queen. The Accord now holds while the Devouring lasts.
const ASCP={chipFrom:20,every:5};
function ascpOn(){return!!(S&&!S.training&&S.glen==='persist')}
function ascpNum(n){return Math.round(n*2)/2%1?(Math.round(n*2)/2).toFixed(1):String(Math.round(n))}
function ascpT(t){t=Math.max(0,Math.ceil(t));const h=Math.floor(t/3600),m=Math.floor(t%3600/60);return h?`${h} h ${String(m).padStart(2,'0')} min`:m?`${m} min`:`${t%60} s`}
function ascpPF(sd){if(!String(sd).startsWith('pf:'))return null;const F=(S.pilots||{})[sd.slice(3)];return F||null}
function ascpName(sd){if(String(sd).startsWith('pf:')){const F=ascpPF(sd);return F&&F.decl&&F.decl.name||'A player faction'}return sd==='brood'?'The Brood':sd==='player'?((S.player&&S.player.decl||{}).name||'Your faction'):sideName(sd)}
function ascpShort(sd){if(String(sd).startsWith('pf:'))return ascpName(sd);return sd==='brood'?'Brood':sd==='player'?((S.player&&S.player.decl||{}).name||'You'):(FACTIONS[sd]?FACTIONS[sd].short:sideName(sd))}
// the galaxy-wide floor, as 906_ascend's lenApply sets it (a guest never runs lenApply after a sync, so it is worked out here)
function ascpFloor(){const L=S.asc||[],last=L.length?L[L.length-1].T:-1e12;return Math.max(ASC.first,last+ASC.gap)}
// the Devouring, in words: [long, short]
function ascpDev(){const D=S.dev;if(!D)return null;const at=DEF[D.sid]?DEF[D.sid].name:'the hive';
  if(D.st==='chrysalis')return[`the Devouring is on: the Brood's chrysalis at ${at} hatches a Queen in ${ascpT((D.until||S.T)-S.T)} unless it is destroyed`,'the Devouring (chrysalis)'];
  if(D.st==='queen'){const k=(D.hullMax||DEVQ.hull)/DEVQ.hull,mx=(D.hullMax||DEVQ.hull)+(D.blad||[]).length*DEVQ.bladHp*k,hp=Math.max(0,D.hull)+(D.blad||[]).reduce((a,b)=>a+Math.max(0,b),0);
    return[`the Devouring is on: the Brood Queen lives (at ${at}, ${Math.round(hp/mx*100)}% of her strength left). No power can ascend until she is dead`,`the Brood Queen lives (${Math.round(hp/mx*100)}%)`]}
  return[`the Devouring is not over: the Queen is dead, but it lasts until the Brood holds fewer than ${DEVQ.end} systems`,`the Devouring (Brood ${DEVQ.end}+)`]}
// why a side holding ASC.need is not on the clock: [long, short, key], or null if its clock can run
function ascpWhy(sd,n){const cc=n,pf=String(sd).startsWith('pf:');
  if(pf?(S.pfArm&&S.pfArm[sd]===false):(S.ascArm&&S.ascArm[sd]===false))return[`it ascended already and can rise again only after falling below ${ASC.rearm} systems`,`ascended · re-arms below ${ASC.rearm}`,'armed'];
  if(sd!=='brood'&&S.dev){const d=ascpDev();return[d[0],d[1],'dev']}
  const fl=ascpFloor();if(sd!=='brood'&&S.T<fl)return[(S.asc||[]).length?`no new Ascendancy until ${ascpT(fl-S.T)} from now (a day after the last)`:`no Ascendancy in a galaxy's first day: ${ascpT(fl-S.T)} to go`,`opens in ${ascpT(fl-S.T)}`,'floor'];
  if(pf){const V=S.victory;if(V&&V.side!=='brood'&&(cc[V.side]||0)>=(cc[sd]||0))return[`${ascpName(V.side)} is already on the clock with as many systems`,`${ascpShort(V.side)} on the clock`,'other'];return null}
  const C=S.coal;if(sd!=='brood'&&C&&C.lead!=='brood'&&C.lead!==sd&&(cc[C.lead]||0)>=ASC.need)return[`the truce is still aimed at ${ascpName(C.lead)}: this clock starts only once it is down to ${ASC.need-1}`,`waits on ${ascpShort(C.lead)}`,'truce'];
  const V=S.victory;if(V&&V.side!==sd)return[`${ascpName(V.side)} is already on the clock`,`${ascpShort(V.side)} on the clock`,'other'];
  return null}
// every side's standing: {side,n,left (seconds to Ascendancy, or null),why}
function ascpRows(){const pc=ascpPfCounts(),n={...controlCounts(),...pc},V=S.victory,K=S.pfClk||{},rows=[];
  for(const sd of [...FAC_IDS,...ascpPfKeys(),'brood']){const v=n[sd]||0,pk=K[sd],on=pk?true:!!(V&&V.side===sd),since=pk?pk.since:on?V.since:0;
    rows.push({side:sd,n:v,left:on?Math.max(0,ASC.hold-(S.T-since)):null,why:!on&&v>=ASC.need?ascpWhy(sd,n):null})}
  return rows}
function ascpRowNote(r){if(r.left!=null)return r.side==='brood'?`on the clock: a Devouring in ${ascpT(r.left)}`:`on the clock: Hegemon in ${ascpT(r.left)}`;
  if(r.why)return`held back: ${r.why[0]}`;if(S.hegemon===r.side)return'the Hegemon';return''}
// the dock's Overview card
function ascpCard(){const rows=ascpRows(),need=ASC.need,tot=SECTOR_DEFS.length;let h=`<div class="rcard"><div class="h3" style="margin:0">Ascendancy · hold ${need} systems for ${ASC.hold/3600} hours</div>`;
  for(const r of rows){const c=ascpCol(r.side),note=ascpRowNote(r);
    h+=`<div style="display:flex;align-items:center;gap:8px;font-size:12.5px"><span style="width:64px;color:${c}">${esc(ascpShort(r.side))}</span><span style="flex:1;height:6px;background:rgba(255,255,255,.08);position:relative"><i style="display:block;height:6px;width:${Math.min(100,r.n/need*100)}%;background:${c}"></i>${r.left!=null?`<i style="position:absolute;left:0;bottom:-3px;height:2px;width:${Math.min(100,(1-r.left/ASC.hold)*100)}%;background:#ffd27a"></i>`:''}</span><span class="num" style="width:44px;text-align:right">${ascpNum(r.n)}/${need}</span></div>`;
    if(note)h+=`<div class="note" style="margin:0 0 3px 72px;font-size:11.5px;color:${r.left!=null?'#ffd27a':r.why?'#ff9a7a':'var(--faint)'}">${esc(note)}</div>`}
  const last=(S.asc||[]).filter(a=>a.kind==='ascendancy').slice(-1)[0];
  h+=`<div class="note" style="margin:4px 0 0">${S.hegemon?`Hegemon: <b>${esc(ascpName(S.hegemon))}</b>. `:last?`Last Ascendancy: ${esc(ascpName(last.side))} at hour ${Math.round(last.T/3600)}. `:'No power has ascended yet. '}A side's count is the systems it holds (a declared player faction's: the Stations and Depots its head and company members own) (a colony in its own system adds ½; a system the Unbound are disrupting doesn't count), out of ${tot}. The Brood holding ${need} for ${ASC.hold/3600} hours starts a Devouring.</div>`;
  {const C=typeof myCamp==='function'&&myCamp(),m=C&&C.mv;if(m)h+=`<div class="note" style="margin:4px 0 0">Campaign move: <b>${esc(m.title||'')}</b>.</div>`}
  return h+`</div>`}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);
  try{if(ascpOn()){const re=/<div class="rcard"><div class="h3" style="margin:0">The war · \d+ systems wins<\/div>[\s\S]*?(?=<div class="rcard" style="margin-top:12px">)/;if(re.test(h))h=h.replace(re,()=>ascpCard())}}catch(e){console.error(e)}return h}}
// the HUD chip: the power nearest Ascendancy, from ASCP.chipFrom systems (the Brood keeps its own chip)
function ascpChip(){const rows=ascpRows().filter(r=>r.side!=='brood');let r=rows.find(x=>x.left!=null);
  if(!r){r=rows.slice().sort((a,b)=>b.n-a.n)[0];if(!r||r.n<ASCP.chipFrom)return null}
  const mine=S.player&&(S.player.sworn===r.side||ascpPfOf(pkeyOf(S.player))===r.side),nm=`👑 ${ascpShort(r.side)} ${ascpNum(r.n)}/${ASC.need}`;
  if(r.left!=null)return[`${nm} · Ascendancy in ${ascpT(r.left)}`,mine?'good':'bad'];
  if(r.why&&r.why[2]==='armed'&&S.hegemon===r.side)return[`${nm} · the Hegemon`,mine?'good':''];
  if(r.why)return[`${nm} · Ascendancy on hold: ${r.why[1]}`,'warn'];
  return[`${nm} · ${ASC.need-Math.ceil(r.n)>0?`${ASC.need-Math.ceil(r.n)} more`:'at the line'} for the Ascendancy clock`,mine?'good':''];}
HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(ascpOn()){const el=$('hChips');if(el){
    for(const s of [...el.querySelectorAll('span.chip')])if(s.classList.contains('ascp')||/galaxy falls in/.test(s.textContent))s.remove();
    const c=ascpChip();if(c){const sp=document.createElement('span');sp.className=`chip ${c[1]} ascp`;sp.textContent=c[0];sp.title=`Ascendancy: hold ${ASC.need} systems for ${ASC.hold/3600} hours and a power becomes the Hegemon. See the dock's Overview for every side.`;el.appendChild(sp)}}}}catch(e){}return r},'1298_ascprog');
// the map's Galaxy control panel
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{if(ascpOn()){const el=$('mapSide');if(el){const h3=[...el.querySelectorAll('.h3')].find(x=>/^Galaxy control/.test(x.textContent));
    if(h3){h3.textContent=`Ascendancy · hold ${ASC.need} of ${SECTOR_DEFS.length} systems for ${ASC.hold/3600} hours`;const kv=h3.nextElementSibling;
      if(kv&&kv.classList.contains('kv'))kv.innerHTML=ascpRows().map(x=>{const note=ascpRowNote(x);return`<span style="color:${ascpCol(x.side)}">${esc(ascpShort(x.side))}</span><b>${ascpNum(x.n)}${note?` · <span style="font-weight:400;color:${x.left!=null?'#ffd27a':x.why?'#ff9a7a':'inherit'}">${esc(x.left!=null?note:x.why?'on hold: '+x.why[1]:note)}</span>`:''}</b>`}).join('')}}}}catch(e){console.error(e)}return r}}
// the announcements, from the host to every pilot (on the server the clock's own messages reach only the server's pilot)
function ascpTell(){if(NET.cl||!ascpOn()||STRAT_SIM())return;if(S.ascpAt!=null&&S.T-S.ascpAt<ASCP.every&&S.T>=S.ascpAt)return;S.ascpAt=S.T;
  const T=S.ascTold=S.ascTold||{},rows=ascpRows();
  for(const r of rows){if(r.side==='brood')continue;const prev=T[r.side]||'',nm=ascpName(r.side),n=ascpNum(r.n);
    const key=r.left!=null?'clock':r.why?'hold:'+r.why[2]:r.n>=ASC.need?'line':'';
    if(key!==prev){
      if(key==='clock')allFeed(`👑 ${nm} holds ${n} of ${ASC.need} systems: its Ascendancy clock is running. Hold them ${ASC.hold/3600} hours and ${nm} becomes the Hegemon.`,'warn');
      else if(key==='hold:armed'&&prev==='clock'){}
      else if(key.startsWith('hold:'))allFeed(`👑 ${nm} holds ${n} systems, past the ${ASC.need} for Ascendancy, but its clock is on hold: ${r.why[0]}.${prev==='clock'?' The clock starts again from the beginning once nothing holds it back.':''}`,'news');
      else if(prev==='clock')allFeed(`${nm} has lost its grip: down to ${n} systems${r.n>=ASC.need?'':` (${ASC.need} needed)`}, so its Ascendancy clock has stopped. It starts again from the beginning.`,'news');
      else if(prev.startsWith('hold:')&&r.n<ASC.need)allFeed(`${nm} has fallen to ${n} systems, below the ${ASC.need} for Ascendancy.`,'news');
      T[r.side]=key;T[r.side+':m']=0}
    if(key==='clock'){const m=T[r.side+':m']||0;
      if(r.left<=900&&m<2){T[r.side+':m']=2;allFeed(`👑 15 minutes: ${nm} becomes the Hegemon unless it drops below ${ASC.need} systems.`,'warn')}
      else if(r.left<=3600&&m<1){T[r.side+':m']=1;allFeed(`👑 One hour: ${nm} holds ${n} systems and becomes the Hegemon in an hour unless it drops below ${ASC.need}.`,'warn')}}}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{ascpPfTick();ascpTell()}catch(e){console.error(e)}return r},'1298_ascprog');
// the Containment Accord holds for the whole Devouring (918_devouring.js forces it; coalTick no longer drops it in between)
{const o=coalTick;coalTick=function(){if(ascpOn()&&S.dev&&!NET.cl){if(!(S.coal&&S.coal.lead==='brood')){S.ffa=null;S.coal={lead:'brood',mem:[...FAC_IDS],since:S.T,accord:1}}return}return o.apply(this,arguments)}}
// ---------------------------------------------------------------- player factions ascend too (Matt, 12 Dec 2026: "if I reach 24
// systems the player faction ascends"). On the server controlCounts maps a player's systems through the server's own pilot, so a
// declared faction never counted. Each declared faction is counted here on its own (key 'pf:<head pilot id>'): the systems whose
// Station or Depot its head or a member of the head's company owns (Depots since 14 Dec 2026, as a power's do: Matt, "Player faction
// should have the same score"; 133_stations.js's sectorOwner still gives a player's Depot no hold on its system for everything else) (a colony of theirs there adds ½, a system the Unbound disrupt doesn't
// count). The same rule as the powers': ASC.need for ASC.hold, not in the first day, not within a day of the last Ascendancy, not
// while the Devouring lasts, and it waits while a power with as many systems is on the clock. controlCounts itself is unchanged
// (every other system reads it). S.pfClk[k] = {since}: a faction's running clock; S.pfArm[k] false once it ascended, until it falls
// below ASC.rearm. Its Ascendancy is logged in S.asc and makes it the Hegemon; its head and members earn a Victory.
function ascpPfOf(pid){if(!pid)return null;const P=(S.pilots||{})[pid]||(S.player&&pid===pkeyOf(S.player)?S.player:null);if(P&&P.decl&&!P.retired)return'pf:'+pid;
  let own=null;try{own=cmMemberOf(pid)}catch(e){}if(own){const O=(S.pilots||{})[own];if(O&&O.decl&&!O.retired)return'pf:'+own}return null}
function ascpPfKeys(){const L=[];for(const pid in S.pilots||{}){const P=S.pilots[pid];if(P&&P.decl&&!P.retired&&!(MP.server&&pid===NET.me))L.push('pf:'+pid)}return L}
function ascpCol(sd){if(String(sd).startsWith('pf:')){try{return relCol('pf:'+sd.slice(3))}catch(e){return PLAYER_COL}}return sideCol(sd)}
function ascpPfCounts(){const n={},own={};for(const d of SECTOR_DEFS){const R=S.stations[d.id];if(!R||R.owner!=='player')continue;const k=ascpPfOf(R&&R.owner==='player'?R.pid:null);if(!k)continue;own[d.id]=k;n[k]=(n[k]||0)+1}
  try{if(RAID.disrupt>0)for(const sid in own)if(((S.stations[sid]||{}).raidT||-1e12)>S.T-RAID.disrupt&&n[own[sid]])n[own[sid]]--}catch(e){}
  for(const c of S.cols||[])if(c.owner==='player'&&own[c.sid]&&own[c.sid]===ascpPfOf(c.pid))n[own[c.sid]]+=.5;
  return n}
function ascpPfTick(){if(NET.cl||!ascpOn())return;const pc=ascpPfCounts(),all={...controlCounts(),...pc};S.pfClk=S.pfClk||{};S.pfArm=S.pfArm||{};
  for(const k in S.pfArm)if(S.pfArm[k]===false&&(pc[k]||0)<ASC.rearm){S.pfArm[k]=true;if(S.hegemon===k)S.hegemon=null;if(!STRAT_SIM())allFeed(`${ascpName(k)} has fallen to ${ascpNum(pc[k]||0)} systems: it could rise to Ascendancy again.`,'news')}
  for(const k of Object.keys(S.pfClk))if(!((pc[k]||0)>=ASC.need)||ascpWhy(k,all))delete S.pfClk[k];
  for(const k in pc){if(pc[k]<ASC.need||ascpWhy(k,all))continue;const C=S.pfClk[k];if(!C){S.pfClk[k]={since:S.T};continue}
    if(S.T-C.since>=ASC.hold){delete S.pfClk[k];ascpPfAscend(k,pc[k],all)}}}
function ascpPfAscend(k,n,all){const pid=k.slice(3),nm=ascpName(k);S.asc=S.asc||[];S.asc.push({side:k,T:Math.round(S.T),n:{...all},kind:'ascendancy'});
  S.pfArm=S.pfArm||{};S.pfArm[k]=false;S.hegemon=k;lenApply();
  const R=PERSIST.srv.rec,got=[],D=(typeof cmData==='function'&&cmData()[pid])||null;
  for(const q of [pid,...Object.keys((D&&D.m)||{})]){const P=(S.pilots||{})[q];if(!P||(MP.server&&q===NET.me))continue;const r=R[q]=R[q]||{leg:{lvl:0,pts:0},name:P.name};r.vic=(r.vic||0)+1;P.vicN=r.vic;(r.asc=r.asc||[]).push({side:k,T:Math.round(S.T),vic:1});got.push([q,r.vic])}
  if(STRAT_SIM())return;
  const msg=`👑 Ascendancy: ${nm} has held ${ascpNum(n)} systems for ${ASC.hold/3600} hours and is now the Hegemon. Its pilots earn a Victory. The galaxy goes on; no new Ascendancy for ${Math.round(ASC.gap/3600)} hours.`;
  allFeed(msg,'good');try{if(running)flash(msg)}catch(e){}
  if(NET.host)for(const c of readyCl()){const g=got.find(x=>x[0]===c.pid);if(g)feedTo(c.pid,`★ Victory: your faction is the new Hegemon (${g[1]} in all).`,'good');send(c.L,{t:'msg',k:'flash',a:[msg]})}}
