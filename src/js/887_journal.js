//@src 887_journal.js
// ============================================================ the journal, redesigned (the user, 9 Dec 2026)
// "The journal doesn't look sci-fi. Two changes: the journal needs to be accessible in flight and on foot. Decode what from
// the flight screens belong there and combine them. Also it needs to be less wordy somehow. Maybe a separate log with all
// the conversational clues" · "Clues should be in the journal, maybe another tab".
// One pilot's datapad, the same everywhere: J on foot, in flight and docked (or the top bar's Journal button), and
// on the dock's Overview (the autopilot moved to Shift+F, the same day). Five tabs (number keys 1 to 5 while it is open):
//   Active · what you are doing now: the story act's next steps (the HUD's Story box), the jobs you are on (the HUD's orders
//            card), assignments and cases one line each, hunts, and the places to go (Map and Course buttons)
//   Leads  · one line per rumour: a kind tag, the words cut to one line, the system and jumps, how reliable, how old; mark
//            and drop. Names you bought, the schemes and the bosses' secrets you hold sit under them
//   Clues  · the words: the case board (suspects, clues, alibis) and every rumour in full, with who told you, where and when
//   Story  · the current act in full (the Pilot page's story section)
//   Log    · the galaxy news (the HUD's News box, the last 60) and the ship's Recent feed, newest first
// Looks only plus routing: every action is the one the systems already had (wklead, mysmark, hudec, wknav, ststay).
const JRN={tab:'now',T:[['now','Active'],['leads','Leads'],['clues','Clues'],['story','Story'],['log','Log']],logN:45,dt:1};
let jrT=0;
const JR_KIND={ruin:['Ruin','#c9a0ff'],wreck:['Wreck','#ff9d6b'],dealer:['Dealer','#e88cff'],convoy:['Convoy','#f0b24a'],hunt:['Hunt','#e0b8ff'],vault:['Vault','#ffd479'],secret:['Secret','#7fd3e3'],bmway:['Back way','#e88cff']};
const JR_REL=['#ff8f6b','#f0b24a','#d7d27a','#7fe3a0','#59c7ff'];
function jrAttr(ctx){return ctx==='foot'?'data-lr':'data-act'}
function jrB(ctx,act,arg,t,cls,title){return`<button class="jr-b${cls?' '+cls:''}" type="button" ${jrAttr(ctx)}="${act}" data-arg="${esc(String(arg))}"${title?` title="${esc(title)}"`:''}>${t}</button>`}
function jrAgo(T){const m=Math.max(0,Math.round((S.T-(T||0))/60));return m<1?'now':m<60?m+' min':Math.round(m/60)+' h'}
function jrHop(P,sid){if(!sid||!DEF[sid])return'';if(sid===P.sector)return'here';const h=HOP[P.sector]&&HOP[P.sector][sid];return h!=null?`${h} jump${h===1?'':'s'}`:''}
function jrSys(sid){return sid&&DEF[sid]?DEF[sid].name:'?'}
function jrSec(t,extra){return`<div class="jr-sec"><span>${t}</span>${extra||''}</div>`}
// ---- what each tab holds
function jrAsgLive(P){return(P.asg||[]).filter(a=>a.state!=='paid'||S.T-(a.paidT||0)<600)}
function jrJobs(){try{return typeof jobHudRow==='function'?jobHudRow():''}catch(e){return''}}
function jrHunts(P,ctx){try{return typeof huJournalHtml==='function'?huJournalHtml(P,ctx!=='foot'):''}catch(e){return''}}
function jrNav(P){try{return typeof navTargets==='function'?navTargets(P):[]}catch(e){return[]}}
function jrCases(P){try{return typeof mysCases==='function'?mysCases(P):[]}catch(e){return[]}}
function jrCounts(P){const j=jrJobs(),now=(j.match(/class="oi/g)||[]).length+jrAsgLive(P).length+(jrHunts(P,'dock')?1:0);
  return{now,leads:(P.leads||[]).length,clues:jrCases(P).length}}
function jrAny(P){try{const c=jrCounts(P);return!!(c.now||c.leads||c.clues||jrNav(P).length)}catch(e){return!!(P.leads||[]).length}}
// the story act: the HUD box's content, as cards
function jrStoryNow(P){try{if(typeof stActs!=='function'||typeof pxLive!=='function'||!pxLive()||S.training||S.unb)return'';const St=stOf(P),X=pxOf(P),A=stActs(P).find(A=>!St.acts[A.n]);
    if(!A){const nx=ACTS.find(B=>X.plv<B.lv);return nx?`<div class="jr-card st"><div class="jr-ct">Act ${roman(nx.n)} · ${esc(nx.name)}</div><div class="jr-s"><span>Opens at Pilot level ${nx.lv}</span><b>level ${X.plv}</b></div></div>`:''}
    const rd=A.ready.filter(r=>{try{return!r[1](P)}catch(e){return true}}),L=A.steps.filter(s=>!St.done[s[0]]&&!(St.na&&St.na[s[0]]));
    let h=`<div class="jr-card st"><div class="jr-ct">Act ${roman(A.n)} · ${esc(A.name)}</div>`;
    for(const r of rd.slice(0,2))h+=`<div class="jr-s"><span>○ ${esc(r[0])}</span>${r[2]?`<b>${fmt(Math.min(P.credits,r[2]))} / ${fmt(r[2])} cr</b>`:'<b>getting ready</b>'}</div>`;
    for(const s of L.slice(0,3)){const v=stStepVal(P,s);h+=`<div class="jr-s"><span>○ ${esc(s[1])}</span><b>${v.need?`${v.have} / ${v.need}`:`+${fmt(stXp(s[2]))} XP`}</b></div>`}
    if(L.length>3)h+=`<div class="jr-s dim"><span>+ ${L.length-3} more in Story</span></div>`;return h+`</div>`}catch(e){return''}}
function jrAsgRow(a,P){const st={open:'under way',done:'report back',paid:'paid',failed:'failed'}[a.state]||a.state,col=a.state==='done'?'#7fe3a0':a.state==='failed'?'#ff8f6b':a.state==='paid'?'#7f93ad':'#9ec8ff';
  let sub=a.kind==='courier'&&a.tgt&&a.tgt.st?`to ${a.tgt.who} · ${jrSys(a.tgt.st)}`:a.sid?jrSys(a.sid):'';
  if(a.kind==='case'&&a.tgt&&a.tgt.cs){const cs=a.tgt.cs,ms=typeof mysMs==='function'?mysMs(a):{found:{},marks:{}};sub=`${Object.keys(ms.found||{}).filter(k=>ms.found[k]).length} of ${cs.clues.length} clues · ${Object.values(ms.marks||{}).filter(m=>m==='suspect').length} suspected · see Clues`}
  const left=a.state==='open'&&a.until?` · ${Math.max(0,Math.ceil((a.until-S.T)/60))} min left`:'';
  const title=a.kind==='case'&&a.tgt&&a.tgt.cs?`The ${typeof mysType==='function'?mysType(a):'case'} of ${a.tgt.cs.victim}`:`${(typeof WK_KN==='object'&&WK_KN[a.kind])||a.kind} for ${a.gname}`;
  return`<div class="jr-row" style="border-left-color:${col}"><span class="jr-k" style="color:${col}">${esc((typeof WK_KN==='object'&&WK_KN[a.kind])||a.kind)}</span><div class="jr-t" title="${esc(a.txt||'')}">${esc(title)}<span class="jr-m"> · ${esc(sub)}${left}</span></div><span class="jr-m">${fmt(a.pay||0)} cr</span><span class="jr-st" style="color:${col}">${esc(st)}</span></div>`}
function jrNowHtml(P,ctx){let h='';const sn=jrStoryNow(P);if(sn)h+=jrSec('Story')+sn;
  const j=jrJobs();if(j)h+=jrSec('Jobs')+`<div class="jr-jobs">${j}</div>`;
  const A=jrAsgLive(P);if(A.length)h+=jrSec('Assignments')+A.map(a=>jrAsgRow(a,P)).join('');
  const hu=jrHunts(P,ctx);if(hu)h+=`<div class="jr-legacy">${hu}</div>`;
  const N=jrNav(P);if(N.length)h+=jrSec('Where to go')+N.map(t=>`<div class="jr-row${t.k==='asg'?' jr-asg':' jr-mk'}"><span class="jr-k" style="color:${t.k==='asg'?'#59c7ff':'#f0b24a'}">${t.k==='asg'?'◆ Job':'★ Lead'}</span><div class="jr-t" title="${esc(t.label)}">${esc(t.label)}</div><span class="jr-m">${esc(jrSys(t.sid))} · ${esc(jrHop(P,t.sid))}</span>${jrB(ctx,'wknav','map|'+t.sid,'Map')}${jrB(ctx,'wknav','course|'+t.sid,'Course')}</div>`).join('');
  return h||`<div class="jr-empty">Nothing on. Take a job at a station, or listen in a cantina on foot: what you hear lands in Leads.</div>`}
function jrLeadRow(L,P,ctx){const k=JR_KIND[L.k]||['Lead','#9ec8ff'],q=wkLeadLine(L,P),rc=JR_REL[L.rel]||'#9fb6cf';
  return`<div class="jr-row${L.mark?' jr-mk':''}"><span class="jr-k" style="color:${k[1]}">${esc(k[0])}</span><div class="jr-t" title="${esc(L.txt)}">${esc(L.txt)}</div><span class="jr-m">${esc(q.where)}${q.jumps!=null?' · '+(q.jumps?q.jumps+' j':'here'):''}${L.found?' · marked site':''}</span><span class="jr-rel" style="color:${rc};border-color:${rc}">${esc(q.rel)}</span><span class="jr-m age">${esc(jrAgo(L.T))}</span>${jrB(ctx,'wklead',L.id+'|mark',L.mark?'★':'☆','ic'+(L.mark?' on':''),L.mark?'Unmark':'Mark')}${jrB(ctx,'wklead',L.id+'|drop','✕','ic','Drop')}</div>`}
function jrLeads(P){return(P.leads||[]).slice().sort((a,b)=>(b.mark|0)-(a.mark|0)||b.T-a.T)}
function jrLeadsHtml(P,ctx){const L=jrLeads(P);let h=L.length?L.map(x=>jrLeadRow(x,P,ctx)).join(''):`<div class="jr-empty">No leads. Listen in the cantinas, buy the barkeep a drink, find the people who know things.</div>`;
  if(L.length)h=jrSec('Rumours',`<em>${L.length} · ★ marked first · the full words are in Clues</em>`)+h;
  try{const N=typeof scMyLeads==='function'?scMyLeads(P):[];if(N.length)h+=jrSec('Names you bought')+N.map(l=>`<div class="jr-row"><span class="jr-k" style="color:#e3c27f">Broker</span><div class="jr-t" title="${esc(l.line)}">${esc(l.line)}</div><span class="jr-m">${esc(l.name)} · ${Math.max(0,Math.ceil((l.until-S.T)/60))} min</span></div>`).join('')}catch(e){}
  let x='';try{x+=typeof scJournalHtml==='function'?scJournalHtml(P):''}catch(e){}try{x+=typeof scSecHtml==='function'?scSecHtml(P):''}catch(e){}if(x)h+=`<div class="jr-legacy">${x}</div>`;return h}
function jrCluesHtml(P,ctx){let h='';try{const b=typeof mysBoardHtml==='function'?mysBoardHtml(P,ctx!=='foot'):'';if(b)h+=`<div class="jr-legacy">${b}</div>`}catch(e){}
  const L=(P.leads||[]).slice().sort((a,b)=>b.T-a.T);if(L.length)h+=jrSec('What you heard')+L.map(x=>{const q=wkLeadLine(x,P),rc=JR_REL[x.rel]||'#9fb6cf';return`<div class="jr-q"><p>“${esc(x.txt)}”</p><div class="jr-m">${esc(q.src)} · ${esc(q.heard)} · ${esc(jrAgo(x.T))} ago · <span style="color:${rc}">${esc(q.rel)}</span></div></div>`}).join('');
  return h||`<div class="jr-empty">No clues yet. Cases you take and everything people tell you are kept here word for word.</div>`}
function jrStoryHtml(P,ctx){let h='';try{h=typeof stHtml==='function'?stHtml(P):''}catch(e){}if(!h)return`<div class="jr-empty">The story opens at Pilot level 2.</div>`;h=h.replace(/^<div class="h3"[^>]*>[^<]*<\/div>/,'');if(ctx==='foot')h=h.replace(/data-act=/g,'data-lr=');return`<div class="jr-legacy jr-story">${jrSec('The Silent Gates')}${h}</div>`}
function jrLogHtml(P){const L=[];try{for(const x of(S.newsLog||[]))L.push({T:x.T,tag:x.f==='pirate'?'The Unbound':FAC(x.f)?FAC(x.f).short:sideName(x.f),col:sideCol(x.f),msg:(x.who?x.who+': ':'')+x.msg})}catch(e){}
  try{for(const x of(typeof FEED!=='undefined'?FEED:[]))L.push({T:x.t,tag:'Ship',col:x.kind==='warn'?'#ff8f6b':x.kind==='good'?'#7fe3a0':'#7f93ad',msg:String(x.msg)})}catch(e){}
  L.sort((a,b)=>b.T-a.T);if(!L.length)return`<div class="jr-empty">Nothing logged yet.</div>`;
  return jrSec('Galaxy news and ship log')+L.slice(0,JRN.logN).map(x=>`<div class="jr-lg"><span class="jr-m">${esc(jrAgo(x.T))}</span><span class="jr-k" style="color:${x.col}">${esc(x.tag)}</span><span class="jr-lt">${esc(x.msg)}</span></div>`).join('')}
// ---- the datapad. ctx: 'foot' (the walk's panel, data-lr), 'dock' (the dock's Overview, data-act), 'flight' (the sheet)
function jrHtml(P,ctx){P=P||S.player;if(!JRN.T.some(t=>t[0]===JRN.tab))JRN.tab='now';const c=jrCounts(P),X=typeof pxOf==='function'?pxOf(P):null;
  const tabs=JRN.T.map(([k,n],i)=>{const v=c[k];return`<button class="jr-tab${JRN.tab===k?' on':''}" type="button" ${jrAttr(ctx)}="jrtab" data-arg="${k}"><span>${n}</span>${v?`<i>${v}</i>`:''}${ctx==='dock'?'':`<s>${i+1}</s>`}</button>`}).join('');
  const body=JRN.tab==='leads'?jrLeadsHtml(P,ctx):JRN.tab==='clues'?jrCluesHtml(P,ctx):JRN.tab==='story'?jrStoryHtml(P,ctx):JRN.tab==='log'?jrLogHtml(P):jrNowHtml(P,ctx);
  const key=ctx==='foot'?'J':kb('journal'),msg=ctx!=='dock'&&dockErr?`<div class="jr-msg${/^✓/.test(dockErr)?' ok':''}">${esc(dockErr)}</div>`:'';
  const close=ctx==='foot'?`<button class="jr-b" type="button" data-lr="x">Close <kbd>${key}</kbd></button>`:ctx==='flight'?`<button class="jr-b" type="button" data-act="jrx">Close <kbd>${key}</kbd></button>`:'';
  return`<div class="jr jr-${ctx}"><div class="jr-hd"><div><div class="jr-ttl">Journal</div><div class="jr-sub">Pilot datapad · <b>${esc(P.name||'Pilot')}</b>${X?` · Lvl <b>${X.plv}</b>`:''} · <b>${esc(jrSys(P.sector))}</b></div></div><div class="jr-hk">${ctx==='dock'?'':`<kbd>1</kbd>–<kbd>5</kbd> tabs · `}<kbd>${key}</kbd></div></div>
<div class="jr-tabs" role="tablist">${tabs}</div><div class="jr-body">${body}</div>${msg}${close?`<div class="jr-ft">${close}</div>`:''}</div>`}
// every journal is this one now (the old sections are drawn inside it; their wrappers below are passed over)
wkJournalHtml=function(P,inDock){return jrHtml(P,inDock?'dock':'foot')};
// ---- the looks
try{const st=document.createElement('style');st.textContent=`
.jr{--jc:#59c7ff;--jd:#7f93ad;position:relative;text-align:left;color:#d6e4f2;font:13px/1.4 var(--f-ui,sans-serif);padding:14px 18px 12px;
 background:repeating-linear-gradient(0deg,rgba(89,199,255,.035) 0 1px,transparent 1px 4px),radial-gradient(120% 70% at 0 0,rgba(89,199,255,.12),transparent 60%),linear-gradient(180deg,rgba(10,19,34,.97),rgba(5,10,19,.97));
 border:1px solid rgba(89,199,255,.4);box-shadow:0 18px 50px rgba(0,0,0,.55),inset 0 0 40px rgba(89,199,255,.06);clip-path:polygon(18px 0,100% 0,100% calc(100% - 18px),calc(100% - 18px) 100%,0 100%,0 18px)}
.jr::before,.jr::after{content:"";position:absolute;width:110px;height:3px;background:var(--jc);box-shadow:0 0 12px var(--jc)}.jr::before{left:18px;top:0}.jr::after{right:18px;bottom:0}
.jr-hd{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-bottom:1px solid rgba(89,199,255,.22);padding:0 0 8px;margin:0 0 9px}
.jr-ttl{font:700 26px/1 var(--f-display,sans-serif);letter-spacing:.16em;text-transform:uppercase;color:#eaf6ff;text-shadow:0 0 14px rgba(89,199,255,.5)}
.jr-sub{font:10.5px var(--f-mono,monospace);letter-spacing:.12em;color:var(--jd);text-transform:uppercase;margin-top:5px}.jr-sub b{color:var(--jc);font-weight:500}
.jr-hk{font:10.5px var(--f-mono,monospace);color:var(--jd);white-space:nowrap}.jr kbd{font:10px var(--f-mono,monospace);color:#cfe9ff;border:1px solid rgba(89,199,255,.4);padding:0 4px;background:rgba(89,199,255,.08)}
.jr-tabs{display:flex;gap:5px;margin:0 0 10px}
.jr-tab{flex:1;appearance:none;display:flex;justify-content:center;align-items:center;gap:6px;background:rgba(89,199,255,.05);border:1px solid rgba(89,199,255,.22);color:#9fb6cf;font:600 12px var(--f-ui,sans-serif);letter-spacing:.15em;text-transform:uppercase;padding:6px 8px;cursor:pointer;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
.jr-tab:hover{color:#e6f4ff;background:rgba(89,199,255,.13)}.jr-tab.on{background:linear-gradient(180deg,rgba(89,199,255,.34),rgba(89,199,255,.1));color:#fff;border-color:var(--jc);text-shadow:0 0 8px rgba(89,199,255,.6)}
.jr-tab i{font:600 10px var(--f-mono,monospace);font-style:normal;color:#06101c;background:var(--jc);padding:0 5px;letter-spacing:0}.jr-tab s{text-decoration:none;font:10px var(--f-mono,monospace);opacity:.45;letter-spacing:0}
.jr-body{max-height:min(56vh,540px);overflow:auto;padding-right:4px;scrollbar-width:thin;scrollbar-color:rgba(89,199,255,.4) transparent}
.jr-sec{display:flex;align-items:center;gap:8px;font:600 10.5px var(--f-mono,monospace);letter-spacing:.2em;text-transform:uppercase;color:var(--jc);margin:10px 0 5px}.jr-sec:first-child{margin-top:2px}
.jr-sec::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(89,199,255,.4),transparent)}.jr-sec em{order:2;font-style:normal;letter-spacing:.06em;text-transform:none;color:var(--jd);font-weight:400}
.jr-row{display:flex;align-items:center;gap:8px;padding:5px 8px;margin:0 0 3px;background:rgba(255,255,255,.028);border-left:2px solid rgba(89,199,255,.35)}
.jr-row.jr-mk{border-left-color:#f0b24a;background:linear-gradient(90deg,rgba(240,178,74,.13),rgba(255,255,255,.02) 70%)}.jr-row.jr-asg{border-left-color:#59c7ff}
.jr-t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#e6eff8}
.jr-k{flex:none;font:600 9.5px var(--f-mono,monospace);letter-spacing:.1em;text-transform:uppercase;padding:1px 5px;border:1px solid currentColor;white-space:nowrap;opacity:.95}
.jr-m{font:11px var(--f-mono,monospace);color:var(--jd);white-space:nowrap}.jr-m.age{min-width:3.6em;text-align:right}
.jr-rel{flex:none;font:600 9.5px var(--f-mono,monospace);letter-spacing:.06em;text-transform:uppercase;padding:0 5px;border:1px solid;border-radius:8px;white-space:nowrap}
.jr-st{flex:none;font:600 10px var(--f-mono,monospace);letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}
.jr-b{appearance:none;flex:none;background:rgba(89,199,255,.06);border:1px solid rgba(89,199,255,.35);color:#bfe6ff;font:600 10.5px var(--f-ui,sans-serif);letter-spacing:.1em;text-transform:uppercase;padding:2px 8px;cursor:pointer}
.jr-b:hover{background:rgba(89,199,255,.2);color:#fff}.jr-b.ic{padding:0 6px;font-size:13px;letter-spacing:0;line-height:20px}.jr-b.ic.on{color:#f0b24a;border-color:rgba(240,178,74,.6)}
.jr-card{padding:7px 10px;margin:0 0 6px;background:rgba(255,255,255,.03);border-left:2px solid var(--jc)}.jr-card.st{border-left-color:#f0c850;background:linear-gradient(90deg,rgba(240,200,80,.09),rgba(255,255,255,.02) 70%)}
.jr-ct{font-weight:600;color:#f4ecd6;font-size:14px;margin:0 0 3px}.jr-s{display:flex;justify-content:space-between;gap:10px;font-size:12.5px;color:#cbd8e6;margin:1px 0}.jr-s b{font:500 11px var(--f-mono,monospace);color:#f0b24a;white-space:nowrap}.jr-s.dim{color:var(--jd);font-size:11.5px}
.jr-empty{color:var(--jd);font-style:italic;padding:10px 8px}
.jr-q{padding:6px 10px;margin:0 0 5px;border-left:2px solid rgba(127,227,208,.55);background:rgba(127,227,208,.04)}.jr-q p{margin:0 0 2px;color:#e8f0f8;font-size:13px}.jr-q .jr-m{white-space:normal}
.jr-lg{display:flex;gap:8px;align-items:baseline;padding:3px 0;border-bottom:1px solid rgba(89,199,255,.07)}.jr-lg .jr-m{min-width:3.6em}.jr-lt{flex:1;color:#cfdae6;font-size:12.5px}
.jr-msg{margin:8px 0 0;font:11.5px var(--f-mono,monospace);color:#f0b24a}.jr-msg.ok{color:#7fe3a0}.jr-ft{display:flex;justify-content:flex-end;margin-top:10px}
.jr-jobs .oi{padding:5px 8px;margin:0 0 3px;background:rgba(255,255,255,.028);border-left:2px solid #f0b24a}.jr-jobs .om{color:#e6eff8;font-size:13px}
.jr-jobs .os{display:flex;justify-content:space-between;gap:10px;font:11px var(--f-mono,monospace);color:var(--jd);margin-top:2px}.jr-jobs .os .ok{color:#7ad9a7}.jr-jobs .obar{display:none}
.jr-jobs .otg{font:600 9.5px var(--f-mono,monospace);font-style:normal;letter-spacing:.1em;text-transform:uppercase;padding:0 5px;margin-right:7px;color:#f0b24a;border:1px solid currentColor}.jr-jobs .otg.cmb{color:#ff9d93}.jr-jobs .otg.intel{color:#8fc3ff}
.jr-legacy .lab{display:flex;align-items:center;gap:8px;font:600 10.5px var(--f-mono,monospace)!important;letter-spacing:.2em!important;text-transform:uppercase;color:var(--jc)!important;margin:10px 0 5px!important;border:0!important}
.jr-legacy .lab::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(89,199,255,.4),transparent)}
.jr-legacy div[style*="border-left:3px"]{background:rgba(255,255,255,.03);border-left-width:2px!important;padding:6px 10px!important;margin-bottom:5px!important;font-size:13px}
.jr-legacy .note{color:#93a6bd;font-size:12px}.jr-legacy .note b{color:#dbe8f5}
.jr-legacy .btn.sm,.jr-story .btn.sm{appearance:none;background:rgba(89,199,255,.06);border:1px solid rgba(89,199,255,.35);color:#bfe6ff;font:600 10px var(--f-ui,sans-serif);letter-spacing:.1em;text-transform:uppercase;padding:1px 8px;border-radius:0}
.jr-story .rcard{background:rgba(255,255,255,.03);border:0;border-left:2px solid #f0c850;border-radius:0;padding:8px 10px}.jr-story .kv{display:flex;justify-content:space-between;gap:10px;font-size:12.5px}.jr-story .kv b{font:500 11px var(--f-mono,monospace)}.jr-story .rt{display:flex;justify-content:space-between;font-weight:600;color:#f4ecd6}
#jrSheet{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;width:min(800px,94vw);pointer-events:auto}
#lrMenu .jr{margin:0}.rcard .jr-dock{margin:-4px}
.jr-open{appearance:none;display:flex;align-items:center;gap:10px;width:100%;margin:0 0 14px;padding:9px 14px;cursor:pointer;text-align:left;background:linear-gradient(180deg,rgba(89,199,255,.16),rgba(89,199,255,.04));border:1px solid rgba(89,199,255,.4);color:#d6e4f2;font:13px/1.3 var(--f-ui,sans-serif);clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)}
.jr-open:hover{background:linear-gradient(180deg,rgba(89,199,255,.3),rgba(89,199,255,.08));border-color:#59c7ff}.jr-open b{font:600 12px var(--f-ui,sans-serif);letter-spacing:.18em;text-transform:uppercase;color:#fff;text-shadow:0 0 8px rgba(89,199,255,.55)}
.jr-open span{flex:1;color:#7f93ad;font-size:12px}.jr-open kbd{font:10px var(--f-mono,monospace);color:#cfe9ff;border:1px solid rgba(89,199,255,.4);padding:0 4px;background:rgba(89,199,255,.08)}
`;document.head.appendChild(st)}catch(e){}
// ---- in flight (and docked): a sheet of its own over the HUD, J or the top bar's button
function jrSheet(){let el=$('jrSheet');if(el)return el;el=document.createElement('div');el.id='jrSheet';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','Journal');document.body.appendChild(el);
  el.addEventListener('click',jrSheetClick);return el}
function jrOpen(){const el=$('jrSheet');return!!(el&&!el.hidden)}
function jrDraw(){const el=jrSheet();if(el.hidden||!S||!S.player)return;const b=el.querySelector('.jr-body'),y=b?b.scrollTop:0;el.innerHTML=jrHtml(S.player,'flight');const b2=el.querySelector('.jr-body');if(b2)b2.scrollTop=y}
function jrToggle(on){if(!S||!S.player)return;if(LR){try{wkJournalKey(LR)}catch(e){}return}const el=jrSheet();on=on===undefined?el.hidden:on;if(on){dockErr='';el.hidden=false;try{$('help').hidden=true;$('company').hidden=true}catch(e){}jrDraw()}else el.hidden=true}
function jrNavGo(arg){const[w,sid]=String(arg).split('|'),P=S.player;if(!DEF[sid])return;if(w==='map'){jrToggle(false);mapSel=sid;if($('map').hidden)toggleMap();else drawMap();return}
  if(sid===P.sector){dockErr='You are in that system: follow the waypoint.';return}P.route=sid;dockErr=`✓ Course set to ${DEF[sid].name}. ${P.docked?'Launch and press':'Press'} ${kb('autopilot')} for the autopilot.`}
function jrSheetClick(e){const b=e.target.closest&&e.target.closest('[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,arg=b.dataset.arg||'';e.preventDefault();
  if(a==='jrtab'){JRN.tab=arg;dockErr='';jrDraw();const bd=$('jrSheet').querySelector('.jr-body');if(bd)bd.scrollTop=0;return}if(a==='jrx'){jrToggle(false);return}
  dockErr='';try{if(a==='wknav')jrNavGo(arg);else if(NET.cl){netSend({t:'act',act:a,arg});dockErr='Working…'}else dockAction(a,arg)}catch(er){console.error(er)}
  jrDraw();try{if(!$('dock').hidden)renderDock()}catch(er){}}
// a guest's journal actions reach the host in flight too (the host runs them as for any dock action)
try{for(const a of['wklead','mysmark','hudec','ststay'])CO_REMOTE.add(a)}catch(e){}
{const o=clientRecv;clientRecv=function(m){const r=o.apply(this,arguments);try{if(m&&m.t==='actr'&&jrOpen()){if(m.err!=null)dockErr=m.err;jrDraw()}}catch(e){}return r}}
// keys: J opens and closes it anywhere (on foot the walk's own handler does it); the autopilot moved to Shift+F for it (Matt, 9 Dec
// 2026: "Remap autopilot so j can universally call up the journal", "Move autopilot default to shift f"); while it is open 1 to 5 pick a tab, Esc closes
addEventListener('keydown',e=>{try{if(!running||!S||!S.player||LR||(typeof HT!=='undefined'&&HT))return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
  if(keyOf(e.code)==='KeyJ'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)jrToggle();return}
  if(!jrOpen())return;if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();jrToggle(false);return}
  const m=/^Digit([1-5])$/.exec(e.code);if(m&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();e.stopImmediatePropagation();JRN.tab=JRN.T[+m[1]-1][0];dockErr='';jrDraw();return}}catch(er){console.error(er)}},true);
// the top bar's button (beside the Map)
(function(){try{const m=$('bMap');if(!m||$('bJr'))return;const b=document.createElement('button');b.className='hbtn';b.id='bJr';b.type='button';b.innerHTML=`Journal <kbd>${kb('journal')}</kbd>`;m.insertAdjacentElement('afterend',b);
  b.addEventListener('click',()=>{try{jrToggle()}catch(e){console.error(e)}})}catch(e){}})();
// it stays live while open (skipped while the pointer is on it, so a click is never lost to a redraw); it closes with the game
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(jrOpen()){const n=performance.now();if(!running||!S||LR){$('jrSheet').hidden=true}else if(n-jrT>JRN.dt*1000){jrT=n;if(!$('jrSheet').matches(':hover'))jrDraw()}}}catch(e){}return r},'887_journal');}
// ---- on foot: the walk's panel gets the datapad's own frame; 1 to 5 pick a tab; its scroll is kept through the redraws
{const o=lrPanelKey;lrPanelKey=function(n){const H=LR;if(H&&H.panel==='journal'){if(n>=1&&n<=JRN.T.length){JRN.tab=JRN.T[n-1][0];dockErr='';lrPanelDraw()}return}return o.apply(this,arguments)}}
{const o=lrPanelAct;lrPanelAct=function(a,arg){const H=LR;if(H&&a==='jrtab'){JRN.tab=arg;dockErr='';lrPanelDraw();try{const b=document.querySelector('#lrMenu .jr-body');if(b)b.scrollTop=0}catch(e){}return}
  if(H&&H.panel==='journal'&&a==='ststay'){dockClick('ststay','');lrPanelDraw();return}return o.apply(this,arguments)}}
{const o=lrPanelDraw;lrPanelDraw=function(){const H=LR,jr=H&&H.panel==='journal';let y=0;if(jr)try{const b=document.querySelector('#lrMenu .jr-body');if(b)y=b.scrollTop}catch(e){}
  const r=o.apply(this,arguments);if(jr)try{const el=document.getElementById('lrMenu');Object.assign(el.style,{background:'transparent',border:'0',borderRadius:'0',padding:'0',width:'min(800px,94vw)',maxWidth:'min(800px,94vw)',top:'52%'});const b=el.querySelector('.jr-body');if(b)b.scrollTop=y}catch(e){}return r}}
// ---- docked: the Pilot tab opens the journal with a button of its own (Matt, 9 Dec 2026: "Add a journal button to the pilot tab")
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(dockTab==='pilot'&&S&&S.player&&!S.training){const B=$('dBody');if(B&&!B.querySelector('.jr-open'))B.insertAdjacentHTML('afterbegin',`<button class="jr-open" type="button" data-act="jropen"><b>Journal</b><span>What you are on, leads, clues, the story and the log</span><kbd>${kb('journal')}</kbd></button>`)}}catch(e){console.error(e)}return r},'887_journal');}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='jropen'){jrToggle(true);return}return o.apply(this,arguments)},'887_journal');}
// ---- docked: tabs switch on the Overview's copy
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='jrtab'){JRN.tab=arg;dockErr='';renderDock();return}return o.apply(this,arguments)},'887_journal');}
