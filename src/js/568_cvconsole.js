//@src 568_cvconsole.js
// ============================================================ the Corvette, stage 4: Hangar, Tender, Troops, Intel, Stealth, Prospector (29 Nov 2026)
// PLANETFALL_DESIGN.md "Corvette modules", as decided with the user. A central console runs the Hangar, Tender, Intel and
// Prospector (key 9 opens it while you fly a corvette; stage 5 lets you stand up from the helm and walk to it).
//  - Hangar Bay: two berths, each 2 guard drones or 1 fighter. Drone berths give the corvette guard drones (the bay is
//    refilled at docks like any drone bay; the hangar is its controller). A fighter berth takes a hired wingman: it launches
//    from your corvette and comes back to it twice as fast when lost (your own ship and guests' ships berth in stage 5).
//  - Tender Bay: repairs hull, rearms missiles and tops up shields and energy for friendly ships within 400 m, from its stores
//    (bought at any dock: credits to that dock's owner). Free between players.
//  - Troop Bay: three companies. Bring a hostile capital ship's shields down and its hull under 30% within 700 m and the AI
//    lands them, a company every 10 s: two that get aboard take it, up to your capital limits (1 carrier, 2 destroyers, 3
//    escorts). Companies lost in landings are replaced at docks, free (an exception to the economy's no-freebies rule). The Brood's living ships can't be boarded.
//  - Intel Suite: radar that shows stealthed ships within 3 km and finds Lairs; it reads the markets of every station and
//    depot in the system; it is a reusable claim marker (an 8 s hold in an outpost's ring, then 2 minutes to reset) for your
//    sworn power, else your declared faction, else the corvette line's power; two recon drones (one jump, about 90 s on
//    station, then about 2 minutes to recharge) read that system's markets and Lairs. What it learns is yours: it is shared
//    only by an intel job that asks for it (stage 6).
//  - Stealth Suite: K hides the corvette beyond 900 m (1,500 m with a Troop Bay fitted) for about 2 minutes on a full
//    reactor. Your guns, your gunners firing, launching drones or boosting give you away (Hold Fire, 8, keeps the gunners
//    quiet). Shields drop while hidden (the Wraith keeps its shields up since 11 Dec 2026; the corvette does not). A cloaked ship slips through a gate unscanned.
//  - Prospector: a survey started from the console: about 20 s, then 3 minutes to reset. In a planet's system it finds every
//    gas band well or ore deposit (sampled as a scout's probe or core sample would); the data is yours, as a scout's is.
const CVI={radarR:3000,claimT:8,claimCd:120,rec:{n:2,go:12,on:90,re:120},pro:{t:20,cd:180},
  ten:{R:400,hull:14,sh:25,en:25,max:100,unitHull:6,price:12},tro:{n:3,land:10,ok:{escort:.22,frigate:.15,carrier:.10},need:2,frac:.3,R:700},   /* (user, 30 Nov 2026) a company gets aboard an escort 22%, a destroyer 15%, a carrier 10% (was 65% on any) */
  stl:{R:900,Rt:1500,dur:120}};
function cvHas(X,k){return!!X&&X.cls==='corvette'&&cvFit(X.cvm).includes(k)}
function cvP(e){return e&&e.isPlayer?S.player:e&&e.rp&&S.pilots?S.pilots[e.rp]:e}

// ---- key actions: 9 the console, 8 Hold Fire (rebindable in the manual's key list)
KEY_ACTS.push(['Corvette',[['cvcon','Digit9','Corvette console: hangar, tender, intel, prospector'],['cvhold','Digit8','Corvette: Hold Fire on and off (your gunners hold every shot and launch)']]]);
KEY_DEF.cvcon='Digit9';KEY_DEF.cvhold='Digit8';keyRemap();
addEventListener('keydown',ev=>{try{if(ev.repeat||ev.ctrlKey||ev.altKey||ev.metaKey||!running||!S||!W||S.player.cls!=='corvette')return;const t=ev.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
  const k=keyOf(ev.code);if(k==='Digit9'){if(cvConToggle())ev.preventDefault()}else if(k==='Digit8'){if(cvHoldToggle())ev.preventDefault()}else if(k==='Escape'&&cvConOpen()){cvConToggle(false);ev.preventDefault()}}catch(e){}});

// ---- Hangar: drone berths give guard drones (the hangar is their controller); fighter berths take a hired wingman
function cvBerths(P,i){P.cvb=P.cvb||[null,null,null];const b=P.cvb[i];return Array.isArray(b)&&b.length===2?b:(P.cvb[i]=['drones','drones'])}
function cvDroneCap(P){return cvGuardCap(P)+(typeof cvMineCap==='function'?cvMineCap(P):0)}   // the bay holds the guard drones and the Mining Bay's
function cvGuardCap(P){if(!P||P.cls!=='corvette')return 0;let n=0;cvFit(P.cvm).forEach((k,i)=>{if(k==='hangar')for(const b of cvBerths(P,i))if(b==='drones')n+=2});return n}
function cvFighterBerth(P){return!!P&&P.cls==='corvette'&&cvFit(P.cvm).some((k,i)=>k==='hangar'&&cvBerths(P,i).includes('fighter'))}
Object.defineProperty(CLASSES.corvette,'drones',{get(){try{return S&&S.player&&S.player.cls==='corvette'?cvDroneCap(S.player):0}catch(e){return 0}},configurable:true});
{const o=drnCtl;drnCtl=function(P){if(P&&P.cls==='corvette')return cvHas(P,'hangar')?{on:true,g:2,dh:0,dd:0}:{on:false,g:0,dh:0,dd:0};return o.apply(this,arguments)}}
// a hired wingman berthed in the hangar: back twice as fast, launched from beside you
{const o=hireTick;hireTick=function(){const P=S&&S.player;if(P&&cvFighterBerth(P)&&P.hireT>S.T+HIRE.re/2)P.hireT=S.T+HIRE.re/2;return o.apply(this,arguments)}}

// ---- Tender: friendly ships within 400 m, from its stores
function cvStores(P){return P&&P.cvs||0}
function cvTendable(e,o){if(!o||o===e||o.type!=='ship'||!o.alive||o.role==='limpet'||o.tok||o.inJump)return false;if(o.isPlayer&&(S.player.docked||W.dead))return false;if(hostE(e.side,o))return false;const P=e.isPlayer?S.player:null;return!!(o.isPlayer||o.rp||o.hire||(o.order&&o.order.tgt===e)||o.side===e.side||(P&&P.sworn&&o.side===P.sworn)||(!e.isPlayer&&FAC_IDS.includes(e.side)&&o.side===e.side))}
function cvTender(e,dt){const X=cvP(e);if(!cvHas(X,'tender'))return;if(e.isPlayer?!(X.cvs>0):false)return;if(X.cvTenOff)return;e.cvTen=e.cvTen||{t:0,n:0};const T=e.cvTen;T.t-=dt;if(T.t>0)return;T.t=.5;const k=.5;let used=0,n=0;
  for(const o of W.ents.concat(W.player&&!W.ents.includes(W.player)?[W.player]:[])){if(!cvTendable(e,o)||d3(o,e)>CVI.ten.R+o.st.radius)continue;const st=o.st;let did=false;
    if(o.hull<st.hull){const h=Math.min(st.hull-o.hull,CVI.ten.hull*k);o.hull+=h;used+=h/CVI.ten.unitHull;did=true}
    if(o.shield<st.sCap&&!o.stealth){o.shield=Math.min(st.sCap,o.shield+CVI.ten.sh*k);did=true}if(o.energy<st.eCap){o.energy=Math.min(st.eCap,o.energy+CVI.ten.en*k);did=true}
    const Q=o.isPlayer?S.player:o.rp&&S.pilots?S.pilots[o.rp]:null;if(Q&&Math.random()<.08*k){const cap=typeof pRack==='function'?pRack(Q):Q.rack;if((Q.rack||0)<cap){Q.rack++;did=true}}
    if(did){n++;if(Math.random()<.15)fxSpark&&fxSpark({x:o.x,y:o.y,z:o.z},'#9fe0c8',2)}}
  T.n=n;if(e.isPlayer&&used>0)X.cvs=Math.max(0,X.cvs-used)}
// buy stores at a dock (Loadout box): credits to the dock's owner
function cvStoreHtml(c,P){if(!cvHas(P,'tender'))return'';const have=Math.floor(cvStores(P)),need=CVI.ten.max-have,pr=Math.ceil(need*CVI.ten.price);
  return`<div class="kv" style="gap:6px;margin:6px 0 0"><span>Tender stores</span><b>${have} / ${CVI.ten.max}</b>${need>0?`<button class="btn sm" data-act="cvstore" ${P.credits>=pr&&c.wallet?'':'disabled'}>Fill · ${fmt(pr)} cr</button>`:''}</div>`}
{DOCK_ACT.on(["cvstore"],o=>function(act,arg){if(act==='cvstore'&&S&&S.player){const P=S.player,c=dockCtx();if(!cvHas(P,'tender')||!P.docked){dockErr='No Tender Bay fitted.';return}const need=CVI.ten.max-Math.floor(cvStores(P)),pr=Math.ceil(need*CVI.ten.price);
    if(need<=0){dockErr='Stores are full.';return}if(!c.wallet){dockErr='No one sells stores here.';return}if(P.credits<pr){dockErr=`Stores cost ${fmt(pr)} cr.`;return}transfer('player',c.wallet,pr);P.cvs=CVI.ten.max;dockErr=`✓ Tender stores filled for ${fmt(pr)} cr.`;return}return o.apply(this,arguments)},'568_cvconsole');}

// ---- Troops: AI landings on a beaten capital ship
function cvCapOwned(kind){const key=NET.on?curPid():null;return(S.frigates||[]).filter(t=>t.side==='player'||(key&&t.owner===key)).filter(t=>kind==='esc'?isEsc(t):kind==='car'?isCar(t):isDst(t)).length}
function cvCapRoom(t){const kind=isEsc(t)?'esc':isCar(t)?'car':'dst',cap=kind==='esc'?3:kind==='car'?1:(DST.cap||2);return cvCapOwned(kind)<cap?'':`You can keep ${cap} ${kind==='esc'?'escorts':kind==='car'?'carrier':'destroyers'}.`}
function cvBoardable(e,o){return!!o&&o.alive&&o.tok&&o.side!=='brood'&&hostE(e.side,o)&&o.shield<=(o.st.sCap||1)*.05&&o.hull<o.st.hull*CVI.tro.frac&&d3(o,e)<CVI.tro.R}
function cvTroops(e,dt){if(!e.isPlayer)return;const P=S.player;if(!cvHas(P,'troops')||P.docked||W.dead)return;if(P.troops==null)P.troops=cvTroopMax(P);const T=W.tgt&&W.tgt.kind==='ship'?W.tgt.ref:null;
  W.cvB=W.cvB||{t:0};const B=W.cvB;if(!cvBoardable(e,T)){B.t=0;B.tgt=null;return}if(B.tgt!==T){B.tgt=T;B.t=0;B.n=T.cvBoard||0}
  if(!(P.troops>0)){if(W.t-(B.msg||-9)>8){B.msg=W.t;flash('No companies left aboard: they are replaced at docks.',true)}return}
  const why=cvCapRoom(T.tok);if(why){if(W.t-(B.msg||-9)>8){B.msg=W.t;flash(`Troops stand down: ${why}`,true)}return}
  if(B.t===0)flash(`Troops away: landing on ${shipLabel(T)}.`);B.t+=dt;if(B.t<CVI.tro.land)return;B.t=1e-6;P.troops--;
  if(Math.random()<(CVI.tro.ok[T.cls]||CVI.tro.ok.carrier)){T.cvBoard=(T.cvBoard||0)+1;feed(`A company is aboard ${shipLabel(T)} (${T.cvBoard} of ${CVI.tro.need}).`,'good');if(T.cvBoard>=CVI.tro.need)cvCapture(T)}else feed(`A company was lost landing on ${shipLabel(T)}.`,'bad')}
function cvTroopMax(P){return cvFit(P.cvm).filter(k=>k==='troops').length*CVI.tro.n}
function cvCapture(T){const t=T.tok;if(!t)return;const side=NET.on?S.player.faction:'player',old=t.side;t.side=side;if(NET.on)t.owner=curPid();else delete t.owner;t.dest=null;T.side=side;T.fac=side;T.cvBoard=0;if(T.ai){T.ai.tgt=null;T.ai.hunt=null}
  W.cvB={t:0};SFX.clunk();const nm=capName(t)+' '+t.name;flash(`★ ${nm} is yours. Order it from the galaxy map (M).`);feed(`★ Your troops took the ${sideName(old)} ${nm}.`,'good');try{if(FAC_IDS.includes(old))standAdd(old,-8,'you captured its capital ship',S.player)}catch(e){}}
{const o=refreshPlayerStats;refreshPlayerStats=function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(P&&P.cls==='corvette'&&P.docked&&P.docked!=='col'&&cvHas(P,'troops')){P.troops=Math.max(P.troops||0,cvTroopMax(P))}}catch(e){}return r}}

// ---- Intel: radar, market reads, the claim marker, recon drones, Lairs
function cvRadar(v){const X=cvP(v);return!!v&&cvHas(X,'intel')}
{const o=mHid;mHid=function(o2,from){const v=from||(W&&W.player);if(o2&&o2.masked&&v&&cvRadar(v)&&d3(o2,v)<CVI.radarR)return blCov(o2,from);return o.apply(this,arguments)}}
{const o=intelSectors;intelSectors=function(P){const s=o.apply(this,arguments);try{if(cvHas(P,'intel')&&!P.docked)s.add(P.sector);for(const R of P.cvr||[])if(R.at&&S.T<R.until)s.add(R.sid)}catch(e){}return s}}
function cvLairs(P,sid,where){for(const L of S.lairs||[]){if(L.sid!==sid||(L.pid&&isMe(L.pid)))continue;if(where&&d3(L,where)>CVI.radarR)continue;P.lairK=P.lairK||{};const nw=!P.lairK[L.id];P.lairK[L.id]=S.T;if(P.sworn&&FAC_IDS.includes(P.sworn))L.seen[P.sworn]=1;if(nw)feed(`⌖ Intel: an Unbound Lair in ${DEF[sid].name}.`,'info')}}
// the claim marker: who it claims for
function cvClaimSide(P,o){if(!cvHas(P,'intel')||(P.cvCl||0)>S.T||S.unb)return null;let f=FAC_IDS.includes(P.sworn)?P.sworn:typeof facFounder==='function'&&facFounder(P)?'player':FAC_IDS.includes(P.faction)?P.faction:null;if(!f||o.owner===f||(f==='player'&&o.owner==='player'))return null;return f}
function cvClaimDone(o,f){const P=S.player,old=o.owner;P.cvCl=S.T+CVI.claimCd;capture(o,f);if(FAC_IDS.includes(f)){const J=P.job&&P.job.id===`cl:${o.id}:${f}`;if(J){payKey(pkey(),f,claimJobPay(o,f,old));P.job=null}standWork(P,f,FB.stand,'claimed an outpost')}
  flash(`Claimed ${o.name} with your Intel Suite. It resets in ${CVI.claimCd/60} minutes.`);feed(`⚑ ${o.name} claimed for ${f==='player'?'your faction':FACTIONS[f].name} (Intel Suite).`,'good')}
// recon drones: one jump, ~90 s on station, then ~2 minutes to recharge
function cvRecon(P){P.cvr=P.cvr||[];while(P.cvr.length<CVI.rec.n)P.cvr.push({sid:null,at:0,until:0,ready:0});return P.cvr}
function cvReconSend(sid){const P=S.player;if(!cvHas(P,'intel'))return'No Intel Suite fitted.';if(!(NEIGH[P.sector]||[]).includes(sid))return'A recon drone makes one jump: pick a neighbouring system.';
  const D=cvRecon(P).find(d=>S.T>=d.ready&&!(d.sid&&S.T<d.until));if(!D)return'Both recon drones are out or recharging.';D.sid=sid;D.at=S.T+CVI.rec.go;D.until=D.at+CVI.rec.on;D.ready=D.until+CVI.rec.go+CVI.rec.re;D.lair=0;
  if(W.player&&W.player.stealth)stealthOff(false);return`Recon drone away to ${DEF[sid].name}: on station in ${CVI.rec.go} s for ${CVI.rec.on} s.`}
function cvReconTick(){const P=S&&S.player;if(!P||!P.cvr)return;for(const D of P.cvr){if(!D.sid)continue;if(S.T>=D.at&&S.T<D.until&&!D.lair){D.lair=1;cvLairs(P,D.sid,null);feed(`Recon drone on station over ${DEF[D.sid].name}: its markets read live.`,'info');try{intelTick(P)}catch(e){}}if(S.T>=D.until&&D.lair!==2&&D.lair){D.lair=2;feed(`Recon drone leaving ${DEF[D.sid].name}.`,'info')}}}

// ---- Stealth: K hides a corvette with a Stealth Suite
function cvStealthR(P){return cvFit(P.cvm).includes('troops')?CVI.stl.Rt:CVI.stl.R}
{const o=stealthOn;stealthOn=function(){const p=W&&W.player,P=S.player;if(!p||P.cls!=='corvette')return o.apply(this,arguments);if(!cvHas(P,'stealth')){flash('No Stealth Suite fitted.',true);return}if(P.docked||W.dead||p.landed||W.bridge)return;
  if(p.stealth){stealthOff(false);return}if(p.energy<p.st.eCap*.25){flash('Not enough reactor charge to cloak.',true);return}const R=cvStealthR(P);
  p.stealth=true;p.masked=true;p.maskR=R;p.shield=0;p.boosting=false;apOn=false;p.mining=null;unTargetPlayer(p);recallPlayerDrones();for(const m of W.missiles)if(m.tgt===p&&d3(m,p)>R)m.tgt=null;if(W.lock){W.lock.p=0;W.lock.locked=false}
  if(NET.cl)netSend({t:'stealth',on:1});SFX.clunk();flash(`Stealth: hidden beyond ${fmt(R)} m for as long as the reactor lasts. Firing, launching or boosting gives you away. K to power up.`)}}
function cvStealthTick(dt){const p=W&&W.player,P=S.player;if(!p||!p.stealth||P.cls!=='corvette')return;p.energy-=p.st.eCap/CVI.stl.dur*dt;p.shield=0;
  if(p.energy<=0){p.energy=0;stealthOff(false);flash('Reactor drained: the cloak drops.',true);return}if(p.boosting){stealthOff(false);flash('Boosting lit you up: the cloak drops.',true)}}
// a gunner firing gives you away (Hold Fire keeps them quiet): the shot helpers report here
{const o=cvShot;cvShot=function(e){if(e&&e.isPlayer&&e.stealth)stealthOff(true);return o.apply(this,arguments)}}
{const o=cvBeam;cvBeam=function(e){if(e&&e.isPlayer&&e.stealth)stealthOff(true);return o.apply(this,arguments)}}
{const o=launchPlayerDrones;launchPlayerDrones=function(){const p=W&&W.player;if(p&&p.stealth&&S.player.cls==='corvette')return;return o.apply(this,arguments)}}

// ---- Prospector: a survey from the console
function cvProStart(){const P=S.player;if(!cvHas(P,'prospector'))return'No Prospector fitted.';if((P.cvPro||0)>S.T)return`The Prospector resets in ${Math.ceil(P.cvPro-S.T)} s.`;if(W.cvProS)return'A survey is already running.';
  if(!PLANETS[W.sid])return'No planet in this system to survey.';W.cvProS={t:0,sid:W.sid};return`Survey of ${PLANETS[W.sid].name} started (${CVI.pro.t} s): hold in the system.`}
function cvProTick(dt){const Q=W&&W.cvProS;if(!Q)return;if(Q.sid!==W.sid||S.player.docked){W.cvProS=null;flash('Survey broken off.',true);return}Q.t+=dt;if(Q.t<CVI.pro.t)return;W.cvProS=null;const P=S.player;P.cvPro=S.T+CVI.pro.cd;
  let n=0;for(const s of prSites(Q.sid)){const nw=!s.smp||!s.kn||!s.kn.player;s.rev=1;s.smp=1;s.kn=s.kn||{};s.kn.player=1;prData(s,Q.sid);if(nw)n++}
  const pl=PLANETS[Q.sid];flash(`Survey of ${pl.name}: ${n} new ${pl.type==='gas'?'gas band well':'deposit'}${n===1?'':'s'} found.`);feed(`⌖ Prospector: ${prSites(Q.sid).length} ${pl.type==='gas'?'wells':'deposits'} on ${pl.name} charted (${n} new). The data is yours.`,'good')}

// ---- the per-frame work (host and single player)
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(!NET.cl&&W){for(const e of W.ents)if(e.cls==='corvette'&&e.alive)cvTender(e,dt);const p=W.player;if(p&&p.cls==='corvette'&&p.alive&&!S.player.docked&&!W.dead){if(!W.ents.includes(p))cvTender(p,dt);cvTroops(p,dt);cvStealthTick(dt);cvProTick(dt);
    if(cvHas(S.player,'intel')&&W.t-(W.cvLairT||-99)>5){W.cvLairT=W.t;cvLairs(S.player,W.sid,p)}}}}catch(err){if(!cvConErr.n++)console.error(err)}return r},'568_cvconsole');}
const cvConErr={n:0};
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{cvReconTick()}catch(e){}return r},'568_cvconsole');}

// ---- the console (key 9): one panel, a tab per console module fitted
let cvConTab=null;
function cvConOpen(){const el=$('cvCon');return!!el&&!el.hidden}
function cvConToggle(on){let el=$('cvCon');if(on===undefined)on=!cvConOpen();if(on){const P=S.player;if(P.cls!=='corvette'||P.docked)return false;if(!['hangar','tender','intel','prospector','stealth','troops','mining'].some(k=>cvHas(P,k))){flash('No console modules fitted (Hangar, Tender, Intel, Prospector, Mining).',true);return true}}
  if(!el){el=document.createElement('div');el.id='cvCon';el.className='cvcon';el.hidden=true;document.body.appendChild(el);el.addEventListener('click',cvConClick)}
  el.hidden=!on;if(on)cvConRender();return true}
function cvConTabs(P){return[['hangar','Hangar'],['tender','Tender'],['troops','Troops'],['intel','Intel'],['stealth','Stealth'],['prospector','Prospector'],['mining','Mining']].filter(([k])=>cvHas(P,k))}
function cvConRender(){const el=$('cvCon');if(!el||el.hidden)return;const P=S.player,p=W.player,T=cvConTabs(P);if(!T.length){el.hidden=true;return}if(!cvConTab||!T.some(x=>x[0]===cvConTab))cvConTab=T[0][0];
  let h=`<div class="cvc-h"><b>${esc(FAC(P.faction).hulls.corvette||'Corvette')} · console</b><span class="cvc-hold${P.cvHold?' on':''}">${P.cvHold?'HOLD FIRE':'Gunners free'} <kbd>${kb('cvhold')}</kbd></span><button class="btn sm" data-cv="close" aria-label="Close the console">✕</button></div>`;
  h+=`<div class="cvc-tabs">${T.map(([k,n])=>`<button class="obox${k===cvConTab?' on':''}" data-cv="tab" data-arg="${k}" aria-pressed="${k===cvConTab}">${n}</button>`).join('')}</div><div class="cvc-body">`;
  const k=cvConTab;
  if(k==='hangar'){cvFit(P.cvm).forEach((m,i)=>{if(m!=='hangar')return;const B=cvBerths(P,i);h+=`<div class="h3">Hangar · socket ${i+1}</div>`+B.map((b,j)=>`<div class="kv"><span>Berth ${j+1}</span><b>${b==='drones'?'2 guard drones':'1 fighter'}</b><button class="btn sm" data-cv="berth" data-arg="${i}:${j}">${b==='drones'?'Make it a fighter berth':'Make it a drone berth'}</button></div>`).join('')});
    const out=(p.drones||[]).filter(d=>d.alive&&!d.cvMine).length;h+=`<div class="kv"><span>Guard drones</span><b>${out} out · ${Math.max(0,((P.bay&&P.bay.drone)||0)-(typeof cvMineRack==='function'?cvMineRack(P):0))} in the bay (of ${cvGuardCap(P)})</b></div><p class="note">Drones launch and return as on any drone bay; the bay refills at docks. ${cvFighterBerth(P)?(P.hire?'Your hired wingman berths here: lost, the next comes twice as fast.':'A fighter berth takes a hired wingman (Jobs → Hire pilots at your power\'s station).'):''}</p>`}
  else if(k==='tender'){const near=W.ents.filter(o=>cvTendable(p,o)&&d3(o,p)<CVI.ten.R+o.st.radius);h+=`<div class="kv"><span>Stores</span><b>${Math.floor(cvStores(P))} / ${CVI.ten.max}</b></div><div class="kv"><span>Tending</span><b>${P.cvTenOff?'off':near.length?near.length+' ship'+(near.length>1?'s':'')+' within 400 m':'no one within 400 m'}</b><button class="btn sm" data-cv="ten">${P.cvTenOff?'Turn on':'Turn off'}</button></div>`+
    (near.length?`<div class="cvc-list">${near.slice(0,6).map(o=>`<div>${esc(shipLabel(o))} · hull ${Math.round(o.hull/o.st.hull*100)}% · shield ${Math.round(o.shield/(o.st.sCap||1)*100)}%</div>`).join('')}</div>`:'')+`<p class="note">Repairs hull, tops up shields and energy and reloads pilots' missile racks within 400 m. Hull repairs use stores; fill them at any dock (Loadout).</p>`}
  else if(k==='troops'){const B=W.cvB||{},T=B.tgt;h+=`<div class="kv"><span>Companies aboard</span><b>${P.troops==null?cvTroopMax(P):P.troops} of ${cvTroopMax(P)}</b></div><div class="kv"><span>Landing</span><b>${T&&T.alive?`on ${esc(shipLabel(T))} · ${Math.round(B.t/CVI.tro.land*100)}% · ${(T.cvBoard||0)} of ${CVI.tro.need} aboard`:'no target'}</b></div><p class="note">Target a hostile capital ship, take its shields down and its hull under ${Math.round(CVI.tro.frac*100)}%, and hold within ${CVI.tro.R} m: the troops land on their own. Two companies aboard take it, up to your limits (1 carrier, 2 destroyers, 3 escorts). Brood ships can't be boarded.</p>`}
  else if(k==='intel'){const cd=Math.max(0,Math.ceil((P.cvCl||0)-S.T)),R=cvRecon(P),nb=NEIGH[P.sector]||[];
    h+=`<div class="kv"><span>Radar</span><b>stealthed ships within ${CVI.radarR/1000} km · Lairs</b></div><div class="kv"><span>Markets</span><b>this system's stations and depots read live</b></div><div class="kv"><span>Unknown signals</span><b>out in the void: target one, hold within ${ANOM_R} m for ${ANOM_T} s to scan it</b></div><div class="kv"><span>Claim marker</span><b>${cd?'resets in '+cd+' s':'ready: hold 8 s in an unclaimed or breached outpost\'s ring'}</b></div>`;
    h+=`<div class="h3">Recon drones</div>`+R.map((D,i)=>{const st=D.sid&&S.T<D.at?`flying to ${DEF[D.sid].name}`:D.sid&&S.T<D.until?`on station over ${DEF[D.sid].name} · ${Math.ceil(D.until-S.T)} s`:S.T<D.ready?`recharging · ${Math.ceil(D.ready-S.T)} s`:'ready';return`<div class="kv"><span>Drone ${i+1}</span><b>${st}</b></div>`}).join('')+
      `<div class="cvc-row">${nb.map(s=>`<button class="btn sm" data-cv="rec" data-arg="${s}">Send to ${esc(DEF[s].name)}</button>`).join('')}</div><p class="note">What the suite learns is yours. It reaches your power only through an intel job that asks for it.</p>`}
  else if(k==='stealth'){h+=`<div class="kv"><span>Cloak</span><b>${p.stealth?'hidden beyond '+fmt(p.maskR)+' m':'off'}</b><button class="btn sm" data-cv="stl">${p.stealth?'Power up':'Cloak'} <kbd>${kb('stealth')}</kbd></button></div><div class="kv"><span>Reactor</span><b>${Math.round(p.energy/p.st.eCap*100)}%</b></div><p class="note">About 2 minutes on a full reactor. Hidden beyond ${fmt(CVI.stl.R)} m (${fmt(CVI.stl.Rt)} m with a Troop Bay). Your guns, your gunners firing, launching drones or boosting give you away: Hold Fire keeps the gunners quiet.</p>`}
  else if(k==='mining'){h+=cvMineHtml(P,p)}
  else if(k==='prospector'){const Q=W.cvProS,cd=Math.max(0,Math.ceil((P.cvPro||0)-S.T)),pl=PLANETS[W.sid];h+=`<div class="kv"><span>Survey</span><b>${Q?Math.round(Q.t/CVI.pro.t*100)+'%':cd?'resets in '+cd+' s':pl?'ready':'no planet here'}</b><button class="btn sm" data-cv="pro" ${Q||cd||!pl?'disabled':''}>Start survey</button></div>`+
    (pl?`<div class="kv"><span>${esc(pl.name)}</span><b>${prSites(W.sid).filter(s=>s.kn&&s.kn.player).length} of ${prSites(W.sid).length} ${pl.type==='gas'?'wells':'deposits'} charted</b></div>`:'')+`<p class="note">Finds gas band wells and ore deposits on this system's planet (not ruins: that is a scout's work). The data is yours.</p>`}
  h+='</div>';if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}
function cvConClick(ev){const b=ev.target.closest('[data-cv]');if(!b)return;const a=b.dataset.cv,arg=b.dataset.arg,P=S.player;let msg='';
  if(a==='close'){cvConToggle(false);return}if(a==='tab')cvConTab=arg;
  else if(a==='berth'){const[i,j]=arg.split(':').map(Number),B=cvBerths(P,i);B[j]=B[j]==='drones'?'fighter':'drones';const cap=cvDroneCap(P);if(((P.bay&&P.bay.drone)||0)>cap){recallPlayerDrones();msg=`The extra drones stay racked in the hangar until a dock takes them.`}else msg='Berth changed.';if(W.player&&!W.player.stealth)launchPlayerDrones()}
  else if(a.startsWith('mn')){msg=cvMineAct(a,arg)}
  else if(a==='ten'){P.cvTenOff=!P.cvTenOff}else if(a==='rec'){msg=cvReconSend(arg)}else if(a==='stl'){stealthOn()}else if(a==='pro'){msg=cvProStart()}
  if(msg)flash(msg);SFX.clunk&&SFX.clunk();cvConRender()}
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(cvConOpen()){const P=S.player;if(P.cls!=='corvette'||P.docked||W.dead)cvConToggle(false);else if(W.t-(W.cvConT||-9)>.5){W.cvConT=W.t;cvConRender()}}}catch(e){}return r},'568_cvconsole');}
// the console's look: a panel on the right, under the contacts
(()=>{const s=document.createElement('style');s.textContent=`.cvcon{position:fixed;right:16px;top:440px;width:360px;max-height:calc(100vh - 460px);overflow:auto;z-index:40;background:rgba(10,13,18,.92);border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:10px 12px;font-size:13px;color:#dfe5ee}
.cvcon[hidden]{display:none}.cvc-h{display:flex;align-items:center;gap:8px;margin-bottom:8px}.cvc-h b{flex:1;font-family:var(--f-display,inherit);letter-spacing:.06em;text-transform:uppercase}.cvc-hold{font-size:11px;opacity:.75}.cvc-hold.on{color:#ff9a4a;opacity:1}
.cvc-tabs{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px}.cvc-body .kv{display:flex;gap:8px;align-items:center;margin:4px 0}.cvc-body .kv span{opacity:.7;min-width:96px}.cvc-body .kv b{flex:1;font-weight:600}.cvc-body .h3{margin:8px 0 4px}.cvc-row{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0}.cvc-list{font-size:12px;opacity:.85;margin:4px 0 0 4px}`;document.head.appendChild(s)})();
// ---- (user, 29 Nov 2026) "Unclaimed outpost is going to have to add a line: if the pilot is in a corvette they need to fit an
// intel suite." Corvettes can't carry Control Markers; the Intel Suite is their claim marker. At a claimable outpost the
// prompt (and the reminder flash) says so: fit one, it's recharging, or it's claiming now, with the claim's progress.
function cvClaimWhy(P,o){if(!P||P.cls!=='corvette'||S.unb)return null;const pre=o.owner?'Defenses down. ':'Unclaimed outpost. ',nm=cvMod('intel')[1];
  if(!cvHas(P,'intel'))return pre+`In a corvette, fit an ${nm} to claim it (Corvette modules, at a dock): Control Markers fly in fighters and bombers only.`;
  if((P.cvCl||0)>S.T)return pre+`Your ${nm} is recharging: it claims again in ${Math.ceil(P.cvCl-S.T)} s.`;
  const f=cvClaimSide(P,o);if(!f)return pre+`Your ${nm} claims for a power you're sworn to or one you founded.`;
  const who=f==='player'?'you':FACTIONS[f]?FACTIONS[f].short:sideName(f),c=o.cap||{};
  if(c.p>0&&c.side===f)return`${nm} claiming ${o.name} for ${who}: ${Math.min(99,Math.floor(c.p*100))}%`;
  if(c.p>0&&c.side&&c.side!==f)return`${o.name}: ${sideName(c.side)} claiming ${Math.round(c.p*100)}%. Clear the ring to claim it for ${who}.`;
  return`Hold the ring: your ${nm} claims ${o.name} for ${who} in ${CVI.claimT} s.`}
{const o=opClaimPrompt;opClaimPrompt=function(P,op){try{const r=cvClaimWhy(P,op);if(r)return r}catch(e){console.error(e)}return o.apply(this,arguments)}}
{const o=cbWhy;cbWhy=function(P,op){try{const r=cvClaimWhy(P,op);if(r)return r}catch(e){console.error(e)}return o.apply(this,arguments)}}
// ---- (Matt, 9 Dec 2026) "Intel suites should work on unknown signals": a corvette with an Intel Suite sees, targets and
// scans unknown signals in the void the way a scout does (scoutSees gates only the signals), for the host and for a guest.
{const o=scoutSees;scoutSees=function(P){if(o.apply(this,arguments))return true;return!!P&&!P.docked&&P.cls==='corvette'&&cvHas(P,'intel')}}
