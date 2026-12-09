//@src persist/918_devouring.js
// Persistent galaxy step 5a: the Devouring, strategic layer (PLANETFALL_DESIGN.md, "Proposal: the persistent galaxy" 4). Built here:
// the Devouring's state, the chrysalis and the Queen out of view (how the galaxy's fleets fight her, where she goes, what she eats, how
// she dies) and the ending. The chrysalis and the Queen in view are 927_queenfly.js. Not built yet here: (the Queen in flight is now built,
// broodlings and Great Maw), boarding her on foot, bounties, creep and node growth around her, consumed colonies. Numbers: DEVQ, untuned.
// - Trigger: the Brood completing the 24-system hold (906_ascend.js logs it as a Devouring). The Containment Accord is forced (every
//   power drops its wars) and no power can reach Ascendancy while the Devouring lasts.
// - The chrysalis: DEVQ.chrysT (1.5 h, the clocks review) at the hive, holding DEVQ.bio t of the Brood's biomass (40% of a full
//   store) taken from its stores. Unmoving, launching nothing. Powers' ships within a jump wear it down (DEVQ.ship a minute each,
//   DEVQ.cap for a capital). Destroyed: its biomass falls as wreckage at the hive, and the Queen never hatches.
// - The Queen: hull DEVQ.hull and DEVQ.blad armoured bladders of DEVQ.bladHp over it (the shield's share: no shields), +10% for each
//   pilot online when she hatches, up to +50%. Every DEVQ.jumpT she jumps one system toward the system with the most colonies.
//   Each minute she grazes the colonies where she is (BIO.col of their stores into hers) and spends DEVQ.upkeep t of her store (to
//   the drift, as the Brood's upkeep); with nothing to eat she starves (DEVQ.starve hull a minute). She kills DEVQ.kill garrison
//   ships a minute where she is (their kits fall as wreckage); ships within a jump wear her down, bladders first.
// - Her death: her store falls as wreckage where she dies, and the Bloom Nodes farther than DEVQ.feralHop jumps from the hive wither
//   at once (the feral stage is not built: they die back as starving nodes do). The Devouring ends once she is dead and the Brood
//   is below 14 systems.
// - If she lives DEVQ.triumph (24 h) the galaxy logs a Brood triumph; she lives on until killed.
const DEVQ={chrysT:5400,bio:2000,chrysHp:1500,hull:3000,blad:4,bladHp:300,pilotK:.1,pilotMax:.5,jumpT:1200,upkeep:6,starve:5,kill:.5,
  ship:1,cap:8,feralHop:3,triumph:86400,end:14};
function dvqHive(){const d=SECTOR_DEFS.find(x=>x.kind==='hive');return d?d.id:null}
function dvqAt(sid){const L=[sid,...(NEIGH[sid]||[])];let ships=0,caps=0;
  for(const k in S.gar||{}){const ro=S.gar[k];if(!ro||!FAC_IDS.includes(ro.f))continue;const s=k.slice(2);if(k[0]==='S'&&L.includes(s))ships+=ro.m.length}
  for(const t of S.frigates||[])if(t&&t.hull>0&&FAC_IDS.includes(t.side)&&L.includes(t.sector))caps++;return{ships,caps}}
function dvqStart(){if(S.dev)return;const sid=dvqHive();if(!sid)return;const store={};let left=DEVQ.bio;
  for(const s of bioStores()){if(left<=0)break;for(const e of RAWS){if(left<=0)break;const q=Math.min(s[e]||0,left);if(q>0){inv.take(s,e,q);store[e]=(store[e]||0)+q;left-=q}}}
  S.dev={st:'chrysalis',T0:S.T,sid,until:S.T+DEVQ.chrysT,hp:DEVQ.chrysHp,store,log:[]};
  S.ffa=null;S.coal={lead:'brood',mem:[...FAC_IDS],since:S.T,accord:1};
  if(!STRAT_SIM())allFeed(`☠ The Devouring: the Brood spin a chrysalis at ${DEF[sid].name}. A Queen hatches in ${Math.round(DEVQ.chrysT/60)} minutes unless it is destroyed. The Containment Accord is in force: every power has dropped its wars.`,'bad')}
function dvqEnd(why){const D=S.dev;if(!D)return;S.devLog=S.devLog||[];S.devLog.push({T0:D.T0,end:Math.round(S.T),why,queen:D.st});S.dev=null;
  if(!STRAT_SIM())allFeed(`The Devouring is over: ${why}.`,'news')}
function dvqWreck(sid){const D=S.dev,s=S.sectors[sid];if(s&&D.store){toDebris(s,D.store);D.store={}}}
function dvqKillShips(sid,n){const s=S.sectors[sid];let k=0;for(const key in S.gar||{}){if(k>=n)break;const ro=S.gar[key];if(!ro||!FAC_IDS.includes(ro.f)||key!=='S.'+sid)continue;
    while(k<n&&ro.m.length){const m=ro.m.shift();if(s)toDebris(s,m.load||{});k++}}return k}
function dvqMinute(){const D=S.dev;if(!D)return;const near=dvqAt(D.sid),dmg=near.ships*DEVQ.ship+near.caps*DEVQ.cap;
  if(D.st==='chrysalis'){if(!qvLive('chrys'))D.hp-=dmg;
    if(D.hp<=0){dvqChrysDie();return}
    if(S.T>=D.until){const on=NET.host?readyCl().length:0,k=1+Math.min(DEVQ.pilotMax,DEVQ.pilotK*on);D.st='queen';D.hull=D.hullMax=Math.round(DEVQ.hull*k);D.blad=Array(DEVQ.blad).fill(Math.round(DEVQ.bladHp*k));D.jumpAt=S.T+DEVQ.jumpT;D.hatch=S.T;
      if(!STRAT_SIM())allFeed(`☠ The Brood Queen has hatched at ${DEF[D.sid].name}. She will move on the systems with the most colonies.`,'bad')}
    return}
  if(D.st!=='queen')return;
  // she is worn down by the ships within a jump: bladders first, then her hull
  const live=qvLive('queen');if(!live){let left=dmg;for(let i=0;i<D.blad.length&&left>0;i++){const t=Math.min(D.blad[i],left);D.blad[i]-=t;left-=t}D.hull-=left}
  // she eats, pays her upkeep, or starves
  for(const c of S.cols||[]){if(c.sid!==D.sid||c.owner==='brood')continue;const st=c.store||{};for(const k of Object.keys(st)){const n=Math.floor((st[k]||0)*BIO.col);if(n>0)inv.add(D.store,k,inv.take(st,k,n))}}
  const paid=(()=>{const Dr=S.drift=S.drift||{};let need=DEVQ.upkeep;for(const e of RAWS){const q=Math.min(D.store[e]||0,need);if(q>0){inv.take(D.store,e,q);Dr[e]=(Dr[e]||0)+q;need-=q}if(need<=0)break}return DEVQ.upkeep-need})();
  if(paid<DEVQ.upkeep*.99){if(live)qvHurt(DEVQ.starve);else D.hull-=DEVQ.starve}
  // she kills what is near her
  if(!live){D.killAcc=(D.killAcc||0)+DEVQ.kill;if(D.killAcc>=1){const n=Math.floor(D.killAcc);D.killAcc-=n;dvqKillShips(D.sid,n)}}
  if(D.hull<=0){dvqDie();return}
  // she moves on the systems with the most colonies
  if(S.T>=D.jumpAt){D.jumpAt=S.T+DEVQ.jumpT;const cnt={};for(const c of S.cols||[])if(c.owner!=='brood')cnt[c.sid]=(cnt[c.sid]||0)+1;
    let tgt=null;for(const s in cnt)if(!tgt||cnt[s]>cnt[tgt]||(cnt[s]===cnt[tgt]&&HOP[D.sid][s]<HOP[D.sid][tgt]))tgt=s;
    if(tgt&&tgt!==D.sid){const nx=NEIGH[D.sid].filter(x=>HOP[x]&&HOP[x][tgt]!=null).sort((a,b)=>HOP[a][tgt]-HOP[b][tgt])[0];if(nx){D.sid=nx;D.arr=S.T;if(!STRAT_SIM()&&(cnt[nx]||covered(nx)))allFeed(`☠ The Brood Queen has jumped to ${DEF[nx].name}.`,'bad')}}}
  if(!D.triumph&&S.T-D.hatch>=DEVQ.triumph){D.triumph=S.T;if(!STRAT_SIM())allFeed(`The Brood Queen has lived for a day: the galaxy records a Brood triumph.`,'bad')}}
// her death (out of view, or killed in view by 927_queenfly.js): her store falls as wreckage where she dies, far Bloom Nodes wither
function dvqDie(){const D=S.dev;if(!D||D.st!=='queen')return;const sid=D.sid;D.hull=Math.min(D.hull,0);dvqWreck(sid);D.st='dead';D.died=S.T;const hive=dvqHive();let n=0;
  for(const R of bloomNodes().filter(R=>hive&&HOP[hive][R.sid]>DEVQ.feralHop)){try{razeStation(R.sid,'starve');n++}catch(e){console.error(e)}}
  if(!STRAT_SIM())allFeed(`👑 The Brood Queen is dead at ${DEF[sid].name}. Her biomass lies in the wreckage${n?`, and ${n} far Bloom Nodes wither`:''}.`,'good')}
function dvqChrysDie(){const D=S.dev;if(!D||D.st!=='chrysalis')return;D.hp=Math.min(D.hp,0);dvqWreck(D.sid);D.st='dead';
  if(!STRAT_SIM())allFeed(`The Brood's chrysalis at ${DEF[D.sid].name} has been destroyed: the Queen will never hatch. Its biomass lies in the wreckage.`,'good')}
// in view (927_queenfly.js): is the chrysalis or the Queen a live ship in an open system? Out of view this is always false.
function qvLive(k){const t=(S.frigates||[]).find(x=>x[k]);return!!(t&&t.live)}
function dvqTick(){const D=S.dev;if(!D)return;const m=Math.floor(S.T/60);if(D.min===m)return;D.min=m;dvqMinute();
  if(S.dev&&S.dev.st==='dead'&&(controlCounts().brood||0)<DEVQ.end)dvqEnd(S.dev.died?'the Queen is dead and the Brood are pushed back':'the chrysalis was destroyed and the Brood are pushed back');
  // the Accord holds while the Devouring lasts
  if(S.dev&&!(S.coal&&S.coal.lead==='brood')){S.ffa=null;S.coal={lead:'brood',mem:[...FAC_IDS],since:S.T,accord:1}}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&!S.training&&S.glen==='persist'&&!NET.cl)dvqTick()}catch(e){console.error(e)}return r},'918_devouring');
// a Devouring starts on the Brood's hold; no power reaches Ascendancy while it lasts
{const o=ascend;ascend=function(side){const r=o.apply(this,arguments);try{if(side==='brood')dvqStart()}catch(e){console.error(e)}return r}}
{const o=victoryTick;victoryTick=function(){if(S&&S.dev&&S.glen==='persist'){const n=controlCounts();if((n.brood||0)<VIC_NEED||!ascArmed('brood')){S.victory=null;S.vicLastT=S.T;return}}return o.apply(this,arguments)}}
// the chrysalis's and the Queen's biomass is real goods: count it in the ledger
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S.dev&&S.dev.store){const L=r.L['Faction & Unbound stores'];const v=invVec(S.dev.store);for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}}catch(e){}return r},'918_devouring');}
