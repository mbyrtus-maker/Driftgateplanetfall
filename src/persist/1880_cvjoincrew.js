// ==== Pilots crew a friend's corvette (Matt, 20 Dec 2026; the persistent test copy only)
// Matt: "How do pilots crew my Corvette, for example if Gman wanted to be a gunner?" then "Gman should be able to when docked at
// the same place have some function somewhere to join crew without having to have a dock on corvette. Though that should work
// as well." Before this only the corvette's own pilot could sit in a gunner's seat; another pilot could only ride in a Hangar
// Bay's fighter berth, with no gun (580_cvberth.js), and on the server the berth lost its rider at the first jump.
//  - Join crew: docked at the same place as a pilot in a corvette with a Weapons or Payload Bay, the dock's Home tab lists
//    "Join <pilot>'s crew". When that pilot launches, you go with them, aboard (your own ship stays with you, notionally), in
//    the first free gunner's seat, or riding along if every seat is taken.
//  - From a berth: a pilot riding in a fighter berth is crew too.
//  - Aboard: the mouse aims from the seat's module, click or Space fires, 1 and 2 pick the Weapons Bay's first or second gun,
//    9 moves to the next free seat (and back to riding), F launches you in your own ship beside the corvette. The seat's AI
//    gunner stands aside while you sit in it. The pilot taking a seat you hold moves you to another free one.
//  - The shots are fired on the server as the corvette's (runAs its pilot, the pilot's fit, guns and Payload Bay load), so
//    kills, standing and spent torpedoes are the corvette pilot's, as they are for its AI gunners.
//  - The corvette docks: its crew are let out beside the dock and stay signed on; dock at the same place and they take you
//    along at the next launch. It jumps: the crew jump with it. It is lost: they are adrift in their own ships.
//  - The pilot sees the crew on the console's Crew tab and at the dock, and can put any of them ashore.
const CVJC={re:2,last:{},cls:{}};
function cvjcPlace(P){if(!P||!P.docked||P.docked==='turret'||P.docked==='bridge')return null;return[P.sector,P.docked,P.colId||'',P.lairId||'',P.rigId||'',P.hmSid||''].join('|')}
function cvjcSeats(O){const r=[];if(!O||O.cls!=='corvette')return r;for(let i=0;i<3;i++){const k=cvSeatable(O,i);if(k)r.push([i,k])}return r}
function cvjcGunName(g){const a=CVM.opt.weapons.find(x=>x[0]===g);return a?a[1]:String(g||'')}
function cvjcLab(O,i,k,alt){if(k==='payload')return'Payload Bay · '+cvPayTxt(cvBayLoad(O,i));return'Weapons Bay · '+cvjcGunName(alt?cvGun2(O,i):cvOpt(O,i,'weapons'))}

// ---- the server: who crews whom
function cvjcCl(pid){return Object.values(MP.cl||{}).find(x=>x&&x.pid===pid&&x.ready)||null}
function cvjcSend(pid,m){const c=cvjcCl(pid);if(c)send(c.L,m)}
function cvjcCrewOf(own){const L=[];for(const pid in MP.cvcrew||{}){const R=MP.cvcrew[pid];if(R&&R.own===own)L.push([pid,R])}return L}
function cvjcTaken(own,i,except){if(MP.cvseat&&MP.cvseat[own]===i)return'owner';for(const[pid,R]of cvjcCrewOf(own))if(pid!==except&&R.i===i)return pid;return null}
// the next free seat after seat `from` (-1: from the start); -1 when none is left after it (riding along)
function cvjcNext(own,pid,from){const O=S.pilots[own];for(const[i]of cvjcSeats(O)){if(i<=from)continue;if(!cvjcTaken(own,i,pid))return i}return-1}
function cvjcAt(own,i){for(const[,R]of cvjcCrewOf(own))if(R.i===i)return true;return false}
function cvjcTell(own){const O=S.pilots[own];if(!O)return;const crew=cvjcCrewOf(own);
  const seats=cvjcSeats(O).map(([i,k])=>{const t=cvjcTaken(own,i);return[i,k,cvjcLab(O,i,k),t==='owner'?(O.name||'the pilot'):t?((S.pilots[t]||{}).name||'crew'):'']});
  for(const[pid,R]of crew)cvjcSend(pid,{t:'cvcst',own,id:'p_'+own,name:O.name||'',i:R.i,alt:R.alt?1:0,seats,lab:R.i>=0?cvjcLab(O,R.i,cvSeatable(O,R.i)||'weapons',R.alt):''});
  const sign=Object.keys(S.pilots).filter(p=>S.pilots[p]&&S.pilots[p].cvCrewFor===own).map(p=>[p,S.pilots[p].name||'']);
  const m={t:'cvcls',L:crew.map(([pid,R])=>[pid,(S.pilots[pid]||{}).name||'',R.i]),sign},s=JSON.stringify(m);if(CVJC.cls[own]!==s){CVJC.cls[own]=s;cvjcSend(own,m)}}
function cvjcJoinList(pid){const P=S.pilots[pid],pl=cvjcPlace(P),L=[];if(!pl)return L;for(const q in S.pilots){if(q===pid)continue;const O=S.pilots[q];if(!O||O.cls!=='corvette'||cvjcPlace(O)!==pl||!cvjcCl(q))continue;const n=cvjcSeats(O).length;if(n)L.push([q,O.name||'',n])}return L}
// aboard: the crew's ship is put away and they ride in the corvette (the seat plumbing of 580_cvberth.js keeps them with it)
function cvjcBoard(pid,own){const P=S.pilots[pid],O=S.pilots[own],e=MP.rp[own];if(!P||!O||!e||!e.alive)return false;
  if(MP.rp[pid])despawnRP(pid,true);P.docked='turret';P.seatId='p_'+own;P.sector=O.sector;P.x=e.x;P.y=e.y;P.z=e.z;P.vx=e.vx;P.vy=e.vy;P.vz=e.vz;P.missAt=0;delete MP.inp[pid];
  MP.ginp=MP.ginp||{};MP.ginp[pid]={yaw:0,pitch:0,f:0,at:performance.now()};MP.cvcrew=MP.cvcrew||{};MP.cvcrew[pid]={own,i:-1,alt:0,G:{cd:0}};MP.cvcrew[pid].i=cvjcNext(own,pid,-1);delete P.cvCrewFor;
  cvjcSend(pid,{t:'cvcrewgo',id:'p_'+own,own,name:O.name||''});cvjcTell(own);netRoster();return true}
// let a crew member out beside the corvette in their own ship
function cvjcDrop(pid,why){const P=S.pilots[pid],R=MP.cvcrew&&MP.cvcrew[pid];if(MP.cvcrew)delete MP.cvcrew[pid];if(!P||P.docked!=='turret'){if(R)cvjcTell(R.own);return}
  hSeatClear(pid);P.docked=null;P.missAt=0;const e=R&&MP.rp[R.own];if(e){const o=rdir();P.x=e.x+o.x*(e.st.radius*1.25+60);P.y=e.y+o.y*(e.st.radius*1.25+60);P.z=e.z+o.z*(e.st.radius*1.25+60);P.vx=e.vx;P.vy=e.vy;P.vz=e.vz}
  if(!WORLDS[P.sector])openWorld(P.sector);spawnRP(pid);cvjcSend(pid,{t:'gseatno',out:1,cv:why||'gone',x:P.x,y:P.y,z:P.z});netRoster();if(R)cvjcTell(R.own)}
// the pilot leaving a dock: the place they left, for the crew who signed on there
{const o=hUndock;hUndock=function(pid,m){try{const P=S.pilots[pid];if(P&&P.cls==='corvette'){const pl=cvjcPlace(P);if(pl)CVJC.last[pid]=pl}}catch(e){}return o.apply(this,arguments)}}
{const o=crewLaunch;crewLaunch=function(aPid){const r=o.apply(this,arguments);try{if(!NET.host)return r;const A=S.pilots[aPid],pl=CVJC.last[aPid];if(!A||A.cls!=='corvette'||A.docked||!pl)return r;delete CVJC.last[aPid];
    for(const pid in S.pilots){const P=S.pilots[pid];if(!P||P.cvCrewFor!==aPid||cvjcPlace(P)!==pl||!cvjcCl(pid))continue;cvjcBoard(pid,aPid)}}catch(err){console.error(err)}return r}}
// a pilot who lands in a fighter berth is crew too
{const o=hSeat;hSeat=function(c,m){const r=o.apply(this,arguments);try{const P=S.pilots[c.pid];if(P&&P.docked==='turret'&&typeof P.seatId==='string'&&P.seatId.startsWith('p_')){const own=P.seatId.slice(2),O=S.pilots[own];
    if(O&&O.cls==='corvette'){MP.cvcrew=MP.cvcrew||{};MP.cvcrew[c.pid]={own,i:-1,alt:0,G:{cd:0}};cvjcTell(own)}}}catch(err){console.error(err)}return r}}
{const o=hSeatClear;hSeatClear=function(pid){const r=o.apply(this,arguments);try{const R=MP.cvcrew&&MP.cvcrew[pid];if(R){delete MP.cvcrew[pid];cvjcTell(R.own)}}catch(err){}return r}}
// the corvette docks: its crew go out beside it and stay signed on for the next launch from there
{const o=hSeatTick;hSeatTick=function(){try{for(const pid in MP.cvcrew||{}){const R=MP.cvcrew[pid],P=S.pilots[pid],O=S.pilots[R.own];
      if(!P||P.docked!=='turret'||!cvjcCl(pid)){delete MP.cvcrew[pid];if(P&&P.docked==='turret'&&!cvjcCl(pid)){P.docked=null;delete P.seatId}if(O)cvjcTell(R.own);continue}
      if(O&&O.docked&&O.docked!=='turret'){P.cvCrewFor=R.own;cvjcDrop(pid,'dock')}}}catch(err){console.error(err)}return o.apply(this,arguments)}}
// the seat's AI gunner stands aside while crew sit in it
{const o=cvGun;cvGun=function(e,i){if(e&&e.rp&&NET.host&&cvjcAt(e.rp,i))return;return o.apply(this,arguments)}}
{const o=cvPayload;cvPayload=function(e,i){if(e&&e.rp&&NET.host&&cvjcAt(e.rp,i))return;return o.apply(this,arguments)}}
// the crew's shots, fired on the server as the corvette's (its pilot's fit, guns and load); its messages go to the crew member
function cvjcFire(dt){if(!NET.host||!MP.cvcrew||!W)return;for(const pid in MP.cvcrew){const R=MP.cvcrew[pid],P=S.pilots[pid],O=S.pilots[R.own],e=MP.rp[R.own];
    if(!P||P.docked!=='turret'||!O||O.cls!=='corvette'||O.docked||!e||!e.alive||!W.ents.includes(e)||R.i<0)continue;
    const k=cvSeatable(O,R.i),t=k&&cvjcTaken(R.own,R.i,pid);if(!k||t){const was=R.i;R.i=cvjcNext(R.own,pid,-1);if(t==='owner')netMsg(pid,'flash',`${O.name||'The pilot'} took socket ${was+1}'s seat: ${R.i>=0?`you move to socket ${R.i+1}`:'you ride along'}.`,false);cvjcTell(R.own);continue}
    const u=MP.ginp&&MP.ginp[pid],G=R.G;G.i=R.i;G.k=k;G.alt=!!R.alt;if(u){G.yaw=+u.yaw||0;G.pitch=clamp(+u.pitch||0,-1.4,1.4)}const f=!!(u&&u.f&&performance.now()-u.at<600);
    runAs(R.own,()=>cvgLend(e,O,()=>{const ks=keys.Space,ml=mouse.l,fl=flash;keys.Space=f;mouse.l=false;flash=(t2,b)=>{netMsg(pid,'flash',t2,!!b)};try{cvSeatFire(e,G,dt)}finally{keys.Space=ks;mouse.l=ml;flash=fl}}))}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{cvjcFire(dt)}catch(err){if(!CVJC.err)CVJC.err=console.error(err)||1}return r},'1880_cvjoincrew');}
// the server's messages: join or leave a crew, change seats or guns, put a crew member ashore
{const o=hostRecv;hostRecv=function(L,m){if(m&&(m.t==='cvjoin'||m.t==='cvcrew'||m.t==='cvcrewkick')){try{const c=MP.cl[L.peer],pid=c&&c.ready&&c.pid,P=pid&&S.pilots[pid];if(!P)return;
    if(m.t==='cvjoin'){const own=String(m.own||'');if(!own){delete P.cvCrewFor;send(L,{t:'cvjr',msg:'✓ Off the crew list.'})}
      else{const O=S.pilots[own];if(!O||O.cls!=='corvette'||!cvjcPlace(P)||cvjcPlace(O)!==cvjcPlace(P))send(L,{t:'cvjr',msg:'That corvette is not docked here any more.',bad:1});
        else if(!cvjcSeats(O).length)send(L,{t:'cvjr',msg:`${O.name}'s corvette has no gunner's seat (it needs a Weapons or Payload Bay).`,bad:1});
        else{P.cvCrewFor=own;send(L,{t:'cvjr',msg:`✓ You're on ${O.name}'s crew. Stay docked: when they launch you go with them, into a gunner's seat.`})}}
      CVJC.jl&&delete CVJC.jl[pid];cvjcSendLists(true);for(const q in S.pilots)if(S.pilots[q]&&S.pilots[q].cls==='corvette')cvjcTell(q);return}
    if(m.t==='cvcrew'){const R=MP.cvcrew&&MP.cvcrew[pid];if(!R)return;if(m.next)R.i=cvjcNext(R.own,pid,R.i);if('alt' in m)R.alt=!!m.alt;cvjcTell(R.own);return}
    if(m.t==='cvcrewkick'){const q=String(m.pid||''),Q=S.pilots[q];if(!Q)return;const R=MP.cvcrew&&MP.cvcrew[q];
      if(R&&R.own===pid){netMsg(q,'flash',`${P.name} put you ashore: you're in your own ship.`,true);cvjcDrop(q,'kick')}
      else if(Q.cvCrewFor===pid){delete Q.cvCrewFor;netMsg(q,'flash',`${P.name} took you off their crew list.`,true)}
      cvjcTell(pid);cvjcSendLists(true);return}}catch(err){console.error(err)}return}
  return o.apply(this,arguments)}}
// the corvettes a docked pilot can join, sent when the list changes
function cvjcSendLists(force){if(!NET.host||!S||!S.pilots)return;CVJC.jl=CVJC.jl||{};for(const c of Object.values(MP.cl||{})){if(!c||!c.ready)continue;const pid=c.pid,P=S.pilots[pid];if(!P)continue;
    const m={t:'cvjl',L:cvjcPlace(P)?cvjcJoinList(pid):[],on:P.cvCrewFor||''},s=JSON.stringify(m);if(!force&&CVJC.jl[pid]===s)continue;CVJC.jl[pid]=s;send(c.L,m)}}
setInterval(()=>{try{if(!NET.host||!S||!S.pilots||!running)return;cvjcSendLists(false);const own=new Set();for(const pid in MP.cvcrew||{})own.add(MP.cvcrew[pid].own);for(const q in S.pilots)if(S.pilots[q]&&S.pilots[q].cvCrewFor)own.add(S.pilots[q].cvCrewFor);for(const q of Object.keys(CVJC.cls))own.add(q);for(const q of own)cvjcTell(q)}catch(err){if(!CVJC.err2)CVJC.err2=console.error(err)||1}},CVJC.re*1000);

// ---- a pilot's screen: aboard as crew
function cvjcMine(){const C=MP.cvcs,G=W&&W.gunseat;return NET.cl&&C&&G&&S&&S.player&&S.player.docked==='turret'&&String(G.id)===String(C.id)?C:null}
function cvjcEnt(){const G=W&&W.gunseat;return G?((W.pup||{})[G.id]||null):null}
function cvjcAimAt(e,i,G){const S0=e&&cvSock(e,i);if(!S0)return;const l=localAim(e,S0.nx,S0.ny,S0.nz);G.yaw=l.yaw;G.pitch=clamp(l.pitch,-1.4,1.4)}
{const o=cvGuestEnter;cvGuestEnter=function(e){const r=o.apply(this,arguments);try{if(r&&e)MP.cvcs={id:e.id,own:e.rp||e.pid||String(e.id).replace(/^p_/,''),name:e.pname||'',i:-1,seats:[],t:performance.now()}}catch(err){}return r}}
{const o=gunseatUpdate;gunseatUpdate=function(dt){const C=cvjcMine();if(!C)return o.apply(this,arguments);const G=W.gunseat;G.berth=1;const r=o.apply(this,arguments);
  try{if(C.i>=0&&W.gunseat===G){const si=lookLocked()?keyLook():steerInput();G.yaw=wrapA(G.yaw+si.yaw*1.9*dt);G.pitch=clamp(G.pitch-si.pitch*1.5*dt,-1.4,1.4)}}catch(err){}return r}}
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{const C=cvjcMine(),e=C&&C.i>=0&&cvjcEnt();if(e){const G=W.gunseat,S0=cvSock(e,C.i);if(S0){turretQ(e,G,cam.q);qRot(cam.q,0,1,-2.4,_csf);const k=e.st.radius*.12;
    cam.x=S0.x+S0.nx*k+_csf.x*k*.6;cam.y=S0.y+S0.ny*k+_csf.y*k*.6;cam.z=S0.z+S0.nz*k+_csf.z*k*.6;cam.fov=(cam.fovBase||62)+4}}}catch(err){}return r}}
{const o=drawGunnerOverlay;drawGunnerOverlay=function(c,t){const C=cvjcMine();if(!C)return o.apply(this,arguments);try{const cx=VW/2,cy=VH/2,who=C.name?`${C.name}'s corvette`:'the corvette';c.textAlign='center';
    if(C.i>=0){c.strokeStyle='rgba(240,178,74,.95)';c.lineWidth=1.5;c.beginPath();c.arc(cx,cy,20,0,TAU);c.stroke();c.fillStyle='#f0b24a';c.font='700 13px "Saira Semi Condensed",sans-serif';c.fillText(`CREW · ${String(C.lab||'').toUpperCase()} · SOCKET ${C.i+1}`,cx,cy-96);
      c.font='500 12px "Saira Semi Condensed",sans-serif';c.fillStyle='#cfd6e4';c.fillText(`Aboard ${who} · mouse aims · click or Space fires · ${C.lab&&/^Weapons/.test(C.lab)?`${kb('kin')} / ${kb('las')} first or second gun · `:''}${kb('cvcon')} next seat · ${kb('act')} launches your own ship`,cx,cy-78)}
    else{const free=(C.seats||[]).filter(s=>!s[3]).length;c.fillStyle='#f0b24a';c.font='700 13px "Saira Semi Condensed",sans-serif';c.fillText(`RIDING ALONG IN ${who.toUpperCase()}`,cx,VH*.8);
      c.font='500 12px "Saira Semi Condensed",sans-serif';c.fillStyle='#cfd6e4';c.fillText(`${free?`${kb('cvcon')} takes a gunner's seat (${free} free) · `:(C.seats||[]).length?'every gunner\'s seat is taken · ':''}${kb('act')} launches your own ship`,cx,VH*.8+18)}}catch(err){}}}
// keys aboard: 9 the next seat, 1 and 2 the gun (before the corvette console and the guns take them)
addEventListener('keydown',ev=>{try{if(ev.repeat||!cvjcMine()||performance.now()-(MP.cvcs.t||0)<300)return;const t=ev.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'))return;const k=keyOf(ev.code),C=MP.cvcs;
  if(k==='Digit9'){netSend({t:'cvcrew',next:1});ev.preventDefault();ev.stopImmediatePropagation();return}
  if((k==='Digit1'||k==='Digit2')&&C.i>=0){const alt=k==='Digit2';netSend({t:'cvcrew',alt:alt?1:0});ev.preventDefault();ev.stopImmediatePropagation()}}catch(err){}},true);
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='cvcrewgo'){const P=S.player;MP.cvcs={id:m.id,own:m.own,name:m.name||'',i:-1,seats:[],t:performance.now()};MP.seatGo=null;
      try{if(typeof wkLeaveAll==='function')wkLeaveAll()}catch(e){}$('dock').hidden=true;P.docked='turret';W.gunseat={id:m.id,ent:null,yaw:0,pitch:0,msl:0,berth:1};if(W.player)W.player.alive=true;cam.snap=true;SFX.clunk();
      flash(`Aboard ${m.name||'the'}'s corvette as crew. ${kb('cvcon')} picks a gunner's seat, ${kb('act')} launches your own ship.`);return}
    if(m&&m.t==='cvcst'){const C=MP.cvcs;if(!C||String(C.id)!==String(m.id))return;const was=C.i;Object.assign(C,{name:m.name,i:m.i,alt:m.alt,seats:m.seats||[],lab:m.lab||''});
      if(C.i!==was&&C.i>=0&&W&&W.gunseat){cvjcAimAt(cvjcEnt(),C.i,W.gunseat);cam.snap=true;SFX.clunk&&SFX.clunk();flash(`Socket ${C.i+1}: ${C.lab}. Its AI gunner stands aside.`)}else if(C.i!==was&&C.i<0&&was>=0){cam.snap=true;flash('You leave the seat and ride along.')}return}
    if(m&&m.t==='gseatno'&&MP.cvcs){const C=MP.cvcs;MP.cvcs=null;if(W&&W.gunseat){const G=W.gunseat;if(m.x!=null&&W.player){W.gunseat=null;S.player.docked=null;freeLook&&freeLook();const p=W.player;p.x=m.x;p.y=m.y;p.z=m.z;p.alive=true;cam.snap=true;launchPlayerDrones&&launchPlayerDrones()}else leaveSeat(true)}else if(S.player.docked==='turret')S.player.docked=null;
      const who=C.name?`${C.name}'s corvette`:'The corvette';flash(m.cv==='dock'?`${who} docked: you're beside it in your own ship. Dock there too and you'll go with them at their next launch.`:m.cv==='kick'?'You are off the crew, in your own ship.':`${who} is gone. You're in your own ship.`,m.cv!=='dock');return}
    if(m&&m.t==='gjump'&&MP.cvcs){if(S.player.docked!=='turret')return;const G=W&&W.gunseat,keep=G?{id:G.id,yaw:G.yaw,pitch:G.pitch,msl:0}:{id:m.id,yaw:0,pitch:0,msl:0};exitSector();S.player.sector=m.to;enterSector(m.to);S.player.docked='turret';
      W.gunseat={...keep,berth:1,ent:null,lost:performance.now()};SFX.jump();feed(`Jumped to ${DEF[m.to].name} aboard ${MP.cvcs.name?MP.cvcs.name+"'s":'the'} corvette.`,'info');return}
    if(m&&m.t==='cvjl'){MP.cvjl={L:m.L||[],on:m.on||''};if(S&&S.player&&S.player.docked&&!$('dock').hidden&&dockTab==='home')renderDock();return}
    if(m&&m.t==='cvjr'){dockErr=m.msg;flash(m.msg,!!m.bad);if(S&&S.player&&S.player.docked&&!$('dock').hidden)renderDock();return}
    if(m&&m.t==='cvcls'){MP.cvcls={L:m.L||[],sign:m.sign||[]};try{if(cvConOpen()){const el=$('cvCon');if(el)el.dataset.h='';cvConRender()}}catch(e){}if(S&&S.player&&S.player.docked&&!$('dock').hidden&&dockTab==='home')renderDock();return}}catch(err){console.error(err)}
  return o.apply(this,arguments)}}
// leaving the seat (F or Esc) ends the crew's place aboard on this screen too
{const o=leaveSeat;leaveSeat=function(){try{if(cvjcMine())MP.cvcs=null}catch(err){}return o.apply(this,arguments)}}
// the dock's Home tab: corvettes here you can crew, and (for a corvette's pilot) who has signed on
function cvjcDockHtml(){let h='';const J=MP.cvjl,K=MP.cvcls;
  if(J&&(J.L.length||J.on)){h+=`<div class="h3" style="margin-top:22px">Crew a pilot's corvette</div><div class="note" style="margin-bottom:8px">Sign on to a corvette docked here. When its pilot launches you go with them, straight into a free gunner's seat (or riding along); ${esc(kb('cvcon'))} changes seats and ${esc(kb('act'))} launches your own ship.</div><div class="act" style="flex-wrap:wrap;gap:6px">`;
    h+=J.L.map(([pid,name,n])=>J.on===pid?`<button class="btn sm" data-cvj="" aria-pressed="true">✓ On ${esc(name)}'s crew · leave</button>`:`<button class="btn sm" data-cvj="${esc(pid)}">Join ${esc(name)}'s crew (${n} gunner's seat${n>1?'s':''})</button>`).join('');
    if(J.on&&!J.L.some(x=>x[0]===J.on))h+=`<button class="btn sm" data-cvj="" aria-pressed="true">✓ Signed on to a corvette that has left · leave</button>`;h+='</div>'}
  if(S.player.cls==='corvette'&&K&&(K.sign.length||K.L.length)){h+=`<div class="h3" style="margin-top:22px">Your corvette's crew</div><div class="note" style="margin-bottom:8px">Pilots who signed on go with you when you launch, into your free gunner's seats.</div><div class="act" style="flex-wrap:wrap;gap:6px">`+
    K.sign.map(([pid,name])=>`<button class="btn sm" data-cvjk="${esc(pid)}">${esc(name)} · take off the crew</button>`).join('')+K.L.map(([pid,name])=>`<button class="btn sm" data-cvjk="${esc(pid)}">${esc(name)} (aboard) · put ashore</button>`).join('')+'</div>'}
  return h}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(NET.cl&&S&&S.player&&S.player.docked&&dockTab==='home'){const B=$('dBody'),h=cvjcDockHtml();if(B&&h&&!B.querySelector('[data-cvjbox]'))B.insertAdjacentHTML('beforeend',`<div data-cvjbox="1">${h}</div>`)}}catch(err){console.error(err)}return r},'1880_cvjoincrew');}
addEventListener('click',ev=>{try{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-cvj],[data-cvjk]');if(!b||!NET.cl)return;ev.preventDefault();ev.stopPropagation();
  if(b.hasAttribute('data-cvj'))netSend({t:'cvjoin',own:b.getAttribute('data-cvj')});else netSend({t:'cvcrewkick',pid:b.getAttribute('data-cvjk')});dockErr='Working…'}catch(err){console.error(err)}},true);
// the corvette's console, Crew tab: crew by name in their seats, riders, and Put ashore
{const o=cvConRender;cvConRender=function(){o.apply(this,arguments);try{if(cvConTab!=='crew'||!NET.cl)return;const K=MP.cvcls,el=$('cvCon'),body=el&&el.querySelector('.cvc-body');if(!body||!K||!K.L.length||body.querySelector('[data-cvjk]'))return;
    for(const[pid,name,i]of K.L){if(i<0)continue;const b=body.querySelector(`[data-cv="seat"][data-arg="${i}"]`),lab=b&&b.parentElement&&b.parentElement.querySelector('b');if(lab)lab.textContent=lab.textContent.replace(/AI gunner$/,name)}
    body.insertAdjacentHTML('beforeend',`<div class="kv" style="flex-wrap:wrap;gap:6px"><span>Crew aboard</span>${K.L.map(([pid,name,i])=>`<b>${esc(name)} · ${i>=0?'socket '+(i+1):'riding along'}</b><button class="btn sm" data-cvjk="${esc(pid)}">Put ashore</button>`).join('')}</div><p class="note">Taking a crew member's seat moves them to another free one.</p>`);el.dataset.h=''}catch(err){}}}
