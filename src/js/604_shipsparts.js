//@src 604_shipsparts.js
// ============================================================ every pilot flies a real hull and fits real parts (29 Nov 2026)
// The user (29 Nov 2026): "All non-faction power pilots must buy a hull and fit it with parts. All powers pilots do not purchase
// hulls but must install parts. This should increase supply and demand and makers more profitable. All parts should have an
// increase in price to help make makers solvent. You can also increase their starting treasury but I want to see a line where at
// least some companies are making money." And: "All things must come originally from Ore except credits and other abstract
// concepts ... No background freebies except where mentioned specifically", "Player ships can be purchased with pure credits
// (non capital vessels)". Economy design doc: claude.ai artifact 6fdd1aa0-0351-40da-b56f-47246396f015.
//   Parts: makers' parts cost more (CE.markup 1.5 -> 2.5: a maker now keeps about 1.1x its materials' cost on a sale, was
//          0.3x); a new or reborn maker starts with 25,000 cr (was 8,000); live makers in an old save get the difference once
//          (minted, the ledger counts it).
//   Power pilots: a power's pilots are its garrison fighters (2 part slots each: a weapon and a utility) and its merchants'
//          freighters (1: a cargo module). Its muster pool is their fitted parts, and the powers' refits now buy toward that
//          many (up to 8 a power every 5 minutes) instead of a flat 12-24 an hour; parts still wear out (CE.wear).
//   Independents: their hulls are built at the yard, not handed out: a newcomer, an upgrade and a rebuy after a loss take the
//          hull's materials (HULL_COST) from the yard's store (a freeport's warehouse, a power's stores at its capital) and
//          pay its price; the starter hulls have materials now too (and an AI price of 1.5x their materials' value; the
//          player's starters stay free, player ships are bought with credits). A hull traded in goes back to the yard's store;
//          a hull shot down falls as debris where it died. No materials at the yard: no hull (a newcomer waits, a pilot
//          who lost its ship waits at its freeport, checking every 5 minutes, and retires after 3 hours). The hulls in service are on the ledger ("AI hulls in service").
const SP={slotsFighter:2,slotsFreight:1,buyMax:8,markup:2.5,start:25000,purse:6000};
for(const k of['interceptor','skiff','courier'])if(!HULL_COST[k]||!Object.keys(HULL_COST[k]).length)HULL_COST[k]=k==='skiff'?{plate:6,wire:3,coil:1}:{plate:6,wire:4,coil:1};
CE.markup=SP.markup;CE.start=SP.start;if(typeof AIP==='object')AIP.max=SP.purse;
function spMat(cls){return HULL_COST[cls]||{}}
function spAiPrice(cls){if(!START_HULLS.includes(cls))return hullPrice(cls);let v=0;const m=spMat(cls);for(const k in m)v+=baseValue(k)*m[k];return Math.max(300,Math.round(v*1.5/50)*50)}
function spYard(R){if(!R)return null;return R.owner==='neutral'?dStore(R):S.econ.stock[R.owner]||null}
function spBuild(I,R,cls){const st=spYard(R),m=spMat(cls);if(!st||!haveIn(m,[st]))return false;takeFrom(m,[st]);I.hullMat={...m};return true}
function spScrap(I,R){const st=spYard(R);if(I.hullMat&&st)inv.addAll(st,I.hullMat);I.hullMat={}}
// ---- power pilots: how many part slots a power's ships fill, and the refit buying toward them
function spSlots(f){let n=0;for(const key of grSites()){const R=S.stations[key.slice(2)];if(!R||R.owner!==f)continue;n+=(GR.n[R.kind]||0)*SP.slotsFighter}
  n+=(S.traders||[]).filter(t=>t.side===f).length*SP.slotsFreight;return n}
function spFitted(f){return Object.values((S.corpFit||{})[f]||{}).reduce((a,b)=>a+b,0)}
{const o=ceRefitRate;ceRefitRate=function(f){const base=o.apply(this,arguments);try{const gap=Math.max(0,spSlots(f)-spFitted(f));return Math.min(SP.buyMax,gap)*3600/CE.refit.every}catch(e){return base}}}
// ---- independents: hulls from the yard
{const o=indNew;indNew=function(sid,role0){const R=S.stations[sid];const role=role0||'hauler';const cls=(IND.line[role]||IND.line.hauler)[0],st=spYard(R);
  if(!st||!haveIn(spMat(cls),[st])||(S.econ.treasury.neutral||0)<IND.stake+spAiPrice(cls))return null;
  const keep=IND.stake;IND.stake=keep+spAiPrice(cls);let I=null;try{I=o.apply(this,arguments)}finally{IND.stake=keep}
  if(I){if(!spBuild(I,R,I.cls)){indRetire(I);return null}transfer(indW(I),'neutral',spAiPrice(I.cls))}return I}}
{const o=indUpgrade;indUpgrade=function(I,R){const L=IND.line[I.role]||[],nx=L[L.indexOf(I.cls)+1],st=spYard(R);if(nx&&(!st||!haveIn(spMat(nx),[st])))return false;
  const old={...(I.hullMat||{})};const r=o.apply(this,arguments);if(r){I.hullMat=old;spScrap(I,R);spBuild(I,R,I.cls)}return r}}
{const o=indDown;indDown=function(I,cause,sid){const s=S.sectors[sid]||S.sectors[I.sector];if(I.hullMat){if(s)toDebris(s,I.hullMat);else inv.addAll(indStore(I),I.hullMat);I.hullMat={}}return o.apply(this,arguments)}}
{const o=indRetire;indRetire=function(I){if(I.hullMat&&Object.keys(I.hullMat).length)inv.addAll(indStore(I),I.hullMat);I.hullMat={};return o.apply(this,arguments)}}
{const o=indBack;indBack=function(I){const R=S.stations[I.port],lost=I.lost||I.cls,first=(IND.line[I.role]||[])[0],st=spYard(R);
  const canLost=st&&haveIn(spMat(lost),[st]),canFirst=st&&haveIn(spMat(first),[st]);if(!canLost&&!canFirst){if(R&&S.T-(I.downT||(I.downT=S.T))<3*3600){I.back=S.T+300;return}indRetire(I);return}I.downT=0;
  if(!canLost&&START_HULLS.includes(lost)===false){I.lost=first}
  const r=o.apply(this,arguments);if(I.cls&&R&&I.st==='dock'&&indAll().includes(I)&&indAlive(I)&&!(I.hullMat&&Object.keys(I.hullMat).length)){if(START_HULLS.includes(I.cls)){const p=spAiPrice(I.cls);if(indPurse(I)<p||!spBuild(I,R,I.cls)){indRetire(I);return r}transfer(indW(I),'neutral',p)}else if(!spBuild(I,R,I.cls)){indRetire(I);return r}}return r}}
// ---- the ledger: AI hulls in service
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['AI hulls in service']=rawZ();for(const I of(S.ind&&S.ind.list)||[])if(I.hullMat)invVec(I.hullMat,L);for(const e of RAWS)r.tot[e]+=L[e]}catch(e){}return r},'604_shipsparts');}
// ---- old saves: the independents already flying get their hulls' materials recorded as built (minted into the ledger once,
// the one time this is allowed: those hulls were made before materials counted), and live makers get the new start
{const o=migrate;migrate=function(){const r=o.apply(this,arguments);try{if(S&&!S.spV&&!S.training){S.spV=1;
  for(const I of(S.ind&&S.ind.list)||[])if(I.cls&&!I.hullMat)I.hullMat={...spMat(I.cls)};
  if(S.corp&&S.T>120)for(const m in MAKERS){const c=ceOf(m);if(!c||c.dead)continue;const add=Math.max(0,SP.start-8000);S.econ.treasury[ceW(m)]=(S.econ.treasury[ceW(m)]||0)+add}
  const l=ledger();S.ledger0={tot:l.tot,credits:l.credits}}}catch(e){console.error(e)}return r}}
// the Compact capitalises the freeports' makers (25,000 cr each now) and stakes the independents: it starts with 350,000 cr
// (was 150,000)
{const o=neutralInit;neutralInit=function(){const r=o.apply(this,arguments);S.econ.treasury.neutral=(S.econ.treasury.neutral||0)+200000;return r}}
// ---- the powers' merchant and logistics hulls (user, 29 Nov 2026: "2 yes all of them"). Every other power ship is already
// built from a kit taken from its stores (loadout: garrisons, patrols, raids, offensives, miners; capitals from their load).
// A merchant's freighter or bulker now is too: setting off, it takes its hull's materials (HULL_COST) from its power's stores
// (S.econ.fleet, then S.econ.stock); with none there, the run is called off and its cargo goes back where it came from.
// Arrived, the hull goes back into the power's stores; shot down or caught by raiders, it falls as salvage where it was.
// Hulls under way are on the ledger (S.trHull, "AI hulls in service").
function spTrSrcs(f){return[S.econ.fleet[f],S.econ.stock[f]].filter(Boolean)}
// a run called off before it leaves: the goods go back onto the shelf they were bought from, and a freeport refunds what the
// merchant paid it (the Compact sold them at its price plus 6%); nothing reaches the power's stores without being flown there
function spTrCancel(t){S.traders=S.traders.filter(x=>x!==t);const A=S.stations[t.from];let back=null;try{back=A?mkStock(A):null}catch(e){}
  const k=t.item,n=(t.load&&t.load[k])||0;if(A&&A.owner==='neutral'&&n>0){let pr=0;try{pr=Math.ceil(stPrice(A,k)*1.06)}catch(e){}if(pr>0)transfer('neutral',t.side,pr*n)}
  if(A&&n>0&&A.mk)A.mk[k]=(A.mk[k]||0)+n;inv.addAll(back||(A?dStore(A):S.econ.stock[t.side]),t.load||{});t.load={}}
// Each power has a merchant fleet: built hulls in a pool (S.trPool[f], counts by class), 8 freighters and 4 bulkers at the
// start of a galaxy (part of its starting state, like its stations). A merchant setting off takes a hull from the pool (the
// other class if its own is out); with the pool empty it builds one from the power's stores, and with no materials there the
// run is called off. Arrived, the hull goes back into the pool; lost, its materials fall as salvage where it died.
const SP_TRPOOL={freighter:8,bulker:4};
function spTrPool(f){S.trPool=S.trPool||{};return S.trPool[f]||(S.trPool[f]={freighter:0,bulker:0})}
function spTrCheck(){S.trHull=S.trHull||{};
  for(const t of(S.traders||[]).slice()){if(!t||!FAC_IDS.includes(t.side)||t.own)continue;if(S.trHull[t.id])continue;
    const pool=spTrPool(t.side),want=HULL_COST[t.cls]?t.cls:'freighter',alt=want==='bulker'?'freighter':'bulker';let cls=null;
    if((pool[want]||0)>0)cls=want;else if((pool[alt]||0)>0)cls=alt;
    if(cls){pool[cls]--;S.trHull[t.id]={f:t.side,cls,kit:{...HULL_COST[cls]},sid:t.sector}}
    else if(takeFrom(HULL_COST[want]||{},spTrSrcs(t.side)))S.trHull[t.id]={f:t.side,cls:want,kit:{...HULL_COST[want]},sid:t.sector};
    else spTrCancel(t)}
  for(const id in S.trHull){const H=S.trHull[id],t=(S.traders||[]).find(x=>String(x.id)===id);if(t){H.sid=t.sector;continue}
    if(H.home&&H.cls){const pool=spTrPool(H.f);pool[H.cls]=(pool[H.cls]||0)+1}
    else if(H.home)inv.addAll(S.econ.stock[H.f]||(S.econ.stock[H.f]={}),H.kit);
    else{const s=S.sectors[H.sid];if(s)toDebris(s,H.kit);else inv.addAll(S.econ.stock[H.f]||(S.econ.stock[H.f]={}),H.kit)}delete S.trHull[id]}}
{const o=traderArrive;traderArrive=function(t){try{const H=S.trHull&&S.trHull[t.id];if(H)H.home=1}catch(e){}return o.apply(this,arguments)}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training)spTrCheck()}catch(e){console.error(e)}return r},'604_shipsparts');}
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['AI hulls in service']||(r.L['AI hulls in service']=rawZ());const v=rawZ();for(const id in S.trHull||{})invVec(S.trHull[id].kit,v);for(const f in S.trPool||{})for(const c in S.trPool[f])for(let i=0;i<(S.trPool[f][c]||0);i++)invVec(HULL_COST[c]||{},v);for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}catch(e){}return r},'604_shipsparts');}
// the starting merchant fleets (new galaxies and saves from before 30 Nov 2026); the ledger is rebased with them
{const o=migrate;migrate=function(){const r=o.apply(this,arguments);try{if(S&&!S.trPoolV&&!S.training){S.trPoolV=1;for(const f of FAC_IDS){const p=spTrPool(f);for(const c in SP_TRPOOL)p[c]=(p[c]||0)+SP_TRPOOL[c]}const l=ledger();S.ledger0={tot:l.tot,credits:l.credits}}}catch(e){console.error(e)}return r}}
// ---- no one-off contractors (user, 29 Nov 2026: "the one off contractor should be an actual pilot with an actual hull"): a
// posted job no free independent can take brings a new independent out of the nearest freeport that can build its hull (a
// real pilot with a purse and a hull from the yard's materials); if none can, the job waits (2 minutes) instead of going to
// a Compact contractor or a power's pilot with no ship behind it.
function spPortsNear(sid){return FREEPORTS.map(F=>F.sid).filter(id=>isFreeF(S.stations[id])).sort((a,b)=>indHops(sid,a)-indHops(sid,b))}
{const o=pjTick;pjTick=function(){try{if(indOn()&&!S.unb&&!NET.cl)for(const j of pjList()){if(j.state!=='open'||S.T<j.claimAt)continue;const R=S.stations[j.sid];if(!R||R.owner!=='player')continue;
      if(indTake(j))continue;const role=indRoleOfJob(j.kind);let I=null;for(const sid of spPortsNear(R.sid)){if(indHops(sid,R.sid)>8)break;I=indNew(sid,role);if(I)break}
      if(!I)j.claimAt=S.T+120}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// ---- troops: colonies raise the companies the powers and planetary wars use (pwTroopTick). The exception (user, 29 Nov 2026):
// "The assault bays and troop bay module come with troops for free this is an exception": an Assault Bay or a corvette's Troop
// Bay is filled at docks, free, as before.
// worn parts are scrapped, not blown apart: they still fall as salvage, but they don't feed the Brood's surge (which grows
// from the war's wreckage; 30 to 100 worn parts an hour in the powers' space let the Brood win half the galaxies)
{const o=ceRefit;ceRefit=function(){const k=STRAT_SURGE_SKIP;STRAT_SURGE_SKIP=true;try{return o.apply(this,arguments)}finally{STRAT_SURGE_SKIP=k}}}
{const o=indWear;indWear=function(){const k=STRAT_SURGE_SKIP;STRAT_SURGE_SKIP=true;try{return o.apply(this,arguments)}finally{STRAT_SURGE_SKIP=k}}}
