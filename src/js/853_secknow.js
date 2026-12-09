// ============================================================ Learning and selling a boss's secret (the user, 8 Dec 2026, agreed; built 9 Dec 2026)
// "Walk-around missions that move the galaxy", stage 5 (BEYOND_DESIGN.md, "Learning a secret"). A pilot learns a boss's secret trait:
//   - for certain from a copy of its schemes (the archive heist), or from a contact who trusts you (tier 3: "Who are we really
//     working for?"), which names the client and its secret;
//   - as a hint from the pattern of the work (after WKG.hintN jobs for one boss, the journal says what kind of work they favour);
//   - as a rumour, true by the source's reliability (a lie names another trait from the same list). Rumours stay rumours. At most
//     WKG.rumN bosses whose home is in reach are in a place's rumour pool at a time (the rest of the pool is unchanged).
// Known for certain while that boss lasts (a new leader or CEO is a stranger again). A known secret sells to a rival: a power's duty
// officer pays WKG.secPay for another power's leader's secret (or the Dread Pirate's) and that leader loses WKG.secRel relations with
// the buyer; a maker's fixer pays for a rival CEO's. Once per boss per buyer. Ledger exact (transfer()). UNTUNED: WKG.
Object.assign(WKG,{hintN:3,secPay:1500,secRel:5,rumN:2});
const SC_HINT={'Spymaster':'they want to know things: copies, reports, other people\'s plans','Wrecker':'they like things that break, war or no war, and they don\'t stand by their people',
  'Embezzler':'it is always about vaults and paydays','Starver':'they go after colonies\' food and power','Hardliner':'captures and guns, and a war never far behind',
  'Collector':'old things: ruins, relics, anything the builders left','Agitator':'they feed unrest in other people\'s colonies','Clean Hands':'rarely, quietly, and they pay well and look after you',
  'Industrial spy':'other makers\' designs','Saboteur':'other makers\' slips','Fence':'goods that move quietly, no questions','Scrapper':'battle wrecks, for parts',
  'Squeaky clean':'nothing below board, ever','Pattern Hunter':'the builders\' blueprints, above all else','Jailbreaker':'getting people out','Kingbreaker':'whoever is winning, brought down'};
function scKnown(P,b){const K=P&&P.secKnown&&P.secKnown[b];return K&&K.bid===scBossId(b)?K.sec:null}
function scKnow(P,b,how){if(!P||!b)return null;const sec=scSecret(b);if(!sec)return null;if(scKnown(P,b)===sec)return sec;(P.secKnown=P.secKnown||{})[b]={sec,bid:scBossId(b),how,T:S.T};try{stEv(P,'seclearn')}catch(e){}keyFeed(pkeyOf(P),`🗝 You know ${scBossName(b)}'s secret: ${sec}. ${SC_HINT[sec]?'('+SC_HINT[sec]+')':''}`,'good');return sec}
// ---- a copy of schemes shows it
{const o=hsCrack;hsCrack=function(H){const r=o.apply(this,arguments);try{const d=H.mis&&H.mis.hs&&H.mis.hs.took&&H.mis.hs.took.data;if(d&&d.k==='intel'&&d.sec)scKnow(S.player,d.f,'a copy of its schemes')}catch(e){lrErr(e)}return r}}
// ---- the pattern of the work
{const o=wkSettle;wkSettle=function(P,a,how){const r=o.apply(this,arguments);try{if(a.boss){const W=P.scWork=P.scWork||{},bid=scBossId(a.boss),k=a.boss;if(!W[k]||W[k].bid!==bid)W[k]={n:0,bid};W[k].n++}}catch(e){lrErr(e)}return r}}
function scHintOf(P,b){const W=P.scWork&&P.scWork[b];if(!W||W.bid!==scBossId(b)||W.n<WKG.hintN)return null;const s=scSecret(b);return s?SC_HINT[s]:null}
// ---- a contact who trusts you names the client
function scAsk(arg){const[pk,gid]=String(arg).split('|~|'),P=S.player,{g}=wkGiverOf(pk,gid,P);if(!g)return'They are not here.';const b=scBossOf(g);if(!b)return'"Nobody. Me. Drink your drink."';if(g.kind!=='contact'||wkTier(P,g.id)<3)return'"Who I work for is my business."';
  const sec=scKnow(P,b,'your contact told you');return`"Between us? ${scBossName(b)}. ${sec?`And they're a ${sec.toLowerCase()}: ${SC_HINT[sec]}.`:''} You didn't hear it from me."`}
// ---- selling it
function scSecBuyers(g,P){if(!g||!(g.kind==='official'||g.kind==='fixer'))return[];const out=[];for(const b in P.secKnown||{}){if(!scKnown(P,b))continue;const sold=((P.secSold||{})[b+'|'+scBossId(b)]||{})[g.payer];if(sold)continue;
    if(g.kind==='official'&&FAC_IDS.includes(g.payer)&&(FAC_IDS.includes(b)||b==='pirate')&&b!==g.payer)out.push(b);else if(g.kind==='fixer'&&String(b).startsWith('corp_')&&b!==g.payer)out.push(b)}return out.sort()}
function scSellSecret(arg){const[pk,gid,b]=String(arg).split('|~|'),P=S.player,{g}=wkGiverOf(pk,gid,P);if(!g)return'They are not here.';if(!scSecBuyers(g,P).includes(b))return'"Old news."';
  const pay=Math.min(WKG.secPay,Math.floor(wkPurse(g.payer)*WKA.cap)),got=pay>0?transfer(g.payer,'player',pay):0;const k=b+'|'+scBossId(b);P.secSold=P.secSold||{};(P.secSold[k]=P.secSold[k]||{})[g.payer]=1;
  if(FAC_IDS.includes(b)&&FAC_IDS.includes(g.payer)){relAdd(g.payer,b,-WKG.secRel,'a secret sold');try{chron(`${sideName(g.payer)} has learned what kind of leader runs ${sideName(b)}, and trusts it less.`,'',[g.payer,b])}catch(e){}}
  try{stEv(P,'secsold')}catch(e){}return`✓ Sold: ${scBossName(b)}'s secret, for ${fmt(got)} cr.`}
{DOCK_ACT.on(["scask","scsec"],o=>function(act,arg){if(act==='scask'){dockErr=scAsk(arg);return}if(act==='scsec'){dockErr=scSellSecret(arg);return}return o.apply(this,arguments)},'799_travart');}
{const o=wkGiverTalk;wkGiverTalk=function(H,gid,i0){const r=o.apply(this,arguments);try{if(!WKG.on)return r;const P=S.player,pl=wkPlaceH(H),g=pl&&wkGiversAt(pl,P).find(x=>x.id===gid),D=H.wkD;if(!g||!D)return r;const at=Math.max(0,D.opts.length-1),add=[];
    const b=scBossOf(g);if(g.kind==='contact'&&b&&wkTier(P,g.id)>=3&&!scKnown(P,b))add.push({t:'"Who are we really working for?"',fn:H2=>{dockClick('scask',[pl.k,g.id].join('|~|'));const m=dockErr;wkGiverTalk(H2,gid,0);H2.wkD.lines.unshift(m);dockErr=''}});
    for(const x of scSecBuyers(g,P).slice(0,2))add.push({t:`"I know what ${scBossName(x)} really is." (${fmt(WKG.secPay)} cr)`,fn:H2=>{dockClick('scsec',[pl.k,g.id,x].join('|~|'));const m=dockErr;wkGiverTalk(H2,gid,0);H2.wkD.lines.unshift(m);dockErr=''}});
    if(add.length){D.opts.splice(at,0,...add);try{lrPanelDraw()}catch(e){}}}catch(e){lrErr(e)}return r}}
// ---- rumours carry it (true by the source's reliability)
{const o=wkCands;wkCands=function(sid,reach){const out=o.apply(this,arguments);if(!WKG.on)return out;try{const L=scBosses().filter(b=>{const h=scHome(b);return h&&HOP[sid]&&HOP[sid][h]!==undefined&&HOP[sid][h]<=reach&&scSecret(b)}),r=wkRng('serum|'+sid+'|'+Math.floor(S.T/WK.per));for(let i=0;i<WKG.rumN&&L.length;i++){const b=L.splice(Math.floor(r()*L.length),1)[0];out.push({key:'se'+b+'|'+scBossId(b),k:'secret',sid:scHome(b),ref:{b,bid:scBossId(b)}})}}catch(e){lrErr(e)}return out}}
{const o=wkSay;wkSay=function(c,tru,r){if(c.k!=='secret')return o.apply(this,arguments);const b=c.ref.b,s=scSecret(b),L=SC_SEC[scBossKind(b)]||[s],claim=tru?s:wkPick(r,L.filter(x=>x!==s))||s;c.claim=claim;return`They say ${scBossName(b)} is a ${claim.toLowerCase()} underneath it all: ${SC_HINT[claim]}.`}}
// ---- the journal: what you know of the bosses
function scSecHtml(P){const rows=[];for(const b of scBosses()){const k=scKnown(P,b),h=k?null:scHintOf(P,b),rum=(P.leads||[]).filter(l=>l.k==='secret'&&l.ref&&l.ref.b===b&&l.ref.bid===scBossId(b));if(!k&&!h&&!rum.length)continue;
    rows.push(`<div style="margin:0 0 8px;padding:6px 8px;border-left:3px solid #7fd3e3"><div><b>${esc(scBossName(b))}</b>${k?` · <span style="color:#7fe3a0">${esc(k)}</span>`:''}</div>${k?`<div class="note" style="margin:2px 0 0">${esc(SC_HINT[k]||'')} (${esc(P.secKnown[b].how)})</div>`:''}${h?`<div class="note" style="margin:2px 0 0">From the work they send you: ${esc(h)}.</div>`:''}${!k?rum.map(l=>`<div class="note" style="margin:2px 0 0">Rumour (${esc(WK_SRC[l.src]||l.src)}): ${esc(l.claim||'')}</div>`).join(''):''}</div>`)}
  return rows.length?`<div class="lab" style="margin:4px 0 6px;text-align:left">The bosses behind the work</div><div style="text-align:left">${rows.join('')}</div>`:''}
{const o=wkJournalHtml;wkJournalHtml=function(P,inDock){const h=o.apply(this,arguments);try{const s=scSecHtml(P);if(s){const i=h.indexOf('<div style="max-height:52vh');return i>0?h.slice(0,i)+s+h.slice(i):s+h}}catch(e){lrErr(e)}return h}}
