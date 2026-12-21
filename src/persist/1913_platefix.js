//@src persist/1913_platefix.js
// ============================================================ A base keeps its Ferrite and its crews' Alloy Plate (Matt, 21 Dec 2026)
// Matt: "Check the current running galaxy, it seems to not be mining ferrite and short on plate". Persistent test copy only.
// What his save (galaxy "Second", Cinder Reach Station) showed: Ferrite and Alloy Plate at 0 since 16 Dec, 3 to 5 of 6 crews
// laid up, while the system's rocks held 1,771 Ferrite and his colony in the same system held 165 Alloy Plate. A spiral:
//  1. Life support (05_freeports_campaigns.js lifeTick) burns Ferrite, Cuprite, Ferrite, Iridium in turn, and a missing Cuprite is
//     taken as Ferrite. Cinder Reach's rock is 7% Cuprite, so about 3/4 of the Station's 1.7 units every 10 s (about 460 an
//     hour) came out of Ferrite: as much as six crews cut (they mine every ore as it comes, about a quarter Ferrite).
//  2. With crews called home to guard after an attack, Ferrite ran out; with none, the overseer could make no plate (1262_ovfab.js).
//  3. The plate its buy order brought in (1 to 7 at a time) went to the fighter hangar first: hgTick rebuilds a lost fighter every
//     60 to 100 s from 2 or 3 plate, while a crew pays its running cost (1 plate) once an hour.
//  4. A laid-up crew mines nothing, and tried to pay again only an hour later: no Ferrite, no plate, no mining.
// Now, at a player's Depot or Station (the company's colonies' crews too, for 4):
//  - life support burns whichever of Ferrite, Cuprite and Iridium the store holds most of, so it no longer eats the Ferrite first;
//  - while the store holds less than PFX.feWant Ferrite, the base's mining crews cut Ferrite rocks first (in view and off screen);
//  - the fighter hangar leaves one plate per crew in the store (an hour's running costs) and says so on its waiting line;
//  - a laid-up crew pays and goes back to work at the next minute the store holds plate, not an hour later;
//  - before making or ordering plate for laid-up crews, the overseer (or stand-in) moves plate from your colony in the same system,
//    by Transfer (Matt's 13 Dec exception, 1508_coltrans.js), leaving the colony PFX.colH hours of its own use and at least PFX.colKeep.
// Goods only move between stores, or into the drift exactly as life support did, so the ledger stays exact.
const PFX={feWant:200,colH:2,colKeep:20,ls:['fe','cu','ir']};
function pfxMine(R){return!!R&&R.owner==='player'&&R.kind==='depot'}
// ---- life support: the same as lifeTick, but a player's base burns the most plentiful of its three ores
lifeTick=function(){S.drift=S.drift||rawZ();const D=S.drift;
  for(const id in S.stations){const R=S.stations[id],d=devOf(R),need=(R.kind==='hive'?1:Math.max(1,d.life))*(LS_RATE[R.kind]||1)*(1+.12*devUsed(R));R.ls=(R.ls||0)+need;
    const src=storeOf(R);if(!src)continue;let short=false;
    if(pfxMine(R)){while(R.ls>=1){R.lsN=(R.lsN||0)+1;let got=0;const L=PFX.ls.slice().sort((a,b)=>(src[b]||0)-(src[a]||0));
        for(const k of L){if(got>=1-1e-9)break;const a=inv.take(src,k,1-got);D[k]+=a;got+=a}
        if(got<1-1e-9){R.ls-=got;short=true;break}R.ls--}}
    else while(R.ls>=1){const cyc=(R.lsN=(R.lsN||0)+1)%4,k=cyc===3?'ir':cyc%2?'cu':'fe',k2=k==='fe'?'cu':'fe';const a=inv.take(src,k,1),b=a<1?inv.take(src,k2,1-a):0;D[k]+=a;D[k2]+=b;if(a+b<1-1e-9){R.ls-=a+b;short=true;break}R.ls--}
    if(short){if(!R.starve||S.T-R.starve>120){if(R.owner==='player'||(!!S.player.sworn&&R.owner===S.player.sworn&&Math.random()<.2))feed(`${R.name} is short of ore for life support: its production and missile battery are offline until it's restocked.`,'warn')}R.starve=S.T;R.ls=Math.min(R.ls,3)}else R.starve=0}
  driftSeed()};
// ---- mining: Ferrite rocks first while the base is short of it
function pfxFeShort(R){const st=pfxMine(R)&&storeOf(R);return!!st&&(st.fe||0)<PFX.feWant}
function pfxFeRock(a){return!!a&&a.ore&&mainOre(a)==='fe'}
// in view: the crew's rock picker (1565_minespread.js) chooses among the Ferrite rocks
{const o=crewRock;crewRock=function(e,b){try{const R=e&&S.stations[e.crewR];if(pfxFeShort(R)&&W&&S.sectors[W.sid]){const L=mspRocks(S.sectors[W.sid],true).filter(pfxFeRock);if(L.length)return mspPick(e,L,b)}}catch(err){console.error(err)}return o.apply(this,arguments)}}
// a crew already on another rock moves to Ferrite when its hold is empty, the base is short and the system has Ferrite rock
{const o=crewThink;crewThink=function(e,dt){try{if(e&&e.job==='mine'&&!NET.cl&&e.ai&&e.ai.ast&&!pfxFeRock(e.ai.ast)&&invMass(e.cargo||{})<=0&&pfxFeShort(S.stations[e.crewR])&&W&&S.sectors[W.sid]&&mspRocks(S.sectors[W.sid],true).some(pfxFeRock))e.ai.ast=null}catch(err){}return o.apply(this,arguments)}}
// ---- crewTick: a laid-up crew pays its running cost as soon as the store has plate; and off screen (with the forge bonus,
// 1520_coltypes.js) crews cut rocks in the system's order, so while the base is short the Ferrite rocks go to the front for the
// call, and the system keeps its own order afterwards (less what was cut away)
{const o=crewTick;crewTick=function(){const swap=[];
  try{if(!NET.cl){for(const R of Object.values(S.stations||{})){if(!pfxMine(R)||!(R.crew||[]).length)continue;const st=storeOf(R)||R.stock;
        for(const c of R.crew)if(c.laid&&(st.plate||0)>=1)c.runK=Math.max(c.runK||0,1);
        const s=S.sectors[R.sid];if(s&&s.ast&&pfxFeShort(R)&&!swap.some(x=>x.s===s)){const orig=s.ast;s.ast=[...orig.filter(pfxFeRock),...orig.filter(a=>!pfxFeRock(a))];swap.push({s,orig})}}
      for(const c of S.cols||[]){if(c.owner!=='player'||!(c.crew||[]).length)continue;for(const m of c.crew)if(m.laid&&((c.store||{}).plate||0)>=1)m.runK=Math.max(m.runK||0,1)}}}catch(err){console.error(err)}
  try{return o.apply(this,arguments)}finally{for(const{s,orig}of swap){const left=new Set(s.ast);const keep=orig.filter(a=>left.has(a));for(const a of s.ast)if(!orig.includes(a))keep.push(a);s.ast=keep}}}}
// ---- the fighter hangar leaves one plate per crew in the store
function pfxKeep(R){return pfxMine(R)?(R.crew||[]).length:0}
{const o=hgTick;hgTick=function(){const hid=[];
  try{for(const id in S.stations){const R=S.stations[id],n=pfxKeep(R);if(!n)continue;const st=storeOf(R);if(!st)continue;const h=Math.min(n,st.plate||0);if(h>0){st.plate-=h;hid.push([st,h])}}}catch(err){console.error(err)}
  try{return o.apply(this,arguments)}finally{for(const[st,h]of hid)st.plate=(st.plate||0)+h}}}
{const o=hgWaitTxt;hgWaitTxt=function(R){const t=o.apply(this,arguments);try{const n=pfxKeep(R),w=R&&R.hgWait;if(t&&n&&w&&w.short&&w.short.plate)return t+` (${n} Alloy Plate ${n===1?'is':'are'} kept for the crews' running costs.)`}catch(e){}return t}}
// ---- the overseer: plate from your colony in the same system before it makes or orders any
function pfxColPlate(P){const out=[];for(const R of myDepots(P)){if(!(R.crew||[]).some(c=>c.laid))continue;const st=storeOf(R)||R.stock,want=Math.ceil((typeof OV==='object'?OV.plate:20)-(st.plate||0));if(want<1)continue;
    for(const c of S.cols||[]){if(c.sid!==R.sid||c.owner!=='player'||String(c.pid||'me')!==String(R.pid||'me')||!c.store)continue;let use=0;try{use=coRate(c,'plate')||0}catch(e){}
      const spare=Math.floor((c.store.plate||0)-Math.max(PFX.colKeep,use*PFX.colH)),n=Math.min(want,spare);if(n<1)continue;
      inv.add(st,'plate',inv.take(c.store,'plate',n));out.push(`${R.name}: ${ovfWho(P)} moved ${n} Alloy Plate from ${c.name} for the laid-up crews.`);break}}
  return out}
{const o=ovfPlate;ovfPlate=function(P){try{if(!NET.cl)for(const m of pfxColPlate(P))ovfLog(P,m)}catch(e){console.error(e)}return o.apply(this,arguments)}}
// ---- hiring pays the first running cost (Matt, 21 Dec 2026: "If I fire all of my 'laid up pilots' and hire new ones they at least
// mine for awhile until they hit the maintenance cost. That feels like a loophole."). A new crew (at a Depot, a Station or a colony)
// takes its first hour's Alloy Plate from the store as it signs on; with none there it signs on laid up and starts work as soon
// as the store has plate. The plate goes to the drift as every running cost does, so the ledger stays exact.
function pfxPayRun(st){if(!st||!haveIn(DEP.run,[st]))return false;takeFrom(DEP.run,[st]);const v=invVec(DEP.run);S.drift=S.drift||{};for(const e of RAWS)S.drift[e]=(S.drift[e]||0)+v[e];return true}
{const o=crewHire;crewHire=function(R,P,cls){const n0=R&&R.crew?R.crew.length:0;const m=o.apply(this,arguments);
  try{if(NET.cl||!String(m).startsWith('✓')||!R||!R.crew||R.crew.length<=n0)return m;const c=R.crew[R.crew.length-1],st=R.stock||(typeof storeOf==='function'?storeOf(R):null);
    if(pfxPayRun(st)){c.runK=0;c.laid=false;return m+` Its first ${ITEMS.plate.name} for running costs came from the store.`}
    c.runK=1;c.laid=true;return m+` It is laid up until the store has ${ITEMS.plate.name} for its running costs.`}catch(e){console.error(e)}return m}}
