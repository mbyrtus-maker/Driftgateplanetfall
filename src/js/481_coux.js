//@src 481_coux.js
// ============================================================ the company screens, regrouped (user, 24 Nov 2026)
// ("the company, station, profile screens for a player faction are confusing as hell. We need to group them into something
// that makes User Experience sense"; the mockups were approved: "ok publish this") The Company screen (key 0) has five
// sections instead of seven tabs:
//   Overview  · the treasury, the last hour, what needs you (with the button that deals with it), your bases at a glance,
//               the next goal, upgrades and recent events; an Income view (the old Economy tab)
//   Holdings  · every base (and colony) on the left; the picked one on the right in views: Status & buildings, Modules,
//               Market & fees (a filtered list: search, kind, trading/buying/selling/in store), Crews & guards, Store
//   Jobs      · your crews and posted jobs (hire, post), and the Black market
//   Products  · your brand and its parts (the old Brand tab)
//   Identity  · the profile (name, look, defaults) and Allegiance
// Docked at your own base, the Station tab's Works, Jobs and Company become one Manage tab: the same base views as
// Holdings (Modules builds here), plus Post a job, and a button to the Company screen. The old renderers draw the inside of
// each view; this file decides which one, draws the frame, and adds the new views. Colony rows appear only where the
// game has colonies (Planetfall), so the same file works in Beyond.
let coSec=null;const coSub={overview:'summary',holdings:'status',jobs:'crews',identity:'profile'};let coUxTab=null;
const UX_SECS=[['overview','Overview'],['holdings','Holdings'],['jobs','Jobs'],['products','Products'],['identity','Identity']];
const UX_TAB2SEC={economy:['overview','income'],holdings:['holdings'],crews:['jobs','crews'],bm:['jobs','bm'],brand:['products'],profile:['identity','profile'],allegiance:['identity','allegiance']};
const uxMk={q:'',kind:'all',mode:'trading'};let coHSub='status';
const UX_KINDS=[['all','All'],['ore','Ore & gas'],['comp','Components'],['wpn','Weapons'],['util','Systems'],['other','Other']];
const UX_MODES=[['trading','Trading'],['buying','Buying'],['selling','Selling'],['store','In store'],['all','All goods']];
function uxOn(){return S&&!S.unb&&S.player}
function uxSubs(sec,P){if(sec==='overview')return[['summary','Summary'],['income','Income']];
  if(sec==='jobs')return S.unb?[['crews','Crews & jobs']]:[['crews','Crews & jobs'],['bm','Black market']];
  if(sec==='identity')return[['profile','Profile'],['allegiance','Allegiance']];return null}
function uxTabFor(sec){const s=coSub[sec];if(sec==='overview')return'economy';if(sec==='holdings')return'holdings';if(sec==='jobs')return s==='bm'?'bm':'crews';if(sec==='products')return'brand';return s==='allegiance'?'allegiance':'profile'}
// ---- the parts every view uses
function uxCols(P){if(typeof coOf!=='function')return[];return(S.cols||[]).filter(c=>c.owner==='player'&&(!c.pid||c.pid===pkeyOf(P)))}
function uxBases(P){const L=coBases(P);for(const c of uxCols(P))L.push({key:'C:'+c.id,C:c,kind:'Colony'});return L}
function uxBaseName(b){return b.C?b.C.name:DEF[(b.R||b.L).sid].name}
function uxHourNet(R){try{return ecOf(R,S.T,3600).net}catch(e){return 0}}
function uxKind(k){const g=giKind(k);return g==='ore'?'ore':g==='comp'?'comp':g==='wpn'?'wpn':g==='util'?'util':'other'}
function uxStrip(V,cur,act){return`<div class="coviews uxsub">${V.map(([id,n])=>`<button class="cov${cur===id?' on':''}" type="button" data-co="${act}" data-arg="${id}">${n}</button>`).join('')}</div>`}
function uxAlerts(P){const A=[];
  if(typeof declOK==='function'&&declOK(P))A.push(['var(--amber,#f0b24a)',`You own a Station: you can declare ${esc(coName(P))} a faction`,'declare','','Declare a faction']);
  for(const b of coBases(P)){if(!b.R)continue;const R=b.R,t=coThreat(R);
    if(t)A.push(['var(--danger)',t.hurt?`${esc(DEF[R.sid].name)}: hull under 60%`:`${esc(DEF[R.sid].name)}: a ${esc(sideName(t.att))} strike ${t.stage==='inbound'?'is on its way':'is attacking'}`,'hgguard',R.sid,'Send a guard']);
    const laid=(R.crew||[]).filter(c=>c.laid&&c.job!=='run').length;if(laid)A.push(['var(--danger)',`${esc(R.name)}: ${laid} crew laid up, no Alloy Plate in the store`,'uxgo',`holdings:D:${R.sid}:store`,'See the store']);
    if(R.pst===undefined||!R.pst){}}
  for(const L of lairsOf(P))if(Object.keys(L.seen||{}).some(f=>L.seen[f]))A.push(['var(--danger)',`Your Lair at ${esc(DEF[L.sid].name)} has been found`,'uxgo','holdings:L:'+L.id+':status','Look']);
  for(const c of uxCols(P)){try{const low=coNeeds(c).filter(k=>coHours(c,k)<2);if(low.length)A.push(['#f0b24a',`${esc(c.name)} runs short of ${low.map(k=>esc(ITEMS[k]?ITEMS[k].name:k)).join(', ')} within 2 hours`,'uxgo','holdings:C:'+c.id+':status','Look'])}catch(e){}}
  return A}
function uxGoal(P){const D=myDepots(P),L=lairsOf(P);
  if(!D.length&&!L.length&&typeof coFunded==='function'&&!coFunded(P))return['Set up your company: a name, a look and the money to start','uxgo','identity:profile','Profile'];
  if(!D.length&&!L.length)return['Build a Lair: carry a Depot Frame and 6 Alloy Plate to a large asteroid in a system with no station','',null,''];
  if(!D.length)return['Upgrade your Lair to a Depot: it opens a market, crews and a store','uxgo','holdings:L:'+L[0].id+':status','Your Lair'];
  if(!D.some(R=>(R.crew||[]).length))return['Hire your first crew: miners fill the store while you fly','uxgo','holdings:D:'+D[0].sid+':crews','Crews'];
  if(!D.some(R=>R.pst))return['Upgrade a Depot to a Station: it holds the system and grows buildings','uxgo','holdings:D:'+D[0].sid+':status','Status'];
  if(typeof declOK==='function'&&declOK(P))return['Declare a faction and contend for the galaxy','declare','','Declare'];
  const S5=D.find(R=>R.pst&&(R.bld||[]).length<5);if(S5)return[`Grow ${esc(S5.name)} to level 5: one building per level`,'uxgo','holdings:D:'+S5.sid+':status','Buildings'];
  return['Hold more systems: every Station you own is a seat at the table','',null,'']}
// ---- Overview · Summary
function uxOverview(P){const D=myDepots(P),B=uxBases(P),u=coUpkeep(P),net=D.reduce((a,R)=>a+uxHourNet(R),0),crews=D.reduce((a,R)=>a+(R.crew||[]).length,0),A=uxAlerts(P),G=uxGoal(P);
  const tile=(k,v,s,col)=>`<div class="uxtile"><span class="lab" style="margin:0">${k}</span><b class="mono"${col?` style="color:${col}"`:''}>${v}</b>${s?`<span class="note" style="margin:0">${s}</span>`:''}</div>`;
  let h=`<div class="uxtiles">${tile('Treasury',fmt(P.credits)+' cr','',"#f0b24a")}${tile('Last hour',(net>0?'+':'')+fmt(net)+' cr','across your bases',net<0?'var(--danger)':'')}${tile('Upkeep',u?'−'+fmt(u)+'/h':'none',crews?`${crews} crew wage${crews===1?'':'s'}`:'no crews')}${tile('Bases',String(B.length),[D.filter(R=>R.pst).length&&`${D.filter(R=>R.pst).length} station`,D.filter(R=>!R.pst).length&&`${D.filter(R=>!R.pst).length} depot`,lairsOf(P).length&&`${lairsOf(P).length} lair`,uxCols(P).length&&`${uxCols(P).length} colon${uxCols(P).length===1?'y':'ies'}`].filter(Boolean).join(' · ')||'none yet')}</div>`;
  h+=`<div class="lab" style="margin-top:14px">Needs you${A.length?` · ${A.length}`:''}</div>`;
  h+=A.length?A.map(([c,t,act,arg,btn])=>`<div class="coalert"><span class="cdot" style="background:${c}"></span><span style="flex:1">${t}</span><button class="btn sm" type="button" data-co="${act}" data-arg="${esc(arg)}">${btn}</button></div>`).join(''):'<div class="note" style="margin:4px 0 0">Nothing right now.</div>';
  h+=`<div class="uxgoal"><span class="lab" style="margin:0">Next goal</span><span style="flex:1">${G[0]}</span>${G[1]?`<button class="btn sm pri" type="button" data-co="${G[1]}" data-arg="${esc(G[2]||'')}">${G[3]}</button>`:''}</div>`;
  h+=`<div class="uxcols"><div><div class="lab">Your bases</div>`;
  if(!B.length)h+='<div class="empty">No bases yet.</div>';
  for(const b of B){let lv='',st=['var(--ok,#7ad9a7)','fine'];
    if(b.C){lv=`${esc(coStage(b.C))} · ${coPop(b.C)}`;st=['#7ad9a7',esc(PLANETS[b.C.sid].name||DEF[b.C.sid].name)]}
    else if(b.L){lv=`Lair · level ${b.L.lvl||1}`;st=Object.keys(b.L.seen||{}).some(f=>b.L.seen[f])?['var(--danger)','found']:['var(--dim)','hidden']}
    else{const R=b.R,t=coThreat(R);lv=`${b.kind} · level ${R.pst?staLvl(R):depLvl(R)}`;st=t?['var(--danger)',t.hurt?'damaged':'under threat']:[uxHourNet(R)<0?'#f0b24a':'var(--ok,#7ad9a7)',`${uxHourNet(R)>0?'+':''}${fmt(uxHourNet(R))} cr/h`]}
    h+=`<button class="corow uxbrow" type="button" data-co="uxgo" data-arg="holdings:${b.key}">${b.C?'<svg width="20" height="20" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="11" fill="none" stroke="#5a647c" stroke-width="2"/></svg>':coIco(b.L?GI_SH.con:b.R.pst?'15,2 27,9 27,21 15,28 3,21 3,9':GI_SH.comp,'#5a647c')}<span style="min-width:0"><b>${esc(uxBaseName(b))}</b><br><span class="note" style="margin:0">${lv}</span></span><span class="cost" style="color:${st[0]}">${coStat(st[0],st[1])}</span></button>`}
  h+=`</div><div>`;
  const U=(S.upgLog||[]).slice(-4).reverse();if(U.length){h+=`<div class="lab">Upgrades across the galaxy</div>`;for(const x of U){const I=ITEMS[x.gid];h+=`<div class="coln"><span style="flex:1">${I?esc(I.name):'A new part'} <span class="mass">grade ${x.g} · ${esc(x.m&&MAKERS&&MAKERS[x.m]?MAKERS[x.m].name:x.m||'')}</span></span><span class="mono note" style="margin:0">${fmtT(Math.max(0,S.T-x.T))} ago</span></div>`}}
  const E=[];for(const R of D)for(const e of(R.eco||[]).slice(-6))E.push({R,e});E.sort((a,b)=>b.e.t-a.e.t);
  h+=`<div class="lab"${U.length?' style="margin-top:12px"':''}>Recent at your bases</div>`;
  h+=E.length?E.slice(0,7).map(({R,e})=>`<div class="coln"><span style="flex:1;min-width:0">${esc(e.w)} <span class="mass">${esc(R.name)}</span></span><span class="mono note" style="margin:0">${fmtT(Math.max(0,S.T-e.t))}</span><span class="mono" style="width:64px;text-align:right;color:${e.n<0?'var(--danger)':'inherit'}">${e.n>0?'+':''}${fmt(e.n)}</span></div>`).join(''):'<div class="note">Nothing yet.</div>';
  return h+`</div></div>`}
// ---- Holdings: the list (the existing one), then the picked base in views
function uxHoldList(P){const keep=coSel;let h=holdingsHtml(P);if(keep&&keep.startsWith('C:')){coSel=keep;
    // (user, 25 Nov 2026: "on the holdings screen I can't unselect the first choice") the base list below drew its first row as picked
    h=h.replace(/<button class="corow on"/g,'<button class="corow"').replace(/stroke="#f0b24a"/g,'stroke="#5a647c"')}const i=h.indexOf('<div class="codet">');if(i>=0)h=h.slice(0,i);
  h=h.replace('<div class="cowrap">','<div class="cowrap uxhold">');h=h.replace(/<div class="coviews"><span style="flex:1"><\/span><button class="cov" type="button" data-co="cofull" data-arg="holdings">Full view<\/button><\/div>/,'');
  const C=uxCols(P);if(C.length){h=h.replace(/<div class="empty">No bases yet\.[^<]*<\/div>/,'');const rows=C.map(c=>{const on=coSel==='C:'+c.id;return`<button class="corow${on?' on':''}" type="button" data-co="cosel" data-arg="C:${c.id}"><svg width="20" height="20" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="11" fill="none" stroke="${on?'#f0b24a':'#5a647c'}" stroke-width="2"/></svg><span><b>${esc(c.name)}</b><br><span class="note" style="margin:0">Colony · ${esc(coStage(c))} · ${coPop(c)}</span></span><span></span><span class="cost" style="color:#7ad9a7"><span class="cdot" style="background:#7ad9a7"></span>${esc(PLANETS[c.sid].name||DEF[c.sid].name)}</span></button>`}).join('');
    const j=h.indexOf('<div class="cofoot">');h=j>=0?h.slice(0,j)+rows+h.slice(j):h+rows}
  return h}
function uxHSubs(b){if(b.C||b.L)return[['status','Status'],['store',b.L?'Stash':'Store']];return[['status','Status & buildings'],['modules','Modules'],['market','Market & fees'],['crews','Crews & guards'],['store','Store']]}
function uxHolding(P){const B=uxBases(P);if(!coSel||!B.some(b=>b.key===coSel))coSel=B.length?B[0].key:null;
  let h=uxHoldList(P);const b=B.find(x=>x.key===coSel);
  h+=`<div class="codet">${b?uxBaseView(P,b,false):'<div class="note">Pick a base.</div>'}</div></div>`;return h}
function uxBaseView(P,b,dock){const V=dock&&b.R?[...uxHSubs(b),['post','Post a job']]:uxHSubs(b);if(!V.some(v=>v[0]===coHSub))coHSub='status';const s=coHSub;
  let h=dock?'':`<div class="lab">${b.kind}</div><div class="ldname"><b>${esc(uxBaseName(b))}</b></div>`;h+=uxStrip(V,s,'hsub');
  if(b.C){if(s==='store')return h+uxStoreHtml(b.C.store,'colony');return h+coHtml(b.C,P)}
  if(b.L){if(s==='store')return h+uxStoreHtml(b.L.stash,'stash',lairStash(b.L));return h+coDetail(P,b)}
  const R=b.R;
  if(s==='status'){let d=coDetail(P,b);try{d=d.replace(feeHtml(R),'')}catch(e){}d=d.replace(/<div class="act" style="margin-top:16px"><button class="btn sm" type="button" data-co="tab" data-arg="economy">[\s\S]*$/,'');
    d=d.replace(/^<div class="lab">[^<]*<\/div><div class="ldname"><b>[^<]*<\/b><\/div>/,'');return h+d}
  if(s==='modules'){const here=P.docked==='station'&&P.sector===R.sid;let w=worksHtml(dockCtx(),P,[R.stock,P.vault||{},P.cargo],R);
    if(!dock)w=w.replace(/data-act="dev" data-arg="([a-z]+)"( disabled)?/g,(m,k,dis)=>`data-co="uxdev" data-arg="${R.sid}:${k}"${dis||!here?' disabled':''}`);
    return h+(dock||here?'':`<div class="note" style="margin:0 0 8px;color:#f0b24a">Dock at ${esc(R.name)} to build modules (Station → Manage).</div>`)+w}
  if(s==='market')return h+uxMarket(P,R,dock);
  if(s==='crews')return h+uxCrews(P,R);
  if(s==='store')return h+uxStoreHtml(R.stock,'store');
  if(s==='post'&&dock)return h+djHtml(dockCtx(),P,R);
  return h}
function uxStoreHtml(st,what,cap){st=st||{};const L=Object.keys(st).filter(k=>st[k]>0&&ITEMS[k]).sort((a,b)=>st[b]*mass(b)-st[a]*mass(a));
  let h=`<div class="note" style="margin:0 0 8px">${invMass(st)} t${cap?` of ${cap} t`:''} in the ${what} · ${L.length} kind${L.length===1?'':'s'} of goods</div>`;
  return h+(L.length?L.map(k=>`<div class="coln">${gIcon(k,14)}<span style="flex:1">${esc(ITEMS[k].name)}</span><span class="mono">${fmt(st[k])}</span><span class="mono mass" style="width:72px;text-align:right;margin:0">${fmt(st[k]*mass(k))} t</span></div>`).join(''):'<div class="empty">Empty.</div>')}
// ---- Market & fees: a filtered list (it grew far too long to show every good)
function uxMkKeys(R){return ITEM_ORDER.filter(k=>ITEMS[k]&&!ITEMS[k].cash&&k!=='beacon'&&!String(k).startsWith('bc_')&&!MUNITIONS.has(k))}
function uxMkMode(R,k){return R.sell&&k in R.sell?'sell':R.buy&&k in R.buy?'buy':'off'}
function uxMkMatch(R,k){const m=uxMkMode(R,k),n=R.stock[k]||0,q=uxMk.q.trim().toLowerCase();
  if(q&&!ITEMS[k].name.toLowerCase().includes(q))return false;if(uxMk.kind!=='all'&&uxKind(k)!==uxMk.kind)return false;
  if(uxMk.mode==='trading')return m!=='off';if(uxMk.mode==='buying')return m==='buy';if(uxMk.mode==='selling')return m==='sell';if(uxMk.mode==='store')return n>0;
  return q||uxMk.kind!=='all'?true:(n>0||m!=='off'||TRADE_ITEMS.includes(k))}
function uxMkRows(R){const all=uxMkKeys(R),L=all.filter(k=>uxMkMatch(R,k)).slice(0,200);let h='';
  for(const[g,gn]of UX_KINDS.slice(1)){const G=L.filter(k=>uxKind(k)===g);if(!G.length)continue;h+=`<div class="lab uxgrp">${gn} · ${G.length}</div>`;
    for(const k of G){const m=uxMkMode(R,k),n=R.stock[k]||0,v=m==='sell'?R.sell[k]:m==='buy'?R.buy[k]:0,step=Math.max(1,Math.round(Math.max(10,v)/10));
      h+=`<div class="coln uxmk">${gIcon(k,14)}<span style="flex:1;min-width:0">${esc(ITEMS[k].name)} <span class="mass">${n} in store</span><br><span class="note" style="margin:0">${m==='sell'?`selling, keeping ${v}`:m==='buy'?`buying up to ${v}`:'not traded'}</span></span>`+
        (m!=='off'?`<span class="cotri"><button type="button" data-co="mkset" data-arg="${R.sid}:${k}:${m}:${Math.max(0,v-step)}" aria-label="Less">−${step}</button><button type="button" data-co="mkset" data-arg="${R.sid}:${k}:${m}:${v+step}" aria-label="More">+${step}</button></span>`:'')+
        `<span class="cotri"><button class="${m==='sell'?'on':''}" type="button" data-co="mkset" data-arg="${R.sid}:${k}:sell:${m==='sell'?v:Math.floor(n/4)}">Sell</button><button class="${m==='buy'?'on':''}" type="button" data-co="mkset" data-arg="${R.sid}:${k}:buy:${m==='buy'?v:Math.max(20,n+20)}">Buy</button><button class="${m==='off'?'on':''}" type="button" data-co="mkset" data-arg="${R.sid}:${k}:off:0">Off</button></span></div>`}}
  const tot=all.filter(k=>uxMkMatch(R,k)).length;
  return`<div class="note" style="margin:6px 0">Showing ${Math.min(200,tot)} of ${all.length} goods${tot>200?' (narrow the search to see the rest)':''}${uxMk.q||uxMk.kind!=='all'||uxMk.mode!=='trading'?` · <button class="cov" type="button" data-co="uxmk" data-arg="clear">Clear filters</button>`:''}</div>`+(h||`<div class="empty">${uxMk.mode==='trading'&&!uxMk.q&&uxMk.kind==='all'?'Nothing is traded here yet: pick All goods or In store, then Sell or Buy.':'No goods match.'}</div>`)}
function uxMarket(P,R,dock){const tr=uxMkKeys(R).filter(k=>uxMkMode(R,k)!=='off').length;
  let h=`<div class="note" style="margin:0 0 8px">${tr} good${tr===1?'':'s'} traded. Sell keeps the amount shown and sells the rest to visiting traders and your haulers; Buy takes deliveries up to the amount shown.${dock?' <button class="cov" type="button" data-act="tab" data-arg="storage">Move goods between your hold and the store ›</button>':''}</div>`;
  h+=`<div class="uxfilt"><input id="uxMkQ" type="search" placeholder="Search goods…" value="${esc(uxMk.q)}" aria-label="Search goods" autocomplete="off"></div>`;
  h+=`<div class="coviews uxchips">${UX_MODES.map(([k,n])=>`<button class="cov${uxMk.mode===k?' on':''}" type="button" data-co="uxmk" data-arg="mode:${k}">${n}</button>`).join('')}</div>`;
  h+=`<div class="coviews uxchips">${UX_KINDS.map(([k,n])=>`<button class="cov${uxMk.kind===k?' on':''}" type="button" data-co="uxmk" data-arg="kind:${k}">${n}</button>`).join('')}</div>`;
  h+=`<div id="uxMkList" data-sid="${R.sid}">${uxMkRows(R)}</div>`;
  try{h+=feeHtml(R)}catch(e){}return h}
// ---- Crews & guards at one base
function uxCrews(P,R){const C=R.crew||[],t=coThreat(R),dv=devOf(R),g=C.filter(c=>c.job==='guard').length;
  let h=`<div class="note" style="margin:0 0 8px">${C.length} of ${crewCap(R)} berths · −${fmt(C.length*DEP.wage)} cr an hour · each crew also burns an Alloy Plate of running costs</div>`;
  h+=t?`<div class="coalert"><span class="cdot" style="background:var(--danger)"></span><span style="flex:1">${t.hurt?'Its hull is down':`A ${esc(sideName(t.att))} strike ${t.stage==='inbound'?'is on its way':'is attacking'}`}</span><button class="btn sm" type="button" data-co="hgguard" data-arg="${R.sid}">Send a guard</button></div>`:'';
  h+=coKV([['Defences',`guns level ${dv.def||0} · armour level ${dv.armor||0} · hull ${Math.round(R.hull/R.hMax*100)}%`],['Guards',g?`${g} crew guarding (+${Math.round(g*DEP.guardK*100)}% to the guns)`:'none: set a crew to Guard, or post a guard job']]);
  // the base's own miners (its roster: they come with the base, draw no wages, and are rebuilt from the store when lost)
  try{const ro=typeof mrRoster==='function'&&mrRoster('S.'+R.sid);if(ro&&ro.m.length)h+=`<div class="lab" style="margin-top:12px">Base miners · ${ro.m.length} · no wages</div>`+ro.m.map(m=>`<div class="coln"><span style="flex:1">${esc(CLASSES[m.c]?CLASSES[m.c].name:m.c)}${m.free?' <span class="mass">came with the base</span>':''}</span>${coStat(m.live?'#7ad9a7':'var(--dim)',m.live?'out mining':'docked')}</div>`).join('')+`<div class="lab" style="margin-top:12px">Hired crews</div>`}catch(e){}
  for(const c of C){const w=c.laid&&c.job!=='run'?['var(--danger)','laid up']:[c.job==='idle'?'var(--dim)':c.job==='run'?'#b07cff':'#7ad9a7',JB_WORD[c.job]||c.job];
    h+=`<div class="uxcrew"><div style="display:flex;gap:8px;align-items:center"><b style="flex:1">${esc(c.name)}</b>${coStat(w[0],w[1])}</div><div class="note" style="margin:2px 0 6px">${esc(CLASSES[c.cls].name)} · −${fmt(DEP.wage)} cr/h</div><div class="coopts">${['mine','haul','guard','idle'].map(j=>`<button class="${c.job===j?'on':''}" type="button" data-co="crewjob" data-arg="${R.sid}:${c.id}:${j}" ${j==='mine'&&!DEP.mine[c.cls]||j==='haul'&&!DEP.haul[c.cls]||c.job==='run'?'disabled':''}>${JB_WORD[j]}</button>`).join('')}<button type="button" data-co="crewfire" data-arg="${R.sid}:${c.id}">Let go</button></div></div>`}
  if(!C.length)h+='<div class="empty">No crews here yet.</div>';
  // (user, 25 Nov 2026: "Hire crew isn't going anywhere") hiring happens right here: one row per hull, its price and a Hire button
  h+=`<div class="lab" style="margin-top:14px">Hire a crew here</div>`;
  if(C.length>=crewCap(R))h+='<div class="note">Berths full: build the Hangar module, or let a crew go.</div>';
  else h+=`<div class="note" style="margin:2px 0 6px">The hull is paid from your credits; wages come from the treasury.</div>`+CREW_HULLS.map(x=>{const ok=hullRatingOK(P,x),pr=Math.max(800,hullPrice(x));return`<div class="coln"><span style="flex:1">${esc(CLASSES[x].name)} <span class="mass">${DEP.mine[x]?'mines':''}${DEP.mine[x]&&DEP.haul[x]?' · ':''}${DEP.haul[x]?'hauls':''}${!DEP.mine[x]&&!DEP.haul[x]?'guards':''}${ok?'':` · needs ${esc(hullNeed(P,x))}`}</span></span><button class="btn sm" type="button" data-co="crewhire" data-arg="${R.sid}:${x}" ${ok&&P.credits>=pr?'':'disabled'}>Hire · ${fmt(pr)} cr</button></div>`}).join('');
  return h}
// ---- the frame: five sections and a strip of views
function uxStyle(){if($('uxCss'))return;const s=document.createElement('style');s.id='uxCss';s.textContent=`
.uxsub{margin:0 0 10px}.uxtiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.uxtile{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border:1px solid var(--line);background:var(--sheet-2,#141b2b)}.uxtile b{font-size:18px}
.uxgoal{display:flex;gap:10px;align-items:center;margin:12px 0 0;padding:10px 12px;border:1px solid #f0b24a55;background:#f0b24a0d}
.uxcols{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:14px}.uxfilt input{width:100%;box-sizing:border-box;background:var(--sheet-2,#141b2b);color:var(--ivory,#ece4cf);border:1px solid var(--line-hi);font:inherit;font-size:13px;padding:6px 8px}
.uxchips{margin:6px 0 0;flex-wrap:wrap}.uxgrp{margin-top:10px}.uxmk .cotri{flex:none}.uxcrew{padding:8px 0;border-bottom:1px solid var(--line)}
#coTabs .uxsec{position:relative}
.uxsub{gap:16px;row-gap:2px}.uxchips{gap:6px;padding:0 0 4px}.uxchips .cov{border:1px solid var(--line);padding:3px 9px;font-size:11.5px}.uxchips .cov.on{border-color:#f0b24a;color:#f0b24a}
@media (min-width:900px){.cowrap.uxhold{grid-template-columns:minmax(300px,370px) minmax(0,1fr)}}.uxbrow{grid-template-columns:24px minmax(0,1fr) auto!important}`;document.head.appendChild(s)}
{const o=renderCompany;renderCompany=function(){if(!uxOn())return o.apply(this,arguments);const el=$('company');if(!el||el.hidden)return o.apply(this,arguments);
  const P=S.player,act=document.activeElement,qf=act&&act.id==='uxMkQ'?[act.selectionStart,act.selectionEnd]:null;
  if(coUxTab===null&&!coSec&&coTab==='holdings')coSec='overview';else if(coUxTab===null||coTab!==coUxTab){const m=UX_TAB2SEC[coTab];if(m){coSec=m[0];if(m[1])coSub[coSec]=m[1]}else if(!coSec)coSec='overview'}
  if(!coSec)coSec='overview';
  coTab=uxTabFor(coSec);coUxTab=coTab;const keep=coSel,r=o.apply(this,arguments);if(keep&&String(keep).startsWith('C:'))coSel=keep;
  try{uxStyle();const B=$('coBody'),V=uxSubs(coSec,P);
    $('coTabs').innerHTML=UX_SECS.map(([k,n])=>`<button class="tab uxsec" type="button" role="tab" data-co="sec" data-arg="${k}" aria-selected="${coSec===k}">${n}</button>`).join('');
    if(!coFull[coTab]){if(coSec==='overview'&&coSub.overview==='summary')B.innerHTML=uxOverview(P);else if(coSec==='holdings')B.innerHTML=uxHolding(P)}
    if(V)B.insertAdjacentHTML('afterbegin',uxStrip(V,coSub[coSec],'ssub'));
    if(qf){const q=$('uxMkQ');if(q){q.focus();try{q.setSelectionRange(qf[0],qf[1])}catch(e){}}}}catch(e){console.error(e)}
  return r}}
function uxGo(arg){const[sec,...rest]=String(arg).split(':');coSec=sec;if(sec==='holdings'){if(rest.length>=2)coSel=rest[0]+':'+rest[1];if(rest[2])coHSub=rest[2]}else if(rest[0])coSub[sec]=rest[0];coTab=uxTabFor(coSec);coUxTab=coTab}
{const o=coClick;coClick=function(act,arg){
  if(['sec','ssub','hsub','uxgo','uxmk','uxhire'].includes(act))coErr='';
  if(act==='sec'){uxGo(arg);renderCompany();return}
  if(act==='ssub'){coSub[coSec]=arg;coTab=uxTabFor(coSec);coUxTab=coTab;renderCompany();return}
  if(act==='hsub'){coHSub=arg;renderCompany();return}
  if(act==='uxgo'){uxGo(arg);const el=$('company');if(el&&el.hidden){el.hidden=false;if($('map'))$('map').hidden=true}renderCompany();return}
  if(act==='uxmk'){if(arg==='clear'){uxMk.q='';uxMk.kind='all';uxMk.mode='trading'}else{const[k,v]=String(arg).split(':');uxMk[k]=v}renderCompany();return}
  if(act==='uxhire'){coHire=arg;coPk.crews='hire';coV.crews='all';uxGo('jobs:crews');const el=$('company');if(el&&el.hidden){el.hidden=false;if($('map'))$('map').hidden=true}renderCompany();return}
  if(act==='uxdev'){const[sid,k]=String(arg).split(':'),P=S.player;if(!(P.docked==='station'&&P.sector===sid)){coErr='Dock at that base to build modules.';renderCompany();return}
    if(NET.cl){netSend({t:'act',act:'dev',arg:k});coErr='Working…';renderCompany();return}dockAction('dev',k);coErr=dockErr;renderCompany();return}
  if(act==='tab'&&uxOn()){const m=UX_TAB2SEC[arg];if(m){if(arg==='economy'&&coSel&&coSel.startsWith('D:')){coSec='holdings';coHSub='market';coTab='holdings';coUxTab=coTab;renderCompany();return}
      if(arg==='crews'){coSec='jobs';coSub.jobs='crews';coTab='crews';coUxTab=coTab;renderCompany();return}}}
  return o.apply(this,arguments)}}
// typing in the market search redraws only the list, so the box keeps its focus (in the Company screen and the dock)
document.addEventListener('input',e=>{if(!e.target||e.target.id!=='uxMkQ')return;uxMk.q=e.target.value;const L=$('uxMkList'),R=L&&S&&S.stations[L.dataset.sid];if(R)L.innerHTML=uxMkRows(R)});
document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='uxMkQ'&&e.key!=='Escape')e.stopPropagation()},true);
// ---- the dock at your own base: Works, Jobs and Company become Manage
function dockTabsX(tabs,c,P){if(!uxOn()||S.training||!c||!c.ownBase||c.haven)return;const R=S.stations[P.sector];if(!R||R.owner!=='player')return;
  for(let i=tabs.length-1;i>=0;i--)if(['works','bjobs','bco'].includes(tabs[i][0]))tabs.splice(i,1);tabs.push(['manage','Manage']);
  if(dockTab==='works'){dockTab='manage';coHSub='modules'}else if(dockTab==='bjobs'){dockTab='manage';coHSub='post'}}
{RDOCK_H.on(null,o=>function(){const act=document.activeElement,qf=act&&act.id==='uxMkQ';const r=o.apply(this,arguments);
  try{if(dockTab==='manage'&&uxOn()){const P=S.player,R=S.stations[P.sector];if(R){uxStyle();const b={key:'D:'+R.sid,R,kind:R.pst?'Station':'Depot'};
      $('dBody').innerHTML=`<div id="dcoBody"><div style="display:flex;gap:8px;align-items:center;margin:0 0 8px"><span class="note" style="margin:0;flex:1">${esc(R.name)} · ${b.kind} · level ${R.pst?staLvl(R)+' of 5':depLvl(R)+' of 3'} · store ${invMass(R.stock)} t · ${(R.crew||[]).length}/${crewCap(R)} crews${R.grace>S.T?` · <span style="color:#7ad9a7">safe from strikes for ${fmtT(R.grace-S.T)}</span>`:''}</span>${(R.pid||'me')===pkeyOf(P)?`<button class="btn sm" type="button" data-co="uxgo" data-arg="overview:summary">Company screen ›</button>`:''}</div>${uxBaseView(P,b,true)}</div>`;
      if(qf){const q=$('uxMkQ');if(q){q.focus();const n=q.value.length;try{q.setSelectionRange(n,n)}catch(e){}}}}}}catch(e){console.error(e)}return r},'481_coux');}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='tab'&&(arg==='works'||arg==='bjobs')&&uxOn()){const c=dockCtx();if(c&&c.ownBase&&!c.haven){coHSub=arg==='works'?'modules':'post';dockTab='manage';dockErr='';renderDock();return}}return o.apply(this,arguments)},'481_coux');}
// the dock's Manage view keeps its sub-view on redraw; a Hire button there goes to the Company screen's hire form
// ---- (user, 25 Nov 2026: "In the station menu next to allegiance make a Company tab. This is where you setup your first
// company") the dock's own Company tab, at every station, beside Allegiance: setting up your company (name, logo, base design,
// colour, fees, the treasury deposit) and, once it is set up, the profile and a way into the Company screen
{const i=DOCK_TOP.findIndex(g=>g[0]==='allegiance');DOCK_TOP.splice(i<0?DOCK_TOP.length:i+1,0,['company','Company',['dcomp']])}
{const o=dockTabsX;dockTabsX=function(tabs,c,P){if(S&&!S.unb&&(!S.training||S.training.by)&&!tabs.some(t=>t[0]==='dcomp'))tabs.push(['dcomp','Company']);return o.apply(this,arguments)}}
function dcompHtml(P){const ok=typeof coFunded==='function'&&coFunded(P),C=P.co||{},D=myDepots(P),L=lairsOf(P);
  let h=ok?`<div class="uxgoal" style="margin:0 0 14px"><span style="flex:1"><b>${esc(coName(P))}</b> · treasury <b class="mono">${fmt(S.econ.treasury[C.w]||0)} cr</b> · ${D.length+L.length} base${D.length+L.length===1?'':'s'}</span><button class="btn sm pri" type="button" data-co="uxgo" data-arg="overview:summary">Open the Company screen ›</button></div><div class="lab" style="margin:0 0 6px">Profile</div>`
    :`<div class="h3" style="margin:0 0 6px">Set up your company</div><p class="note" style="margin:0 0 12px">A company builds Depots and Stations, hires crews, posts jobs and runs its own brand. Pick its name, logo, base design, colour and fees below, then open it with a ${fmt(COP.deposit)} cr deposit into its treasury${P.credits<COP.deposit?` (you have ${fmt(P.credits)} cr)`:''}. You can change the look and fees later.</p>`;
  return`<div id="dcoBody">${h}${coPrevBox(coFormOf(P))}${coProfHtml(P)}</div>`}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(dockTab==='dcomp'&&S&&!S.unb){const P=S.player;uxStyle();$('dBody').innerHTML=dcompHtml(P);
    const nm=$('coNm');if(nm)nm.addEventListener('input',ev=>{coFormOf(P).name=ev.target.value});const hu=$('coHue');if(hu){hu.addEventListener('change',ev=>{coFormOf(P).hue=+ev.target.value;hu.blur();renderDock()});hu.addEventListener('input',ev=>{const sw=hu.previousElementSibling;if(sw)sw.style.background=coHueCol(+ev.target.value)})}}}catch(e){console.error(e)}return r},'481_coux');}
// Allegiance's "Set up my company" (and the first-hour hint) go to this tab while docked
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='coprof'&&S&&!S.unb&&S.player.docked&&!$('dock').hidden){dockTab='dcomp';dockErr='';renderDock();return}return o.apply(this,arguments)},'481_coux');}
