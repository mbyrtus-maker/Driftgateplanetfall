//@src 565_cvmods.js
// ============================================================ the Corvette, stage 3: Weapons, Payload, Cargo, Smuggling, Booster (29 Nov 2026)
// PLANETFALL_DESIGN.md "Corvette modules", as decided with the user:
//  - Weapons Bay: a crewed turret on its own arc (the half-sky its socket faces). Choose Cannon, Laser or Point Defence at a
//    dock (Loadout); Point Defence is a machine gun or a laser (your choice), 600 m, missiles and torpedoes first, then
//    fighters. "No wage for AI gunners": an AI gunner always mans the seat (stage 5 lets a player sit in it instead).
//  - Payload Bay: crewed too, fired by its gunner, not by the pilot. 4 torpedoes, 10 missiles or 6 swarm volleys (no mines);
//    rearmed full at any dock, like your own launchers (munitions aren't traded).
//  - Cargo Bay: +80 t (stage 2). Smuggling Bay: +30 t whose contraband beats about 70% of customs scans; the module itself is
//    sold only at Scrapheart Haven and the black markets. Engine Booster: +20% speed, +25% afterburner, +15% turn (stage 2) and
//    a 30% quicker gate countdown.
//  - Hold Fire (8 in a corvette, rebindable): every gunner holds its fire and launches until you call it off.
const CVM={opt:{weapons:[['cannon','Cannon'],['laser','Laser'],['pdg','Point defence: machine gun'],['pdl','Point defence: laser']],payload:[['msl','Missiles (10)'],['torp','Torpedoes (4)'],['swarm','Swarm volleys (6)']]},
  cap:{torp:4,msl:10,swarm:6},pdR:600,canR:1000,lasR:900,smug:30,smugBeat:.3,gate:.7};
CVF.cargoSmug=CVM.smug;
function cvOpt(x,i,k){const o=(x&&x.cvo)||[];const L=CVM.opt[k];if(!L)return null;return L.some(a=>a[0]===o[i])?o[i]:L[0][0]}
// (Matt, 9 Dec 2026) a Payload Bay carries all three loads at once: 4 torpedoes, 6 swarm volleys and 10 missiles (CVM.mix, the
// old single loads all together). A socket's load is x.cva[i] = {torp, swarm, msl}; an old save's single number is filled anew.
CVM.mix={torp:4,swarm:6,msl:10};
function cvBayLoad(x,i){x.cva=x.cva||[0,0,0];let a=x.cva[i];if(!a||typeof a!=='object'){a=x.cva[i]=cvFit(x.cvm)[i]==='payload'?Object.assign({},CVM.mix):{torp:0,swarm:0,msl:0}}return a}
function cvPayN(a){return a?(a.torp||0)+(a.swarm||0)+(a.msl||0):0}
function cvAmmo(x,i,k){return cvPayN(cvBayLoad(x,i))}
function cvRearm(x){const F=cvFit(x.cvm);x.cva=[0,1,2].map(i=>F[i]==='payload'?Object.assign({},CVM.mix):{torp:0,swarm:0,msl:0})}
function cvPayTxt(a){return`${a.torp||0} torpedoes · ${a.swarm||0} swarm volleys · ${a.msl||0} missiles`}
// the Loadout's choice per socket (called by cvFitHtml)
function cvOptHtml(i,k,P){if(k==='payload'){const a=cvBayLoad(P,i);return`<div class="cvsk-o"><span class="cvsk-l">Aboard</span><div class="cvsk-ammo">${[['torp','Torpedoes'],['swarm','Swarm volleys'],['msl','Missiles']].map(([x,n])=>`<span class="cvam${(a[x]||0)<CVM.mix[x]?' low':''}"><b>${a[x]||0}<i>/${CVM.mix[x]}</i></b>${n}</span>`).join('')}</div><div class="cvsk-tip">Rearmed full at any dock. The gunner picks: torpedoes for stations, capitals, outposts and works; swarm volleys for most ships; missiles last.</div></div>`}
  const L=CVM.opt[k];if(!L)return'';const cur=cvOpt(P,i,k);return`<div class="cvsk-o"><span class="cvsk-l">${k==='weapons'?'Gun':'Load'}</span><div class="cvseg" role="group" aria-label="${k==='weapons'?'Gun':'Load'} for socket ${i+1}">${L.map(([v,n])=>`<button class="btn sm${v===cur?' on':''}" data-act="cvopt" data-arg="${i}:${v}" title="${esc(n)}" aria-pressed="${v===cur}">${esc(n.replace(/^Point defence: /,'PD '))}</button>`).join('')}</div></div>`}
{DOCK_ACT.on(["cvopt"],o=>function(act,arg){if(act==='cvopt'&&S&&S.player){const P=S.player,[a,v]=String(arg).split(':'),i=+a,F=cvFit(P.cvm),k=F[i];if(P.cls!=='corvette'||!CVM.opt[k]||!CVM.opt[k].some(x=>x[0]===v)){dockErr='Nothing to set there.';return}
    P.cvo=P.cvo||[null,null,null];P.cvo[i]=v;if(k==='payload')cvRearm(P);dockErr=`✓ Socket ${i+1}: ${CVM.opt[k].find(x=>x[0]===v)[1]}.`;return}return o.apply(this,arguments)},'565_cvmods');}
// docked: every payload bay is rearmed full (stage 2's fit/remove also lands here: refreshPlayerStats runs on both)
{const o=refreshPlayerStats;refreshPlayerStats=function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(P&&P.cls==='corvette'&&P.docked)cvRearm(P)}catch(e){}return r}}
// the cargo a Smuggling Bay adds (stage 2 counts the Cargo Bay)
{const o=cvStats;cvStats=function(st,fit){const had=st&&st.cvK,r=o.apply(this,arguments);if(!had&&r&&r!==st)r.cargo+=CVM.smug*cvFit(fit).filter(x=>x==='smuggling').length;return r}}

// ---- where a module sits on the ship, in the world: its socket point and the way it faces, the pod's top a little above
function cvMdlOf(e){const F=e.side==='pirate'?'pirate':fmFac(e.fac);const m=CV.mdl[F]||(FAC_MDL[F]&&FAC_MDL[F].corvette);return m&&MDL.ready?MDL.i[m]:null}
const _cvo={x:0,y:0,z:0},_cvn={x:0,y:0,z:0};
function cvSock(e,i){const M=cvMdlOf(e);if(!M||!M.so||!M.sn||!M.so[i])return null;const sc=e.st.radius*1.25,p=M.so[i],n=M.sn[i],h=.32*n[3];
  qRot(e.q,(p[0]+n[0]*h)*sc,(p[1]+n[1]*h)*sc,(p[2]+n[2]*h)*sc,_cvo);qRot(e.q,n[0],n[1],n[2],_cvn);return{x:e.x+_cvo.x,y:e.y+_cvo.y,z:e.z+_cvo.z,nx:_cvn.x,ny:_cvn.y,nz:_cvn.z}}
// inside the module's arc: the half-sky its socket faces (a little below its horizon too)
function cvArc(S0,x,y,z){const dx=x-S0.x,dy=y-S0.y,dz=z-S0.z,d=hyp(dx,dy,dz)||1;return(dx*S0.nx+dy*S0.ny+dz*S0.nz)/d>-.12}
function cvFoe(e,o){return o&&o.type==='ship'&&o.alive&&o!==e&&hostE(e.side,o)&&!(o.isPlayer&&(S.player.docked||W.dead))&&!mHid(o,e)&&!o.inJump}
function cvTgt(e,S0,R,want){let best=null,bd=R;for(const o of W.ents){if(!cvFoe(e,o))continue;const d=d3(o,S0)*(want?want(o):1);if(d<bd&&cvArc(S0,o.x,o.y,o.z)){bd=d;best=o}}return best}
function cvMslFoe(e,S0,R){let best=null,bd=R;for(const m of W.missiles){if(!m||!m.side||!hostile(e.side,m.side)||m.harp||m.jt)continue;const d=d3(m,S0);if(d<bd&&cvArc(S0,m.x,m.y,m.z)){bd=d;best=m}}return best}
function cvCol(e){return e.isPlayer?FAC(S.player.faction).col:sideCol(e.side)}
function cvBeam(e,S0,x,y,z,ttl){W.beams.push({src:e,o:{x:S0.x,y:S0.y,z:S0.z},x,y,z,ttl:ttl||.1,col:cvCol(e)})}
function cvShot(e,S0,t,dmg,spd,sty){const lp=leadPoint(S0,t,spd),dx=lp.x-S0.x,dy=lp.y-S0.y,dz=lp.z-S0.z,d=hyp(dx,dy,dz)||1;
  W.shots.push({x:S0.x+dx/d*8,y:S0.y+dy/d*8,z:S0.z+dz/d*8,vx:e.vx+dx/d*spd,vy:e.vy+dy/d*spd,vz:e.vz+dz/d*spd,dmg,side:e.side,src:e,ttl:SHOT_TTL,col:cvCol(e),sty:sty||(e.side==='pirate'?'scrap':FAC(e.fac).shot),tur:1})}
function cvSnd(e,f){if(e===W.player)f(.6);else if(W.t-(e.cvSnd||0)>.35){e.cvSnd=W.t;f(vAt(e)*.5)}}
// one Weapons Bay's gunner
function cvGun(e,i,S0,G,dt){const k=cvOpt(e.isPlayer?S.player:e,i,'weapons'),st=e.st;G.cd-=dt;if(G.cd>0)return;
  if(k==='pdg'||k==='pdl'){const m=cvMslFoe(e,S0,CVM.pdR);if(m){if(k==='pdg'){G.cd=.1;cvBeam(e,S0,m.x+rnd(-6,6),m.y+rnd(-6,6),m.z+rnd(-6,6),.04);if(m.kind==='torpedo'){m.hp=(m.hp||0)-14;if(m.hp<=0)killTorp(m,e.side)}else if(Math.random()<.28)killTorp(m,e.side)}
      else{G.cd=.3;cvBeam(e,S0,m.x,m.y,m.z,.08);if(m.kind==='torpedo'){m.hp=(m.hp||0)-38;if(m.hp<=0)killTorp(m,e.side)}else killTorp(m,e.side)}return}
    const t=cvTgt(e,S0,CVM.pdR);if(!t){G.cd=.25;return}
    if(k==='pdg'){G.cd=.12;cvShot(e,S0,t,st.dmg*.3,SHOT_SPD*1.15,'kinetic');cvSnd(e,v=>SFX.kinetic(v))}else{G.cd=.3;cvBeam(e,S0,t.x,t.y,t.z,.08);damageShip(t,st.dmg*.4,e.side,{x:t.x,y:t.y,z:t.z,src:e},'laser')}return}
  const R=k==='laser'?CVM.lasR:CVM.canR,t=cvTgt(e,S0,R,o=>isBmb(o.cls)?.7:o.ai&&o.ai.tgt===e?.6:1);if(!t){G.cd=.3;return}
  if(k==='laser'){G.cd=.45;cvBeam(e,S0,t.x,t.y,t.z,.11);damageShip(t,st.dmg*.6,e.side,{x:t.x,y:t.y,z:t.z,src:e},'laser');cvSnd(e,v=>SFX.laserNpc(v))}
  else{G.cd=1/(st.rof*.75);G.b=-(G.b||1);cvShot(e,S0,t,st.dmg*1.05,SHOT_SPD);cvSnd(e,v=>SFX.kinetic(v))}}
// one Payload Bay's gunner (Matt, 9 Dec 2026): torpedoes at what only a torpedo can crack (a hostile station, outpost or
// works, or a capital ship); swarm volleys at any other ship, the usual choice; missiles last, when the volleys are spent.
// With no torpedo left a big target takes swarms and missiles like anything else.
function cvBigFoes(e,S0,R){const L=[],sd=e.isPlayer?'player':e.side,H=f=>!!f&&f!=='neutral'&&hostile(sd,f);
  const SE=W.stationEnt;if(SE&&H(SE.fac)&&!SE.offline)L.push(SE);const OE=W.outpostEnt;if(OE&&OE.o&&!OE.o.breached&&H(OE.o.owner))L.push(OE);
  for(const k of W.works||[])if(H(k.fac))L.push(k);for(const o of W.ents)if(cvFoe(e,o)&&(o.role==='frigate'||o.tok))L.push(o);
  let best=null,bd=R;for(const o of L){const d=d3(o,S0);if(d<bd&&cvArc(S0,o.x,o.y,o.z)){bd=d;best=o}}return best}
function cvPayShoot(e,t,tier,k){if(k==='swarm'){for(let j=0;j<4;j++)launchMissile(e,t,tier,'swarm',(j-1.5)*.25,true)}else launchMissile(e,t,tier,k==='torp'?'torpedo':'missile',0,true)}
function cvPayload(e,i,S0,G,dt){const X=e.isPlayer?S.player:e,a=cvBayLoad(X,i);G.cd-=dt;if(G.cd>0||!cvPayN(a))return;const tier=e.isPlayer?S.player.tiers.weapon:e.tier||1;
  if(a.torp>0){const t=cvBigFoes(e,S0,2600);if(t){cvPayShoot(e,t,tier,'torp');a.torp--;G.cd=7;return}}
  if(a.swarm>0){const t=cvTgt(e,S0,1300);if(t){cvPayShoot(e,t,tier,'swarm');a.swarm--;G.cd=6;return}}
  if(a.msl>0){const t=cvTgt(e,S0,1600,o=>isBmb(o.cls)||o.cls==='heavy'?.6:1);if(t){cvPayShoot(e,t,tier,'msl');a.msl--;G.cd=3;return}}
  G.cd=.8}
function cvGunners(e,dt){if(!e||!e.alive||e.cls!=='corvette'||e.landed||jamDark(e)||(e.boot&&W.t<e.boot))return;if(e.isPlayer&&(S.player.docked||W.dead||W.jump))return;
  const X=e.isPlayer?S.player:e,F=cvFit(X.cvm);if(!F.some(k=>k==='weapons'||k==='payload'))return;if(X.cvHold)return;
  e.cvg=e.cvg||[{cd:rnd(.5)},{cd:rnd(.5)},{cd:rnd(.5)}];if(!e.isPlayer&&!e.cva)cvRearm(e);
  for(let i=0;i<3;i++){if(F[i]!=='weapons'&&F[i]!=='payload')continue;const S0=cvSock(e,i);if(!S0)continue;if(F[i]==='weapons')cvGun(e,i,S0,e.cvg[i],dt);else cvPayload(e,i,S0,e.cvg[i],dt)}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(!NET.cl&&W){for(const e of W.ents)if(e.cls==='corvette')cvGunners(e,dt);if(W.player&&W.player.cls==='corvette'&&!W.ents.includes(W.player))cvGunners(W.player,dt)}}catch(err){if(!cvGunners.err++)console.error(err)}return r},'565_cvmods');}
cvGunners.err=0;
// Hold Fire
function cvHoldToggle(){const P=S&&S.player;if(!P||P.cls!=='corvette'||P.docked)return false;P.cvHold=!P.cvHold;flash(P.cvHold?'Hold fire: your gunners hold every shot and launch.':'Gunners free to fire.');SFX.beep(P.cvHold?220:440);return true}
// (the key, 8 by default, is bound in 568_cvconsole.js with the console's 9)

// ---- Smuggling Bay: 30 t of hold whose contraband beats about 70% of scans (121_smuggling.js reads hideCap and hideGrade)
function cvSmug(P){return!!P&&P.cls==='corvette'&&cvFit(P.cvm).includes('smuggling')}
{const o=hideCap;hideCap=function(P){return o.apply(this,arguments)+(cvSmug(P)?CVM.smug:0)}}
{const o=hideGrade;hideGrade=function(P){return cvSmug(P)?99:o.apply(this,arguments)}}
// sold only at Scrapheart Haven and the black markets: the powers and freeports don't build it, docks other than the Haven won't fabricate it
{const o=cvStockTick;cvStockTick=function(){const r0=Math.random,keys=CV_KEYS.slice();try{const i=CV_KEYS.indexOf('smuggling');if(i>=0)CV_KEYS.splice(i,1);return o.apply(this,arguments)}finally{CV_KEYS.length=0;CV_KEYS.push(...keys)}}}
{DOCK_ACT.on(["make"],o=>function(act,arg){if(act==='make'&&String(arg).split(':')[0]==='cv_smuggling'){const c=dockCtx();if(!c||!(c.haven||c.lair)){dockErr='Smuggling Bays are built only by the Unbound: buy one at Scrapheart Haven or from a black market (Jobs → Black market).';return}}return o.apply(this,arguments)},'565_cvmods');}
// the Unbound build them from their own stores (mass conserved) and sell them where they deal: the Haven's Fence and the black
// market's back room at a station (Jobs → Black market). The credits go to the Unbound.
function cvSmugPrice(){return Math.round(baseValue('cv_smuggling')*1.6/10)*10}
function cvHavenTick(){if(!S||NET.cl||(S.T||0)<300||Math.random()>.05)return;const st=S.econ.stock.pirate;if(st&&!((st.cv_smuggling||0)>=2))craftAbstract(st,'cv_smuggling',1,2)}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{cvHavenTick()}catch(err){}return r},'565_cvmods');}
function cvSmugHtml(c,P){const n=(S.econ.stock.pirate||{}).cv_smuggling||0,pr=cvSmugPrice();
  return`<div class="cvsmug" style="margin:12px 0;padding:10px 12px;border:1px dashed var(--line,#444);border-radius:8px"><b>Smuggling Bay</b> <span class="note" style="margin:0">a corvette module: 30 t of hold that slips most customs scans · ${fmt(pr)} cr · ${n} on hand</span> <button class="btn sm" data-act="cvsmug" ${n>0&&P.credits>=pr?'':'disabled'}>Buy 1</button></div>`}
{const o=jbBmHtml;jbBmHtml=function(c,P,srcs){return cvSmugHtml(c,P)+o.apply(this,arguments)}}
{const o=unbFenceHtml;unbFenceHtml=function(c,P,srcs){return cvSmugHtml(c,P)+o.apply(this,arguments)}}
{DOCK_ACT.on(["cvsmug"],o=>function(act,arg){if(act==='cvsmug'&&S&&S.player){const P=S.player,c=dockCtx(),st=S.econ.stock.pirate,pr=cvSmugPrice();if(!c||!c.storage){dockErr='Nowhere to put it here.';return}
    if(!st||!(st.cv_smuggling>0)){dockErr='None on hand.';return}if(P.credits<pr){dockErr=`It costs ${fmt(pr)} cr.`;return}transfer('player','pirate',pr);inv.take(st,'cv_smuggling',1);inv.add(c.storage,'cv_smuggling',1);dockErr=`✓ Smuggling Bay bought for ${fmt(pr)} cr. It's in your ${c.storageName.toLowerCase()}.`;return}return o.apply(this,arguments)},'565_cvmods');}

// ---- Engine Booster: the gate countdown 30% quicker
{const o=unbGateHold;unbGateHold=function(){const v=o.apply(this,arguments),P=S&&S.player;return P&&P.cls==='corvette'&&cvFit(P.cvm).includes('booster')?v*CVM.gate:v}}
