//@src persist/1088_storyhow.js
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
  ii_dig:P=>[`Find: a Scout under 300 m over a solid world picks up a ruin within 1.5 km ("Ruin found", then a marker on your HUD and map). Each solid world has two Small ruins, sometimes a Large one; an ancient wreck an anomaly scan turns up in space counts too, and a black-market dealer's location chart marks a ruin for you. Dig: come back in a Medium or Heavy Miner (both carry a mining laser; a Light Miner needs one fitted), point your nose at the ruin from within 380 m and hold ${kb('mine')}. A Small ruin takes ${rlTime(RU.sz.S.lt[0])} of beam (${rlTime(RU.sz.S.lt[1])} in a Heavy Miner). The last 20% is the core cut: keep the beam on it (off for over 3 s cracks the core) and don't get hit. Done when it is dug out with the core intact; a cracked core means finding another ruin.`,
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
{const o=stHtml;stHtml=function(P){let h=o.apply(this,arguments);try{const St=stOf(P);
    for(const A of stActs(P)){if(St.acts[A.n])continue;
      for(const s of A.steps){if(St.done[s[0]])continue;const k=`<span>○ ${esc(s[1])}</span>`,i=h.indexOf(k);if(i<0)continue;const j=h.indexOf('</div>',i);if(j<0)continue;
        const x=a2HowHtml(P,s[0]);if(x)h=h.slice(0,j+6)+x+h.slice(j+6)}}}catch(e){console.error(e)}return h}}
// ---- the server runs the survey and the ruin search for every guest's ship
// (each guest's ship in the world being stepped, every half second, from netWorld below)
function a2GuestScan(e,dt){const pid=e.rp,P=S.pilots&&S.pilots[pid];if(!P||P.docked||isMe(pid))return;e.a2T=(e.a2T||0)+dt;if(e.a2T<.5)return;e.a2T=0;
  if(typeof pfIn!=='function'||!pfIn(e))return;if(e.a2Probe)a2ProbeTick(e);runAs(pid,()=>{if(W&&W.player===e){prSurveyTick();ruFindTick();ruEchoTick()}})}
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
// ============================================================ the other acts (Matt, 12 Dec 2026: "Before we push this PR check all the other acts as well")
// How-to lines for every step of Acts I and III to VII, shown the same way as Act II's (what to do, where, and when it counts).
function a2GasWrecks(P){const k=pkeyOf(P);return ruL().filter(s=>s.found&&s.found[k]&&!s.spent&&s.sid&&pfGas(s.sid))}
Object.assign(A2_HOW,{
  i_job:P=>[`Take any delivery or freight job from a station's Jobs tab and deliver it. Counts when the first one pays.`,''],
  i_dist:P=>[`When a distress call goes out (your feed and the map show where), fly into that system within about a minute and a half. Counts as you arrive. Your own call doesn't count.`,''],
  i_scout:P=>[`In a Scout, jump into systems you have never been to. Each new one counts; two are needed.`,`Charted in a Scout so far: ${Math.min(2,stCt(P,'scoutsys'))} of 2.`],
  i_intel:P=>[`Counts the moment you pick the power (you need enough standing with it to dock), or buy the Marker.`,''],
  i_rum:P=>[`Dock at a station or land at a colony, walk to the cantina on foot, then listen in on a table's talk or buy the barkeep a drink. Counts on the first rumour you hear (it goes in your journal's Clues).`,''],
  i_asg:P=>[`On foot, talk to someone who offers work (a fixer, a duty officer, a contact: their name tag says so) and take what they offer. Counts when you take it.`,''],
  i_street:P=>[`Land at a colony, take a hotel room from its dock screen, then go out through the room's door into the street. Counts as you step out.`,''],
  iii_probe:P=>[`In a Scout, fly down into a gas giant and dive under the cloud tops into a band (Upper 0–160 m, Middle 160–330 m, Deep 330–500 m below them), then press ${kb('mine')} to drop a probe. A few seconds later it charts the wells within 2.6 km of where it fell; the first one completes this step.`,
    (()=>{const n=stSvd(P,true);return n?`Gas wells charted: ${n}.`:'No gas wells charted yet.'})()],
  iii_rig:P=>[`Carry a Rig Kit in a Heavy Hauler to a deposit a Scout has surveyed (flown under 600 m over it) or a gas well a Scout's probe has charted. Press ${kb('mine')} within 340 m of a deposit (no need to land), or between the cloud tops and 600 m above a gas well. Counts when the rig is down.`,''],
  iii_haul:P=>[`Dock with your rig once its silo has something in it and move a load from the silo into your hold. Counts on the first load out.`,''],
  iii_gas:P=>[`A station's Jobs tab lists gas jobs for its power. A Prospect job wants probe data from the band it names (probe it, then hand in the survey at that power's station). Rig Build and Gas Delivery are the others. Counts when you hand one in.`,''],
  iii_wreck:P=>[`Wrecks lie in the Middle and Deep bands of gas giants. A Scout's probe in a band reads any wreck within 3 km of it ("found", then a marker). Then cut it like a ruin: a Salvage ship, a corvette with a Salvage Bay, or a Medium or Heavy Miner, nose on the wreck from within 380 m, hold ${kb('mine')}. A Light Miner in the Deep band loses hull to the pressure.`,
    (()=>{const L=a2GasWrecks(P);return L.length?'Wrecks you have found: '+L.map(s=>`${ruName(s)} ${a2RuinWhere(s)}${s.dig>0?` (${Math.floor(s.dig*100)}% cut)`:''}`).join(', ')+'.':'No gas-giant wrecks found yet.'})()],
  iii_board:P=>[`Beside a wreck you have found, press ${kb('mine')} to go aboard on foot, pick up its salvage and carry it out to your ship. Counts when you bring it out.`,''],
  v_dealer:P=>[`Roaming black-market dealers travel between colonies and lawless places, and rumours and leads say where one is. Find them on foot and buy anything from them. Counts on the purchase.`,''],
  iii_courier:P=>[`Take a courier assignment from someone on foot, carry the sealed packet to the person it names, and hand it over in person. Counts on delivery.`,''],
  iv_co:P=>[`Company tab: set up your company. The 100,000 cr deposit becomes the company's treasury. Counts once the company is set up.`,''],
  iv_lair:P=>[`Counts when your first Lair is built.`,''],
  iv_depot:P=>[`Counts as soon as you own a Depot. Its three free Light Miners launch on their own.`,''],
  iv_tabs:P=>{const L=['overview','holdings','jobs','products','identity'].filter(k=>!(stCt(P,'tab:'+k)>0));return[`Open the Company screen and click each of its five tabs once.`,L.length?`Still to open: ${L.map(k=>k[0].toUpperCase()+k.slice(1)).join(', ')}.`:'']},
  iv_post:P=>[`At your Depot, post a job (supply, haul, mine or guard) on its board. Counts when it is posted.`,''],
  iv_crew:P=>[`Hire a crew for one of your Depots (Company screen, or the Depot itself). Counts once a Depot has a crew.`,''],
  iv_corv:P=>[`Fly a corvette with a module in each of its sockets (fit them at a station's yard). Counts while you are flying it, fully fitted.`,''],
  iv_contact:P=>[`Finish assignments for the same contact (someone you meet on foot) until they trust you with bigger jobs: three paid jobs for them. Counts on the third pay-out.`,''],
  iv_stealth:P=>[`Docked at a station, start the Stealth exercise from its boarding exercise. Reach the console and walk back out with nobody able to name you: no witness left awake and no recording left unwiped. Counts when you get out unidentified.`,''],
  iv_door:P=>[`At a station's service door, get in without picking the lock: with enough standing, a pass, a bribe or a uniform. Counts when one of those gets you through.`,''],
  v_decks:P=>[`In a boarding (a run aboard a ship or base), take stairs or a lift to another deck. Counts on arrival.`,''],
  v_safe:P=>[`In a boarding, find a strongroom and crack its safe. Counts when it opens.`,''],
  v_lock:P=>[`When an alarm locks the doors in a boarding, hack a locked door or cut it with the seam cutter, or shut the alarm off. Counts when you are through.`,''],
  v_case:P=>[`Take a case (a mystery) from someone on foot, follow its clues in your journal, name who did it and face them. Counts when the case closes.`,''],
  iv_ownwalk:P=>[`Walk around your own Depot on foot and pick a screen from its quick list. Counts on the first one.`,''],
  iv_board:P=>[`Board a ship or base and take it: send your companies across from a corvette's Troop or Assault Bay, or go with them. Counts when it is taken.`,''],
  v_env:P=>{const L=FAC_IDS.filter(f=>!(stCt(P,'work:'+f)>0));return[`Do any paid job for each of Halcyon, Varkesh and Ostrova (their Jobs boards, duty officers or gas jobs). Each counts once.`,L.length?`Still to work for: ${L.map(f=>FAC(f).short).join(', ')}.`:'']},
  v_tank:P=>[`At The Wrack, pick up a Tankard rumour for the Unbound and see it through. Counts when it is done.`,''],
  v_claim:P=>[`Buy a Control Marker in a power's Market, fly to an outpost and hold the claim until it is yours. Counts when the outpost is claimed.`,''],
  v_bty:P=>[`Take a Bounty or Defend contract from a station's Jobs board and finish it. Counts on the pay-out.`,''],
  v_sta:P=>[`Grow one of your Depots into a Station. Counts as soon as you own a Station.`,''],
  v_choose:P=>[`Declare your own faction or join one (Allegiance), swear to a power or the Unbound, or press Stay a Compact contractor here. Counts on your choice.`,''],
  v_decl:P=>[`Only if you declared your own faction: choose its ships' strength and weakness (Company → Identity → Allegiance), then answer a leader's proposal or demand when one comes. Counts when both are done.`,''],
  v_asg:P=>[`Take an assignment from a power's duty officer or liaison (on foot at its station), finish it, and go back to them to be paid face to face. Counts on that pay-out.`,''],
  v_sab:P=>[`Through a station's service door, reach the target, sabotage it and get back out. Counts when you are out.`,''],
  v_heist:P=>[`Through a station's service door, take a vault, a design or a prototype, and get it out. Counts when you are out with it.`,''],
  v_cell:P=>[`If you are ever caught and held, break out of the cell without paying; or go in through a service door and break a friend out. Counts when someone gets out.`,''],
  v_hsjob:P=>[`Take a heist assignment (a fixer's design, or a contact's schemes), pull it, and deliver what you took to them. Counts when they pay.`,''],
  v_broker:P=>[`Take hidden work from a broker for a client who never gives their name, finish it and get paid. Counts on the pay-out.`,''],
  v_outlaw:P=>[`Take a warrant from a station's Jobs board and bring in that outlaw, dead or alive. Counts when the bounty pays.`,''],
  vi_col:P=>[stSide(P)==='faction'?`Carry a Colony Kit in a Heavy Hauler down to any planet with no colony, solid world or gas giant, come below 3,000 m and press ${kb('mine')} to found a colony from orbit. Counts when it is founded.`:`Deliver supplies to a colony of your side (your power's, or any for the Compact) from its dock screen. Counts on the first delivery.`,''],
  vi_needs:P=>[stSide(P)==='faction'?`Get food and alloy plate into one of your colonies' store. Counts once both are in.`:`Supply your side's colonies three times.`,stSide(P)==='faction'?'':`Supply runs so far: ${Math.min(3,stCt(P,'colsupply'))} of 3.`],
  vi_route:P=>[stSide(P)==='faction'?`On one of your colonies' screens, set a supply route from a source. Counts once a route is set.`:`Land at three different colonies or worlds.`,stSide(P)==='faction'?'':`Worlds landed on: ${Math.min(3,Object.keys(pxG(P).land||{}).length)} of 3.`],
  vi_role:P=>[stSide(P)==='faction'?`When one of your colonies reaches City size, pick its world role. Counts once a role is picked.`:`Help win a fight at a planetary gate: join a planet war's gate fight or take a job for one. Counts on the first.`,''],
  vi_siege:P=>[`When a colony of yours or your side is besieged, help it hold until the siege is lifted. Counts when it holds.`,''],
  vi_lode:P=>[`Only for your own faction: fly a Freehold hull, convert a Bomber to the Lodestar, and break a station's shield with its beam. Counts when a shield breaks.`,''],
  vi_cwar:P=>[`At a colony in a ground war, set down at a drop zone with nothing aboard and press ${kb('mine')} to go in on foot. Take the objectives and the zone is your side's. Counts when it is taken.`,''],
  v_colsab:P=>[`Through a colony's service door, hit its storehouse, power plant, vault or ground defences, and get out. Counts when you are out.`,''],
  vi_secret:P=>[`Learn a boss's secret: from a contact who trusts you, from a copy of their schemes, or from the right rumour. Counts when you learn one.`,''],
  vii_log:P=>[`Large ruins hold Archivist's logs. Carry one to a Freeport Compact station or a Lab world and read it on the dock screen (1,500 cr). Counts when it is decoded.`,''],
  vii_vault:P=>[`A decoded log narrows the Vault to two or three worlds. On each, fly a Scout low over its three echo points in order; the right world's echoes reveal the Vault. Then cut it with a Heavy Miner (only a Heavy Miner can). Counts when it is dug out.`,''],
  vii_cap:P=>[`Build or buy a capital ship at a Station yard, or take command of your side's from its bridge. Counts while you command one.`,''],
  vii_hunt:P=>[`Buy a hunt chart from a black-market dealer, decode its log with a hacker drone of your own (in the journal), follow it to the hidden ship and open its sealed vault on foot. Counts when the vault opens.`,''],
  v_assn:P=>[`Through a station's service door, kill a leader or a CEO on foot and get back out. Counts when you are out.`,''],
  vii_schemes:P=>[`Steal a boss's schemes from an archive (a heist), then sell them to a rival the schemes name. Counts on the sale.`,'']});
// ---- steps that could never count, for anyone or for a guest
//  - a courier's hand-over: the assignments' own dockAction layer (715_assign.js) answers 'wkgive' without passing it on, so the
//    story's 'ok:wkgive' was never raised (as with 'vdbuy'): counted from wkGive itself
{const o=wkGive;wkGive=function(arg){const r=o.apply(this,arguments);try{if(/^✓/.test(r||''))stEv(S.player,'ok:wkgive')}catch(e){}return r}}
//  - commanding a capital ship: the check compared the pilot with whoever's turn it was (curPid), so on the server only the
//    server's own pilot could pass it; a capital a guest commands carries that guest's id as its owner
{const s=ACTS.flatMap(a=>a.steps).find(s=>s[0]==='vii_cap');if(s){const f=s[3];s[3]=P=>{if(f(P))return true;const k=pkeyOf(P);return(S.frigates||[]).some(t=>t&&t.alive!==false&&t.owner&&t.owner===k)}}}
//  - on-foot runs a guest's own screen plays (the stealth exercise, a cell escape, and the boarding moments inside them): their
//    tags were counted on the guest and thrown away; a guest sends them to the server, as 1079_hotelstreet.js does for the street
for(const t of['stclean','cellout','bddeck','bdsafe','bdlock'])if(!STWALK.includes(t))STWALK.push(t);
{const o=stEv;stEv=function(P,tag,n){try{if(NET.cl&&P&&P===S.player&&STWALK.includes(tag)&&!['street','tram','ownqm'].includes(tag))stWalk(tag)}catch(e){}return o.apply(this,arguments)}}
//  - the F key over a planet (core samples, gas probes, Rig Kits, Colony Kits, hidden-market kits) ended on a guest with "Surveys
//    and rigs are run from the host's game", so Act III's probe and rig and Act VI's colony could not be done on the server. A
//    guest's F there goes to the server, which presses it for them (their ship, their hold, their messages); a probe falls and
//    reports for that ship; a rig or colony they set down is theirs.
{const o=prKey;prKey=function(){try{const p=W&&W.player,P=S.player;if(NET.cl&&MP.host&&p&&!W.dead&&!P.docked&&pfIn(p)&&pfSurf(W.sid)&&!(typeof srvPwHere==='function'&&srvPwHere())){netSend({t:'a2key'});return true}}catch(e){console.error(e)}return o.apply(this,arguments)}}
function a2Key(pid){const P=S.pilots&&S.pilots[pid],e=MP.rp&&MP.rp[pid];if(!P||!e||!e.alive||P.docked)return;
  const rigs=new Set((S.rigs||[]).map(R=>R.id)),cols=new Set((S.cols||[]).map(c=>c.id));
  runAs(pid,()=>{if(W.player!==e)return;const q0=W.prProbe;W.prProbe=e.a2Probe||null;let r=false;try{r=prKey()}finally{const q=W.prProbe;e.a2Probe=q&&!q.done?q:null;W.prProbe=q0}
    if(!r)flash('Nothing to do here with that key.')});
  for(const R of S.rigs||[])if(!rigs.has(R.id)&&R.owner==='player'&&!R.pid)R.pid=pid;
  for(const c of S.cols||[])if(!cols.has(c.id)&&c.owner==='player'&&!c.pid)c.pid=pid}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='a2key'&&!NET.cl){const c=MP.cl[L.peer];if(c&&c.ready&&c.pid)try{a2Key(c.pid)}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
function a2ProbeTick(e){const Q=e.a2Probe;if(!Q||Q.done)return;runAs(e.rp,()=>{if(W.player!==e||W.t-Q.t<3)return;const q0=W.prProbe;W.prProbe=Q;try{prProbeTick()}finally{W.prProbe=q0}});if(Q.done)e.a2Probe=null}
//  - the Vault's echo points (Act VII) were read for the host's own Scout only: the server reads them for every guest's Scout,
//    and a guest's own screen leaves them to it
{const o=ruEchoTick;ruEchoTick=function(){if(NET.cl)return;return o.apply(this,arguments)}}
//  - a gas probe never counted for anyone: stSvd (547_story.js) told gas giants by PLANETS[sid].kind, which no planet has (it is
//    .type), so Act III's probe step read 0 forever and Act II's survey step also took gas wells. Told by pfGas now.
stSvd=function(P,gas){return(P.svd||[]).filter(x=>PLANETS[x.sid]&&pfGas(x.sid)===!!gas).length};
