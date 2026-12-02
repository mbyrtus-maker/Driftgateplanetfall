//@src 16zzzzzzzzzzzzz_biomass.js
// ============================================================ the Brood lives on biomass: graze, grow, starve (user, 2 Dec 2026)
// The user's design:
//   * Mining: the Brood graze a system's ore fields and colonies into biomass. A grazed system slowly stops producing.
//   * Building: hives spawn ships on a clock that runs faster with more biomass (weaker ships in larger numbers).
//   * Weakness: grazing uses up what the Brood hold, so they have to keep expanding or they starve. Their strength rises and
//     falls in waves, and that's what makes their turn at the lead temporary.
// Biomass is the mass the Brood hold (since 6 Nov 2026 the Bloom grows every ship and module straight from ore mass): its hive
// store, its muster, its surge store and its nodes' stores. Here:
//   - Depletion: the fields of a system the Brood hold don't re-form (16zzzzzzzzzzzz_reseed.js skips them); grazing and its
//     nodes' own mining strip them, so a held system runs dry. Fields re-form once the Brood are gone.
//   - Colonies: a colony in or next to Brood space is grazed: BIO.col of its stores a minute go to the hive. Short of what
//     it needs, it shrinks by its own rules, and recovers when the Brood leave.
//   - The clock: the Brood's build and attack rates follow how full their biomass is against the runway (BIO.run minutes of
//     upkeep), from BIO.kMin starving to BIO.kMax full; this replaces the growth ramp by systems held.
//   - Upkeep: every minute each system held costs BIO.sys t and each ship BIO.ship t (a capital BIO.cap). Paid biomass drifts
//     off as spores (the outer drift: the ledger stays exact).
//   - Rot: biomass above the runway rots, BIO.rot of the excess a minute, to the same drift.
//   - Starvation: upkeep that can't be paid kills garrison ships (their kits to the drift), then withers the outermost node.
//   (user, 2 Dec 2026) starvation dropped as a goal: upkeep stays at 4.5 t a system as a steady tax (it never starved anything at
//   that level; at 0 the Brood won 59%); the Brood's turn at the lead is ended by the powers' containment. Depletion, colony grazing, the biomass clock and the rot above the 5000 t store remain.
const BIO={on:true,sys:4.5,ship:.6,cap:9,run:25,floor:5000,rot:.02,col:.03,kMin:.31,kMax:1.15,cool:120};   /* floor: the runway is never below this (a small Brood must still be able to save for a Seeder) */
function bioStores(){const L=[S.econ.stock.brood,S.econ.fleet.brood];if(S.surge&&S.surge.store)L.push(S.surge.store);for(const R of bloomNodes()){const d=dStore(R);if(d)L.push(d)}return L.filter(Boolean)}
function bioMassOf(st){let m=0;const v=invVec(st||{});for(const e of RAWS)m+=v[e]||0;return m}
function bioMass(){let m=0;for(const s of bioStores())m+=bioMassOf(s);return m}
function bioShips(){let n=0,c=0;for(const k in S.gar||{}){const ro=S.gar[k];if(ro.f==='brood')n+=ro.m.length}
  for(const ev of S.events)if(ev.att==='brood'&&ev.stage!=='done'&&ev.type==='offensive')n+=ev.n||0;
  for(const t of S.frigates||[])if(t.side==='brood'&&t.hull>0)c++;return{n,c}}
function bioUpkeep(){const sys=controlCounts().brood||0,sh=bioShips();return sys*BIO.sys+sh.n*BIO.ship+sh.c*BIO.cap}
function bioRunway(){return Math.max(BIO.floor,BIO.run*bioUpkeep())}
function bioFill(){return clamp(bioMass()/bioRunway(),0,1)}
// take `t` tonnes of mass from the Brood's stores (raw ore first, then whatever they hold, broken to its raws) into the drift
function bioSpend(t){const D=S.drift=S.drift||{};let left=t;
  for(const s of bioStores()){if(left<=0)break;for(const e of RAWS){if(left<=0)break;const q=Math.min(s[e]||0,left);if(q>0){inv.take(s,e,q);D[e]=(D[e]||0)+q;left-=q}}}
  for(const s of bioStores()){if(left<=0)break;for(const k of Object.keys(s)){if(left<=0)break;if(RAWS.includes(k)||!(s[k]>0))continue;const per=bioMassOf({[k]:1});if(per<=0)continue;const n=Math.min(s[k],Math.ceil(left/per));const v=invVec({[k]:n});inv.take(s,k,n);for(const e of RAWS)D[e]=(D[e]||0)+(v[e]||0);left-=n*per}}
  return t-Math.max(0,left)}
function bioStarve(deficit){const D=S.drift=S.drift||{};let left=deficit,killed=0;
  const keys=Object.keys(S.gar||{}).filter(k=>S.gar[k].f==='brood'&&S.gar[k].m.length).sort((a,b)=>S.gar[b].m.length-S.gar[a].m.length);
  for(const k of keys){const ro=S.gar[k];while(left>0&&ro.m.some(m=>!m.live)){const i=ro.m.findIndex(m=>!m.live);const m=ro.m.splice(i,1)[0];const v=invVec(m.load||{});for(const e of RAWS)D[e]=(D[e]||0)+(v[e]||0);left-=Math.max(BIO.ship*BIO.run,bioMassOf(m.load||{}));killed++}if(left<=0)break}
  if(left>0&&S.T>(S.bioWither||0)+BIO.cool){const hive=SECTOR_DEFS.find(d=>d.kind==='hive');const N=bloomNodes().sort((a,b)=>(hive?HOP[hive.id][b.sid]-HOP[hive.id][a.sid]:0));const R=N[0];
    if(R){S.bioWither=S.T;const name=R.name;try{razeStation(R.sid,'starve')}catch(e){console.error(e)}if(covered(R.sid))feed(`The Brood are starving: ${name} withers and dies back.`,'good');S.bioWithered=(S.bioWithered||0)+1}}
  if(killed)S.bioStarved=(S.bioStarved||0)+killed}
function bioGrazeColonies(){for(const c of S.cols||[]){if(c.owner==='brood')continue;const sid=c.sid;if(!(broodHeld(sid)||NEIGH[sid].some(n=>broodHeld(n))))continue;
  const st=c.store||{},hv=S.econ.stock.brood;for(const k of Object.keys(st)){const n=Math.floor((st[k]||0)*BIO.col);if(n>0)inv.add(hv,k,inv.take(st,k,n))}c.grazedT=S.T}}
function bioTick(){if(!BIO.on||!S||S.training||S.unb||NET.cl)return;const m=Math.floor(S.T/60);if(S.bioMin===m)return;S.bioMin=m;
  bioGrazeColonies();
  const up=bioUpkeep(),paid=bioSpend(up);if(paid<up-1e-6)bioStarve(up-paid);
  const ex=bioMass()-bioRunway();if(ex>0)bioSpend(ex*BIO.rot)}
// the clock: build and attack rates by how full the biomass is, not by systems held
{const o=broodK;broodK=function(n){if(!BIO.on||!S||!S.econ)return o.apply(this,arguments);return BIO.kMin+(BIO.kMax-BIO.kMin)*bioFill()}}
{const o=strategicTick;strategicTick=function(){try{bioTick()}catch(e){console.error(e)}return o.apply(this,arguments)}}
