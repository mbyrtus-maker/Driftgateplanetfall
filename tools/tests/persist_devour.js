// Persistent galaxy step 5a (the Devouring, strategic layer) in the test copy: the chrysalis, the Queen hatching, moving, being
// worn down and dying, and the ledger staying exact through it. usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_devour.js [CHROME]
'use strict';
const path=require('path');const {chromium}=require('playwright');
const CHROME=process.argv[2]||'';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await pg.goto('file://'+path.resolve(__dirname,'..','..','test','index.html')+'?name=Tester',{timeout:180000,waitUntil:'domcontentloaded'});
  await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await pg.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
  const ev=c=>pg.evaluate(c=>__dg.ev(c),c);
  await ev("running=false;exitSector();W=null;1");
  await ev(`(()=>{while(S.T<3*3600){S.T+=10;strategicTick();updateEvents()}return 1})()`);
  // the ledger across the start: nothing made or lost
  const d0=JSON.parse(await ev(`(()=>{const a=ledger();ascend('brood','hold');const b=ledger();let d=0;for(const e of RAWS)d+=Math.abs(a.tot[e]-b.tot[e]);return JSON.stringify({d,cr:a.credits-b.credits,dev:S.dev&&S.dev.st,store:invMass(S.dev.store),coal:S.coal&&S.coal.lead})})()`));
  ok(d0.dev==='chrysalis'&&d0.store>0,'the Brood\'s hold starts a chrysalis holding its biomass ('+Math.round(d0.store)+' t)');
  ok(d0.d<1e-6&&d0.cr===0,'the ledger is exact across it');
  ok(d0.coal==='brood','the Containment Accord is in force');
  ok(await ev("(()=>{S.victory={side:'halcyon',since:S.T-1e6};S.T+=10;victoryTick();return!S.asc.some(a=>a.side==='halcyon')})()"),'no power can ascend during the Devouring');
  // hatching: no one near, so it hatches after 1.5 h
  await ev("S.victory=null;S.coal={lead:'brood',mem:[...FAC_IDS],since:S.T,accord:1};1");
  const h=JSON.parse(await ev(`(()=>{const sid=S.dev.sid;const keep=S.gar;S.gar={};const fr=S.frigates;S.frigates=[];for(let i=0;i<100&&S.dev.st==='chrysalis';i++){S.T+=60;dvqTick()}S.gar=keep;S.frigates=fr;return JSON.stringify({st:S.dev.st,hull:S.dev.hull,blad:S.dev.blad})})()`));
  ok(h.st==='queen'&&h.hull>0&&h.blad.length===4,'with no one near, the Queen hatches: '+JSON.stringify(h));
  // she moves toward colonies and wears down under attack, bladders first; the ledger stays exact minute by minute
  const m=JSON.parse(await ev(`(()=>{const s0=S.dev.sid;let drift=0;for(let i=0;i<120;i++){const a=ledger();S.T+=60;dvqMinute();const b=ledger();for(const e of RAWS)drift+=Math.abs(a.tot[e]-b.tot[e])}return JSON.stringify({s0,s1:S.dev.sid,hull:S.dev.hull,blad:S.dev.blad,drift})})()`));
  ok(m.s1!==m.s0||!(await ev('(S.cols||[]).length')),'in two hours she has moved ('+m.s0+' to '+m.s1+')');
  ok(m.drift<1e-6,'the ledger is exact while she moves, eats and fights');
  const k=JSON.parse(await ev(`(()=>{const sid=S.dev.sid;S.frigates=S.frigates||[];for(let i=0;i<30;i++)S.frigates.push({id:'tst'+i,side:'halcyon',sector:sid,hull:1});let n=0;while(S.dev&&S.dev.st==='queen'&&n<600){S.T+=60;dvqMinute();n++}S.frigates=S.frigates.filter(t=>!String(t.id).startsWith('tst'));return JSON.stringify({st:S.dev&&S.dev.st,n,store:S.dev?invMass(S.dev.store||{}):-1})})()`));
  ok(k.st==='dead'&&k.store===0,'thirty capitals on her kill her in '+k.n+' minutes and her biomass falls as wreckage');
  await ev(`(()=>{for(let i=0;i<6;i++){S.T+=60;dvqTick()}return 1})()`);
  const end=await ev("JSON.stringify({dev:!!S.dev,log:S.devLog||[],brood:controlCounts().brood})");
  ok(!JSON.parse(end).dev,'the Devouring ends with the Queen dead and the Brood under 14: '+end);
  ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
  await b.close();console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0)})().catch(e=>{console.log('ERROR',e);process.exit(2)});
