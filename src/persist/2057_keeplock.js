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
//     hit three times: 1289_hitflip.js, 1346_atklock.js). Missiles locked on it, but everything else asked only about its side: no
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
function klSwap(L,fn){const sw=[];try{if(W&&S&&S.player)for(const e of L||W.ents)if(e.type==='ship'&&e.alive&&!e.isPlayer&&!klFoe(e.side)&&hfMineFoe(e)&&!hostile('player',e.side))sw.push([e,e.side]);
    for(const[e,s]of sw)e.side='fc:~'+s+':'+sideCol(s)}catch(err){klErr(err)}
  if(!sw.length)return fn();KL.n++;try{return fn()}finally{KL.n--;for(const[e,s]of sw)e.side=s}}
{const o=drawOverlay;drawOverlay=function(){return klSwap(null,()=>o.apply(this,arguments))}}
{const o=drawRadar;drawRadar=function(){return klSwap(null,()=>o.apply(this,arguments))}}
{const o=targetNearest;targetNearest=function(){return klSwap(null,()=>o.apply(this,arguments))}}
{const o=targetAhead;targetAhead=function(){return klSwap(null,()=>o.apply(this,arguments))}}
{const o=fireSwarm;fireSwarm=function(){return klSwap(null,()=>o.apply(this,arguments))}}
HUD_H.on(null,o=>function(){return klSwap(null,()=>o.apply(this,arguments))},'2057_keeplock');
// flying: only the target, and only while the ship turns to face it (Z leads it) or a new course could take its place
{const o=playerUpdate;playerUpdate=function(){const T=W&&W.tgt;if(T&&T.kind==='ship'&&T.ref&&(keys.KeyZ||(S.player&&S.player.route!==routeSeen)))return klSwap([T.ref],()=>o.apply(this,arguments));return o.apply(this,arguments)}}
// the server: a pilot's corvette gunners fire on it too (their rounds already hit it, hostAt)
{const o=cvFoe;cvFoe=function(e,t){if(o.apply(this,arguments))return true;try{const k=hfOn()&&!NET.cl?hfPilotKey(e):null;
  return!!(k&&t&&t.type==='ship'&&t.alive&&t!==e&&!t.isPlayer&&!t.rp&&(akOutlaw(t)||hfFoe(t,k))&&!mHid(t,e)&&!t.inJump)}catch(err){klErr(err)}return false}}
