//@src 16zzzzn_assault.js
// ============================================================ Planetfall: assault bays and boarding (24 Nov 2026)
// The user: "We should probably create a utility or cargo mod for haulers now to become assault ships and hold troops. The
// player would get an alert when the target - capital ship / station / depot / forge or colony - could be assaulted, then they
// can get close to the hull of the target or landing zone of the colony, land and disembark their troops."
//  - The Assault Bay is a utility for haulers (Light Hauler, Hauler, Heavy Hauler): troops ride only in one, about one company
//    per 12 t of hold, a quarter more each grade. Freeports stock it and it can be fabricated.
//  - With troops aboard you're alerted when something near you can be assaulted: a hostile station or depot with its shields
//    down, an outpost (forge, mine, refinery...) with its shields down, a hostile capital ship crippled (shields down, hull
//    under half), or a colony's drop zone in a ground war you fight in.
//  - Close within reach of the hull (slow, under 80 m/s relative) and press F: your companies cross over and fight the garrison
//    for eight seconds. Win and the station or depot flies your sworn power's flag, the outpost is yours (or your power's), the
//    capital ship is taken as a prize and scuttled (prize money). Lose and the companies are lost.
//  - Colonies: land beside a drop zone and press F, as before.
const ASB={hauls:['courier','freighter','bulker'],per:12,gradeK:.25,relV:80,fight:8,gar:{core:12,depot:6,outpost:4,frigate:5,escort:5,destroyer:5,carrier:5,station:[6,6,6,6,6]},prize:4000,pay:{core:6000,depot:3000,outpost:1500},alertGap:60};
UTIL.abay={name:'Assault Bay',desc:'Haulers only: a troop deck in the hold. Carries about a company per 12 t of hold (a quarter more each grade), to storm gates, board stations, depots, outposts and crippled capital ships, and land at colony drop zones.'};
PART.abay='pt_abay';PART_RC.abay={plate:6,wire:3,coil:1};PART_COL.abay='#ff9a6b';ITEMS.pt_abay={name:UTIL.abay.name,recipe:PART_RC.abay,col:PART_COL.abay,part:'abay'};ITEM_ORDER.push('pt_abay');CRAFTABLE.push('pt_abay');try{BR_PLAIN.push('abay')}catch(e){}
// (STEP 4, 6 Dec 2026) the garrison by target type, all in ASB.gar: today every capital ship is 5 (the old 'frigate' value) and a
// player-built Station counts as a depot (6) at every level; the user's proposed ladders (escort 3 / destroyer 5 / carrier 8;
// Station 8 to 16 by level) wait for live test battles. Multiplied by (0.4 + hull left) as before.
function asbCapKind(tok){return!tok?'frigate':isEsc(tok)?'escort':isCar(tok)?'carrier':'destroyer'}
function asbStaLvl(R){try{return R&&R.pst?clamp(staLvl(R)|0,1,5):0}catch(e){return 0}}
function asbGarOf(t){const G=ASB.gar;if(t.k==='frigate'){const v=G[asbCapKind(t.e&&t.e.tok)];return v!=null?v:G.frigate}if(t.k==='depot'){const R=t.e&&t.e.rec,l=asbStaLvl(R);if(l&&G.station&&G.station[l-1]!=null)return G.station[l-1]}return G[t.k]}
function asbHauler(P){return ASB.hauls.includes((P||S.player).cls)}
pwCap=function(){const p=W&&W.player,P=S.player;if(!p||!fitHas(P,'abay')||!asbHauler(P))return 0;const g=fitUG(P,'abay')||1;return Math.max(1,Math.floor((p.st.cargo||10)/ASB.per*(1+ASB.gradeK*(g-1))))};
// troops without a bay can't board (load them only into a fitted hauler)
{const o=pwTroopAct;pwTroopAct=function(a){if((a==='load'||a==='buy')&&pwCap()<=0){dockErr=asbHauler()?'Fit an Assault Bay to carry troops.':'Troops ride only in a hauler fitted with an Assault Bay.';return}return o.apply(this,arguments)}}
// ---- what can be assaulted here
function asbTargets(){const p=W&&W.player,out=[];if(!p||pfIn(p))return out;const P=S.player,mine=P.sworn||'player';
  const SE=W.stationEnt;if(SE&&SE.rec&&SE.fac!=='neutral'&&hostile('player',SE.fac)&&(SE.shield<=1||(SE.offline||0)>W.t))out.push({k:SE.rec.kind==='core'?'core':'depot',e:SE,name:SE.name||SE.rec.name,r:(SE.r||240)});
  const OE=W.outpostEnt;if(OE&&OE.o&&OE.o.owner&&OE.o.owner!=='player'&&OE.o.owner!==mine&&hostile('player',OE.o.owner)&&((OE.o.shield||0)<=1||OE.o.breached))out.push({k:'outpost',e:OE,name:OE.o.name,r:(OE.r||95)});
  for(const e of W.ents)if(e.role==='frigate'&&e.alive&&hostile('player',e.side)&&e.shield<=1&&e.hull<e.st.hull*.5)out.push({k:'frigate',e,name:e.name||'capital ship',r:e.st.radius});
  return out}
function asbNear(){const p=W.player;let b=null,bd=1e9;for(const t of asbTargets()){const d=d3(t.e,p)-t.r;if(d<bd){bd=d;b=t}}return b?{t:b,d:bd}:null}
function asbAlertTick(){const P=S.player;if(!(P.troops>0)||P.docked||W.dead)return;W.asbSeen=W.asbSeen||{};for(const t of asbTargets()){const id=t.k+':'+(t.e.id||t.name);if(W.t-(W.asbSeen[id]||-999)<ASB.alertGap)continue;W.asbSeen[id]=W.t;
  feed(`⚔ ${t.name} can be boarded: close on its hull (under ${ASB.relV} m/s) and press ${kb('mine')} to send ${P.troops} compan${P.troops===1?'y':'ies'} across.`,'warn');SFX.ping&&SFX.ping()}
  if(pfIn(W.player)&&PLANETS[W.sid]){const w=S.pw&&S.pw[W.sid];if(w&&w.war&&w.war.ph==='ground'&&pwMine(W.sid)){const id='col:'+W.sid;if(W.t-(W.asbSeen[id]||-999)>ASB.alertGap){W.asbSeen[id]=W.t;feed(`⚔ The drop zones on ${PLANETS[W.sid].name} are open: land beside one and press ${kb('mine')} to put your ${P.troops} compan${P.troops===1?'y':'ies'} ashore.`,'warn')}}}}
// ---- boarding
function asbKey(){const p=W&&W.player,P=S.player;if(!p||P.docked||W.dead||NET.cl||pfIn(p)||W.asb)return false;const n=asbNear();if(!n)return false;const t=n.t;if(n.d>Math.max(120,t.r*.6))return false;
  if(!(P.troops>0)){flash('No troops aboard: an Assault Bay carries them.',true);return true}
  const rv=hyp(p.vx-(t.e.vx||0),p.vy-(t.e.vy||0),p.vz-(t.e.vz||0));if(rv>ASB.relV){flash(`Too fast to board: match speed (${Math.round(rv)} m/s, under ${ASB.relV}).`,true);return true}
  if((t.k==='core'||t.k==='depot')&&!P.sworn&&!(t.e.rec&&t.e.rec.was)){flash('An unsworn pilot can\'t hold a station: swear to a power first.',true);return true}
  const n0=P.troops;P.troops=0;W.asb={t,n:n0,t0:W.t};SFX.clunk&&SFX.clunk();flash(`Boarding ${t.name}: ${n0} compan${n0===1?'y':'ies'} away.`);return true}
function asbTick(){const B=W&&W.asb;if(!B)return;const t=B.t,p=W.player;if(Math.random()<.3&&t.e){const a=Math.random()*TAU;fxSpark&&fxSpark({x:t.e.x+Math.cos(a)*t.r*.8,y:t.e.y+(Math.random()-.5)*t.r*.5,z:t.e.z+Math.sin(a)*t.r*.8},'#ffd9a0',6)}
  if(W.t-B.t0<ASB.fight)return;W.asb=null;const P=S.player;
  const hk=t.k==='frigate'?t.e.hull/t.e.st.hull:t.k==='outpost'?.6:(t.e.rec?t.e.rec.hull/t.e.rec.hMax:.5);let A=B.n,G=asbGarOf(t)*(.4+hk);
  for(let i=0;i<40&&A>0&&G>0;i++){const a=A,g=G;A-=g*.3*(.6+Math.random()*.8);G-=a*.3*(.6+Math.random()*.8)}
  if(G>0){feed(`✕ The boarding of ${t.name} failed: your ${B.n} compan${B.n===1?'y':'ies'} were lost.`,'bad');return}
  const left=Math.max(0,Math.floor(A));
  if(t.k==='frigate'){const e=t.e,T=S.econ.treasury,payer=P.sworn||'neutral',prize=Math.min(ASB.prize,T[payer]||0);T[payer]-=prize;P.credits+=prize;try{damageShip(e,e.hull+e.shield+1e5,'player',e,'kinetic')}catch(err){}feed(`✓ Your troops took ${t.name}: a prize crew scuttled her. Prize money ${fmt(prize)} cr${P.sworn?' from '+sideName(P.sworn):' from the Compact prize court'}.`,'good');P.troops=Math.min(pwCap(),left);return}
  if(t.k==='outpost'){const o=t.e.o,prev=o.owner;capture(o,P.sworn||'player');if(P.sworn){const T=S.econ.treasury,q=Math.min(ASB.pay.outpost,T[P.sworn]||0);T[P.sworn]-=q;P.credits+=q;if(q)feed(`${sideName(P.sworn)} paid ${fmt(q)} cr for the outpost.`,'good')}if(FAC_IDS.includes(prev))standHit(P,prev,40,'outpost');feed(`✓ Your troops took ${o.name}${P.sworn?' for '+sideName(P.sworn):''}.`,'good');return}
  asbBaseWin(t,P)}
// a station or depot taken (by the eight-second fight, or on foot from its command console): your own fallen base comes back to you;
// any other goes to your sworn power, which pays for it
function asbBaseWin(t,P){const R=t.e.rec,prev=R.owner;if(R.was&&!P.sworn){fallRetake(R,P);feed(`✓ Your troops retook your ${R.pst?'station':'depot'} in ${DEF[R.sid].name}.`,'good');return}
  captureDepot(R.sid,P.sworn);{const T=S.econ.treasury,q=Math.min(ASB.pay[t.k]||0,T[P.sworn]||0);T[P.sworn]-=q;P.credits+=q;if(q)feed(`${sideName(P.sworn)} paid ${fmt(q)} cr for the ${t.k==='core'?'station':'depot'}.`,'good')}if(FAC_IDS.includes(prev))standHit(P,prev,60,'station');standWork(P,P.sworn,15,'station taken');feed(`✓ Your troops took ${R.name} for ${sideName(P.sworn)}.`,'good')}
{const o=pwKey;pwKey=function(){try{if(asbKey())return true}catch(e){console.error(e)}return o.apply(this,arguments)}}
{const o=playerUpdate;playerUpdate=function(dt){const r=o.apply(this,arguments);try{if(W&&W.player&&!NET.cl){W.asbA=(W.asbA||0)+dt;if(W.asbA>1){W.asbA=0;asbAlertTick()}asbTick()}}catch(e){console.error(e)}return r}}
// the F key in any space sector (the planets' key handler covers only planet systems)
addEventListener('keydown',e=>{try{if(e.repeat||!S||!W||!W.player)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;if(!$('dock').hidden)return;
  if(e.code!==(KEYB.mine||KEY_DEF.mine))return;if(pfIn(W.player)||PLANETS[W.sid])return;if(asbKey()){e.preventDefault();e.stopImmediatePropagation()}}catch(err){console.error(err)}},true);
// HUD: the boarding countdown, and the prompt when in reach
{const o=drawOverlay;drawOverlay=function(){const r=o.apply(this,arguments);try{if(!S)return r;const p=W&&W.player,P=S.player;if(!p||P.docked||W.dead||pfIn(p))return r;const c0=octx;c0.save();c0.font='600 13px "JetBrains Mono",monospace';c0.textAlign='center';
  if(W.asb){c0.fillStyle='rgba(255,180,120,.95)';c0.fillText(`BOARDING ${W.asb.t.name.toUpperCase()} · ${Math.max(0,Math.ceil(ASB.fight-(W.t-W.asb.t0)))} s`,VW/2,110)}
  else if(P.troops>0){const n=asbNear();if(n){c0.fillStyle=n.d<=Math.max(120,n.t.r*.6)?'rgba(127,227,160,.95)':'rgba(236,228,207,.85)';c0.fillText(n.d<=Math.max(120,n.t.r*.6)?`${kb('mine')}: board ${n.t.name} with ${P.troops} compan${P.troops===1?'y':'ies'}`:`${n.t.name} can be boarded · close to ${Math.round(Math.max(0,n.d))} m of its hull`,VW/2,110)}}
  c0.restore()}catch(e){console.error(e)}return r}}
