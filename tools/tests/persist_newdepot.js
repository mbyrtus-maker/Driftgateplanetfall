// A new company Depot is protected for 48 hours in the persistent test copy (src/persist/982_newdepot.js).
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_newdepot.js [CHROME]
'use strict';
const path=require('path');const {chromium}=require('playwright');
const CHROME=process.argv[2]||'';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await pg.goto('file://'+path.resolve(__dirname,'..','..','test','index.html')+'?name=Tester',{timeout:180000,waitUntil:'domcontentloaded'});
  await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await pg.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
  const ev=c=>pg.evaluate(c=>__dg.ev(c),c);
  ok(await ev("S.glen==='persist'"),'a new galaxy in the test copy is persistent');
  await ev("coDefault(S.player);1");
  const sid=await ev(`(()=>{const P=S.player,sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id])[0];if(!sid)return '';undock();exitSector();P.sector=sid;P.docked=null;enterSector(sid);devLedger(()=>{P.cargo={kit_depot:1}});window._m=depFresh(P);return sid})()`);
  ok(!!sid,'a free system to build in: '+sid);
  const msg=await ev('_m');ok(/protected for 48 hours/.test(msg),'the build message says so: '+String(msg).slice(0,160));
  ok(await ev(`Math.round((S.stations['${sid}'].ndp-S.T)/3600)===48&&S.stations['${sid}'].grace>=S.stations['${sid}'].ndp`),'protected 48 h, off the strike lists as long');
  // make every power and the Brood hostile to the company
  await ev(`(()=>{window._h=hostile;hostile=function(a,b){if(a==='player'||b==='player')return true;return _h.apply(this,arguments)};window._fa=fightsAt;fightsAt=function(a,b){if(b==='player'||a==='player')return true;return _fa.apply(this,arguments)};return 1})()`);
  const camp=await ev(`JSON.stringify(FAC_IDS.map(f=>campTargets(f).filter(x=>x.st==='${sid}').length))`);
  ok(camp==='[0,0,0]','no campaign targets it '+camp);
  ok(await ev(`!capSiegeAt('${sid}',{side:'varkesh'})`),'no capital lays siege to it');
  const h0=await ev(`S.stations['${sid}'].hull`);
  await ev(`(()=>{const E=W.stationEnt;damageStation(E,1e6,'varkesh','kinetic',null);damageStation(E,1e6,'player','kinetic',null);return 1})()`);
  ok(await ev(`S.stations['${sid}'].hull`)===h0&&await ev(`W.stationEnt.shield>0`),'guns do no damage (hull and shield hold)');
  await ev(`captureDepot('${sid}','varkesh');razeStation('${sid}','brood');captureDepot('${sid}','pirate');1`);
  ok(await ev(`!!S.stations['${sid}']&&S.stations['${sid}'].owner==='player'`),'no capture, razing or Unbound raid');
  ok(await ev(`sabTargets(S.stations['${sid}']).length===0&&/protected/.test(sabMay(S.stations['${sid}'],{}))`),'no sabotage');
  ok(await ev(`!bdCanWalk({k:'depot',e:{rec:S.stations['${sid}']}})`),'no boarding');
  // attacking another side's station ends it
  await ev(`(()=>{const sid2=Object.keys(S.stations).find(k=>S.stations[k].owner==='varkesh'&&S.stations[k].kind==='depot');damageStation({rec:S.stations[sid2],fac:'varkesh',name:'x'},1,'player','kinetic',null);return 1})()`);
  ok(await ev(`!ndpProt(S.stations['${sid}'])`),'the owner attacking a power\'s station ends the protection');
  // and 48 h on, a second Depot is free to attack
  const sid2=await ev(`(()=>{const P=S.player,sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id])[0];if(!sid)return '';exitSector();P.sector=sid;P.docked=null;enterSector(sid);devLedger(()=>{P.cargo={kit_depot:1}});depFresh(P);S.T+=48*3600+1;return sid})()`);
  if(sid2)ok(await ev(`!ndpProt(S.stations['${sid2}'])&&!(S.stations['${sid2}'].grace>S.T)&&!!capSiegeAt('${sid2}',{side:'varkesh'})`),'after 48 h it is an ordinary target');
  ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
  await b.close();console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0)})().catch(e=>{console.log('ERROR',e);process.exit(2)});
