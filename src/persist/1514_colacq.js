//@src persist/1514_colacq.js
// ============================================================ Acquiring a colony by business or by diplomacy (Matt, 13 Dec 2026)
// Matt: "There should be a diplomatic way to acquire one and yes also a business econ way to acquire one." Until now a colony
// changed hands only by force (the planet war, 460_planetwar.js), by breaking away (499_loyalty.js), by being courted with
// supplies while independent (499_loyalty.js loyFav) or with a system's deed (1005_deeds.js). Persistent galaxy only.
// The rule both routes share: you buy or are ceded only a colony in a system whose Depot or Station you hold (a colony lives
// under a base's guns and off its lanes; the power that loses the base keeps the colony until it sells or cedes it).
//  - BUSINESS (cobuy): the owner sells for its worth, CQ.hrs hours of the tax it pays at its size (CO.tax a thousand people an
//    hour, Content) or the stage's floor (DL.col) if more, plus its store at base value. A power asks CQ.powK of that
//    (CQ.strain while its overreach strains it), the Freeport Compact (an independent colony) CQ.cmpK; a Restless or worse
//    colony goes for CQ.restless. A power won't sell its capital's colony, nor to anyone at war with it or Unwelcome. Paid from
//    the company treasury when it is open, else your credits, to the seller's treasury: credits move exactly, nothing is made.
//  - DIPLOMACY (cocede): at an open audience with the owning power's leader, ask for the colony's cession. It costs Influence
//    (CQ.inf by stage) if granted and nothing if refused, needs CQ.min standing, and the leader's traits sway it (CQ.lean,
//    CQ.never), as does how loyal the colony is to them, your standing and whether it is their last colony. You may offer
//    compensation (CQ.comp of its worth, paid only if granted), which makes them likelier to agree (+CQ.compK).
//  - The AI powers: every CQ.aiEvery a power that holds a colony's system buys it, from the Compact (an independent colony) or
//    from another power it is not at war with, at the same price, when its treasury holds CQ.aiCash times that.
//  - Handover: the colony keeps its people, garrison and store (it eats from its store); its supply route, crews and the old
//    owner's books go; its loyalty carries over, at least Content (CQ.loy): a sale is no conquest. The deed broker prices a
//    system's colony at the same worth (one valuation everywhere).
const CQ={hrs:10,powK:1.5,cmpK:1,strain:.75,restless:.8,minStand:-10,inf:[25,35,50,70],min:10,lean:['Patient','Cautious','Honourable','Mercantile'],
  never:['Ambitious','Vengeful'],comp:.25,compK:.25,base:.2,leanK:.15,loyK:1/150,lastK:.2,aiEvery:600,aiCash:2,aiP:.35,loy:40,cool:180};
function cqKey(P){return pkeyOf(P)}
// the system's base, if this pilot holds it
function cqBase(P,sid){const R=S.stations&&S.stations[sid];return R&&R.owner==='player'&&R.kind==='depot'&&(R.pid||'me')===cqKey(P)?R:null}
function cqMine(c,P){return!!c&&c.owner==='player'&&(!c.pid||c.pid===cqKey(P))}
function cqSeller(c){return c.owner==='neutral'?'neutral':c.owner}
function cqSellerName(c){return c.owner==='neutral'?'the Freeport Compact':sideName(c.owner)}
// what the colony is worth: hours of its tax, or the stage's floor, plus its store
function cqTaxHr(c){return Math.round(CO.tax*(c.pop||0)*(typeof CO_MINT_K==='number'?CO_MINT_K:1))}
function cqStoreVal(c){let v=0;for(const k in c.store||{}){const n=c.store[k]||0;if(n>0&&ITEMS[k]&&!ITEMS[k].troop){let b=0;try{b=baseValue(k)}catch(e){}v+=n*Math.max(1,b||0)}}return Math.round(v)}
function cqWorth(c){return Math.max(DL.col[c.stage]||DL.col[0],CQ.hrs*cqTaxHr(c))+cqStoreVal(c)}
function cqPrice(c){let p=cqWorth(c);if(FAC_IDS.includes(c.owner)){p*=CQ.powK;try{if(typeof ovrStrain==='function'&&ovrStrain(c.owner,c.sid)>0)p*=CQ.strain}catch(e){}}else p*=CQ.cmpK;
  try{if(loyState(c)>=2)p*=CQ.restless}catch(e){}return Math.round(p/100)*100}
// the deed broker prices a system's colony the same way (its rebel and strain discounts still apply to the whole deed)
{const o=dlColVal;dlColVal=function(R){const c=dlCol(R);if(!c)return o.apply(this,arguments);return cqWorth(c)}}
function cqCapital(c){return FAC_IDS.includes(c.owner)&&(FAC_HOME(c.owner)===c.sid||!!(DEF[c.sid]&&DEF[c.sid].home))}
function cqWar(c){const w=S.pw&&S.pw[c.sid];return!!(w&&w.war)}
// may this pilot buy it (P the buyer; '' when they may)
function cqBuyWhy(P,c){if(!c)return'That colony is gone.';if(cqMine(c,P))return'It is already yours.';if(c.owner==='player')return'Another pilot\'s colony is not for sale.';
  if(c.owner==='brood'||(!FAC_IDS.includes(c.owner)&&c.owner!=='neutral'))return'Nobody here can sell it.';if(!coReady(P))return coNeedTxt();
  if(P.sworn)return`You fly for ${sideName(P.sworn)}: a sworn pilot holds no colonies of their own.`;
  if(!cqBase(P,c.sid))return`Hold ${DEF[c.sid].name}'s Depot or Station first: a colony is sold only to whoever holds its system's base.`;
  if(cqWar(c))return'It is under assault: nothing is sold until the fighting ends.';
  if(FAC_IDS.includes(c.owner)){const F=facFounder(P)||P,f=c.owner;if(cqCapital(c))return`${FACTIONS[f].short} will never sell the colony at its capital.`;
    if(pilotHostile(F,f))return`${FACTIONS[f].short} won't sell to anyone at war with it.`;if(standOf(f,F)<CQ.minStand)return`${FACTIONS[f].short} won't deal with you: your standing is too low (Neutral needed).`}
  const w=dlPayer(P),pr=cqPrice(c);if(wallet(w).get()<pr)return`It costs ${fmt(pr)} cr: your ${w==='player'?'credits':'company treasury'} holds ${fmt(Math.floor(wallet(w).get()))}.`;return''}
// the handover
function cqGive(c,side,P){const was=c.owner;c.owner=side;c._own=side;if(side==='player'){c.pid=cqKey(P);c.cqBy=c.pid;c.cqT=Math.round(S.T)}else{delete c.pid;delete c.cqBy}c.route=null;c.crew=[];c.eco=[];c.fav={};delete c.ccDev;
  c.paid=0;c.ctOwn=0;try{loyOf(c);if(c.loy<CQ.loy){c.loy=CQ.loy}c._uSet=c.unrest=1-c.loy/100;c.lowLoyT=0}catch(e){}
  try{const w=S.pw&&S.pw[c.sid];if(w)w.holder=FAC_IDS.includes(side)?side:null}catch(e){}return was}
function cqWho(P){const F=facFounder(P)||P;return F&&F.decl?F.decl.name:(typeof coName==='function'?coName(P):'a company')}
function cqBuy(P,id){const c=coById(+id),why=cqBuyWhy(P,c);if(why)return why;const pr=cqPrice(c),w=dlPayer(P),seller=cqSeller(c);
  const paid=transfer(w,seller,pr);if(paid!==pr){if(paid>0)transfer(seller,w,paid);return'The payment did not go through.'}
  const from=cqSellerName(c),was=cqGive(c,'player',P),src=w==='player'?' from your credits':` from your company treasury (${fmt(Math.floor(wallet(w).get()))} cr left)`;
  try{chron(`${from[0].toUpperCase()+from.slice(1)} sold ${c.name} to ${cqWho(P)} for ${fmt(pr)} cr.`,'info',FAC_IDS.includes(was)?[was]:[])}catch(e){}
  try{allFeed(`⚑ ${c.name} on ${PLANETS[c.sid].name} is sold to ${cqWho(P)} by ${from}.`,'news')}catch(e){}
  return`✓ ${c.name} is your company's: ${fmt(pr)} cr${src} to ${from}. Its people, garrison and store stay; set it a supply route.`}
// ---- diplomacy: a cession at an open audience
function cqHead(P){try{if(typeof audHead==='function')return audHead(P)}catch(e){}return P&&P.decl?P:null}
function cqInf(c){return CQ.inf[c.stage]||CQ.inf[0]}
function cqComp(c){return Math.round(cqWorth(c)*CQ.comp/100)*100}
function cqChance(f,c,F,comp){const L=leaderOf(f);if(!L||cqCapital(c))return 0;if((L.traits||[]).some(t=>CQ.never.includes(t)))return 0;let n=0;for(const t of L.traits||[])if(CQ.lean.includes(t))n++;
  let ch=CQ.base+CQ.leanK*n+standOf(f,F)/250+(50-loyOf(c))*CQ.loyK;if((S.cols||[]).filter(x=>x.owner===f).length<=1)ch-=CQ.lastK;if(comp)ch+=CQ.compK;return clamp(ch,.05,.9)}
// the colonies this faction could ask a power for: that power's, in a system the head holds
function cqCedeList(F,f){return(S.cols||[]).filter(c=>c&&c.owner===f&&cqBase(F,c.sid))}
function cqCedeWhy(P,F,f,c){if(!F||!F.decl)return'Leaders cede colonies only to declared factions.';if(!c||c.owner!==f)return'That is not their colony.';if(!cqBase(F,c.sid))return`Hold ${DEF[c.sid].name}'s base first.`;
  if(cqCapital(c))return`${lName(f)} will never give up the colony at the capital.`;if(cqWar(c))return'It is under assault.';
  const A=audOf(F,f);if(!A||A.stage!=='here')return'No audience is open.';if(P.sector!==A.sid||P.docked!=='station')return`Dock at ${S.stations[A.sid].name} for the audience.`;
  if(A.cd&&A.cd['cede'+c.id]>S.T)return`${lName(f)} has already answered that: ask again in ${fmtT(A.cd['cede'+c.id]-S.T)}.`;
  if(standOf(f,F)<CQ.min)return`It takes ${standName(CQ.min)} +${CQ.min} standing or better with ${FACTIONS[f].short}.`;
  const inf=typeof infOf==='function'?infOf(F):0;if(inf<cqInf(c))return`A cession takes ${cqInf(c)} Influence: you have ${Math.floor(inf)}.`;return''}
function cqCede(P,f,id,comp){const F=cqHead(P),c=coById(+id),why=cqCedeWhy(P,F,f,c);if(why)return why;const A=audOf(F,f);A.cd=A.cd||{};
  const amt=comp?cqComp(c):0,w=dlPayer(F);if(amt&&wallet(w).get()<amt)return`Compensation of ${fmt(amt)} cr: your ${w==='player'?'credits':'company treasury'} holds ${fmt(Math.floor(wallet(w).get()))}.`;
  const ch=cqChance(f,c,F,comp);A.cd['cede'+c.id]=S.T+CQ.cool;if(Math.random()>=ch)return`✕ ${lName(f)} refuses to give up ${c.name}${ch<=0?': '+((leaderOf(f).traits||[]).join(' and ').toLowerCase()||'unmoved')+', and not to be moved on this':''}. It costs you nothing.`;
  if(amt){const paid=transfer(w,f,amt);if(paid!==amt){if(paid>0)transfer(f,w,paid);return'The compensation did not go through.'}}
  F.decl.inf=Math.max(0,(F.decl.inf||0)-cqInf(c));cqGive(c,'player',F);const nm=F.decl.name;
  try{chron(`${lName(f)} cedes ${c.name} on ${PLANETS[c.sid].name} to ${nm}${amt?` for ${fmt(amt)} cr in compensation`:''}.`,'big',[f])}catch(e){}
  try{allFeed(`⚑ ${FACTIONS[f].short} cedes ${c.name} on ${PLANETS[c.sid].name} to ${nm}.`,'news')}catch(e){}
  return`✓ ${lName(f)} cedes ${c.name} to ${nm}: −${cqInf(c)} Influence${amt?`, ${fmt(amt)} cr compensation paid`:''}. Its people, garrison and store stay; set it a supply route.`}
// ---- the AI powers buy the colonies in systems they hold
function cqAiTick(){if(!S||NET.cl||S.glen!=='persist'||S.training||!S.cols)return;for(const c of S.cols.slice()){const R=S.stations[c.sid],B=R&&R.owner;
  if(!FAC_IDS.includes(B)||c.owner===B||!(c.owner==='neutral'||FAC_IDS.includes(c.owner))||R.hull<=0||cqWar(c))continue;
  if(FAC_IDS.includes(c.owner)&&(cqCapital(c)||warWith(B,c.owner)||relOf(c.owner,B)<0))continue;
  const pr=cqPrice(c);if((S.econ.treasury[B]||0)<pr*CQ.aiCash||Math.random()>=CQ.aiP)continue;const seller=cqSeller(c),from=cqSellerName(c);if(transfer(B,seller,pr)!==pr)continue;
  cqGive(c,B,null);S.cqLog=S.cqLog||[];S.cqLog.push({T:Math.round(S.T),col:c.id,sid:c.sid,from:seller,to:B,pr});if(S.cqLog.length>40)S.cqLog.shift();
  try{chron(`${sideName(B)} buys ${c.name} from ${from} for ${fmt(pr)} cr.`,'info',[B])}catch(e){}try{allFeed(`⚑ ${sideName(B)} buys ${c.name} on ${PLANETS[c.sid].name} from ${from}.`,'news')}catch(e){}}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&S.glen==='persist'&&S.T>=(S.cqT||0)){S.cqT=S.T+CQ.aiEvery;if(S.cqT0)cqAiTick();S.cqT0=1}}catch(e){console.error(e)}return r},'1514_colacq');
// ---- the screens
function cqBtn(c,P){const why=cqBuyWhy(P,c),pr=cqPrice(c);return`<button class="btn sm${why?'':' pri'}" type="button" data-act="cobuy" data-co="cobuy" data-arg="${c.id}"${why?' disabled':''}>Buy it · ${fmt(pr)} cr</button>`}
function cqCard(c,P){if(!c||cqMine(c,P)||c.owner==='player'||c.owner==='brood')return'';const why=cqBuyWhy(P,c),pow=FAC_IDS.includes(c.owner);
  let h=`<div class="rt" style="margin-top:12px"><span>Acquire this colony</span><span class="rv">${esc(pow?FACTIONS[c.owner].short+'\'s':'Independent')}</span></div>`;
  h+=`<div class="note" style="margin:4px 0 6px">Worth ${fmt(cqWorth(c))} cr (${CQ.hrs} hours of its ${fmt(cqTaxHr(c))} cr/h tax, or its stage's floor, plus its store). ${pow?`${esc(FACTIONS[c.owner].short)} asks ${CQ.powK}x that`:'The Compact asks that'}${loyState(c)>=2?', less for a restless colony':''}. Only whoever holds ${esc(DEF[c.sid].name)}'s Depot or Station may buy it.</div>`;
  h+=`<div class="act" style="justify-content:flex-start">${cqBtn(c,P)}</div>${why?`<div class="note" style="margin:4px 0 0;color:var(--amber)">${esc(why)}</div>`:''}`;
  if(pow)h+=`<div class="note" style="margin:6px 0 0">Or by diplomacy: at an audience with ${esc(lName(c.owner))}, ask for its cession (${cqInf(c)} Influence if granted, ${esc(standName(CQ.min))} +${CQ.min} standing; offering ${fmt(cqComp(c))} cr compensation makes it likelier).</div>`;
  else h+=`<div class="note" style="margin:6px 0 0">Or win it over: supply its needs and it joins you at ${LOY.joinFav} favour${c.fav&&c.fav.player?` (${Math.floor(c.fav.player)} now)`:''}.</div>`;
  return h}
// the colony's own screen (landed there, or on the Company screen)
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{if(S.glen!=='persist'||!c||!P)return h;const k=cqCard(c,P);if(k){const i=h.lastIndexOf('</div>');h=i>=0?h.slice(0,i)+k+h.slice(i):h+k}}catch(e){console.error(e)}return h}}
// a base's Status view (Company → Holdings, the dock's Manage tab): the colony in its system
{const o=uxBaseView;uxBaseView=function(P,b,dock){const h=o.apply(this,arguments);try{if(S.glen!=='persist'||!b||!b.R||b.C||b.L||coHSub!=='status')return h;const c=coOf(b.R.sid);if(!c||c.owner==='player'||c.owner==='brood')return h;
  return h+`<div class="ldbox" style="margin:14px 0 0"><div class="lab">Colony in this system</div><div class="ldname"><b>${esc(c.name)}</b> <span class="note" style="margin:0">· ${esc(coStage(c))} of ${coPop(c)} people · ${esc(loyName(c))} · ${c.owner==='neutral'?'independent':esc(FACTIONS[c.owner].short)}</span></div>${cqCard(c,P)}</div>`}catch(e){console.error(e)}return h}}
// the audience panel: ask for a cession of their colonies in your systems
{const o=audHtml;audHtml=function(c,P){P=P||S.player;let h=o.apply(this,arguments);try{if(S.glen!=='persist'||typeof h!=='string'||!h)return h;const R=S.stations[P.sector],f=R&&R.owner,F=cqHead(P);if(!FAC_IDS.includes(f)||!F)return h;
  const A=audOf(F,f);if(!A||A.stage!=='here'||A.sid!==P.sector)return h;const L=cqCedeList(F,f);
  let k=`<div class="lab" style="margin-top:12px">Cession of a colony</div><div class="note" style="margin:2px 0 6px">${esc(lName(f))} may give up a colony of theirs in a system you hold: Influence if granted (nothing if refused), ${esc(standName(CQ.min))} +${CQ.min} standing. Compensation (a quarter of its worth, paid only if granted) makes it likelier.</div>`;
  if(!L.length)k+=`<div class="note" style="margin:0 0 6px">${esc(FACTIONS[f].short)} holds no colony in a system whose base you hold.</div>`;
  for(const col of L){const why=cqCedeWhy(P,F,f,col),w0=audWord(cqChance(f,col,F,0)),w1=audWord(cqChance(f,col,F,1));const dis=why;
    k+=`<div class="ldopt" style="align-items:flex-start"><span style="flex:1;min-width:0"><b>${esc(col.name)}</b> <span class="mass" style="margin:0">−${cqInf(col)} Influence · ${esc(coStage(col))} of ${coPop(col)} · ${esc(loyName(col))}</span>${dis?`<br><span class="note" style="margin:0;color:var(--amber)">${esc(dis)}</span>`:''}</span><span class="act" style="flex-wrap:wrap;justify-content:flex-end">`
      +`<button class="btn sm" type="button" data-act="cocede" data-arg="${f}:${col.id}:0"${why?' disabled':''}>Ask <span style="color:${w0[1]};font-weight:400;text-transform:none;letter-spacing:0">· ${esc(w0[0])}</span></button>`
      +`<button class="btn sm" type="button" data-act="cocede" data-arg="${f}:${col.id}:1"${why?' disabled':''}>With ${fmt(cqComp(col))} cr <span style="color:${w1[1]};font-weight:400;text-transform:none;letter-spacing:0">· ${esc(w1[0])}</span></button></span></div>`}
  const i=h.lastIndexOf('</div>');return i>=0?h.slice(0,i)+k+h.slice(i):h+k}catch(e){console.error(e)}return h}}
// ---- the actions (on the host; a guest's run there as that pilot)
{DOCK_ACT.on(['cobuy','cocede'],o=>function(act,arg){const P=S.player;if(act==='cobuy'){dockErr=S.glen==='persist'?cqBuy(P,String(arg)):'Not here.';try{renderDock()}catch(e){}return}
  if(act==='cocede'){const[f,id,comp]=String(arg).split(':');dockErr=S.glen==='persist'?cqCede(P,f,id,comp==='1'):'Not here.';return}return o.apply(this,arguments)},'1514_colacq');}
CO_REMOTE.add('cobuy');
{const o=coClick;coClick=function(act,arg){if(act==='cobuy'){if(NET.cl){netSend({t:'act',act,arg});coErr='Working…';renderCompany();return}
  dockErr='';dockAction(act,arg);coErr=dockErr;renderCompany();return}return o.apply(this,arguments)}}
// ---- the storyline (Act VI, Colonies): take a colony without a fight
{const A=ACTS.find(a=>a.n===6);if(A&&!A.steps.some(x=>x[0]==='vi_acq')){const i=A.steps.findIndex(x=>x[0]==='vi_siege');A.steps.splice(i>=0?i:A.steps.length,0,['vi_acq','Your faction: take a colony without a fight: buy one in a system you hold, or have a leader cede it at an audience',1200,P=>stSide(P)!=='faction'?'na':(S.cols||[]).some(c=>c.cqBy&&c.cqBy===pkeyOf(P))])}}
A2_HOW.vi_acq=P=>[`Hold the Depot or Station of a system with a power's or an independent colony (a deed, a flip or your own build), then open that base's Status (Company → Holdings) or land at the colony: Buy it for its worth. Or, at an audience with the owning power's leader, ask for its cession (Influence, and Neutral +10 standing or better; offering compensation helps). Counts once a colony is yours this way.`,''];
