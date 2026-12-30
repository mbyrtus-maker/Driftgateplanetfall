//@src persist/2129_creepsweep.js
// ==== The powers clear Brood creep from the worlds they hold (Matt, 30 Dec 2026: "Yes fix the powers destroying creep"; persistent test
// copy only)
// Creep wrecks every gas rig it touches and withers only once all its nests are burned, and only pilots ever burned nests. In Matt's
// galaxy creep lay over every Solvene well the powers held, so about 410 rigs were built and lost in two days, nobody made Med Supplies,
// and every colony shrank. Now:
//  - Creep sweeps: a power sends a wing of three warships from its nearest station to a world it holds that has creep on it. The wing is
//    a tracked party like any raid (S.raids, with .sweep): its kit is paid from the power's stores, it flies the lanes hop by hop, fights
//    whatever hostile garrison is there, burns the nests one after another, holds until the creep has withered, and flies home with
//    what is left. At most CSW.max sweeps out per power, one per world; gas giants first, then worlds with a colony of its own.
//  - Out of sight a full wing burns a nest every CSW.nestT seconds (fewer ships take longer), and a nest's acid costs a ship now and then
//    (CSW.toll). In an open system they are real ships: they go down through the planet's gate and shoot the nests, whose acid and calls
//    for help (1595_nestdef.js) work on them as on a pilot.
//  - No rigs into creep: a power neither plans, posts a job for, nor sets down a rig on a well or deposit the creep covers. A kit already on
//    its way comes home. A Rig Build job a pilot has taken is left alone.
//  - The company overseer posts a supply job only when some market that deals with the company has the good (it used to post Med
//    Supplies every ten minutes, each one failing with "no market has it").
//  - A pilot's own worlds (Matt's galaxy, 30 Dec 2026: the powers' sweeps stopped at Umbral Deep and Ashen Expanse once he held them): a
//    base of theirs with fighters in its hangar sends three of them (CSW.own) to creep on a world that pilot holds or has a colony on,
//    with the same rules. The wing is the hangar's own fighters (R.hg), so nothing is built for it; a base sends its wing to its own
//    world with three in the bays, and to another world only with CSW.spare left at home. What comes back goes back in the bays.
// Goods move only as ships' loads, so the ledger stays exact.
const CSW={max:2,every:60,nestT:60,toll:.03,stay:3600,cool:600,near:1800,reach:900,min:.0001,own:3,spare:2,reachOwn:6};
function cswOn(){return !!S&&S.glen==='persist'&&!NET.cl&&!S.training}
function cswNeeds(f,sid){const w=S.pw&&S.pw[sid];return !!(w&&w.creep>CSW.min&&w.cs&&PLANETS[sid]&&DEF[sid]&&sectorOwner(sid)===f)}
// whose sweep it is: a power, or the pilot whose hangar sent it (r.pid)
function cswMine(pid,sid){const R=S.stations[sid],c=coOf(sid);return !!((R&&R.owner==='player'&&(R.pid||'me')===pid)||(c&&c.owner==='player'&&(c.pid||'me')===pid))}
function cswStill(r){const sid=r.sweep;if(!r.pid)return cswNeeds(r.side,sid);const w=S.pw&&S.pw[sid];return !!(w&&w.creep>CSW.min&&w.cs)&&cswMine(r.pid,sid)}
function cswOf(f){return(S.raids||[]).filter(r=>r.sweep&&r.side===f)}
// ---- sending one
function cswSend(f){const out=cswOf(f);if(out.length>=CSW.max)return null;const cd=S.cswCd=S.cswCd||{},L=[];
  for(const sid in PLANETS){if(!cswNeeds(f,sid)||cd[sid]>S.T||(S.raids||[]).some(r=>r.sweep===sid))continue;const c=coOf(sid);L.push({sid,p:pfGas(sid)?0:c&&c.owner===f?1:2})}
  if(!L.length)return null;const src=raidSources(f);if(!src.length)return null;
  for(const t of L){t.src=src.slice().sort((a,b)=>HOP[a.sid][t.sid]-HOP[b.sid][t.sid])[0];t.h=HOP[t.src.sid][t.sid]}
  L.sort((a,b)=>a.p-b.p||a.h-b.h);const t=L[0],kit=raidShips(f,t.src.srcs);if(!kit)return null;
  // .ret keeps it out of the count of raiders a side may have out, .sweep is set before it can appear in an open system
  CSW_NEW=t.sid;try{return raidSend(f,{src:t.src,tgt:null,dep:null,c:t.sid},kit)}finally{CSW_NEW=null}}
let CSW_NEW=null,CSW_PID=null;
// a pilot's: three fighters out of a hangar, their loads as the wing's kit
function cswSendOwn(pid){if(cswOf('player').filter(r=>r.pid===pid).length>=CSW.max)return null;const cd=S.cswCd=S.cswCd||{};let best=null;
  for(const sid in PLANETS){const w=S.pw&&S.pw[sid];if(!(w&&w.creep>CSW.min&&w.cs)||!cswMine(pid,sid)||cd[sid]>S.T||(S.raids||[]).some(r=>r.sweep===sid))continue;
    for(const id in S.stations){const R=S.stations[id];if(R.owner!=='player'||(R.pid||'me')!==pid||(R.hitT&&S.T-R.hitT<300))continue;const h=(HOP[id]||{})[sid];if(h==null||h>CSW.reachOwn||!trPath(id,sid))continue;
      if((R.hg||[]).length<CSW.own+(id===sid?0:CSW.spare))continue;const v=(pfGas(sid)?0:100)+h;if(!best||v<best.v)best={v,sid,R,id}}}
  if(!best)return null;const F=best.R.hg.splice(0,CSW.own),need={},ships=F.map(x=>({cls:x.cls,tier:x.tier,ld:{...x.load}}));for(const x of F)inv.addAll(need,x.load);
  CSW_NEW=best.sid;CSW_PID=pid;try{const r=raidSend('player',{src:{sid:best.id,srcs:[{...need}],cap:null},tgt:null,dep:null,c:best.sid},{ships,need});
    keyFeed(pid,`${best.R.name} sent three fighters to burn the Brood nests on ${PLANETS[best.sid].name}.`,'info');return r}finally{CSW_NEW=null;CSW_PID=null}}
// it flies home to the base that sent it, or the pilot's nearest if that is gone; into the bays, or the store when they are full
function cswBase(r){const ok=id=>{const R=S.stations[id];return R&&R.owner==='player'&&(R.pid||'me')===r.pid};if(ok(r.src))return r.src;return Object.keys(S.stations).filter(id=>ok(id)&&HOP[r.sector][id]!=null).sort((a,b)=>HOP[r.sector][a]-HOP[r.sector][b])[0]||null}
{const o=raidUnload;raidUnload=function(r){if(!r||!r.pid||r.side!=='player')return o.apply(this,arguments);const R=S.stations[r.sector];
  if(!(R&&R.owner==='player')){toDebris(S.sectors[r.sector],r.kit);r.kit={}}else{R.hg=R.hg||[];for(const sh of r.ships){const ld={};for(const k in sh.ld){const m=Math.min(sh.ld[k],r.kit[k]||0);if(m>0)ld[k]=inv.take(r.kit,k,m)}
    if(R.hg.length<hgCap(R))R.hg.push({cls:sh.cls,tier:sh.tier,load:ld});else inv.addAll(storeOf(R),ld)}inv.addAll(storeOf(R),r.kit);r.kit={}}
  if(R&&R.owner==='player')inv.addAll(storeOf(R),r.loot||{});else toDebris(S.sectors[r.sector],r.loot||{});r.loot={};S.raids.splice(S.raids.indexOf(r),1)}}
{const o=raidWho;raidWho=function(side){return side==='player'?'company':o.apply(this,arguments)}}
function cswTag(r){if(CSW_NEW&&r&&!r.sweep&&r.dest===CSW_NEW&&r.state==='out'){r.sweep=CSW_NEW;r.ret=true;if(CSW_PID)r.pid=CSW_PID}}
{const o=raidSpawn;raidSpawn=function(r){cswTag(r);const x=o.apply(this,arguments);if(r&&r.pid&&r.side==='player'&&W){const P=lairOwner({pid:r.pid}),f=P&&FACTIONS[P.faction]?P.faction:'halcyon';for(const e of W.ents)if(e.raidR===r.id){e.fac=f;e.owner=r.pid}}return x}}
{const o=raidArrive;raidArrive=function(r){cswTag(r);if(r&&r.sweep&&r.state!=='home'){r.state='wait';r.until=1e12;return}return o.apply(this,arguments)}}
{const o=raidSend;raidSend=function(){const r=o.apply(this,arguments);cswTag(r);return r}}
{const o=raidStillOn;raidStillOn=function(r){if(r&&r.sweep)return true;return o.apply(this,arguments)}}
{const o=raidHome;raidHome=function(r){if(r&&r.sweep){(S.cswCd=S.cswCd||{})[r.sweep]=S.T+CSW.cool;r.sweep=null}
  if(r&&r.pid&&r.side==='player'){const to=cswBase(r);r.state='home';r.tgt=null;r.dep=null;r.dest=to||r.sector;r.path=to?trPath(r.sector,to):[r.sector];r.leg=0;r.next=Math.max(r.next,S.T+RAID.hop*.5);return}
  return o.apply(this,arguments)}}
{const o=raidWipe;raidWipe=function(r){if(r&&r.sweep){(S.cswCd=S.cswCd||{})[r.sweep]=S.T+CSW.cool;if(r.pid)keyFeed(r.pid,`⚠ The fighters you sent against the Brood nests on ${PLANETS[r.sweep].name} were lost.`,'bad')}return o.apply(this,arguments)}}
// ---- at work
// one nest burned, as a shot burns it (1592_nesttgt.js)
function cswBurn(sid){const w=S.pw[sid],n=crpNests(sid,w)[0];if(!n)return false;w.nh=w.nh||{};w.nk=w.nk||{};w.nh[n.i]=CRP.nestHp;w.nk[n.i]=S.T+1800;w.creep=Math.max(0,w.creep-CRP.nestK);return true}
function cswTick(){if(!cswOn())return;S.raids=S.raids||[];
  for(const r of S.raids.slice()){if(!r.sweep||!S.raids.includes(r)||r.state==='home')continue;const sid=r.sweep;
    if(!cswStill(r)){const w=S.pw&&S.pw[sid];if(w&&!(w.creep>CSW.min)&&r.sector===sid){if(r.pid)keyFeed(r.pid,`✔ Your fighters cleared the Brood creep from ${PLANETS[sid].name}. They are flying home.`,'good');else if(sectorOwner(sid)===r.side)allFeed(`✔ ${FACTIONS[r.side].name} cleared the Brood creep from ${PLANETS[sid].name}.`,'news')}raidHome(r);continue}
    if(r.sector!==sid)continue;if(r.swT==null)r.swT=S.T;if(S.T-r.swT>CSW.stay){raidHome(r);continue}
    if(r.live||WORLDS[sid]||r.state!=='wait')continue;
    // a hostile garrison comes first, by the measured fight (raidVsDefense)
    if(!(r.skT>S.T)&&prwGarN(sid,r.side)){r.skT=S.T+60;if(!raidVsDefense(r,sid,raidDefense(r,sid,null,null)))continue}
    r.swA=(r.swA||0)+10*r.ships.length/3;if(!crpNests(sid,S.pw[sid]).length){r.swA=0;continue}
    if(r.swA<CSW.nestT)continue;r.swA-=CSW.nestT;cswBurn(sid);
    if(Math.random()<CSW.toll){const n=Math.floor(Math.random()*r.ships.length);cswLose(r,n,sid);if(!r.ships.length){raidWipe(r,sid,null);continue}if(r.ships.length<2)raidHome(r)}}
  if(S.T<300||S.T<(S.cswT||0))return;S.cswT=S.T+CSW.every;for(const f of FAC_IDS)cswSend(f);const own=new Set();for(const id in S.stations){const R=S.stations[id];if(R.owner==='player'&&(R.hg||[]).length>=CSW.own)own.add(R.pid||'me')}for(const k of own)cswSendOwn(k)}
function cswLose(r,i,sid){const sh=r.ships.splice(i,1)[0],ld={};if(!sh)return;for(const k in sh.ld){const m=Math.min(sh.ld[k],r.kit[k]||0);if(m>0)ld[k]=inv.take(r.kit,k,m)}toDebris(S.sectors[sid],ld)}
{const o=raidsTick;raidsTick=function(){try{cswTick()}catch(e){console.error(e)}return o.apply(this,arguments)}}
// ---- in an open system: down through the planet's gate, nest by nest
function cswRec(e){if(!e||!e.raidR||e.role!=='raider')return null;const r=raidOf(e.raidR);return r&&r.sweep&&r.sweep===W.sid&&r.state!=='home'?r:null}
// where the wing starts when a system opens round it, and what its leader heads for
{const o=raidGoal;raidGoal=function(r){if(r&&r.sweep&&r.sweep===W.sid&&r.state!=='home'){const n=ntList(W.sid)[0],w=S.pw[W.sid];return{hold:n?{x:n.x,y:n.y+500,z:n.z}:{x:w.cs.x,y:PF.Y+1500,z:w.cs.z},R:0}}return o.apply(this,arguments)}}
function cswThink(e,r,dt){const ai=e.ai;ai.t-=dt;e.life+=dt;e.mining=null;e.boosting=false;e.swpN=1;
  // a hostile ship close by, or one that hit it, comes first
  const t=ai.tgt;if(t&&t.type==='ship'&&t.alive&&W.ents.includes(t)&&d3(t,e)<CSW.near&&pfIn(t)===pfIn(e)&&hostE(e.side,t)){fight(e,t,dt);if(pfIn(e))ndfPull(e,dt);return}
  if(ai.t<=0){ai.t=.5+rnd(.4);const h=findHostile(e,CSW.near);ai.tgt=h&&pfIn(h)===pfIn(e)?h:null}else if(t)ai.tgt=null;
  const L=ntList(W.sid);let n=L.find(x=>x.i===ai.swN);if(!n){const mates=W.ents.filter(m=>m!==e&&m.alive&&m.raidR===e.raidR).map(m=>m.ai.swN);
    n=L.filter(x=>!mates.includes(x.i)).sort((a,b)=>d3(a,e)-d3(b,e))[0]||L.sort((a,b)=>d3(a,e)-d3(b,e))[0];ai.swN=n?n.i:null}
  const cs=S.pw[W.sid].cs,P=n||{x:cs.x+(e.slot||0)*150,y:PF.Y+1500,z:cs.z};
  if(!n||!pfIn(e)||d3(P,e)>CSW.reach){const up=n&&pfIn(e)?320:0;steer(e,P.x,P.y+up,P.z,dt,!n,1.2);const v=hyp(e.vx,e.vy,e.vz);if(v>5)faceDir(e,e.vx,e.vy,e.vz,dt);e.thrusting=true}
  else{ // a strafing pass over the nest: nose down on it, held above the ground
    fight(e,n,dt)}
  if(pfIn(e))ndfPull(e,dt)}
{const o=npcThink;npcThink=function(e,dt){try{if(e&&e.raidR&&!NET.cl&&W&&PLANETS[W.sid]&&!jamDark(e)){const r=cswRec(e);if(r){cswThink(e,r,dt);return}e.swpN=0}}catch(err){console.error(err)}return o.apply(this,arguments)}}
// its lasers and rounds burn a nest as a pilot's do
{const o=nlPilot;nlPilot=function(e){if(e&&e.swpN&&W&&PLANETS[W.sid]&&pfIn(e))return true;return o.apply(this,arguments)}}
{const o=shotsUpdate;shotsUpdate=function(dt){try{if(cswOn()&&W&&W.shots&&W.shots.length&&PLANETS[W.sid]&&W.shots.some(b=>b.src&&b.src.swpN)){const L=ntList(W.sid);
  if(L.length)for(let i=W.shots.length-1;i>=0;i--){const b=W.shots[i];if(!(b.src&&b.src.swpN)||!(b.y<PF.Y/2))continue;const n=L.find(x=>pwSeg(b,dt,x.x,x.y-2,x.z,40));if(n&&ntLive(n)){W.shots.splice(i,1);ntBurn(n,b.dmg||0,b.src)}}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the nests spit at a sweep's ships, and call for help against them, as against a pilot's
{const o=ndfPilots;ndfPilots=function(){const L=o.apply(this,arguments);try{for(const e of W.ents)if(e&&e.type==='ship'&&e.alive&&e.swpN&&!e.rp&&pfIn(e))L.push(e)}catch(e){}return L}}
// ---- no rigs into creep: while a power plans, a site under creep counts as taken
function cswCrept(sid,s){const w=S.pw&&S.pw[sid];return !!(w&&w.creep>0&&w.cs&&crpIn(w,s.x,s.z))}
function cswHide(fn){if(!cswOn())return fn();const hid=[];
  for(const sid in S.pw||{}){if(!(S.pw[sid].creep>0)||!PLANETS[sid])continue;for(const s of prSites(sid))if(!s.rig&&cswCrept(sid,s)&&!gjAll().some(j=>j.k==='rig'&&j.taker&&j.sid===sid&&j.i===s.i)){s.rig='creep';hid.push(s)}}
  try{return fn()}finally{for(const s of hid)if(s.rig==='creep')s.rig=null}}
{const o=prAiTick;prAiTick=function(){return cswHide(()=>o.apply(this,arguments))}}
{const o=gjTick;gjTick=function(){if(S&&S.T<(S.gjT||0))return;return cswHide(()=>o.apply(this,arguments))}}
{const o=haulArrive;haulArrive=function(t){if(t&&t.rbuild&&FAC_IDS.includes(t.side))return cswHide(()=>o.apply(this,arguments));return o.apply(this,arguments)}}
// ---- the overseer posts no supply job that no market can fill
let CSW_OV=0;
{const o=ovTick;ovTick=function(){CSW_OV++;try{return o.apply(this,arguments)}finally{CSW_OV--}}}
{const o=pjPost;pjPost=function(P,arg){if(CSW_OV&&S.glen==='persist'){const[sid,kind,item]=String(arg).split(':'),R=S.stations[sid];
  if(kind==='supply'&&R&&!pjSrc(R,item,'supply',P)){const A=P.ov,k=sid+':'+item;if(A&&ITEMS[item]){const M=A.noMk=A.noMk||{};if(!M[k]){M[k]=S.T;ovLog(P,`${R.name} needs ${ITEMS[item].name}, but no market has any. I'll post a job once one does.`,'warn')}}return''}
  if(P.ov&&P.ov.noMk)delete P.ov.noMk[sid+':'+item]}return o.apply(this,arguments)}}
