//@src persist/969_hive.js
// The Brood as a constant menace, rule 5 (PLANETFALL_DESIGN.md, "The Brood as a constant menace"; Matt, 10 Dec 2026: "if the powers
// beat the hive its shutdown for a time which they can do to buy time for an ascendancy run or something although difficult to do").
// The Bloom becomes a target for a power next door while the powers are roused against the Brood (S.menHunt, 966_menace2.js).
// The assault is sized and fought like any strike: a fresh look first, then the smallest group that wins at INTEL.win odds
// (strikeSize), against the hive's own guns (the live table's hive, as strong as a capital's core), its hangar, its garrison and
// every Brood capital in the system. A power that can't field a winning group doesn't go. Won, the hive is dormant for HIVE.sleep:
// it builds no Seeders, plans no offensives, grows no node upgrades and makes no capitals. It wakes small and the spring
// (963_menace.js) takes over. Its stores stay where they are: nothing is created or destroyed (the ledger stays exact).
const HIVE={sleep:21600,every:[600,900]};
function hiveAsleep(){return !!(S&&S.hiveDorm&&S.T<S.hiveDorm)}
function hiveAssaultTick(){if(NET.cl||!S||S.glen!=='persist'||S.training||hiveAsleep()||!S.menHunt)return;const hv=S.stations.bl;if(!hv)return;
  for(const f of FAC_IDS){const A=S.ai[f];if(!A||S.T<(A.hiveT||0))continue;A.hiveT=S.T+rnd(...HIVE.every);
    if(!fightsAt(f,'brood')||(FACTIONS[f]&&campBusy(f)))continue;if(!NEIGH.bl.some(n=>S.stations[n]&&S.stations[n].owner===f))continue;
    if(S.events.some(e=>e.type==='offensive'&&e.st==='bl'&&e.stage!=='done'))continue;
    const cand={st:'bl'};if(!intelFresh(f,'bl')){intelWant(f,'bl',cand);continue}
    const tier=factionTier(f),role='patrol',srcs=[S.econ.fleet[f],S.econ.stock[f]],plan=strikeSize(f,cand,tier,role,srcs,INTEL.maxN);if(!plan)continue;
    const force={},cls=[];let got=0;for(const want of plan){let cl=want,ld=loadout(role,tier,cl);if(!haveIn(ld,srcs)){cl='striker';ld=loadout(role,tier,cl)}if(takeFrom(ld,srcs)){inv.addAll(force,ld);cls.push(cl);got++}else break}
    if(got<plan.length){inv.addAll(S.econ.stock[f],force);continue}
    const ev={id:S.nextId++,type:'offensive',att:f,target:null,st:'bl',stName:hv.name,sector:'bl',eta:S.T+60,force,n:got,tier,cls,stage:'inbound',hiveAssault:1};siegeLoads(ev,srcs);
    S.events.push(ev);announce(ev);chron(`${sideName(f)} launches an assault on the Bloom.`);S.hiveTries=(S.hiveTries||0)+1;break}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{hiveAssaultTick()}catch(e){console.error(e)}return r},'969_hive');}
// the assault itself: the hive is never razed or taken; won, it goes dormant
{const o=resolveSiege;resolveSiege=function(ev){if(!S||S.glen!=='persist'||ev.st!=='bl')return o.apply(this,arguments);const Rr=S.stations.bl,s=S.sectors.bl;
  if(!Rr||!fightsAt(ev.att,Rr.owner)){finishOffensive(ev);return}
  const A=lfFromCls(ev.att,ev.cls,ev.tier),D=intelDefence('bl',ev.att);
  const caps=capGroupPick(ev.att,(S.frigates||[]).filter(t=>t.sector==='bl'&&!t.live&&t.hull>0&&!isCar(t)&&sideNorm(t.side)===sideNorm(ev.att)&&capSiegeAt('bl',t)));for(const t of caps)A.push(lfCapUnit(t));
  const B=lfBattle(A,D);
  for(const t of caps){t.hull-=B.lossC*capHullMax(t);if(t.hull<=0)killFrigateToken(t,'assaulting the Bloom')}
  if((Rr.hg||[]).length)Rr.hg=Rr.hg.filter(h=>{if(Math.random()<B.lossB){toDebris(s,h.load);return false}return true});
  loseInv(ev.force,B.lossA,s);
  if(B.aWon){S.hiveDorm=S.T+HIVE.sleep;S.hiveWins=(S.hiveWins||0)+1;S.hiveBy=ev.att;
    allFeed(`⚠ ${sideName(ev.att)} has broken the Bloom. The hive falls silent: no Brood swarms or Seeders for a time.`,'news');chron(`${sideName(ev.att)} breaks the Bloom; the hive falls dormant.`)}
  else if(friendSide(ev.att)||covered('bl'))feed(`The Bloom threw back ${art(sideAdj(ev.att)).toLowerCase()} ${sideAdj(ev.att)} assault.`,'news');
  finishOffensive(ev)}}
// a dormant hive: no offensives, no Seeders, no node upgrades, no capitals
{const o=planOffensive;planOffensive=function(f){if(f==='brood'&&hiveAsleep())return;return o.apply(this,arguments)}}
{const o=planBuild;planBuild=function(f){if(f==='brood'&&hiveAsleep())return;return o.apply(this,arguments)}}
{const o=bloomGrowTick;bloomGrowTick=function(){if(hiveAsleep())return;return o.apply(this,arguments)}}
{const o=bloomCapTick;bloomCapTick=function(){if(hiveAsleep())return;return o.apply(this,arguments)}}
