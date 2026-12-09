// ============================================================ Schemes (the user, 8 Dec 2026, agreed; built 9 Dec 2026)
// "Walk-around missions that move the galaxy", stage 2. A boss's SCHEMES are the hidden jobs it has out right now, chosen by its
// secret trait (16…yq_secret.js), with real targets in the galaxy: a rival power's station or colony, a declared player faction's
// Depot, Station or colony (the user, 9 Dec 2026: "Schemes need to include a player faction once declared meaning the ai will take
// actions against it"), a rival maker's home lab, a ruin or wreck. They are kept on the host in S.sch and topped up every
// WKG.schPer seconds; an untaken scheme lapses after WKG.schLife; a scheme dies with its boss (a new leader or CEO starts afresh).
//   - Brokers offer their boss's schemes as assignments (the existing kinds, so they finish as any assignment does: sabotage at the
//     named target, a heist copy held, a packet delivered, a capture, a salvage record). Taken, the scheme is the pilot's until the
//     job is paid or fails. A broker never offers a scheme against the pilot's own power or own faction.
//   - The ARCHIVE heist (16…yc_heist.js) now copies the power's schemes and its leader's secret, not only a "war picture". Sold to
//     another power's duty officer whose places it names (or one at war with it, as before), that AI acts on it: guards doubled at
//     the targets named for WKG.guardT (sabotage and heists there face twice the garrison), relations with the schemer fall by
//     WKG.relSold, and the buyer's leader answers with a counter-scheme against the schemer. A copy that names your own faction's
//     places shows them in your journal as "aimed at you".
// Not here yet (later stages): AI pilots taking schemes out of view (waiting on the user: the 30 Nov off-screen rule), the effects
// a finished scheme has beyond its job's own (stage 3), the Compact's dealing (stage 4), learning secrets (stage 5). UNTUNED: WKG.
Object.assign(WKG,{schPer:900,schLife:3600,schN:3,schReach:6,guardT:2700,relSold:8,counter:1});
let SC_N=0;
function scHome(b){try{if(FAC_IDS.includes(b)||b==='pirate')return FAC_HOME(b);if(String(b).startsWith('corp_')){const h=mkAtHome(b.slice(5));return h?h.sid:null}}catch(e){}return null}
function scSide(b){return!b?null:String(b).startsWith('corp_')?null:b}
// who a place belongs to, as a victim: a power, the Unbound, or a declared player faction ('pf:<founder key>')
function scVictim(owner,obj){if(FAC_IDS.includes(owner)||owner==='pirate')return owner;if(owner==='player'){try{const O=baseOwnerP(obj),F=facFounder(O);if(F&&F.decl)return'pf:'+drKey(pkeyOf(F))}catch(e){}}return null}
function scVictimName(v){if(!v)return'nobody';if(String(v).startsWith('pf:')){const k=v.slice(3),F=allPilots().find(Q=>Q&&Q.decl&&drKey(pkeyOf(Q))===k);return F?((F.decl&&F.decl.name)||`${F.name}'s faction`):'a pilot\'s faction'}if(String(v).startsWith('corp_'))return MAKERS[v.slice(5)].name;return sideName(v)}
function scMyVictim(P){if(!P)return null;try{const F=facFounder(P);if(F&&F.decl)return'pf:'+drKey(pkeyOf(F))}catch(e){}return null}
function scBossId(b){const k=scBossKind(b);try{if(k==='pow'){const L=leaderOf(b);return L?b+'|'+L.name+'|'+(L.n||1):null}if(k==='dp'){const D=dpOf();return D?'dp|'+D.name+'|'+(D.n||1):null}if(k==='ceo'){const c=ceOf(b.slice(5));return c&&!c.dead?c.secId||null:null}}catch(e){}return null}
// ---- targets in the galaxy
function scStations(b){const me=scSide(b);return Object.values(S.stations).filter(R=>R&&R.hull>0&&R.kind!=='hive'&&R.owner!=='brood'&&R.owner!=='neutral'&&R.owner!==me&&scVictim(R.owner,R)).sort((a,c)=>a.sid<c.sid?-1:1)}
function scCols(b){const me=scSide(b);return(S.cols||[]).filter(c=>c&&c.owner!=='brood'&&c.owner!=='neutral'&&c.owner!==me&&scVictim(c.owner,c)).sort((a,c)=>a.id-c.id)}
function scFoe(b){const me=scSide(b);if(!FAC_IDS.includes(me))return null;let w=null,v=1e9;for(const f of FAC_IDS){if(f===me)continue;const x=relOf(me,f);if(x<v){v=x;w=f}}return w}
function scLead(){try{return dpLeader()}catch(e){return FAC_IDS[0]}}
function scWho(r){return wkPick(r,WK_GNM.a)+' '+wkPick(r,WK_GNM.b)}
// one scheme by the boss's secret (null: nothing fits right now)
function scMake(b,sec,r){const pick=L=>L.length?L[Math.floor(r()*L.length)]:null,st=scStations(b),cs=scCols(b),me=scSide(b);
  const sab=(L,whats)=>{const R=pick(L);if(!R)return null;const tg=sabTargets(R).filter(x=>!whats||whats.includes(x));if(!tg.length)return null;return{kind:'sabotage',tgt:{sid:R.sid,what:pick(tg),owner:R.owner},v:scVictim(R.owner,R)}};
  const csab=(L,whats)=>{const c=pick(L);if(!c)return null;const tg=csTargets(c).filter(x=>!whats||whats.includes(x));if(!tg.length)return null;return{kind:'sabotage',tgt:{sid:c.sid,col:c.id,what:pick(tg),owner:c.owner},v:scVictim(c.owner,c)}};
  const heist=(what)=>{if(what==='intel'){const R=pick(st.filter(R=>FAC_IDS.includes(R.owner)));return R?{kind:'heist',tgt:{sid:R.sid,what:'intel',f:R.owner},v:R.owner}:null}
    if(what==='vault'){const R=pick(st.filter(R=>hsPurse(R)));return R?{kind:'heist',tgt:{sid:R.sid,what:'vault',owner:R.owner},v:scVictim(R.owner,R)}:null}
    if(what==='rd'){const mine=String(b).startsWith('corp_')?b.slice(5):null,L=Object.keys(MAKERS).filter(m=>m!==mine&&ceOf(m)&&!ceOf(m).dead&&ceOf(m).rd&&mkAtHome(m)).sort(),m=pick(L);return m?{kind:'heist',tgt:{sid:mkAtHome(m).sid,what:'rd',m},v:'corp_'+m}:null}return null};
  const courier=(fx,toSid,v)=>{const D=Object.values(S.stations).filter(R=>R&&R.hull>0&&R.owner!=='brood'&&R.kind!=='hive'&&R.owner!=='player'&&(!toSid||R.sid===toSid)).sort((a,c)=>a.sid<c.sid?-1:1),R=pick(D);return R?{kind:'courier',tgt:{st:R.sid,who:scWho(r),fx,col:v&&v.col},v:v?v.v:null}:null};
  const salv=(szs)=>{const L=ruL().filter(s=>wkSiteOK(s)&&(!szs||szs.includes(s.sz))).sort((a,c)=>a.id-c.id),s=pick(L);if(!s)return null;return{kind:'salvage',tgt:{ru:s.id},what:s.sz==='C'||s.sz==='A'||(s.sid&&pfGas(s.sid))?'flight recorder':'survey record',v:null}};
  const unrest=()=>{const L=cs.filter(c=>{try{return loyState(c)>=1}catch(e){return false}}),c=pick(L.length?L:cs);if(!c)return null;const st0=Object.values(S.stations).find(R=>R&&R.sid===c.sid&&R.hull>0&&R.owner!=='brood'&&R.owner!=='player');return st0?courier('arms',c.sid,{v:scVictim(c.owner,c),col:c.id}):csab([c],['cdef','cpower'])};
  const foe=scFoe(b);
  switch(sec){
    case'Spymaster':return r()<.7?heist('intel'):courier('intel');
    case'Wrecker':return sab(st.filter(R=>FAC_IDS.includes(R.owner)||R.owner==='player'),['reactor','slip','array']);
    case'Embezzler':return heist('vault');
    case'Starver':return csab(cs,['cstore','cpower']);
    case'Hardliner':return foe&&r()<.5?{kind:'capture',tgt:{side:foe},v:foe}:sab(st.filter(R=>R.owner===foe||R.owner==='player'),['relay','array']);
    case'Collector':return salv(['L','A','S']);
    case'Agitator':return unrest();
    case'Clean Hands':return r()<.5?null:pick([()=>heist('intel'),()=>sab(st),()=>salv()])();
    case'Industrial spy':return heist('rd');
    case'Saboteur':{const mine=b.slice(5),L=Object.keys(MAKERS).filter(m=>m!==mine&&ceOf(m)&&!ceOf(m).dead&&mkAtHome(m)).map(m=>mkAtHome(m)).filter(R=>R.owner!=='neutral');const x=sab(L,['slip','reactor']);if(x)x.v='corp_'+Object.keys(MAKERS).find(m=>mkAtHome(m)&&mkAtHome(m).sid===x.tgt.sid);return x}
    case'Fence':return courier('goods');
    case'Scrapper':return salv(['C']);
    case'Squeaky clean':return null;
    case'Pattern Hunter':return salv(['A','L']);
    case'Jailbreaker':return courier('goods');
    case'Kingbreaker':{const f=scLead();return sab(st.filter(R=>R.owner===f),null)}}
  return null}
function scOf(b){S.sch=S.sch||{};const id=scBossId(b);let E=S.sch[b];if(!E||E.bid!==id){E=S.sch[b]={bid:id,L:[],T:-1e9}}return E}
function scOpen(b){return scOf(b).L.filter(e=>e.state==='open'||e.state==='taken')}
function scTick(){if(!WKG.on||NET.cl||!S||S.training||S.unb)return;for(const b of scBosses()){const sec=scSecret(b);if(!sec)continue;const E=scOf(b);
    for(const e of E.L)if(e.state==='open'&&S.T>e.until){e.state='off';e.why='lapsed';e.endT=S.T}
    E.L=E.L.filter(e=>e.state==='open'||e.state==='taken'||S.T-(e.endT||e.T0)<3600).slice(-20);
    if(S.T-E.T<WKG.schPer)continue;E.T=S.T;const r=wkRng('sch|'+b+'|'+E.bid+'|'+Math.floor(S.T/WKG.schPer));
    for(let i=0;i<4&&scOpen(b).length<WKG.schN;i++){const x=scMake(b,sec,r);if(!x)continue;if(E.L.some(e=>(e.state==='open'||e.state==='taken')&&JSON.stringify(e.tgt)===JSON.stringify(x.tgt)))continue;
      E.L.push(Object.assign(x,{id:'sc'+(++SC_N)+'_'+Math.floor(S.T),boss:b,sec,T0:S.T,until:S.T+WKG.schLife,state:'open'}))}}}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{scTick()}catch(e){console.error(e)}return r}}
function scFind(id){for(const b in S.sch||{}){const e=(S.sch[b].L||[]).find(x=>x.id===id);if(e)return e}return null}
// ---- what a scheme reads like
function scTgtText(e){const t=e.tgt;try{
  if(e.kind==='sabotage'){if(t.col!=null){const c=coById(t.col);return`${CSAB.t[t.what].name.toLowerCase()} at ${c?c.name:'a colony'} on ${PLANETS[t.sid].name}`}const R=S.stations[t.sid];return`${SAB.t[t.what].name.toLowerCase()} at ${R?R.name:'a station'} (${DEF[t.sid].name})`}
  if(e.kind==='heist'){const R=S.stations[t.sid];return`${t.what==='intel'?'the archive':t.what==='rd'?MAKERS[t.m].name+'\'s R&D lab':'the vault'} at ${R?R.name:'a station'} (${DEF[t.sid].name})`}
  if(e.kind==='courier'){const R=S.stations[t.st];return`${{arms:'arms and credits',intel:'a sealed report',goods:'a parcel of goods'}[t.fx]||'a packet'} to ${R?R.name:'a station'} (${DEF[t.st].name})`}
  if(e.kind==='capture')return`a capital ship or base of ${sideName(t.side)}`;
  if(e.kind==='salvage'){const s=ruById(t.ru);return`the ${e.what} of ${wkSiteName(s)}`}}catch(e2){}return'a job'}
const SC_KN={sabotage:'Sabotage',heist:'Heist',courier:'Courier',capture:'Capture',salvage:'Salvage'};
function scLine(e){return`${SC_KN[e.kind]}: ${scTgtText(e)}${e.v?` · against ${scVictimName(e.v)}`:''}`}
// ---- brokers offer their boss's schemes
function scSid(e){return e.tgt.sid||e.tgt.st||(e.kind==='salvage'?wkSiteSid(ruById(e.tgt.ru)):null)}
function scPay(e,g,P){const tier=g.kind==='contact'?wkTier(P,g.id):1,base=e.kind==='sabotage'?SAB.pay+((e.tgt.col!=null?CSAB.t:SAB.t)[e.tgt.what]||{pay:0}).pay:e.kind==='heist'?(e.tgt.what==='vault'?2500:e.tgt.what==='rd'?HST.rd:HST.intel)*1.25
  :e.kind==='courier'?WKA.pay.courier+WKA.pay.perJump*4:e.kind==='capture'?WKA.pay.capture:WKA.pay.salvage+400,k=e.sec==='Clean Hands'?WKG.cleanPay:(e.kind==='salvage'&&(e.sec==='Collector'||e.sec==='Pattern Hunter'))?WKG.collectorPay:1,
  cap=Math.floor(wkPurse(g.payer)*WKA.cap*k);return Math.min(cap,Math.round(base*(1+WKA.pay.tier*(tier-1))*k/10)*10)}
function scForMe(e,P){if(e.state!=='open')return false;const v=e.v;if(v&&(v===P.sworn||v===scMyVictim(P)))return false;if(e.kind==='sabotage'&&e.tgt.owner==='player'){try{const R=e.tgt.col!=null?coById(e.tgt.col):S.stations[e.tgt.sid];if(R&&drKey(R.pid)===drKey(pkeyOf(P)))return false}catch(x){}}return true}
{const o=wkOffers;wkOffers=function(g,pl,P){const out=o.apply(this,arguments);if(!WKG.on)return out;try{const b=scBossOf(g);if(!b||!scSecret(b))return out;const L=scOpen(b).filter(e=>scForMe(e,P)),near=L.filter(e=>{const s=scSid(e);return s&&HOP[pl.sid]&&HOP[pl.sid][s]!==undefined&&HOP[pl.sid][s]<=WKG.schReach}).sort((a,c)=>a.id<c.id?-1:1);
    if(!near.length)return out;const e=near[Math.floor(wkRng('scp|'+g.id+'|'+pkeyOf(P)+'|'+Math.floor(S.T/WK.per))()*near.length)],key=`${g.id}|sch|${e.id}`;if((P.wkDecl||{})[key]||(P.asg||[]).some(a=>a.key===key))return out;
    const pay=scPay(e,g,P);if(pay<WKA.min)return out;const txt={sabotage:`Someone I answer to wants ${scTgtText(e)}. Through a service door, in and out. If they know your face, we never met.`,heist:`Someone I answer to wants what is in ${scTgtText(e)}. Copy it or take it, and bring it to me.`,
      courier:`Carry ${scTgtText(e)}, in person, to ${e.tgt.who}. Don't open it. You have ${Math.round(WKA.courierT/60)} minutes.`,capture:`Take ${scTgtText(e)}. On foot or with your companies.`,salvage:`Bring me ${scTgtText(e)}. Whatever else you carry out is yours.`}[e.kind];
    out.unshift({key,kind:e.kind,tgt:Object.assign({},e.tgt),sid:scSid(e),pay,what:e.what,txt,boss:b,sch:e.id})}catch(e){lrErr(e)}return out}}
{const o=wkAccept;wkAccept=function(arg){const r=o.apply(this,arguments);try{const[pk,gid,key]=String(arg).split('|~|'),P=S.player,a=(P.asg||[]).find(x=>x.key===key&&x.gid===gid);const m=/\|sch\|(.+)$/.exec(key);if(a&&m){const e=scFind(m[1]);if(e&&e.state==='open'){e.state='taken';e.by=drKey(pkeyOf(P));a.sch=e.id;if(a.kind==='courier')a.until=S.T+WKA.courierT}}}catch(e){lrErr(e)}return r}}
{const o=wkSettle;wkSettle=function(P,a,how){const r=o.apply(this,arguments);try{if(a.sch){const e=scFind(a.sch);if(e&&e.state==='taken'){e.state='done';e.endT=S.T;scDone(e,P,a)}}}catch(e){lrErr(e)}return r}}
{const o=wkAsgFail;wkAsgFail=function(P,a,why){const was=a.state;const r=o.apply(this,arguments);try{if(was==='open'&&a.sch){const e=scFind(a.sch);if(e&&e.state==='taken'){e.state=S.T<e.until?'open':'off';e.by=null}}}catch(e){lrErr(e)}return r}}
// a scheme carried out (stage 3 adds its effects beyond the job's own)
function scDone(e,P,a){}
// a vault heist for a broker: done when that vault is cracked and you get out
{const o=hsDone;hsDone=function(o2,M){const Y=M&&M.hs,cr=Y&&Y.took&&Y.took.cr,caught=o2&&o2.res==='down';const r=o.apply(this,arguments);try{if(Y&&Y.what==='vault'&&cr>0&&!caught){const P=S.player;for(const a of P.asg||[])if(a.state==='open'&&a.kind==='heist'&&a.tgt.what==='vault'&&a.tgt.sid===Y.sid){a.state='done';a.doneT=S.T;keyFeed(pkeyOf(P),`✓ Assignment done: the vault at ${S.stations[Y.sid]?S.stations[Y.sid].name:'the station'} is cracked. Report to ${a.gname} at ${a.at} to be paid.`,'good');break}}}catch(e){lrErr(e)}return r}}
{const o=morMatch;morMatch=function(a,x){if(a.tgt&&a.tgt.what==='vault')return false;return o.apply(this,arguments)}}
// ---- the archive heist copies the power's schemes and its leader's secret
function scCopy(f){return scOpen(f).map(e=>({id:e.id,kind:e.kind,tgt:Object.assign({},e.tgt),what:e.what,v:e.v,line:scLine(e)}))}
{const o=hsCrack;hsCrack=function(H){const r=o.apply(this,arguments);try{const d=H.mis&&H.mis.hs&&H.mis.hs.took&&H.mis.hs.took.data;if(d&&d.k==='intel'&&!d.sch){d.sch=scCopy(d.f);d.sec=scSecret(d.f);d.boss=scBossName(d.f)}}catch(e){lrErr(e)}return r}}
function scNames(x,f){return(x.sch||[]).some(s=>s.v===f)}
{const o=hsBuyerFor;hsBuyerFor=function(g,P){const i=o.apply(this,arguments);if(i>=0||!WKG.on)return i;try{if(g.kind==='official'&&FAC_IDS.includes(g.payer))return(P.hsData||[]).findIndex(x=>x.k==='intel'&&x.f!==g.payer&&scNames(x,g.payer))}catch(e){}return-1}}
{const o=hsSell;hsSell=function(P,g,i){const x=(P.hsData||[])[i];const r=o.apply(this,arguments);try{if(x&&x.k==='intel'&&x.sch&&WKG.on)scActOn(g.payer,x)}catch(e){lrErr(e)}return r}}
// the AI buyer acts on what the copy names
function scActOn(buyer,x){const mine=(x.sch||[]).filter(s=>s.v===buyer);S.schGuard=S.schGuard||{};
  for(const s of mine){const sid=s.tgt.sid||s.tgt.st;if(sid)S.schGuard[sid]=S.T+WKG.guardT}
  if(mine.length){relAdd(buyer,x.f,-WKG.relSold,'schemes exposed');try{chron(`${sideName(buyer)} learns what ${sideName(x.f)} has been scheming against it, and doubles the guard at ${mine.length} place${mine.length===1?'':'s'}.`,'',[buyer,x.f])}catch(e){}
    if(WKG.counter&&scSecret(buyer)){const E=scOf(buyer),r=wkRng('ctr|'+buyer+'|'+Math.floor(S.T)),st=scStations(buyer).filter(R=>R.owner===x.f),R=st[Math.floor(r()*st.length)];if(R){const tg=sabTargets(R);if(tg.length)E.L.push({kind:'sabotage',tgt:{sid:R.sid,what:tg[Math.floor(r()*tg.length)],owner:R.owner},v:x.f,id:'sc'+(++SC_N)+'_'+Math.floor(S.T),boss:buyer,sec:scSecret(buyer),T0:S.T,until:S.T+WKG.schLife,state:'open',counter:1})}}}}
function scGuarded(sid){return!!(S&&S.schGuard&&S.schGuard[sid]>S.T)}
{const o=sabGar;sabGar=function(R){const v=o.apply(this,arguments);try{if(R&&scGuarded(R.sid))return v*2}catch(e){}return v}}
// ---- the journal: copies you hold, and anything in them aimed at your own faction
function scJournalHtml(P){const L=(P.hsData||[]).filter(x=>x.k==='intel'&&x.sch);if(!L.length)return'';const mv=scMyVictim(P);
  return`<div class="lab" style="margin:4px 0 6px;text-align:left">Schemes you hold</div><div style="text-align:left">${L.map(x=>`<div style="margin:0 0 8px;padding:6px 8px;border-left:3px solid #c9a2ff"><div><b>${esc(sideName(x.f))}</b>'s schemes${x.boss?` (${esc(x.boss)})`:''}</div>${x.sch.length?x.sch.map(s=>`<div class="note" style="margin:2px 0 0${mv&&s.v===mv?';color:#ff8f6b':''}">${mv&&s.v===mv?'aimed at you · ':''}${esc(s.line)}</div>`).join(''):'<div class="note" style="margin:2px 0 0">Nothing under way.</div>'}</div>`).join('')}</div>`}
{const o=wkJournalHtml;wkJournalHtml=function(P,inDock){const h=o.apply(this,arguments);try{const s=scJournalHtml(P);if(s){const i=h.indexOf('<div style="max-height:52vh');return i>0?h.slice(0,i)+s+h.slice(i):s+h}}catch(e){lrErr(e)}return h}}
