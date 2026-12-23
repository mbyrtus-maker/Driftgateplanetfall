// ==== The overseer invests a fund you give it, in your own shares only (Matt, 21 and 23 Dec 2026: "I'd like my AI to be able to
// handle my Shares as well if I choose." / "no company shares, I can withdraw and deposit so its good, I only want the AI to run
// with an amount I assign it and only my personal shares."; persistent test copy only). See "The overseer invests a fund you give
// it" in PLANETFALL_DESIGN.md.
//   - Companies hold no shares. Buying for a company treasury is refused, the Innovator no longer invests the treasury
//     (1154_shares.js shOverseer), and shares a company held move once to its owner's own holding (S.ovshMig), at no cost, so no
//     value is lost (a company with no owner left sells them back at the selling price into its treasury).
//   - Company → Shares: "Give <overseer> a fund": you set an amount of your credits (P.ovsh.fund). The credits stay in your purse;
//     the overseer may spend only the fund. A buy takes from the fund, a sale puts the takings back; dividends come to you as
//     with any share. Set 0 or Stop to end it (the shares it holds stay yours).
//   - It trades only the shares it bought (P.ovsh.own, per maker): shares you buy by hand are never touched. Every minute it sells
//     a maker that is struggling, on the floor or down 15% in six hours; every half hour it buys up to 5 shares of the maker that
//     rose most in six hours (over 5%) counting six hours of dividends, paying dividends and not struggling, at most 10 of one
//     maker, spending a part of the fund each turn (Innovator 1/2, Cautious and Penny-pincher 1/4, others 1/3). Online or off.
//   - Every trade is a feed line and in the Shares screen's log (last 12); on duty, in the overseer's report too.
// Credits only move (shBuy/shSell), so the ledger stays exact.
const OVSH={every:1800,check:60,buy:5,perMaker:10,fall:-.15,rise:.05,logMax:12,max:1e9};
function ovshFund(P){return Math.max(0,Math.floor(+(P&&P.ovsh&&P.ovsh.fund)||0))}
function ovshOn(P){return!!(P&&P.ovsh&&P.ovsh.on)}
// the shares the overseer bought and still holds (a hand sale or a failure takes them off)
function ovshOwn(P,m){const H=P.ovsh;if(!H||!H.own||!H.own[m])return 0;const n=Math.min(H.own[m],shMine(m,pkeyOf(P)));if(n<=0){delete H.own[m];return 0}H.own[m]=n;return n}
function ovshWorth(P){let v=0;for(const m in MAKERS){const c=ceOf(m);if(c&&!c.dead)v+=ovshOwn(P,m)*shSellPx(m)}return v}
function ovshScore(m){const c=ceOf(m);return shGrowth(m)+(c&&c.px?6*((c.lastDiv||0)/SH.n)/c.px:0)}
function ovshK(P){return ovHas(P,'Innovator')?.5:ovHas(P,'Cautious')||ovHas(P,'Penny-pincher')?.25:1/3}
function ovshLog(P,msg,kind){const L=(P.ovsh.log=P.ovsh.log||[]);L.push({T:S.T,msg,kind:kind||'info'});if(L.length>OVSH.logMax)L.shift();
  if(P.ov)ovLog(P,msg,kind);try{keyFeed(pkeyOf(P),`${ovName(P)}: ${msg}`,kind==='bad'?'bad':kind==='good'?'good':'info')}catch(e){}}
function ovshSells(P){const H=P.ovsh;for(const m in MAKERS){const c=ceOf(m),n=ovshOwn(P,m);if(!n||!c||c.dead)continue;
  const why=c.str?'is struggling':c.floorH?'is on the floor':shGrowth(m)<=OVSH.fall?`fell ${Math.round(-shGrowth(m)*100)}% in six hours`:'';if(!why)continue;
  const k=pkeyOf(P),h0=shMine(m,k),c0=P.credits,msg=shSell({P},m,n);const got=P.credits-c0;if(!String(msg).startsWith('✓'))continue;
  const sold=h0-shMine(m,k);H.own[m]=n-sold;if(!H.own[m])delete H.own[m];H.fund=ovshFund(P)+Math.max(0,got);
  ovshLog(P,`${msg.replace(/^✓\s*/,'').replace(/\.$/,'')}: ${MAKERS[m].short} ${why}. The takings go back into the fund.`,'info')}}
function ovshBuys(P){const H=P.ovsh,cash=Math.min(ovshFund(P),P.credits||0);H.why='';if(cash<=0){H.why=ovshFund(P)?'You hold no credits for it to spend.':'The fund is spent: sales refill it.';return}
  const L=Object.keys(MAKERS).filter(m=>{const c=ceOf(m);return c&&!c.dead&&c.px&&!c.str&&!c.floorH&&(c.lastDiv||0)>0&&shGrowth(m)>OVSH.rise&&shOutside(m)<SH.cap&&ovshOwn(P,m)<OVSH.perMaker}).sort((a,b)=>ovshScore(b)-ovshScore(a));
  const m=L.find(x=>shBuyPx(x)<=cash);if(!m){H.why=L.length?`The makers worth buying cost more a share (${fmt(shBuyPx(L[0]))} cr) than the fund holds.`:'No maker qualifies right now: it needs one that rose over 5% in six hours, paid a dividend last hour and isn\'t struggling.';return}
  const px=shBuyPx(m),n=Math.max(1,Math.min(OVSH.buy,OVSH.perMaker-ovshOwn(P,m),Math.floor(Math.min(cash,ovshFund(P)*ovshK(P))/px)));
  const k=pkeyOf(P),h0=shMine(m,k),c0=P.credits,msg=shBuy({P},m,n);if(!String(msg).startsWith('✓'))return;
  const got=shMine(m,k)-h0;H.own=H.own||{};H.own[m]=(H.own[m]||0)+got;H.fund=Math.max(0,ovshFund(P)-(c0-P.credits));
  ovshLog(P,`${msg.replace(/^✓\s*/,'').replace(/\.$/,'')} from the fund. Its shares rose ${Math.round(shGrowth(m)*100)}% in six hours.`,'good')}
function ovshTurn(P){if(!ovshOn(P)||!ovCan(P)||!S.corp)return;const H=P.ovsh;if(S.T<(H.chkT||0))return;H.chkT=S.T+OVSH.check;ovshSells(P);
  if(S.T<(H.buyT||0))return;H.buyT=S.T+OVSH.every;ovshBuys(P)}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training&&!S.unb&&S.corp){ovshMigrate();for(const P of allPilots()){if(!P||!ovshOn(P))continue;const pid=P===S.player?null:pkeyOf(P);runAs(pid,()=>ovshTurn(P))}}}catch(e){console.error('ovshares',e)}return r},'1961_ovshares');}
// ---- companies hold no shares
{const o=shBuy;shBuy=function(who){if(who&&who.w&&!who.P)return'Companies don\'t hold shares: buy them yourself, or give your overseer a fund (Company → Shares).';return o.apply(this,arguments)}}
shOverseer=function(){};
function ovshOwner(w){return allPilots().find(p=>p&&coWal(p)===w&&!(p.co&&p.co.member))||allPilots().find(p=>p&&coWal(p)===w)||null}
function ovshMigrate(){if(S.ovshMig)return;S.ovshMig=1;
  for(const m in MAKERS){const c=ceOf(m);if(!c||!c.sh||c.sh.gen!==(c.gen||1))continue;const s=c.sh;
    for(const w of Object.keys(s.w)){if(!w.startsWith('co_')||!s.w[w])continue;const n=s.w[w],P=ovshOwner(w);
      if(P){const k=pkeyOf(P);s.p[k]=(s.p[k]||0)+n;delete s.w[w];try{keyFeed(k,`Companies no longer hold shares: your company's ${n} share${n>1?'s':''} of ${MAKERS[m].name} ${n>1?'are':'is'} now yours.`,'info')}catch(e){}}
      else try{shSell({w},m,'all')}catch(e){console.error(e)}}}}
// ---- old setting (21 Dec 2026: a mode and a cap) is retired: the fund starts empty
function ovshOld(P){if(P&&P.ovs&&('shm' in P.ovs||'shcap' in P.ovs)){delete P.ovs.shm;delete P.ovs.shcap}}
// ---- setting it (a guest's runs on the host)
function ovshSet(P,arg){if(!ovCan(P))return'Your overseer comes with your company\'s first base.';ovshOld(P);const H=P.ovsh=P.ovsh||{};
  const v=String(arg||'').trim();if(v==='stop'||+v===0){const was=ovshOn(P);H.on=0;H.fund=0;return was?`✓ ${ovName(P)} stops investing. The shares it bought stay yours.`:'✓ No fund set.'}
  const n=Math.floor(+String(v).replace(/[^\d.]/g,''));if(!(n>0))return'Enter an amount of credits for the fund.';if(n>OVSH.max)return'That is more than any purse holds.';
  ovOf(P);H.fund=n;H.on=1;H.chkT=0;H.buyT=0;
  return`✓ ${ovName(P)} (${P.ovs.trait}) invests a fund of ${fmt(n)} cr in your own shares${n>(P.credits||0)?` (you have ${fmt(P.credits||0)} cr now: it spends only what you hold)`:''}. Sales go back into the fund.`}
CO_REMOTE.add('ovshset');
DOCK_ACT.on(['ovshset'],o=>function(act,arg){dockErr=ovshSet(S.player,arg)},'1961_ovshares');
{const o=coClick;coClick=function(act,arg){if(act==='ovshset'){const a=arg==='stop'?'stop':String(($('ovshF')||{}).value||'');
    if(NET.cl){netSend({t:'act',act,arg:a});coErr='Working…';renderCompany();return}dockAction(act,a);coErr=dockErr;renderCompany();return}return o.apply(this,arguments)}}
function ovshNext(P){const H=P.ovsh||{},t=Math.max(0,Math.round(((H.buyT||0)-S.T)/60));return`${H.why?esc(H.why)+' ':''}Next look at the makers ${t?`in about ${t} min`:'within a minute'}.`}
// ---- Company → Shares: the fund, what the overseer holds, its last trades
function ovshHtml(P){if(!ovCan(P))return`<div class="ldbox" style="margin:0 0 12px"><div class="lab">Your overseer and shares</div><p class="note" style="margin:4px 0 0">Once your company has its first base, its overseer can invest a fund of your credits in shares for you.</p></div>`;
  const on=ovshOn(P),f=ovshFund(P),L=((P.ovsh&&P.ovsh.log)||[]).slice(-6).reverse();let held=0;for(const m in MAKERS)held+=ovshOwn(P,m);
  let h=`<div class="ldbox" style="margin:0 0 12px;border-left:3px solid var(--amber)"><div class="lab">Give ${esc(ovName(P))} a fund</div>
    <p class="note" style="margin:4px 0 8px">${on?`<b>${esc(ovName(P))} is investing: ${fmt(f)} cr left in the fund, ${held} share${held===1?'':'s'} bought worth ${fmt(ovshWorth(P))} cr.</b> ${ovshNext(P)} `:''}Set an amount of your credits and your overseer (${esc((P.ovs&&P.ovs.trait)||'')}) invests it in your own shares, online or off. It spends only the fund and trades only the shares it bought: it sells a maker as soon as it struggles, falls to the floor or drops 15% in six hours (the takings go back into the fund), and every half hour buys up to ${OVSH.buy} shares of the fastest riser that pays dividends, at most ${OVSH.perMaker} of one maker. Dividends come to you. Your company holds no shares.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end"><label class="mass" style="margin:0">Fund (cr)<br><input id="ovshF" class="ydsel" style="width:140px" inputmode="numeric" value="${on?f:''}" placeholder="e.g. 50000"></label>
    <button class="btn pri sm" type="button" data-co="ovshset" data-arg="set">${on?'Change the fund':'Start investing'}</button>${on?`<button class="btn sm" type="button" data-co="ovshset" data-arg="stop">Stop</button>`:''}</div>`;
  if(L.length)h+=`<ul style="margin:8px 0 0;padding-left:18px">${L.map(x=>`<li class="mass" style="margin:2px 0;color:${x.kind==='bad'?'var(--danger)':x.kind==='good'?'#9fd8a8':'var(--text)'}">${esc(x.msg)}</li>`).join('')}</ul>`;
  return h+'</div>'}
{const o=brScreenHtml;brScreenHtml=function(P){let h=o.apply(this,arguments);if(!h||!S.corp)return h;try{h=h.replace(/<button[^>]*data-co="shsellco"[^>]*>[^<]*<\/button>/g,'');const i=h.indexOf('</p>');return i<0?ovshHtml(P)+h:h.slice(0,i+4)+ovshHtml(P)+h.slice(i+4)}catch(e){console.error(e);return h}}}
// the Innovator's trait line no longer promises treasury investing
try{OV_TXT.Innovator='invests the fund you give it in your shares more boldly (Company → Shares)'}catch(e){}
