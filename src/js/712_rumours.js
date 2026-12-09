// ============================================================ STEP 5: rumours and the journal of leads (Walk around design, 7 Dec 2026)
// Design (the Walk around doc): "Rumours are overheard at the bar, from a contact in a booth, a note on a board, a data core in a
// wreck. They point to real things: a convoy route, a commander's weak spot, a ruin. Some lead to assignments; some are false (but a
// trap still ends in loot)." Decided: "Rumour tracking: a journal of leads: where you heard it, how reliable the source seems, the
// system it points to; mark or drop it." NEW RULE (the user): every mystery, ruin and vault location, which ruins are traps, the
// black-market dealers (where they are and what they carry) and the keys, shortcuts and blueprints for sale are shuffled per new
// galaxy from the galaxy seed, so co-op guests see the same galaxy and nothing carries over between galaxies.
// Reading taken (the user asleep, 7 Dec 2026): a rumour never invents a place. Every lead points at something real in this galaxy
// (a ruin or wreck that is there, a dealer, a freighter on the lanes). A false rumour is wrong about what it is worth or where it
// is now: it calls a picked-over ruin or a trap untouched, or names where a dealer or a freighter WAS. So a false lead still ends
// at a site with loot (the design's "a trap still ends in loot"), and a stale one is simply cold.
// Sources and how reliable they seem: overheard talk (free: "drunk talk" or "hearsay"), the barkeep (paid, "fair"), the back-room
// dealer and the roaming black-market dealers ("good"), contacts (stage 2, "good" to "solid"), a dealer's chart ("solid").
// Money: a rumour you pay for goes to whoever runs the place (the station's or colony's owner, or the dealer's patron) through
// transfer(): the ledger stays exact. Rumours carry no goods. ALL PRICES AND ODDS UNTUNED.
const WK={
  // how much each kind of source is worth believing: [label, chance the rumour is true]
  rel:[['drunk talk',.35],['hearsay',.55],['fair',.75],['good',.9],['solid',1]],
  // prices (credits) and how often a source has something new (game seconds)
  barCost:60,dealerCost:250,per:1800,overPer:600,
  // how far rumours reach (jumps) from where you hear them
  reach:{bar:3,over:2,dealer:5,contact:4},
  maxLeads:40,
  // the roaming black-market dealers: how many, how long they stay at each stop
  dealers:3,dwell:1500,
  // which ruins are traps (share of all, per galaxy)
  trapP:.3};
// ---- the galaxy seed: made once for a new galaxy on the host (or single player), saved with it, sent to guests with the galaxy
function galSeed(){if(!S)return 1;if(!S.gseed){S.gseed=1+Math.floor(Math.random()*2147483646)}return S.gseed}
function wkRng(tag){return prRng(prHash(String(tag)+'|'+galSeed()))}
function wkPick(r,L){return L.length?L[Math.floor(r()*L.length)%L.length]:null}
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);try{if(S&&!S.gseed)galSeed()}catch(e){console.error(e)}return r}}
// ---- what a ruin really is (per galaxy): a trap (the way in is dangerous, the loot at the end is still there), a real find
// (a relic, a blueprint or an Archivist's log in it), or picked over (salvage only). The Vault is never a trap.
function wkFate(s){if(!s)return'picked';if(s.sz==='V')return'vault';const r=wkRng('fate'+s.id);if(s.sz!=='C'&&r()<WK.trapP)return'trap';
  return Object.keys(s.loot||{}).some(k=>k.startsWith('v_')||k.startsWith('bp')||k==='alog')?'real':'picked'}
const WK_FATE={real:'untouched, with something worth having still in it',picked:'picked over: salvage, not much else',trap:'rigged: whoever left it did not want visitors',vault:'sealed'};
function wkSiteName(s){if(!s)return'a site';const where=s.sid?`${PLANETS[s.sid]?PLANETS[s.sid].name:DEF[s.sid].name} (${DEF[s.sid].name})`:`deep space in ${DEF[s.sec].name}`;return`${ruName(s)} on ${where}`}
function wkSiteSid(s){return s?s.sid||s.sec||null:null}
// a site a rumour may name: real, there, not dug out, with loot in it
function wkSiteOK(s){return!!s&&!s.spent&&!s.pool&&!s.hidden&&s.sz!=='V'&&(s.sid||s.sec)&&Object.keys(s.loot||{}).some(k=>s.loot[k]>0)}
// ---- the roaming black-market dealers (the design: "a few fixed ones in lawless places; the good ones found through rumours and
// contacts, and they move around"). Their names, their rounds and their stock come from the galaxy seed: nothing is kept in S.
// They keep to lawless places (the freeports, the Unbound's), so a power's stations sell only their own house's rare gear (coordinator, 7 Dec 2026).
const WK_NM={a:['Ves','Oru','Tamsin','Kell','Brae','Idris','Noor','Sable','Corin','Mavet','Ysolt','Dace'],b:['Halloran','Quist','Marrow','Tenebre','Oakes','Varga','Lindqvist','Achterberg','Sokol','Penhallow','Draycott','Imre']};
function wkDealers(){const g=galSeed();if(wkDealers.g===g&&wkDealers.L)return wkDealers.L;const r=wkRng('dealers'),ok=Object.values(S.stations).filter(R=>R&&(R.owner==='neutral'||R.owner==='pirate')&&R.kind!=='hive').map(R=>R.sid).sort(),L=[];
  for(let i=0;i<WK.dealers&&ok.length;i++){const route=[],pool=ok.slice();for(let j=0;j<3&&pool.length;j++)route.push(pool.splice(Math.floor(r()*pool.length),1)[0]);
    L.push({id:'dl'+i,name:wkPick(r,WK_NM.a)+' '+wkPick(r,WK_NM.b),route,off:Math.floor(r()*WK.dwell*3),patron:r()<.5?'pirate':'neutral'})}
  wkDealers.g=g;wkDealers.L=L;return L}
function wkDealerSid(d,T){const n=d.route.length;if(!n)return null;return d.route[Math.floor(((T===undefined?S.T:T)+d.off)/WK.dwell)%n]}
function wkDealerAt(sid){return wkDealers().filter(d=>wkDealerSid(d)===sid&&S.stations[sid]&&S.stations[sid].hull>0)}
// ---- the rumours a place has: real things within reach of it, each a claim the source makes, true or not
// a rumour: {key (stable, so you do not hear the same one twice), k kind, sid the system it points to, txt, ref, truth}
function wkCands(sid,reach){const out=[],near=s2=>s2&&HOP[sid]&&HOP[sid][s2]!==undefined&&HOP[sid][s2]<=reach;
  for(const s of ruL()){if(!wkSiteOK(s))continue;const ss=wkSiteSid(s);if(!near(ss))continue;out.push({key:'ru'+s.id,k:'ruin',sid:ss,ref:{ru:s.id}})}
  for(const id in S.sectors){if(!near(id))continue;for(const w of S.sectors[id].wrecks||[])if(w.pts&&w.pts.length&&w.until>S.T+120)out.push({key:'wr'+w.id,k:'wreck',sid:id,ref:{wr:w.id,sid:id}})}
  for(const d of wkDealers()){const at=wkDealerSid(d);if(at)out.push({key:'dl'+d.id+'@'+Math.floor((S.T+d.off)/WK.dwell),k:'dealer',sid:at,ref:{dl:d.id}})}
  for(const t of S.traders||[]){if(!t||t.own||!t.load||!Object.keys(t.load).length||!near(t.sector)||!FAC_IDS.includes(t.side))continue;out.push({key:'tr'+t.id,k:'convoy',sid:t.sector,ref:{tr:t.id}})}
  return out}
// the words: what the source says, true or (by the odds of its reliability) wrong in the way rumours are wrong
function wkSay(c,tru,r){const N=s=>DEF[s]?DEF[s].name:s;
  if(c.k==='ruin'){const s=ruById(c.ref.ru),f=wkFate(s),claim=tru?f:(f==='real'?wkPick(r,['picked','trap']):'real');c.claim=claim;return`${wkSiteName(s)}: ${WK_FATE[claim]}.`}
  if(c.k==='wreck'){const w=(S.sectors[c.ref.sid].wrecks||[]).find(x=>x.id===c.ref.wr),t=w?Math.round(w.pts.reduce((a,p)=>a+invMass(p.ore),0)):0;c.claim=tru?'fresh':'stripped';return`The wreck of ${w?w.name:'a capital ship'} is drifting in ${N(c.sid)}${tru?`, about ${fmt(t)} t of salvage in her`:', though the scavengers may have had her'}. She will not hold together long.`}
  if(c.k==='dealer'){const d=wkDealers().find(x=>x.id===c.ref.dl),at=tru?c.sid:(d.route.find(x=>x!==c.sid)||c.sid);c.sid=at;c.claim=tru?'now':'stale';return`${d.name}, who deals in what nobody else will sell, is keeping a table in ${N(at)}${S.stations[at]?' at '+S.stations[at].name:''}.`}
  if(c.k==='convoy'){const t=(S.traders||[]).find(x=>x.id===c.ref.tr);const to=t&&t.to;c.claim=tru?'now':'stale';return t?`A ${FACTIONS[t.side]?FACTIONS[t.side].short:sideName(t.side)} freighter came through ${N(c.sid)} bound for ${N(to)} with ${esc(haulWhat(t))}.`:'A freighter went through here.'}
  return'Nothing worth repeating.'}
// pick a rumour for a pilot at a place from a source; null when the source has nothing new for them
function wkRumour(P,pl,src,relI){const reach=WK.reach[src]||3,per=Math.floor(S.T/(src==='over'?WK.overPer:WK.per)),C=wkCands(pl.sid,reach).filter(c=>!(P.leads||[]).some(l=>l.key===c.key));if(!C.length)return null;
  const r=wkRng(`rum|${pl.k}|${src}|${per}|${pkeyOf(P)}|${(P.leads||[]).length}`);C.sort((a,b)=>a.key<b.key?-1:1);const c=wkPick(r,C),tru=r()<WK.rel[relI][1];const txt=wkSay(c,tru,r);
  return Object.assign(c,{txt,tru,relI})}
// into the journal
function wkLeadAdd(P,c,src,pl,exact){P.leads=P.leads||[];const L={id:S.nextId++,key:c.key,k:c.k,txt:c.txt,claim:c.claim,sid:c.sid,ref:c.ref,src,rel:c.relI,at:pl.name,atSid:pl.sid,T:S.T,mark:0,tr:c.tru?1:0};
  if(exact&&c.tru&&c.k==='ruin'){const s=ruById(c.ref.ru);if(s&&!s.found[pkeyOf(P)]){s.found[pkeyOf(P)]=1;L.found=1}}
  P.leads.unshift(L);while(P.leads.length>WK.maxLeads){const i=P.leads.map(x=>!!x.mark).lastIndexOf(false);P.leads.splice(i>=0?i:P.leads.length-1,1)}return L}
const WK_SRC={over:'overheard',bar:'the barkeep',dealer:'a dealer',backroom:'the back-room dealer',contact:'a contact',chart:'a dealer\'s chart',core:'a data core'};
function wkLeadLine(L,P){const here=P&&P.sector,h=here&&L.sid&&HOP[here]?HOP[here][L.sid]:null,age=Math.max(0,Math.round((S.T-L.T)/60));
  return{where:L.sid?DEF[L.sid].name:'?',jumps:h,src:WK_SRC[L.src]||L.src,rel:WK.rel[L.rel]?WK.rel[L.rel][0]:'?',age:age<1?'just now':age<60?age+' min ago':Math.round(age/60)+' h ago',heard:L.at}}
// ---- the actions (run on the host for a guest, like any dock action)
// 'wkrum' arg: placeKey|src (bar, backroom, dealer:<id>)  ·  'wkover' arg: placeKey  ·  'wklead' arg: id|mark or id|drop
function wkPlaceAny(k){let pl=null;try{pl=vdPlaceK(k)}catch(e){}return pl}
function wkPaySrc(pl,src){if(src.startsWith('dealer:')){const d=wkDealers().find(x=>x.id===src.slice(7));return d?d.patron:null}return vdPayee(pl)}
function wkBuyRum(arg){const[pk,src]=String(arg).split('|'),pl=wkPlaceAny(pk),P=S.player;if(!pl)return'Nobody here sells rumours.';
  const dl=src.startsWith('dealer:')?wkDealers().find(x=>x.id===src.slice(7)):null;if(src.startsWith('dealer:')&&(!dl||wkDealerSid(dl)!==pl.sid))return'The dealer has moved on.';
  const cost=src==='bar'?WK.barCost:WK.dealerCost,relI=src==='bar'?2:3,kind=src==='bar'?'bar':'dealer';P.wkHeard=P.wkHeard||{};const hk=pk+'|'+src+'|'+Math.floor(S.T/WK.per);if(P.wkHeard[hk])return src==='bar'?'"That\'s all I\'ve got till the next shift comes in."':'"Come back another day. I said what I know."';
  const c=wkRumour(P,pl,kind,relI);if(!c)return'"Quiet lanes. Nothing worth your money."';if(P.credits<cost)return`It costs ${fmt(cost)} cr.`;const to=wkPaySrc(pl,src),paid=transfer('player',to,cost);if(paid!==cost){if(paid>0)transfer(to,'player',paid);return'The payment did not go through.'}
  P.wkHeard[hk]=1;const L=wkLeadAdd(P,c,src==='bar'?'bar':src==='backroom'?'backroom':'dealer',pl,src!=='bar');try{stEv(P,'rumour')}catch(e){}return`✓ "${c.txt}" · in your journal (${fmt(cost)} cr to ${sideName(to)})${L.found?' · the site is marked for you':''}`}
function wkOverhear(arg){const pl=wkPlaceAny(String(arg)),P=S.player;if(!pl)return'Nobody is talking.';P.wkHeard=P.wkHeard||{};const hk=pl.k+'|over|'+Math.floor(S.T/WK.overPer);if(P.wkHeard[hk])return'They have moved on to talk about nothing much.';
  const relI=wkRng('over'+pl.k+Math.floor(S.T/WK.overPer))()<.5?0:1,c=wkRumour(P,pl,'over',relI);P.wkHeard[hk]=1;if(!c)return'Shop talk: prices, a bad landing, somebody\'s cousin. Nothing you can use.';wkLeadAdd(P,c,'over',pl,false);try{stEv(P,'rumour')}catch(e){}return`✓ You catch it: "${c.txt}" · in your journal (${WK.rel[relI][0]})`}
function wkLeadAct(arg){const[id,what]=String(arg).split('|'),P=S.player,L=(P.leads||[]).find(x=>String(x.id)===id);if(!L)return'';if(what==='mark'){L.mark=L.mark?0:1;return L.mark?'Lead marked.':'Mark taken off.'}if(what==='drop'){P.leads=P.leads.filter(x=>x!==L);return'Lead dropped.'}return''}
{DOCK_ACT.on(["wklead","wkover","wkrum"],o=>function(act,arg){if(act==='wkrum'){dockErr=wkBuyRum(arg);return}if(act==='wkover'){dockErr=wkOverhear(arg);return}if(act==='wklead'){dockErr=wkLeadAct(arg);return}return o.apply(this,arguments)},'706_propart');}
// ---- the journal: the leads, newest first, marked ones on top; mark or drop each
function wkJournalHtml(P,inDock){const L=(P.leads||[]).slice().sort((a,b)=>(b.mark|0)-(a.mark|0)||b.T-a.T),btn=(L1,w,t)=>inDock?`<button class="btn sm" type="button" data-act="wklead" data-arg="${L1.id}|${w}">${t}</button>`:`<button class="btn sm" type="button" data-lr="wklead" data-arg="${L1.id}|${w}">${t}</button>`;
  let h=`<div class="c-title" style="font-size:19px">Journal · leads</div><div class="c-sub" style="margin:4px 0 10px">What you have heard, where, and how far to trust it. Mark the ones worth chasing; drop the rest.</div><div style="max-height:52vh;overflow:auto;text-align:left">`;
  if(!L.length)h+='<div class="note">Nothing yet. Listen in the cantinas, ask the barkeep, find the people who know things.</div>';
  for(const x of L){const q=wkLeadLine(x,P);h+=`<div style="margin:0 0 8px;padding:6px 8px;border-left:3px solid ${x.mark?'#f0b24a':'rgba(200,210,225,.25)'}"><div>${x.mark?'★ ':''}${esc(x.txt)}</div><div class="note" style="margin:2px 0 4px">${esc(q.where)}${q.jumps!=null?` · ${q.jumps?q.jumps+' jump'+(q.jumps===1?'':'s'):'here'}`:''} · from ${esc(q.src)} at ${esc(q.heard)} · seems <b>${esc(q.rel)}</b> · ${esc(q.age)}${x.found?' · site marked':''}</div><div class="act" style="justify-content:flex-start;gap:6px;margin:0">${btn(x,'mark',x.mark?'Unmark':'Mark')}${btn(x,'drop','Drop')}</div></div>`}
  return h+`</div>${!inDock&&dockErr?`<div class="note" style="margin:8px 0 0">${esc(dockErr)}</div>`:''}${inDock?'':'<div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">Close <kbd>J</kbd></button></div>'}`}
// the systems your marked leads point to (the galaxy map's sector panel names them; a map marker is Fable's to draw: wkMarks())
function wkMarks(P){P=P||S.player;const o={};for(const L of(P&&P.leads)||[])if(L.mark&&L.sid)(o[L.sid]=o[L.sid]||[]).push(L);return o}
{const o=mpHtml;mpHtml=function(sid){let h=o.apply(this,arguments);try{const M=wkMarks()[sid];if(M&&M.length)h+=`<div class="note" style="margin:6px 0 0;color:#f0b24a">★ ${M.length} marked lead${M.length===1?'':'s'}: ${M.map(L=>esc(L.txt)).join(' · ')}</div>`}catch(e){}return h}}
// in the dock: the journal on the Overview (when there is anything in it: 887_journal.js's jrAny, 9 Dec 2026)
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(P===S.player&&!LR&&jrAny(P))h+=`<div class="rcard" style="margin-top:12px;padding:0;background:none;border:0">${wkJournalHtml(P,true)}</div>`}catch(e){lrErr(e)}return h}}
{DOCKCLICK_H.on(null,o=>function(act,arg){const r=o.apply(this,arguments);if(act==='wklead'||act==='wkrum'||act==='wkover')try{if(LR&&LR.panel&&LR.panel!=='dock')lrPanelDraw();else if(!$('dock').hidden)renderDock()}catch(e){}return r},'706_propart');}
// ---- on foot: J opens the journal anywhere you walk (wired in the walk's key handler); the barkeep sells, the talkers talk
function wkJournalKey(H){if(!H)return;if(H.panel==='journal'){lrPanel(null);return}dockErr='';lrPanel('journal')}
// the place you walk (a station or a colony that is not yours or the Brood's)
function wkPlaceH(H){try{return vdPlace(H)}catch(e){return null}}
// a spot for someone to stand in one of the rooms, facing the middle, clear of everything (the stand-in for the talkers and the givers)
function wkSpot(P,rooms,seed,m){const rn=prRng(prHash(String(seed)));for(const id of rooms){const R=P.rooms[id];if(!R||R.sky===1)continue;const y=R.y||0,mx=(R.x0+R.x1)/2,mz=(R.z0+R.z1)/2;if(R.x1-R.x0<6||R.z1-R.z0<6)continue;
    for(let i=0;i<90;i++){const x=R.x0+2+rn()*(R.x1-R.x0-4),z=R.z0+2+rn()*(R.z1-R.z0-4),yaw=Math.atan2(mx-x,mz-z),fx=x+Math.sin(yaw)*1.5,fz=z+Math.cos(yaw)*1.5;
      if(!lrFloorAt(P,x,z,y)||!lrFloorAt(P,fx,fz,y))continue;if(P.sol.some(q=>Math.abs((q[4]||0)-y)<1.5&&Math.abs(q[0]-x)<q[2]+(m||1)&&Math.abs(q[1]-z)<q[3]+(m||1)))continue;if(P.sol.some(q=>Math.abs((q[4]||0)-y)<1.5&&Math.abs(q[0]-fx)<q[2]+.6&&Math.abs(q[1]-fz)<q[3]+.6))continue;
      if((P.st||[]).some(s=>Math.hypot(s.x-fx,s.z-fz)<2.6||Math.hypot(s.a[0]-x,s.a[1]-z)<2))continue;if((P.doors||[]).some(d=>Math.hypot(d.x-x,d.z-z)<3.2))continue;if((P.npc||[]).some(n=>Math.hypot(n.x-x,n.z-z)<1.6))continue;if(P.spawn&&Math.hypot(P.spawn[0]-x,P.spawn[1]-z)<4)continue;
      return{x,z,y,yaw,fx,fz,room:id}}}return null}
// the talkers in a cantina or tavern: two spacers at a table you can listen in on; a roaming dealer when one is here this hour
const WK_BAR=['tavern','cantina'],WK_PUB=['conc','markt','market','square','street','plaza','exch','hall','lobby'];
function wkPlaceFolk(H,P){const pl=wkPlaceH(H);if(!pl)return;const bar=WK_BAR.filter(r=>P.rooms[r]),rooms=bar.length?bar:WK_PUB.filter(r=>P.rooms[r]);if(!rooms.length)return;
  {const q=wkSpot(P,rooms,'over'+pl.k,1.2);if(q){P.person({x:q.x,z:q.z,y:q.y,yaw:q.yaw,role:'pilot',act:'idle',room:q.room,talk:1});const s2=wkSpot(Object.assign({},P,{}),[q.room],'over2'+pl.k,1.2);
      P.person({x:q.x+Math.cos(q.yaw)*1.1,z:q.z-Math.sin(q.yaw)*1.1,y:q.y,yaw:q.yaw+Math.PI*.6,role:'pilot',act:'idle',room:q.room,talk:1});P.stn('wkover',q.fx,q.fz,q.y,q.x,q.z,'Two spacers talking','F: listen in',{wkOver:1,perm:'all'})}}
  for(const d of wkDealerAt(pl.sid)){const q=wkSpot(P,rooms,'dl'+d.id+pl.k,1.2);if(!q)continue;P.person({x:q.x,z:q.z,y:q.y,yaw:q.yaw,role:'bar',act:'idle',room:q.room,dealer:1});P.stn('wkdl'+d.id,q.fx,q.fz,q.y,q.x,q.z,d.name,'talk to the dealer',{wkDealer:d.id,perm:'all'})}}
{const o=DR_SITE.def.plan;DR_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{wkPlaceFolk(H,P)}catch(e){lrErr(e)}return P}}
{const o=CW_SITE.def.plan;CW_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{wkPlaceFolk(H,P)}catch(e){lrErr(e)}return P}}
// a walk's plan is rebuilt when its key changes: a roaming dealer arriving or leaving changes it
{const o=DR_SITE.def.key;DR_SITE.def.key=function(H){let k=o.apply(this,arguments);try{k+='|'+wkDealerAt(H.R.sid).map(d=>d.id).join(',')}catch(e){}return k}}
{const o=CW_SITE.def.key;CW_SITE.def.key=function(H){let k=o.apply(this,arguments);try{k+='|'+wkDealerAt(H.c.sid).map(d=>d.id).join(',')}catch(e){}return k}}
// ---- talking: one dialogue panel for everyone you walk up to (a few lines, 2 to 4 replies). H.wkD = {who, sub, lines[], opts[{t,a,arg}]}
function wkDlgHtml(H){const D=H.wkD;if(!D)return'';const ok=/^✓/.test(dockErr||'');return`<div class="c-title" style="font-size:19px">${esc(D.who)}</div>${D.sub?`<div class="note" style="margin:2px 0 8px">${esc(D.sub)}</div>`:''}<div style="text-align:left;margin:6px 0 12px">${D.lines.map(l=>`<div style="margin:0 0 6px">${esc(l)}</div>`).join('')}</div>${dockErr?`<div class="note" style="margin:0 0 10px;color:${ok?'var(--good,#7fe3a0)':'var(--amber)'}">${esc(dockErr)}</div>`:''}
<div class="act" style="justify-content:center;gap:8px;flex-wrap:wrap">${D.opts.slice(0,4).map((o,i)=>`<button class="btn${i===0?' pri':''}" type="button" data-lr="wkd" data-arg="${i}"${o.off?' disabled':''}>${esc(o.t)} <kbd>${i+1}</kbd></button>`).join('')}</div>`}
function wkTalk(H,D){H.wkD=D;dockErr='';lrPanel('wkdlg')}
function wkDlgPick(H,i){const D=H.wkD,o=D&&D.opts[i];if(!o||o.off)return;if(o.a==='bye'){lrPanel(null);return}if(o.fn){try{o.fn(H)}catch(e){lrErr(e)}if(H.panel==='wkdlg')lrPanelDraw();return}}
// the roaming dealer
function wkDealerTalk(H,d){const pl=wkPlaceH(H);if(!pl)return;const G=wkRng('dg'+d.id)()<.5?'You found me. Most people don\'t.':'Sit. Don\'t stare at the door.';
  wkTalk(H,{who:d.name,sub:'black-market dealer · moves on every few hours',lines:[`"${G}"`],opts:[
    {t:'"What are you selling?"',fn:H2=>{H2.vdi=3;H2.wkDl=d.id;lrPanel('vendor')}},
    {t:`"What have you heard?" (${fmt(WK.dealerCost)} cr)`,fn:H2=>{dockClick('wkrum',pl.k+'|dealer:'+d.id)}},
    {t:'"Charts? Codes? A quiet way in?"',fn:H2=>wkChartOpen(H2,'dealer:'+d.id)},
    {t:'"Never mind."',a:'bye'}]})}
// the back-room dealer's "Heard anything?" now sells a real rumour
{const o=lrPanelAct;lrPanelAct=function(a,arg){const H=LR;if(H&&a==='vdt'&&arg==='rumour'){const pl=wkPlaceH(H);if(pl){dockErr='';dockClick('wkrum',pl.k+'|backroom');H.vdLine='rumour2';lrPanelDraw();return}}
  if(H&&a==='wkd'){wkDlgPick(H,+arg);return}if(H&&a==='wklead'){dockClick('wklead',arg);return}if(H&&a==='wkbar'){const pl=wkPlaceH(H);if(pl){dockClick('wkrum',pl.k+'|bar')}return}return o.apply(this,arguments)}}
{const o=vdTalkHtml;vdTalkHtml=function(H){let h=o.apply(this,arguments);try{if(H.vdLine==='rumour2')h=h.replace('<div class="act"',`<div class="note" style="margin:0 0 10px">${esc(dockErr||'')}</div><div class="act"`).replace(/"Heard anything\?"/,`"Heard anything?" (${fmt(WK.dealerCost)} cr)`);else h=h.replace(/"Heard anything\?"/,`"Heard anything?" (${fmt(WK.dealerCost)} cr)`)}catch(e){}return h}}
{const o=lrPanelHtml;lrPanelHtml=function(k){if(LR&&k==='journal')return wkJournalHtml(S.player,false);if(LR&&k==='wkdlg')return wkDlgHtml(LR);return o.apply(this,arguments)}}
{const o=lrPanelKey;lrPanelKey=function(n){const H=LR;if(H&&H.panel==='wkdlg'){wkDlgPick(H,n-1);return}if(H&&H.panel==='journal')return;return o.apply(this,arguments)}}
{const o=lrUseS;lrUseS=function(s){const H=LR;if(H&&s&&s.wkOver){const pl=wkPlaceH(H);if(pl){dockErr='';dockClick('wkover',pl.k);wkTalk(H,{who:'Two spacers talking',sub:'they have not noticed you',lines:[dockErr||'…'],opts:[{t:'Walk on',a:'bye'}]})}return}
  if(H&&s&&s.wkDealer){const d=wkDealers().find(x=>x.id===s.wkDealer);if(d)wkDealerTalk(H,d);return}return o.apply(this,arguments)}}
// the roaming dealer's wares: everything a black market carries (the vendors' own stock rules), as a fourth vendor of the place
let WK_NOROAM=0;
{const o=vdStalls;vdStalls=function(){WK_NOROAM++;try{return o.apply(this,arguments)}finally{WK_NOROAM--}}}
{const o=vdVendors;vdVendors=function(pl){const v=o.apply(this,arguments);try{if(pl&&pl.sid&&!WK_NOROAM&&v.length===3)for(const d of wkDealerAt(pl.sid))if(!v.some(x=>x.i===3)){v.push({i:3,kind:'black',name:d.name,sub:'whatever you need, if you can pay',dl:d.id})}}catch(e){}return v}}
// what vendors stock is shuffled per galaxy too (the new rule: black-market stock comes from the galaxy seed)
// (coordinator, 7 Dec 2026) only the black market's stock is shuffled per galaxy; the houses' stalls keep their own rules
{const o=vdStock;vdStock=function(pl,v){if(!v||v.kind!=='black')return o.apply(this,arguments);const r0=vdRand;vdRand=function(seed){return r0.call(this,String(seed)+'|g'+galSeed())};try{return o.apply(this,arguments)}finally{vdRand=r0}}}
// the barkeep: the bar's rumour screen gains a paid rumour (one a shift) and the people who might know more
function wkBarHtml(H){const pl=wkPlaceH(H);if(!pl)return'';const P=S.player,hk=pl.k+'|bar|'+Math.floor(S.T/WK.per),done=!!(P.wkHeard&&P.wkHeard[hk]),ok=/^✓/.test(dockErr||'');
  return`<div class="rcard" style="margin:10px 0 0;text-align:left"><div class="rt"><span>The barkeep</span><span class="rv">seems fair</span></div><div class="note" style="margin:4px 0 8px">"Buy something and I might remember what the last crew said."</div>${dockErr?`<div class="note" style="margin:0 0 8px;color:${ok?'var(--good,#7fe3a0)':'var(--amber)'}">${esc(dockErr)}</div>`:''}<div class="act" style="margin:0"><button class="btn${done?'':' pri'}" type="button" data-lr="wkbar"${done?' disabled':''}>${done?'Nothing more this shift':`Buy a drink and listen · ${fmt(WK.barCost)} cr`}</button><button class="btn" type="button" data-lr="wkj">Journal <kbd>J</kbd></button></div></div>`}
{const o=lrPanelAct;lrPanelAct=function(a,arg){if(LR&&a==='wkj'){wkJournalKey(LR);return}return o.apply(this,arguments)}}
{const o=DR_SITE.def.panelHtml;DR_SITE.def.panelHtml=function(H,k){let h=o.apply(this,arguments);if(k==='rumour')try{const b=wkBarHtml(H);if(b){const i=h.lastIndexOf('<div class="act"');h=i>0?h.slice(0,i)+b+h.slice(i):h+b}}catch(e){lrErr(e)}return h}}
{const o=CW_SITE.def.panelHtml;CW_SITE.def.panelHtml=function(H,k){let h=o.apply(this,arguments);if(k==='rumour')try{const b=wkBarHtml(H);if(b){const i=h.lastIndexOf('<div class="act"');h=i>0?h.slice(0,i)+b+h.slice(i):h+b}}catch(e){lrErr(e)}return h}}
