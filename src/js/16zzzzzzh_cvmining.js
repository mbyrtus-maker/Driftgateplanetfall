//@src 16zzzzzzh_cvmining.js
// ============================================================ the corvette's Mining Bay (29 Nov 2026)
// The user: "Add a mining module to the corvette: it deploys mining drones instead of guard drones that fan out and mine the
// targeted type of ore in the console. They use mining lasers, not charges."
//  - Mining Bay (cv_mining, 2 mass): four mining drones racked in the corvette's drone bay (the same drones a dock refills;
//    the Hangar Bay's guard drones are counted apart). They never launch as guard drones.
//  - The console's Mining tab: pick the ore (any, or one of the ores in this system's fields, with how much there is), then
//    Deploy. The drones fan out (each takes its own rock where it can) within CVMB.range of the corvette and cut the ore with
//    mining lasers, CVMB.rate a second each, into a 6 t hopper; full, they fly home and unload into your hold, then go back.
//    Recall brings them in: they unload and rack. A hostile ship near a drone sends it home. Your hold full, they wait by
//    the ship. Docking, jumping or leaving the corvette racks them with what they carry unloaded into the hold first.
//  - The ore is moved, never made: rock → drone hopper (a ship in this sector) → your hold, so the ledger stays exact.
//    A drone lost in a fight drops its hopper as any ship's cargo. Run by the host (or a single-player game).
// Rate (user, 29 Nov 2026: "slightly worse than dedicated ships", checked against blast mining): a miner's whole magazine,
// released 90% on point, every reload is about .30 units/s (Light), .49 (Medium), .69 (Heavy, to ~1.2 fully upgraded); the
// bay's four drones cut .15 each, .6 together, a little under the Heavy Miner once their flying is counted. One bay a ship.
const CVMB={per:4,rate:.15,hold:6,range:6000,flee:900,home:80};
function cvMineCap(P){return P&&P.cls==='corvette'?cvFit(P.cvm).filter(k=>k==='mining').length*CVMB.per:0}
function cvMiners(p){return((p&&p.drones)||[]).filter(d=>d.alive&&d.cvMine&&W.ents.includes(d))}
// drones in the bay kept for the Mining Bay: its capacity less the miners out
function cvMineRack(P){const p=W&&W.player,b=(P.bay&&P.bay.drone)||0;return Math.min(b,Math.max(0,cvMineCap(P)-cvMiners(p).length))}
// the Hangar's guard drones: only the guard share of the bay launches as guards; the Mining Bay's never do
{const o=launchPlayerDrones;launchPlayerDrones=function(){const P=S&&S.player;if(!P||P.cls!=='corvette'||!cvMineCap(P))return o.apply(this,arguments);
  const keep=cvMineRack(P);P.bay.drone=(P.bay.drone||0)-keep;let r;try{r=cvHas(P,'hangar')?o.apply(this,arguments):undefined}finally{P.bay.drone=(P.bay.drone||0)+keep}
  try{if(P.cvMineGo)cvMineLaunch(true)}catch(e){console.error(e)}return r}}
function cvMineLaunch(quiet){const P=S.player,p=W&&W.player;if(!p||P.cls!=='corvette'||P.docked||W.dead)return'';if(NET.cl)return'Mining drones are run by the host: ask the host to deploy them.';
  if(p.stealth)return'Launching drones would give you away: drop the cloak first.';
  p.drones=(p.drones||[]).filter(d=>d.alive&&W.ents.includes(d));const n=cvMineRack(P);if(!n)return cvMiners(p).length?'':'No mining drones in the bay: a dock refills it.';
  for(let i=0;i<n;i++){inv.take(P.bay,'drone',1);const d=makeNPC('drone','player','drone',1,{drone:1},'pbay');d.fac=P.faction;d.st=shipStats(P.faction,'drone',P.tiers.weapon);d.hull=d.st.hull;d.shield=d.st.sCap;
    d.wpn='laser';d.mom=p;d.cvMine=1;d.cargo={};d.mineAcc=0;d.ai.orb=i/n*TAU;d.ai.mst='out';const o=rdir();d.x=p.x+o.x*60;d.y=p.y+o.y*60;d.z=p.z+o.z*60;qCopy(d.q,p.q);d.vx=p.vx;d.vy=p.vy;d.vz=p.vz;p.drones.push(d);W.ents.push(d)}
  if(!quiet)fxSpark&&fxSpark(p,'#9fe0c8',4);return`${n} mining drone${n>1?'s':''} out${P.cvOre?` for ${ITEMS[P.cvOre].name}`:''}.`}
// unload a drone's hopper into the hold, as much as fits (counts what came in on P.cvMined)
function cvMineUnload(d){const P=S.player,p=W.player;let room=p.st.cargo-invMass(P.cargo),n=0;P.cvMined=P.cvMined||{};
  for(const k of Object.keys(d.cargo)){const m=mass(k);while((d.cargo[k]||0)>0&&room>=m-1e-9){d.cargo[k]--;inv.add(P.cargo,k,1);P.cvMined[k]=(P.cvMined[k]||0)+1;room-=m;n++}if(!d.cargo[k])delete d.cargo[k]}return n}
// racked (recall, docking, a jump): the hopper goes to the hold first; what doesn't fit drifts here as debris
{const o=despawn;despawn=function(e){try{if(e&&e.cvMine&&e.cargo&&Object.keys(e.cargo).length&&S.player&&W.player){cvMineUnload(e);const s=S.sectors[W.sid];for(const k in e.cargo){if(s&&s.debris&&k in s.debris)s.debris[k]+=e.cargo[k];else inv.add(S.player.cargo,k,e.cargo[k])}e.cargo={}}}catch(err){console.error(err)}return o.apply(this,arguments)}}
// the rock a drone works: one with the ore asked for, in reach of the corvette, the nearest not already taken by another drone
function cvMinePick(d,M,want,s){const taken=new Map();for(const x of cvMiners(M))if(x!==d&&x.ai.ast)taken.set(x.ai.ast,(taken.get(x.ai.ast)||0)+1);let best=null,bs=1e18;
  for(const a of s.ast){if(a.wpt||oreTotal(a)<=0)continue;if(want&&!(a.ore[want]>0))continue;const dm=d3(a,M);if(dm>CVMB.range)continue;const sc=d3(a,d)+(taken.get(a)||0)*2500;if(sc<bs){bs=sc;best=a}}return best}
function cvMinerThink(d,dt){const M=d.mom,ai=d.ai,P=S.player,s=S.sectors[W.sid];if(!M||!M.alive||!W.ents.includes(M)||!s){d.role='leave';d.mom=null;return}
  const want=P.cvOre||null,load=invMass(d.cargo),home=M.st.radius*1.25+CVMB.home;
  let threat=false;for(const o of W.ents)if(o.type==='ship'&&o.alive&&o.role!=='drone'&&hostE(d.side,o)&&d3(o,d)<CVMB.flee){threat=true;break}
  if(ai.ast&&(!s.ast.includes(ai.ast)||oreTotal(ai.ast)<=0||(want&&!(ai.ast.ore[want]>0))))ai.ast=null;
  if(!P.cvMineGo||threat||load>=CVMB.hold-1e-6||ai.mst==='home'){ai.mst=!P.cvMineGo||load>0||threat?'home':ai.mst;
    const dm=d3(d,M);if(dm>home){steer(d,M.x,M.y,M.z,dt,true,1.15);faceTo(d,M,dt);d.thrusting=true;ai.mst='home';return}
    if(load>0)cvMineUnload(d);if(!P.cvMineGo){despawn(d);M.drones=(M.drones||[]).filter(x=>x!==d);return}
    if(invMass(d.cargo)>0||threat){ai.mst='full';const a=ai.orb+W.t*.2;steer(d,M.x+Math.cos(a)*home,M.y+40,M.z+Math.sin(a)*home,dt,true);faceTo(d,M,dt);return}
    ai.mst='out'}
  if(!ai.ast||ai.t<=0){ai.t=2+rnd(1);const a=cvMinePick(d,M,want,s);if(a!==ai.ast)ai.ast=a}
  const a=ai.ast;if(!a){ai.mst='idle';const o=ai.orb+W.t*.2;steer(d,M.x+Math.cos(o)*home,M.y+40,M.z+Math.sin(o)*home,dt,true);faceTo(d,M,dt);return}
  const r=astR(a),da=d3(d,a);if(da>r+70){steer(d,a.x,a.y,a.z,dt,true);faceTo(d,a,dt);d.thrusting=true;ai.mst='out';return}
  brake(d,dt);ai.mst='mining';if(faceTo(d,a,dt)<.35){d.mining=a;d.mineAcc=(d.mineAcc||0)+CVMB.rate*dt;
    while(d.mineAcc>=1){d.mineAcc-=1;const k=want&&a.ore[want]>0?want:want?null:mainOre(a);if(!k||invMass(d.cargo)+mass(k)>CVMB.hold+1e-6)break;a.ore[k]--;if(!a.ore[k])delete a.ore[k];inv.add(d.cargo,k,1);
      if(oreTotal(a)<=0){removeAst(s,a);ai.ast=null;break}}}}
{const o=droneThink;droneThink=function(e,dt){if(e&&e.cvMine){if(NET.cl)return;cvMinerThink(e,dt);return}return o.apply(this,arguments)}}
// the guard drones' controller leaves the miners alone (the Hangar's drones follow drnCtl as before)
// ---- the console's Mining tab
function cvOreHere(){const s=S.sectors[W.sid],t={};for(const a of(s&&s.ast)||[]){if(a.wpt)continue;for(const k in a.ore)if(ORES.includes(k))t[k]=(t[k]||0)+a.ore[k]}return t}
function cvMineHtml(P,p){const M=cvMiners(p),st={mining:0,out:0,home:0,full:0,idle:0};for(const d of M)st[d.ai.mst||'out']=(st[d.ai.mst||'out']||0)+1;const ore=cvOreHere(),cap=cvMineCap(P);
  const hold=Math.round(invMass(P.cargo)),hc=Math.round(p.st.cargo),car=M.reduce((a,d)=>a+invMass(d.cargo),0);
  let h=`<div class="kv"><span>Ore</span><b>${P.cvOre?esc(ITEMS[P.cvOre].name):'Any'}</b></div><div class="cvc-row"><button class="btn sm" data-cv="mnore" data-arg="" aria-pressed="${!P.cvOre}">Any</button>${ORES.filter(k=>ore[k]>0||P.cvOre===k).map(k=>`<button class="btn sm" data-cv="mnore" data-arg="${k}" aria-pressed="${P.cvOre===k}" style="border-color:${ITEMS[k].col}">${esc(ITEMS[k].name)} · ${fmt(ore[k]||0)}</button>`).join('')||'<span class="note" style="margin:0">No ore fields in this system.</span>'}</div>`;
  h+=`<div class="kv"><span>Drones</span><b>${M.length} out · ${cvMineRack(P)} in the bay (of ${cap})</b><button class="btn sm" data-cv="${P.cvMineGo?'mnrec':'mngo'}">${P.cvMineGo?'Recall':'Deploy'}</button></div>`;
  if(M.length)h+=`<div class="kv"><span>Working</span><b>${[st.mining&&`${st.mining} mining`,st.out&&`${st.out} heading out`,st.home&&`${st.home} bringing ore home`,st.full&&`${st.full} waiting: hold full`,st.idle&&`${st.idle} idle: no ${P.cvOre?esc(ITEMS[P.cvOre].name):'ore'} in reach`].filter(Boolean).join(' · ')||'—'}</b></div>`;
  h+=`<div class="kv"><span>Hold</span><b>${hold} / ${hc} t${car?` · ${Math.round(car)} t in the drones`:''}</b></div>`;
  const got=Object.entries(P.cvMined||{}).filter(([,n])=>n>0);if(got.length)h+=`<div class="kv"><span>Brought in</span><b>${got.map(([k,n])=>`${fmt(n)} ${esc(ITEMS[k].name)}`).join(' · ')}</b><button class="btn sm" data-cv="mnclr">Clear</button></div>`;
  return h+`<p class="note">Mining lasers, not charges: the drones fan out to rocks within ${CVMB.range/1000} km of the ship, each carries ${CVMB.hold} t home, and they run from hostiles. The bay refills lost drones at any dock.</p>`}
function cvMineAct(a,arg){const P=S.player;if(a==='mnore'){P.cvOre=arg&&ORES.includes(arg)?arg:null;for(const d of cvMiners(W.player))d.ai.ast=null;return P.cvOre?`Mining drones: ${ITEMS[P.cvOre].name}.`:'Mining drones: any ore.'}
  if(a==='mngo'){P.cvMineGo=true;return cvMineLaunch()||'Mining drones deployed.'}
  if(a==='mnrec'){P.cvMineGo=false;return cvMiners(W.player).length?'Mining drones recalled: they unload and rack.':'Mining drones racked.'}
  if(a==='mnclr'){P.cvMined={};return''}return''}
// a miner lost is a miner, not a guard drone, in the feed
{const o=feed;feed=function(t,k){if(t==='One of your guard drones was destroyed.'&&W&&W.cvMineLost&&W.t-W.cvMineLost<.05)t='One of your mining drones was destroyed.';return o.apply(this,arguments)}}
{const o=killShip;killShip=function(e,src,at){if(e&&e.cvMine&&W)W.cvMineLost=W.t;return o.apply(this,arguments)}}
