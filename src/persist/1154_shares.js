// ==== Maker shares for pilots (Matt, 12 Dec 2026: "give them the ability to buy shares of other makers in the galaxy. Those shares
// pay dividends and increase in value over time."; persistent test copy only). See "No brand parts: maker shares instead" in
// PLANETFALL_DESIGN.md.
// Each maker (325_corp.js) has 100 shares, valued every hour at (treasury + stock at cost + R&D + 8 hours of smoothed profit)
// / 100, plus the market leader's premium; until now they were only a valuation: every dividend (40% of a profitable hour)
// went 60% to its home and 40% to the Compact, as if those two held 60 and 40 of the shares. Now they really hold them, and
// pilots can buy them:
//   - Buying: at the hour's price plus 2%, from the home's and the Compact's holdings (the bigger first); the credits go to
//     the seller. Pilots and companies together may hold up to 49 of a maker's 100 shares, so its home keeps control.
//   - Selling: at the price less 2%, back to its home (or the Compact if the home can't pay).
//   - Dividends: every hour each share earns a hundredth of what the maker pays out, from the home's and the Compact's part,
//     into the holder's credits (a company's shares: its treasury). A liquidation (shares on the floor) pays out the same way.
//   - A maker that fails outright leaves its shares worthless; the new company in its works starts with fresh shares.
//   - The overseer's Innovator trait invests spare company treasury in rising makers and sells a failing maker's shares.
// Credits only move between wallets, so the ledger stays exact.
const SH={n:100,cap:49,spread:.02,home:60,ovEvery:1800,ovBuy:5,ovSpare:.2};
function shOf(m){const c=ceOf(m);if(!c)return null;const g=c.gen||1;if(!c.sh||c.sh.gen!==g){const w={};const h=ceHomeWallet(m);w[h]=(w[h]||0)+SH.home;w.neutral=(w.neutral||0)+(SH.n-SH.home);c.sh={gen:g,p:{},w,paid:{}}}return c.sh}
function shOutside(m){const s=shOf(m);if(!s)return 0;let n=0;for(const k in s.p)n+=s.p[k];for(const k in s.w)if(k.startsWith('co_'))n+=s.w[k];return n}
function shMine(m,k){const c=ceOf(m);if(!c||!c.sh||c.sh.gen!==(c.gen||1))return 0;return c.sh.p[k]||0}
function shCo(m,w){const c=ceOf(m);if(!c||!c.sh||c.sh.gen!==(c.gen||1)||!w)return 0;return c.sh.w[w]||0}
function shHeldBy(P){const k=pkeyOf(P);let n=0;for(const m in MAKERS)n+=shMine(m,k);return n}
function shBuyPx(m){const c=ceOf(m);return c&&c.px?Math.ceil(c.px*(1+SH.spread)):0}
function shSellPx(m){const c=ceOf(m);return c&&c.px?Math.floor(c.px*(1-SH.spread)):0}
function shTradable(m){const c=ceOf(m);if(!c)return'No such maker.';if(c.dead)return`${MAKERS[m].name} has failed: its shares are worthless.`;if(!c.px)return`${MAKERS[m].name}'s shares are valued after its first hour.`;return''}
function shIssuers(m){const h=ceHomeWallet(m);return h==='neutral'?['neutral']:[h,'neutral']}
function shPilot(k){return allPilots().find(p=>p&&pkeyOf(p)===k)||null}
// buy n shares for a holder: {P} (a pilot's credits) or {w} (a company treasury)
function shBuy(who,m,n){const why=shTradable(m);if(why)return why;n=Math.max(1,Math.floor(+n||1));const s=shOf(m),room=SH.cap-shOutside(m);
  if(room<=0)return`Pilots and companies already hold ${SH.cap} of ${MAKERS[m].short}'s ${SH.n} shares: its home keeps the rest.`;
  const iss=shIssuers(m),avail=iss.reduce((a,w)=>a+(s.w[w]||0),0);n=Math.min(n,room,avail);if(n<=0)return'No shares on offer.';
  const px=shBuyPx(m),cash=who.P?who.P.credits:(S.econ.treasury[who.w]||0);if(cash<px)return`One share of ${MAKERS[m].short} costs ${fmt(px)} cr.`;n=Math.min(n,Math.floor(cash/px));
  let got=0;for(let i=0;i<n;i++){const w=iss.filter(x=>(s.w[x]||0)>0).sort((a,b)=>(s.w[b]||0)-(s.w[a]||0))[0];if(!w)break;
    const paid=who.P?payFrom(who.P,w,px):transfer(who.w,w,px);if(paid<px){if(paid>0){if(who.P)payTo(who.P,w,paid);else transfer(w,who.w,paid)}break}
    s.w[w]--;if(who.P){const k=pkeyOf(who.P);s.p[k]=(s.p[k]||0)+1}else s.w[who.w]=(s.w[who.w]||0)+1;got++}
  if(!got)return'Not enough credits.';if(who.P)try{stEv(who.P,'share',got)}catch(e){}
  return`✓ Bought ${got} share${got>1?'s':''} of ${MAKERS[m].name} at ${fmt(px)} cr${got>1?' each':''} (${fmt(px*got)} cr).`}
function shSell(who,m,n){const c=ceOf(m);if(!c)return'No such maker.';const s=shOf(m),k=who.P?pkeyOf(who.P):null,have=who.P?(s.p[k]||0):(s.w[who.w]||0);
  if(!have)return`You hold no shares of ${MAKERS[m].short}.`;const why=shTradable(m);if(why)return why;n=n==='all'?have:Math.min(have,Math.max(1,Math.floor(+n||1)));const px=shSellPx(m);
  let got=0;for(let i=0;i<n;i++){const w=shIssuers(m).find(x=>(S.econ.treasury[x]||0)>=px);if(!w)break;
    const paid=who.P?payTo(who.P,w,px):transfer(w,who.w,px);if(paid<px)break;s.w[w]=(s.w[w]||0)+1;if(who.P){s.p[k]--;if(!s.p[k])delete s.p[k]}else{s.w[who.w]--;if(!s.w[who.w])delete s.w[who.w]}got++}
  if(!got)return`No buyer: ${MAKERS[m].short}'s home and the Compact can't pay ${fmt(px)} cr a share just now.`;
  return`✓ Sold ${got} share${got>1?'s':''} of ${MAKERS[m].name} at ${fmt(px)} cr${got>1?' each':''} (${fmt(px*got)} cr).`}
// ---- dividends and payouts: what reached the home and the Compact (recv) is shared out by holding
function shSnap(){const o={};for(const m in MAKERS){const c=ceOf(m);if(!c||c.dead)continue;o[m]=JSON.parse(JSON.stringify(shOf(m)))}return o}
function shPay(m,total,recv,hold,tally){if(!hold||total<=0)return;const iss=Object.keys(recv);const ent=n=>Math.floor(total*n/SH.n);
  const left={};for(const w of iss)left[w]=Math.max(0,(recv[w]||0)-ent(hold.w[w]||0));
  const draw=(to,amt)=>{let paid=0;for(const w of iss){if(paid>=amt)break;const t=Math.min(left[w],amt-paid);if(t<=0)continue;const g=to(w,t);left[w]-=g;paid+=g}return paid};
  for(const k in hold.p){const n=hold.p[k];if(!n)continue;const P=shPilot(k);if(!P)continue;const e=ent(n);const g=draw((w,t)=>payTo(P,w,t),e);if(g>0){hold.paid=hold.paid||{};const c=ceOf(m);if(c&&c.sh&&c.sh.gen===hold.gen)c.sh.paid[k]=(c.sh.paid[k]||0)+g;P.shDiv=(P.shDiv||0)+g;if(tally){const T=tally[k]=tally[k]||{n:0,cr:0};T.n++;T.cr+=g}}}
  for(const w in hold.w){if(!w.startsWith('co_'))continue;const n=hold.w[w];if(!n)continue;const g=draw((x,t)=>transfer(x,w,t),ent(n));if(g>0){const c=ceOf(m);if(c&&c.sh&&c.sh.gen===hold.gen)c.sh.paid[w]=(c.sh.paid[w]||0)+g;if(tally){const T=tally[w]=tally[w]||{n:0,cr:0};T.n++;T.cr+=g}}}}
function shRecv(m,d){const h=ceHomeWallet(m);if(h==='neutral')return{neutral:d};const a=Math.floor(d*CE.divHome);return{[h]:a,neutral:d-a}}
{const o=ceHour;ceHour=function(){if(NET.cl)return o.apply(this,arguments);const snap=shSnap(),d0={};for(const m in snap)d0[m]=ceOf(m).div||0;const r=o.apply(this,arguments);
  try{const tally={};for(const m in snap){const c=ceOf(m);const d=(c.div||0)-d0[m];c.lastDiv=d>0?d:0;if(d>0)shPay(m,d,shRecv(m,d),snap[m],tally)}
    for(const m in MAKERS){const c=ceOf(m);if(c&&!snap[m])c.lastDiv=0}
    for(const k in tally){const T=tally[k];if(k.startsWith('co_')){const P=allPilots().find(p=>p&&coWal(p)===k);if(P)try{keyFeed(pkeyOf(P),`Dividends: ${fmt(T.cr)} cr into the company treasury from ${T.n} maker${T.n>1?'s':''}.`,'good')}catch(e){}}
      else try{keyFeed(k,`Dividends: ${fmt(T.cr)} cr from your shares in ${T.n} maker${T.n>1?'s':''}.`,'good')}catch(e){}}}catch(e){console.error('shares dividends',e)}return r}}
// a liquidation pays the treasury out to the home and the Compact: the holders get their part
{const o=ceFloor;ceFloor=function(){if(NET.cl)return o.apply(this,arguments);const snap=shSnap(),t0={};for(const m in snap)t0[m]=ceT(m);const r=o.apply(this,arguments);
  try{for(const m in snap){const c=ceOf(m);if(!c.dead||!t0[m])continue;const L=t0[m];const tally={};shPay(m,L,shRecv(m,L),snap[m],tally);
      for(const k in tally)try{const P=k.startsWith('co_')?allPilots().find(p=>p&&coWal(p)===k):null;keyFeed(P?pkeyOf(P):k,`${MAKERS[m].name} has been liquidated: its shareholders are paid out. Your part: ${fmt(tally[k].cr)} cr.`,'info')}catch(e){}}}catch(e){console.error('shares liquidation',e)}return r}}
// a failed maker's shares are worthless
{const o=ceFail;ceFail=function(m,why){const c=ceOf(m),hold=c&&c.sh&&c.sh.gen===(c.gen||1)?c.sh:null;const r=o.apply(this,arguments);
  try{if(hold&&why!=='floor'){for(const k in hold.p)if(hold.p[k])keyFeed(k,`${MAKERS[m].name} has failed: your ${hold.p[k]} share${hold.p[k]>1?'s are':' is'} worthless.`,'bad');
      for(const w in hold.w)if(w.startsWith('co_')&&hold.w[w]){const P=allPilots().find(p=>p&&coWal(p)===w);if(P)keyFeed(pkeyOf(P),`${MAKERS[m].name} has failed: your company's ${hold.w[w]} shares are worthless.`,'bad')}}
    if(c)c.sh=null}catch(e){console.error(e)}return r}}
// ---- the overseer's Innovator: spare treasury into rising makers, out of failing ones
function shGrowth(m,h){const c=ceOf(m),H=(c&&c.pxH)||[];if(H.length<2)return 0;const a=H[Math.max(0,H.length-1-(h||6))],b=H[H.length-1];return a>0?b/a-1:0}
function shOverseer(P){const A=P.ov;if(!A||!coFunded(P))return;const w=coWal(P);
  for(const m in MAKERS){const c=ceOf(m),n=shCo(m,w);if(!n||!c||c.dead)continue;if(c.str||c.floorH){const msg=shSell({w},m,'all');if(String(msg).startsWith('✓'))ovLog(P,msg.replace(/^✓\s*/,'')+` (${MAKERS[m].short} is ${c.str?'struggling':'on the floor'}).`,'info')}}
  if(S.T<(A.shT||0))return;A.shT=S.T+SH.ovEvery;
  const L=Object.keys(MAKERS).filter(m=>{const c=ceOf(m);return c&&!c.dead&&c.px&&!c.str&&!c.floorH&&(c.lastDiv||0)>0&&shGrowth(m)>.05&&shOutside(m)<SH.cap}).sort((a,b)=>shGrowth(b)-shGrowth(a));
  const m=L[0];if(!m)return;const px=shBuyPx(m),spare=ovTreas(P)-A.floor;const n=Math.min(SH.ovBuy,Math.floor(spare*SH.ovSpare/px));if(n<1||!ovSpend(P,px*n))return;
  const msg=shBuy({w},m,n);if(String(msg).startsWith('✓'))ovLog(P,msg.replace(/^✓\s*/,'')+` Its shares rose ${Math.round(shGrowth(m)*100)}% in six hours.`,'good')}
// ---- actions (a guest's run on the host, wherever the pilot is)
for(const a of['shbuy','shsell','shsellco'])CO_REMOTE.add(a);
DOCK_ACT.on(['shbuy','shsell','shsellco'],o=>function(act,arg){const[m,n]=String(arg).split(':');if(!MAKERS[m]){dockErr='No such maker.';return}const P=S.player;
  if(act==='shbuy')dockErr=shBuy({P},m,n);else if(act==='shsell')dockErr=shSell({P},m,n);else{const w=coWal(P);dockErr=w&&coFunded(P)?shSell({w},m,n):'Your company holds no shares.'}},'1154_shares');
{const o=coClick;coClick=function(act,arg){if(act==='shbuy'||act==='shsell'||act==='shsellco'){if(NET.cl){netSend({t:'act',act,arg});coErr='Working…';renderCompany();return}dockAction(act,arg);coErr=dockErr;renderCompany();return}
  if(act==='shsort'){shSort=arg;renderCompany();return}return o.apply(this,arguments)}}
// ---- Company → Shares (the old Products section)
let shSort='px';
{const i=UX_SECS.findIndex(x=>x[0]==='products');if(i>=0)UX_SECS[i]=['products','Shares']}
try{const st=ACTS[3]&&ACTS[3].steps.find(x=>x[0]==='iv_tabs');if(st)st[1]=st[1].replace('Products','Shares')}catch(e){}
function shPct(x){const v=Math.round(x*1000)/10;return`<span style="color:${v>0?'var(--ok,#7ad9a7)':v<0?'var(--danger)':'var(--dim)'}">${v>0?'+':''}${v}%</span>`}
function shScreenHtml(P){const k=pkeyOf(P),w=coFunded(P)?coWal(P):null;if(!S.corp)return'<div class="empty">The makers\' shares open with a new galaxy.</div>';
  const ms=Object.keys(MAKERS);let val=0,cval=0,mine=0;for(const m of ms){const c=ceOf(m);if(!c||c.dead)continue;val+=shMine(m,k)*shSellPx(m);cval+=shCo(m,w)*shSellPx(m);mine+=shMine(m,k)}
  let h=`<p class="note" style="margin:0 0 10px">Every maker in the galaxy has ${SH.n} shares, valued each hour from its treasury, its stock, its R&amp;D and its recent profit, so they rise as it grows and fall when it loses money. Each share earns a hundredth of the dividends it pays every profitable hour, straight into your credits. Buy at the price plus ${SH.spread*100}%, sell back at the price less ${SH.spread*100}%. Pilots and companies together may hold ${SH.cap} of a maker's shares; its home and the Compact hold the rest and sell them to you. A maker that fails leaves its shares worthless.</p>`;
  h+=coKV([['Your shares',`${mine} · worth ${fmt(val)} cr`],['Dividends received',`${fmt(P.shDiv||0)} cr`],w&&cval?['Your company\'s shares',`worth ${fmt(cval)} cr${ovHas(P,'Innovator')?' (your Innovator overseer invests the treasury)':''}`]:null,['Credits',`${fmt(P.credits)} cr`]]);
  const rows=ms.map(m=>{const c=ceOf(m);return{m,c,px:c&&!c.dead?(c.px||0):0,g:shGrowth(m),d:c&&!c.dead?(c.lastDiv||0)/SH.n:0}});
  rows.sort((a,b)=>shSort==='g'?b.g-a.g:shSort==='d'?b.d-a.d:shSort==='mine'?(shMine(b.m,k)-shMine(a.m,k)):b.px-a.px);
  h+=`<div class="obox-row" style="margin:10px 0">${[['px','Price'],['g','Rising'],['d','Dividend'],['mine','Yours']].map(([s,n])=>`<button class="obox${shSort===s?' on':''}" type="button" data-co="shsort" data-arg="${s}" aria-pressed="${shSort===s}">${n}</button>`).join('')}</div>`;
  h+=`<div class="tblw"><table class="t"><thead><tr><th>Maker</th><th>State</th><th class="r">Price</th><th class="r">6 h</th><th class="r">Dividend / h</th><th class="r">Yours</th><th class="r">On offer</th><th></th></tr></thead><tbody>`;
  for(const x of rows){const{m,c}=x;if(!c)continue;const[col,word]=ceState(m),hm=MAKERS[m].home,why=shTradable(m),my=shMine(m,k),co=shCo(m,w),room=Math.max(0,SH.cap-shOutside(m));
    h+=`<tr><td class="iname" style="white-space:normal"><span style="display:inline-flex;gap:8px;align-items:center">${mkLogoSvg(m,20,true)}<span><b>${esc(MAKERS[m].name)}</b><br><span class="mass">${esc(FAC_IDS.includes(hm)?FACTIONS[hm].short:DEF[hm].name)} · CEO ${esc(c.ceo||'')}</span></span></span></td>
      <td>${coStat(col,word)}</td><td class="r num">${c.dead?'—':c.px?`${fmt(shBuyPx(m))}<br><span class="mass">sell ${fmt(shSellPx(m))}</span>`:'—'}</td><td class="r num">${c.dead||!c.px?'—':shPct(x.g)}</td>
      <td class="r num">${x.d?`${fmt(Math.round(x.d*10)/10)} cr<br><span class="mass">${c.px?(Math.round(x.d/c.px*1000)/10)+'%':''}</span>`:'—'}</td>
      <td class="r num">${my||'—'}${co?`<br><span class="mass">company ${co}</span>`:''}</td><td class="r num">${c.dead?'—':room}</td>
      <td><div class="act"><button class="btn sm" type="button" data-co="shbuy" data-arg="${m}:1" ${why||!room||P.credits<shBuyPx(m)?'disabled':''}>Buy 1</button><button class="btn sm" type="button" data-co="shbuy" data-arg="${m}:5" ${why||room<2||P.credits<2*shBuyPx(m)?'disabled':''}>Buy 5</button>${my?`<button class="btn sm" type="button" data-co="shsell" data-arg="${m}:1" ${why?'disabled':''}>Sell 1</button><button class="btn sm" type="button" data-co="shsell" data-arg="${m}:all" ${why?'disabled':''}>Sell all</button>`:''}${co?`<button class="btn sm" type="button" data-co="shsellco" data-arg="${m}:all" ${why?'disabled':''}>Sell company's</button>`:''}</div></td></tr>`}
  h+=`</tbody></table></div><p class="note" style="margin-top:10px">A maker's books (its lines, CEO and history) are on Overview → Income → Corporations.</p>`;return h}
brScreenHtml=function(P){try{return shScreenHtml(P)}catch(e){console.error(e);return''}};
// the Corporations view says the shares trade now
{const o=ceHtml;ceHtml=function(P){let h=o.apply(this,arguments);try{h=h.replace(" (rough value; shares aren't traded yet)",' a share (buy and sell on Company → Shares)').replace('pays dividends to its home and the Compact','pays dividends to its shareholders: its home, the Compact and any pilots who own shares')}catch(e){}return h}}
// ---- the storyline: Act IV gains a step
try{const A4=ACTS.find(a=>a.n===4);if(A4&&!A4.steps.some(x=>x[0]==='iv_share'))A4.steps.push(['iv_share','Buy a share in one of the galaxy\'s makers (Company → Shares)',500,P=>stCt(P,'share')>=1||shHeldBy(P)>0]);
  A2_HOW.iv_share=P=>[`Company screen → Shares: buy a share in any maker. Shares earn dividends every profitable hour and rise as the maker grows. Counts on your first share.`,''];}catch(e){console.error(e)}
