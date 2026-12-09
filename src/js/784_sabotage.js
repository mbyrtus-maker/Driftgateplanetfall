// ============================================================ STEP 6 STAGE 2: sabotage (Walk around design, 7 Dec 2026; Opus)
// The user's decisions (PLANETFALL_DESIGN.md, "Walk around step 6: sabotage and heists, the user's decisions"): dock and walk in only;
// you, your drone and co-op pilots, no companies; paid assignments or freelance; heat only if identified; real damage in the
// galaxy with no off-screen battle; a sabotaged store's goods go to the Outer drift; a comms relay blinds its system.
//   THE WAY IN  every station you may walk as a visitor (a power's, a freeport, an Unbound haven, another pilot's Depot or
//             Station; never your own, nor your own power's) has a SERVICE DOOR off its hangar deck or service passage. F there
//             lists the targets this place has and what each does to the galaxy; pick one and you slip through into the
//             restricted rooms: a stealth run (stage 1) on the place's own layout (seeded by the place: the same back rooms each
//             visit), its real garrison at ease, guard tier by the place (a Depot basic; a Station advanced, elite from level 4; a
//             power's capital elite; its home core the best). Stage 5 will put a pass, a bribe, a disguise or a hack on the door.
//   TARGETS   (SAB.t) in the last compartment of the route, renamed for it:
//             reactor  charges (F, then SAB.plant s at the console). Blown: the place goes dark (S.coreDark, as a stormed core).
//             slip     charges, where a shipyard slip is building. Blown: its builds stop for the time.
//             array    a virus (the hacking puzzle a tier up). Uploaded: its guns silent and shield down for the time.
//             store    charges, at a Depot or Station with goods in its store. Blown: SAB.store of every good goes to the
//                      Outer drift (S.drift): nothing is made or destroyed, the ledger stays exact.
//             relay    a virus. Uploaded: the system is blind for its owner for the time: no garrison wing launched there (no
//                      reinforcements), no customs scans in it, and its owner's map shows "comms down" there.
//             Charges blow when you leave or SAB.fuse s after they are set, whichever first; blown while you are still inside, they
//             raise the alarm. A virus works at once and silently.
//   OUT       back through the service door (the way in). What happened is weighed then: identified (stage 1's stlIdent: a witness
//             alive or a recording unwiped) costs heat with the owner (a power's, smHeat) and standing (a power's or the Compact's),
//             more for each kill, a little for each knockout, and marks you a known face there (P.known[owner]; stage 5 makes
//             guards act on it). Unidentified: nothing at all. Go down inside and you are caught: identified, more heat, and
//             (until stage 4 brings the cell) ransomed straight back to your ship for BRD.ransom to the owner.
//   ASSIGNMENTS  a power's duty officer (its enemies' stations, at war) and contacts from tier 2 (any station not their
//             patron's) offer Sabotage: a named station and target, paid from the giver's purse on reporting back in person, as
//             every assignment is. The work is done when that target there is hit, by you.
// Sworn pilots dock only at their own side's, allies' and freeports' stations, so this is a contractor's trade for now (flag).
// UNTUNED: every number in SAB. Graphics hooks for Fable: P.sabDoor {x,z,yaw,room} (the door on the wall); IW_ART.sabFx(H,ev,info)
// on 'set' (charges planted), 'blow', 'virus'.
const SAB={on:true,plant:4,fuse:90,reach:1.8,store:.35,
  t:{reactor:{name:'Reactor',room:'Reactor hall',how:'charges',dur:1800,pay:900,txt:'blow the reactor: the place goes dark'},
     slip:{name:'Shipyard slip',room:'Slip control',how:'charges',dur:2400,pay:700,txt:'wreck slip control: its builds stop'},
     array:{name:'Weapons array',room:'Fire control',how:'virus',dur:1200,pay:500,txt:'upload a virus to fire control: guns silent, shield down'},
     store:{name:'Store',room:'Store vault',how:'charges',dur:0,pay:600,txt:'blow the store: a share of its goods lost to the drift'},
     relay:{name:'Comms relay',room:'Comms relay',how:'virus',dur:1500,pay:500,txt:'upload a virus to the comms relay: the system goes blind for its owner'}},
  order:['reactor','slip','array','store','relay'],
  heat:{ident:25,kill:6,ko:1,caught:20},stand:{ident:8,kill:2,ko:.3,caught:6},
  pay:2600,tierK:[1,1.5,2.2,3.4],reach:3};
// where a run's target stands: the station, or (colony service doors, 8 Dec 2026) the colony
function sabPlace(M){return M.sab.col!=null?coById(M.sab.col):S.stations[M.sab.sid]}
function sabFx(H,ev,info){try{if(typeof IW_ART==='object'&&IW_ART&&IW_ART.sabFx)IW_ART.sabFx(H,ev,info)}catch(e){lrErr(e)}}
// what a place offers to hit
function sabSlip(R){try{return!!drSlip(R)}catch(e){return false}}
function sabStore(R){const st=R.owner==='player'?R.stock:R.store;return st&&invMass(st)>0?st:null}
function sabTargets(R){if(!R||R.kind==='hive'||R.owner==='brood')return[];const L=['reactor'];if(sabSlip(R))L.push('slip');L.push('array');if(R.kind==='depot'&&sabStore(R))L.push('store');L.push('relay');return L}
// may this pilot try it here: not their own base, nor their own power's
function sabMay(R,P){P=P||S.player;if(!R)return'Nothing here to hit.';if(R.owner==='player'&&drRole(R,P)!=='guest')return'Not your own base.';if(P.sworn&&R.owner===P.sworn)return`Not your own side's station: you are sworn to ${sideName(P.sworn)}.`;return''}
function sabTier(R){if(R.kind==='core')return bdHomeCore(R)?3:2;if(R.pst)return staLvl(R)>=4?2:1;return 0}
function sabGar(R){const G=ASB.gar;let v=R.kind==='core'?G.core:R.pst?(G.station[asbStaLvl(R)-1]||G.depot):G.depot;return v*(.4+clamp((R.hull||0)/Math.max(1,R.hMax||1),0,1))}
// ---- the service door, placed on a wall of the service passage (else the hangar deck), clear of doorways and props
{const o=DR_SITE.def.plan;DR_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{if(SAB.on&&H.R&&!sabMay(H.R,S.player))sabDoorPlace(P)}catch(e){lrErr(e)}return P}}
function sabDoorPlace(P,ids){for(const id of ids||['spine','hangar','conc']){const R=P.rooms[id];if(!R)continue;const y=R.y||0;
    for(let u=2;u<60;u+=1.3)for(const[wx,wz,ix,iz,yaw]of[[R.x0+.3,R.z0+u,1,0,Math.PI/2],[R.x1-.3,R.z0+u,-1,0,-Math.PI/2],[R.x0+u,R.z0+.3,0,1,0],[R.x0+u,R.z1-.3,0,-1,Math.PI]]){
      if(wx<R.x0||wx>R.x1||wz<R.z0||wz>R.z1)continue;const sx=wx+ix*1.3,sz=wz+iz*1.3;if(!lrFloorAt(P,sx,sz,y))continue;if((P.doors||[]).some(D=>Math.hypot(D.x-wx,D.z-wz)<3))continue;
      if(P.sol.some(q=>Math.abs((q[4]||0)-y)<1.2&&(Math.abs(q[0]-sx)<q[2]+.5&&Math.abs(q[1]-sz)<q[3]+.5||Math.abs(q[0]-wx)<q[2]+.6&&Math.abs(q[1]-wz)<q[3]+.6)))continue;
      if((P.st||[]).some(s=>Math.hypot(s.x-sx,s.z-sz)<2))continue;
      P.sabDoor={x:wx,z:wz,yaw,room:id};P.stn('sabdoor',sx,sz,y,wx,wz,'Service door','staff only · restricted rooms beyond (F)',{sabDoor:1,ly:2.2});return true}}return false}
{const d=DR_SITE.def,o=d.use;d.use=function(H,s){if(s&&s.sabDoor){dockErr='';lrPanel('sab');return true}return o.apply(this,arguments)}}
{const d=DR_SITE.def,o=d.panelHtml;d.panelHtml=function(H,k){if(k==='sab')return sabDoorHtml(H);return o.apply(this,arguments)}}
{const d=DR_SITE.def,o=d.panelAct;d.panelAct=function(H,a,arg){if(a==='sabgo'){const m=sabEnter(H.R,arg);if(m){dockErr=m;try{lrPanelDraw()}catch(e){}}return}return o.apply(this,arguments)}}
function sabDoorHtml(H){const R=H.R,P=S.player,why=sabMay(R,P),L=sabTargets(R),asg=(P.asg||[]).filter(a=>a.kind==='sabotage'&&a.state==='open'&&a.tgt.sid===R.sid);
  let h=`<div class="c-title" style="font-size:19px">Service door · ${esc(R.name)}</div><div class="c-sub" style="margin:4px 0 12px">Staff only. Beyond it: the restricted rooms, the garrison at ease, ${['basic','advanced','elite','elite (the home guard)'][sabTier(R)]} guards. You go alone with your drone. ${esc(sideName(R.owner))} will remember a face it sees.</div>`;
  if(why)return h+`<div class="note">${esc(why)}</div>`;if(dockErr)h+=`<div class="note" style="color:#ffb07a">${esc(dockErr)}</div>`;
  h+=`<div style="text-align:left">${L.map(k=>{const T=SAB.t[k],a=asg.find(a=>a.tgt.what===k),off=k==='reactor'&&bdDark(R.sid)||(S.sab&&((k==='slip'&&sabOn('slip',R.sid))||(k==='array'&&sabOn('guns',R.sid))||(k==='relay'&&sabOn('blind',R.sid))));
    return`<div style="display:flex;gap:10px;align-items:center;margin:0 0 8px"><div style="flex:1"><b>${esc(T.name)}</b>${a?` <span style="color:#7fe3a0">· your assignment for ${esc(a.gname)}</span>`:''}<div class="note" style="margin:2px 0 0">${esc(T.txt)}${T.dur?` (${Math.round(T.dur/60)} min)`:k==='store'?` (${Math.round(SAB.store*100)}% of ${fmt(invMass(sabStore(R)||{}))} t)`:''} · ${T.how==='charges'?'charges: loud when they blow':'a virus: quiet'}</div></div>
<button class="btn${a?' pri':''}" type="button" data-lr="sabgo" data-arg="${k}"${off?' disabled title="Already down"':''}>Go in</button></div>`}).join('')}</div>`;
  return h+`<div class="note" style="margin:8px 0 0">Unseen, nobody knows it was you. Seen and left a witness, or caught on camera and not wiped: heat and standing with ${esc(sideName(R.owner))}, more for each kill. Go down inside and you are caught.</div>`}
// ---- going in: a stealth run on the place's own layout, its target at the end of the route
function sabEnter(R,what){const P=S.player,why=sabMay(R,P);if(why)return why;if(!sabTargets(R).includes(what))return'There is no such target here.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The walk is for the pilot at the dock.';
  const T=SAB.t[what],core=R.kind==='core',kind=core||R.pst?'station':'depot',lvl=core?5:R.pst?asbStaLvl(R):0;
  const mis={real:1,stealth:1,noBay:1,sab:{what,sid:R.sid,owner:R.owner},kind,lvl,owner:R.owner,name:R.name,tier:sabTier(R),A:0,G:sabGar(R),seed:prHash('sab'+galSeed()+R.sid)||1,
    alive:H=>S.player.docked==='station'&&S.player.sector===R.sid,done:o=>sabDone(o,mis)};
  mis.lay=bdLayout(mis);{const L=mis.lay,O=L.obj,rm=O&&L.rooms.find(r=>r.id===O.room);if(rm)rm.name=T.room;if(O){O.name=T.name;O.sub=T.how==='charges'?'F: plant the charges':'F: upload the virus';O.useTxt=T.how==='charges'?'Plant the charges':'Upload the virus'}}
  const fr=drFrame(R);if(LR)lrLeave(true);let m='x';
  try{m=iwEnter(BD_SHIP,{dk:'station',O:fr.O,q:fr.q,sid:R.sid,x:{mis},hello:`Through the service door of ${R.name}. ${T.name}: ${T.how==='charges'?'plant the charges':'upload the virus'}, then out the way you came. Unseen, nobody knows it was you.`})}catch(e){lrErr(e);LR=null}
  if(m!==''||!LR)return m||'The door would not open.';try{stEv(P,'sabgo')}catch(e){}return''}
// ---- at the target: charges (planted over a few seconds at the console) or a virus (the hacking puzzle, a tier up)
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){const M=H&&H.mis;if(s&&s.helm&&M&&M.sab&&!H.mirror){const B=H.bd,X=B.sab=B.sab||{},T=SAB.t[M.sab.what];if(X.done||X.set){bdSay(B,'Done here: get out the way you came');return true}
    if(T.how==='virus'){if(!H.hack||H.hack.what!=='sab')bdHackStart(H,'sab',Math.min(2,(M.tier|0)+1));else lrPanel('hack');return true}
    X.plant={t0:W.t,x:s.x,z:s.z};bdSnd('door',.4);bdSay(B,`Planting the charges: stay at the ${T.name.toLowerCase()} (${SAB.plant} s)`);return true}return o.apply(this,arguments)}}
{const o=bdGateOpen;bdGateOpen=function(H,id,why){if(id==='sab'&&H&&H.mis&&H.mis.sab){sabVirus(H);return}return o.apply(this,arguments)}}
{const o=bdHackHtml;bdHackHtml=function(H){const h=o.apply(this,arguments);return H&&H.hack&&H.hack.what==='sab'?h.replace('Door lock',esc(SAB.t[H.mis.sab.what].name)+': the virus'):h}}
function sabVirus(H){const B=H.bd,X=B.sab=B.sab||{},M=H.mis;X.done=1;B.stl.obj=1;sabApply(M.sab.what,sabPlace(M),S.player);bdSnd('hackOk');bdSay(B,`${SAB.t[M.sab.what].name}: the virus is in. Now get out unseen`);sabFx(H,'virus',{what:M.sab.what})}
function sabTick(H,dt){const B=H.bd,X=B.sab,t=W.t,M=H.mis;if(!X)return;
  if(X.plant){const p=X.plant;if(B.down||Math.hypot(H.x-p.x,H.z-p.z)>SAB.reach){X.plant=null;bdSay(B,'Planting interrupted');}
    else if(t-p.t0>=SAB.plant){X.plant=null;X.set={t:t+SAB.fuse};B.stl.obj=1;bdSnd('nade');bdSay(B,`Charges set: they blow in ${SAB.fuse} s, or when you are out. Get out`);sabFx(H,'set',{what:M.sab.what,x:p.x,z:p.z})}
    else if(t>(p.s||0)){p.s=t+.7;try{stlHear(H,H.x,H.z,3,false)}catch(e){}}}
  if(X.set&&!X.blown&&t>=X.set.t){X.blown=1;const O=H.Pl.obj||{};bdSnd('frag',bdVol(O.x||H.x,O.z||H.z));B.shoveT=t;B.shoveK=1;B.shoveDir=0;sabApply(M.sab.what,sabPlace(M),S.player);sabFx(H,'blow',{what:M.sab.what});if(!B.alarm)bdAlarm(H);bdSay(B,'The charges blow: the alarm is up. Get out')}}
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{if(H.mis&&H.mis.sab&&!H.mirror)sabTick(H,dt)}catch(e){lrErr(e)}return r}}
{const d=BD_SHIP.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o.apply(this,arguments);try{const X=H.bd&&H.bd.sab;if(X&&!H.mirror){c.textAlign='center';
  if(X.plant){const k=clamp((W.t-X.plant.t0)/SAB.plant,0,1),w=220;c.fillStyle='rgba(8,10,16,.7)';c.fillRect(VW/2-w/2-2,VH/2+38,w+4,14);c.fillStyle='#ffb07a';c.fillRect(VW/2-w/2,VH/2+40,w*k,10);c.font=`600 11px ${SF}`;c.fillStyle='#ece4cf';c.fillText('PLANTING CHARGES',VW/2,VH/2+34)}
  if(X.set&&!X.blown){c.font=`700 12px ${SF}`;c.fillStyle='#ffb07a';c.fillText(`CHARGES SET · ${Math.max(0,Math.ceil(X.set.t-W.t))} s, or when you are out`,VW/2,152)}}}catch(e){}return r}}
// ---- what it does to the galaxy (no battle is fought: a timer, or goods moved)
function sabOn(k,sid){const D=S.sab&&S.sab[k];return!!(D&&D[sid]&&S.T<(D[sid].until||D[sid]))}
function sabLeft(k,sid){return sabOn(k,sid)?Math.max(0,(S.sab[k][sid].until||S.sab[k][sid])-S.T):0}
function sabApply(what,R,P){if(!R)return;const T=SAB.t[what],sid=R.sid,nm=`${R.name} (${DEF[sid].name})`;S.sab=S.sab||{slip:{},guns:{},blind:{}};
  if(what==='reactor'){S.coreDark=S.coreDark||{};S.coreDark[sid]=S.T+T.dur;R.shield=0;try{if(W&&W.sid===sid&&W.stationEnt)W.stationEnt.offline=W.t+T.dur}catch(e){}allFeed(`⚡ Sabotage: ${nm} has lost its reactor. Dark for ${Math.round(T.dur/60)} minutes (no docking, market, shipyard or launches; guns silent).`,'warn')}
  else if(what==='slip'){S.sab.slip[sid]=S.T+T.dur;allFeed(`⚡ Sabotage: the shipyard slip at ${nm} is wrecked. Its builds stop for ${Math.round(T.dur/60)} minutes.`,'warn')}
  else if(what==='array'){S.sab.guns[sid]=S.T+T.dur;R.shield=0;allFeed(`⚡ Sabotage: ${nm}'s fire control is down. Guns silent and shield down for ${Math.round(T.dur/60)} minutes.`,'warn')}
  else if(what==='relay'){S.sab.blind[sid]={f:R.owner,until:S.T+T.dur};allFeed(`⚡ Sabotage: the comms relay at ${nm} is down. ${sideName(R.owner)} is blind in ${DEF[sid].name} for ${Math.round(T.dur/60)} minutes.`,'warn')}
  else if(what==='store'){const st=sabStore(R);let n=0;if(st){S.drift=S.drift||{};for(const k of Object.keys(st)){const q=Math.floor((st[k]||0)*SAB.store*100)/100;if(q>0){inv.take(st,k,q);inv.add(S.drift,k,q);n+=q}}}allFeed(`⚡ Sabotage: ${nm}'s store is blown. ${fmt(Math.round(n))} units of its goods are lost to the drift.`,'warn')}
  // an assignment for this target, done
  if(P)for(const a of P.asg||[])if(a.state==='open'&&a.kind==='sabotage'&&a.tgt.sid===sid&&a.tgt.what===what){a.state='done';a.doneT=S.T;keyFeed(pkeyOf(P),`✓ Assignment done: ${T.name.toLowerCase()} at ${R.name}. Report to ${a.gname} at ${a.at} to be paid.`,'good');break}
  try{if(P)stEv(P,'sabdone')}catch(e){}}
// the timers run with the galaxy's own tick; while they run: slips stop, guns stay silent, the blind see nothing
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{if(NET.cl||!S||!S.sab)return r;const dS=Math.max(0,S.T-(S.sabT||S.T));S.sabT=S.T;
    for(const sid in S.sab.slip){if(S.T>=S.sab.slip[sid]){delete S.sab.slip[sid];allFeed(`The shipyard slip at ${S.stations[sid]?S.stations[sid].name:DEF[sid].name} is working again.`,'news');continue}for(const ev of S.events||[])if(ev.sector===sid&&ev.stage==='building'&&ev.until)ev.until+=dS}
    for(const sid in S.sab.guns){const R=S.stations[sid];if(S.T>=S.sab.guns[sid]){delete S.sab.guns[sid];if(R)R.shield=Math.round((R.sMax||0)*.3);allFeed(`${R?R.name:'The station'}'s fire control is back.`,'news');continue}if(R)R.shield=0;if(W&&W.sid===sid&&W.stationEnt)W.stationEnt.shield=0}
    for(const sid in S.sab.blind){if(S.T>=S.sab.blind[sid].until){delete S.sab.blind[sid];allFeed(`Comms are back in ${DEF[sid].name}.`,'news')}}}catch(e){console.error(e)}return r}}
{const o=stHostile;stHostile=function(SE,e){if(SE&&SE.rec&&sabOn('guns',SE.rec.sid))return false;return o.apply(this,arguments)}}
{const o=grLive;grLive=function(){if(W&&S&&S.sab&&sabOn('blind',W.sid))return;return o.apply(this,arguments)}}
{const o=scanTick;scanTick=function(dt){if(W&&S&&S.sab&&sabOn('blind',W.sid))return;return o.apply(this,arguments)}}
{const o=mpHtml;mpHtml=function(sid){const h=o.apply(this,arguments);try{if(!S.sab)return h;const L=[];if(sabOn('slip',sid))L.push(`Slip wrecked: ${Math.ceil(sabLeft('slip',sid)/60)} min`);if(sabOn('guns',sid))L.push(`Guns down: ${Math.ceil(sabLeft('guns',sid)/60)} min`);
    if(sabOn('blind',sid)){const f=S.sab.blind[sid].f,P=S.player;L.push((P.sworn===f||P.fmem&&false)?`Comms down: no picture from here for ${Math.ceil(sabLeft('blind',sid)/60)} min`:`Comms relay down (${sideName(f)} blind): ${Math.ceil(sabLeft('blind',sid)/60)} min`)}
    if(L.length)return h.replace('<div class="note" style="margin:4px 0 10px">Held by',`<div class="note" style="margin:4px 0 6px;color:#ffb07a"><b>${L.join(' · ')}</b> · sabotage</div><div class="note" style="margin:4px 0 10px">Held by`)}catch(e){}return h}}
// ---- coming out: what you leave behind, what they know
function sabDone(o,M){const P=S.player,R=S.stations[M.sab.sid],X=M.stlOut||{},T=SAB.t[M.sab.what],f=M.sab.owner;
  // charges set and not yet blown go up as you leave
  if(M.sabSet&&!M.sabBlown){M.sabBlown=1;sabApply(M.sab.what,R,P)}
  const caught=o.res==='down',ident=caught||!!X.ident,kill=X.kill|0,ko=X.ko|0,done=!!(M.sabDoneNow||M.sabSet||M.sabBlown);let line='';
  if(ident){const H0=SAB.heat,S0=SAB.stand,heat=(caught?H0.caught:0)+H0.ident+kill*H0.kill+ko*H0.ko,st=(caught?S0.caught:0)+S0.ident+kill*S0.kill+ko*S0.ko;
    try{smHeat(P,f,heat,caught?'caught on a sabotage run':'seen on a sabotage run')}catch(e){}try{standAdd(f,-st,caught?'caught sabotaging':'sabotage, identified',P)}catch(e){}(P.known=P.known||{})[f]=S.T;
    line=` ${caught?'Caught':'Identified'}: ${sideName(f)} knows your face${FAC_IDS.includes(f)?` (heat +${Math.round(heat)})`:''}, standing −${Math.round(st)}.`}
  else line=' Nobody knows it was you.';
  // caught: the cell (stage 4) where there is one; else ransomed at once
  if(caught&&typeof cellStart==='function'&&R&&!M.jail&&!M.cellEsc){feed(`✕ Caught inside ${R.name}.${line}`,'bad');try{cellStart(P,R,M)}catch(e){lrErr(e)}return}
  if(caught){const to=S.econ.treasury[f]!==undefined?f:'neutral',paid=transfer('player',to,Math.min(BRD.ransom,Math.floor(P.credits)));feed(`✕ Caught inside ${R?R.name:'the station'}.${line} Ransomed back to your ship${paid?` for ${fmt(paid)} cr`:''}.`,'bad');try{if($('dock').hidden)openDock('home')}catch(e){}try{save()}catch(e){}return}
  feed(`${M.hsQuiet?'Out':done?'✓ '+T.name+' hit':'You came back out'} at ${R?R.name:'the station'}.${line}${X.ko||X.kill?` ${ko} knocked out, ${kill} killed.`:''}`,done?'good':'info');
  // back out through the service door, onto the public deck
  try{if(!LR&&drAny(P)){drEnter();const H=LR,s=H&&H.st.find(s=>s.sabDoor);if(s){H.x=s.x;H.z=s.z;H.y=s.y||0;H.room=s.room||H.room;H.yaw=Math.atan2(H.x-s.a[0],H.z-s.a[1])}}}catch(e){lrErr(e)}}
// the charges' state goes with the run's end (bdEnd reads the run before it leaves)
{const o=bdEnd;bdEnd=function(H,res,keep){try{const M=H&&H.mis;if(M&&M.sab&&H.bd&&H.bd.sab){const X=H.bd.sab;M.sabSet=!!X.set;M.sabBlown=!!X.blown;M.sabDoneNow=!!X.done}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// ---- assignments: Sabotage from a power's duty officer (its enemies at war) and from contacts who trust you (tier 2)
WK_KN.sabotage='Sabotage';WKA.pay.sabotage=SAB.pay;
{const o=wkOffers;wkOffers=function(g,pl,P){const out=o.apply(this,arguments);try{if(!SAB.on||!(g.kind==='official'||g.kind==='contact'))return out;const tier=g.kind==='contact'?wkTier(P,g.id):1;if(g.kind==='contact'&&tier<2)return out;
    const per=Math.floor(S.T/WK.per),key=`${g.id}|sabotage|${per}|s`;if((P.wkDecl||{})[key]||(P.asg||[]).some(a=>a.key===key))return out;const r=wkRng('sab|'+key+'|'+pkeyOf(P));
    const foes=g.kind==='official'?FAC_IDS.filter(f=>f!==g.payer&&warWith(g.payer,f)):null;
    const L=Object.values(S.stations).filter(R=>R&&R.hull>0&&R.kind!=='hive'&&R.owner!=='brood'&&R.owner!==g.payer&&(foes?foes.includes(R.owner):R.owner!=='player')&&HOP[pl.sid]&&HOP[pl.sid][R.sid]!==undefined).sort((a,b)=>HOP[pl.sid][a.sid]-HOP[pl.sid][b.sid]||(a.sid<b.sid?-1:1));
    // within reach, else the nearest few
    {const nr=L.filter(R=>HOP[pl.sid][R.sid]<=SAB.reach+tier);L.length=nr.length?0:Math.min(3,L.length);if(nr.length)L.push(...nr)}
    if(!L.length)return out;const R=L[Math.floor(r()*L.length)],tg=sabTargets(R),what=tg[Math.floor(r()*tg.length)],T=SAB.t[what],cap=Math.floor(wkPurse(g.payer)*WKA.cap),pay=Math.min(cap,Math.round((SAB.pay+T.pay)*(SAB.tierK[sabTier(R)]||1)*(1+WKA.pay.tier*(tier-1))/10)*10);if(pay<WKA.min)return out;
    out.push({key,kind:'sabotage',tgt:{sid:R.sid,what,owner:R.owner},sid:R.sid,pay,txt:`${R.name} in ${DEF[R.sid].name} (${sideName(R.owner)}). Get in through a service door and ${T.txt.replace(/:.*$/,'')}. Don't be seen: if they know your face, we never met.`})}catch(e){lrErr(e)}return out}}
// a target that changes hands or is gone: the job is off
{const o=wkAsgTick;wkAsgTick=function(){try{if(!NET.cl&&S)for(const P of[S.player,...Object.values(S.pilots||{})]){if(!P||!P.asg)continue;for(const a of P.asg)if(a.state==='open'&&a.kind==='sabotage'){const R=a.tgt.col!=null?coById(a.tgt.col):S.stations[a.tgt.sid];if(!R||(a.tgt.col==null&&R.hull<=0)||R.owner!==a.tgt.owner)wkAsgFail(P,a,'The target has changed hands.')}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// ---- the storyline (CLAUDE.md's rule): Act V, the powers' offers, where quiet work against a side first comes your way
(function(){if(typeof ACTS==='undefined')return;const a=ACTS.find(a=>a.n===5);if(a&&!a.steps.some(s=>s[0]==='v_sab'))a.steps.push(['v_sab','Sabotage a target in the galaxy: through a station\'s service door, hit it, and get back out',900,P=>stCt(P,'sabdone')>=1])})();
// ---- the playtest menu
function ptSabPlace(){const L=Object.values(S.stations).filter(R=>R&&R.owner==='varkesh'&&R.hull>0&&R.kind!=='hive').sort((a,b)=>(a.kind==='core'?1:0)-(b.kind==='core'?1:0)||(a.sid<b.sid?-1:1));return L.find(R=>!bdHomeCore(R))||L[0]||null}
function ptSabIn(what,place){const R=ptSabPlace();if(!R)return'No Varkesh station here.';S.player.sworn=null;const m=ptWalk(R.sid);if(m)return m;const T=what==='store'&&!sabTargets(R).includes('store')?'reactor':what;const e=sabEnter(R,T);if(e)return e;try{if(!LR.bd)LR.site.def.tick(LR);if(place)place(LR)}catch(err){lrErr(err)}return''}
function ptSabAtObj(H){const B=H.bd;for(const f of B.foes){f.off=true}for(const c of H.cams||[])c.off=true;for(const k in H.gates)H.gates[k].open=true;const s=H.st.find(s=>s.helm);if(s){H.x=s.x;H.z=s.z;H.y=s.y||0;if(s.room)H.room=s.room;ptFace(H,s.a[0],s.a[1])}B.stl.sx=H.x;B.stl.sz=H.z}
if(typeof PT_J!=='undefined'){PT_J.push(
  ['sab_door','Sabotage','A Varkesh station\'s service door (on the public deck)','F: the targets here and what each does to the galaxy; Go in',()=>{const R=ptSabPlace();if(!R)return'No Varkesh station.';S.player.sworn=null;const m=ptWalk(R.sid);if(m)return m;const s=LR.st.find(s=>s.sabDoor);if(!ptStand(s))return'No service door placed.';lrUseS(s);return''}],
  ['sab_reactor','Sabotage','At the reactor, inside (the way cleared)','F plants the charges (4 s); get out, or they blow in 90 s: the station goes dark',()=>ptSabIn('reactor',ptSabAtObj)],
  ['sab_relay','Sabotage','At the comms relay, inside (the way cleared)','F: the virus (the hacking puzzle); the system goes blind for its owner',()=>ptSabIn('relay',ptSabAtObj)],
  ['sab_run','Sabotage','A sabotage run from the start (the reactor)','the whole run: the garrison at ease, cameras, the target at the end, out the way you came',()=>ptSabIn('reactor')],
  ['sab_asg','Sabotage','A duty officer with a sabotage job (Halcyon, at war with Varkesh)','his offer: a named station and target, paid when you report back',()=>{S.player.sworn=null;const w=warWith;if(!PLT.war){PLT.war=1;warWith=function(a,b){if((a==='halcyon'&&b==='varkesh')||(a==='varkesh'&&b==='halcyon'))return true;return w.apply(this,arguments)}}const m=ptWalk(FAC_HOME('halcyon'));if(m)return m;const g=wkGiversAt(vdPlace(LR),S.player).find(g=>g.kind==='official');return g&&ptStand(LR.st.find(s=>s.wkGiver===g.id))?'':'No officer.'}]);
  if(typeof PT_STORY!=='undefined')PT_STORY.push(['v_sab','sab_reactor'])}
