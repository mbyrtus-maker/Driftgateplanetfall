//@src persist/2054_ceoships.js
// ============================================================ the makers' CEOs choose a Heavy Fighter, a gunboat or a corvette (Matt, 23 Dec 2026; persistent galaxy only)
// Matt: "Let CEOs fly the gunboats. As AI." and "They can choose between heavy fighter gunboat and corvette".
//  - Every CEO picks one of the three when the board names them (CEOS.w: how much each trait leans to each) and keeps it. The gunboat is
//    the one of the maker's home: Caltrop, Windlass, Lariat, or the Huckster for a freeport maker. They fly it on both of their
//    flights: the trip to a freeport and back (367_bmops.js, a courier until now) and the errand for an artifact with an escort
//    (523_artlux.js, a freighter). A corvette keeps the modules its CEO's trait calls for (586_cvleaders.js).
//  - The ship of a power's maker is built from that power's stores and goes into its merchant fleet's pool between trips
//    (604_shipsparts.js); its missiles, swarm pods and torpedoes come out of the store it leaves from and go back at the end.
//  - On the trip a CEO turns on a hostile that comes near, and runs once the hull is under CEOS.run.
//  - AI gunboats: open battle formation with a target in reach, close it 4 s after the last. Lasers while the target's shield is up,
//    else machine guns; closed, whatever fires closed. Missiles, swarm and torpedoes from their load, and the heavy cannon, only open.
//    Nothing here depends on the pilot being a CEO, so any AI ship given a gunboat hull flies it this way.
const CEOS={run:.4,see:1300,hp:1.6,
  // Heavy Fighter, gunboat, corvette
  w:{'Penny-pincher':[7,2,1],Discounter:[6,3,1],Generous:[4,3,3],Restless:[3,5,2],Innovator:[2,5,3],Expansionist:[2,4,4],Cautious:[2,3,5],Premium:[1,4,5]},
  fit:{'Penny-pincher':['cargo','tender','weapons'],Discounter:['cargo','tender','weapons'],Generous:['cargo','tender','weapons'],Cautious:['tender','weapons','weapons']},
  gb:{halcyon:'gbcaltrop',varkesh:'gbwindlass',ostrova:'gblariat'}};
let CEOS_ERR=0;
function ceosErr(e){if(!CEOS_ERR++)console.error(e)}
// {cls, fit}: a CEO's ship, chosen once for each CEO
function ceoRide(m){const c=ceOf(m);if(!c||c.dead)return null;const key=m+'|'+c.ceo+'|'+(c.ceoT||0);
  if(c.rideK!==key){c.rideK=key;const w=CEOS.w[c.ceo]||[1,1,1],x=cvlHash(key+'|ride')*(w[0]+w[1]+w[2]),i=x<w[0]?0:x<w[0]+w[1]?1:2;
    c.ride={cls:i===0?'heavy':i===1?(CEOS.gb[MAKERS[m].home]||'gbhuckster'):'corvette'};if(i===2)c.ride.fit=(CVL.ceo[c.ceo]||CEOS.fit[c.ceo]||['cargo','tender','weapons']).slice()}
  return c.ride}
cvlCeo=function(m){const r=ceoRide(m);return r&&r.fit||null};
// a gunboat's launchers (or a Heavy Fighter's rack), filled from what these stores hold
function gbArm(cls,ld,srcs){const D=gbSpec(cls)||(cls==='heavy'?{msl:4,pods:0,torp:0}:null);if(!D)return;for(const[k,n]of[['missile',D.msl],['swarm',D.pods],['torpedo',D.torp]])for(const s of srcs){const w=n-(ld[k]||0);if(w>0&&s&&s!==ld&&(s[k]||0)>0){const g=inv.take(s,k,w);if(g)inv.add(ld,k,g)}}}

// ---- the trip to a freeport
{const o=ceoLaunch;ceoLaunch=function(m){const R=ceoRide(m);if(!R)return o.apply(this,arguments);const was=BMO.ceoCls;let t;BMO.ceoCls=R.cls;try{t=o.apply(this,arguments)}finally{BMO.ceoCls=was}
  try{if(t){t.cls=R.cls;
    if(FAC_IDS.includes(t.side)){const pool=spTrPool(t.side),kit={...HULL_COST[R.cls]};S.trHull=S.trHull||{};if((pool[R.cls]||0)>0){pool[R.cls]--;S.trHull[t.id]={f:t.side,cls:R.cls,kit,sid:t.sector}}
      else if(takeFrom(kit,spTrSrcs(t.side)))S.trHull[t.id]={f:t.side,cls:R.cls,kit,sid:t.sector}}
    const w=WORLDS[t.sector],e=t.live&&w?w.ents.find(x=>x.tradeT===t):null;if(e&&t.cvm&&!e.cvm)cvlDress(e,t.cvm,e.side);gbArm(t.cls,e?e.load:t.load,[mkStock(S.stations[t.from]),S.econ.stock[t.side]])}}catch(err){ceosErr(err)}return t}}
{const o=spawnTrader;spawnTrader=function(t){const e=o.apply(this,arguments);try{if(e&&t.ceo&&MAKERS[t.ceo.m]){e.pname=`${MAKERS[t.ceo.m].short} CEO ${t.ceo.name}`;if(t.cvm&&!e.cvm)cvlDress(e,t.cvm,e.side)}}catch(err){ceosErr(err)}return e}}
{const o=shipLabel;shipLabel=function(e){const t=e&&e.tradeT;if(t&&t.ceo&&e.pname)return`${e.pname} · ${hullName(e.fac,e.cls)}`;return o.apply(this,arguments)}}
// a side with no hull names of its own (a freeport maker's CEO) gets the class's name, not its id
{const o=hullName;hullName=function(side,cls){const n=o.apply(this,arguments);return n===cls&&(gbSpec(cls)||CLASSES[cls])?(gbSpec(cls)||CLASSES[cls]).name:n}}
// lost out of view: what it carried drifts there (367_bmops.js dropped it, which was nothing until now)
{const o=haulLost;haulLost=function(t,sid){try{if(t&&t.ceo&&t.load&&Object.keys(t.load).length&&S.sectors[sid]){toDebris(S.sectors[sid],t.load);t.load={}}}catch(err){ceosErr(err)}return o.apply(this,arguments)}}
// ---- the errand for an artifact
let CEOS_ACE=null;
{const o=aceWing;aceWing=function(A){if(CEOS_ACE&&A&&A.id===CEOS_ACE.id)A=Object.assign({},A,{cls:CEOS_ACE.cls});return o.call(this,A)}}
{const o=alCeoSpawn;alCeoSpawn=function(key,w){const m=key.split(':')[1],R=ceoRide(m);if(!R||R.cls==='corvette')return o.apply(this,arguments);const was=alCeoEnt(key);let r;CEOS_ACE={id:'CEO'+m,cls:R.cls};try{r=o.apply(this,arguments)}finally{CEOS_ACE=null}
  try{const e=alCeoEnt(key);if(e&&e!==was){gbArm(e.cls,e.load,[S.econ.fleet[e.side],S.econ.stock[e.side]]);e.st.hull*=CEOS.hp;e.hull=e.st.hull}}catch(err){ceosErr(err)}return r}}

// ---- in the fight
{const o=npcThink;npcThink=function(e,dt){const g=e&&GB_CLS[e.cls]&&!e.rp&&!e.isPlayer;let r;
  if(e&&e.role==='trader'&&e.tradeT&&e.tradeT.ceo&&ceoStand(e,dt))r=undefined;else r=o.apply(this,arguments);
  if(g&&e.alive)e.gbo=W.t-(e._gbF===undefined?-99:e._gbF)<4&&!e.gj&&e.role!=='flee'&&e.role!=='leave';return r}}
// a CEO on the trip: true while they fight
function ceoStand(e,dt){const ai=e.ai;if(NET.cl||e.gj||ai.arrived||jamDark(e))return false;if(e.hull<e.st.hull*CEOS.run){ai.tgt=null;e._gbF=-99;return false}
  const ok=t=>t&&t.alive&&W.ents.includes(t)&&hostE(e.side,t)&&!mHid(t,e)&&!(t.isPlayer&&(S.player.docked||W.dead))&&d3(t,e)<CEOS.see*1.6;
  if((ai.ceoT||0)<=W.t){ai.ceoT=W.t+.5;if(!ok(ai.tgt))ai.tgt=findHostile(e,CEOS.see)}
  if(!ok(ai.tgt)){ai.tgt=null;return false}e.life+=dt;e.boosting=false;e.mining=null;e.thrusting=false;fight(e,ai.tgt,dt);return true}
{const o=fight;fight=function(e,t){if(!e||!GB_CLS[e.cls]||e.isPlayer||e.rp||!t)return o.apply(this,arguments);const D=gbSpec(e.cls),L=e.load,ai=e.ai,open=gbReady(e);e._gbF=W.t;
  if(!open)e.wpn=D.shut&&D.shut.k==='l'?'laser':'kinetic';else if((ai.gbW||0)<=W.t){ai.gbW=W.t+1.5;e.wpn=D.las&&t.type==='ship'&&t.shield>t.st.sCap*.05&&d3(e,t)<LASER_RANGE&&e.energy>e.st.eCap*.35?'laser':'kinetic'}
  // the launchers stay shut until it is open
  let r;if(open)r=o.apply(this,arguments);else{e.load={};try{r=o.apply(this,arguments)}finally{e.load=L}return r}
  if(!e.alive||jamDark(e))return r;
  const big=btBig(t)?gbCanAt(e,t):null;if(big&&(L.torpedo||0)>0&&(ai.tcd||0)<=W.t){inv.take(L,'torpedo',1);launchMissile(e,t,e.tier,'torpedo');ai.tcd=W.t+6}
  if(D.cannon&&!(e.gbHcd>0)&&e.energy>=GBG.can.e+15&&(big||t.type==='ship'&&d3(e,t)<650&&gbNose(e,t)>.998)){e.gbHcd=GBG.can.cd;e.energy-=GBG.can.e;gbShell(e,big)}return r}}
// how squarely the nose points at where a shell would meet it (1: dead on)
function gbNose(e,t){const p=leadPoint(e,t,BATT.spd),x=p.x-e.x,y=p.y-e.y,z=p.z-e.z;qRot(e.q,0,0,1,_f);return(x*_f.x+y*_f.y+z*_f.z)/(hyp(x,y,z)||1)}
