// ============================================================ weapon keys: 1 cycles main guns, 2 cycles missile weapons (Matt, 11 Dec 2026)
// "Have one cycle main weapons. Have 2 cycle missile weapons (missiles, swarms pods, torpedoes, tracker missile). Leave 3 open for now."
// 1: the machine gun and the laser in turn (a Bombard's shell cannon and a Vesper's railgun stay their only gun, as before).
// 2: what the launch key (C, middle-click, and the mining key on a hull with no mining rig) fires: the hull's rack (missiles, or
// torpedoes on a torpedo hull), its swarm pods, and on a scout its tracker darts (925_tagger.js). Only what the hull carries is offered.
// P.msel keeps the choice ('rack', 'swarm', 'tracker'); it falls back to the first the hull has.
function mslOpts(P){const C=CLASSES[P.cls]||{},L=[];if(pRack(P)>0||(C.rack||0)>0||(P.rack||0)>0)L.push('rack');if(swarmCap(P))L.push('swarm');if(isScoutCls(P.cls))L.push('tracker');return L}
function mslSel(P){P=P||S.player;const L=mslOpts(P);return L.includes(P.msel)?P.msel:(L[0]||'rack')}
function mslName(P,k){return k==='swarm'?'Swarm pods':k==='tracker'?'Tracker darts':CLASSES[P.cls]&&CLASSES[P.cls].torp?'Torpedoes':'Missiles'}
function mslCycle(){if(!S||!running)return;const P=S.player,L=mslOpts(P);if(!L.length){flash('This hull carries no missile weapons.',true);return}
  const i=L.indexOf(mslSel(P)),k=L[(i+1)%L.length];P.msel=k;flash(L.length<2?`${mslName(P,k)}: the only missile weapon on this hull.`:`${mslName(P,k)} selected: ${kb('msl')} fires.`)}
function wpnCycle(){if(!S||!running)return;const P=S.player;setWeapon(P.wpn==='laser'?'kinetic':'laser')}
{const o=fireMissile;fireMissile=function(){const P=S&&S.player;if(P){const k=mslSel(P);if(k==='swarm')return fireSwarm();if(k==='tracker')return tagKey()}return o.apply(this,arguments)}}
// the HUD: the missile readout names the selected one
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(W&&W.player&&P&&!P.docked&&P.cls!=='bombard'&&P.cls!=='vesper'&&mslOpts(P).length>1){const k=mslSel(P),el=$('hMslL');if(el)el.textContent='▸ '+mslName(P,k)+(k==='tracker'?` ${tagDarts(P)}/${TAG.n}`:'')}}catch(e){}return r},'930_wpncycle')}
