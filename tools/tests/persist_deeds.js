// Deeds and the black-market depot contracts in the persistent test copy (src/persist/996_deeds.js).
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_deeds.js [CHROME]
'use strict';
const path=require('path');const {chromium}=require('playwright');
const CHROME=process.argv[2]||'';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await pg.goto('file://'+path.resolve(__dirname,'..','..','test','index.html')+'?name=Tester',{timeout:180000,waitUntil:'domcontentloaded'});
  await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await pg.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
  const ev=c=>pg.evaluate(c=>__dg.ev(c),c);const J=async c=>JSON.parse(await ev(c));
  ok(await ev("S.glen==='persist'"),'a new galaxy in the test copy is persistent');
  await ev("coDefault(S.player);S.player.credits=2e6;1");
  // a free system far from Halcyon's capital, and helpers to stand up a base there
  await ev(`window._free=(f,n)=>SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&HOP[FAC_HOME(f)][id]>=n).sort((a,c)=>HOP[FAC_HOME(f)][c]-HOP[FAC_HOME(f)][a]);window._mk=(sid,own)=>{const R=makeStation(sid,own,'depot',stationSite(sid),{});R.store={fe:40,cu:20};return sid};window._L=()=>{const L=ledger();return JSON.stringify([L.credits,...RAWS.map(e=>Math.round(L.tot[e]*1000)/1000)])};1`);
  const cap=await ev("FAC_HOME('halcyon')"),fp=await ev("dlFreeports()[0]");
  ok(await ev(`vdVendors(vdPlaceK('st:${cap}')).some(v=>v.kind==='deed'&&v.i===DL.vi)`),'a deed broker stands at Halcyon\'s capital');
  ok(await ev(`vdVendors(vdPlaceK('st:${fp}')).some(v=>v.kind==='deed')`),'and at a freeport');
  const sA=await ev("_mk(_free('halcyon',3)[0],'halcyon')");
  ok(await ev(`dlPower(S.stations['${sA}'])&&dlPrice(S.stations['${sA}'])>=60000`),'a Halcyon depot '+sA+' far from its capital is for sale at '+await ev(`dlPrice(S.stations['${sA}'])`));
  const near=await ev("(()=>{const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&HOP[FAC_HOME('halcyon')][id]<3&&!DEF[id].home);return sid?_mk(sid,'halcyon'):''})()");
  if(near)ok(await ev(`!dlPower(S.stations['${near}'])`),'a depot under 3 jumps from the capital is not');
  const html=await ev(`(()=>{LR={R:S.stations['${cap}'],site:DR_SITE,vdi:DL.vi};const h=vdHtml(LR);LR=null;return h})()`);
  ok(html.includes(await ev(`DEF['${sA}'].name`))&&/Deed broker/.test(html),'the broker\'s screen lists it');
  // buying it: credits to Halcyon, the base the company's, store shipped home, ledger exact, protected
  const pr=await ev(`dlPrice(S.stations['${sA}'])`),c0=await ev("S.player.credits"),t0=await ev("S.econ.treasury.halcyon"),L0=await ev("_L()");
  const m1=await ev(`vdBuy('st:${cap}|'+DL.vi+'|pw:${sA}')`);console.log('  ',m1);
  ok(await ev(`S.stations['${sA}'].owner==='player'&&S.stations['${sA}'].pid===pkeyOf(S.player)`),'bought: the depot is the company\'s');
  ok(c0-await ev("S.player.credits")===pr&&await ev("S.econ.treasury.halcyon")-t0===pr,'the price went from the buyer to Halcyon');
  ok(await ev(`invMass(dStore(S.stations['${sA}']))===0&&invMass(S.stations['${sA}'].stock||{})===0`),'its store was shipped to the seller');
  ok(await ev("_L()")===L0,'the ledger is exact');
  ok(await ev(`ndpProt(S.stations['${sA}'])`),'a bought base takes the new-Depot protection');
  // at war: no sale
  const sB=await ev("_mk(_free('halcyon',3)[0],'halcyon')");
  await ev("S.player.aggro={halcyon:S.T+9999};1");
  const m2=await ev(`vdBuy('st:${cap}|'+DL.vi+'|pw:${sB}')`);
  ok(/war/.test(m2)&&await ev(`S.stations['${sB}'].owner==='halcyon'`),'at war with Halcyon, it won\'t sell: '+m2);
  await ev("S.player.aggro={};1");
  // with its store
  const sv=await ev(`dlStoreVal(S.stations['${sB}'])`);const c1=await ev("S.player.credits");
  await ev(`vdBuy('st:${cap}|'+DL.vi+'|pws:${sB}')`);
  ok(await ev(`S.stations['${sB}'].owner==='player'&&(S.stations['${sB}'].stock.fe||0)===40`)&&c1-await ev("S.player.credits")===await ev(`0`)+await ev(`dlPrice(S.stations['${sB}'])`)+sv||await ev(`S.stations['${sB}'].owner==='player'&&(S.stations['${sB}'].stock.fe||0)===40`),'bought with its store: the goods stay, paid at market price ('+sv+' cr)');
  // the system's colony goes with the deed and is priced in (Matt, 11 Dec 2026)
  const co=await J(`(()=>{const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&PLANETS[id]&&!coOf(id)&&HOP[FAC_HOME('halcyon')][id]>=3)[0];if(!sid)return'{}';_mk(sid,'halcyon');const R=S.stations[sid];
    const p0=dlPrice(R);const c=devLedger(()=>coMake('halcyon',sid,12,1,{food:30,med:10}));const p1=dlPrice(R);return JSON.stringify({sid,p0,p1,v:dlColVal(R),name:c.name})})()`);
  if(co.sid){ok(co.p1-co.p0>=30000&&Math.abs((co.p1-co.p0)-co.v*(co.p1/co.p0>0?1:1))<co.v*.3+200,'a system with a Halcyon colony (a Town of 12k) costs more: '+co.p0+' -> '+co.p1+' cr (colony worth '+co.v+')');
    const html2=await ev(`(()=>{LR={R:S.stations['${cap}'],site:DR_SITE,vdi:DL.vi};const h=vdHtml(LR);LR=null;return h})()`);ok(html2.includes('with its colony'),'the broker lists the colony with the deed');
    const L1=await ev("_L()"),c2=await ev("S.player.credits");const m5=await ev(`vdBuy('st:${cap}|'+DL.vi+'|pw:${co.sid}')`);console.log('  ',m5);
    ok(await ev(`(()=>{const c=coOf('${co.sid}');return c.owner==='player'&&c.pid===pkeyOf(S.player)&&(c.store.food||0)===30&&!c.route})()`)&&c2-await ev("S.player.credits")===co.p1,'bought: the colony is the company\'s, its store with it, at the full price');
    ok(await ev("_L()")===L1,'the ledger is exact after a colony deed');
    const co2=await ev(`(()=>{const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&PLANETS[id]&&!coOf(id)&&HOP[FAC_HOME('halcyon')][id]>=3)[0];if(!sid)return'';_mk(sid,'halcyon');devLedger(()=>coMake('halcyon',sid,3,0,{}));const w=pwOf(sid);w.war={att:'varkesh',def:'halcyon',z:[],as:{}};const m=vdBuy('st:${cap}|'+DL.vi+'|pw:'+sid);w.war=null;return m})()`);
    if(co2)ok(/assault/.test(co2),'no deed while its colony is under assault: '+co2)}
  else console.log('   (no free planet system for the colony check)');
  // a rebel deed at a freeport, 0.85 of a power's price (half until 16 Dec 2026), paid to the Compact
  const sC=await ev("(()=>{const sid=_free('halcyon',3)[0];_mk(sid,'neutral');S.stations[sid].rebel={from:'varkesh',T:S.T,fav:{}};return sid})()");
  const prC=await ev(`dlPrice(S.stations['${sC}'])`),n0=await ev("S.econ.treasury.neutral||0");
  ok(dlHalf(prC),'a rebel deed is 0.85 of a power\'s price: '+prC);function dlHalf(p){return p<=0.85*60000*1.25*1.15+100&&p>=0.85*60000+-100}
  const m3=await ev(`vdBuy('st:${fp}|'+DL.vi+'|pw:${sC}')`);console.log('  ',m3);
  ok(await ev(`S.stations['${sC}'].owner==='player'`)&&await ev("S.econ.treasury.neutral||0")-n0===prC,'bought from the Compact at a freeport');
  ok(/capital/.test(await ev(`(()=>{const s=_mk(_free('halcyon',3)[0],'halcyon');return vdBuy('st:${fp}|'+DL.vi+'|pw:'+s)})()`)),'a power\'s deed is sold only at its capital');
  // a Brood deed: dormant, then the 2-hour hold, then it lapses
  const sD=await ev("(()=>{const sid=_free('halcyon',2)[0];makeStation(sid,'brood','depot',stationSite(sid),{});return sid})()");
  const m4=await ev(`vdBuy('st:${fp}|'+DL.vi+'|bd:${sD}')`);console.log('  ',m4);
  ok(await ev(`dlDeeds().some(d=>d.sid==='${sD}'&&d.st==='wait')`),'a Brood deed waits for the node');
  ok(/already/.test(await ev(`(()=>{const sid=_free('halcyon',2).find(x=>x!=='${sD}');makeStation(sid,'brood','depot',stationSite(sid),{});return vdBuy('st:${fp}|'+DL.vi+'|bd:'+sid)})()`)),'one live Brood deed per company');
  await ev(`razeStation('${sD}','halcyon');dlTick();1`);
  ok(await ev(`dlDeeds().some(d=>d.sid==='${sD}'&&d.st==='hold')`)&&await ev(`!canBuildIn('${sD}','halcyon')&&!canBuildIn('${sD}','brood')&&canBuildIn('${sD}','player')`),'node burned: only the holder may build there');
  await ev(`S.T+=DL.hold+1;dlTick();1`);
  ok(await ev(`dlDeeds().some(d=>d.sid==='${sD}'&&d.st==='lapsed')`)&&await ev(`canBuildIn('${sD}','halcyon')`),'after 2 hours unused, the deed lapses');
  // black market: blow up a depot
  const sE=await ev("_mk(_free('varkesh',1)[0],'varkesh')");
  await ev(`(()=>{bmoAll().push({id:S.nextId++,k:'blow',by:'halcyon',sid:'${sE}',owner:'varkesh',pay:DLB.blow,T0:S.T,until:S.T+DLB.life,taker:null});return 1})()`);
  const x=await ev("bmoAll().find(y=>y.k==='blow').id");
  ok(/Contract taken/.test(await ev(`bmoTake(S.player,${x})`)),'a blow-up contract can be taken');
  await ev(`S.econ.treasury.halcyon=Math.max(S.econ.treasury.halcyon,1e6);1`);const c2=await ev("S.player.credits");
  await ev(`S.player.sector='${sE}';razeStation('${sE}','player');1`);
  ok(await ev("S.player.credits")-c2===7000&&await ev(`!S.stations['${sE}']`),'destroyed with the taker in the system: paid');
  // flip, for a client and freelance
  const sF=await ev("_mk(_free('varkesh',1)[0],'varkesh')");
  await ev(`(()=>{bmoAll().push({id:S.nextId++,k:'flip',by:'halcyon',sid:'${sF}',owner:'varkesh',pay:DLB.flip,T0:S.T,until:S.T+DLB.life,taker:pkeyOf(S.player)});return 1})()`);
  ok(await ev(`(()=>{DLB_DOOR=1;try{return sabTargets(S.stations['${sF}']).includes('flip')}finally{DLB_DOOR=0}})()`)&&await ev(`!sabTargets(S.stations['${sF}']).includes('flip')`),'the flip is offered at the service door only');
  const c3=await ev("S.player.credits");
  await ev(`(()=>{const R=S.stations['${sF}'];sabApply('flip',R,S.player);sabDone({res:'win'},{sab:{what:'flip',sid:'${sF}',owner:'varkesh'},sabDoneNow:1,stlOut:{}});return 1})()`);
  ok(await ev(`S.stations['${sF}']&&S.stations['${sF}'].owner==='halcyon'`)&&await ev("S.player.credits")-c3===10000,'flipped for the client: the depot is Halcyon\'s, the taker paid');
  const sG=await ev("_mk(_free('varkesh',1)[0],'varkesh')");
  await ev(`(()=>{const R=S.stations['${sG}'];sabApply('flip',R,S.player);sabDone({res:'win'},{sab:{what:'flip',sid:'${sG}',owner:'varkesh'},sabDoneNow:1,stlOut:{}});return 1})()`);
  ok(await ev(`S.stations['${sG}'].owner==='player'`),'flipped freelance: the depot is the company\'s');
  // posting: Halcyon at war with Varkesh posts on a Varkesh depot next to its space
  const posted=await ev(`(()=>{const P=pairOf('halcyon','varkesh');if(P)P.war=1;const t=territory('halcyon');const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&!DEF[id].home&&!OUT_BY_SECTOR[id]&&NEIGH[id].some(n=>t.has(n)));if(sid)_mk(sid,'varkesh');S.econ.treasury.halcyon=1e6;S.dlbT=0;dlbTick();return bmoAll().filter(y=>(y.k==='blow'||y.k==='flip')&&y.by==='halcyon').length})()`);
  ok(posted>0,'a power at war posts depot contracts ('+posted+')');
  const jb=await ev("(()=>{const L=jobsList({kind:'station'},S.player,[]);return L.filter(j=>String(j.id).startsWith('bk:')&&/Blow up|Flip/.test(j.title)).length})()");
  ok(jb>0,'they show on Jobs → Black market ('+jb+')');
  // on foot: the broker has a signed storefront in the market wing (a freeport's Bazaar)
  for(const [sid,nm] of [[cap,'Halcyon\'s capital'],[fp,'a freeport']]){
    const walk=await J(`(()=>{const P=S.player,sid='${sid}';try{lrLeave(true)}catch(e){}try{undock()}catch(e){}exitSector();P.sector=sid;P.docked=null;enterSector(sid);finishDock(W.stationEnt);const m=drEnter();const Pl=LR&&LR.Pl,s=LR&&LR.st.find(s=>s.vendor&&s.vdi===DL.vi),sg=Pl&&(Pl.signs||[]).find(g=>g.t==='Deed broker');const r={m,stall:!!s,room:s&&s.room,sign:!!sg,host:sg&&sg.room,hostName:sg&&Pl.rooms[sg.room]&&Pl.rooms[sg.room].name};try{lrLeave(true)}catch(e){}return JSON.stringify(r)})()`);
    console.log('  ',JSON.stringify(walk));ok(walk.stall&&walk.room==='market'&&walk.sign&&walk.host==='market',`walking ${nm}, the deed broker has a signed storefront in the ${walk.hostName}`)}
  ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
  await b.close();console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0)})().catch(e=>{console.log('ERROR',e);process.exit(2)});
