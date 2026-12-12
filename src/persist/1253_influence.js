//@src persist/1253_influence.js
// Influence: what a declared faction pays for agreements with the powers (Matt, 12 Dec 2026: "I don't like that diplomatic
// actions cost standing. Let's make a currency called influence, base it on regening over time based on stations and colonies
// and money total. Leave standing tied to actions taken by powers or diplomatic agreements/disagreements that are meant to lower
// standing."). Persistent test copy only (main is deprecated).
//  - Every declared faction holds Influence (P.decl.inf). It regenerates every second on the host:
//      0.25 a minute, + 0.5 a minute for each Station, + 0.25 for each Depot that is not a Station, + 0.5 for each colony
//      you own, + 0.25 for each 100,000 cr you and your company treasury hold (at most +1.5).
//    It holds at most 50, + 25 for each Station and each colony.
//  - An agreement asked at an audience (265_audience.js) costs the same number in Influence that it used to cost in standing
//    (a trade pact 15, an alliance 30, war 35...). Standing is no longer spent: a granted agreement raises it, +5 with that
//    power (+10 for an alliance), as accepting their own alliance does (Matt: "Wouldn't a trade pact mean positive relations
//    so an increase in standing?"). A leader still needs the standing band the
//    request asks for, and still refuses for free.
//  - Standing still moves with what the powers and you do, and with the diplomatic answers meant to move it: refusing a power's
//    alliance or tribute demand, paying tribute, a ceasefire lifting you to Unwelcome (142_declare.js, 265_audience.js).
//  - A stand-in spends Influence too, keeping INF.keep spare for a ceasefire, non-aggression pact or pardon.
//  - Older saves: a faction starts with INF.start, and standing that agreements in force had already cost is given back,
//    up to 0, then +5 for each of them, once.
const INF={gain:5,gainAlly:10,base:.25,sta:.5,dep:.25,col:.5,cash:.25,cashPer:1e5,cashMax:1.5,cap0:50,capSta:25,capCol:25,start:25,keep:20};
const INF_SAFE=['nap','cease','pardon'];
function infCols(P){const k=pkeyOf(P);return(S.cols||[]).filter(c=>c&&c.owner==='player'&&(c.pid||'me')===k)}
function infMoney(P){let m=Math.max(0,P.credits||0);try{const w=P.co&&P.co.w;if(w&&S.econ.treasury[w]>0)m+=S.econ.treasury[w]}catch(e){}return m}
// the rate a minute and what makes it up
function infRate(P){const D=myDepots(P),st=D.filter(R=>R.pst).length,dp=D.length-st,co=infCols(P).length,cash=Math.min(INF.cashMax,Math.floor(infMoney(P)/INF.cashPer)*INF.cash);
  const parts=[['base',INF.base],[`${st} Station${st===1?'':'s'}`,st*INF.sta],[`${dp} Depot${dp===1?'':'s'}`,dp*INF.dep],[`${co} colon${co===1?'y':'ies'}`,co*INF.col],['money',cash]];
  return{rate:parts.reduce((a,p)=>a+p[1],0),parts:parts.filter(p=>p[1]>0)}}
function infCap(P){return INF.cap0+INF.capSta*myDepots(P).filter(R=>R.pst).length+INF.capCol*infCols(P).length}
function infInit(P){const d=P&&P.decl;if(!d)return 0;if(typeof d.inf!=='number'||!isFinite(d.inf)){d.inf=INF.start;
  // give back standing that agreements in force had cost, up to 0 (the old rule took it)
  if(!d.infV){d.infV=1;try{const s=fsInit(P);for(const f of STAND_POW){const owed=(P.deals||[]).filter(x=>x.f===f&&S.T<x.until).reduce((a,x)=>a+((AUD_REQ[x.k]||{}).cost||0),0);
    if(owed>0&&s&&s[f]<0){const n=Math.min(owed,-s[f]);fsAdd(P,f,n,'agreements are paid in Influence now')}
    const nd=(P.deals||[]).filter(x=>x.f===f&&S.T<x.until).length;if(nd)fsAdd(P,f,nd*INF.gain,`${nd} agreement${nd>1?'s':''} in force`)}}catch(e){console.error(e)}}}
  return d.inf}
function infOf(P){P=P||S.player;return P&&P.decl?infInit(P):0}
{const o=standDrift;standDrift=function(dt){o.apply(this,arguments);try{for(const P of allPilots()){if(!P||!P.decl)continue;infInit(P);
  P.decl.inf=Math.min(infCap(P),P.decl.inf+infRate(P).rate*dt/60)}}catch(e){console.error(e)}}}
{const o=declare;declare=function(P){const r=o.apply(this,arguments);try{if(P&&P.decl&&typeof P.decl.inf!=='number'){P.decl.inf=INF.start;P.decl.infV=1}}catch(e){console.error(e)}return r}}
// an audience request: Influence instead of standing
const INFA={on:null,last:null};
{const o=audAsk;audAsk=function(P,f,k,x){const R=AUD_REQ[k];if(!R||!P||!P.decl)return o.apply(this,arguments);const have=infOf(P);
  if(have<R.cost)return`${R.n} takes ${R.cost} Influence: you have ${Math.floor(have)}.`;
  const was=INFA.on;INFA.on={P,f,why:`${R.n.toLowerCase()} granted`,paid:0};let m;try{m=o.apply(this,arguments)}finally{const A=INFA.on;INFA.on=was;
    if(A.paid){P.decl.inf=Math.max(0,P.decl.inf-R.cost);INFA.last=P}}
  let up=0;if(INFA.last===P){INFA.last=null;up=k==='ally'?INF.gainAlly:INF.gain;standAdd(f,up,`${R.n.toLowerCase()} signed`,P)}
  if(typeof m==='string')m=m.replace(new RegExp(`−${R.cost} standing( with [^.]*)?\\.`),`−${R.cost} Influence${up?`, +${up} standing with ${FACTIONS[f].short}`:''}.`);return m}}
{const o=standAdd;standAdd=function(f,n,why,P){const A=INFA.on;if(A&&(P||S.player)===A.P&&f===A.f&&why===A.why&&n<0){A.paid=1;return 0}return o.apply(this,arguments)}}
// a stand-in keeps some Influence for a ceasefire, a non-aggression pact or a pardon
{const o=rgAsk;rgAsk=function(P,f,k,x){try{const R=AUD_REQ[k];if(R&&P&&P.decl&&!INF_SAFE.includes(k)&&infOf(P)-R.cost<INF.keep)return''}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the audience screen: costs in Influence, and what you hold
function infLine(P){const r=infRate(P);return`Influence <b style="color:#c9a8ff">${Math.floor(infOf(P))}</b> / ${infCap(P)} · +${(Math.round(r.rate*100)/100)} a minute (${r.parts.map(p=>`${p[0]} ${Math.round(p[1]*100)/100}`).join(', ')})`}
{const o=audHtml;audHtml=function(c,P){P=P||S.player;let h=o.apply(this,arguments);try{if(typeof h!=='string'||!P||!P.decl)return h;const have=infOf(P);
  h=h.replace(/−(\d+) standing(?=( · |<))/g,'−$1 Influence').replace('Each request is paid in standing; a refusal costs nothing.','Each request is paid in Influence and, if granted, raises your standing with them (+5, an alliance +10); a refusal costs nothing.');
  // a request you can't afford is greyed out
  h=h.replace(/(<b>([^<]*)<\/b> <span class="mass" style="margin:0">−(\d+) Influence[\s\S]*?<span class="act"[^>]*>)([\s\S]*?)(<\/span><\/div>)/g,(m,a,n,cost,btns,z)=>+cost>have?a+btns.replace(/data-act="audask"/g,'disabled data-act="audask"')+z:m);
  const i=h.indexOf('<div class="note"');if(i>=0)h=h.slice(0,i)+`<div class="note" style="margin:2px 0 6px">${infLine(P)}</div>`+h.slice(i)}catch(e){console.error(e)}return h}}
// the Allegiance tab: the faction's Influence beside its standing
{const o=allegianceHtml;allegianceHtml=function(P){P=P||S.player;const h=o.apply(this,arguments);try{if(!P||!P.decl||typeof h!=='string')return h;const M=`${esc(P.decl.name)}: standing with the powers</div>`,i=h.indexOf(M);
  const t=`<div class="note" style="margin:0 0 6px">${infLine(P)}. Agreements with the powers are paid in Influence; your standing moves only with what you and the powers do.</div>`;
  return i>=0?h.slice(0,i+M.length)+t+h.slice(i+M.length):h+t}catch(e){console.error(e);return h}}}
