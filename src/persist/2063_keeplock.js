// ============================================================ A target stays targeted and locked while you fight it (Matt, 23 Dec 2026; persistent galaxy only)
// Matt: "Targeted a pirate started shooting, got the message he wasn't locked and I couldn't get the machine gun lead indicator or
// more missiles to fire.   Serious issues with targeting and enemies still."
// Two faults, both only on a guest's screen (so for every pilot on the galaxy server):
//  1. The server sends each ship whole every 2 s. When its class, side or role had changed since, applySnap threw the ship's object
//     away and made a new one, and the target, which pointed at the old object, was dropped, with the missile lock and the lead
//     marker. A role changes in the middle of a fight: a pirate wing that has lost most of its ships turns to 'flee', an outlaw or
//     a contract's raider to 'leave', an escort whose freighter died to 'patrol'. Now a change of role alone keeps the
//     object, and a ship that does have to be rebuilt (a new class or side) hands its target, lock and friendly target on.
//  2. A ship can be hostile to you without its side being so (an outlaw flying a power's flag, a ship that fired on you, a ship you
//     hit twice: 1289_hitflip.js, 1346_atklock.js). Missiles locked on it, but everything else asked only about its side: no
//     lead marker, a green "friendly" bracket and panel, no hostile row in Contacts, Q, Z and swarms passed it over, and a corvette's
//     gunners held their fire. While those draw or choose, such a ship flies a stand-in side 'fc:~<side>:<colour>' (the form
//     1349_shipcol.js uses) that hostile reads as an enemy of yours and names and colours read as the real side.
const KL={n:0};
function klErr(e){if(!KL.err)KL.err=console.error(e)||1}

// ---- 1. the same ship keeps its object, or hands on what pointed at it
const klSolid=r=>r==='frigate'||r==='pilot';
{const o=applySnap;applySnap=function(m){const w=LW,was=[];
  try{if(w&&w.pup&&m&&m.sid===w.sid&&m.e)for(const r of m.e){if(!(r.length>16))continue;const e=w.pup[r[0]];if(!e)continue;
    if(e.role!==r[4]&&e.cls===r[3]&&e.side===r[1]&&!klSolid(e.role)&&!klSolid(r[4]))e.role=r[4];
    was.push(e)}}catch(err){klErr(err)}
  // a target dropped while the rows are read (by a layer further in) is put back only if its ship is still here
  const t0=w&&w.tgt,l0=w&&w.lock&&w.lock.ref,f0=w&&w.ftgt,ret=o.apply(this,arguments);
  try{for(const e of was){const x=w.pup[e.id];if(!x||x===e)continue;
    if(t0&&t0.kind==='ship'&&t0.ref===e&&(!w.tgt||w.tgt===t0)){t0.ref=x;w.tgt=t0}if(l0===e&&w.lock&&w.lock.ref===e)w.lock.ref=x;if(f0===e&&w.ftgt===e)w.ftgt=x}}catch(err){klErr(err)}
  return ret}}

// ---- 2. hostile to you by what it did, whatever its flag
function klFoe(s){return typeof s==='string'&&s.startsWith('fc:')&&s.includes('~')}
function klReal(s){while(typeof s==='string'&&s.startsWith('fc:'))s=scReal(s);return typeof s==='string'&&s[0]==='~'?s.slice(1):s}
{const o=hostile;hostile=function(a,b){if(KL.n){const x=klFoe(a),y=klFoe(b);if(x||y){if(x&&b==='player'||y&&a==='player')return true;return o.call(this,klReal(a),klReal(b))}}return o.apply(this,arguments)}}
{const o=friendSide;friendSide=function(s){if(KL.n&&klFoe(s))return false;return o.apply(this,arguments)}}
{const o=sideName;sideName=function(s){return o.call(this,KL.n?klReal(s):s)}}
{const o=hullName;hullName=function(s,c){return o.call(this,KL.n?klReal(s):s,c)}}
function klSwap(L,fn,all){const sw=[];try{if(W&&S&&S.player)for(const e of L||W.ents)if(e.type==='ship'&&e.alive&&!e.isPlayer&&!klFoe(e.side)&&(hfMineFoe(e)||all&&klMay(e))&&!hostile('player',e.side))sw.push([e,e.side]);
    for(const[e,s]of sw)e.side='fc:~'+s+':'+sideCol(s)}catch(err){klErr(err)}
  if(!sw.length)return fn();KL.n++;try{return fn()}finally{KL.n--;for(const[e,s]of sw)e.side=s}}
{const o=drawOverlay;drawOverlay=function(){return klSwap(null,()=>o.apply(this,arguments))}}
{const o=drawRadar;drawRadar=function(){return klSwap(null,()=>o.apply(this,arguments))}}
{const o=targetNearest;targetNearest=function(){return klSwap(null,()=>o.apply(this,arguments))}}
{const o=targetAhead;targetAhead=function(){return klSwap(null,()=>o.apply(this,arguments))}}
HUD_H.on(null,o=>function(){return klSwap(null,()=>o.apply(this,arguments))},'2063_keeplock');
// flying: only the target, and only while the ship turns to face it (Z leads it) or a new course could take its place
{const o=playerUpdate;playerUpdate=function(){const T=W&&W.tgt;if(T&&T.kind==='ship'&&T.ref&&(keys.KeyZ||(S.player&&S.player.route!==routeSeen)))return klSwap([T.ref],()=>o.apply(this,arguments));return o.apply(this,arguments)}}
// the server: a pilot's corvette gunners fire on it too (their rounds already hit it, hostAt)
{const o=cvFoe;cvFoe=function(e,t){if(o.apply(this,arguments))return true;try{const k=hfOn()&&!NET.cl?hfPilotKey(e):null;
  return!!(k&&t&&t.type==='ship'&&t.alive&&t!==e&&!t.isPlayer&&!t.rp&&(akOutlaw(t)||hfFoe(t,k))&&!mHid(t,e)&&!t.inJump)}catch(err){klErr(err)}return false}}

// ---- 3. two hits or one missile (Matt, 23 Dec 2026: "after firing ola missile or hitting one more than once it should turn hostile no
// matter who it is"). The second hit is HF.need and PVP.need (1289_hitflip.js, 2060_pvp.js). Missiles and swarms lock any ship your guns
// can hit, and launching one turns it hostile at once. Never your own, your hired ships, or your company's or faction's.
// a guest can't tell whose crew a ship is: the row says (field 27: its owner's key, or '-' for one nobody may lock this way)
function klOwn(e){if(e.isPlayer||e.rp||e.side==='pirate'||e.side==='brood')return null;if(e.hire||e.cvy||e.role==='drone')return'-';if(e.order&&e.order.pid)return'-';
  const o=hfCrewOwner(e);if(o)return o==='me'?NET.me||'-':o;return e.side==='player'||frOwner(e)?'-':null}
{const o=shipRow;shipRow=function(e,full){const r=o.apply(this,arguments);try{if(full&&NET.host&&e){const k=klOwn(e);if(k){while(r.length<27)r.push(0);r[27]=k}}}catch(err){klErr(err)}return r}}
{const o=applySnap;applySnap=function(m){const r=o.apply(this,arguments);try{const w=LW;if(w&&w.pup&&m&&m.sid===w.sid)for(const q of m.e)if(q.length>16){const e=w.pup[q[0]];if(e)e.klOwn=q[27]||null}}catch(err){klErr(err)}return r}}
// may I lock this ship though it isn't hostile
function klMay(e){try{const p=W&&W.player,P=S&&S.player;if(!p||!P||!hfOn()||!e||e===p||e.type!=='ship'||!e.alive||e.role==='drone')return false;
  if(e.rp)return pvpOpen0(e);if(P.sworn)return false;const k=NET.cl?e.klOwn:klOwn(e);if(k)return k!=='-'&&!pvpMates(NET.me||'me',k);return STAND_POW.includes(e.side)||e.side==='neutral'}catch(err){klErr(err)}return false}
{const o=lockable;lockable=function(t){const r=o.apply(this,arguments);return r||(t&&t.kind==='ship'&&validTgt(t)&&klMay(t.ref)?t.ref:null)}}
{const o=fireSwarm;fireSwarm=function(){return klSwap(null,()=>o.apply(this,arguments),1)}}
// the gun lead (2060_pvp.js draws it amber on a pilot you may shoot) on every ship you may shoot
const pvpOpen0=pvpOpen;pvpOpen=function(e){return pvpOpen0(e)||klMay(e)};
{const o=updateLock;updateLock=function(){const L=W&&W.lock,was=L&&L.locked,r=o.apply(this,arguments);try{const T=L&&L.ref;
  if(L&&L.locked&&!was&&T&&T.type==='ship'&&!hostile('player',T.side)&&!hfMineFoe(T))flash(`Missile lock on ${shipLabel(T)}. It isn't hostile: a missile makes it so.`,true)}catch(err){klErr(err)}return r}}
// the server: a launch at ship T by pilot k (ship e) is an attack
function klAttack(k,P,e,T){const b=pvpKey(T);if(b){if(!pvpFeud(k,b)){if(T.pvN)delete T.pvN[k];const n=PVP.need;PVP.need=1;try{pvpHit(e,T,k,b)}finally{PVP.need=n}}return}
  const kind=hfKind(T,k);if(!kind||kind==='pow'&&(P.sworn||pilotHostile(P,T.side)))return;const K=hfKey(k),M=T.hfN||(T.hfN={}),R=M[K],was=hfFoe(T,k),pend=R&&!R.on?R.dmg:0;
  M[K]={n:HF.need,t:S.T,dmg:0,on:1};(T.hfFoe||(T.hfFoe={}))[K]=S.T+HF.foeT;if(kind==='pow')standHit(P,T.side,Math.max(pend,.01),T.role==='trader'||T.role==='hauler'?'convoy':'ship');
  if(!was)hfSay(k,P,`⚠ You fired on ${/^[aeiou]/i.test(hfShipName(T,kind))?'an':'a'} ${hfShipName(T,kind)}: it is hostile to you now.`);hfPush(k,P,true)}
{const o=hMissile;hMissile=function(pid,m){const e=MP.rp[pid],P=S.pilots&&S.pilots[pid];let T=null,w=null;
  try{if(e&&P&&m&&m.tg&&hfOn()){w=worldOf(e);T=inW(w,()=>resolveTgt(String(m.tg)));if(!T||T===e||T.type!=='ship')T=null;
    else if(!inW(w,()=>runAs(pid,()=>hostile('player',T.side))||hfFoe(T,pid)||akOutlaw(T)||hostAt(e.side,e,T))){netMsg(pid,'flash','That ship is on your side: no launch.',true);return}}}catch(err){klErr(err);T=null}
  const old=T&&new Set(w.missiles),r=o.apply(this,arguments);
  try{if(T&&T.alive&&w.missiles.some(x=>x.src===e&&x.tgt===T&&!old.has(x)))inW(w,()=>klAttack(pid,P,e,T))}catch(err){klErr(err)}return r}}
