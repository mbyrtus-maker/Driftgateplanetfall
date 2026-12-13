//@src persist/1517_coltaxrate.js
// ============================================================ A colony's tax rate, set by its owner (Matt, 13 Dec 2026; persistent galaxy only)
// Matt: "You should be able to set a colony tax rate, higher makes them less loyal lower can raise loyalty and help prolong
// losses effects." Read as: a low rate lifts loyalty, and also softens every loss of loyalty (shortages, a blockade, a
// bombardment, anything that stirs unrest) and slows the breakaway clock, so a colony rides out hard times longer before it
// strikes, riots or breaks away; a high rate does the reverse.
//  - Five rates (TR.lv): Light 50% of the base tax, Low 75%, Standard 100% (as before), High 125%, Heavy 150%. Each has a steady
//    loyalty drift per hour (+3, +1.5, 0, -3, -7) on top of the usual (+6 stocked, +2 guarded, -5 a short need, -4 blockaded),
//    and a share of every loyalty loss (x0.5, x0.75, x1, x1.25, x1.5), which also sets how fast the 30-minute breakaway clock runs.
//    So a stocked, guarded colony holds Heavy (+1/h net); a stocked one alone slides slowly on it (-1/h).
//  - The rate scales what coMint pays (every colony tax path goes through it: the tick, a Restless colony's strike pay, a trade
//    hub's extra), with the fractions carried, so the books stay whole. The new money is new money as before (coMint).
//  - The owner sets it on the colony's Overview (landed there, or Company → Holdings → the colony's Status): a dropdown and a
//    "Set tax rate" button (1505_formkeep.js keeps your pick through rebuilds until you press it). On the server the 'cotax'
//    action runs as the pilot (CO_REMOTE, so from anywhere): only for your own colony. Holdings' colony row shows the rate;
//    Income's colony detail names it, and each "colony tax" booking says at what rate.
//  - A colony that changes hands (bought, ceded, captured, broken away) goes back to Standard.
//  - A colony's buying price (1514_colacq.js) stays on the base rate (CO.tax a thousand people an hour), so a Heavy rate never
//    inflates what it sells for.
//  - The AI powers set their colonies' rates every TR.aiEvery: Light below 30 loyalty, Low below 50, High at 85 and up with every
//    need stocked, else Standard (never Heavy).
const TR={lv:[['Light',.5,3,.5],['Low',.75,1.5,.75],['Standard',1,0,1],['High',1.25,-3,1.25],['Heavy',1.5,-7,1.5]],def:2,aiEvery:600};
function trKey(c){return(c.owner||'')+':'+(c.pid||'')}
function trSync(c){if(!c)return TR.def;const k=trKey(c);if(c.trK!==k){c.trK=k;c.trate=TR.def;c.trx=0}if(!(c.trate>=0&&c.trate<TR.lv.length))c.trate=TR.def;return c.trate}
function trRow(c){if(!c||c.owner==='neutral'||c.owner==='brood')return TR.lv[TR.def];return TR.lv[trSync(c)]}
function trName(c){const T=trRow(c);return`${T[0]} (${Math.round(T[1]*100)}%)`}
function trPct(v){return(v>0?'+':v<0?'−':'')+Math.abs(v)}
function trDesc(T){return`${Math.round(T[1]*100)}% tax · loyalty ${T[2]?trPct(T[2])+'/h':'steady'} · losses x${T[3]}`}
function trMine(c,P){return!!c&&!!P&&c.owner==='player'&&String(c.pid||'me')===String(pkeyOf(P)||'me')}
// ---- the tax: every colony tax payment goes through coMint
{const o=coMint;coMint=function(c,n){if(!c||c.owner==='neutral'||c.owner==='brood'||S.glen!=='persist')return o.apply(this,arguments);
  const k=trRow(c)[1];if(k===1)return o.apply(this,arguments);const m=n*k+(c.trx||0),out=Math.floor(m);c.trx=m-out;return out>0?o.call(this,c,out):0}}
// ---- loyalty: the rate's drift, and its share of every loss
{const o=coTick;coTick=function(c){if(!c||S.glen!=='persist')return o.apply(this,arguments);trSync(c);let own0=c.owner,l0=0,lt0=0;
  try{l0=loyOf(c);lt0=c.lowLoyT||0;if(c._own!==c.owner)own0=null}catch(e){own0=null}
  const r=o.apply(this,arguments);
  try{if(own0&&c.owner===own0&&c.owner!=='neutral'&&c.owner!=='brood'){const T=trRow(c),h=coH();let d=c.loy-l0;if(d<0)d*=T[3];
    c.loy=clamp(l0+d+T[2]*h,0,100);const dl=(c.lowLoyT||0)-lt0;if(dl>0&&T[3]!==1)c.lowLoyT=lt0+dl*T[3];c._uSet=c.unrest=1-c.loy/100}}catch(e){console.error(e)}
  return r}}
{const o=loyAdd;loyAdd=function(c,n){if(c&&n<0&&S.glen==='persist'&&c.owner!=='neutral')n*=trRow(c)[3];return o.call(this,c,n)}}
// ---- the owner sets it (on the server, as the pilot)
function trSet(P,id,i){const c=coById(+id);i=Math.floor(+i);if(!c)return'That colony is gone.';if(!trMine(c,P))return'Only its owner sets a colony\'s tax rate.';
  if(!(i>=0&&i<TR.lv.length))return'Pick a tax rate.';trSync(c);if(c.trate===i)return`${c.name} is already at ${trName(c)}.`;
  const up=i>c.trate;c.trate=i;const T=TR.lv[i];
  return`✓ ${c.name}: tax rate ${trName(c)}. ${up?'More tax, but its people like you less':'Less tax, but its people warm to you'}: ${trDesc(T)}.`}
DOCK_ACT.on(['cotax'],o=>function(act,arg){if(act!=='cotax')return o.apply(this,arguments);const[id,i]=String(arg||'').split(':');
  dockErr=S.glen==='persist'?trSet(S.player,id,i):'Not here.';return},'1517_coltaxrate');
CO_REMOTE.add('cotax');
// the button carries the dropdown's pick
function trArg(arg){const id=String(arg||'').split(':')[0],sel=document.querySelector(`select[data-ctr="${id}"]`);return id+':'+(sel?sel.value:'')}
{const o=coClick;coClick=function(act,arg){if(act!=='cotax')return o.apply(this,arguments);arg=trArg(arg);
  if(NET.cl){netSend({t:'act',act,arg});coErr='Working…';renderCompany();return}dockErr='';dockAction(act,arg);coErr=dockErr;renderCompany()}}
DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='cotax'){try{const e=window.event,t=e&&e.target;if(t&&t.closest&&t.closest('#dcoBody'))return}catch(x){}arg=trArg(arg)}return o.call(this,act,arg)},'1517_coltaxrate');
// ---- the colony's Overview (landed, or Company → Holdings → Status)
function trCard(c,P){const cur=trSync(c),T=TR.lv[cur],base=(typeof cqTaxHr==='function'?cqTaxHr(c):Math.round(CO.tax*(c.pop||0)));
  let h=`<div class="rt" style="margin-top:12px"><span>Tax rate</span><span class="rv">${esc(trName(c))}</span></div>`;
  h+=`<div class="note" style="margin:4px 0 6px">About ${fmt(Math.round(base*T[1]))} cr an hour at this size (Content; Loyal pays a tenth more, Rioting nothing). A higher rate brings in more and costs loyalty; a lower one wins loyalty and softens every loss of it (shortages, blockades, raids) and slows a breakaway. Now: ${esc(trDesc(T))}.</div>`;
  h+=`<div class="act" style="justify-content:flex-start;flex-wrap:wrap;gap:6px"><select data-ctr="${c.id}" aria-label="Tax rate for ${esc(c.name)}" style="padding:3px 4px;background:rgba(0,0,0,.35);color:inherit;border:1px solid rgba(255,255,255,.25);border-radius:4px;font:inherit">`+
    TR.lv.map((L,i)=>`<option value="${i}"${i===cur?' selected':''}>${esc(L[0])} · ${esc(trDesc(L))}</option>`).join('')+
    `</select><button class="btn sm" type="button" data-act="cotax" data-co="cotax" data-arg="${c.id}">Set tax rate</button></div>`;
  return h}
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{if(S.glen!=='persist'||!c||!trMine(c,P||S.player))return h;const k=trCard(c,P||S.player),m='<div class="rt" style="margin-top:12px"><span>Supply route';
  const i=h.indexOf(m);if(i>=0)h=h.slice(0,i)+k+h.slice(i);else{const j=h.lastIndexOf('</div>');h=j>=0?h.slice(0,j)+k+h.slice(j):h+k}}catch(e){console.error(e)}return h}}
// ---- Company → Holdings rows and Income
{const o=uxOverview;uxOverview=function(P){let h=o.apply(this,arguments);try{if(!P||S.glen!=='persist')return h;for(const c of ctCols(P)){const i=h.indexOf(`data-arg="holdings:C:${c.id}"`);if(i<0)continue;
    const e=h.indexOf('</span></span>',i);if(e<0)continue;h=h.slice(0,e)+` · ${esc(trRow(c)[0])} tax`+h.slice(e)}}catch(e){console.error(e)}return h}}
{const o=ctColNote;ctColNote=function(c){const h=o.apply(this,arguments);try{if(S.glen!=='persist')return h;const T=trRow(c);
  return h+`<div class="note" style="margin:4px 0 0">Tax rate: <b>${esc(trName(c))}</b> (${esc(trDesc(T))}). Set it on the colony's Status in Holdings.</div>`}catch(e){return h}}}
{const o=ctBook;ctBook=function(c,kind,n,why){if(kind==='colony tax'&&c&&S.glen==='persist')why=`${why} at ${trName(c)}`;return o.call(this,c,kind,n,why)}}
// ---- the AI powers set theirs
function trAiTick(){for(const c of S.cols||[]){if(!FAC_IDS.includes(c.owner))continue;trSync(c);let short=0;try{for(const k of coNeeds(c))if((c.store[k]||0)<1)short++}catch(e){}
  const l=loyOf(c);c.trate=l<30?0:l<50?1:(l>=85&&!short)?3:2}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&!NET.cl&&S.glen==='persist'&&!S.training&&S.colV&&S.T>=(S.trAiT||0)){S.trAiT=S.T+TR.aiEvery;trAiTick()}}catch(e){console.error(e)}return r},'1517_coltaxrate');
// ---- the storyline (Act VI, Colonies): set a colony's tax rate
{const A=ACTS.find(a=>a.n===6);if(A&&!A.steps.some(x=>x[0]==='vi_tax')){const i=A.steps.findIndex(x=>x[0]==='vi_acq');A.steps.splice(i>=0?i+1:A.steps.length,0,['vi_tax','Your faction: set one of your colonies\' tax rate',400,P=>stSide(P)!=='faction'?'na':(S.cols||[]).some(c=>trMine(c,P)&&c.trK===trKey(c)&&c.trate!==TR.def)])}}
A2_HOW.vi_tax=P=>[`Open one of your colonies' Status (Company → Holdings, or land there and look at its Overview), pick a rate under Tax rate and press Set tax rate. Low wins loyalty and helps it ride out shortages and raids; High brings in more tax at a cost in loyalty. Counts once a colony of yours is off Standard.`,''];
