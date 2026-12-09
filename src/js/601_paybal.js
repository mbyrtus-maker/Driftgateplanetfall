//@src 601_paybal.js
// ============================================================ pay by activity and risk (29 Nov 2026)
// The user: "Early hauling should be just under mining. Mid game mining and hauling should be about equal, late game hauling
// should clearly be more profitable than mining." ... "Combat ... is the most fun activity so we need to incentivize the other
// two over it in credits per hour ... combat needs to close the gap but be less than the other three activities. Hauling needs
// to be a bit better once you get that medium hauler ... Mining should be our average baseline economic activity." ... "The
// higher the risk the better the pay." ... "Hauling across deep space is more risk than mining close to home. Mining in deep
// space or for black market materials is higher risk." Measured with tools/income/income.py (credits an hour, in a live
// galaxy, by hull, grade and risk); the targets, against safe mining as the baseline: deep work about 1.6 times its safe
// version; safe hauling just under mining in a Light Hauler, ahead from the Medium, clearly ahead in a Heavy; combat just
// under mining; corvette tasks on top, their combat tasks highest.
// ---- mining: rare ores are hard. The pilot's mining laser cuts Xenocrystal, Aurorite and Nullite slower (oreHard), so
// mining rare ore in deep space pays about 1.6 times safe mining at home, not three times.
const ORE_HARD={xc:.35,au:.3,nu:.3};
function oreHard(k){return ORE_HARD[k]||1}
// ---- hauling: Freight (user: "Both": freight contracts as the steady earner, and a lighter market retune). A power's station
// (and a freeport, for the Compact) offers consignments of its own goods for another of its stations: real goods, loaded from
// its store into your hold, delivered into the other's store when you dock there (the ledger stays exact). Pay per jump,
// growing with the load (FRT.a * t^FRT.p a jump), 1.6 times for a route through deep or contested space, from the issuer's
// treasury. Offers are sized to your hold. Freight can't be sold; you can carry several at once if the hold takes them; a
// consignment can be dropped only back where it was loaded (the goods go back). Lose the ship and it spills like any cargo.
const FRT={slot:600,per:4,hop:4,hopFp:6,riskK:1.6,a:24,p:.8,big:100,keep:.25,want:2,sizes:[1,.75,.5,.3],min:6,stand:1};
function frRisk(sid){const k=DEF[sid]&&DEF[sid].kind;return k==='deep'||k==='den'||k==='hive'||k==='contested'}
function frPath(a,b){if(a===b)return[a];const prev={[a]:null},q=[a];while(q.length){const x=q.shift();for(const n of NEIGH[x]||[]){if(n in prev)continue;prev[n]=x;if(n===b){const p=[b];let y=x;while(y!=null){p.unshift(y);y=prev[y]}return p}q.push(n)}}return null}
function frRisky(a,b){const p=frPath(a,b);return!!p&&p.some(frRisk)}
function frPay(t,h,risky){const te=t<=FRT.big?t:FRT.big*Math.sqrt(t/FRT.big);return Math.round(h*FRT.a*Math.pow(Math.max(1,te),FRT.p)*(risky?FRT.riskK:1)/10)*10}   // above FRT.big t a load pays as its square root: a Heavy Hauler earns clearly more than a miner, not three times
function frOk(R){return!!R&&(FAC_IDS.includes(R.owner)||R.owner==='neutral')&&!!mkStock(R)}
function frs(P){return(P=P||S.player).frts||(P.frts=[])}
function frRes(P,k){return frs(P).filter(x=>x.k===k).reduce((a,x)=>a+x.n,0)}
const FR_OFF={};
function frOffers(sid,P){const R=S.stations[sid];if(!frOk(R)||S.unb)return[];const f=R.owner,slot=Math.floor(S.T/FRT.slot),st=mkStock(R),cap=(W&&W.player&&W.player.st&&W.player.st.cargo)||CLASSES[P.cls].cargo||10;
  const dests=Object.keys(S.stations).filter(b=>b!==sid&&frOk(S.stations[b])&&S.stations[b].owner===f&&HOP[sid][b]!=null&&HOP[sid][b]>0&&HOP[sid][b]<=(f==='neutral'?FRT.hopFp:FRT.hop));if(!dests.length)return[];
  const goods=Object.keys(st).filter(k=>MK_TRADE.has(k)&&mass(k)>0&&(st[k]||0)>0);if(!goods.length)return[];const out=[];
  // a consignment carries what the destination is short of and the origin can spare, no more than the shortfall: freight
  // fills a need (it doesn't flood a depot's market for the hauler to buy back cheap)
  const scA=mkSc(R);
  for(let i=0;i<FRT.per;i++){const r=prHash(sid+':fr:'+slot+':'+i)>>>0,to=dests[r%dests.length],h=HOP[sid][to],tt=Math.max(FRT.min,Math.round(cap*FRT.sizes[i%FRT.sizes.length]));
    const sb=mkStock(S.stations[to]),scB=mkSc(S.stations[to]),room=x=>Math.min(Math.floor((st[x]||0)-stockTarget(x)*scA*FRT.keep),Math.ceil(stockTarget(x)*scB*FRT.want-(sb[x]||0)));
    const C=goods.filter(x=>room(x)>=Math.max(1,Math.ceil(FRT.min/mass(x)))).sort((x,y)=>room(y)*mass(y)-room(x)*mass(x));if(!C.length)continue;
    const k=C[(r>>>5)%Math.min(3,C.length)],n=Math.min(room(k),Math.floor(tt/mass(k)));if(n<1)continue;
    const t=Math.round(n*mass(k)),risky=frRisky(sid,to),id=`${sid}:${slot}:${i}`;const o={id,f,from:sid,to,k,n,t,h,risky,pay:frPay(t,h,risky)};FR_OFF[id]=o;out.push(o)}return out}
function frTake(id){const P=S.player,o=FR_OFF[id];if(!o||P.sector!==o.from||P.docked!=='station')return'That consignment is gone.';if(frs(P).some(x=>x.id===id))return'You carry that one already.';
  const R=S.stations[o.from],st=mkStock(R),n=Math.min(o.n,st[o.k]||0);if(n<1)return'The store has none of it left.';const p=W.player;if(holdFree(p,P)<n*mass(o.k))return`Not enough room: ${o.t} t needs ${o.t} t free in your hold.`;
  inv.take(st,o.k,n);inv.add(P.cargo,o.k,n);const t=Math.round(n*mass(o.k)),pay=n===o.n?o.pay:frPay(t,o.h,o.risky);frs(P).push({...o,n,t,pay,T0:S.T});
  return`✓ ${t} t of ${ITEMS[o.k].name} loaded for ${S.stations[o.to].name} (${o.h} jump${o.h>1?'s':''}). ${fmt(pay)} cr on delivery.`}
function frDeliver(){const P=S.player;if(P.docked!=='station'||!frs(P).length)return;const L=frs(P).filter(x=>x.to===P.sector);if(!L.length)return;const R=S.stations[P.sector];if(!frOk(R))return;const st=mkStock(R);
  for(const x of L){const have=Math.min(x.n,P.cargo[x.k]||0);if(have>0){inv.take(P.cargo,x.k,have);inv.add(st,x.k,have)}const pay=Math.round(x.pay*have/x.n),got=pay>0?payKey(pkey(),x.f,pay)||0:0;
    P.frts=frs(P).filter(y=>y!==x);if(FAC_IDS.includes(x.f))try{standWork(P,x.f,FRT.stand,'freight')}catch(e){}try{xpAdd(P,Math.round(40+x.t*x.h*.15),'Freight','job')}catch(e){}
    feed(have<x.n?`Freight delivered short: ${have} of ${x.n} ${ITEMS[x.k].name}. ${fmt(got)} cr.`:`✓ Freight delivered: ${x.t} t of ${ITEMS[x.k].name} to ${R.name}. ${fmt(got)} cr${x.risky?' (dangerous route)':''}.`,'good');SFX.coin&&SFX.coin()}}
function frDrop(id){const P=S.player,x=frs(P).find(y=>y.id===id);if(!x)return'';if(P.sector!==x.from||P.docked!=='station')return`Bring it back to ${S.stations[x.from].name} to drop it, or deliver it.`;
  const have=Math.min(x.n,P.cargo[x.k]||0);if(have>0){inv.take(P.cargo,x.k,have);inv.add(mkStock(S.stations[x.from]),x.k,have)}P.frts=frs(P).filter(y=>y!==x);return'Consignment dropped: the goods are back in the store.'}
// freight can't be sold
{DOCK_ACT.on(null,o=>function(act,arg){const P=S&&S.player;
  if(act==='frtake'){dockErr=frTake(arg);return}if(act==='frdrop'){dockErr=frDrop(arg);return}
  if(act==='sell'&&P&&frs(P).length){const[k,n]=String(arg).split(':'),free=Math.max(0,(P.cargo[k]||0)-frRes(P,k));if(free<=0){dockErr=`That ${ITEMS[k]?ITEMS[k].name:k} is freight: deliver it.`;return}if(n==='all'||+n>free)arg=k+':'+free}
  return o.call(this,act,arg)},'601_paybal');}
{const o=openDock;openDock=function(){try{frDeliver()}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the board: offers here (Haul), and your consignments
{JOBS_H.on(null,o=>function(c,P,srcs){const out=o.apply(this,arguments);try{if(S.unb||S.training||!c||c.kind!=='station')return out;const sid=P.sector;
  for(const x of frs(P)){const h=HOP[sid]&&HOP[sid][x.to]!=null?HOP[sid][x.to]:0;out.push({id:'frm:'+x.id,by:x.f,sid:x.to,ty:'haul',title:`Your freight: ${x.t} t of ${esc(ITEMS[x.k].name)} to ${esc(S.stations[x.to].name)}`,sub:`${x.risky?'⚠ dangerous route · ':''}loaded at ${esc(S.stations[x.from].name)}`,hops:h,where:h?`${h} jump${h>1?'s':''}`:'here',payN:x.pay,pay:`${fmt(x.pay)} cr`,
    btn:P.sector===x.from?['frdrop',x.id,'Drop it (unload here)']:null,detail:()=>`<p class="note" style="margin:0">Dock at ${esc(S.stations[x.to].name)} to deliver ${x.n} ${esc(ITEMS[x.k].name)}: ${fmt(x.pay)} cr from ${esc(sideName(x.f))}. It can't be sold, and it can be dropped only back at ${esc(S.stations[x.from].name)}.</p>`})}
  for(const x of frOffers(sid,P)){if(frs(P).some(y=>y.id===x.id))continue;const toR=S.stations[x.to];out.push({id:'fr:'+x.id,by:x.f,sid:x.to,ty:'haul',title:`Freight: ${x.t} t of ${esc(ITEMS[x.k].name)} to ${esc(toR.name)}`,sub:`${x.risky?'⚠ through dangerous space (pays 1.6×) · ':''}${esc(sideName(x.f))} cargo, ${x.h} jump${x.h>1?'s':''}`,hops:x.h,where:`${x.h} jump${x.h>1?'s':''}`,payN:x.pay,pay:`${fmt(x.pay)} cr`,
    btn:['frtake',x.id,'Load it'],detail:()=>`<p class="note" style="margin:0">Carry ${x.n} ${esc(ITEMS[x.k].name)} (${x.t} t) from ${esc(S.stations[x.from].name)} to ${esc(toR.name)} in ${esc(DEF[x.to].name)}${x.risky?', through deep or contested space':''}. Paid ${fmt(x.pay)} cr on delivery by ${esc(sideName(x.f))}. The goods are theirs: you can't sell them, and you can drop the job only here.</p>`})}}catch(e){console.error(e)}return out},'601_paybal');}
// ---- the lighter market retune (trade runs): a hauler's freight licence is cheaper and its lots move the local price less,
// so buy-low, sell-high runs pay something again (about half what freight does); fighters and miners trade as before
Object.assign(HAUL_FEE,{courier:.025,freighter:.01});Object.assign(HAUL_MK,{courier:.85,freighter:.45});   // the Heavy Hauler keeps its licence (.01, .26): its hold already moves the most
// ---- combat: bounties pay BOUNTY_K times (the pilot's kill payouts only; standing gains and the depot kill bonus as before)
// and claim jobs a quarter more. Measured with tools/income/combat.py (the pilot's hull against a war-zone mix, kills paid,
// repairs, break-offs and a lost ship every two hours charged): about 14, 17, 24 and 20k cr an hour (Light Fighter grade 1,
// Medium grade 2, Heavy grade 3 and 5), under safe mining at every stage: combat is the fun one, so it pays a little less.
const BOUNTY_K=2.2;FB.job=FB.job.map(v=>Math.round(v*1.25/100)*100);
// ---- survey data by risk (user: "a deep band scan in a gas giant should pay way more than a common band scan"): a well's
// data pays more the deeper its band (upper ×1, middle ×2.5, deep ×5: 450, 1,125 and 2,250 cr), and every site in a deep or
// contested system pays FRT.riskK more again
const BAND_K=[1,2,3.5];
// (user, 29 Nov 2026: steady intel work below mining; the survey sweep capped) a site pays in full only to the first power to
// buy it; once any power knows it, the others pay a quarter. Base rates 200 a deposit and 250 a well (upper band)
Object.assign(PR.pay,{dep:200,well:250});const SURV_LATE=.25;
prDataPay=function(L){return Math.round(L.reduce((a,o)=>{const s=o.s,base=s.m?PR.pay.well*(BAND_K[s.b|0]||1):PR.pay.dep,late=s.kn&&FAC_IDS.some(g=>s.kn[g])?SURV_LATE:1;return a+base*late*(o.x&&frRisk(o.x.sid)?FRT.riskK:1)},0)/10)*10};
// ---- intel work (user, 29 Nov 2026: "Steady below mining"): steady scouting about 12 to 18k cr an hour, just under combat.
// Beacon flips 250 cr (was 60), their residual 12 cr a minute (4), beacon missions 250 (80), anomaly finds 450 (120): set where
// they're defined (06_events.js, 05_freeports_campaigns.js, 100_expansion.js). Limpet bounties and seeder spotting here.
Object.assign(PING_PAY,{carrier:1500,escort:900});SPOT.pay=700;
// ---- black-market runs (user, 29 Nov 2026: "~3x safe hauling"): a run is sized to your hold when you take it (as much of the
// goods as the fixer's freeport holds and your hold takes) and paid by the heat it carries, so its expected value after the
// chance of being caught is about three times safe hauling's, the trip back to a fixer counted. The fixers' stocks cap a run
// (about 40, 55 and 85 t for the three haulers), so pay grows faster than the load: BMQ.r × t^BMQ.q a jump, over the chance
// of getting through (1 - catch): measured (tools/income) about 39, 64 and 102k cr an hour (Light, Medium, Heavy Hauler)
const BMQ={r:5.2,q:1.4};
function bmK(r){const pc=(BMX.catch&&BMX.catch[r])||.2;return 1/(1-pc)}
function bmFit(x,P){const R=S.stations[x.from],st=R?mkStock(R):{},p=W&&W.player,room=p&&p.st?p.st.cargo-invMass(P.cargo):0,n=Math.max(1,Math.min(st[x.item]||0,Math.floor(Math.max(room,0)/mass(x.item))));
  const t=Math.round(n*mass(x.item)),h=HOP[x.from]&&HOP[x.from][x.to]||1;return{n,t,pay:Math.round(BMQ.r*Math.pow(Math.max(1,t),BMQ.q)*h*bmK(x.rating)/10)*10}}
{JOBS_H.on(null,o=>function(c,P,srcs){const out=o.apply(this,arguments);try{for(const j of out){if(!String(j.id).startsWith('bmr:'))continue;const x=(S.bm||[]).find(y=>'bmr:'+y.id===j.id);if(!x)continue;const F=bmFit(x,P);
    j.title=`Black-market run: ${F.n} ${esc(ITEMS[x.item].name)} into ${esc(S.stations[x.to].name)}`;j.payN=F.pay;j.pay=`${fmt(F.pay)} cr`;j.sub+=` · sized to your hold (${F.t} t)`}}catch(e){console.error(e)}return out},'601_paybal');}
{DOCK_ACT.on(["bmtake"],o=>function(act,arg){if(act==='bmtake'&&S&&S.player&&!S.player.run){const x=(S.bm||[]).find(y=>String(y.id)===String(arg)&&!y.taken);if(x&&S.stations[x.to]&&S.player.sector===x.from){const F=bmFit(x,S.player);x.n=F.n;x.pay=F.pay}}return o.apply(this,arguments)},'601_paybal');}
// ---- where the money comes from (user, 29 Nov 2026): "Planet colonies earn powers incomes. Fees, upkeeps, pricier ships also
// feed treasuries. Increase starting treasuries if both of those are not enough." The galaxy's credits were conserved (about
// 920k in all); pilots paid at these rates drained the treasuries within hours (tools/income/cashflow.py). Now a colony's tax
// is new money (coMint), CO.tax a thousand people an hour (a Town about 18k cr an hour, a City 60k, a Metropolis 170k); powers start with 500k (was 250k), paid to
// its owner (you, for your own colonies); the ledger counts it as minted (S.ledger0.credits rises with it, so it stays exact).
CO.tax=1200;
function coMint(c,n){n=Math.floor(n*(typeof CO_MINT_K==='number'?CO_MINT_K:1));if(n<=0)return 0;if(c.owner==='player')S.player.credits+=n;else S.econ.treasury[c.owner]=(S.econ.treasury[c.owner]||0)+n;c.paid=(c.paid||0)+n;if(S.ledger0)S.ledger0.credits+=n;S.minted=(S.minted||0)+n;return n}
// pricier ships feed the treasuries back: hulls cost 2.5 times what they did, the corvette 50,000 cr
const HULL_K=2.5;HULL_PRICE_SET.corvette=CV.price=50000;
{const o=hullPrice;hullPrice=function(k){const p=o.apply(this,arguments);return k==='corvette'||!p?p:Math.round(p*HULL_K/100)*100}}
// black-market pay: the buyer pays (user: "The buyer pays"): the destination power's quiet buyers pay for the run, and the
// fixer's Compact takes a tenth on top from them
const BM_CUT=.1;
function bmPayBy(f,amt){const got=transfer(f,'player',amt);if(got>0)transfer(f,'neutral',Math.round(got*BM_CUT));return got}
// every game, new or saved, gets the extra 250k once (the start value in 02_state stays 250k)
{const o=migrate;migrate=function(){const r=o.apply(this,arguments);try{if(S&&!S.payV&&!S.training){S.payV=1;for(const f of FAC_IDS)S.econ.treasury[f]=(S.econ.treasury[f]||0)+250000;const l=ledger();S.ledger0={tot:l.tot,credits:l.credits}}}catch(e){}return r}}
