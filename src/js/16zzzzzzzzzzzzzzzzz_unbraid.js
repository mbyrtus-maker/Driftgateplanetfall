//@src 16zzzzzzzzzzzzzzzzz_unbraid.js
// ============================================================ the Unbound raid, they never raze or capture (user, 2 Dec 2026)
// The user: "Unbound don't destroy depots or stations, they raid them and retreat."
// When the Unbound break a depot, capital station or freeport (its hull would reach zero), they carry off a tenth of the owner's
// stores (shipped to the Unbound by the plunder haul, frShip: mass conserved, the ledger stays exact), every Unbound ship in the
// system withdraws, and the station is left crippled: 1 hull, dark for 40 s. When they breach an outpost they strip its stores
// and withdraw; they never capture it. Out of sight the same: an Unbound assault that wins is a raid.
const UNBRAID={share:.1,dark:40};
function unbPlunder(R){const owner=R.owner,got={};const st=owner==='neutral'?R.stock||{}:S.econ.stock[owner]||{};for(const k in st){const m=Math.floor((st[k]||0)*UNBRAID.share);if(m>0)got[k]=inv.take(st,k,m)}
  if(Object.keys(got).length)frShip('pirate',R.sid,got,'plunder','plunder');return got}
function unbOutPlunder(o){const got={};for(const k in o.stock||{}){const m=Math.floor(o.stock[k]||0);if(m>0)got[k]=inv.take(o.stock,k,m)}if(Object.keys(got).length)frShip('pirate',o.sector,got,'plunder','plunder');return got}
function unbWithdraw(){for(const e of W.ents)if(e.npc&&e.alive&&sideNorm(e.side)==='pirate'&&(e.role==='strike'||e.role==='raider'||e.role==='pirate'||e.evId!=null)){e.role='flee';e.ai.tgt=null}
  for(const ev of S.events)if(ev.type==='offensive'&&ev.att==='pirate'&&ev.sector===W.sid&&ev.stage==='engaged')ev.raided=S.T}
function unbRaidNote(name,got,owner){const t=invMass(got);if(friendSide(owner)||covered(W.sid))feed(`Unbound raiders broke ${name}${t?` and carried off ${t} t of stores`:''}, then withdrew.`,friendSide(owner)?'bad':'news')}
// live: a station the Unbound break is raided, not razed
// (3 Dec 2026, user: "the Unbound should drop the shields, raid and leave") the raid comes when they take the shield down, not
// when the hull breaks: the stores are carried off and the raiders withdraw, the station left as it is, its shield rebooting
{const o=damageStation;damageStation=function(E,dmg,by){const R=E&&E.rec;if(!R||NET.cl||sideNorm(by)!=='pirate'||R.kind==='hive'||R.owner==='brood')return o.apply(this,arguments);
  const sh0=E.shield||0,r=o.apply(this,arguments);
  // their jammers hold the station's defences down (dark: no shield, no guns) while they load up and get away; the hull is untouched
  if(sh0>0&&(E.shield||0)<=0&&R.hull>1&&S.stations[R.sid]===R&&!(R.raidT&&S.T-R.raidT<60)){R.raidT=S.T;E.offline=Math.max(E.offline||0,W.t+UNBRAID.dark);const got=unbPlunder(R);unbWithdraw();unbRaidNote(R.name,got,R.owner);return r}
  if(R.hull<=1&&S.stations[R.sid]===R&&!(E.offline>W.t+UNBRAID.dark-1)&&!(R.raidT&&S.T-R.raidT<60)){R.hull=Math.max(1,R.hull);R.raidT=S.T;E.offline=Math.max(E.offline||0,W.t+UNBRAID.dark);const got=unbPlunder(R);unbWithdraw();unbRaidNote(R.name,got,R.owner)}return r}}
// the hull-zero rule razes a depot: when the Unbound strike the last blow, keep it standing (the raid above takes over)
{const o=razeStation;razeStation=function(sid,by){if(sideNorm(by)==='pirate'){const R=S.stations[sid];if(R&&R.owner!=='brood'&&R.kind!=='hive'){R.hull=Math.max(1,R.hull||0);if(!(R.raidT&&S.T-R.raidT<60)){R.raidT=S.T;const got=unbPlunder(R);if(W&&W.sid===sid){if(W.stationEnt&&W.stationEnt.rec===R)W.stationEnt.offline=Math.max(W.stationEnt.offline||0,W.t+UNBRAID.dark);unbWithdraw();unbRaidNote(R.name,got,R.owner)}}return}}return o.apply(this,arguments)}}
// live: an outpost the Unbound breach is stripped, not taken
{const o=damageOutpost;damageOutpost=function(E,dmg,by){const ob=E&&E.o,was=ob&&ob.breached;const r=o.apply(this,arguments);try{if(ob&&!was&&ob.breached&&sideNorm(by)==='pirate'){ob.raidT=S.T;const got=unbOutPlunder(ob);unbWithdraw();unbRaidNote(ob.name,got,ob.owner)}}catch(e){}return r}}
{const o=capture;capture=function(ob,side){if(sideNorm(side)==='pirate'){ob.raidT=S.T;unbOutPlunder(ob);ob.shield=oStats(ob).sMax;return}return o.apply(this,arguments)}}
// out of sight: an Unbound assault that wins raids the station instead of razing or taking it
{const o=resolveSiege;resolveSiege=function(ev){if(ev.att!=='pirate')return o.apply(this,arguments);const R=S.stations[ev.st];const raz=razeStation,cap=captureDepot;let won=false;
  razeStation=function(sid,by){if(sideNorm(by)==='pirate'){won=true;return}return raz.apply(this,arguments)};captureDepot=function(sid,by){if(sideNorm(by)==='pirate'){won=true;return}return cap.apply(this,arguments)};
  try{o.apply(this,arguments)}finally{razeStation=raz;captureDepot=cap}
  if(won&&R&&S.stations[ev.st]===R){R.hull=Math.max(1,Math.min(R.hull,1));R.raidT=S.T;const got=unbPlunder(R);if(covered(ev.sector)||friendSide(R.owner))feed(`Unbound raiders broke ${R.name}: ${invMass(got)} t of stores carried off.`,friendSide(R.owner)?'bad':'news')}}}
// ---- haulers (user, 2 Dec 2026: "unbound aren't really interested in killing a hauler, they want to steal its cargo"): live, once
// Unbound fire takes a freighter's shield down it heaves to and hands over what raiders can carry (RAID.carry t, the most
// valuable first), shipped to the Unbound as plunder; the raiders then leave it be (it is no longer their target) and it sails
// on with the rest. Out of sight the same (raidFight). Other raiders, powers at war and the Brood, still destroy haulers.
{const o=damageShip;damageShip=function(e,dmg,srcSide){const r=o.apply(this,arguments);try{if(e&&!NET.cl&&!e.yielded&&e.alive&&(e.role==='hauler'||e.role==='trader')&&sideNorm(srcSide)==='pirate'&&(e.shield||0)<=0){
    e.yielded=W.t;   /* jammed: its guns stay down for UNBRAID.dark s while the raiders get away (user, 3 Dec 2026; shellFire below) */
    const got=raidGrab(e.load||{},RAID.carry,1);if(Object.keys(got).length)frShip('pirate',W.sid,got,'plunder','plunder');S.robbed=(S.robbed||0)+1;
    for(const x of W.ents)if(x.ai&&x.ai.tgt===e&&sideNorm(x.side)==='pirate')x.ai.tgt=null;
    if(e.ai)e.ai.evade={from:null,until:W.t+20,jk:rnd(0,TAU)};
    if(friendSide(e.side)||W===LW)feed(`A ${fShort(e.side)} freighter heaved to and handed ${invMass(got)} t of cargo to Unbound raiders.`,friendSide(e.side)?'warn':'news')}}catch(err){}return r}}
{const o=hostE;hostE=function(a,e){if(e&&e.yielded&&sideNorm(a)==='pirate')return false;return o.apply(this,arguments)}}

// a robbed hauler's guns stay jammed while the raiders get away (user, 3 Dec 2026)
for(const nm of['shellFire','fire']){const o=window[nm]||(nm==='fire'?fire:shellFire);const f=function(e){if(e&&e.yielded&&!e.isPlayer&&W.t-e.yielded<UNBRAID.dark)return;return o.apply(this,arguments)};if(nm==='fire')fire=f;else shellFire=f}
