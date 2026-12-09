// ============================================================ Secret traits and brokers (the user, 8 Dec 2026, agreed; built 9 Dec 2026)
// "Walk-around missions that move the galaxy", stage 1 (BEYOND_DESIGN.md: "Proposal: secret traits and schemes behind the on-foot
// jobs" and "Walk-around missions that move the galaxy: agreed"). Every hidden job on foot is ordered by someone powerful: a power's
// leader, the Dread Pirate or a maker's CEO. The giver a pilot talks to is only the BROKER and never names the client.
//   - Each boss keeps its public traits and rolls ONE secret trait (powers 8, CEOs 6, the Dread Pirate 3). A new leader, a new
//     Dread Pirate or a new CEO rolls a new one. The roll is a hash of the galaxy seed and the boss's identity, so the host and
//     every guest agree without sending it; nothing shows it until the pilot learns it (stage 5).
//   - Brokers: a power's contact, duty officer, liaison and a governor's aide at its colony work for its leader; the Unbound contact
//     and an aide at an Unbound colony for the Dread Pirate; a maker's fixer for its CEO. The Compact's contact and aides at Compact
//     worlds order nothing (the Compact deals, stage 4); a stranger is its own client.
//   - The secret weights which hidden jobs the broker offers (SC_W: salvage, capture, courier, sabotage, heist) and adds its twist:
//     Clean Hands rarely offers but pays half again; Squeaky clean offers no hidden work; Collector and Pattern Hunter pay more for
//     salvage. A case (a mystery) is not hidden work and is never filtered.
//   - Each assignment taken records its client (a.boss) and the client's secret at the time (a.sec), for the later stages (a caught
//     pilot names the client; a Wrecker disowns; Clean Hands pays the ransom).
// Dread Pirate's "Kingmaker" is already one of its public traits (16zc_dread.js), so its secret of that kind is named Kingbreaker
// here (pays for work against whichever power is winning). UNTUNED: WKG.
const WKG={on:true,keep:.7,cleanPay:1.5,cleanKeep:.35,collectorPay:1.4};
const SC_SEC={pow:['Spymaster','Wrecker','Embezzler','Starver','Hardliner','Collector','Agitator','Clean Hands'],
  ceo:['Industrial spy','Saboteur','Fence','Scrapper','Squeaky clean','Pattern Hunter'],
  dp:['Jailbreaker','Fence','Kingbreaker']};
// how likely each broker's offer of a kind survives (x WKG.keep, capped at 1); missing kinds 1
const SC_W={
  'Spymaster':{heist:2,courier:1.5,sabotage:.6,salvage:.6,capture:.6},
  'Wrecker':{sabotage:2,capture:1,heist:.6,courier:.6,salvage:.5},
  'Embezzler':{heist:2,courier:1,sabotage:.5,salvage:.7,capture:.6},
  'Starver':{sabotage:2,courier:.8,heist:.6,salvage:.6,capture:.6},
  'Hardliner':{capture:2,sabotage:1.4,heist:.6,courier:.6,salvage:.5},
  'Collector':{salvage:2,heist:.8,courier:.8,sabotage:.4,capture:.5},
  'Agitator':{courier:2,sabotage:1.4,heist:.6,salvage:.5,capture:.6},
  'Clean Hands':{},
  'Industrial spy':{heist:2,courier:1,salvage:.7,sabotage:.5},
  'Saboteur':{sabotage:2,heist:1,courier:.7,salvage:.6},
  'Fence':{courier:2,heist:1.2,salvage:1,sabotage:.5,capture:.6},
  'Scrapper':{salvage:2,courier:.8,heist:.6,sabotage:.5},
  'Squeaky clean':{salvage:0,capture:0,courier:0,sabotage:0,heist:0},
  'Pattern Hunter':{salvage:2,heist:1,courier:.7,sabotage:.4},
  'Jailbreaker':{courier:1.2,salvage:1,heist:1,sabotage:.8,capture:1},
  'Kingbreaker':{sabotage:2,heist:1,courier:.8,salvage:.6,capture:1}};
const SC_HIDDEN=['salvage','capture','courier','sabotage','heist'];
// a boss is a power id, 'pirate', or 'corp_<maker>'
function scBossName(b){if(!b)return'';if(b==='pirate')return(typeof dpName==='function'?dpName():'the Dread Pirate');if(String(b).startsWith('corp_')){const m=b.slice(5),c=ceOf(m);return`${(c&&c.name)||MAKERS[m].name}'s CEO`}const L=leaderOf(b);return L?`${L.title||'Leader'} ${L.name} of ${sideName(b)}`:sideName(b)}
function scBossKind(b){return!b?null:b==='pirate'?'dp':String(b).startsWith('corp_')?'ceo':FAC_IDS.includes(b)?'pow':null}
// the boss's secret trait (rolled on first look, again for a new leader, Dread Pirate or CEO)
function scSecret(b){if(!WKG.on||!S||!b)return null;const k=scBossKind(b);try{
  if(k==='pow'){const L=leaderOf(b);if(!L)return null;const id=b+'|'+L.name+'|'+(L.n||1);if(!L.sec||L.secId!==id){L.sec=wkPick(wkRng('sec|'+id),SC_SEC.pow);L.secId=id}return L.sec}
  if(k==='dp'){const D=dpOf();if(!D)return null;const id='dp|'+D.name+'|'+(D.n||1);if(!D.sec||D.secId!==id){D.sec=wkPick(wkRng('sec|'+id),SC_SEC.dp);D.secId=id}return D.sec}
  if(k==='ceo'){const m=b.slice(5),c=ceOf(m);if(!c||c.dead)return null;const id=m+'|'+(c.gen||1)+'|'+(c.ceoT||0)+'|'+c.ceo;if(!c.sec||c.secId!==id){c.sec=wkPick(wkRng('sec|'+id),SC_SEC.ceo);c.secId=id}return c.sec}
  }catch(e){lrErr(e)}return null}
function scBosses(){const L=[...FAC_IDS.filter(f=>leaderOf(f)&&!(typeof factionDead==='function'&&factionDead(f)))];if(dpOf())L.push('pirate');for(const m in MAKERS){const c=ceOf(m);if(c&&!c.dead)L.push('corp_'+m)}return L}
// the boss a giver brokers for (null: no client behind them)
function scBossOf(g){if(!g)return null;const p=g.payer;if(g.kind==='stranger')return null;if(g.kind==='contact')return g.payer==='neutral'?null:g.payer;
  if(g.kind==='fixer')return String(p).startsWith('corp_')?p:null;if(g.kind==='official'||g.kind==='sworn')return FAC_IDS.includes(p)?p:null;
  if(g.kind==='gov')return FAC_IDS.includes(p)||p==='pirate'?p:null;return null}
// the broker's offers, shaped by the client's secret
{const o=wkOffers;wkOffers=function(g,pl,P){const out=o.apply(this,arguments);if(!WKG.on)return out;try{const b=scBossOf(g),sec=b?scSecret(b):null;if(!sec)return out;const W8=SC_W[sec]||{},R=[];
    for(const x of out){if(!SC_HIDDEN.includes(x.kind)){R.push(x);continue}const w=W8[x.kind]==null?1:W8[x.kind],keep=sec==='Clean Hands'?WKG.cleanKeep:Math.min(1,WKG.keep*w);
      if(wkRng('sck|'+x.key+'|'+pkeyOf(P))()>=keep)continue;let k=sec==='Clean Hands'?WKG.cleanPay:(x.kind==='salvage'&&(sec==='Collector'||sec==='Pattern Hunter'))?WKG.collectorPay:1;
      if(k!==1){const cap=Math.floor(wkPurse(g.payer)*WKA.cap*k);x.pay=Math.min(cap,Math.round(x.pay*k/10)*10)}x.boss=b;R.push(x)}
    return R}catch(e){lrErr(e);return out}}}
// the assignment remembers its client and the client's secret then
{const o=wkAccept;wkAccept=function(arg){const r=o.apply(this,arguments);try{const[pk,gid,key]=String(arg).split('|~|'),P=S.player,a=(P.asg||[]).find(x=>x.key===key&&x.gid===gid);if(a&&a.boss===undefined){const{g}=wkGiverOf(pk,gid,P);const b=scBossOf(g);a.boss=b||null;a.sec=b?scSecret(b):null}}catch(e){lrErr(e)}return r}}
// the broker's role line says there is someone behind them, never who
{const o=wkGiversAt;wkGiversAt=function(pl,P){const L=o.apply(this,arguments);if(!WKG.on)return L;try{for(const g of L){const b=scBossOf(g);if(b&&!/broker/.test(g.role||''))g.role=(g.role?g.role+' · ':'')+'a broker'}}catch(e){}return L}}
