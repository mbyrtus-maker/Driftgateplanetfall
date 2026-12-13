// Superseded 13 Dec 2026: the bay's torpedoes are off the pilot's key 2 again (Matt: the Payload Bay comes with its gunner, AI or manned); the pilot has a torpedo tube of their own (1325_cvlaunch.js).
// ==== A corvette's Payload Bay torpedoes on the missile-weapon key (Matt, 11 Dec 2026; persistent test copy only)
// Matt: "I have a payload bay armed, and its only cycling through missiles and swarm pods. It should cycle through to torpedoes
// as well." The cycle key (930_wpncycle.js) offered only the hull's own rack and swarm pods; a Payload Bay's torpedoes were fired
// only by its gunner (AI, or you in its seat). Now a corvette with a Payload Bay fitted adds "Bay torpedoes" to the cycle: with it
// picked, the launch key fires one of the bay's torpedoes at the locked target, taken from the first bay that has one (the same
// load the gunner uses: 4 a bay, rearmed full at any dock). As in the gunner's seat, torpedoes go only at a station, outpost,
// works or capital ship. A guest's launch runs on the host (k:'cvt'), taken from the guest's pilot record there (S.pilots[pid].cva: the host's
// stand-in ship for a guest's corvette carries no fit of its own).
function btBays(P){if(!P||P.cls!=='corvette')return[];const K=(typeof cvKit==='function'&&cvKit(null,S.unb?'pirate':P.faction))||cvFit(P.cvm);const L=[];for(let i=0;i<3;i++)if(K[i]==='payload')L.push(i);return L}
function btLeft(P){let n=0;for(const i of btBays(P))n+=cvBayLoad(P,i).torp||0;return n}
function btTake(X,bays){for(const i of bays){const a=cvBayLoad(X,i);if((a.torp||0)>0){a.torp--;return true}}return false}
function btBig(T){return!!T&&(T.type!=='ship'||T.role==='frigate'||!!T.tok)}
{const o=mslOpts;mslOpts=function(P){const L=o.apply(this,arguments);if(btBays(P).length&&!L.includes('cvtorp'))L.push('cvtorp');return L}}
{const o=mslName;mslName=function(P,k){if(k==='cvtorp')return'Bay torpedoes';return o.apply(this,arguments)}}
function btFire(){if(!W||!running||S.player.docked||W.dead||W.docking)return;const P=S.player,p=W.player,L=W.lock;if(!p)return;
  if(jamDark(p)){flash('Jammed: launchers dark.',true);return}if(p.stealth)return;if(p.landed||(p.boot&&W.t<p.boot)){flash(p.landed?'Systems are powered down. Lift off first (F).':'Systems rebooting…',true);return}
  const bays=btBays(P);if(!bays.length)return;if(!btLeft(P)){flash('No torpedoes left in the Payload Bay: it rearms at any dock.',true);return}
  if(!L.locked||!L.ref){flash(lockable(W.tgt)?'No lock yet. Keep the target inside the lock ring.':'Target a hostile station, outpost, works or capital ship first.',true);return}
  if(!btBig(L.ref)){flash('Bay torpedoes are for stations, outposts, works and capital ships. Cycle to missiles or swarm pods for ships.',true);return}
  if(W.mslCd>0)return;W.mslCd=1.2;btTake(P,bays);
  if(NET.cl){netSend({t:'msl',tg:netTid(L.ref),k:'cvt'});SFX.missile(1,true)}else launchMissile(p,L.ref,P.tiers.weapon,'torpedo',0,true);
  flash(`Bay torpedo away. ${btLeft(P)} left.`)}
{const o=fireMissile;fireMissile=function(){const P=S&&S.player;if(P&&P.cls==='corvette'&&mslSel(P)==='cvtorp')return btFire();return o.apply(this,arguments)}}
// the host launches a guest's bay torpedo from its own copy of the guest's bay
{const o=hMissile;hMissile=function(pid,m){if(m&&m.k==='cvt'){const e=MP.rp[pid],P=S.pilots[pid];if(!e||!P||P.cls!=='corvette')return;inW(worldOf(e),()=>{const T=resolveTgt(String(m.tg));if(!T||T===e||!btBig(T))return;
    const bays=btBays(P);if(!btTake(P,bays))return;runAs(pid,()=>launchMissile(e,T,P.tiers.weapon,'torpedo',0,true))});return}return o.apply(this,arguments)}}
// the HUD shows how many are left while bay torpedoes are picked
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(W&&W.player&&P&&!P.docked&&P.cls==='corvette'&&mslSel(P)==='cvtorp'){const el=$('hMslL');if(el)el.textContent=`▸ Bay torpedoes ${btLeft(P)}`}}catch(e){}return r},'1002_baytorp')}
