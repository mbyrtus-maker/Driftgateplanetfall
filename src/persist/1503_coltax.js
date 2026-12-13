//@src persist/1503_coltax.js
// ============================================================ Colony taxes reach their owner's treasury and show in the books (Matt, 13 Dec 2026)
// "In this and the summary screen I assume colony taxes pay into the treasury yet we don't see them as part of what's going on
// in the corporation." They did not: coMint (601_paybal.js) paid a pilot's colony (owner 'player') into S.player.credits,
// and on the galaxy server S.player is the server's own pilot, so every guest's colony tax went there (Matt's Cindermoss Hold
// had paid 4.4M cr; the Server pilot held 4.46M). Persistent galaxy copy only. Now:
//  - a pilot's colony pays its owner (c.pid's record, or the host's own when it has none): into the company treasury once it
//    is open, else into the pilot's own credits; a colony whose owner has no record pays nothing (the tax is not minted);
//  - a Restless colony pays its tax again, as 499_loyalty.js meant (it never did: see below);
//  - every payment is booked on the colony (c.eco, five-minute buckets, ten hours kept) as "colony tax";
//  - once per galaxy, the taxes the host's pilot was paid for other pilots' colonies go back to their owners (as much as the
//    host's pilot still holds; c.ctOwn counts what was paid the right way), booked as "back taxes"; a straight move between counted wallets, so the ledger stays exact;
//  - Company screen, Economy (Income): each colony is a row beside the bases, in the company's total and its lines; Overview
//    (Summary): the Last hour tile counts colony taxes, and each colony's row shows its tax over the last hour.
const CT={bucket:300,keep:120};
const CT_ICO='<svg width="20" height="20" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="11" fill="none" stroke="#5a647c" stroke-width="2"/></svg>';
function ctOwnerOf(c){if(!c||c.owner!=='player')return null;if(!c.pid)return S.player;return lairOwner({pid:c.pid})}
function ctCols(P){try{return typeof uxCols==='function'?uxCols(P):[]}catch(e){return[]}}
function ctPseudo(c){return{sid:'col'+c.id,name:c.name,eco:c.eco||[],isCol:c,stock:{}}}
function ctBook(c,kind,n,why){n=Math.round(n);if(!n)return;const E=c.eco=c.eco||[],l=E[E.length-1],t=Math.round(S.T);
  if(l&&l.k===kind&&t-l.t<CT.bucket){l.n+=n;l.w=why}else E.push({t,k:kind,n,w:why});if(E.length>CT.keep)E.splice(0,E.length-CT.keep)}
// pay a pilot's business: the treasury when open (inside coRun the pilot's credits stand for it), else their credits
function ctPay(P,n){if(typeof coFunded==='function'&&coFunded(P)&&!(typeof CO_SW!=='undefined'&&CO_SW))S.econ.treasury[P.co.w]=(S.econ.treasury[P.co.w]||0)+n;else P.credits=(P.credits||0)+n}
function ctHourTax(c){try{return ecOf(ctPseudo(c),S.T,3600).net}catch(e){return 0}}
function ctColNote(c){const P=ctOwnerOf(c),tr=P&&typeof coFunded==='function'&&coFunded(P);
  return`<div class="lab" style="margin-top:12px">${esc(coStage(c))} · ${coPop(c)} people</div><div class="note" style="margin:2px 0 0">Its tax comes from the Compact's trade with it (new money), less with unrest${c.unrest>0?` (${Math.round(c.unrest*100)}% now)`:''}, and goes into ${tr?'the company treasury':'your own credits (no company treasury yet)'}. Paid so far: ${fmt(c.paid||0)} cr.</div>`}
{const o=coMint;coMint=function(c,n){if(!c||c.owner!=='player')return o.apply(this,arguments);
  n=Math.floor(n*(typeof CO_MINT_K==='number'?CO_MINT_K:1));if(n<=0)return 0;const P=ctOwnerOf(c);if(!P)return 0;
  ctPay(P,n);c.paid=(c.paid||0)+n;c.ctOwn=(c.ctOwn||0)+n;if(S.ledger0)S.ledger0.credits+=n;S.minted=(S.minted||0)+n;
  try{ctBook(c,'colony tax',n,`Tax from ${coPop(c)} people`)}catch(e){console.error(e)}return n}}
// a Restless colony (loyalty 25 to 40) is meant to pay its tax while its workers strike (499_loyalty.js), but there coTick ran
// with unrest 2, so its tax went negative, was cut to zero and refilled each tick, and never reached a whole credit: pay it here
{const o=coTick;coTick=function(c){const s0=c&&typeof loyState==='function'?loyState(c):-1;const r=o.apply(this,arguments);
  try{if(s0===2&&c.owner!=='neutral'&&c.tax>=1){const n=Math.floor(c.tax);coMint(c,n);c.tax-=n}}catch(e){console.error(e)}return r}}
// once: the host's pilot hands back what it was paid for other pilots' colonies
function ctBackPay(){const H=S.player;if(!H)return;
  for(const c of S.cols||[]){if(c.owner!=='player'||!c.pid||!(c.paid>0))continue;const P=ctOwnerOf(c);if(!P||P===H)continue;
    const n=Math.min(Math.floor(c.paid-(c.ctOwn||0)),Math.floor(H.credits||0));if(n<=0)continue;H.credits-=n;ctPay(P,n);ctBook(c,'back taxes',n,'Taxes paid to the server by mistake, returned');
    try{netMsg(c.pid,'feed',`${c.name}: ${fmt(n)} cr of its taxes went to the server by mistake. Returned to ${coFunded(P)?'your company treasury':'your credits'}.`,'good')}catch(e){}
    try{console.log('[coltax] back taxes',c.name,c.pid,n)}catch(e){}}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&!NET.cl&&!S.ctFixV&&S.colV&&!(typeof CO_SW!=='undefined'&&CO_SW)){S.ctFixV=1;ctBackPay()}}catch(e){console.error(e)}return r},'1503_coltax');
// ---- Company screen, Economy: colonies beside the bases (220_company3.js ecHtml, with colony rows)
function ctEcHtml(P){const D=myDepots(P),CL=ctCols(P),now=S.T,span=ecSpan(),per=coV.economy==='3h'?'last 3 hours':'last hour';
  let h=coViews('economy',[['hour','Hour'],['3h','3 hours']]);if(!D.length&&!CL.length)return h+'<div class="empty">No depots yet: the Economy tracks your depots\' markets, crews and wages.</div>';
  const rows=[...D,...CL.map(ctPseudo)].map(R=>({R,...ecOf(R,now,span)})),co={cur:{},net:0,prev:0,sp:new Array(12).fill(0)};
  for(const x of rows){for(const k in x.cur)co.cur[k]=(co.cur[k]||0)+x.cur[k];co.net+=x.net;co.prev+=x.prev;x.sp.forEach((v,i)=>co.sp[i]+=v)}
  if(coPk.economy!=='co'&&!rows.some(x=>x.R.sid===coPk.economy))coPk.economy='co';
  const worst=rows.filter(x=>x.net<0).sort((a,b)=>a.net-b.net)[0];
  if(worst){const why=(worst.R.eco||[]).filter(e=>e.n<0).slice(-1)[0];h+=`<div class="coalert"><span class="cdot" style="background:var(--danger)"></span><span style="flex:1">${esc(worst.R.name)} is losing ${fmt(-worst.net)} cr over the ${per}${why?`: ${esc(why.w)}`:''}</span><button class="btn sm" type="button" data-co="copk" data-arg="economy:${worst.R.sid}">Its market ›</button></div>`}
  const row=(key,icon,title,sub,x)=>{const t=ecTrend(x.net,x.prev);return coRowH({tab:'economy',key,on:coPk.economy===key,icon,title,sub,mid:ecSpark(x.sp),right:`<span style="color:${t[0]};display:inline-flex;gap:6px;align-items:center">${coStat(t[0],t[1])}</span><b class="mono" style="color:${x.net<0?'var(--danger)':x.net>0?'#f0b24a':'var(--dim)'};margin-left:10px">${x.net>0?'+':''}${fmt(x.net)}</b>`})};
  h+=`<div class="cowrap"><div class="colist">`+row('co',coIco('15,2 27,9 27,21 15,28 3,21 3,9','#f0b24a'),'The company',`${D.length} base${D.length===1?'':'s'}${CL.length?` · ${CL.length} colon${CL.length===1?'y':'ies'}`:''} · ${coUpkeep(P)?`−${fmt(coUpkeep(P))}/h in wages`:'no crews'}`,co);
  for(const x of rows){const last=(x.R.eco||[]).slice(-1)[0];h+=row(x.R.sid,x.R.isCol?CT_ICO:coIco(x.R.pst?'15,2 27,9 27,21 15,28 3,21 3,9':GI_SH.comp,'#5a647c'),esc(x.R.name),last?esc(last.w):'nothing yet',x)}
  const x=coPk.economy==='co'?co:rows.find(r=>r.R.sid===coPk.economy),R=x.R;
  let d=`<div class="lab">${R?(R.isCol?'Colony':R.pst?'Station':'Depot'):'Company'} · ${per}</div><div class="ldname"><b>${esc(R?R.name:coName(P))}</b></div><div class="mono" style="font-size:16px;color:${x.net<0?'var(--danger)':'#f0b24a'};margin:0 0 12px">${x.net>0?'+':''}${fmt(x.net)} cr</div>`;
  const lines=Object.entries(x.cur).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));d+=`<div class="lab">Where it came from</div>${lines.length?lines.map(([k,n])=>`<div class="coln"><span style="flex:1">${esc(k)}</span><span class="mono" style="color:${n<0?'var(--danger)':'inherit'}">${n>0?'+':''}${fmt(n)}</span></div>`).join(''):'<div class="note">Nothing yet this period.</div>'}`;
  if(R){const L=(R.eco||[]).slice(-5).reverse();if(L.length)d+=`<div class="lab" style="margin-top:12px">Latest</div>${L.map(e=>`<div class="coln"><span style="flex:1">${esc(e.w)}</span><span class="mono note" style="margin:0">${fmtT(Math.max(0,S.T-e.t))} ago</span><span class="mono" style="width:70px;text-align:right;color:${e.n<0?'var(--danger)':'inherit'}">${e.n>0?'+':''}${fmt(e.n)}</span></div>`).join('')}`;
    if(R.isCol){d+=ctColNote(R.isCol)}else{const ks=ITEM_ORDER.filter(k=>(R.stock[k]||0)>0||R.sell&&k in R.sell||R.buy&&k in R.buy||RAWS.includes(k)||['plate','wire','coil'].includes(k)).slice(0,16);
    d+=`<div class="lab" style="margin-top:12px">Your market here</div>${ks.map(k=>{const mode=R.sell&&k in R.sell?'sell':R.buy&&k in R.buy?'buy':'off';return`<div class="coln">${gIcon(k,14)}<span style="flex:1;min-width:0">${esc(ITEMS[k].name)} <span class="mass">${R.stock[k]||0} · ${mode==='sell'?`selling, keeping ${R.sell[k]}`:mode==='buy'?`buying up to ${R.buy[k]}`:'not traded'}</span></span><span class="cotri"><button class="${mode==='sell'?'on':''}" type="button" data-co="mkset" data-arg="${R.sid}:${k}:sell:${Math.floor((R.stock[k]||0)/4)}">Sell</button><button class="${mode==='buy'?'on':''}" type="button" data-co="mkset" data-arg="${R.sid}:${k}:buy:${Math.max(20,(R.stock[k]||0)+20)}">Buy</button><button class="${mode==='off'?'on':''}" type="button" data-co="mkset" data-arg="${R.sid}:${k}:off:0">Off</button></span></div>`}).join('')}`}}
  else d+=`<div class="note" style="margin-top:12px">Colony taxes are new money from the Compact's trade with your colonies. Otherwise credits only ever move between you, the powers' treasuries and the Compact. Pick a base to see its market.</div>`;
  return h+`</div><div class="codet">${d}</div></div>`}

{const o=ecHtml;ecHtml=function(P){if(coV.economy==='corps')return o.apply(this,arguments);if(String(coPk.economy||'').startsWith('corp:'))coPk.economy='co';
  let h;try{h=ctEcHtml(P)}catch(e){console.error(e);return o.apply(this,arguments)}
  return h.replace(/(<button class="cov[^"]*" type="button" data-co="cov" data-arg="economy:3h">3 hours<\/button>)/,`$1<button class="cov" type="button" data-co="cov" data-arg="economy:corps">Corporations</button>`)}}
// ---- Overview (Summary): the Last hour tile counts colony taxes; each colony's row shows its tax over the last hour
{const o=uxOverview;uxOverview=function(P){let h=o.apply(this,arguments);try{if(!P)return h;const C=ctCols(P);if(!C.length)return h;
    const D=myDepots(P),bn=D.reduce((a,R)=>a+uxHourNet(R),0),tx=C.reduce((a,c)=>a+ctHourTax(c),0),net=bn+tx,sg=v=>(v>0?'+':'')+fmt(v);
    h=h.replace(/<div class="uxtile"><span class="lab" style="margin:0">Last hour<\/span><b class="mono"[^>]*>[^<]*<\/b><span class="note" style="margin:0">across your bases<\/span><\/div>/,
      `<div class="uxtile"><span class="lab" style="margin:0">Last hour</span><b class="mono"${net<0?' style="color:var(--danger)"':''}>${sg(net)} cr</b><span class="note" style="margin:0">bases ${sg(bn)} · colony taxes ${sg(tx)}</span></div>`);
    for(const c of C){const i=h.indexOf(`data-arg="holdings:C:${c.id}"`);if(i<0)continue;const e=h.indexOf('</button>',i),j=h.lastIndexOf('<span class="cost"',e);if(e<0||j<i)continue;
      const t=ctHourTax(c);h=h.slice(0,j)+`<span class="cost" style="color:${t>0?'#f0b24a':'var(--dim)'}">${coStat(t>0?'#f0b24a':'var(--dim)',`${sg(t)} cr/h tax`)}</span>`+h.slice(e)}}catch(e){console.error(e)}return h}}
