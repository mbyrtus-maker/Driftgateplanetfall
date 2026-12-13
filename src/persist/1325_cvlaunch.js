// ==== The corvette pilot's three launchers on key 2, and the pick shown on the HUD (Matt, 13 Dec 2026; persistent test copy only)
// Matt: "The corvette still isn't working properly. The payload bay doesn't cycle through missiles, swarms, and torpedoes. It
// should use C to fire whichever one is selected at the time or right click." Then: "The corvette gets 2 guns and 3 launchers the
// pilot can use default. A laser, a machine gun, cycled with 1. Missiles, Swarms, and Torpedoes default cycled with 2. The payload
// bay, like the weapons bay, comes with a gunner (AI) or manned."
// Why it didn't cycle on the galaxy server: a guest's pick (P.msel) was not one of the fields a guest keeps (OWN, 15_multiplayer_dev.js),
// so every state sync from the server deleted it and the pick fell back to the first launcher a moment after key 2. And the HUD
// never showed the pick: the flight row that 930_wpncycle.js wrote it into is hidden on most hulls (109_loadout.js).
//  - A guest keeps its own pick (OWN), as it keeps its gun and mining tool.
//  - Every corvette pilot has a torpedo tube of their own, whatever modules are fitted: 2 torpedoes (a bomber's payload since the
//    torpedo baseline of 10 Dec 2026; no grades), rearmed at a dock for credits like the missile rack (LOAD.torpCr each, to the dock owner's treasury). As the
//    bay's torpedoes always were, they go only at a station, outpost, works or capital ship.
//  - Key 2 cycles Missiles, Swarm pods, Torpedoes. The Payload Bay's load is no longer on the pilot's key (1002_baytorp.js): the bay
//    is fired by its gunner, AI or you in its seat (571_cvcrew.js), as the Weapons Bay is.
//  - C, middle-click, and on a hull with no mining rig E and right-click (916_misslekey.js) fire the pick.
//  - The HUD's cooldown row lists all three launchers with their counts and marks the pick (▸, outlined).
//  - A guest's torpedo launches on the server (k:'cvp'), spent from the guest's pilot record there.
OWN.push('msel');
const CVT={k:'cvptorp'};
function cvtCap(P){return P&&P.cls==='corvette'?2:0}
// (a full tube stays full if the tube ever grows)
function cvtLeft(P){if(!P||P.cls!=='corvette')return 0;const c=cvtCap(P);if(P.cvTp==null||(P.cvTpM&&P.cvTp>=P.cvTpM&&c>P.cvTpM))P.cvTp=c;if(P.cvTp>c)P.cvTp=c;if(!NET.cl)P.cvTpM=c;return P.cvTp}
{const o=mslOpts;mslOpts=function(P){let L=o.apply(this,arguments);if(!P||P.cls!=='corvette')return L;L=L.filter(k=>k!=='cvtorp');if(!L.includes(CVT.k))L.push(CVT.k);return L}}
{const o=mslName;mslName=function(P,k){if(k===CVT.k)return'Torpedoes';return o.apply(this,arguments)}}
function cvtFire(){if(!W||!running||S.player.docked||W.dead||W.docking)return;const P=S.player,p=W.player,L=W.lock;if(!p)return;
  if(jamDark(p)){flash('Jammed: launchers dark.',true);return}if(p.stealth)return;if(p.landed||(p.boot&&W.t<p.boot)){flash(p.landed?'Systems are powered down. Lift off first (F).':'Systems rebooting…',true);return}
  if(!(cvtLeft(P)>0)){flash('Out of torpedoes: dock to rearm.',true);return}
  if(!L.locked||!L.ref){flash(lockable(W.tgt)?'No lock yet. Keep the target inside the lock ring.':'Target a hostile station, outpost, works or capital ship first.',true);return}
  if(!btBig(L.ref)){flash(`Torpedoes are for stations, outposts, works and capital ships. ${kb('las')} cycles to missiles or swarm pods for ships.`,true);return}
  if(W.mslCd>0)return;W.mslCd=1.2;P.cvTp--;
  if(NET.cl){netSend({t:'msl',tg:netTid(L.ref),k:'cvp'});SFX.missile(1,true)}else launchMissile(p,L.ref,P.tiers.weapon,'torpedo',0,true);
  flash(`Torpedo away. ${P.cvTp} left.`)}
{const o=fireMissile;fireMissile=function(){const P=S&&S.player;if(P&&P.cls==='corvette'&&mslSel(P)===CVT.k)return cvtFire();return o.apply(this,arguments)}}
// the server launches a guest's torpedo from the guest's own pilot record
{const o=hMissile;hMissile=function(pid,m){if(m&&m.k==='cvp'){const e=MP.rp[pid],P=S.pilots[pid];if(!e||!P||P.cls!=='corvette')return;inW(worldOf(e),()=>{const T=resolveTgt(String(m.tg));if(!T||T===e||!btBig(T))return;
    if(!(cvtLeft(P)>0))return;P.cvTp--;runAs(pid,()=>launchMissile(e,T,P.tiers.weapon,'torpedo',0,true))});return}return o.apply(this,arguments)}}
// rearming at a dock: torpedoes for credits, as the rack is (rearmQuote counts them so docking rearms them too)
{const o=rearmQuote;rearmQuote=function(P){const q=o.apply(this,arguments);if(P&&P.cls==='corvette'){const n=Math.max(0,cvtCap(P)-cvtLeft(P));q.ctp=n;q.n+=n;q.cr.ctp=n*LOAD.torpCr;q.tot+=q.cr.ctp}return q}}
{const o=rearmDo;rearmDo=function(c,P){if(!P||P.cls!=='corvette')return o.apply(this,arguments);const need=Math.max(0,cvtCap(P)-cvtLeft(P));let mine='';
  if(need){const k=Math.min(need,Math.floor((P.credits||0)/LOAD.torpCr));if(k>0){const cr=k*LOAD.torpCr,w=(c&&c.wallet)||'neutral';transfer('player',w,cr);P.cvTp+=k;mine=`${k} torpedo${k>1?'es':''} for ${fmt(cr)} cr`}}
  const r=o.apply(this,arguments);if(!mine)return r;if(!String(r).startsWith('✓'))return`✓ Rearmed: ${mine}.`;return r.replace(/^✓ Rearmed: /,`✓ Rearmed: ${mine}, `)}}
// a new corvette starts with a full tube
{const o=refreshPlayerStats;refreshPlayerStats=function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(P&&P.cls==='corvette')cvtLeft(P);else if(P&&P.cvTp!=null)delete P.cvTp}catch(e){}return r}}
// the HUD's cooldown row: all three launchers, the pick marked
function cvtCd(lbl,val,sel){const s=sel?' style="outline:1px solid var(--amber,#f0b85a);outline-offset:1px"':'';return`<span class="cd rdy"${s}>${sel?'▸ ':''}${lbl} <u>${val}</u><i><b style="width:100%"></b></i><u>${sel?'selected':'ready'}</u></span>`}
{const o=cdsHtml;cdsHtml=function(){const h=o.apply(this,arguments);try{const P=S&&S.player;if(!P||P.cls!=='corvette'||!W||!W.player)return h;const k=mslSel(P);
    let out=h.replace(/<span class="cd([^"]*)">(Missiles|Swarm)/g,(m,c,l)=>{const on=(l==='Missiles'&&k==='rack')||(l==='Swarm'&&k==='swarm');return on?`<span class="cd${c}" style="outline:1px solid var(--amber,#f0b85a);outline-offset:1px">▸ ${l}`:m});
    const t=cvtCd('Torps',`${cvtLeft(P)}/${cvtCap(P)}`,k===CVT.k);const j=out.indexOf('Flares');const at=j>=0?out.lastIndexOf('<span',j):out.length;return out.slice(0,at)+t+out.slice(at)}catch(e){return h}}}
// the cycle's message says what is picked and how many are left
{const o=mslCycle;mslCycle=function(){const P=S&&S.player;if(!P||P.cls!=='corvette')return o.apply(this,arguments);if(!running)return;const L=mslOpts(P),i=L.indexOf(mslSel(P)),k=L[(i+1)%L.length];P.msel=k;
  const n=k===CVT.k?`${cvtLeft(P)}/${cvtCap(P)}`:k==='swarm'?`${P.swarm||0}/${swarmCap(P)}`:`${P.rack||0}/${pRack(P)}`;
  flash(`${mslName(P,k)} selected (${n}): ${kb('msl')} or right-click fires. ${kb('las')} cycles.`)}}
