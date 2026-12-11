// ============================================================ Brood systems hold no outlaws (Matt, 11 Dec 2026)
// Matt: "Brood nodes should never share space even with unbound or criminals. Criminals will rehome elsewhere, unbound will
// avoid brood sectors." Design: PLANETFALL_DESIGN.md "Brood systems hold no outlaws".
// - brSys(sid): a Brood system: one the Brood holds (broodHeld: its station or outpost, or the hive) or with a Brood station.
// - An outlaw (922_outlaws.js) whose lair's system turns Brood rehomes: a new stripped hulk is found in quiet space outside Brood
//   systems (the outlaw-lair exception), and the old one is left as an ordinary wreck with its stash, as when an outlaw is gone.
//   Not while anyone is walking the old hulk (it waits for them to come out).
// - An Unbound forward lair (616_unblairs.js) in a system the Brood takes is overrun: its fort spills as debris, as a razed
//   station's does (the ledger stays exact). The Unbound never pick a Brood system for a new lair (unbLairSpot), a hidden market
//   (466_creep.js) or an outpost to take (04_strategy.js); Scrapheart Haven's system can't turn Brood (a haven can't be razed).
// Both the live game and the persistent server run this (the server copy loads every src/js file).
const BRCLR={every:10};
function brSys(sid){if(!sid||!DEF[sid]||!S)return false;if(broodHeld(sid))return true;const R=S.stations&&S.stations[sid];if(R&&R.owner==='brood')return true;
  const oid=OUT_BY_SECTOR[sid],o=oid&&S.outposts&&S.outposts[oid];return!!(o&&o.owner==='brood')}
// is anyone on foot in this hulk? the solo run (LR), any world's walk marker, and the galaxy server's runs for guests
function brcWalked(id){const is=t=>!!t&&t.wr!=null&&String(t.wr)===String(id);
  try{if(LR&&LR.mis&&is(LR.mis.tgt))return true;if(W&&W.wkOn&&is(W.wkOn.t))return true;for(const s in WORLDS){const X=WORLDS[s].wkOn;if(X&&is(X.t))return true}
    if(typeof SRUN!=='undefined')for(const k in SRUN){const R=SRUN[k];if(R&&R.H&&R.H.mis&&is(R.H.mis.tgt))return true}}catch(e){}return false}
// an outlaw moves out: a new hulk elsewhere first (none free: stay put and try again later), then the old one is abandoned
function olwRehome(C){const L=C.lair;if(!L)return false;const old=L.sid;if(!olwLairMake(C)){C.lair=L;C.home={sid:old};return false}
  const s=S.sectors[old];L.until=S.T+WRECK_LIFE*3;L.name=`the abandoned hulk of ${olwShort(C)}'s gang`;delete L.outl;if(s&&L.pts.some(p=>oreTotal(p)>0)){s.wrecks=s.wrecks||[];s.wrecks.push(L)}
  const h=olwHome(C);if(C.st==='home'){C.sector=h;C.run=null}else if(C.run&&C.run.k==='home')olwGo(C,'home',h);
  for(const k in C.hunt||{})keyFeed(k,`☠ ${olwLabel(C)}'s gang has fled the Brood in ${DEF[old].name}: they hole up somewhere new now.`,'info');
  allFeed(`☠ The Brood has come to ${DEF[old].name}: ${olwLabel(C)}'s gang has abandoned its hulk and gone to ground elsewhere.`,'news');return true}
// the Brood overruns an Unbound forward lair: the fort spills where it stood
function unbLairOverrun(x){const s=S.sectors[x.sid];if(s)toDebris(s,x.fort||{});x.fort={};S.unbLairs=unbLairs().filter(y=>y!==x);
  if(covered(x.sid)||(S.player&&S.player.sector===x.sid))feed(`☣ The Brood has overrun the Unbound lair in ${DEF[x.sid].name}.`,'news')}
function brClearTick(){if(NET.cl||!S||S.training||!S.econ)return;if(S.T<(S.brcT||0))return;S.brcT=S.T+BRCLR.every;
  if(S.outl&&olwOn())for(const C of olwLive())if(C.lair&&brSys(C.lair.sid)&&!brcWalked(C.lair.id))olwRehome(C);
  for(const x of unbLairs().slice())if(brSys(x.sid))unbLairOverrun(x)}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{brClearTick()}catch(e){console.error(e)}return r},'937_broodclear');}
