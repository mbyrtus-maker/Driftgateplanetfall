//@src persist/982_newdepot.js
// A new company Depot is protected for two days (Matt, 11 Dec 2026: "A players new depot should probably get a couple of days of
// protection since its very likely there's large factions in the game"; PLANETFALL_DESIGN.md, "A new company Depot is protected
// for two days"). Persistent galaxy only (S.glen==='persist'). Nothing is made or lost: the rule only keeps attacks off.
// - Which: every Depot a company builds (from a Depot Kit, or a Lair raised to a Depot: depMake), from the moment it stands.
//   A base taken by force (stormed, flipped) gets the 2-hour capture hold (948_comeback.js) instead.
// - How long: NDP.t seconds of galaxy time, 48 hours. The server's galaxy runs in real time and doesn't stop while the owner is
//   offline, so it is 48 real hours from the build.
// - What it means: no side can hurt, take, raze, board or sabotage it. Off every AI strike list (R.grace: planned offensives,
//   Brood surges; and campaign targets), no siege by capitals, no damage from any gun (its shield holds), no capture or razing
//   (including the Unbound's raids), no assault or boarding, no sabotage or sabotage scheme against it.
// - Ends early when its owner strikes first: the owning pilot damaging another side's station (not the Brood's or the Unbound's,
//   so clearing the Brood is free) ends the protection of all their Depots at once.
const NDP={t:48*3600};
const ndpOn=()=>!!(S&&S.glen==='persist');
function ndpProt(R){return!!(R&&ndpOn()&&R.owner==='player'&&R.ndp>S.T)}
function ndpEnd(pid,why){let n=0;for(const sid in S.stations){const R=S.stations[sid];if(!ndpProt(R)||(R.pid||'me')!==pid)continue;R.ndp=0;R.grace=Math.min(R.grace||0,S.T);n++}
  if(n)try{keyFeed(pid,`Your new Depot${n>1?'s are':' is'} no longer protected: ${why}.`,'warn')}catch(e){}return n}
// every new company Depot
{const o=depMake;depMake=function(P){const R=o.apply(this,arguments);try{if(R&&ndpOn()){R.ndp=S.T+NDP.t;R.grace=Math.max(R.grace||0,R.ndp)}}catch(e){console.error(e)}return R}}
function ndpMsg(r){return ndpOn()&&String(r).startsWith('✓')?r+` New Depots are protected for ${Math.round(NDP.t/3600)} hours: nobody can attack, board or sabotage it unless you attack another side's station first.`:r}
{const o=depFresh;depFresh=function(P){return ndpMsg(o.apply(this,arguments))}}
{const o=depFromLair;depFromLair=function(P,L){return ndpMsg(o.apply(this,arguments))}}
// campaigns pick targets without R.grace: leave a protected Depot out
{const o=campTargets;campTargets=function(f){const r=o.apply(this,arguments);try{if(ndpOn()&&Array.isArray(r))return r.filter(x=>{const s=x&&(x[0]||x);return!(s&&s.st&&ndpProt(S.stations[s.st]))})}catch(e){console.error(e)}return r}}
// capitals don't lay siege to it
{const o=capSiegeAt;capSiegeAt=function(sid,t){try{if(ndpProt(S.stations[sid]))return false}catch(e){}return o.apply(this,arguments)}}
// no damage from any gun; the owner's own attack on another side's station ends their protection
{const o=damageStation;damageStation=function(E,dmg,by,kind,src){try{if(ndpOn()&&E&&E.rec){
    if(ndpProt(E.rec)){if(by==='player'&&!(src&&src.rp)&&W.t-(W.ndpT||-99)>6){W.ndpT=W.t;flash('That Depot is new and protected: it can\'t be attacked yet.',true)}return}
    const tgt=E.rec.owner;if(by==='player'&&tgt!=='brood'&&tgt!=='pirate'&&tgt!=='unbound'){const pid=src&&src.rp?src.rp:pkeyOf(S.player);if(pid&&(E.rec.owner!=='player'||(E.rec.pid||'me')!==pid))ndpEnd(pid,`you attacked ${E.rec.name}`)}}}catch(e){console.error(e)}
  return o.apply(this,arguments)}}
// no capture or razing by anyone (the Unbound's raids come through here too); starving out is not an attack
{const o=captureDepot;captureDepot=function(sid,side){try{const R=S.stations[sid];if(ndpProt(R)){R.hull=Math.max(R.hull||0,1);return}}catch(e){}return o.apply(this,arguments)}}
{const o=razeStation;razeStation=function(sid,by){try{const R=S.stations[sid];if(ndpProt(R)&&by!=='starve'){R.hull=Math.max(R.hull||0,1);return}}catch(e){}return o.apply(this,arguments)}}
// no assault, boarding or sabotage
{const o=asbTargets;asbTargets=function(){const r=o.apply(this,arguments);try{if(ndpOn())return r.filter(t=>!(t&&t.e&&ndpProt(t.e.rec)))}catch(e){}return r}}
{const o=bdCanWalk;bdCanWalk=function(t){try{if(t&&t.e&&ndpProt(t.e.rec))return false}catch(e){}return o.apply(this,arguments)}}
{const o=sabTargets;sabTargets=function(R){try{if(ndpProt(R))return[]}catch(e){}return o.apply(this,arguments)}}
{const o=sabMay;sabMay=function(R,P){try{if(ndpProt(R))return'This Depot is new and protected: it can\'t be sabotaged yet.'}catch(e){}return o.apply(this,arguments)}}
