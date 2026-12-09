//@src 571_cvcrew.js
// ============================================================ the Corvette, stage 5: crew seats, the Brigand and the Matron, AI corvettes (29 Nov 2026)
// The user: "As a gunner or pilot you have a leave seat button" ... "The payload bay can also be manned by an AI gunner or
// gunner. It is not controlled by the pilot unless they leave their seat and go sit in it. Btw, the AI gunner(s) when removed
// by a player just fade into the background; they will resume their seat if the player leaves."
//  - Crew seats: from the console (9) take any Weapons or Payload seat. The mouse aims from that module (on its own arc),
//    click or Space fires; E, Backspace or the leave-seat key goes back to the helm (Esc only frees the cursor). That seat's AI gunner stands aside and takes it back when
//    you leave. While you're out of the helm the AI autopilot holds the corvette's course and speed.
//  - The Brigand (the Unbound's corvette, no sockets): its fixed kit is its edge: twin guns and a chin gun (a gunner's Weapons
//    Bay), a rocket rack (Payload, missiles), jammers (it jams like the Unbound's best hulls), fighter cradles (it tends
//    Unbound ships within 400 m, as a Tender Bay) and a boarding clamp: within 300 m of a ship with cargo, it latches on and
//    hauls the cargo across (into its own hold: nothing created or lost).
//  - The Matron (the Brood's): spitter polyps (a Weapons Bay), brood sacs that grow and release mites (up to six out at a
//    time, one every 15 s while it fights), and an ovipositor: within 140 m it latches on and infests, eating hull through
//    shields.
//  - AI corvettes: now and then a power's patrol brings one, fitted from that power's stores (its line's sample fit; the
//    modules are taken from the stores and ride in its load, so the ledger stays exact); the Unbound bring a Brigand, the
//    Brood a Matron.
const CVK={brig:['weapons','payload','tender'],mat:['weapons',null,null],clampR:300,clampT:2.5,ovR:140,ovDps:9,miteT:15,miteMax:6,ai:.05,aiT:600};
// a line's fixed kit (no sockets): what its gunners and stations work as
function cvKit(X,side){const f=side||(X&&X.isPlayer?S.player.faction:X&&(X.side==='pirate'?'pirate':X.fac||X.side))||(X&&X.faction);if(f==='pirate')return CVK.brig;if(f==='brood')return CVK.mat;return null}
{const o=cvHas;cvHas=function(X,k){if(X&&X.cls==='corvette'){const K=cvKit(X===S.player?null:X,X===S.player?(S.unb?'pirate':S.player.faction):null);if(K)return K.includes(k)}return o.apply(this,arguments)}}
// the gunners read the fit: a fixed-kit corvette's gunners read its kit
{const o=cvGunners;cvGunners=function(e,dt){if(e&&e.cls==='corvette'){const K=cvKit(e.isPlayer?null:e,e.isPlayer?(S.unb?'pirate':S.player.faction):null);if(K){const X=e.isPlayer?S.player:e,was=X.cvm;X.cvm=K;if(!X.cvo)X.cvo=[null,'msl',null];try{return o.apply(this,arguments)}finally{X.cvm=was}}}return o.apply(this,arguments)}}
{const o=cvTender;cvTender=function(e,dt){if(e&&e.cls==='corvette'){const K=cvKit(e.isPlayer?null:e,e.isPlayer?(S.unb?'pirate':S.player.faction):null);if(K){if(!K.includes('tender'))return;const X=e.isPlayer?S.player:e,was=X.cvm,ws=X.cvs;X.cvm=K;if(e.isPlayer)X.cvs=Math.max(X.cvs||0,1);try{return o.apply(this,arguments)}finally{X.cvm=was;if(e.isPlayer&&!ws)X.cvs=ws||0}}}return o.apply(this,arguments)}}
CLASSES.corvette.jamK=1.2;   // read only by the Unbound's jam code: a Brigand jams like a Corsair

// ---- crew seats: the player leaves the helm for a gunner's seat
function cvSeatable(P,i){const K=cvKit(null,S.unb?'pirate':P.faction)||cvFit(P.cvm);return K[i]==='weapons'||K[i]==='payload'?K[i]:null}
function cvSeatTake(i){const P=S.player,p=W.player,k=cvSeatable(P,i);if(!k||P.docked||W.dead)return'No crew seat there.';const S0=cvSock(p,i);if(!S0)return'No crew seat there.';
  const l=localAim(p,S0.nx,S0.ny,S0.nz);W.cvSeat={i,k,yaw:l.yaw,pitch:clamp(l.pitch,-1.4,1.4),q:{...p.q},vx:p.vx,vy:p.vy,vz:p.vz,cd:0};cvConToggle(false);cam.snap=true;SFX.clunk();
  return`You leave the helm for the ${k==='weapons'?'Weapons':'Payload'} Bay seat. The autopilot holds course; its AI gunner stands aside. ${kb('act')} or ${kb('cvleave')} to go back.`}
function cvSeatLeave(quiet){if(!W||!W.cvSeat)return;W.cvSeat=null;cam.snap=true;freeLook&&freeLook();if(!quiet){SFX.clunk();flash('Back at the helm. Your AI gunner returns to the seat.')}}
// the seat's AI gunner stands aside while you sit in it
{const o=cvGun;cvGun=function(e,i){if(e&&e.isPlayer&&W.cvSeat&&W.cvSeat.i===i)return;return o.apply(this,arguments)}}
{const o=cvPayload;cvPayload=function(e,i){if(e&&e.isPlayer&&W.cvSeat&&W.cvSeat.i===i)return;return o.apply(this,arguments)}}
const _csq=q0(),_csf={x:0,y:0,z:0};
function cvSeatAim(p,G){turretQ(p,G,_csq);qRot(_csq,0,0,1,_csf);return _csf}
function cvSeatFire(p,G,dt){G.cd-=dt;const firing=keys.Space||mouse.l||(typeof touch!=='undefined'&&touch.fire);if(!firing||G.cd>0)return;const S0=cvSock(p,G.i);if(!S0)return;const f=cvSeatAim(p,G);
  if(!cvArc(S0,S0.x+f.x*100,S0.y+f.y*100,S0.z+f.z*100)){if(W.t-(G.msg||-9)>1.5){G.msg=W.t;flash('Blocked by the hull: this seat covers the half-sky its module faces.',true)}G.cd=.2;return}
  if(p.stealth)stealthOff(true);const X=S.player;
  if(G.k==='payload'){const A=cvBayLoad(X,G.i);if(!cvPayN(A)){flash('This bay is empty: it rearms at any dock.',true);G.cd=.6;return}
    // what's under the sight: a ship, or a station, outpost or works; the load is picked as the AI gunner picks it
    const C=W.ents.filter(o=>cvFoe(p,o)),sd='player',H=fc=>!!fc&&fc!=='neutral'&&hostile(sd,fc);if(W.stationEnt&&H(W.stationEnt.fac)&&!W.stationEnt.offline)C.push(W.stationEnt);if(W.outpostEnt&&W.outpostEnt.o&&!W.outpostEnt.o.breached&&H(W.outpostEnt.o.owner))C.push(W.outpostEnt);for(const k of W.works||[])if(H(k.fac))C.push(k);
    let best=null,bs=1e9;for(const o of C){const dx=o.x-S0.x,dy=o.y-S0.y,dz=o.z-S0.z,d=hyp(dx,dy,dz);if(d>2600)continue;const c=(dx*f.x+dy*f.y+dz*f.z)/d;if(c<Math.cos(o.type==='ship'?.3:.45))continue;const sc=d*(2-c);if(sc<bs){bs=sc;best=o}}
    if(!best){flash('No hostile near the sight.',true);G.cd=.4;return}const tier=X.tiers.weapon||1,big=best.type!=='ship'||best.role==='frigate'||!!best.tok;
    const k=big&&A.torp>0?'torp':A.swarm>0?'swarm':A.msl>0?'msl':A.torp>0?'torp':null;if(!k){G.cd=.4;return}if(k==='torp'&&!big){flash('Only torpedoes left: they are for stations, outposts, works and capitals.',true);G.cd=.6;return}
    cvPayShoot(p,best,tier,k);A[k]--;G.cd=k==='torp'?3:k==='swarm'?2:1;SFX.missile&&SFX.missile(1,k==='torp');return}
  const k=cvOpt(X,G.i,'weapons'),st=p.st;
  if(k==='laser'||k==='pdl'){const R=k==='laser'?CVM.lasR:CVM.pdR;let hit=null,best=R;for(const o of W.ents){if(!cvFoe(p,o))continue;const lx=o.x-S0.x,ly=o.y-S0.y,lz=o.z-S0.z,t=lx*f.x+ly*f.y+lz*f.z;if(t<0||t>best)continue;const d2=lx*lx+ly*ly+lz*lz-t*t,r=o.st.radius*1.4+8;if(d2<r*r){best=t;hit=o}}
    const L=hit?best:R;W.beams.push({src:p,o:{x:S0.x,y:S0.y,z:S0.z},x:S0.x+f.x*L,y:S0.y+f.y*L,z:S0.z+f.z*L,ttl:.1,col:cvCol(p)});if(hit)damageShip(hit,st.dmg*(k==='laser'?.6:.4),p.side,{x:hit.x,y:hit.y,z:hit.z,src:p},'laser');G.cd=k==='laser'?.45:.3;SFX.laserNpc&&SFX.laserNpc(.6);return}
  const spd=SHOT_SPD*(k==='pdg'?1.15:1);W.shots.push({x:S0.x+f.x*8,y:S0.y+f.y*8,z:S0.z+f.z*8,vx:p.vx+f.x*spd,vy:p.vy+f.y*spd,vz:p.vz+f.z*spd,dmg:st.dmg*(k==='pdg'?.3:1.05),side:p.side,src:p,ttl:SHOT_TTL*(k==='pdg'?.6:1),col:cvCol(p),sty:FAC(S.player.faction).shot,tur:1});G.cd=k==='pdg'?.12:1/(st.rof*.75);SFX.kinetic(.7)}
// the autopilot holds course and speed while you're away from the helm; your helm guns are dark
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{const G=W&&W.cvSeat,p=W&&W.player;if(G){if(!p||S.player.cls!=='corvette'||S.player.docked||W.dead||!p.alive){cvSeatLeave(true);return r}
    qCopy(p.q,G.q);p.vx=G.vx;p.vy=G.vy;p.vz=G.vz;const si=lookLocked()?keyLook():steerInput();G.yaw=wrapA(G.yaw+si.yaw*1.9*dt);G.pitch=clamp(G.pitch-si.pitch*1.5*dt,-1.4,1.4);cvSeatFire(p,G,dt)}}catch(err){console.error(err)}return r},'571_cvcrew');}
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{const G=W&&W.cvSeat,p=W&&W.player;if(G&&p){const S0=cvSock(p,G.i);if(S0){turretQ(p,G,cam.q);qRot(cam.q,0,1,-2.4,_csf);const k=p.st.radius*.12;cam.x=S0.x+S0.nx*k+_csf.x*k*.6;cam.y=S0.y+S0.ny*k+_csf.y*k*.6;cam.z=S0.z+S0.nz*k+_csf.z*k*.6;cam.fov=(cam.fovBase||62)+4}}}catch(err){}return r}}
{const o=drawOverlay;drawOverlay=function(){const r=o.apply(this,arguments);try{const G=W&&W.cvSeat;if(G){const c=octx;if(c){c.setTransform(DPR,0,0,DPR,0,0);const cx=VW/2,cy=VH/2;c.strokeStyle='rgba(240,178,74,.95)';c.lineWidth=1.5;c.beginPath();c.arc(cx,cy,20,0,TAU);c.stroke();c.fillStyle='#f0b24a';c.textAlign='center';c.font='700 13px "Saira Semi Condensed",sans-serif';
    const X=S.player,lab=G.k==='payload'?`PAYLOAD BAY · ${cvPayTxt(cvBayLoad(X,G.i)).toUpperCase()}`:`WEAPONS BAY · ${CVM.opt.weapons.find(x=>x[0]===cvOpt(X,G.i,'weapons'))[1].toUpperCase()}`;c.fillText(`${lab} · SOCKET ${G.i+1}`,cx,cy-96);c.font='500 12px "Saira Semi Condensed",sans-serif';c.fillStyle='#cfd6e4';c.fillText(`Mouse aims · click or Space fires · ${G.k==='weapons'?`${kb('kin')} / ${kb('las')} first or second gun · `:''}${kb('act')} or ${kb('cvleave')} stands up · the autopilot holds course`,cx,cy-78)}}}catch(err){}return r}}
addEventListener('keydown',ev=>{try{if(!W||!W.cvSeat||ev.repeat)return;const k=keyOf(ev.code);if(k==='KeyE'||ev.code==='Backspace'){cvSeatLeave();ev.preventDefault();ev.stopImmediatePropagation()}}catch(e){}},true);
// the console's Crew tab: the helm and every gunner's seat
{const o=cvConTabs;cvConTabs=function(P){const T=o.apply(this,arguments);if([0,1,2].some(i=>cvSeatable(P,i)))T.unshift(['crew','Crew']);return T}}
{const o=cvConRender;cvConRender=function(){if(cvConTab!=='crew')return o.apply(this,arguments);const el=$('cvCon');if(!el||el.hidden)return;const save=cvConTab;cvConTab='__';o.apply(this,arguments);cvConTab=save;
  const P=S.player,body=el.querySelector('.cvc-body');if(!body)return;for(const b of el.querySelectorAll('[data-cv=tab]')){const on=b.dataset.arg==='crew';b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
  let h=`<div class="kv"><span>Helm</span><b>you</b></div>`;for(let i=0;i<3;i++){const k=cvSeatable(P,i);if(!k)continue;h+=`<div class="kv"><span>Socket ${i+1}</span><b>${k==='weapons'?'Weapons Bay':'Payload Bay'} · AI gunner</b><button class="btn sm" data-cv="seat" data-arg="${i}">Take this seat</button></div>`}
  body.innerHTML=h+`<p class="note">Every seat is always crewed: take one and its AI gunner stands aside until you leave. The autopilot holds course while you're away from the helm.</p>`;el.dataset.h=''}}
{const o=cvConClick;cvConClick=function(ev){const b=ev.target.closest('[data-cv="seat"]');if(b){flash(cvSeatTake(+b.dataset.arg));return}return o.apply(this,arguments)}}

// ---- the Brigand's boarding clamp and the Matron's ovipositor and mites (AI ships and an Unbound player's Brigand)
function cvClamp(e,dt){if(e.side!=='pirate'&&!(e.isPlayer&&S.unb))return;const X=e.isPlayer?S.player:e;let T=e.cvCl&&e.cvCl.alive&&d3(e.cvCl,e)<CVK.clampR?e.cvCl:null;
  if(!T){e.cvCl=null;for(const o of W.ents){if(!cvFoe(e,o)||o.tok||o.isPlayer||o.rp)continue;const h=o.cargo&&Object.keys(o.cargo).some(k=>o.cargo[k]>0);if(h&&d3(o,e)<CVK.clampR){T=o;break}}if(!T)return;e.cvCl=T;e.cvClT=0;if(T===W.player||e===W.player)flash(e.isPlayer?`Clamp on ${shipLabel(T)}: hauling its cargo across.`:'⚠ A Brigand has clamped on!',!e.isPlayer)}
  e.cvClT=(e.cvClT||0)+dt;if(e.cvClT<CVK.clampT)return;e.cvClT=0;const k=Object.keys(T.cargo).find(x=>T.cargo[x]>0);if(!k){e.cvCl=null;return}
  const into=e.isPlayer?S.player.cargo:(e.load=e.load||{});if(e.isPlayer&&holdFree(e,S.player)<mass(k)){e.cvCl=null;flash('Hold full: the clamp lets go.',true);return}inv.add(into,k,inv.take(T.cargo,k,1))}
function cvOvi(e,dt){if(e.side!=='brood')return;let T=null,bd=CVK.ovR;for(const o of W.ents){if(!cvFoe(e,o))continue;const d=d3(o,e)-o.st.radius;if(d<bd){bd=d;T=o}}if(!T)return;
  const h0=T.hull;T.hull-=CVK.ovDps*dt;T.lastHit=W.t;if(T.hull<=0&&h0>0)damageShip(T,1,e.side,{x:T.x,y:T.y,z:T.z,src:e},'kinetic');if(Math.random()<.2)fxSpark&&fxSpark(T,'#9fe07a',2)}
function cvMites(e,dt){if(e.side!=='brood'||e.isPlayer)return;const hot=e.ai&&e.ai.tgt&&e.ai.tgt.alive;if(!hot)return;e.cvMt=(e.cvMt||0)-dt;if(e.cvMt>0)return;e.cvMt=CVK.miteT;e.cvMi=(e.cvMi||[]).filter(m=>m.alive&&W.ents.includes(m));if(e.cvMi.length>=CVK.miteMax)return;
  const m=makeNPC('raider','brood','mite',e.tier||1,{},'brood');const o=rdir();m.x=e.x+o.x*60;m.y=e.y+o.y*60;m.z=e.z+o.z*60;m.vx=e.vx;m.vy=e.vy;m.vz=e.vz;m.ai.tgt=e.ai.tgt;m.ai.hunt=e.ai.tgt;m.ai.huntUntil=W.t+60;W.ents.push(m);e.cvMi.push(m)}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(!NET.cl&&W)for(const e of W.ents){if(e.cls!=='corvette'||!e.alive)continue;if(e.side==='pirate'||(e.isPlayer&&S.unb))cvClamp(e,dt);else if(e.side==='brood'){cvOvi(e,dt);cvMites(e,dt)}}}catch(err){if(!cvConErr.n++)console.error(err)}return r},'571_cvcrew');}
// a Brigand jams: the Unbound's AI turns on its jammers like their other hulls
{const o=makeNPC;makeNPC=function(role,side,cls){const e=o.apply(this,arguments);try{if(e&&e.cls==='corvette'&&side==='pirate')e.jamMode=true}catch(err){}return e}}

// ---- AI corvettes: a power's patrol brings one now and then, fitted from its stores
function cvNpcFit(f){const st=S.econ&&S.econ.stock[f];if(!st)return null;const L=cvLineFit(f),need={};for(const k of L)if(k)need['cv_'+k]=(need['cv_'+k]||0)+1;
  for(const id in need){const short=need[id]-(st[id]||0);for(let i=0;i<short;i++)craftAbstract(st,id,1,need[id])}if(!haveIn(need,[st]))return null;takeFrom(need,[st]);return{fit:L,load:need}}
{const o=makeNPC;makeNPC=function(role,side,cls,tier,load,home){const e=o.apply(this,arguments);try{if(!e||NET.cl||!S||S.training||role!=='patrol'||!(FIGHTERS.includes(cls))||(S.T||0)<CVK.aiT||Math.random()>CVK.ai)return e;
    if(!(FAC_IDS.includes(side)||side==='brood'))return e;let fit=[null,null,null],extra=null;if(FAC_IDS.includes(side)){const F=cvNpcFit(side);if(!F)return e;fit=F.fit;extra=F.load}
    const st=shipStats(side,'corvette',tier);e.cls='corvette';e.st=st;e.hull=st.hull;e.shield=st.sCap;e.energy=st.eCap;e.cvm=fit.slice();if(extra){e.load=e.load||{};inv.addAll(e.load,extra)}cvNpcStats(e)}catch(err){console.error(err)}return e}}
// the Unbound's raids bring a Brigand now and then (their own hulls: no modules)
{const o=makeNPC;makeNPC=function(role,side,cls,tier){const e=o.apply(this,arguments);try{if(e&&!NET.cl&&S&&!S.training&&side==='pirate'&&(role==='pirate'||role==='raider')&&cls!=='corvette'&&(S.T||0)>CVK.aiT&&Math.random()<CVK.ai*.6){const st=shipStats(null,'corvette',tier);e.cls='corvette';e.st=st;e.hull=st.hull;e.shield=st.sCap;e.energy=st.eCap;e.cvm=[null,null,null];e.jamMode=true}}catch(err){}return e}}
// your helm guns are dark while you sit in a gunner's seat (the seat's own fire is cvSeatFire)
{const o=fire;fire=function(e){if(e&&e.isPlayer&&W&&W.cvSeat)return;return o.apply(this,arguments)}}
{const o=fireLaser;fireLaser=function(e){if(e&&e.isPlayer&&W&&W.cvSeat)return;return o.apply(this,arguments)}}
