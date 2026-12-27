//@src persist/1124_ruinlead.js
// ============================================================ Finding a ruin: Oyelaran's lead, a marked ring, and the step in three parts (Matt, 12 Dec 2026)
// "Still doesn't make sense" (Act II's ruin step: one long paragraph, and the ruin it listed, "Ancient wreck in space in Ember
// Wake", with no word on where it was or what to do) and "I never found it". Persistent galaxy only.
//  1. Oyelaran's lead. From the journal (or the Jobs tab's story box) a pilot asks for a lead: the server names one real,
//     undug Small ruin on the nearest solid world and marks a ring on that world (RLD.r across, its centre at most RLD.off
//     from the ruin, so any pass inside the ring is inside the 1.5 km a Scout reads from), sets the course there, and shows the
//     ring on the HUD. A Scout under 300 m inside the ring finds the ruin (the ordinary search, which the server runs for every
//     guest's ship). Nothing is paid and nothing moves: it only points. One lead at a time; a ruin led to one pilot is not led
//     to another while that lead stands.
//  2. A found wreck in space is marked. The anomaly's hulk becomes an "ancient wreck" site (517_ruins.js anomOpen), placed
//     400 m from the anomaly. Signals then lay past the space edge (fixed by 1070_anomedge.js for signals, not for this site),
//     so Matt's wreck at Ember Wake stands about 5,980 m out, past the 5,940 m edge where every ship is pulled back: it could
//     never be reached. Space sites past the edge now move inside it (as 1070 does for signals), and every found site in space
//     gets a marker and its distance on the HUD in its system (surface sites already had one).
//  3. The ruin step is three numbered parts with live status: find (your lead, or the ruins you've found and where), bring a
//     miner with a mining laser (what you're flying now), dig (minutes of beam for that site, the core cut, how far dug).
const RLD={r:900,off:500,edgePad:400};
function rlKey(P){return pkeyOf(P)}
function rlOf(P){const L=P&&P.ruLead;if(!L)return null;const s=ruById(L.id);if(!s||s.spent){delete P.ruLead;return null}return L}
function rlTaken(id,k){for(const P of allPilots())if(P&&P.ruLead&&String(P.ruLead.id)===String(id)&&pkeyOf(P)!==k)return true;return false}
function rlPick(P){const k=rlKey(P),C=[];for(const s of ruL()){if(s.spent||s.pool||s.hidden||!s.sid||!pfSolid(s.sid)||s.found[k]||!(s.sz==='S'||s.sz==='L'))continue;if(rlTaken(s.id,k))continue;
    C.push({s,h:a2Hops(s.sid,P)+(s.sz==='S'?0:.5)})}C.sort((a,b)=>a.h-b.h);return C[0]?C[0].s:null}
function rlAsk(P){const cur=rlOf(P);if(cur){const s=ruById(cur.id);if(!s.found[rlKey(P)])return`You already have a lead: a ${ruName(s)} on ${PLANETS[s.sid].name}. Fly a Scout under 300 m inside the ring on your HUD there.`}
  const s=rlPick(P);if(!s)return'Oyelaran has no lead for you just now: every ruin he knows of is found or dug.';
  const a=Math.random()*TAU,d=Math.random()*RLD.off;P.ruLead={id:s.id,sid:s.sid,x:Math.round(s.x+Math.cos(a)*d),z:Math.round(s.z+Math.sin(a)*d),r:RLD.r,T:S.T};P.route=s.sid;
  return`✓ Oyelaran's lead: a ${ruName(s)} on ${PLANETS[s.sid].name} (${DEF[s.sid].name}, ${a2Jumps(a2Hops(s.sid,P))}). Course set. Go through ${PLANETS[s.sid].name}'s planetary gate in a Scout and stay under 300 m inside the ring marked on your HUD: the ruin is in it.`}
CO_REMOTE.add('rulead');
{DOCK_ACT.on(['rulead'],o=>function(act,arg){if(act!=='rulead')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}dockErr=rlAsk(S.player);pxDirty=1},'1124_ruinlead');}
{const o=lrPanelAct;lrPanelAct=function(a,arg){const H=LR;if(H&&H.panel==='journal'&&a==='rulead'){dockClick('rulead','');lrPanelDraw();return}return o.apply(this,arguments)}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='rulead'){if(NET.cl){netSend({t:'act',act,arg});return}dockAction(act,arg);try{renderDock()}catch(e){}try{if(typeof flash==='function'&&dockErr&&$('dock').hidden)flash(dockErr)}catch(e){}return}return o.apply(this,arguments)},'1124_ruinlead');}
// ---- space sites past the edge come inside it (the anomaly's hulk at Ember Wake)
function rlEdgeFix(){if(NET.cl||!S||typeof ANOM_EDGE==='undefined')return;for(const s of ruL()){if(s.sid||s.pool||!s.sec||s.spent)continue;const r=hyp(s.x||0,s.y||0,s.z||0),lim=ANOM_EDGE-RLD.edgePad;if(r>lim&&r>0){const k=lim/r;s.x=Math.round(s.x*k);s.y=Math.round((s.y||0)*k);s.z=Math.round(s.z*k)}}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{rlEdgeFix()}catch(e){console.error(e)}return r},'1124_ruinlead');}
// ---- the HUD: the lead's ring on its world, a line in its system, and a marker on every found site in space
function rlRing(c,L,col){if(typeof svjRing==='function'){svjRing(c,L,col);return}}
{const o=drawOverlay;drawOverlay=function(){const r=o.apply(this,arguments);try{const c=octx,p=W&&W.player,P=S&&S.player;if(!c||!p||!P||P.docked||W.dead||W.bridge||LR||(typeof HT!=='undefined'&&HT))return r;
  c.save();c.font='600 12px "JetBrains Mono",monospace';c.textAlign='left';const col='rgba(200,168,255,.95)';let y=VH/2+48;
  const L=rlOf(P),k=pkeyOf(P),s=L&&ruById(L.id);
  if(L&&s&&!s.found[k]&&W.sid===L.sid){if(pfIn(p)&&pfSolid(W.sid)){rlRing(c,L,col);let h=0;try{h=pfH(W.sid,L.x,L.z)}catch(e){}prMark(c,L.x,PF.Y+Math.max(h,0)+160,L.z,col,"Oyelaran's lead: ruin within this ring",11);
      const inR=hyp(p.x-L.x,p.z-L.z)<=L.r;c.fillStyle=col;c.fillText(!isScoutCls(P.cls)?'RUIN LEAD · only a Scout can find it':inR?(pfAgl(p)>RU.findAlt?`RUIN LEAD · go lower: under ${RU.findAlt} m`:'RUIN LEAD · searching…'):`RUIN LEAD · ring ${(hyp(p.x-L.x,p.z-L.z)/1000).toFixed(1)} km`,VW/2+150,y);y+=17}
    else if(!pfIn(p)){c.fillStyle=col;c.fillText(`RUIN LEAD · go down through ${PLANETS[L.sid].name}'s planetary gate`,VW/2+150,y);y+=17}}
  if(!pfIn(p))for(const q of ruL()){if(q.sid||q.pool||q.spent||q.sec!==W.sid||!q.found[k])continue;const d=d3(p,q);prMark(c,q.x,(q.y||0)+RU.sz[q.sz].r+40,q.z,col,`${ruName(q)} · ${(d/1000).toFixed(1)} km${q.dig>0?' · '+Math.floor(q.dig*100)+'%':''}`,11)}
  c.restore()}catch(e){console.error(e)}return r}}
// ---- the journal: the ruin step in three parts
function rlTarget(P){const k=pkeyOf(P),L=ruL().filter(s=>s.found&&s.found[k]&&!s.spent&&!s.pool&&s.sz!=='V');if(!L.length)return null;
  return L.sort((a,b)=>(b.dig||0)-(a.dig||0)||(a.sz==='S'?-1:0)-(b.sz==='S'?-1:0)||a2Hops(a.sid||a.sec,P)-a2Hops(b.sid||b.sec,P))[0]}
function rlMins(s,heavy){const lt=RU.sz[s.sz].lt[heavy?1:0];return Math.round(lt*(1-(s.dig||0))/60)}
function rlWhere(s,P){const sid=s.sid||s.sec,j=a2Jumps(a2Hops(sid,P));if(s.sid)return`on ${PLANETS[s.sid].name} (${DEF[s.sid].name}, ${j}): it's marked on your HUD on that world's surface`;
  return`floating in space in ${DEF[s.sec].name} (${j}): marked on your HUD in that system${s.sz==='A'?'. It is the old hull an anomaly scan of yours turned up':''}`}
function rlDigHtml(P){const k=pkeyOf(P),s=rlTarget(P),L=rlOf(P),ls=L&&ruById(L.id),miner=blHull(P.cls)&&(fitN(P,'mlaser')>0),heavy=P.cls==='dredger';
  const ok='<span style="color:#7fe3a0">✓</span>',no='<span style="color:#f0c850">○</span>',row=(m,t,sub)=>`<div style="margin:3px 0 0">${m} ${t}${sub?`<div style="color:#8fd0ff;margin:1px 0 0 14px">${sub}</div>`:''}</div>`;
  let h='';
  // 1. find
  if(s){const more=ruL().filter(q=>q!==s&&q.found&&q.found[k]&&!q.spent&&!q.pool&&q.sz!=='V').slice(0,3);
    h+=row(ok,`<b>1. Find a ruin.</b> Found: ${esc(ruName(s))} ${esc(rlWhere(s,P))}.`,more.length?esc('Also found: '+more.map(q=>`${ruName(q)} ${rlWhere(q,P)}`).join('; ')+'.'):'')}
  else if(ls&&!ls.found[k])h+=row(no,`<b>1. Find a ruin.</b> Oyelaran's lead: a ${esc(ruName(ls))} on ${esc(PLANETS[ls.sid].name)} (${esc(DEF[ls.sid].name)}, ${esc(a2Jumps(a2Hops(ls.sid,P)))}).`,
    esc(`Fly a Scout through ${PLANETS[ls.sid].name}'s planetary gate and stay under 300 m inside the ring on your HUD. The ruin is somewhere inside it; "Ruin found" pops up as you pass over it.`)+(isScoutCls(P.cls)?'':' <b>Only a Scout can find it.</b>'));
  else h+=row(no,`<b>1. Find a ruin.</b> Ask Oyelaran where to look: he marks a ring on a world where a Scout is sure to find one.`,`<button class="btn sm" type="button" data-act="rulead">Get a lead from Oyelaran</button>`);
  // 2. the miner
  let hold='';if(s){const m=digNeed(s),room=digRoom(P,W&&W.player);hold=` Everything in it comes out into your hold at the end: it needs ${m} t free${miner?` (you have ${room} t free${m>room?': empty your hold or bring a bigger miner':''})`:''}. A Medium Miner holds about ${CLASSES.prospector.cargo} t, a Heavy Miner about ${CLASSES.dredger.cargo} t.`}
  const holdOk=!s||!miner||digNeed(s)<=digRoom(P,W&&W.player);
  // (23 Dec 2026) an old hull in open space takes salvage gear, not a miner (2000_salvage.js)
  if(s&&(!s.sid||svWk(s)&&svCap(P))){const C=svCap(P),m=digNeed(s),rm=digRoom(P,W&&W.player);h+=row(C&&m<=rm?ok:no,`<b>2. Come back in a Salvage ship (or a corvette with a Salvage Bay) with room in the hold.</b>`,esc(`${C?`You're flying a ${CLASSES[P.cls].name}.`:`You're in a ${CLASSES[P.cls]?CLASSES[P.cls].name:P.cls}.`} Everything in it comes out into your hold at the end: it needs ${m} t free${C?` (you have ${rm} t free)`:''}. A Salvage ship holds ${ECX.k.salvor.hold} t.`));
    h+=row(no,`<b>3. Cut it out.</b>`,esc(`Point your nose at it from within 380 m and hold ${kb('mine')}. ${s.dig>0?`It's ${Math.floor(s.dig*100)}% cut: about ${rlTime(rlMins(s,true))} more of beam.`:`It takes about ${rlTime(rlMins(s,true))} of beam.`} The last 20% is the core cut: keep the crosshair in the ring and don't get hit. Done when it's cut out with the core intact${s.core==='ok'?'':'. This one\'s core is cracked: find another'}.`));
    return`<div class="note st-how" style="margin:0 0 8px 18px;line-height:1.4">${h}</div>`}
  h+=row(miner&&holdOk?ok:no,`<b>2. Come back in a miner with a mining laser and room in the hold.</b>`,esc((miner?`You're flying a ${CLASSES[P.cls].name} with a mining laser.`:`You're in a ${CLASSES[P.cls]?CLASSES[P.cls].name:P.cls}. A Medium or Heavy Miner carries a mining laser; a Light Miner needs one fitted.`)+hold));
  // 3. dig
  const how=s?`Point your nose at it from within 380 m and hold ${kb('mine')}. ${s.dig>0?`It's ${Math.floor(s.dig*100)}% dug: about ${rlTime(rlMins(s,false))} more of beam (${rlTime(rlMins(s,true))} in a Heavy Miner).`:`It takes about ${rlTime(rlMins(s,false))} of beam (${rlTime(rlMins(s,true))} in a Heavy Miner).`} The last 20% is the core cut: keep the beam on it (off for over 3 seconds cracks the core) and don't get hit. Done when it's dug out with the core intact${s.core==='ok'?'':'. This one\'s core is cracked: find another ruin'}.`
    :`Point your nose at the ruin from within 380 m and hold ${kb('mine')}: a Small ruin takes ${rlTime(RU.sz.S.lt[0])} of beam (${rlTime(RU.sz.S.lt[1])} in a Heavy Miner). The last 20% is the core cut: keep the beam on and don't get hit.`;
  h+=row(no,`<b>3. Dig it out.</b>`,esc(how)+(s?esc(` Or go in on foot instead: come within about ${(RU.sz[s.sz].r||120)+WKW.reach.space} m slowly and press ${kb('act')} (that loots it but doesn't complete this step).`):''));
  return`<div class="note st-how" style="margin:0 0 8px 18px;line-height:1.4">${h}</div>`}
{const o=a2HowHtml;a2HowHtml=function(P,id){if(id==='ii_dig'){try{return rlDigHtml(P)}catch(e){console.error(e)}}return o.apply(this,arguments)}}
// ---- the galaxy map: a world with your lead says so
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{const P=S.player,L=P&&rlOf(P),el=$('mapSide');if(L&&el&&mapSel===L.sid){const s=ruById(L.id);if(s&&!s.found[pkeyOf(P)])el.insertAdjacentHTML('beforeend',`<div class="note" style="margin:6px 0;color:#c8a8ff">${esc(`Oyelaran's lead: a ${ruName(s)} on ${PLANETS[L.sid].name}. Fly a Scout under 300 m inside the ring marked on your HUD on the surface.`)}</div>`)}}catch(e){}return r}}
// ---- on foot in a wreck in space, on the server: srvStart (936_srvruns.js) checked the site's planet (s.sid), which a site in
// space doesn't have (it has s.sec), so "Come alongside first." refused every ancient wreck. Its one check reads the system.
{const o=srvStart;srvStart=function(c,m){const id=m&&m.k==='wk'&&m.tgt&&m.tgt.ru,s=id!=null&&ruById(id);if(!s||s.sid||!s.sec)return o.apply(this,arguments);
  const oR=ruById;let once=1;ruById=function(q){if(once&&String(q)===String(id)){once=0;return{sid:s.sec}}return oR.apply(this,arguments)};try{return o.apply(this,arguments)}finally{ruById=oR}}}
