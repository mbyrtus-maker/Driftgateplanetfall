// ==== The overseer manages your shares, if you choose (Matt, 21 Dec 2026: "I'd like my AI to be able to handle my Shares as well
// if I choose."; persistent test copy only). See "The overseer manages your shares, if you choose" in PLANETFALL_DESIGN.md.
// Until now only an Innovator overseer traded shares, and only the company's, and only while on duty (1154_shares.js shOverseer).
// Now Company → Shares has a setting, whatever the trait, kept in P.ovs.shm: '' (leave them to me: the old Innovator rule),
// 'co' (the company's shares, from its treasury), 'me' (my own shares, from my credits) or 'both'; and P.ovs.shcap, the most of
// each purse (cash + shares at the selling price) that goes into shares. While set, the overseer trades at all times, on duty
// or not (the choice is the hand-over), every half hour of game time, with the same rules as the Innovator:
//   - it sells, at once, every share of a maker that is struggling, on the floor, or has fallen 15% or more in six hours;
//   - it buys, up to 5 shares a turn, of the maker that rose most in six hours (over 5%) counting six hours of dividends, which
//     pays dividends and is not struggling, holding at most 10 of one maker in a purse so the money is spread;
//   - it spends a part of the room left under the cap each turn (Innovator 1/2, Cautious and Penny-pincher 1/4, the rest 1/3),
//     never below the overseer's reserve (its percentage of the purse's cash) nor, on duty, below the duty's floor.
// It never sells because you spent cash: shares above the cap only stop the buying. Every trade is a feed line and goes in the
// Shares screen's log (P.ovsh.log, last 12); on duty it also goes in the overseer's report. Credits only move (shBuy/shSell),
// so the ledger stays exact.
const OVSH={every:1800,check:60,buy:5,perMaker:10,fall:-.15,rise:.05,caps:[10,25,50,75],cap0:25,logMax:12,
  modes:[['','Leave them to me'],['co',"The company's shares"],['me','My own shares'],['both',"The company's and mine"]],
  say:{co:"your company's shares",me:'your own shares',both:"your company's shares and your own"}};
function ovshMode(P){return(P&&P.ovs&&P.ovs.shm)||''}
function ovshCap(P){const c=+(P&&P.ovs&&P.ovs.shcap);return OVSH.caps.includes(c)?c:OVSH.cap0}
// the purses the overseer looks after: {who, k (holder key), cash(), held(m), name}
function ovshPurses(P){const m=ovshMode(P),out=[],w=coFunded(P)?coWal(P):null;
  if((m==='co'||m==='both')&&w)out.push({who:{w},cash:()=>S.econ.treasury[w]||0,held:x=>shCo(x,w),name:'the company'});
  if(m==='me'||m==='both'){const k=pkeyOf(P);out.push({who:{P},cash:()=>P.credits||0,held:x=>shMine(x,k),name:'you'})}return out}
function ovshWorth(U){let v=0;for(const m in MAKERS){const c=ceOf(m);if(c&&!c.dead)v+=U.held(m)*shSellPx(m)}return v}
function ovshScore(m){const c=ceOf(m);return shGrowth(m)+(c&&c.px?6*((c.lastDiv||0)/SH.n)/c.px:0)}
function ovshK(P){return ovHas(P,'Innovator')?.5:ovHas(P,'Cautious')||ovHas(P,'Penny-pincher')?.25:1/3}
function ovshLog(P,msg,kind){const L=(P.ovsh=P.ovsh||{}).log=(P.ovsh.log||[]);L.push({T:S.T,msg,kind:kind||'info'});if(L.length>OVSH.logMax)L.shift();
  if(P.ov)ovLog(P,msg,kind);try{keyFeed(pkeyOf(P),`${ovName(P)}: ${msg}`,kind==='bad'?'bad':kind==='good'?'good':'info')}catch(e){}}
function ovshSells(P,U){for(const m in MAKERS){const c=ceOf(m),n=U.held(m);if(!n||!c||c.dead)continue;
  const why=c.str?'is struggling':c.floorH?'is on the floor':shGrowth(m)<=OVSH.fall?`fell ${Math.round(-shGrowth(m)*100)}% in six hours`:'';if(!why)continue;
  const msg=shSell(U.who,m,'all');if(String(msg).startsWith('✓'))ovshLog(P,`${msg.replace(/^✓\s*/,'').replace(/\.$/,'')} for ${U.name}: ${MAKERS[m].short} ${why}.`,'info')}}
function ovshBuys(P,U){const cash=U.cash(),val=ovshWorth(U),room=ovshCap(P)/100*(cash+val)-val;if(room<=0)return;
  const res=Math.round(cash*clamp(+(P.ovs.reserve||0),0,.9)),floor=U.who.w&&P.ov?Math.max(res,P.ov.floor||0):res;
  const spend=Math.min(room*ovshK(P),cash-floor);if(spend<=0)return;
  const L=Object.keys(MAKERS).filter(m=>{const c=ceOf(m);return c&&!c.dead&&c.px&&!c.str&&!c.floorH&&(c.lastDiv||0)>0&&shGrowth(m)>OVSH.rise&&shOutside(m)<SH.cap&&U.held(m)<OVSH.perMaker}).sort((a,b)=>ovshScore(b)-ovshScore(a));
  const m=L[0];if(!m)return;const px=shBuyPx(m),n=Math.min(OVSH.buy,OVSH.perMaker-U.held(m),Math.floor(spend/px));if(n<1)return;
  const msg=shBuy(U.who,m,n);if(String(msg).startsWith('✓'))ovshLog(P,`${msg.replace(/^✓\s*/,'').replace(/\.$/,'')} for ${U.name}. Its shares rose ${Math.round(shGrowth(m)*100)}% in six hours.`,'good')}
function ovshTurn(P){if(!ovshMode(P)||!ovCan(P)||!S.corp)return;const H=P.ovsh=P.ovsh||{};if(S.T<(H.chkT||0))return;H.chkT=S.T+OVSH.check;
  const U=ovshPurses(P);for(const u of U)ovshSells(P,u);
  if(S.T<(H.buyT||0))return;H.buyT=S.T+OVSH.every;for(const u of U)ovshBuys(P,u)}
// the Innovator's own turn stands aside once a setting is made (the setting decides)
{const o=shOverseer;shOverseer=function(P){if(ovshMode(P))return;return o.apply(this,arguments)}}
// a new appointment keeps the share setting
{const o=ovSet;ovSet=function(P){const keep=P&&P.ovs?{shm:P.ovs.shm,shcap:P.ovs.shcap}:null;const r=o.apply(this,arguments);if(keep&&P.ovs){if(keep.shm)P.ovs.shm=keep.shm;if(keep.shcap)P.ovs.shcap=keep.shcap}return r}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training&&!S.unb&&S.corp)for(const P of allPilots()){if(!P||!ovshMode(P))continue;const pid=P===S.player?null:pkeyOf(P);runAs(pid,()=>ovshTurn(P))}}catch(e){console.error('ovshares',e)}return r},'1961_ovshares');}
// ---- setting it (a guest's runs on the host)
function ovshSet(P,arg){if(!ovCan(P))return'Your overseer comes with your company\'s first base.';const[m,c]=String(arg||'').split(':');
  if(!OVSH.modes.some(x=>x[0]===m))return'Pick what your overseer manages.';ovOf(P);P.ovs.shm=m;P.ovs.shcap=OVSH.caps.includes(+c)?+c:OVSH.cap0;
  const H=P.ovsh=P.ovsh||{};H.chkT=0;H.buyT=0;
  if(!m)return`✓ You manage your shares yourself${ovHas(P,'Innovator')?` (${ovName(P)}, an Innovator, still invests the company's treasury while on duty)`:''}.`;
  if((m==='co'||m==='both')&&!coFunded(P))return m==='co'?`✓ Set, but your company's treasury isn't open yet, so ${ovName(P)} has nothing to manage until you open it (Overview).`:`✓ ${ovName(P)} manages your own shares; the company's join once its treasury is open (Overview).`;
  return`✓ ${ovName(P)} manages ${OVSH.say[m]} from now on, putting at most ${P.ovs.shcap}% of the cash in shares.`}
CO_REMOTE.add('ovshset');
DOCK_ACT.on(['ovshset'],o=>function(act,arg){dockErr=ovshSet(S.player,arg)},'1961_ovshares');
{const o=coClick;coClick=function(act,arg){if(act==='ovshset'){const a=`${($('ovshM')||{}).value||''}:${($('ovshC')||{}).value||OVSH.cap0}`;
    if(NET.cl){netSend({t:'act',act,arg:a});coErr='Working…';renderCompany();return}dockAction(act,a);coErr=dockErr;renderCompany();return}return o.apply(this,arguments)}}
// ---- Company → Shares: the setting and the overseer's last trades, above the table
function ovshHtml(P){if(!ovCan(P))return`<div class="ldbox" style="margin:0 0 12px"><div class="lab">Your overseer and shares</div><p class="note" style="margin:4px 0 0">Once your company has its first base, its overseer can manage your shares for you.</p></div>`;
  const m=ovshMode(P),cap=ovshCap(P),L=((P.ovsh&&P.ovsh.log)||[]).slice(-6).reverse();
  let h=`<div class="ldbox" style="margin:0 0 12px;border-left:3px solid var(--amber)"><div class="lab">Let ${esc(ovName(P))} manage shares</div>
    <p class="note" style="margin:4px 0 8px">${m?`<b>${esc(ovName(P))} manages ${esc(OVSH.say[m])}</b>, online or off. `:''}Your overseer (${esc((P.ovs&&P.ovs.trait)||'')}) checks the makers every half hour: it sells a maker's shares as soon as it struggles, falls to the floor or drops 15% in six hours, and buys up to ${OVSH.buy} shares of the fastest riser that pays dividends, at most ${OVSH.perMaker} of one maker. It keeps its reserve (${Math.round(clamp(+((P.ovs&&P.ovs.reserve)||0),0,.9)*100)}% of the cash, set on the Allegiance tab) and never sells because you spent money.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end"><label class="mass" style="margin:0">Manage<br><select id="ovshM" class="ydsel">${OVSH.modes.map(([v,n])=>`<option value="${v}"${v===m?' selected':''}>${esc(n)}</option>`).join('')}</select></label>
    <label class="mass" style="margin:0">In shares, at most<br><select id="ovshC" class="ydsel">${OVSH.caps.map(v=>`<option value="${v}"${v===cap?' selected':''}>${v}% of the cash and shares</option>`).join('')}</select></label>
    <button class="btn pri sm" type="button" data-co="ovshset" data-arg="1">Set</button></div>`;
  if(L.length)h+=`<ul style="margin:8px 0 0;padding-left:18px">${L.map(x=>`<li class="mass" style="margin:2px 0;color:${x.kind==='bad'?'var(--danger)':x.kind==='good'?'#9fd8a8':'var(--text)'}">${esc(x.msg)}</li>`).join('')}</ul>`;
  return h+'</div>'}
{const o=brScreenHtml;brScreenHtml=function(P){const h=o.apply(this,arguments);if(!h||!S.corp)return h;try{const i=h.indexOf('</p>');return i<0?ovshHtml(P)+h:h.slice(0,i+4)+ovshHtml(P)+h.slice(i+4)}catch(e){console.error(e);return h}}}
// the overseer's trait line says what the setting adds
try{OV_TXT.Innovator+=' (or, with any trait, choose what it manages on Company → Shares)'}catch(e){}
