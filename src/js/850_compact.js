// ============================================================ The Compact deals in hidden work, and stays neutral (the user, 8 and 9 Dec 2026; built 9 Dec 2026)
// "Walk-around missions that move the galaxy", stage 4. The Freeport Compact orders no hidden jobs; its freeports are where the
// trade in other bosses' hidden work happens (BEYOND_DESIGN.md, "Proposal: secret traits and schemes"; the user chose "Yes,
// freeports are neutral", 9 Dec 2026).
//   NEUTRAL GROUND: a freeport is never a target. Its service door lists nothing ("The Compact keeps its freeports clean"), its vault
//     is off the heist list, payday rumours never point at it, and no broker offers sabotage or a heist there. (Compact colonies are
//     not freeports and stay open to colony sabotage.) The Compact never turns in a pilot: there are no cells at a freeport.
//   LEADS TO BROKERS: a black-market dealer (back room or roaming) answers "Any work going?" with up to WKG.leadN schemes of bosses
//     you have no broker for nearby: the boss's kind of work, the target, and where its broker stands. A lead costs WKG.leadCost
//     (to the dealer's owner, as any purchase there); bought, that scheme is held for you for WKG.leadT and that broker offers it to
//     you however far away the target is. Your leads are in the journal.
//   COPIES: a dealer buys a copy of schemes or a stolen design for WKG.dealBuy of what an official or a fixer pays (from the
//     dealer's owner's purse) and sells it on to whoever it names: the named power pays the dealer's owner the full price and acts
//     on it (guards doubled, relations, counter-scheme), so the Compact profits and the AI still learns.
//   THE CUT: a hidden job (an assignment with a client) paid out inside a freeport pays the Compact WKG.cut of the fee, out of
//     what the pilot is paid. Ledger exact (transfer() only).
Object.assign(WKG,{leadN:3,leadCost:300,leadT:1800,dealBuy:.6,cut:.1});
function scFreeport(R){return!!(R&&R.owner==='neutral'&&fpIs(R.sid))}
// ---- neutral ground
{const o=sabMay;sabMay=function(R,P){if(WKG.on&&scFreeport(R))return'The Compact keeps its freeports clean: no work here.';return o.apply(this,arguments)}}
{const o=sabTargets;sabTargets=function(R){if(WKG.on&&scFreeport(R))return[];return o.apply(this,arguments)}}
{const o=hsTargets;hsTargets=function(R){if(WKG.on&&scFreeport(R))return[];return o.apply(this,arguments)}}
{const o=wkCands;wkCands=function(sid,reach){const out=o.apply(this,arguments);if(!WKG.on)return out;return out.filter(c=>!(c.k==='vault'&&scFreeport(S.stations[(c.ref&&c.ref.st)||c.sid])))}}
{const o=wkOffers;wkOffers=function(g,pl,P){const out=o.apply(this,arguments);if(!WKG.on)return out;return out.filter(x=>!((x.kind==='sabotage'||x.kind==='heist')&&x.tgt&&x.tgt.col==null&&scFreeport(S.stations[x.tgt.sid])))}}
// ---- leads to brokers, from the black-market dealers
function scBrokerAt(b){try{if(FAC_IDS.includes(b)){const L=Object.values(S.stations).filter(R=>R&&R.owner===b&&R.hull>0&&R.kind!=='hive').sort((a,c)=>a.sid<c.sid?-1:1);return L.length?{pk:'st:'+L[0].sid,gid:'of:'+L[0].sid,name:L[0].name,sid:L[0].sid}:null}
  if(b==='pirate'){const c=wkContacts().find(c=>c.pat==='pirate'),h=c&&wkContactHome(c);return h?{pk:'st:'+h,gid:c.id,name:S.stations[h].name,sid:h}:null}
  if(String(b).startsWith('corp_')){const m=b.slice(5),R=mkAtHome(m);return R?{pk:'st:'+R.sid,gid:'fx:'+m,name:R.name,sid:R.sid}:null}}catch(e){}return null}
function scLeadsFor(P,pl){const out=[];for(const b of scBosses()){const B=scBrokerAt(b);if(!B||(HOP[pl.sid]&&HOP[pl.sid][B.sid]!==undefined&&HOP[pl.sid][B.sid]<=1))continue;for(const e of scOpen(b))if(scForMe(e,P)&&!(e.res&&e.res.until>S.T))out.push({e,B})}
  out.sort((a,c)=>a.e.id<c.e.id?-1:1);const r=wkRng('lead|'+pl.k+'|'+pkeyOf(P)+'|'+Math.floor(S.T/WK.per)),L=[];while(out.length&&L.length<WKG.leadN)L.push(out.splice(Math.floor(r()*out.length),1)[0]);return L}
function scMyLeads(P){return(P.scLeads||[]).filter(l=>l.until>S.T&&(()=>{const e=scFind(l.sch);return e&&e.state==='open'})())}
function scBuyLead(arg){const[pk,id]=String(arg).split('|~|'),P=S.player,pl=wkPlaceAny(pk);if(!pl)return'Not here.';const x=scLeadsFor(P,pl).find(l=>l.e.id===id);if(!x)return'"That one\'s gone."';
  if(P.credits<WKG.leadCost)return`It costs ${WKG.leadCost} cr.`;if(transfer('player',vdPayee(pl),WKG.leadCost)!==WKG.leadCost)return'The payment did not go through.';
  x.e.res={by:drKey(pkeyOf(P)),until:S.T+WKG.leadT};P.scLeads=scMyLeads(P);P.scLeads.push({sch:x.e.id,gid:x.B.gid,pk:x.B.pk,name:x.B.name,line:scLine(x.e),until:S.T+WKG.leadT});try{stEv(P,'sclead')}catch(e){}
  return`✓ "${x.B.name}, in ${DEF[x.B.sid].name}. Ask for the ${x.B.gid.startsWith('of:')?'duty officer':x.B.gid.startsWith('fx:')?'fixer':'contact'}. Tell them the Compact sent you." · in your journal`}
// a reserved lead: nobody else is offered it; the broker named offers it to its holder however far
{const o=scForMe;scForMe=function(e,P){if(e&&e.res&&e.res.until>S.T&&e.res.by!==drKey(pkeyOf(P)))return false;return o.apply(this,arguments)}}
{const o=wkOffers;wkOffers=function(g,pl,P){const out=o.apply(this,arguments);if(!WKG.on)return out;try{for(const l of scMyLeads(P)){const e=scFind(l.sch);if(!e)continue;if(l.gid!==g.id&&!(g.kind==='official'&&l.gid.startsWith('of:')&&scBossOf(g)===e.boss))continue;if(out.some(x=>x.sch===e.id))continue;const key=`${g.id}|sch|${e.id}`;if((P.asg||[]).some(a=>a.key===key))continue;
    const pay=scPay(e,g,P);if(pay<WKA.min)continue;out.unshift({key,kind:e.kind,tgt:Object.assign({},e.tgt),sid:scSid(e),pay,what:e.what,txt:`So the Compact sent you. Fine: ${scTgtText(e)}. Do it quietly.`,boss:e.boss,sch:e.id})}}catch(e){lrErr(e)}return out}}
// the dealer's talk: "Any work going?"
function scLeadHtml(H){const P=S.player,pl=wkPlaceH(H);if(!pl)return'';const L=scLeadsFor(P,pl);const msg=H.scMsg?`<div class="note" style="margin:0 0 10px">${esc(H.scMsg)}</div>`:'';
  return`<div class="c-title" style="font-size:19px">Work, for a price</div><div class="c-sub" style="margin:6px 0 12px">"Some people with deep pockets want things done. I know who, and where their people drink. ${fmt(WKG.leadCost)} cr a name."</div>${msg}
  ${L.length?L.map((x,i)=>`<div style="display:flex;gap:10px;align-items:center;margin:0 0 8px;text-align:left"><div style="flex:1"><b>${esc(SC_KN[x.e.kind])}</b>: ${esc(scTgtText(x.e))}<div class="note" style="margin:2px 0 0">a broker at ${esc(x.B.name)} (${esc(DEF[x.B.sid].name)})${x.e.v?` · against ${esc(scVictimName(x.e.v))}`:''}</div></div><button class="btn sm" type="button" data-lr="sclead" data-arg="${esc(pl.k+'|~|'+x.e.id)}">Buy the name <kbd>${i+1}</kbd></button></div>`).join(''):'<div class="note">"Nothing worth selling you today."</div>'}
  ${scSellRows(P,pl)}<div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="sclead" data-arg="back">Back <kbd>0</kbd></button></div>`}
{const o=vdTalkHtml;vdTalkHtml=function(H){let h=o.apply(this,arguments);try{if(WKG.on)h=h.replace(`<button class="btn" type="button" data-lr="vdt" data-arg="leave">"Never mind." <kbd>4</kbd></button>`,`<button class="btn" type="button" data-lr="vdt" data-arg="work">"Any work going? Anything you'd buy?" <kbd>4</kbd></button><button class="btn" type="button" data-lr="vdt" data-arg="leave">"Never mind." <kbd>5</kbd></button>`)}catch(e){}return h}}
{const o=lrPanelAct;lrPanelAct=function(a,arg){const H=LR;if(H&&a==='vdt'&&arg==='work'){H.scMsg='';lrPanel('sclead');return}if(H&&a==='sclead'){if(arg==='back'){lrPanel('vdtalk');return}if(String(arg).startsWith('sell|')){dockClick('scsell',String(arg).slice(5));H.scMsg=dockErr;dockErr='';lrPanelDraw();return}dockClick('sclead',arg);H.scMsg=dockErr;dockErr='';lrPanelDraw();return}return o.apply(this,arguments)}}
{const o=lrPanelHtml;lrPanelHtml=function(k){if(k==='sclead'&&LR)return scLeadHtml(LR);return o.apply(this,arguments)}}
{const o=lrPanelKey;lrPanelKey=function(n){const H=LR;if(H&&H.panel==='vdtalk'&&WKG.on&&(n===4||n===5)){lrPanelAct('vdt',n===4?'work':'leave');return}if(H&&H.panel==='sclead'){if(n===0){lrPanelAct('sclead','back');return}const pl=wkPlaceH(H),L=pl?scLeadsFor(S.player,pl):[];if(L[n-1])lrPanelAct('sclead',pl.k+'|~|'+L[n-1].e.id);return}return o.apply(this,arguments)}}
// ---- the dealer buys copies and sells them on to whoever they name
function scCopyPrice(x){return x.k==='intel'?HST.intel:HST.rd}
function scSellRows(P,pl){const L=(P.hsData||[]).map((x,i)=>({x,i}));if(!L.length)return'';return`<div class="lab" style="margin:10px 0 6px;text-align:left">What I'd buy</div>`+L.map(({x,i})=>`<div style="display:flex;gap:10px;align-items:center;margin:0 0 8px;text-align:left"><div style="flex:1">${x.k==='intel'?esc(sideName(x.f))+'\'s schemes':esc(MAKERS[x.m].name)+'\'s design'}</div><button class="btn sm" type="button" data-lr="sclead" data-arg="${esc('sell|'+pl.k+'|~|'+i)}">Sell for ${fmt(Math.floor(scCopyPrice(x)*WKG.dealBuy))} cr</button></div>`).join('')}
function scDealerSell(arg){const[pk,si]=String(arg).split('|~|'),P=S.player,pl=wkPlaceAny(pk),x=(P.hsData||[])[+si];if(!pl||!x)return'';const who=vdPayee(pl),pay=Math.min(Math.floor(scCopyPrice(x)*WKG.dealBuy),Math.floor(wkPurse(who))),got=pay>0?transfer(who,'player',pay):0;P.hsData.splice(+si,1);
  // sold on: the named power (or, for a design, a rival maker) pays the dealer's owner the full price and acts on it
  try{if(x.k==='intel'&&x.sch){const named=[...new Set(x.sch.map(s=>s.v).filter(v=>FAC_IDS.includes(v)&&v!==x.f))];for(const f of named.slice(0,1)){transfer(f,who,Math.min(HST.intel,Math.floor(wkPurse(f)*WKA.cap)));scActOn(f,x)}}
    else if(x.k==='rd'){const L=Object.keys(MAKERS).filter(m=>m!==x.m&&ceOf(m)&&!ceOf(m).dead).sort(),m=L[Math.floor(wkRng('dlrd|'+S.T)()*L.length)];if(m){transfer('corp_'+m,who,Math.min(HST.rd,Math.floor(wkPurse('corp_'+m)*WKA.cap)));const c=ceOf(m);if(c&&c.rd&&c.rd.stage==='design')c.rd.until=S.T}}}catch(e){lrErr(e)}
  return`✓ Sold for ${fmt(got)} cr. "Pleasure. I know someone who'll pay more."`}
{DOCK_ACT.on(["sclead","scsell"],o=>function(act,arg){if(act==='sclead'){dockErr=scBuyLead(arg);return}if(act==='scsell'){dockErr=scDealerSell(arg);return}return o.apply(this,arguments)},'799_travart');}
// ---- the Compact's cut of hidden jobs paid inside a freeport
{const o=wkSettle;wkSettle=function(P,a,how){const r=o.apply(this,arguments);try{if(WKG.on&&a.boss&&a.paid>0){const R=S.stations[a.atSid];if(scFreeport(R)&&String(a.atK||'').startsWith('st:')){const n=Math.floor(a.paid*WKG.cut);if(n>0){const got=transfer('player','neutral',Math.min(n,Math.max(0,Math.floor(P.credits))));if(got>0)keyFeed(pkeyOf(P),`The Compact takes its cut: ${fmt(got)} cr.`,'')}}}}catch(e){lrErr(e)}return r}}
// ---- the journal: your leads
{const o=wkJournalHtml;wkJournalHtml=function(P,inDock){const h=o.apply(this,arguments);try{const L=scMyLeads(P);if(L.length){const s=`<div class="lab" style="margin:4px 0 6px;text-align:left">Names you bought</div><div style="text-align:left">${L.map(l=>`<div style="margin:0 0 8px;padding:6px 8px;border-left:3px solid #e3c27f"><div>A broker at <b>${esc(l.name)}</b> (${esc((DEF[l.pk.slice(3)]||{}).name||'')})</div><div class="note" style="margin:2px 0 0">${esc(l.line)} · held for you ${Math.max(0,Math.ceil((l.until-S.T)/60))} min</div></div>`).join('')}</div>`;const i=h.indexOf('<div style="max-height:52vh');return i>0?h.slice(0,i)+s+h.slice(i):s+h}}catch(e){lrErr(e)}return h}}
