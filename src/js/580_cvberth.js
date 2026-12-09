//@src 580_cvberth.js
// ============================================================ Hangar berths: your own ship, and guests (29 Nov 2026)
// The user: "You can transfer a berthed ship into the corvette of you own which stays dormant unless you leave your seat and AI
// autopilot takes over for the corvette." And a fighter berth takes guests' ships.
//  - Your own ship: at a dock, a fighter-sized ship from your ship bay can be berthed in a fighter berth (Loadout, the
//    corvette box). In flight, the console's Hangar tab launches you in it: you fly it, and the corvette's AI autopilot flies
//    the corvette with you as its escort (its gunners and tender keep working). Fly back within 400 m and press 9 (or the
//    button) to land and take the helm again; your ship goes back in its berth. Lost while you're out, the corvette's fitted
//    modules are blown into the wreck like any fitted upgrades.
//  - Guests (multiplayer): another pilot in a fighter-sized ship can land in a free fighter berth of your corvette (9 within
//    400 m, matched speed): carried aboard, F to launch. It uses the gunner's-seat plumbing, without the turret.
// Ledger: the berthed ship and the corvette while you're out are records in your ship bay (P.ships), counted as always.
const CVB={R:400,cls:r=>!!CLASSES[r]&&r!=='corvette'&&CLASSES[r].radius<=22&&!['constructor','drone','mite'].includes(r)};
function cvFighterBerths(P){if(!P||P.cls!=='corvette')return 0;let n=0;cvFit(P.cvm).forEach((k,i)=>{if(k==='hangar')for(const b of cvBerths(P,i))if(b==='fighter')n++});return n}
function cvBerthed(P){return(P.ships||[]).find(r=>r&&r.cvBerth)||null}
function cvOutRec(P){return(P.ships||[]).find(r=>r&&r.cvOut)||null}
// at a dock: berth a stored ship (or take it back out of the berth)
function cvBerthHtml(c,P){if(P.cls!=='corvette'||!cvFighterBerths(P))return'';const b=cvBerthed(P),L=(P.ships||[]).filter(r=>r&&!r.cvBerth&&CVB.cls(r.cls));
  return`<div class="kv" style="gap:6px;margin:6px 0 0;flex-wrap:wrap"><span>Fighter berth</span><b>${b?`your ${esc(FAC(P.faction).hulls[b.cls]||CLASSES[b.cls].name)}`:'empty'}</b>`+(b?`<button class="btn sm" data-act="cvberth" data-arg="out">Back to the ship bay</button>`:L.map((r,i)=>`<button class="btn sm" data-act="cvberth" data-arg="${(P.ships||[]).indexOf(r)}">Berth your ${esc(FAC(P.faction).hulls[r.cls]||CLASSES[r.cls].name)}</button>`).join('')||'<span class="note" style="margin:0">no fighter-sized ship in your ship bay</span>')+`</div>`}
{const o=cvStoreHtml;cvStoreHtml=function(c,P){return o.apply(this,arguments)+cvBerthHtml(c,P)}}
{DOCK_ACT.on(["cvberth"],o=>function(act,arg){if(act==='cvberth'&&S&&S.player){const P=S.player;if(P.cls!=='corvette'||!P.docked){dockErr='Berth ships in a corvette at a dock.';return}
    if(arg==='out'){const b=cvBerthed(P);if(b)delete b.cvBerth;dockErr='✓ Back in your ship bay.';return}if(!cvFighterBerths(P)){dockErr='Make a hangar berth a fighter berth first (console, Hangar).';return}
    const r=(P.ships||[])[+arg];if(!r||!CVB.cls(r.cls)){dockErr='Only a fighter-sized ship fits a berth.';return}const b=cvBerthed(P);if(b)delete b.cvBerth;r.cvBerth=1;dockErr=`✓ Your ${FAC(P.faction).hulls[r.cls]||CLASSES[r.cls].name} is berthed in the hangar.`;return}return o.apply(this,arguments)},'580_cvberth');}
// a stored ship that rides in a berth isn't at the station: the ship bay won't swap to it there
{DOCK_ACT.on(["bfly","bsell"],o=>function(act,arg){if(act==='bfly'||act==='bsell'){const P=S.player,r=(P.ships||[])[+arg];if(r&&(r.cvBerth||r.cvOut)){dockErr=r.cvOut?'Your corvette is out with its autopilot: land in it first.':'That ship rides in your corvette\'s hangar: take it out of the berth first (Loadout).';return}}return o.apply(this,arguments)},'580_cvberth');}

// ---- launching in your own ship, and coming home
function cvOwnEnt(){const P=S.player,r=cvOutRec(P);if(!r||!W)return null;return W.ents.find(e=>e.cvOwnRec===r.cvOut&&e.alive)||null}
function cvLaunchOwn(){const P=S.player,p=W.player;if(P.cls!=='corvette'||P.docked||W.dead)return'Fly your corvette to launch from its hangar.';const b=cvBerthed(P);if(!b)return'No ship of yours in a fighter berth (berth one at a dock, under Loadout).';
  if(W.cvSeat)cvSeatLeave(true);if(p.stealth)stealthOff(false);const hpF=p.hull/p.st.hull,q={...p.q},at={x:p.x,y:p.y,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz};
  const rec=shipRec(P);rec.cvOut=S.nextId++;rec.hpF=hpF;rec.cvo=P.cvo&&P.cvo.slice();rec.cvo2=P.cvo2&&P.cvo2.slice();rec.cvb=JSON.parse(JSON.stringify(P.cvb||[]));rec.cvs=P.cvs||0;rec.cva=P.cva&&JSON.parse(JSON.stringify(P.cva));
  P.ships.splice(P.ships.indexOf(b),1);delete b.cvBerth;P.ships.push(rec);shipLoad(P,b);refreshPlayerStats();p.hull=p.st.hull;p.shield=p.st.sCap;
  cvOwnSpawn(rec,at,q);qRot(q,0,-1,0,_u);p.x=at.x+_u.x*70;p.y=at.y+_u.y*70;p.z=at.z+_u.z*70;p.vx=at.vx;p.vy=at.vy;p.vz=at.vz;qCopy(p.q,q);cam.snap=true;SFX.launch&&SFX.launch();
  return`Launched in your ${FAC(P.faction).hulls[P.cls]}. The corvette's autopilot follows you; fly back within ${CVB.R} m and press ${kb('cvcon')} to land.`}
function cvOwnSpawn(rec,at,q){const P=S.player,fac=FAC_IDS.includes(P.faction)||P.faction==='freehold'?P.faction:'halcyon',st=shipStats(P.faction,'corvette',P.tiers?rec.tiers:1);
  const e=makeNPC('patrol',FAC_IDS.includes(fac)?fac:'halcyon','corvette',2,{},'own');e.side='player';e.fac=P.faction;e.st=cvStats(st,rec.cvm);e.hull=e.st.hull*(rec.hpF||1);e.shield=e.st.sCap;e.energy=e.st.eCap;e.cvm=cvFit(rec.cvm);e.cvo=rec.cvo;e.cva=rec.cva;e.load={};
  e.cvOwnRec=rec.cvOut;e.pname=null;e.x=at.x;e.y=at.y;e.z=at.z;e.vx=at.vx||0;e.vy=at.vy||0;e.vz=at.vz||0;if(q)qCopy(e.q,q);e.order={kind:'escort',tgt:W.player,until:W.t+1e6,slot:0,by:true,pid:curPid()};W.ents.push(e);return e}
function cvLandOwn(){const P=S.player,p=W.player,r=cvOutRec(P),e=cvOwnEnt();if(!r)return'';if(P.docked||W.dead)return'';if(!e||d3(e,p)>CVB.R)return`Fly within ${CVB.R} m of your corvette to land.`;if(!CVB.cls(P.cls))return'Only a fighter-sized ship fits the berth.';
  const back=shipRec(P);back.cvBerth=1;P.ships.splice(P.ships.indexOf(r),1);P.ships.push(back);shipLoad(P,r);P.cvo=r.cvo||P.cvo;P.cvo2=r.cvo2||P.cvo2;P.cvb=r.cvb||P.cvb;P.cvs=r.cvs||0;P.cva=r.cva||e.cva;refreshPlayerStats();
  p.hull=p.st.hull*Math.max(.05,e.hull/e.st.hull);p.shield=Math.min(p.st.sCap,e.shield);p.x=e.x;p.y=e.y;p.z=e.z;p.vx=e.vx;p.vy=e.vy;p.vz=e.vz;qCopy(p.q,e.q);e.alive=false;W.ents.splice(W.ents.indexOf(e),1);cam.snap=true;SFX.clunk();
  return`Landed in the hangar: you have the helm of your ${FAC(P.faction).hulls.corvette}.`}
// while you're out: the corvette follows you from system to system; lost, its modules go into the wreck
function cvOwnTick(){const P=S&&S.player,r=P&&cvOutRec(P);if(!r||!W||NET.cl)return;const e=W.ents.find(x=>x.cvOwnRec===r.cvOut);
  if(e&&!e.alive){const s=S.sectors[W.sid],crate={};for(const k of cvFit(r.cvm))if(k)inv.add(crate,'cv_'+k,1);r.cvm=[null,null,null];vrLose(r,crate,s);shipStrip(r,crate);for(const sl of SLOTS)toDebris(s,compInv(sl.id,1));{const tv={};for(const sl of SLOTS){const n=tuneItems(((r.tune||{})[sl.id])||0);if(n)tv.tune=(tv.tune||0)+n}if(tv.tune)toDebris(s,tv)}inv.addAll(crate,r.hullInv||{});r.hullInv={};inv.addAll(crate,r.bay||{});r.bay={};
    if(Object.keys(crate).length)s.crates.push({id:S.nextId++,x:Math.round(e.x),y:Math.round(e.y),z:Math.round(e.z),inv:crate,until:S.T+420});P.ships.splice(P.ships.indexOf(r),1);W.ents.splice(W.ents.indexOf(e),1);
    feed(`Your ${FAC(P.faction).hulls.corvette} was destroyed while you were out. Its fitted modules are in the wreck.`,'bad');return}
  if(!e&&!P.docked&&!W.dead&&W.player)cvOwnSpawn(r,{x:W.player.x+rnd(-200,200),y:W.player.y+120,z:W.player.z+rnd(-200,200)},null);
  else if(e){r.hpF=e.hull/e.st.hull;r.cva=e.cva}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{cvOwnTick()}catch(err){if(!cvConErr.n++)console.error(err)}return r},'580_cvberth');}
// docking while out: the corvette waits outside (its entity goes; it comes back when you launch)
{const o=finishDock;finishDock=function(){try{const e=cvOwnEnt();if(e){const i=W.ents.indexOf(e);if(i>=0)W.ents.splice(i,1)}}catch(err){}return o.apply(this,arguments)}}
// keys: 9 in your own ship near the corvette lands; the console's Hangar tab gets the launch button
addEventListener('keydown',ev=>{try{if(ev.repeat||!running||!S||!W||!W.player||S.player.cls==='corvette'||S.player.docked)return;const t=ev.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'))return;if(keyOf(ev.code)!=='Digit9')return;
  if(cvOutRec(S.player)){const m=cvLandOwn();if(m)flash(m);ev.preventDefault();return}if(NET.cl||NET.on){const e=cvGuestCand();if(e){cvGuestEnter(e);ev.preventDefault()}}}catch(e){console.error(e)}});
{const o=cvConRender;cvConRender=function(){o.apply(this,arguments);try{if(cvConTab!=='hangar')return;const el=$('cvCon'),body=el&&el.querySelector('.cvc-body'),P=S.player;if(!body||body.querySelector('[data-cv=launch]'))return;const b=cvBerthed(P);
  body.insertAdjacentHTML('beforeend',`<div class="kv"><span>Your ship</span><b>${b?esc(FAC(P.faction).hulls[b.cls]||CLASSES[b.cls].name)+' in a fighter berth':cvFighterBerths(P)?'none berthed (Loadout, at a dock)':'no fighter berth'}</b>${b?'<button class="btn sm" data-cv="launch">Launch in it</button>':''}</div>`);el.dataset.h=''}catch(e){}}}
{const o=cvConClick;cvConClick=function(ev){const b=ev.target.closest('[data-cv="launch"]');if(b){flash(cvLaunchOwn());cvConToggle(false);return}return o.apply(this,arguments)}}
// a HUD hint while you're out
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S.player;if(cvOutRec(P)&&!P.docked&&W.player&&W.t-(W.cvLandMsg||-99)>12){const e=cvOwnEnt();if(e&&d3(e,W.player)<CVB.R){W.cvLandMsg=W.t;flash(`${kb('cvcon')} — land in your corvette's hangar`)}}}catch(e){}return r},'580_cvberth');}

// ---- guests: another pilot's fighter lands in a free fighter berth (the gunner's-seat plumbing, no turret)
function cvOwnerOf(e){return e&&(e.isPlayer?S.player:e.rp&&S.pilots?S.pilots[e.rp]:null)}
function cvGuestCand(){const p=W.player;let best=null,bd=CVB.R;if(!CVB.cls(S.player.cls))return null;for(const e of(NET.cl?Object.values(W.pup||{}):W.ents)){if(!e||e===p||e.cls!=='corvette'||!e.alive||!(e.rp||e.pid))continue;const d=d3(e,p);if(d<bd){bd=d;best=e}}return best}
function cvGuestEnter(e){const p=W.player;if(hyp(p.vx-e.vx,p.vy-e.vy,p.vz-e.vz)>140){flash('Match speed with the corvette to land (under 140 m/s relative).',true);return false}
  W.gunseat={ent:e,id:e.id,yaw:0,pitch:0,msl:0,berth:1};S.player.docked='turret';ghostSync&&ghostSync();recallPlayerDrones();cam.snap=true;SFX.clunk();if(NET.cl)netSend({t:'gseat',id:e.id,berth:1});
  flash('Landed in the corvette\'s hangar. F to launch.');return true}
// the seat code asks hasTur for the ship it rides: a corvette berth answers yes while a berth is being checked or ridden
function cvWithTur(f){TUR_CLS.add('corvette');try{return f()}finally{TUR_CLS.delete('corvette')}}
{const o=gsEnt;gsEnt=function(){const G=W&&W.gunseat;if(G&&G.berth)return cvWithTur(()=>o.apply(this,arguments));return o.apply(this,arguments)}}
{const o=hSeat;hSeat=function(c,m){const P=S.pilots[c.pid],me=MP.rp[c.pid],w=me?worldOf(me):null,e=w?entInWorld(w,String(m.id||'')):null;
  if(e&&e.cls==='corvette'){const O=cvOwnerOf(e),n=Object.values(S.pilots||{}).filter(Q=>Q&&Q.docked==='turret'&&Q.seatId===e.id&&Q!==P).length;if(!O||!m.berth||n>=cvFighterBerths(O)||!CVB.cls(P.cls)){send(c.L,{t:'gseatno'});return}
    return cvWithTur(()=>{const r=o.apply(this,arguments);if(e.tur&&e.tur.gunner===c.pid)e.tur.gunner=null;return r})}return o.apply(this,arguments)}}
{const o=hSeatTick;hSeatTick=function(){return cvWithTur(()=>{const r=o.apply(this,arguments);for(const w of Object.values(WORLDS))for(const e of w.ents||[])if(e.cls==='corvette'&&e.tur)e.tur.gunner=null;return r})}}
// a guest in a berth: no turret, no gunner's sight; the camera rides behind the corvette
{const o=gunseatUpdate;gunseatUpdate=function(dt){const G=W.gunseat;if(G&&G.berth){const e=gsEnt(),p=W.player;if(!e){leaveSeat(true);flash('The corvette is gone. Your ship is adrift.',true);return}p.x=e.x;p.y=e.y;p.z=e.z;p.vx=e.vx;p.vy=e.vy;p.vz=e.vz;p.shield=p.st.sCap;return}return o.apply(this,arguments)}}
{const o=drawGunnerOverlay;drawGunnerOverlay=function(c,t){const G=W.gunseat;if(G&&G.berth){c.textAlign='center';c.font='700 13px "Saira Semi Condensed",sans-serif';c.fillStyle='#f0b24a';c.fillText('IN A CORVETTE\'S HANGAR · E TO LAUNCH',VW/2,VH*.8);return}return o.apply(this,arguments)}}
{const o=updateCamera;updateCamera=function(dt){const G=W&&W.gunseat;if(G&&G.berth){const e=gsEnt();if(e){const k=e.st.radius*1.25*3;qRot(e.q,0,.35,-1,_u);cam.x=e.x+_u.x*k;cam.y=e.y+_u.y*k;cam.z=e.z+_u.z*k;qLook(e.x-cam.x,e.y-cam.y,e.z-cam.z,0,1,0,cam.q);cam.fov=cam.fovBase||62;return}}return o.apply(this,arguments)}}
