//@src persist/2132_colfound.js
// ============================================================ founding a colony from the build menu on the galaxy server (Matt,
// 30 Dec 2026) "I can't seem to build a colony in a gas giant". Gas giants take a colony as any planet does (448_colonies.js), and
// his ship, kit, faction and place were all good; the mining key (E) founded it. Nothing told him that, and the build menu could
// not do it: its page (400_contractor.js) was only for pilots who had not declared a faction, and founding needs a declared one,
// so the entry vanished the moment it could work. Chosen anyway, it ran on the pilot's own screen, where founding is left to the
// host, so on the server it did nothing and said nothing. True of every planet, not only gas giants.
//  - A declared faction keeps the build page (colony, Lair, Depot, Station): on Comms (I), and on O when no operation is on or a
//    Colony Kit is aboard over a planet.
//  - "Found a colony here" goes to the server, which founds it for that pilot (their ship, their hold, their messages).
//  - With a Colony Kit aboard over a planet, the HUD says which key founds it, or why it can't be founded here yet.
//  - The interact key with nothing to dock at names the founding key too.
//  - However it is founded, the colony is that pilot's own (its pid): only the E key's path set it.
{const o=coFoundHere;coFoundHere=function(){const had=new Set((S.cols||[]).map(c=>c.id)),r=o.apply(this,arguments);
  try{if(!NET.cl&&S.player.pid)for(const c of S.cols||[])if(!had.has(c.id)&&c.owner==='player'&&!c.pid)c.pid=S.player.pid}catch(e){console.error(e)}return r}}
{const o=cmDo;cmDo=function(k,T){if(k==='ctrcol'&&NET.cl){const w=coFoundWhy();if(w)flash('Found a colony: '+w+'.',true);else if(MP.host)netSend({t:'cofound'});return}return o.apply(this,arguments)}}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='cofound'&&!NET.cl){const c=MP.cl[L.peer];
    if(c&&c.ready&&c.pid)try{const pid=c.pid,P=S.pilots&&S.pilots[pid],e=MP.rp&&MP.rp[pid];if(P&&e&&e.alive&&!P.docked)runAs(pid,()=>{if(W.player!==e)return;const w=coFoundWhy();if(w)flash('Found a colony: '+w+'.',true);else coFoundHere(false)})}catch(e){console.error(e)}
    return}return o.apply(this,arguments)}}
// a Colony Kit aboard, in flight over a planet
function cfdOn(){const P=S&&S.player,p=W&&W.player;return!!(P&&p&&(P.cargo.colkit||0)>0&&!P.docked&&!W.dead&&!W.bridge&&pfIn(p)&&pfSurf(W.sid))}
{const o=pfHud;pfHud=function(){const r=o.apply(this,arguments);try{if(!cfdOn())return r;const c=octx,w=coFoundWhy();c.save();c.font='600 12px "JetBrains Mono",monospace';c.textAlign='left';c.shadowColor='rgba(0,0,0,.95)';c.shadowBlur=5;
  const y=VH/2+((S.player.cargo.rigkit||0)>0?80:62);
  const t=w?`Colony Kit: ${w.length>96?w.slice(0,94)+'…':w}`:`${kb('mine')}: found a colony here`;c.fillStyle=w?'#f0b24a':'#7fe3a0';
  c.strokeStyle='rgba(5,7,13,.85)';c.lineWidth=3;c.strokeText(t,VW/2+150,y);c.fillText(t,VW/2+150,y);
  c.restore()}catch(e){console.error(e)}return r}}
{const o=tryDock;tryDock=function(){const r=o.apply(this,arguments);try{if(!r&&cfdOn()&&!W.docking&&!W.coAnim&&!dockChoice()){const w=coFoundWhy();flash(w?'Found a colony: '+w+'.':`Nothing to dock with nearby. Press ${kb('mine')} to found a colony here.`,!!w)}}catch(e){console.error(e)}return r}}
// ---- a declared faction's build page
function cfdDecl(){const P=S&&S.player;return!!(P&&P.decl&&!P.sworn&&!S.unb&&!S.training)}
{const o=cmOpts;cmOpts=function(T){const O=o.apply(this,arguments);try{if(cfdDecl()&&W&&T===W.player){const B=ctrBuildOpts(),ks=new Set(B.map(x=>x.k));return B.concat(O.filter(x=>!ks.has(x.k)&&x.k!=='none'))}}catch(e){console.error(e)}return O}}
addEventListener('keydown',e=>{try{if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||!S||!W||!W.player||W.dead||W.bridge||W.gunseat||LR||S.player.docked||e.code!==keyPh('op')||!cfdDecl())return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  if(['dock','map','company','help','journal'].some(k=>$(k)&&!$(k).hidden)||(friendlyOps().length&&!cfdOn()))return;e.preventDefault();e.stopImmediatePropagation();if(commsOpen())closeComms();else ctrBuildMenu()}catch(err){console.error(err)}},true);
