// ==== Criminals, and any ship that goes for you, can be locked at once (Matt, 13 Dec 2026: "Criminals or people that will attack
// players on sight shoudl automatically be targeted as hostiles. I had one attack me again and could not lock things its very
// frustrating."; persistent test copy only)
// Why the lock failed: lock (lockable, 10_combat.js) asks whether the ship's SIDE is hostile to you. A wanted outlaw (922_outlaws.js)
// flies on the side of the power whose letter of marque it holds (OUT.marqP, 40% of them), or the Unbound's; an outlaw hunts
// pilots whatever their standing, so one flying Halcyon's flag attacked a pilot who stood well with Halcyon, and the pilot's lock,
// T list and missiles saw a friendly Halcyon ship. The same held for any ship that fired on a pilot without its side being hostile
// to them (an independent, a ship in crossfire): the third-hit rule (1289_hitflip.js) only counted the pilot's own hits.
// Now, on the server:
//   * an outlaw and its wingmen are always hostile to every pilot: lockable, in the T list, from the moment they're seen;
//   * a ship that targets a pilot it counts as hostile (its AI has the pilot as its target), or hits a pilot with anything (guns,
//     missiles, lasers, its drones), is marked hostile to that pilot at once (e.hfFoe, as a third hit does, HF.foeT s after its last
//     shot): lockable, and the pilot's fire back costs no standing and is not counted;
//   * guests get these ships in the list the server already sends them each second (hfFoesOf), so their lock agrees.
function akOutlaw(e){return!!e&&e.type==='ship'&&e.alive&&!!(e.outId||e.outW)}
function akMark(n,tk){try{if(!n||n.isPlayer||n.rp||n.type!=='ship'||!tk)return;const F=n.hfFoe||(n.hfFoe={}),K=hfKey(tk),was=F[K]&&F[K]>S.T;F[K]=S.T+HF.foeT;
  (n.hfAtk||(n.hfAtk={}))[K]=S.T+HF.foeT;if(!was){const P=xPilotOfKey(K);if(P)hfPush(K==='me'?'me':K,P,true)}}catch(err){console.error(err)}}
// a pilot hit by a ship: that ship (and the ship that launched its drone) is hostile to the pilot
{const o=damageShip;damageShip=function(e,dmg,srcSide,at){try{if(hfOn()&&!NET.cl&&e&&e.alive&&(e.isPlayer||e.rp)&&at){const s=at.src||(at.type==='ship'?at:null);
  if(s&&s!==e&&s.type==='ship'&&!s.isPlayer&&!s.rp){const tk=hfPilotKey(e);akMark(s,tk);if(s.mom&&!s.mom.isPlayer&&!s.mom.rp)akMark(s.mom,tk)}}}catch(err){console.error(err)}return o.apply(this,arguments)}}
// a ship that has a pilot as its target, and counts that pilot hostile, is going for them; an outlaw goes for any pilot it
// targets (one under a power's flag hunts pilots who stand well with that power, and its rounds used to pass through them)
{const o=npcThink;npcThink=function(e){const r=o.apply(this,arguments);try{if(hfOn()&&!NET.cl&&e&&e.alive&&e.ai){const t=e.ai.tgt;
  if(t&&t.alive&&(t.isPlayer||t.rp)&&!(e.hfAtk&&e.hfAtk[hfKey(hfPilotKey(t))]>S.T)&&(akOutlaw(e)||hostE(e.side,t)))akMark(e,hfPilotKey(t))}}catch(err){}return r}}
// your fire back at a ship that went for you while its side isn't hostile to you (an outlaw under a flag, an independent) costs
// nothing and isn't counted toward a third hit; fighting a side that is hostile to you works as before
{const o=dmgRec;dmgRec=function(e,src,at,d){try{if(hfOn()&&!NET.cl&&e&&e.hfAtk){const k=at&&at.gk?at.gk:at&&at.src&&at.src.rp?at.src.rp:src==='player'?'me':null;
  const P=k?xPilotOfKey(k):null;if(P&&e.hfAtk[hfKey(k)]>S.T&&!P.sworn&&!pilotHostile(P,e.side)){HF_MUTE++;HF_SKIP++;try{return o.apply(this,arguments)}finally{HF_MUTE--;HF_SKIP--}}}}catch(err){}return o.apply(this,arguments)}}
// outlaws: always yours to lock (the host's own screen; a guest gets them in the server's list)
{const o=hfMineFoe;hfMineFoe=function(e){if(!NET.cl&&akOutlaw(e))return true;return o.apply(this,arguments)}}
{const o=hfFoesOf;hfFoesOf=function(pid){const r=o.apply(this,arguments);try{const P=S.pilots&&S.pilots[pid],w=P&&WORLDS[P.sector];if(w)for(const e of w.ents)if(akOutlaw(e)&&!r.includes(String(e.id)))r.push(String(e.id))}catch(err){}return r}}
