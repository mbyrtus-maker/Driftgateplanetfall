// ============================================================ the scout's tagging dart (Matt, 11 Dec 2026)
// "Assign a key and allow scouts to 'tag' ships (lock-on followed by a micromissile) that puts a tracker on them. This allows bounty
// hunters in the area to see the criminals on the maps." · "Reuse limpet code probably, except easier" · "And actually simplify limpets
// as well". A scout targets a ship, a capital, a station or a depot and presses the tag key: a short lock inside TAG.R, then a
// micromissile. On a capital, station or depot it plants the scout's limpet (limpetPlant, as before: one a dock); on any other ship
// it plants a tracker (one of TAG.n darts a dock). A tracked outlaw shows on the galaxy map, wherever it goes for TAG.life, to every
// pilot holding its warrant and to every pilot within TAG.see jumps. The dart does no damage; point defence and flares beat it.
const TAG={R:2000,lockT:1.5,n:3,life:1800,see:3,col:'#7fe3a0'};
KEY_ACTS.find(g=>g[0]==='Weapons')[1].push(['tag','Period','Scout: tag your target with a micromissile (a short lock first). A tracker on a ship (a wanted outlaw shows on bounty hunters\' maps), your limpet on a capital, station or depot']);
KEY_DEF.tag='Period';keyRemap();
function tagDarts(P){return P.tagN==null?TAG.n:P.tagN}
// what the dart can be aimed at: [entity, 'limpet'|'tracker'] or null
function tagWhat(t,P){if(!t||!validTgt(t))return null;const E=t.ref;
  if(t.kind==='ship'){if(!E||!E.alive||E.isPlayer||E.role==='limpet')return null;if(E.role==='frigate')return limpetTarget()===E?[E,'limpet']:null;return[E,'tracker']}
  const L=limpetTarget();return L===E?[E,'limpet']:null}
function tagWhy(P,w){if(!isScoutCls(P.cls))return'Only scouts carry tagging darts.';if(P.docked||!W||!W.player||W.dead)return'Launch first.';
  if(!w)return'Target a ship to tag it (an enemy capital, station or depot takes your limpet).';
  if(w[1]==='limpet'){if(P.limpetUsed)return'No limpet aboard: dock at a friendly station or outpost to rearm.';if(capPinged(lpRec(w[0]),intelFor(P)))return'Your side has a limpet on it already.'}
  else if(tagDarts(P)<=0)return'No tracker darts left: dock to rearm.';
  const d=d3(w[0],W.player)-(w[0].st?w[0].st.radius:lpRad(w[0]));if(d>TAG.R)return`Out of range: close to ${fmt(TAG.R)} m (${fmt(Math.round(d))} m).`;return''}
// the key: start the lock (pressing again calls it off)
function tagKey(){const P=S.player;if(W&&W.tagL){W.tagL=null;flash('Tag lock released.');return}const w=tagWhat(W&&W.tgt,P),why=tagWhy(P,w);if(why){flash(why,true);return}
  W.tagL={E:w[0],k:w[1],t:0,t0:performance.now()};SFX.ping&&SFX.ping()}
// each frame: the lock holds while the target stays valid and in range; then the dart goes
function tagLockTick(){const L=W&&W.tagL;if(!L)return;const P=S.player,now=performance.now(),dt=clamp((now-(L.last||now))/1000,0,.1);L.last=now;
  const w=tagWhat(W.tgt,P);if(!w||w[0]!==L.E){W.tagL=null;flash('Tag lock lost: target changed.',true);return}const why=tagWhy(P,w);if(why){W.tagL=null;flash(why,true);return}
  L.t+=dt;if(L.t<TAG.lockT)return;W.tagL=null;
  if(L.k==='limpet')P.limpetUsed=true;else P.tagN=tagDarts(P)-1;
  if(NET.cl){const E=L.E;netSend({t:'tag',k:L.k,kind:E.type,eid:E.type==='ship'?netTid(E):null,tok:E.tok?E.tok.id:null,m:E.type==='rds'?E.m:undefined});SFX.missile&&SFX.missile(.6)}
  else tagLaunch(W.player,L.E,L.k,pkey(),intelFor(P));
  flash(L.k==='limpet'?`🧲 Limpet dart away at ${lpName(L.E)}.`:`📍 Tracker dart away.`)}
// the micromissile (no damage; it carries the tracker or the limpet)
function tagLaunch(src,E,k,by,f){launchMissile(src,E,0,'swarm',0,true);const m=W.missiles[W.missiles.length-1];if(!m||m.src!==src)return null;m.tag={k,by,f};m.dmg=0;m.col=TAG.col;m.inv={};m.ttl=Math.max(m.ttl,8);return m}
{const o=detonate;detonate=function(m,i){if(!m||!m.tag)return o.apply(this,arguments);W.missiles.splice(i,1);try{tagHit(m)}catch(e){console.error(e)}}}
function tagHit(m){const E=m.tgt,T=m.tag;fxSpark(m,TAG.col,6);
  const near=E&&(E.type==='ship'?E.alive&&d3(E,m)<E.st.radius+80:E.type==='station'?d3(E,m)<260:d3(E,m)<(E.r||150)+120);
  if(!near){if(T.by)keyFeed(T.by,T.k==='limpet'?'🧲 Your limpet dart missed.':'📍 Your tracker dart missed.','warn');if(T.k==='limpet'&&T.by){const P=pilotOfKey(T.by);if(P)P.limpetUsed=false}return}
  if(T.k==='limpet'){if(!limpetPlant(E,T.f,T.by,m)&&T.by){const P=pilotOfKey(T.by);if(P)P.limpetUsed=false}return}
  E.tagged={by:T.by,until:S.T+TAG.life};const C=E.outId?olwById(E.outId):null;
  if(C){C.tag={by:T.by,until:S.T+TAG.life};olwSeen(C,W.sid,true);if(T.by)keyFeed(T.by,`📍 Tracker on ${olwLabel(C)}: bounty hunters within ${TAG.see} jumps, and every warrant holder, see them on the galaxy map for ${TAG.life/60} minutes.`,'good');
    allFeed&&allFeed(`📍 ${olwLabel(C)} has been tagged in ${DEF[W.sid].name}: tracked on the galaxy map.`,'info')}
  else if(T.by)keyFeed(T.by,`📍 Tracker on ${E.pname||(E.tok&&E.tok.name)||hullName(E.side,E.cls)}: it shows on your scope for ${TAG.life/60} minutes.`,'good')}
function pilotOfKey(k){try{return isMe(k)?S.player:(S.pilots||{})[k]||null}catch(e){return null}}
// a guest's dart, on the host
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='tag'){try{const c=MP.cl[L.peer],pid=c&&c.pid,P=pid&&S.pilots[pid],me=pid&&MP.rp[pid],w=P&&WORLDS[P.sector];
    if(P&&me&&w&&!P.docked&&isScoutCls(P.cls))inW(w,()=>{let E=null;if(m.kind==='ship')E=m.tok?W.ents.find(e=>e.alive&&e.tok&&e.tok.id===m.tok):entInWorld(w,String(m.eid));else if(m.kind==='station')E=W.stationEnt;else if(m.kind==='outpost')E=W.outpostEnt;else if(m.kind==='rds')E=W.ents.find(e=>e.type==='rds'&&e.m===m.m);
      if(!E)return;if(m.k==='limpet')P.limpetUsed=true;else P.tagN=tagDarts(P)-1;runAs(pid,()=>tagLaunch(me,E,m.k==='limpet'?'limpet':'tracker',pid,intelFor(P)))})}catch(e){console.error(e)}return}
  return o.apply(this,arguments)}}
// darts refilled at any dock (like the limpet)
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{for(const P of[S.player,...Object.values(S.pilots||{})])if(P&&P.docked&&P.tagN!=null&&P.tagN<TAG.n)P.tagN=TAG.n}catch(e){}return r},'925_tagger')}
// a tracked outlaw: its system known wherever it goes, while the tracker lasts
function olwTagOn(C){return!!(C&&C.tag&&C.tag.until>S.T&&C.st!=='dead'&&C.st!=='caught')}
function olwTagSees(C,P){if(!olwTagOn(C)||!P)return false;return olwHeld(C,P)||olwHops(P.sector,C.sector)<=TAG.see}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S.outl)for(const C of olwLive())if(olwTagOn(C)&&C.sector)olwSeen(C,C.sector,true)}catch(e){}return r},'925_tagger')}
{const o=mpHtml;mpHtml=function(sid){let h=o.apply(this,arguments);try{if(S&&S.outl&&S.player){const L=olwLive().filter(C=>C.sector===sid&&olwTagSees(C,S.player));
    if(L.length)h+=`<div class="note" style="margin:6px 0 0;color:${TAG.col}">📍 Tracked here now: ${L.map(C=>`${esc(olwLabel(C))} (bounty ${fmt(olwBounty(C))} cr, tracker ${fmtT(C.tag.until-S.T)})`).join(' · ')}</div>`}}catch(e){}return h}}
// the map: a pulsing ring and a skull on the system a tracked outlaw is in
{const o=drawMap;drawMap=function(){const r=o.apply(this,arguments);try{if(S&&S.outl&&S.player&&!(typeof mapZoom!=='undefined'&&mapZoom)&&!S.training){const w=mcv.clientWidth,h=mcv.clientHeight,c=mctx,t=performance.now()/1000;
    for(const C of olwLive()){if(!olwTagSees(C,S.player))continue;const d=DEF[C.sector];if(!d)continue;const[x,y]=mapXY(d,w,h),rr=Math.round((d.kind==='core'?22:d.kind==='void'?13:18)*mapK(w,h));
      c.save();c.strokeStyle=TAG.col;c.globalAlpha=.5+.4*Math.sin(t*4);c.lineWidth=2;c.beginPath();c.arc(x,y,rr+10+2*Math.sin(t*4),0,TAU);c.stroke();c.globalAlpha=1;
      c.fillStyle='#ff8a7a';c.font='700 12px "Saira Semi Condensed",sans-serif';c.textAlign='center';c.fillText('☠ '+olwShort(C),x,y+rr+24);c.restore()}}}catch(e){}return r}}
// the HUD chip while a scout has something taggable targeted, and the lock's progress
function tagChip(){const P=S.player;if(!W||!W.player||P.docked||!isScoutCls(P.cls))return null;const L=W.tagL;if(L)return[`📍 Tag lock ${Math.round(clamp(L.t/TAG.lockT,0,1)*100)}%`,'warn'];
  const w=tagWhat(W.tgt,P);if(!w)return null;const why=tagWhy(P,w);if(w[1]==='limpet'&&capPinged(lpRec(w[0]),intelFor(P)))return null;
  return[why?`📍 ${why}`:`📍 ${kb('tag')}: ${w[1]==='limpet'?'limpet dart':`tracker dart (${tagDarts(P)} left)`}`,why?'warn':'good']}
{const o=limpetChip;limpetChip=function(){const P=S.player;const w=W&&tagWhat(W.tgt,P);if(w&&w[1]==='limpet'&&!capPinged(lpRec(w[0]),intelFor(P))){const r=tagChip();if(r)return r}const r0=o.apply(this,arguments);if(r0)return r0;return tagChip()}}
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{tagLockTick()}catch(e){console.error(e)}return r},'925_tagger')}
addEventListener('keydown',ev=>{try{if(ev.repeat||ev.ctrlKey||ev.altKey||ev.metaKey||!running||!S||!W||!W.player||LR)return;const t=ev.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
  if(keyOf(ev.code)==='Period'&&isScoutCls(S.player.cls)&&!S.player.docked){ev.preventDefault();tagKey()}}catch(e){console.error(e)}});
