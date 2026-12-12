//@src persist/1088_act2how.js
// ============================================================ Act II's steps say how, and surveys and ruins work on the galaxy server (Matt, 12 Dec 2026)
// "Doesn't say how to survey or when its completed, no info on how to find a ruin, no idea what 'watch who comes for it' is,
// pretty sure we never built trams." Persistent galaxy copy only.
//  1. Every Act II step in the journal now carries a line on how to do it and when it counts, and, where the game knows it, how
//     far along you are (deposits surveyed, ruins you have found and how deep each is dug, artifacts in your hold, the black
//     market's way in and chart, the colonies that have a tram). The unclear steps are reworded.
//  2. On the server every pilot is a guest, and three of the steps could not be done at all there:
//     - surveying (442_planetres.js prSurveyTick) ran only for the host's own ship (it returns on a guest), so a guest's Scout
//       never charted a deposit;
//     - finding a ruin (517_ruins.js ruFindTick) ran on the guest's own screen only: the "found" never reached the server, so
//       the server never let that pilot dig it;
//     - digging (517_ruins.js, the blPilotUpdate wrapper) ran only for the host's own mining laser.
//     The server now runs the survey and the ruin search for every guest's ship (from its place in the server's world, as it
//     already does for first landings), and a guest's mining laser on a found ruin sends the ruin's id with its input (as it
//     sends a rock's id for ore), so the server cuts the ruin for that pilot: progress, the core cut, the finds and the story.
//  3. Trams exist (688_colwalk.js): a colony of City size or bigger has more than one district and a tram between them. The
//     step now says so and names the colonies that have one; if no colony in the galaxy is that big, walking any colony's
//     street (the hotel's "Hit the street") counts instead.
(function(){if(typeof ACTS==='undefined')return;const A2=ACTS.find(a=>a.n===2);if(!A2)return;const st=id=>A2.steps.find(s=>s[0]===id);
  const T={ii_survey:'Survey a solid world from low in a Scout (under 600 m over the ground)',
    ii_dig:'Find a ruin and dig it out with a miner\'s laser, core intact',
    ii_art:'Sell an artifact at a station or freeport market, then see who flies out to collect it',
    ii_tram:'Walk a City-size colony and ride its tram to another district'};
  for(const id in T){const s=st(id);if(s)s[1]=T[id]}
  const tr=st('ii_tram');if(tr)tr[3]=P=>stCt(P,'tram')>=1||(!(S.cols||[]).some(c=>c.stage>=2)&&stCt(P,'street')>=1)})();
// ---- the journal's how-to lines
function a2Hops(sid,P){try{const h=HOP[P.sector]&&HOP[P.sector][sid];return h==null?99:h}catch(e){return 99}}
function a2Jumps(n){return n===0?'here':n>=99?'far':n===1?'1 jump':n+' jumps'}
function a2Near(P,L,n){return L.map(sid=>({sid,h:a2Hops(sid,P)})).sort((a,b)=>a.h-b.h).slice(0,n||2)}
function a2Solid(P){try{return a2Near(P,Object.keys(PLANETS).filter(pfSolid)).map(o=>`${PLANETS[o.sid].name} (${PF_TYPE[PLANETS[o.sid].type]||'world'}, ${a2Jumps(o.h)})`).join(', ')}catch(e){return''}}
function a2Ruins(P){const k=pkeyOf(P);return ruL().filter(s=>s.found&&s.found[k]&&!s.spent&&!s.pool)}
function a2RuinWhere(s){return s.sid?`on ${PLANETS[s.sid]?PLANETS[s.sid].name:DEF[s.sid].name}`:`in space in ${DEF[s.sec]?DEF[s.sec].name:'?'}`}
function a2Arts(P){return Object.keys(P.cargo||{}).filter(k=>/^a_/.test(k)&&(P.cargo[k]||0)>0).map(k=>`${P.cargo[k]>1?P.cargo[k]+' × ':''}${ITEMS[k].name}`)}
function a2Trams(P){return(S.cols||[]).filter(c=>c.stage>=2).map(c=>({c,h:a2Hops(c.sid,P)})).sort((a,b)=>a.h-b.h).slice(0,3)}
// each: [how (always), progress (what the game knows so far, or '')]
const A2_HOW={
  ii_land:P=>[`Fly through a solid world's planetary gate (the big ring by the planet, at 50 to 140 m/s), then come down under 60 m or touch down. Counts at once.`,''],
  ii_survey:P=>[`Take a Scout through a planetary gate to a solid world (not a gas giant) and fly under 600 m over the ground. Each deposit within 1.8 km shows up with a "Survey:" message and a marker on your HUD; the first one completes this step. Fly under 300 m and you find ruins at the same time.`,
    (()=>{const n=stSvd(P,false),w=a2Solid(P);return(n?`Deposits surveyed: ${n}.`:'No deposits surveyed yet.')+(w?` Nearest solid worlds: ${w}.`:'')})()],
  ii_dig:P=>[`Find: a Scout under 300 m over a solid world picks up a ruin within 1.5 km ("Ruin found", then a marker on your HUD and map). Each solid world has two Small ruins, sometimes a Large one; an ancient wreck an anomaly scan turns up in space counts too, and a black-market dealer's location chart marks a ruin for you. Dig: come back in a Medium or Heavy Miner (both carry a mining laser; a Light Miner needs one fitted), point your nose at the ruin from within 380 m and hold ${kb('mine')}. A Small ruin takes 6 minutes of beam (3 in a Heavy Miner). The last 20% is the core cut: keep the beam on it (off for over 3 s cracks the core) and don't get hit. Done when it is dug out with the core intact; a cracked core means finding another ruin.`,
    (()=>{const L=a2Ruins(P);if(!L.length)return'No ruins found yet.';return'Ruins you have found: '+L.map(s=>`${ruName(s)} ${a2RuinWhere(s)}${s.dig>0?` (${Math.floor(s.dig*100)}% dug${s.core==='ok'?'':', core cracked'})`:''}`).join(', ')+'.'})()],
  ii_art:P=>[`Every ruin you dig out holds an artifact (an idol, a glyph tablet, a star-lens…). Sell one in the Market of any station or freeport (not your own). Counts on the sale. The receipt names who will fly out in person to collect it: that power's leader, the nearest maker's CEO, or at Scrapheart Haven the Dread Pirate. Their ship heads for that market; meet it there, or shoot it down and the artifact drops in its wreck.`,
    (()=>{const L=a2Arts(P);return L.length?`In your hold: ${L.join(', ')}.`:'No artifacts in your hold yet: dig out a ruin first.'})()],
  ii_upg:P=>[`Docked at a station: Ship → Upgrades, and buy any maker's system. Counts on the purchase.`,''],
  ii_chart:P=>[`Black markets are in a back room at every colony and freeport (never at a power's station), behind a hidden door you can't see until you learn of it. On foot in a cantina, buy the barkeep's rumour or listen in on the talk until one tells of "the back way in" (it goes in your journal's Clues), or walk past it with an on-foot drone. Then walk through that door and buy any chart from the dealer.`,
    `Way in learned: ${stCt(P,'bmway')>=1?'✓':'not yet'} · chart bought: ${stCt(P,'chart')>=1?'✓':'not yet'}.`],
  ii_walk:P=>[`Land beside a ruin you have found and press ${kb('mine')} to go in on foot. Pick up a find and carry it out to your ship.`,''],
  ii_vendor:P=>[`On foot at a station or colony, walk to the gunsmith or the outfitter (the ☰ button and the kiosks list every place) and buy anything: a weapon, armour, a utility or a drone. Counts on the purchase.`,''],
  ii_tram:P=>{const L=a2Trams(P);return[`Only a colony of City size or bigger has more than one district, with a tram between them. Land there, press Walk around on its dock screen, and use a Tram stop on the plaza (F) to ride to another district. Counts when the tram takes you.`,
    L.length?`Colonies with a tram: ${L.map(o=>`${o.c.name} (${coStage(o.c)}, ${DEF[o.c.sid].name}, ${a2Jumps(o.h)})`).join(', ')}.`:'No colony is City size yet, so walking any colony\'s street counts instead: take a hotel room at a colony and hit the street.']}};
function a2HowHtml(P,id){const f=A2_HOW[id];if(!f)return'';let r;try{r=f(P)}catch(e){return''}
  return`<div class="note st-how" style="margin:0 0 7px 18px;line-height:1.4">${esc(r[0])}${r[1]?`<br><span style="color:#8fd0ff">${esc(r[1])}</span>`:''}</div>`}
{const o=stHtml;stHtml=function(P){let h=o.apply(this,arguments);try{const A=ACTS.find(a=>a.n===2),St=stOf(P);if(!A||St.acts[2])return h;
    for(const s of A.steps){if(St.done[s[0]])continue;const k=`<span>○ ${esc(s[1])}</span>`,i=h.indexOf(k);if(i<0)continue;const j=h.indexOf('</div>',i);if(j<0)continue;
      const x=a2HowHtml(P,s[0]);if(x)h=h.slice(0,j+6)+x+h.slice(j+6)}}catch(e){console.error(e)}return h}}
// ---- the server runs the survey and the ruin search for every guest's ship
// (each guest's ship in the world being stepped, every half second, from netWorld below)
function a2GuestScan(e,dt){const pid=e.rp,P=S.pilots&&S.pilots[pid];if(!P||P.docked||isMe(pid))return;e.a2T=(e.a2T||0)+dt;if(e.a2T<.5)return;e.a2T=0;
  if(typeof pfIn!=='function'||!pfIn(e))return;runAs(pid,()=>{if(W&&W.player===e){prSurveyTick();ruFindTick()}})}
// a guest's own screen leaves the ruin search to the server (its "found" would never reach it, and the message comes from there)
{const o=ruFindTick;ruFindTick=function(){if(NET.cl)return;return o.apply(this,arguments)}}
// ---- a guest's mining laser on a found ruin: the ruin's id goes with the input; the server cuts it for that pilot
{const o=blPilotUpdate;blPilotUpdate=function(p,P,st,sec,dt){try{if(NET.cl&&p){p.ruDig=0;if(loadOn()&&blHull(P.cls)&&mtoolOf(P)==='mlaser'&&(keys.KeyF||mouse.r||touch.mine)){const s=ruTarget(p);
      if(s){p.blHeld=true;p.mining=null;p.ruDig=s.id;const q=ruPos(s);W.beams.push({src:p,x:q.x,y:q.y+(s.sid&&!pfGas(s.sid)?RU.sz[s.sz].r*.25:0),z:q.z,ttl:.06,col:'#c8a8ff',ml:1});return}}}}catch(e){console.error(e)}
  return o.apply(this,arguments)}}
{const o=netSend;netSend=function(m){try{if(m&&m.t==='u'&&NET.cl&&W&&W.player&&W.player.ruDig)m.ru=W.player.ruDig}catch(e){}return o.apply(this,arguments)}}
{const o=netWorld;netWorld=function(dt){o.apply(this,arguments);try{const now=performance.now(),lo=loadOn();
    for(const e of W.ents.slice()){if(!e.rp||!e.alive)continue;try{a2GuestScan(e,dt)}catch(x){console.error(x)}const u=MP.inp[e.rp],P=S.pilots[e.rp];if(!lo||!u||!P||!u.ru||now-u.at>600||P.docked||!blHull(P.cls)||!fitN(P,'mlaser'))continue;
      const s=ruById(u.ru);if(!s||s.spent||!s.found||!s.found[e.rp])continue;
      runAs(e.rp,()=>{const t=ruTarget(e);if(t&&t.id===s.id)ruDig(e,P,s,dt)})}}catch(e){console.error(e)}}}
// ---- buying on-foot gear never reached the story: the vendor's own dockAction layer (709_vendors.js) sits outside the story's
// (547_story.js) and answers 'vdbuy' without passing it on, so 'ok:vdbuy' was never counted, for the host or a guest. Count it
// from the purchase itself.
{const o=vdBuy;vdBuy=function(arg){const r=o.apply(this,arguments);try{if(/^✓/.test(r||''))stEv(S.player,'ok:vdbuy')}catch(e){}return r}}
