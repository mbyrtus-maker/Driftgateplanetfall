// ============================================================ Pilots can shoot each other (Matt, 23 Dec 2026; persistent galaxy only)
// Matt: "Pilots can't shoot each other, until they belong to he same company or faction they should be able to shoot each other".
// Why they couldn't: whether a round hits asks if the two SIDES are hostile, and every contractor flies the same side ('neutral');
// the contractor's right to fire on anyone (hostAt, 100_expansion.js) left out other pilots, so rounds passed through them.
// Now, on the server:
//   * a pilot's guns, lasers, missiles and blasts hit any other pilot's ship, except one of the same company (owner and members) or
//     the same faction (a declared faction's founder and members, or pilots sworn to the same power). Between those nothing hurts;
//   * it works as for every other ship (1289_hitflip.js): hits 1 and 2 do damage but may be a mistake, and both pilots are told. The
//     3rd turns the two hostile to each other until PVP.foeT s after the last hit between them, or until one is shot down;
//   * while hostile, each can lock the other (missiles, swarms, the T list), and what fights for them by itself joins in: a corvette's
//     gunners, a bomber's turret, point defence against the other's missiles, guard drones. Before that they never start it: a
//     round an AI gunner fired at something else does nothing to a pilot who isn't hostile. A gunner's seat with a pilot in it can;
//   * no bounty and no standing either way. Docked pilots can't be hit (they aren't in space).
// A pilot's screen marks a hostile pilot in red (brackets, contacts, target panel) and shows the gun lead on any pilot it may shoot.
// (Matt, the same day) the 2nd hit now, or any missile launched at the pilot (2063_keeplock.js), as for every other ship
const PVP={need:2,gap:.75,forget:20,foeT:90,aff:{},affT:1000};
let PVP_CUR=null,PVP_SEAT=0;
function pvpErr(e){if(!PVP.err)PVP.err=console.error(e)||1}
// the pilot key of a pilot's own ship, or null
function pvpKey(e){return!e||e.type!=='ship'?null:e.isPlayer?NET.me||'me':e.rp||null}
// the pilot a guard drone flies for
function pvpMom(e){return e&&e.role==='drone'&&e.mom?pvpKey(e.mom):null}
// everything a pilot belongs to: their own company, the one they joined, their declared faction (or their company's), their power
function pvpAff(k){const now=performance.now(),c=PVP.aff[k];if(c&&c.S===S&&now-c.t<PVP.affT)return c.s;const s=new Set(['co:'+k]);
  try{const P=S.pilots&&S.pilots[k]||(isMe(k)?S.player:null),o=cmMemberOf(k);if(o)s.add('co:'+o);
    for(const Q of[P,o&&S.pilots&&S.pilots[o]]){if(!Q)continue;const F=facFounder(Q);if(F)s.add('co:'+(F===P?k:pkeyOf(F)))}
    if(P&&P.sworn)s.add('sw:'+P.sworn)}catch(e){pvpErr(e)}
  PVP.aff[k]={t:now,s,S};return s}
function pvpMates(a,b){if(a===b)return true;const A=pvpAff(a);for(const x of pvpAff(b))if(A.has(x))return true;return false}
// the pairs at each other's throats: 'a|b' -> until (S.T). A galaxy restart forgets them
function pvpPair(a,b){return a<b?a+'|'+b:b+'|'+a}
function pvpMap(){if(PVP.S!==S){PVP.S=S;PVP.f={}}return PVP.f}
function pvpFeud(a,b){if(!a||!b||a===b)return false;const t=pvpMap()[pvpPair(a,b)];return!!t&&t>S.T&&!pvpMates(a,b)}
// two ships: is o hostile to pilot ship e
function pvpFoe(e,o){const a=pvpKey(e),b=pvpKey(o);if(!a||!b)return false;return NET.cl?e.isPlayer&&hfMineFoe(o):pvpFeud(a,b)}
function pvpTell(k,t){try{if(!t)return;if(NET.host&&!isMe(k))netMsg(k,'flash',t,true);else if(k===(NET.me||'me'))flash(t,true)}catch(e){pvpErr(e)}}
function pvpName(k){const P=S.pilots&&S.pilots[k]||(isMe(k)?S.player:null);return P&&P.name||'a pilot'}
// guard drones of both pilots go for the other's ship (e.hfFoe, as any ship a pilot provoked: 1289_hitflip.js)
function pvpDrones(e,k){for(const d of e.drones||[])if(d.alive&&d.role==='drone'&&!d.cvMine&&!d.mbm)(d.hfFoe||(d.hfFoe={}))[hfKey(k)]=S.T+PVP.foeT}
function pvpHit(s,e,a,b){const f=pvpMap(),p=pvpPair(a,b);
  if(f[p]>S.T){f[p]=S.T+PVP.foeT;pvpDrones(s,b);pvpDrones(e,a);return}
  const N=e.pvN||(e.pvN={});let R=N[a];if(R&&S.T-R.t>PVP.forget)R=null;if(!R)R=N[a]={n:0,t:-99};if(S.T-R.t<PVP.gap)return;R.n++;R.t=S.T;
  if(R.n<PVP.need){pvpTell(a,`Careful: you hit ${pvpName(b)}, another pilot (${R.n} of ${PVP.need}). ${R.n>=PVP.need-1?'One more hit':`${PVP.need-R.n} more hits`} and you are hostile to each other.`);
    if(R.n===1)pvpTell(b,`⚠ ${pvpName(a)} hit your ship.`);return}
  delete N[a];if(s.pvN)delete s.pvN[b];f[p]=S.T+PVP.foeT;pvpDrones(s,b);pvpDrones(e,a);
  pvpTell(a,`⚠ You attacked ${pvpName(b)}: you are hostile to each other now.`);pvpTell(b,`⚠ ${pvpName(a)} is attacking you. You can lock and fire back (${kb('tgtH')} targets them).`);
  hfPush(a,S.pilots&&S.pilots[a],true);hfPush(b,S.pilots&&S.pilots[b],true)}
// k's fights are over: its drones (let go as it died, so named here) and the others' forget them
function pvpEnd(k,mine){for(const p in pvpMap())if(p.split('|').includes(k))delete PVP.f[p];
  for(const d of mine)if(d.hfFoe)for(const x in d.hfFoe)if(S.pilots&&S.pilots[x])delete d.hfFoe[x];
  for(const d of W?W.ents:[])if(d.hfFoe&&pvpMom(d))delete d.hfFoe[hfKey(k)]}

// ---- who a round, beam or blast can hit
{const o=hostAt;hostAt=function(side,src,e){try{if(src&&e&&hfOn()){const b=pvpKey(e)||pvpMom(e),a=b&&(pvpKey(src)||pvpMom(src));
  if(a&&a!==b){if(pvpMates(a,b))return false;if(pvpKey(e))return pvpKey(src)?true:pvpFeud(a,b)}}}catch(err){pvpErr(err)}return o.apply(this,arguments)}}
// a round an AI gunner fired (a corvette's gunner, a turret nobody mans), not one a pilot fired
function pvpAuto(at){return!!(at&&at.tur&&!at.gk&&!at.pvS&&!(at.mg&&at.src&&at.src.cls!=='corvette'))}
{const o=damageShip;damageShip=function(e,dmg,srcSide,at){let a=null,b=null,s=null;
  try{if(!NET.cl&&at&&at.src&&e&&e.alive&&hfOn()){s=at.src;b=pvpKey(e);const m=b||pvpMom(e);a=m&&(pvpKey(s)||pvpMom(s));if(a&&m&&a!==m){if(pvpMates(a,m))return;if(b&&pvpAuto(at)&&!pvpFeud(a,b))return}}}catch(err){pvpErr(err)}
  const r=o.apply(this,arguments);
  // the ship that hit you is the one your drones and helpers look to
  try{if(a&&b&&a!==b&&e.alive&&pvpFeud(a,b)){e._atk=s;e._atkT=W.t}}catch(err){pvpErr(err)}return r}}
// a hit that did damage counts
{const o=dmgRec;dmgRec=function(e,src,at,d){const r=o.apply(this,arguments);try{if(d>0&&!NET.cl&&at&&at.src&&hfOn()){const b=pvpKey(e),a=b&&pvpKey(at.src);if(a&&a!==b&&!pvpMates(a,b))pvpHit(at.src,e,a,b)}}catch(err){pvpErr(err)}return r}}
// shot down: the fight between them is over; the one who fired the last round is told and counts the kill
{const o=killShip;killShip=function(e,src,at){let a=null,b=null;try{if(!NET.cl&&e&&e.alive&&hfOn()){b=pvpKey(e);a=b&&at&&at.src?pvpKey(at.src)||pvpMom(at.src):null}}catch(err){pvpErr(err)}
  const w=W,dr=b?(e.drones||[]).slice():[],r=o.apply(this,arguments);try{if(b){inW(w,()=>pvpEnd(b,dr));if(a&&a!==b){const P=S.pilots&&S.pilots[a];if(P)P.kills=(P.kills||0)+1;keyFeed(a,`✔ You shot down ${pvpName(b)}.`,'good')}}}catch(err){pvpErr(err)}return r}}

// ---- lock, T list and missiles: a pilot hostile to you is in the list the server already sends each pilot (hfFoesOf)
{const o=hfFoe;hfFoe=function(e,k){const b=pvpKey(e);if(b&&k)return pvpFeud(b,isMe(k)?NET.me||'me':k);return o.apply(this,arguments)}}
{const o=hfFoesOf;hfFoesOf=function(pid){const r=o.apply(this,arguments);try{const P=S.pilots&&S.pilots[pid],w=P&&WORLDS[P.sector];if(w)for(const e of w.ents)if(e.rp&&e.rp!==pid&&e.alive&&pvpFeud(e.rp,pid))r.push(String(e.id))}catch(err){pvpErr(err)}return r}}
// T looked only for hostile sides: the nearest ship hostile to you by its hits counts too (Q's list already had it)
{const o=targetNearest;targetNearest=function(mode){if(mode!=='hostile'||!W||!W.player)return o.apply(this,arguments);let b=null;try{b=hostileList().find(e=>hfMineFoe(e))||null}catch(err){pvpErr(err)}if(!b)return o.apply(this,arguments);
  const was=W.tgt,f=hostileTargets().filter(t=>t.ref!==b&&hostile('player',t.ref.side||t.ref.fac));if(f.length)o.apply(this,arguments);if(!f.length||W.tgt===was||!W.tgt||d3(b,W.player)<d3(W.tgt.ref,W.player))W.tgt={kind:'ship',ref:b}}}
// the swarm key and the Gannet's barrage asked for a hostile side: a ship hostile to you by its hits counts too
{const o=fireSwarm;fireSwarm=function(){const T=NET.cl&&W&&W.tgt&&W.tgt.kind==='ship'?W.tgt.ref:null;if(!T||!hfMineFoe(T)||hostile('player',T.side))return o.apply(this,arguments);
  const sd=T.side;T.side='brood';try{return o.apply(this,arguments)}finally{T.side=sd}}}

// ---- what fights by itself: only at a pilot already hostile to its own
{const o=hostE;hostE=function(a,e){if(PVP_CUR&&e&&(e.rp||e.isPlayer)&&e!==PVP_CUR)try{if(pvpFoe(PVP_CUR,e))return true;const x=pvpKey(PVP_CUR),y=pvpKey(e);if(x&&y&&pvpMates(x,y))return false}catch(err){pvpErr(err)}return o.apply(this,arguments)}}
function pvpAs(fn){return function(e){if(!e||!pvpKey(e))return fn.apply(this,arguments);const c=PVP_CUR;PVP_CUR=e;try{return fn.apply(this,arguments)}finally{PVP_CUR=c}}}
turretAI=pvpAs(turretAI);turretPick=pvpAs(turretPick);launchSwarm=pvpAs(launchSwarm);ganTargets=pvpAs(ganTargets);
{const o=cvFoe;cvFoe=function(e,t){const a=pvpKey(e),b=a&&pvpKey(t);if(!b||a===b)return o.apply(this,arguments);
  try{if(!t.alive||t.inJump||mHid(t,e)||t.isPlayer&&(S.player.docked||W.dead)||pvpMates(a,b))return false;if(PVP_SEAT||pvpFoe(e,t))return true}catch(err){pvpErr(err)}return o.apply(this,arguments)}}
{const o=cvMslFoe;cvMslFoe=function(e,S0,R){const r=o.apply(this,arguments);if(r||!pvpKey(e))return r;let best=null,bd=R;try{for(const m of W.missiles){if(!m||m.harp||m.jt||!m.src||m.src===e||!(m.tgt===e||pvpFoe(e,m.src)))continue;const d=d3(m,S0);if(d<bd&&cvArc(S0,m.x,m.y,m.z)){bd=d;best=m}}}catch(err){pvpErr(err)}return best}}
// flak bursts near a pilot only once hostile, or when a pilot in the seat fired it
{const o=cvgnFlakFire;cvgnFlakFire=function(e,i,S0,dir,fuse,gas,seat){const s=o.apply(this,arguments);if(s&&seat)s.pvS=1;return s}}
{const o=cvgnFlakFoe;cvgnFlakFoe=function(s,t){if(s&&s.src&&!s.pvS&&!PVP_SEAT)try{const a=pvpKey(s.src),b=a&&pvpKey(t);if(b&&a!==b&&!pvpFoe(s.src,t))return false}catch(err){pvpErr(err)}return o.apply(this,arguments)}}
// a pilot in a Weapons Bay seat shoots whoever is under the sight; the Payload Bay's launchers still want a hostile
{const o=cvSeatFire;cvSeatFire=function(p,G){if(!G||G.k!=='weapons'||!W)return o.apply(this,arguments);const n=W.shots.length,c=PVP_SEAT;PVP_SEAT=1;try{return o.apply(this,arguments)}finally{PVP_SEAT=c;for(let i=n;i<W.shots.length;i++)W.shots[i].pvS=1}}}
// away from the helm, the corvette's AI pilot evades a hostile pilot as it does any attacker
{const o=aiplFoe;aiplFoe=function(e){return e&&e.rp&&e.alive?hfMineFoe(e):o.apply(this,arguments)}}
{const o=aiplAttacker;aiplAttacker=function(p,A){const r=o.apply(this,arguments);if(r||!(A.hitT!=null&&W.t-A.hitT<6))return r;let b=null,bd=2600;for(const e of W.ents)if(e.rp&&e!==p&&hfMineFoe(e)){const d=d3(e,p);if(d<bd){bd=d;b=e}}return b}}

// ---- a pilot's screen
// may my guns hit this ship's pilot
function pvpOpen(e){const p=W&&W.player;return!!(p&&e&&e!==p&&e.rp&&hfOn()&&!pvpMates(pvpKey(p),e.rp))}
{const o=drawOverlay;drawOverlay=function(){const r=o.apply(this,arguments);try{const c=octx,p=W&&W.player;if(!c||!p||!running||S.player.docked||W.dead||W.bridge||W.cvBr||W.jump||LR||!hfOn())return r;
  const T=W.tgt&&W.tgt.kind==='ship'&&validTgt(W.tgt)?W.tgt.ref:null;c.save();c.setTransform(DPR,0,0,DPR,0,0);
  for(const e of W.ents){if(!e.rp||!e.alive||e===p||!hfMineFoe(e)||!seenShip(e))continue;const P=proj(e.x,e.y,e.z);if(P.behind||P.x<0||P.y<0||P.x>VW||P.y>VH)continue;const q=Math.max(12,projR(P.d,e.st.radius*1.3))+6;
    c.strokeStyle='#ff5d4f';c.lineWidth=2;c.beginPath();for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){c.moveTo(P.x+x*q,P.y+y*(q-9));c.lineTo(P.x+x*q,P.y+y*q);c.lineTo(P.x+x*(q-9),P.y+y*q)}c.stroke();
    c.font='600 11px "Saira Semi Condensed",sans-serif';c.textAlign='center';c.fillStyle='#ff5d4f';c.fillText('HOSTILE PILOT',P.x,P.y-q-6)}
  if(T&&!hostile('player',T.side)&&S.player.wpn!=='laser'&&!W.cvSeat&&(hfMineFoe(T)||pvpOpen(T))){const l=leadPoint(p,T,p.st.shotSpd||SHOT_SPD),L=proj(l.x,l.y,l.z);
    if(!L.behind){c.strokeStyle=hfMineFoe(T)?'#ff5d4f':'#f0b24a';c.lineWidth=1.5;c.beginPath();c.moveTo(L.x,L.y-8);c.lineTo(L.x+8,L.y);c.lineTo(L.x,L.y+8);c.lineTo(L.x-8,L.y);c.closePath();c.stroke()}}
  c.restore()}catch(err){pvpErr(err)}return r}}
HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!W||!S||!hfOn())return r;const C=$('contacts');let n=0;
  if(C)for(const b of C.querySelectorAll('.ct[data-cid]')){if(b.classList.contains('h'))continue;const e=W.ents.find(x=>String(x.id)===b.dataset.cid);if(e&&e.rp&&hfMineFoe(e)){b.classList.add('h');n++}}
  if(n){const h=C.querySelector('.ctt'),B=h&&h.querySelector('b'),L=h&&h.querySelectorAll('span');if(B)B.textContent=`${(parseInt(B.textContent)||0)+n} hostile`;else if(L&&L[1])L[1].outerHTML=`<b>${n} hostile</b>`}
  const T=W.tgt&&W.tgt.kind==='ship'&&validTgt(W.tgt)?W.tgt.ref:null,el=$('hTgt');if(T&&T.rp&&el){const t=el.querySelector('.ts'),x=t&&t.firstChild;
    if(x&&x.nodeType===3&&(hfMineFoe(T)?/(friendly|hostile)\s*$/:/friendly\s*$/).test(x.nodeValue))x.nodeValue=x.nodeValue.replace(/(friendly|hostile)\s*$/,hfMineFoe(T)?'hostile pilot':pvpOpen(T)?'not in your company or faction: your guns can hit them':'same company or faction')}}catch(err){pvpErr(err)}return r},'2060_pvp');
