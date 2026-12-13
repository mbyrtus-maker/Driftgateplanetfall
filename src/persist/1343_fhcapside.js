// ============================================================ A declared faction's capitals fly under the company's flag (Matt, 13 Dec 2026)
// Matt: "Varkesh is attacking my capital ships, if I use developer to spawn one they immediately start attacking it." A guest's
// capital is launched on the side P.sworn||P.faction (04_strategy.js escort/carrier slips, 169_capitals.js destroyers,
// 550_devload.js). For a declared faction's head or member P.faction is the design line 'freehold', which 544_freehold.js says is
// never a side: hostile(power,'freehold') falls through to "true", so every power treated the ship as an enemy capital
// (capThreats: war footing and hunter groups; capitals and patrols in the system engage it) whatever the faction's standing.
// Fix: a capital launched on 'freehold' takes side 'player', the side a company's crews already fly; its owner and Freehold hull
// stay (1313_fhrows.js draws it by its owner). Capitals already in a save on 'freehold' (and their ships in open worlds) move to
// 'player' on the next strategic tick. Nothing is made or lost.
function fcsSide(s){return s==='freehold'?'player':s}
{const o=makeDestroyer;makeDestroyer=function(side){arguments[0]=fcsSide(side);return o.apply(this,arguments)}}
{const o=makeEscort;makeEscort=function(side){arguments[0]=fcsSide(side);return o.apply(this,arguments)}}
{const o=makeCarrier;makeCarrier=function(side){arguments[0]=fcsSide(side);return o.apply(this,arguments)}}
// its ship in the world keeps its owner's hull line (spawnFrigate gives side 'player' the server pilot's faction)
{const o=spawnFrigate;spawnFrigate=function(t){const e=o.apply(this,arguments);try{const P=e&&t&&t.side==='player'&&t.owner&&S.pilots&&S.pilots[t.owner];if(P&&P.faction)e.fac=P.faction}catch(x){}return e}}
function fcsFix(){let n=0;if(!S||NET.cl)return 0;for(const t of S.frigates||[])if(t&&t.side==='freehold'){t.side='player';n++}
  if(n)for(const k in WORLDS){const Wd=WORLDS[k];if(!Wd||!Wd.ents)continue;for(const e of Wd.ents)if(e&&e.side==='freehold'&&(e.tok||e.role==='frigate'||e.role==='flight'))e.side='player'}
  return n}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{fcsFix()}catch(e){console.error(e)}return r},'1343_fhcapside')}
