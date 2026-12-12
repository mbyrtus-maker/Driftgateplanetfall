//@src persist/1178_rgstand.js
// Why a power reads Hostile to your faction (Matt, 12 Dec 2026: "Why am I hostile, no audiences, no declarations to respond to,
// and I haven't taken action against any of them."). Persistent test copy only (main is deprecated).
// Found on the server save: the faction's stand-in (Industrious) asked Halcyon and Varkesh for trade pacts while Matt flew; each
// granted pact costs 15 standing (265_audience.js), so standing 0 fell to -15, below -10. On the boards of relations
// (990_pfrel.js) anything below -10 read "Hostile", though both powers had just signed a pact with him.
//  1. A stand-in no longer spends standing it doesn't have: a request for gain (trade pact, open trade, intel, yard, aid, joint
//     defence, alliance, war) goes up only if the faction stays at 0 or better after paying for it; a non-aggression pact,
//     ceasefire or pardon (bought for safety) only if it stays above Hostile (-50).
//  2. The boards show a declared faction's real standing band (Unwelcome -11, not "Hostile"), its agreements with that power as
//     tags, and a tooltip saying what moved it (the last few changes, with who and why) and what the band costs.
const RGS={keep:5,by:null};
function rgsRe(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
const RGS_SAFE=['nap','cease','pardon'];
{const o=rgAsk;rgAsk=function(P,f,k,x){try{const R=AUD_REQ[k];if(R&&P&&FAC_IDS.includes(f)){const after=standOf(f,P)-R.cost;
  if(RGS_SAFE.includes(k)?after<=STAND.hostile:after<0)return''}}catch(e){console.error(e)}
  const was=RGS.by;RGS.by=P;try{return o.apply(this,arguments)}finally{RGS.by=was}}}
// remember what moved a declared faction's standing (fsAdd is the one place it changes)
{const o=fsAdd;fsAdd=function(F,f,n,why){const d=o.apply(this,arguments);try{if(d&&F&&F.decl){const W=F.decl.why=F.decl.why||{},L=W[f]=W[f]||[];
  const who=RGS.by===F?rgName(F):'';L.push({T:S.T,n:Math.round(d*10)/10,why:String(why||''),who});
  while(L.length>RGS.keep)L.shift()}}catch(e){console.error(e)}return d}}
const RGS_BAND_D=['Hostile: their ships attack you on sight.','Unwelcome: no jobs, contracts or escorts from them, and their leader is cool to you.','','',''];
function rgsDeals(F,f){try{return(F.deals||[]).filter(d=>d.f===f&&S.T<d.until)}catch(e){return[]}}
function rgsDealName(d){const R=AUD_REQ[d.k];return(R?R.n:d.k).toLowerCase()+(d.x?' '+(d.x==='brood'?'the Brood':FAC(d.x).short):'')}
function rgsWhy(F,f){const v=standOf(f,F),b=standBand(v),L=((F.decl&&F.decl.why)||{})[f]||[];
  let t=`${F.decl.name} with ${sideName(f)}: ${STAND_BANDS[b][0]} ${v>0?'+':''}${Math.round(v)}.${RGS_BAND_D[b]?" "+RGS_BAND_D[b]:""}`;
  const D=rgsDeals(F,f);if(D.length)t+=`\nAgreements: ${D.map(d=>`${rgsDealName(d)} (${fmtT(d.until-S.T)} left)`).join(', ')}. Each agreement granted costs standing (a trade pact 15).`;
  if(L.length)t+=`\nWhat moved it:\n`+L.slice().reverse().map(e=>`${e.n>0?'+':''}${e.n}  ${e.why||'—'}${e.who?` (${e.who}, your stand-in)`:''}, ${fmtT(Math.max(0,S.T-e.T))} ago`).join('\n');
  if(v<0)t+=`\nIt drifts back toward 0 by itself (about ${Math.round(STAND.drift*60*10)/10} a minute).`;return t}
// a board cell between a declared faction and a power: its own band and value, agreements as tags, the reason on hover
function rgsCell(a,b){const A=relPF(a),B=relPF(b);if(!A===!B)return null;const F=A||B,f=A?b:a;if(!FAC_IDS.includes(f))return null;
  const bd=relBandX(a,b);let lab,col;if(bd===0||bd===4){lab=REL_BANDS[bd][0];col=REL_BANDS[bd][1]}else{const v=standOf(f,F);lab=`${standName(v)} ${v>0?'+':''}${Math.round(v)}`;col=standCol(v)}
  const tags=rgsDeals(F,f).map(rgsDealName).join(', ');return{lab,col,tags,tip:rgsWhy(F,f)}}
function rgsAttr(s){return esc(s).replace(/"/g,'&quot;').replace(/\n/g,'&#10;')}
{const o=relTbl;relTbl=function(sides,tagOpen){try{return`<thead><tr><th></th>${sides.map(f=>`<th style="color:${relCol(f)}">${esc(relShort(f))}</th>`).join('')}</tr></thead><tbody>`+
  sides.map(a=>`<tr><td style="color:${relCol(a)}"><b>${esc(relShort(a))}</b></td>${sides.map(b=>{if(a===b)return'<td style="color:var(--faint)">·</td>';const c=rgsCell(a,b);
    if(c)return`<td title="${rgsAttr(c.tip)}"><b style="color:${c.col}">${esc(c.lab)}</b>${c.tags?`${tagOpen}${esc(c.tags)}</span>`:''}</td>`;
    const bd=relBandX(a,b),P2=relPair(a,b),tags=[P2.pact?'pact':'',P2.emb?'embargo':''].filter(Boolean).join(', ');return`<td><b style="color:${REL_BANDS[bd][1]}">${REL_BANDS[bd][0]}</b>${tags?`${tagOpen}${tags}</span>`:''}</td>`}).join('')}</tr>`).join('')}catch(e){console.error(e);return o.apply(this,arguments)}}}
{const o=relGrid;relGrid=function(sides){let h=o.apply(this,arguments);try{for(const a of sides)for(const b of sides){if(a===b)continue;const c=rgsCell(a,b);if(!c)continue;
  const re=new RegExp(`(<span class="cov" data-co="" data-arg="${rgsRe(a)}:${rgsRe(b)}" style="[^"]*?)color:[^;]*;([^"]*")>[\\s\\S]*?</span>(?:</span>)?`);
  h=h.replace(re,(m,p1,p2)=>`${p1}color:${c.col};${p2} title="${rgsAttr(c.tip)}">${esc(c.lab)}${c.tags?`<span class="mass">${esc(c.tags)}</span>`:''}</span>`)}}catch(e){console.error(e)}return h}}
{const o=alDetail;alDetail=function(P,f){const h=o.apply(this,arguments);try{if(typeof h!=='string'||!FAC_IDS.includes(f))return h;let out=h;
  for(const F of relPFs()){const g='pf:'+pkeyOf(F),c=rgsCell(f,g);if(!c)continue;const bd=relBandX(f,g),old=`<b style="color:${REL_BANDS[bd][1]}">${REL_BANDS[bd][0]}</b>`,
    i=out.indexOf(esc(relShort(g)));if(i<0)continue;const j=out.indexOf(old,i);if(j<0)continue;
    out=out.slice(0,j)+`<b style="color:${c.col}" title="${rgsAttr(c.tip)}">${esc(c.lab)}</b>${c.tags?`<span class="mass">${esc(c.tags)}</span>`:''}`+out.slice(j+old.length)}return out}catch(e){console.error(e);return h}}}
