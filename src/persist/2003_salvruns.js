//@src persist/2003_salvruns.js
// ============================================================ Salvage ships flown by the powers and by your crews (Matt, 23 Dec 2026; persistent galaxy only)
// "Powers build their own Salvage ships and send them; AI miners stop working wrecks" and "companies can hire crews for all three".
// See PLANETFALL_DESIGN.md, "Economy ships in the game: salvage".
//  - A power keeps up to SVR.n Salvage ships at its home station, each built from its own warehouse (HULL_COST.salvor) when there is
//    a wreck to work and stock to spare. One goes to each wreck within SVR.hops jumps that isn't in an enemy's system, but only
//    once the wreck is SVR.grace old and no pilot is on it: pilots have first go.
//  - A hired crew in a Salvage ship on salvage (its Haul order) does the same from your base, at once, and brings it to your store.
//  - The ship is real all the way: it flies the lanes gate to gate, shows in any open system on its way, cuts at a pilot's rate
//    in view and out of view, carries what it cut, unloads at its own store and goes back for the rest. Shot down, it spills
//    its hold and its hull (S.svRuns; counted in the ledger).
const SVR={n:2,hops:5,crewHops:4,grace:300,every:30,hop:45,keep:3,min:12,quiet:60};
CREW_HULLS.push('salvor');DEP.haul.salvor=ECX.k.salvor.hold;
function svRuns(){return S.svRuns=S.svRuns||[]}
function svRunOf(id){return svRuns().find(r=>String(r.id)===String(id))||null}
function svWreck(r){const s=S.sectors[r.wsid];return s&&(s.wrecks||[]).find(w=>w.id===r.wid&&w.pts.some(p=>oreTotal(p)>0))||null}
// the best wreck to go to from `home`: the nearest worth the trip that no ship of ours is on
function svrFind(own,home,max,grace){let b=null,bh=99;for(const sid in S.sectors){const h=HOP[home]&&HOP[home][sid];if(h==null||h>max||h>=bh)continue;
    if(FAC_IDS.includes(own)){const o=sectorOwner(sid);if(o&&o!==own&&(o==='brood'||hostile(own,o)))continue}
    for(const w of S.sectors[sid].wrecks||[]){if(w.train||w.until-S.T<SVR.hop*h+60||S.T-w.born<grace||w.svT&&S.T-w.svT<SVR.quiet)continue;let m=0;for(const p of w.pts)m+=invMass(p.ore);if(m<SVR.min)continue;
      if(svRuns().some(r=>r.wid===w.id&&r.own===own))continue;b={w,sid};bh=h;break}}return b}
function svrHomeStore(r){if(r.depot){const R=S.stations[r.depot];return R&&R.owner==='player'?R.stock:null}const R=S.stations[r.home];return R&&R.owner===r.f?storeOf(R):S.econ.stock[r.f]||null}
function svrSpawnAt(r,arrive){if(WORLDS[r.sector])inW(WORLDS[r.sector],()=>svrSpawn(r,arrive))}
function svrGo(r,F){r.wid=F.w.id;r.wsid=F.sid;r.path=trPath(r.home,F.sid);r.leg=0;r.sector=r.home;r.state='go';r.next=S.T+SVR.hop*.5;r.w0=S.T;svrSpawnAt(r,false)}
function svrBack(r){r.path=trPath(r.sector,r.home);r.leg=0;r.state='back';r.next=S.T+SVR.hop*.5}
// a run ends: the crew is free again, a power's ship is docked with its kit
function svrDock(r){const st=svrHomeStore(r);if(st)inv.addAll(st,r.load);else toDebris(S.sectors[r.sector],r.load);r.load={};r.state='dock';r.sector=r.home;r.wid=null;
  if(r.crew){const R=S.stations[r.depot],c=R&&(R.crew||[]).find(x=>x.id===r.crew);if(c){c.run=null;c.svw=0}svrDrop(r)}}
function svrDrop(r){const i=svRuns().indexOf(r);if(i>=0)svRuns().splice(i,1)}
function svrLost(r){toDebris(S.sectors[r.sector],r.load);toDebris(S.sectors[r.sector],r.kit||{});r.load={};r.kit={};svrDrop(r)}
// is this run's ship really in an open system?
function svrEnt(r){for(const k in WORLDS)for(const e of WORLDS[k].ents)if(e.svRun===r.id&&e.alive)return e;return null}
function svrTick(){const T=S.T;
  // the powers: build and send
  if(T>=(S.svT||0)){S.svT=T+SVR.every;for(const f of FAC_IDS){const st=S.econ.stock[f],home=FAC_HOME(f),R=S.stations[home];if(!st||!R||R.owner!==f)continue;const F=svrFind(f,home,SVR.hops,SVR.grace);if(!F)continue;const mine=svRuns().filter(r=>r.f===f&&!r.crew);let r=mine.find(x=>x.state==='dock');
      if(!r){if(mine.length>=SVR.n)continue;const c=HULL_COST.salvor;if(Object.keys(c).some(k=>(st[k]||0)<c[k]*SVR.keep))continue;takeFrom(c,[st]);r={id:S.nextId++,own:f,f,cls:'salvor',home,kit:{...c},load:{},state:'dock',sector:home,path:[home],leg:0};svRuns().push(r)}
      r.home=home;svrGo(r,F)}}
  for(const r of svRuns().slice()){if(r.live){if(svrEnt(r))continue;r.live=false;
      // a galaxy loaded with the ship out: its hull went into the hold with the rest, so take it back out
      if(!r.crew&&!Object.keys(r.kit||{}).length&&haveIn(HULL_COST[r.cls],[r.load])){takeFrom(HULL_COST[r.cls],[r.load]);r.kit={...HULL_COST[r.cls]}}
      if(r.state!=='dock'&&WORLDS[r.sector]){svrSpawnAt(r,false);continue}}
    if(r.crew){const R=S.stations[r.depot];if(!R||!(R.crew||[]).some(c=>c.id===r.crew)){svrLost(r);continue}}
    if(r.state==='dock'){if(r.crew||!S.stations[r.home]||S.stations[r.home].owner!==r.f)svrLost(r);continue}
    if(r.state==='work'){const w=svWreck(r);if(!w){svrBack(r);continue}const s=S.sectors[r.wsid];w.until=Math.max(w.until,T+SVG.keep);w.svA=T;
      r.acc=(r.acc||0)+SVG.ship.rate*10;const cap=ECX.k.salvor.hold;let full=false;
      for(let g=0;g<200;g++){const p=w.pts.find(q=>oreTotal(q)>0);if(!p)break;const k=mainOre(p),m=mass(k);if(invMass(r.load)+m>cap){full=true;break}if(m>r.acc)break;r.acc-=m;inv.take(p.ore,k,1);inv.add(r.load,k,1);p.last=oreTotal(p)}
      w.pts=w.pts.filter(q=>oreTotal(q)>0);if(!w.pts.length){wreckGone(s,w,'empty');svrBack(r)}else if(full)svrBack(r);continue}
    if(T<r.next)continue;
    if(r.leg<r.path.length-1){r.leg++;r.sector=r.path[r.leg];r.next=T+SVR.hop;svrSpawnAt(r,true);if(r.live)continue}
    if(r.leg>=r.path.length-1&&T>=r.next-SVR.hop*.5){if(r.state==='go'){r.state='work';r.acc=0}else{const home=r.home,left=svWreck(r);svrDock(r);if(left&&!r.crew&&left.until-T>120)svrGo(r,{w:left,sid:r.wsid})}}}}
{TICK_H.on(null,o=>function(){const x=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training&&!S.unb)svrTick()}catch(e){console.error(e)}return x},'2003_salvruns');}
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L.Stations;for(const x of S.svRuns||[])for(const o2 of[x.kit,x.load]){const v=invVec(o2||{});for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}}catch(e){}return r},'2003_salvruns');}
// your crew: Haul on a Salvage ship means salvage. It leaves for a wreck when there is one, and waits at the base when there isn't
{const o=crewHaulStart;crewHaulStart=function(R,c,O){if(!c||c.cls!=='salvor')return o.apply(this,arguments);const own=R.pid||'me',F=svrFind(own,R.sid,SVR.crewHops,0);if(!F)return null;
  const r={id:S.nextId++,own,f:'player',pid:own,crew:c.id,name:c.name,depot:R.sid,cls:'salvor',home:R.sid,kit:{},load:{},state:'dock',sector:R.sid,path:[R.sid],leg:0};svRuns().push(r);c.run=r.id;svrGo(r,F);keyFeed(own,`${c.name} leaves ${R.name} for the ${F.w.name} wreck in ${DEF[F.sid].name}.`,'info');return r}}
{const o=crewHire;crewHire=function(R,P,cls){const n=(R.crew||[]).length,m=o.apply(this,arguments);if(cls==='salvor'&&(R.crew||[]).length>n)R.crew[R.crew.length-1].job='haul';return m}}

// ---- in an open system: the ship itself
function svrSpawn(r,arrive){if(r.live||!W)return;const O=r.crew||r.prize?lairOwner({pid:r.pid||'me'})||S.player:null,f=O?O.faction||'halcyon':r.f,e=makeNPC('hauler',f,r.cls,1,r.kit||{},`svr:${r.id}`);if(O){e.side='player';e.pname=r.name}
  e.svRun=r.id;e.cargo=r.load||{};if(r.hull>0)e.hull=Math.min(e.st.hull,r.hull);r.kit={};r.load={};r.live=true;const gs=GATES[W.sid]||[],prev=r.path[r.leg-1],gin=gs.find(g=>g.to===prev),SE=W.stationEnt,w=r.state==='work'?svWreck(r):null;
  if(w){const o=rdir(.5);e.x=w.x+o.x*(w.R+220);e.y=w.y+o.y*(w.R+220);e.z=w.z+o.z*(w.R+220)}
  else if(arrive&&gin){e.x=gin.x*.93;e.y=gin.y*.93;e.z=gin.z*.93;fxWarp(e,O?PLAYER_COL:sideCol(f))}
  else if(SE&&r.leg===0){const o=rdir(1),k=(SE.r||150)+260;e.x=SE.x+o.x*k;e.y=SE.y+o.y*k*.4;e.z=SE.z+o.z*k}else{const g=pick(gs);if(g){e.x=g.x*.9;e.y=g.y*.9;e.z=g.z*.9}}
  if(w)faceInstant(e,w.x-e.x,w.y-e.y,w.z-e.z);else faceInstant(e,-e.x,-e.y,-e.z);W.ents.push(e);return e}
function svrThink(e,r,dt){const s=S.sectors[W.sid];e.ai.t-=dt;e.life+=dt;e.mining=null;e.thrusting=false;e.boosting=W.t-e.lastHit<4;
  if(r.state!=='work'&&r.leg<r.path.length-1){const g=W.ents.find(x=>x.type==='gate'&&x.to===r.path[r.leg+1]);if(g){npcGateJump(e,g,dt,.9);return}}
  if(r.state==='go'){r.state='work'}
  if(r.state==='work'){const w=svWreck(r);if(!w||e.st.cargo-invMass(e.cargo)<4){svrBack(r);return}w.svA=S.T;let p=e.ai.svp;if(!p||!w.pts.includes(p)||oreTotal(p)<=0){p=e.ai.svp=w.pts.filter(q=>oreTotal(q)>0).sort((a,b)=>d3(a,e)-d3(b,e))[0];if(!p)return}
    const d=d3(p,e);if(d>w.R*.5+230){steer(e,p.x,p.y,p.z,dt,true,1);faceTo(e,p,dt);return}brake(e,dt);if(faceTo(e,p,dt)<.4){const t=w.svT;svCut(e,e,p,dt,s);w.svT=t}return}
  const SE=W.stationEnt;if(SE&&W.sid===r.home){const d=steer(e,SE.x,SE.y,SE.z,dt,true,.9);faceTo(e,SE,dt);if(d<(SE.r||150)+140){r.arrived=true;despawn(e)}return}r.arrived=true;despawn(e)}
{const o=npcThink;npcThink=function(e,dt){if(e&&e.svRun&&!NET.cl){const r=svRunOf(e.svRun);if(!r){e.svRun=null;e.role='leave';return o.apply(this,arguments)}svrThink(e,r,dt);return}return o.apply(this,arguments)}}
{const o=returnHome;returnHome=function(e){const r=e&&e.svRun?svRunOf(e.svRun):null;if(!r)return o.apply(this,arguments);r.kit=r.crew?{}:e.load;r.load=r.load||{};if(r.crew)inv.addAll(r.load,e.load);inv.addAll(r.load,e.cargo);e.load={};e.cargo={};r.live=false;e.svRun=null;if(r.prize)r.hull=e.hull;
  if(r.arrived){r.arrived=false;const left=svWreck(r);svrDock(r);if(left&&!r.crew&&left.until-S.T>120)svrGo(r,{w:left,sid:r.wsid})}
  else if(e.gj&&r.leg<r.path.length-1){r.leg++;r.sector=r.path[r.leg];r.next=S.T+SVR.hop;svrSpawnAt(r,true)}}}
{const o=killShip;killShip=function(e){const r=e&&e.svRun?svRunOf(e.svRun):null,x=o.apply(this,arguments);if(r&&!e.alive){svrDrop(r);if(r.crew){const R=S.stations[r.depot],c=R&&(R.crew||[]).find(y=>y.id===r.crew);if(c)R.crew=R.crew.filter(y=>y!==c);keyFeed(r.pid,`✕ ${r.name}'s Salvage ship was shot down in ${DEF[W.sid].name}: the crew is lost.`,'bad')}}return x}}
{const o=holderIn;holderIn=function(st,path){if(typeof path==='string'&&path.startsWith('svr:')){const r=(st.svRuns||[]).find(x=>String(x.id)===path.split(':')[1]);if(r)return r.load=r.load||{}}return o.apply(this,arguments)}}
{const o=openWorld;openWorld=function(sid){const w=o.apply(this,arguments);try{if(!NET.cl&&S)inW(w,()=>{for(const r of svRuns())if(r.sector===sid&&r.state!=='dock'&&!r.live)svrSpawn(r,false)})}catch(e){console.error(e)}return w}}
{const o=shipLabel;shipLabel=function(e){if(e&&e.cls==='salvor'&&!e.isPlayer&&!e.rp&&e.role==='hauler'&&FACTIONS[e.fac])return e.side==='player'?`${e.pname||'Crew'} · Salvage ship`:`${hullName(e.fac,'salvor')} · Salvage ship`;return o.apply(this,arguments)}}
// ---- the Company screen's words for such a crew
{const o=renderCompany;renderCompany=function(){const r=o.apply(this,arguments);try{for(const b of document.querySelectorAll('#coBody [data-co="crewjob"]')){const[sid,id,j]=(b.dataset.arg||'').split(':');if(j!=='haul')continue;const R=S.stations[sid],c=R&&(R.crew||[]).find(x=>String(x.id)===id);if(c&&c.cls==='salvor')b.textContent='Salvage'}
  for(const b of document.querySelectorAll('#coBody [data-co="crewhire"]'))if(/:salvor$/.test(b.dataset.arg||'')){const m=b.parentElement&&b.parentElement.querySelector('.mass');if(m)m.textContent=m.textContent.replace('hauls','salvages wrecks')}}catch(e){}return r}}
