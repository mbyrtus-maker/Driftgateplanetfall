//@src 448_colonies.js
// ============================================================ Planetfall stage 3: colonies (23 Nov 2026)
// The user: "Growth needs stages (town --> city) probably a few levels. Players can setup hauling routes to supply colonies via
// AI haulers. Supply lines, blockades etc take on new meaning for colonies." Stage 3 answers: four stages (Outpost, Town, City,
// Metropolis); colonies need Plate, Gas, Food and Medical and pay out credits and a specialty (ore, gas or parts); the player
// and the three powers found them. Food is farmed from Biomass on jungle and ocean worlds (and sold by the freeports); Med
// Supplies are made from Solvene, Kryon and Conduit. Biomass regrows opposite to colony size.
//
//  - One colony per planet. Population in thousands: Outpost 1–5k, Town 5–25k, City 25–80k, Metropolis 80–200k.
//  - Needs (per 1,000 people per hour): Food 0.6 and Alloy Plate 0.15 from the start; Med Supplies 0.1 from Town; Fuel Cells
//    0.05 from City; Plasma Cells and Catalyst 0.02 each at a Metropolis. What's eaten goes to the drift (the ledger stays exact).
//  - Every need in stock: population grows 20% an hour; at the next stage's floor and 30 minutes supplied, it moves up.
//    Two or more needs short for 30 minutes: population falls and unrest rises; under the stage's floor for 30 minutes, it
//    drops a stage.
//  - Pays out: tax (credits through the Freeport Compact's trade, less with unrest) and a specialty into its store: the
//    planet's ore (solid worlds) or gas (gas giants), turned into Alloy Plate and Conduit from City up; jungle and ocean
//    colonies farm Food from the local Biomass, more than a small colony eats.
//  - Supply: the powers ship supplies to their colonies by convoy and take the surplus home. You set a supply route on your
//    colony (a vault or your own station as the source, a stock target in hours); Compact haulers fly it.
//  - Blockade: when a power hostile to the colony's owner holds the planet's system, no supply convoy is sent and the colony
//    lives off its stock.
//  - Founding: a Colony Kit (190 t: a Heavy Hauler's load), F on the ground of a solid world or over a gas giant's clouds, on a
//    planet with no colony, in a system no hostile power holds. Each power starts with a Town on one of its planets and may
//    found a second later.
const CO={st:['Outpost','Town','City','Metropolis'],floor:[1,5,25,80],cap:[5,25,80,200],
  need:{food:.6,plate:.15,med:.1,fcell:.05,pcell:.02,catal:.02},needAt:{food:0,plate:0,med:1,fcell:2,pcell:3,catal:3},
  grow:.2,shrink:.08,up:1800,down:1800,short:1800,farm:.9,out:1,tax:6,aiHrs:2,aiFill:6,routeHrs:6,
  bioCap:{jungle:9000,ocean:7000},bioRe:30,reK:[1,.75,.5,.25,.1],dockR:2500,aiMax:2,
  seedFac:{food:60,med:30},seedFp:{food:120,med:20}};
const CO_SPEC={rock:['fe','cu','ir'],jungle:['cu','nu','ir'],ocean:['ir','xc'],ice:['xc','ir','au']};
function coH(){return 10/3600}
function coOf(sid){return(S.cols||[]).find(c=>c.sid===sid)||null}
function coById(id){return(S.cols||[]).find(c=>c.id===id)||null}
function coNeeds(c){return Object.keys(CO.need).filter(k=>CO.needAt[k]<=c.stage)}
function coRate(c,k){return CO.need[k]*c.pop}
function coHours(c,k){const r=coRate(c,k);return r>0?(c.store[k]||0)/r:99}
function coStage(c){return CO.st[c.stage]}
function coPop(c){return c.pop>=10?Math.round(c.pop)+'k':c.pop.toFixed(1)+'k'}
function coSide(o){return o==='player'?sideNorm('player'):o}
function coBlocked(c){const R=S.stations[c.sid];return!!(R&&R.owner&&R.owner!=='neutral'&&hostile(coSide(c.owner),R.owner)&&R.owner!==coSide(c.owner))}
// where a colony stands: chosen once per planet, 2.5–4.5 km out from under the ring
function coSpot(sid){const r=prRng(prHash('co'+sid)),a=r()*TAU,d=600+r()*1000;return{x:Math.round(Math.cos(a)*d),z:Math.round(Math.sin(a)*d)}}
function coPos(c){const P=coPad(c);if(P)return P;let h=0;try{h=pfH(c.sid,c.x,c.z)}catch(e){}if(pfGas(c.sid))h=Math.max(h,0)+40;else if(PLANETS[c.sid].type==='ocean')h=Math.max(h,0);return{x:c.x,y:PF.Y+h,z:c.z}}
const CO_NAMES=['Landing','Haven','Reach','Hold','Harbour','Rest','Crossing','Rise'];
function coMake(owner,sid,pop,stage,store,x,z){const sp=x==null?coSpot(sid):{x,z},r=prRng(prHash('cn'+sid));
  const c={id:S.colN=(S.colN||1)+1,sid,owner,name:`${PLANETS[sid].name} ${CO_NAMES[Math.floor(r()*CO_NAMES.length)]}`,pop,stage,store:store||{},kit:{colkit:1},acc:{},unrest:0,okT:0,shortT:0,lowT:0,t0:S.T,x:sp.x,z:sp.z,route:null,tax:0};
  (S.cols=S.cols||[]).push(c);return c}
// ---- biomass: jungle and ocean worlds; it regrows from the drift, fastest with no colony, slowest at a Metropolis
function coBioInit(){S.bio=S.bio||{};for(const sid in PLANETS){const ty=PLANETS[sid].type;if(CO.bioCap[ty]&&!S.bio[sid])S.bio[sid]={amt:CO.bioCap[ty],cap:CO.bioCap[ty]}}}
function coBioTick(){const D=S.drift=S.drift||{};for(const id in S.sectors){const d=S.sectors[id].debris;if(d&&d.bm>0){D.bm=(D.bm||0)+d.bm;d.bm=0}}
  for(const sid in S.bio||{}){const B=S.bio[sid],c=coOf(sid),k=CO.reK[c?c.stage+1:0];const n=Math.min(Math.floor(D.bm||0),Math.floor(CO.bioRe*k),B.cap-B.amt);if(n>0){B.amt+=n;D.bm-=n}}}
// ---- the ledger: every colony's store and its founding kit, and the biomass
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Colonies']=rawZ();for(const c of S.cols||[]){invVec(c.store,L);invVec(c.kit||{},L)}for(const sid in S.bio||{})L.bm+=S.bio[sid].amt;for(const e of RAWS)r.tot[e]+=L[e]}catch(e){console.error(e)}return r},'448_colonies');}
// ---- a galaxy starts with a Town for each power, six hours stocked; food and med seed stocks
function coAiHome(f){const T=territory(f),home=FAC_HOME(f),L=Object.keys(PLANETS).filter(sid=>DEF[sid]&&!coOf(sid));const sc=sid=>(T.has(sid)?0:10)+(HOP[home]?HOP[home][sid]:9)+(PLANETS[sid].type==='gas'?3:['jungle','ocean'].includes(PLANETS[sid].type)?0:1);
  return L.sort((a,b)=>sc(a)-sc(b))[0]||null}
function coSeed(){coBioInit();S.cols=S.cols||[];for(const f of FAC_IDS){const st=S.econ.stock[f];if(st)inv.addAll(st,CO.seedFac);if((S.cols||[]).some(c=>c.owner===f))continue;const sid=coAiHome(f);if(!sid)continue;
    const c=coMake(f,sid,8,1,{});for(const k of coNeeds(c))c.store[k]=Math.ceil(coRate(c,k)*CO.aiFill)}
  try{for(const st of fpStores())inv.addAll(st,CO.seedFp)}catch(e){}}
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);try{if(S&&!S.training){coSeed();S.colV=1;const l=ledger();S.ledger0={tot:l.tot,credits:l.credits}}}catch(e){console.error(e)}return r}}
{const o=migrate;migrate=function(st){const r=o.apply(this,arguments);try{if(S&&!S.colV&&!S.training){coSeed();S.colV=1;const l=ledger();S.ledger0={tot:l.tot,credits:l.credits}}}catch(e){console.error(e)}return r}}
// ---- a colony's ten seconds
function coBurn(st,k,n){inv.take(st,k,n);const v=invVec({[k]:n}),D=S.drift=S.drift||{};for(const e of RAWS)D[e]=(D[e]||0)+v[e]}
function coTick(c){const h=coH(),st=c.store,ty=PLANETS[c.sid].type,dk=c.sabDark>S.T?0:1;let short=0;
  // (8 Dec 2026) a sabotaged power plant (c.sabDark): the works stop (no farming, no output, no workshops, no tax); people still eat
  for(const k of coNeeds(c)){c.acc[k]=(c.acc[k]||0)+coRate(c,k)*h;const n=Math.floor(c.acc[k]);if(n>0){const g=Math.min(n,st[k]||0);if(g>0)coBurn(st,k,g);c.acc[k]-=n}if((st[k]||0)<1)short++}
  // farming: Food from the local Biomass (3 t a crate)
  const B=S.bio&&S.bio[c.sid];if(B){c.acc.farm=(c.acc.farm||0)+CO.farm*Math.min(c.pop,40)*h*(1-c.unrest*.5)*dk;while(c.acc.farm>=1&&B.amt>=3){B.amt-=3;inv.add(st,'food',1);c.acc.farm-=1}if(c.acc.farm>=1)c.acc.farm=1}
  // the specialty: the planet's ore or gas (from its deposits and wells; the claimed ones belong to their rigs), parts from City up
  c.acc.out=(c.acc.out||0)+CO.out*c.pop*h*(1-c.unrest*.5)*dk;while(c.acc.out>=1){const L=prSites(c.sid).filter(s=>!s.rig&&prAmt(s)>0);if(!L.length){c.acc.out=0;break}const s=L.sort((a,b)=>prAmt(b)-prAmt(a))[0];let k;
    if(s.m){const w={};for(const g in s.m)if(s.m[g]>0)w[g]=s.m[g];k=wpick(w);s.m[k]--}else{k=s.k;s.amt--}inv.add(st,k,1);c.acc.out-=1}
  if(c.stage>=2&&dk){craftAbstract(st,'plate',2,400);craftAbstract(st,'wire',1,200)}
  // growth and decline
  if(!short){c.okT+=10;c.pop=Math.min(CO.cap[c.stage],c.pop*(1+CO.grow*h));c.unrest=Math.max(0,c.unrest-.002)}else c.okT=0;
  if(short>=2){c.shortT+=10;if(c.shortT>CO.short){c.pop=Math.max(.5,c.pop*(1-CO.shrink*h));c.unrest=Math.min(1,c.unrest+.003)}}else c.shortT=Math.max(0,c.shortT-10);
  if(c.stage<3&&c.pop>=CO.floor[c.stage+1]*.999&&c.okT>=CO.up){c.stage++;c.okT=0;c.lowT=0;coNews(c,`${c.name} on ${PLANETS[c.sid].name} has grown into a ${coStage(c)} (${coPop(c)} people).`,'good')}
  if(c.pop<CO.floor[c.stage]&&c.stage>0){c.lowT+=10;if(c.lowT>=CO.down){c.stage--;c.lowT=0;coNews(c,`${c.name} on ${PLANETS[c.sid].name} has shrunk to a ${coStage(c)}: short of supplies too long.`,'bad')}}else c.lowT=0;
  // tax, through the Compact's trade with the colony (zero-sum: from the Compact's treasury)
  c.tax+=CO.tax*c.pop*h*(1-c.unrest)*dk;const n=Math.floor(c.tax);if(n>0){coMint(c,n);c.tax-=n}}
function coNews(c,msg,kind){if(c.owner==='player'||S.player.sector===c.sid||covered(c.sid))feed(msg,c.owner==='player'?kind:'info')}
// ---- supply and output by convoy
function coWant(c,hrs,src){const load={};for(const k of coNeeds(c)){const need=Math.ceil(coRate(c,k)*hrs)-(c.store[k]||0);if(need<=0)continue;const n=Math.min(need,Math.max(0,(src[k]||0)-(c.owner==='player'?0:8)));if(n>0)load[k]=n}return load}
function coAiLogistics(c){const f=c.owner,home=FAC_HOME(f),st=S.econ.stock[f];if(!home||!st||!trPath(home,c.sid))return;
  const keyI='col:'+c.id;if(!haulBusy(keyI)&&!coBlocked(c)&&coNeeds(c).some(k=>coHours(c,k)<CO.aiHrs)){const load=coWant(c,CO.aiFill,st);if(Object.keys(load).length){for(const k in load)inv.take(st,k,load[k]);const t=haulSend(f,home,c.sid,load,keyI,'colony supplies');if(t)t.colId=c.id;else inv.addAll(st,load)}}
  const keyO='colo:'+c.id;if(!haulBusy(keyO)){const load={};let m=0;const need=new Set(coNeeds(c));for(const k in c.store){if(need.has(k)&&k!=='food')continue;const keep=k==='food'?Math.ceil(coRate(c,'food')*CO.aiFill*1.5):0,n=(c.store[k]||0)-keep;if(n>0){load[k]=n;m+=mass(k)*n}}
    if(m>=80){for(const k in load)inv.take(c.store,k,load[k]);const t=haulSend(f,c.sid,home,load,keyO,'colony goods');if(!t)inv.addAll(c.store,load)}}}
// your supply route: from a vault or one of your stations, by Compact hauler
function coSrcStore(src){const P=S.player;if(!src)return null;if(src.startsWith('v:')){const k=src.slice(2);return P.vaultAt===k?P.vault:(P.vaults||{})[k]||null}if(src.startsWith('s:')){const R=S.stations[src.slice(2)];return R&&R.owner==='player'?(R.stock=R.stock||{}):null}return null}
function coSrcSid(src){if(src.startsWith('v:'))return vaultSid(src.slice(2));return src.slice(2)}
function coSrcName(src){try{if(src.startsWith('v:'))return'Vault at '+vaultName(src.slice(2));const R=S.stations[src.slice(2)];return R?R.name:'?'}catch(e){return'?'}}
function coSources(){const P=S.player,L=[];const vs=new Set(Object.keys(P.vaults||{}));if(P.vaultAt)vs.add(P.vaultAt);for(const k of vs)L.push('v:'+k);for(const id in S.stations)if(S.stations[id].owner==='player')L.push('s:'+id);return L}
function coRoute(c){const r=c.route;if(!r||haulBusy('colr:'+c.id))return;if(coBlocked(c)){r.st='blockaded';return}const src=coSrcStore(r.src);if(!src){r.st='source gone';return}const from=coSrcSid(r.src);if(!from||!trPath(from,c.sid)){r.st='no route';return}
  if(!coNeeds(c).some(k=>coHours(c,k)<r.hrs*.6)){r.st='stocked';return}const load=coWant(c,r.hrs,src);if(!Object.keys(load).length){r.st='source empty';return}
  for(const k in load)inv.take(src,k,load[k]);const t=from===c.sid?null:haulSend('neutral',from,c.sid,load,'colr:'+c.id,'colony supplies');if(t){t.colId=c.id;r.st='hauler on the way';r.n=(r.n||0)+1}else{inv.addAll(c.store,load);r.st='delivered'}}
{const o=haulArrive;haulArrive=function(t){try{if(t&&t.colId){const c=coById(t.colId);if(c){cvEnd(t,true);inv.addAll(c.store,t.load);t.load={};if(c.owner==='player'&&c.route)c.route.st='delivered';return}}
  if(t&&t.cbuild&&(t.load||{}).colkit>0&&!coOf(t.cbuild)){cvEnd(t,true);inv.take(t.load,'colkit',1);const c=coMake(t.side,t.cbuild,2,0,{});inv.addAll(c.store,t.load);t.load={};coNews(c,`${sideName(t.side)} founded a colony on ${PLANETS[c.sid].name}: ${c.name}.`,'info');return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the powers found a second colony once they can spare a kit
function coAiFound(f){const st=S.econ.stock[f];if(!st||S.T<2400||Math.random()>.05||haulBusy('cb:'+f))return;if((S.cols||[]).filter(c=>c.owner===f).length>=CO.aiMax)return;
  const L=prAiPlanets(f).filter(sid=>!coOf(sid)&&pfSolid(sid)&&!hostileStationAt(sid,f));if(!L.length)return;
  if(!(st.colkit>0)&&(st.frame||0)>=3&&(st.plate||0)>=150&&(st.wire||0)>=40)craftAbstract(st,'colkit',1,1);if(!(st.colkit>0)||(st.food||0)<40||(st.plate||0)<20)return;
  const sid=L.sort((a,b)=>(['jungle','ocean'].includes(PLANETS[b].type)?1:0)-(['jungle','ocean'].includes(PLANETS[a].type)?1:0))[0],home=FAC_HOME(f);if(!trPath(home,sid))return;
  const load={colkit:inv.take(st,'colkit',1),food:inv.take(st,'food',30),plate:inv.take(st,'plate',20)};const t=haulSend(f,home,sid,load,'cb:'+f,'colony kit');if(t)t.cbuild=sid;else inv.addAll(st,load)}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.colV){coBioInit();for(const c of(S.cols||[]).slice()){coTick(c);if(FAC_IDS.includes(c.owner))coAiLogistics(c);else if(c.owner==='player')coRoute(c)}
  for(const f of FAC_IDS)coAiFound(f);coBioTick()}}catch(e){console.error(e)}return r},'448_colonies');}
// ---- founding your own: F with a Colony Kit aboard
// (24 Nov: also from the build menu, Command → Build here, which used to look only for a Lair spot; coFoundHere returns true when it
// handled the press, false to let F do its other jobs)
// (user, 25 Nov 2026: "Need to be able to establish a colony without landing. once I landed and made a colony I instantly was
// destroyed as buildings spawned on top of me") founding works from the air, anywhere under 3 km over the ground, and the colony
// is laid out ahead of you, its centre 900 m off (the first buildings start 165 m from the centre), never under your ship; for
// ten seconds after, its buildings push you clear instead of wrecking you
const CO_FD={agl:3000,off:900,ring:1700,grace:10};
function coFoundSite(p){const f=qRot(p.q,0,0,1,{x:0,y:0,z:0});let a0=Math.atan2(f.x,f.z);if(!isFinite(a0))a0=0;
  for(let i=0;i<12;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/6,x=p.x+Math.sin(a)*CO_FD.off,z=p.z+Math.cos(a)*CO_FD.off;
    if(Math.abs(x)>PF.EDGE-2200||Math.abs(z)>PF.EDGE-2200||hyp(x,z)<CO_FD.ring)continue;return{x:Math.round(x),z:Math.round(z)}}return null}
function coFoundHere(viaF){const P=S.player,p=W&&W.player;if(p&&!NET.cl&&(P.cargo.colkit||0)>0&&pfIn(p)&&pfSurf(W.sid)&&!S.player.docked){const sid=W.sid;
  if(coOf(sid)){if(!(P.cargo.rigkit>0)||!viaF){flash(`${PLANETS[sid].name} already has a colony (${coOf(sid).name}). One per planet.`,true);return true}return false}
  const why=coFoundWhy();if(why){flash('Found a colony: '+why+'.',true);return true}
  const site=coFoundSite(p);inv.take(P.cargo,'colkit',1);const c=coMake('player',sid,2,0,{},site.x,site.z);for(const k of['food','plate','med'])if((P.cargo[k]||0)>0)inv.add(c.store,k,inv.take(P.cargo,k,P.cargo[k]));
  W.coGrace=W.t+CO_FD.grace;SFX.clunk&&SFX.clunk();flash(`${c.name} is founded ahead of you: an Outpost of 2,000 people. Keep it in Food and Alloy Plate; dock (F) at its pad to set a supply route.`);feed(`You founded ${c.name} on ${PLANETS[sid].name}.`,'good');save();return true}
  return false}
{const o=pfCrash;pfCrash=function(e,what){if(what==='a building'&&W&&W.coGrace>W.t)return false;return o.apply(this,arguments)}}
{const o=prKey;prKey=function(){if(coFoundHere(true))return true;return o.apply(this,arguments)}}
{const o=requestBuild;requestBuild=function(){const p=W&&W.player;if(p&&typeof pfIn==='function'&&pfIn(p)&&pfSurf(W.sid)){if((S.player.cargo.colkit||0)>0){coFoundHere(false);return}flash('On a planet the build menu founds a colony: bring a Colony Kit (a Heavy Hauler\'s load) under 3 km over the ground and build; it is laid out ahead of you. Rigs go down with F.',true);return}return o.apply(this,arguments)}}
// ---- docking at a colony
function coNear(){const p=W&&W.player;if(!p||!pfIn(p)||!pfSurf(W.sid))return null;const c=coOf(W.sid);if(!c)return null;const q=coPos(c),d=hyp(q.x-p.x,q.y-p.y,q.z-p.z);return d<=CO.dockR?{c,d}:null}
{const o=dockChoice;dockChoice=function(){const r=o.apply(this,arguments);try{const n=coNear();if(n&&!S.player.docked&&(!r||r.k==='land'||(r.k==='rig'&&n.d<r.d)))return{k:'col',e:n.c,d:n.d}}catch(e){}return r}}
{const o=tryDock;tryDock=function(){try{if(!(W&&W.docking)){const ch=dockChoice();if(ch&&ch.k==='col')return coDock(ch.e)}}catch(e){console.error(e)}return o.apply(this,arguments)}}
function coDock(c){const P=S.player,p=W.player;   /* a guest lands too (3 Dec 2026, user: guests should be able to use the hotel); the host checks the landing (hDock, 607_hotel.js) */if(hyp(p.vx,p.vy,p.vz)>260){flash('Too fast for the colony\'s pad. Slow below 260 m/s.',true);return false}
  if(c.owner!=='player'&&hostile('player',c.owner)){flash(`${c.name} won't let a hostile ship land.`,true);return false}
  if(p.stealth){p.stealth=false;p.masked=false;p.maskR=0}if(p.landed)p.landed=null;recallPlayerDrones();W.tgt=null;coLandStart(c);return true}
function coDockNow(c){const P=S.player,p=W.player;const q=coPos(c);p.x=q.x;p.y=q.y+(p.st.radius||12)+2;p.z=q.z;p.vx=p.vy=p.vz=0;
  P.docked='col';P.colId=c.id;SFX.clunk&&SFX.clunk();openDock('home')}
{const o=dockCtx;dockCtx=function(){const P=S.player;if(P.docked!=='col')return o.apply(this,arguments);const c=coById(P.colId);
  if(!c)return{kind:'col',name:'Lost colony',sub:'',owner:'neutral',market:null,wallet:null,fee:false,forge:false,fab:false,storage:{},storageName:'Store',hulls:false,contracts:false,fortify:false,works:false,col:null};
  const mine=c.owner==='player';return{kind:'col',name:c.name,sub:`${mine?'Your colony':sideName(c.owner)+' colony'} · ${coStage(c)} of ${coPop(c)} · ${PLANETS[c.sid].name}`,owner:c.owner,market:null,wallet:null,fee:false,forge:false,fab:false,storage:c.store,storageName:mine?'Colony store':'Colony store (theirs)',hulls:false,contracts:false,fortify:false,works:false,col:c,colMine:mine}}}
{const o=undock;undock=function(){const P=S.player;if(P.docked!=='col')return o.apply(this,arguments);const c=coById(P.colId);P.docked=null;P.colId=null;$('dock').hidden=true;const p=W.player;p.alive=true;
  if(c)coTakeoffStart(c);else{p.y+=300;p.pfSpd=(pfAero(p.cls,p.st).stall||80)*1.5}
  setTimeout(launchPlayerDrones,0);save()}}
{const o=mpDockedNow;mpDockedNow=function(P){return P&&P.docked==='col'?true:o.apply(this,arguments)}}
// resuming at a colony's pad (a load, or a guest rejoining): the ship sits on the pad and the dock opens (11 Dec 2026: a guest
// who rejoined there was dropped into flight while the host kept them landed, so they could neither fly nor land again)
{const o=dockResume;dockResume=function(mp){const P=S.player;if(P.docked!=='col')return o.apply(this,arguments);const c=coById(P.colId),p=W.player;
  if(!c||c.sid!==W.sid||!p)return false;const q=coPos(c);p.x=q.x;p.y=q.y+(p.st.radius||12)+2;p.z=q.z;p.vx=p.vy=p.vz=0;P.x=p.x;P.y=p.y;P.z=p.z;return true}}
// what a foreign colony pays for its needs: base value, up to 2.5x when it's running out
function coPrice(c,k){const hr=coHours(c,k);return Math.ceil(baseValue(k)*(1.3+1.2*clamp(1-hr/CO.aiFill,0,1)))}
function coHtml(c,P){const mine=P&&c.owner==='player',ns=coNeeds(c);let h=`<div class="rcard"><div class="rt"><span>${esc(c.name)} · ${esc(PLANETS[c.sid].name)}</span><span class="rv">${coStage(c)} · ${coPop(c)} people</span></div>`;
  const nx=c.stage<3?`Next: ${CO.st[c.stage+1]} at ${CO.floor[c.stage+1]}k people, every need in stock for 30 min${c.okT>0?` (${Math.min(30,Math.floor(c.okT/60))} min so far)`:''}.`:'The largest a colony grows.';
  h+=`<div class="note" style="margin:6px 0">${nx} Unrest ${Math.round(c.unrest*100)}%.${coBlocked(c)?' <b style="color:#ff8f6b">Blockaded</b>: '+esc(sideName(S.stations[c.sid].owner))+' holds the system, so no supply convoy gets through.':''}${c.paid?` Tax paid so far: ${fmt(c.paid)} cr.`:''}</div>`;
  h+=`<div class="tblw"><table class="t"><thead><tr><th>Need</th><th class="r">Stock</th><th class="r">Per hour</th><th class="r">Hours left</th>${mine?'':'<th class="r">Pays</th><th></th>'}</tr></thead><tbody>`;
  for(const k of ns){const hr=coHours(c,k),have=P.cargo[k]||0;h+=`<tr><td class="iname">${esc(ITEMS[k].name)}</td><td class="r num">${c.store[k]||0}</td><td class="r num">${coRate(c,k).toFixed(1)}</td><td class="r num" style="color:${hr<1?'#ff8f6b':hr<3?'#f0b24a':'inherit'}">${hr>=99?'—':hr.toFixed(1)}</td>${mine?'':`<td class="r num">${fmt(coPrice(c,k))} cr</td><td><button class="btn sm" data-act="col" data-arg="sell:${k}" ${have?'':'disabled'}>Sell ${have||''}</button></td>`}</tr>`}
  h+=`</tbody></table></div>`;
  const sp=Object.keys(c.store).filter(k=>!ns.includes(k)&&c.store[k]>0);if(sp.length)h+=`<div class="note" style="margin:8px 0 0">In store besides its needs: ${sp.map(k=>`${c.store[k]} ${esc(ITEMS[k].name)}`).join(', ')}${mine?' (load it in Storage)':''}.</div>`;
  if(mine){const r=c.route,L=coSources();h+=`<div class="rt" style="margin-top:12px"><span>Supply route</span><span class="rv">${r?esc(r.st||'set'):'none'}</span></div><div class="note" style="margin:4px 0 6px">Compact haulers carry the colony's needs from the source whenever it drops below about ${r?Math.round(r.hrs*.6):4} hours. The haul flies the lanes and can be raided.</div><div class="act">`;
    for(const s of L.slice(0,6))h+=`<button class="btn sm${r&&r.src===s?' pri':''}" data-act="col" data-arg="src:${s}">${esc(coSrcName(s))}</button>`;
    if(!L.length)h+=`<span class="note">No source yet: a vault at a station, or a station of your own.</span>`;
    if(r){for(const hh of[2,6,12])h+=`<button class="btn sm${r.hrs===hh?' pri':''}" data-act="col" data-arg="hrs:${hh}">Keep ${hh} h</button>`;h+=`<button class="btn sm" data-act="col" data-arg="off">Stop route</button>`}h+=`</div>`}
  return h+`</div>`}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){if(c&&c.kind==='col')return c.col?coHtml(c.col,P):'<div class="empty">This colony is gone.</div>';return o.apply(this,arguments)}}
{DOCK_ACT.on(["col","mv"],o=>function(act,arg){const P=S.player;try{if(act==='col'){coAct(String(arg));try{renderDock()}catch(e){}return}
  if(act==='mv'&&P.docked==='col'){const c=coById(P.colId);if(c&&c.owner!=='player'){dockErr=`${c.name}'s store isn't yours: sell it supplies on the Overview.`;try{renderDock()}catch(e){}return}}}catch(e){console.error(e)}return o.apply(this,arguments)},'448_colonies');}
function coAct(a){const P=S.player,c=coById(P.colId);if(!c)return;const[k,v]=[a.slice(0,a.indexOf(':')<0?a.length:a.indexOf(':')),a.indexOf(':')<0?'':a.slice(a.indexOf(':')+1)];
  if(k==='sell'&&c.owner!=='player'){const n=P.cargo[v]||0;if(!n||!coNeeds(c).includes(v))return;const f=c.owner,price=coPrice(c,v),T=S.econ.treasury;const can=Math.min(n,Math.floor((T[f]||0)/price));if(can<=0){dockErr=`${sideName(f)} can't pay right now.`;return}
    inv.take(P.cargo,v,can);inv.add(c.store,v,can);T[f]-=can*price;P.credits+=can*price;standAdd(f,Math.min(3,can*.05),'you supplied its colony',P);dockErr=`✓ Sold ${can} ${ITEMS[v].name} to ${c.name} for ${fmt(can*price)} cr.`;return}
  if(c.owner!=='player')return;if(k==='src'){c.route=c.route||{hrs:CO.routeHrs};c.route.src=v;c.route.st='set';dockErr=`✓ Supply route from ${coSrcName(v)}.`;return}
  if(k==='hrs'&&c.route){c.route.hrs=+v;return}if(k==='off'){c.route=null;dockErr='Supply route stopped.'}}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S.player.docked==='col'&&dockTab==='storage'){const c=coById(S.player.colId),n=document.querySelector('#dock .note');if(n&&c)n.textContent=c.owner==='player'?`${c.name}'s store: the colony eats from it and puts its output in it. Hold space: ${W.player.st.cargo-invMass(S.player.cargo)} t free.`:`${c.name}'s store belongs to ${sideName(c.owner)}.`}}catch(e){}return r},'448_colonies');}
// ---- on screen: 451_colonyart.js (the city, its traffic, landing and take-off)
{const o=pfHud;pfHud=function(){const r=o.apply(this,arguments);try{const c0=octx,p=W&&W.player;if(!p||S.player.docked||W.dead||!pfIn(p)||!pfSurf(W.sid))return r;const c=coOf(W.sid);if(!c)return r;const q=coPos(c);c0.save();
  prMark(c0,q.x,q.y+coTop(c)+80,q.z,c.owner==='player'?'rgba(127,227,160,.95)':'rgba(236,228,207,.9)',`${c.name} · ${coStage(c)} ${coPop(c)}`,11);
c0.restore()}catch(e){console.error(e)}return r}}
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{const c=PLANETS[mapSel]&&coOf(mapSel),el=$('mapSide');if(c&&el){const t=`Colony: ${c.name} (${c.owner==='player'?'yours':sideName(c.owner)}) · ${coStage(c)} of ${coPop(c)}${coBlocked(c)?' · blockaded':''}`;
  const nt=[...el.querySelectorAll('.note')].find(n=>/^Planet:/.test(n.textContent));if(nt)nt.insertAdjacentHTML('afterend',`<div class="note" style="margin:0 0 8px">${esc(t)}</div>`)}}catch(e){}return r}}
// a power's industry makes Med Supplies and keeps a little Food on hand from what its colonies send home
{const o=factionIndustry;factionIndustry=function(f){const r=o.apply(this,arguments);try{if(FAC_IDS.includes(f)&&S.colV)craftAbstract(S.econ.stock[f],'med',1,30)}catch(e){console.error(e)}return r}}
{const o=neutralIndustry;neutralIndustry=function(){const r=o.apply(this,arguments);try{if(S.colV)for(const st of fpStores())craftAbstract(st,'med',1,12)}catch(e){console.error(e)}return r}}
// docked at a rig or a colony: the camera circles it, on the surface (not the system's outpost out in space)
{const o=updateCamera;updateCamera=function(dt){const P=S&&S.player;if(P&&W&&(P.docked==='rig'||P.docked==='col')){const R=P.docked==='rig'?prRig(P.rigId):coById(P.colId);if(R){const q=P.docked==='rig'?prRigPos(R):coPos(R),k=P.docked==='rig'?260:[420,600,800,1000][R.stage],a=W.t*.12;
  cam.x=q.x+Math.cos(a)*k;cam.y=q.y+k*.45;cam.z=q.z+Math.sin(a)*k;qLook(q.x-cam.x,q.y-cam.y,q.z-cam.z,0,1,0,cam.q);return}}return o.apply(this,arguments)}}
// the build menu (O in flight, or Comms → yourself) offers founding a colony, with what's missing if you can't yet
function coFoundWhy(){if(!S.player.decl)return'declare your company a faction first (own a Station, then Company → Overview or Allegiance: Declare a faction)';const P=S.player,p=W&&W.player;if(!p)return'launch first';if(!((P.cargo.colkit||0)>0))return'needs a Colony Kit in your hold (190 t: a Heavy Hauler)';
  if(P.cls!=='bulker')return'only a Heavy Hauler can carry a Colony Kit';if(!(pfIn(p)&&pfSurf(W.sid)))return'take it down through a planet\'s gate first';const sid=W.sid;
  if(coOf(sid))return`${PLANETS[sid].name} already has a colony`;const R=S.stations[sid];if(R&&R.owner&&R.owner!=='neutral'&&hostile(sideNorm('player'),R.owner))return`${sideName(R.owner)} holds this system`;
  const a=pfAgl(p);if(a>CO_FD.agl)return`come down below ${fmt(CO_FD.agl)} m over the ground`;if(!coFoundSite(p))return'no open ground ahead: fly further from the exit ring and the edge';return''}
{const o=ctrBuildOpts;ctrBuildOpts=function(){const O=o.apply(this,arguments);try{const p=W&&W.player,why=coFoundWhy(),on=p&&pfIn(p);const opt={k:'ctrcol',l:`Found a colony here${why?' · '+why:''}`,off:!!why};if(on)O.unshift(opt);else O.splice(Math.max(0,O.length-1),0,opt)}catch(e){console.error(e)}return O}}
{const o=cmDo;cmDo=function(k,T){if(k==='ctrcol'){const w=coFoundWhy();if(w){flash('Found a colony: '+w+'.',true);return}coFoundHere(false);return}return o.apply(this,arguments)}}
