//@src 1094_basedefend.js
// ============================================================ your base, its fighters and your crews defend you in your own space (Matt, 12 Dec 2026)
// Matt: "my base, my fighters, my hires should protect me from criminals while in my space". What happened before, on the server:
// - The base's turrets fired at whatever was hostile to the 'player' side in range, judged by the server's own pilot (an idle
//   contractor), so an outlaw flying a power's flag under a letter of marque was never a target, even while it shot at you.
// - The hangar scrambled only for a hostile within 3,400 m of the depot or when the depot itself was hit: a gang jumping you
//   out at the rocks or a gate never launched a fighter, and fighters went home after 20 s with no hostile near the depot.
// - Your crews never flew at all: only the host's own crews took to space (157_crews.js), and on the server the host is the
//   server's pilot. Worse, a crew's off-screen mining stops while its system is open (130_depots.js), so a guest's miners
//   mined nothing while their owner was in the system.
// Now, in any open system where a pilot owns a base (a depot, station or colony) and that pilot is in flight there:
// - A criminal (an outlaw or its wing, or any Unbound ship) within DF.near of the pilot or of the base, and any hostile ship
//   attacking the pilot (its target or hunt is the pilot's ship), is the base's foe (W.dfFoes).
// - Foes count as hostile to the base's side (hostE): the turrets fire at them in range, and the shots of the base, its fighters
//   and crews hit them.
// - The hangar scrambles while there is a foe anywhere in the system, and its fighters go for the foe nearest the pilot.
// - Every pilot's crews fly on the server, not just the host's: each guest's depot and colony crews spawn as ships in an open
//   system as the host's do (so their miners mine there as well). Guards, idle crews and crews in fighting hulls go for the foes;
//   miners and haulers keep working (and run for the base when hit, as before).
// - Damage the base's turrets, fighters and crews do to a foe is credited to the base's owner (at.gk), so a bounty or kill pay
//   goes to the pilot, not to the server's own pilot.
// Nothing is made or moved: crew ships carry nothing (their hold goes to the base as before) and fighters come from the hangar's
// bays, so the ledger is untouched.
const DF={near:3500,every:.4};
function dfCrim(e){return!!e&&e.type==='ship'&&e.alive&&!e.rp&&!e.isPlayer&&!e.crewId&&e.side!=='player'&&!e.yielded&&(!!e.outId||!!e.outW||e.side==='pirate'||e.role==='pirate')}
// the bases in this system owned by a pilot: [{k, R (with x,y,z), sr (the S.stations key, or null for a colony)}]
function dfBases(){const L=[];if(!W||!S)return L;for(const id in S.stations||{}){const R=S.stations[id];if(R&&R.owner==='player'&&R.sid===W.sid&&!R.ccKey)L.push({k:R.pid||'me',R,sr:id})}
  for(const c of S.cols||[]){if(!c||c.owner!=='player'||c.sid!==W.sid)continue;let at=null;try{const g=pfGeo(c.sid);at=g&&g.ring}catch(e){}L.push({k:c.pid||'me',R:{x:at?at.x:0,y:at?at.y:0,z:at?at.z:0,sid:c.sid},sr:null})}return L}
function dfScan(){const w=W;w.dfFoes=null;w.dfBy=null;w.dfOwn=null;const B=dfBases();if(!B.length)return;const foes=new Set(),by=new Map(),own={};
  for(const b of B){own[b.k]=1;const P=pilotEntIn(w,b.k);if(!P||(P.isPlayer&&(S.player.docked||w.dead)))continue;
    for(const e of w.ents){if(e.type!=='ship'||!e.alive||e===P||e.rp||e.isPlayer||e.crewId||e.side==='player'||e.role==='limpet'||e.role==='drone')continue;if(mHid(e,P))continue;
      const atk=!!e.ai&&(e.ai.tgt===P||(e.ai.hunt===P&&w.t<(e.ai.huntUntil||0)));
      if((atk&&(dfCrim(e)||hostE('player',e)))||(dfCrim(e)&&(d3(e,P)<DF.near||d3(e,b.R)<DF.near))){foes.add(e);if(!by.has(e)||atk)by.set(e,{k:b.k,P,atk})}}}
  w.dfOwn=own;if(foes.size){w.dfFoes=foes;w.dfBy=by}}
// the foe a defender should take: one attacking its owner, nearest the owner, else the nearest
function dfPick(e,k){const w=W;if(!w||!w.dfFoes)return null;let best=null,bd=1e12;for(const f of w.dfFoes){if(!f.alive||!w.ents.includes(f))continue;const x=w.dfBy.get(f);if(k&&x&&x.k!==k)continue;
    const d=(x&&x.atk?d3(f,x.P)*.5:d3(f,e));if(d<bd){bd=d;best=f}}return best}
function dfOwnerOf(src){if(!S)return null;if(!src){const SE=W&&W.stationEnt;return SE&&SE.rec&&SE.rec.owner==='player'?SE.rec.pid||'me':null}
  if(src.hgSid){const R=S.stations[src.hgSid];return R&&R.owner==='player'?R.pid||'me':null}
  if(src.crewR!=null){const id=String(src.crewR);if(/^C\d+$/.test(id)){const c=(S.cols||[]).find(x=>'C'+x.id===id);return c?c.pid||'me':null}const R=S.stations[id];return R?R.pid||'me':null}return null}
// foes are hostile to the base's side
{const o=hostE;hostE=function(a,e){if(a==='player'&&e&&W&&W.dfFoes&&W.dfFoes.has(e))return true;return o.apply(this,arguments)}}
// every pilot's crews fly on the host, not just the host pilot's own
{const o=crewMine;crewMine=function(P){const f=o.apply(this,arguments);if(!NET.host)return f;return R=>f(R)||!!(R&&R.owner==='player'&&(R.kind==='depot'||R.kind==='colony')&&R.pid&&!!lairOwner({pid:R.pid}))}}
// a crew in a fighting hull, on guard or idle goes for a foe threatening its owner
{const o=crewThink;crewThink=function(e,dt){try{if(e&&W&&W.dfFoes&&!NET.cl&&(e.job==='guard'||e.job==='idle'||!(DEP.mine[e.cls]||DEP.haul[e.cls]))){const k=dfOwnerOf(e),t=dfPick(e,k);
      if(t){e.ai.t-=dt;e.life+=dt;e.mining=null;e.thrusting=false;e.boosting=false;e.ai.tgt=t;fight(e,t,dt);return}}}catch(err){console.error(err)}return o.apply(this,arguments)}}
// the hangar's fighters go for the foes (a returning fighter turns back)
{const o=npcThink;npcThink=function(e,dt){try{if(e&&e.hgSid&&e.hgSid===(W&&W.sid)&&W.dfFoes&&!NET.cl&&e.ai){const R=S.stations[e.hgSid];if(R&&R.owner==='player'){const t=dfPick(e,R.pid||'me');
      if(t){const ai=e.ai;ai.t-=dt;e.life+=dt;e.mining=null;e.thrusting=false;if(jamDark(e)){e.boosting=false;return}if(e.role==='hgret')e.role='patrol';ai.tgt=t;fight(e,t,dt);return}}}}catch(err){console.error(err)}return o.apply(this,arguments)}}
// the hangar scrambles while a foe is anywhere in the system (as if the depot had just been hit; put back at once). A player's
// depot launched its fighters with the faction 'player', which has no faction record, so their first shot threw ("reading 'shot'")
// and they never fired: a player's fighters fly their owner's faction colours (the side stays 'player').
function dfHgFac(R){if(!R||R.owner!=='player'||!W)return;const P=lairOwner({pid:R.pid||'me'})||S.player,f=P&&FACTIONS[P.faction]?P.faction:'halcyon';for(const e of W.ents)if(e.hgSid===W.sid&&e.alive&&!FAC(e.fac))e.fac=f}
{const o=hgLive;hgLive=function(dt){const SE=W&&W.stationEnt,R=SE&&SE.rec;if(NET.cl||!R||R.owner!=='player')return o.apply(this,arguments);
  try{if(W.dfFoes&&[...W.dfFoes].some(f=>f.alive)){const lh=SE.lastHit;SE.lastHit=W.t;try{return o.apply(this,arguments)}finally{SE.lastHit=lh}}return o.apply(this,arguments)}finally{try{dfHgFac(R)}catch(err){}}}}
// damage the base's turrets, fighters and crews do to a foe is the owner's
{const o=dmgRec;dmgRec=function(e,src,at,d){try{if(src==='player'&&e&&W&&W.dfFoes&&W.dfFoes.has(e)&&at&&typeof at==='object'&&!at.gk&&!(at.src&&(at.src.isPlayer||at.src.rp))){const k=dfOwnerOf(at.src||null);if(k&&!isMe(k))at.gk=k}}catch(err){}return o.apply(this,arguments)}}
{WORLD_H.on(null,o=>function(dt){if(W&&!NET.cl&&S&&!S.training){W.dfT=(W.dfT||0)-dt;if(W.dfT<=0){W.dfT=DF.every;try{dfScan()}catch(err){console.error(err)}}}return o.apply(this,arguments)},'1094_basedefend');}
