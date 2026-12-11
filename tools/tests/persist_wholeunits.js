// Goods stay in whole tonnes in the persistent test copy (src/persist/1046_wholeunits.js): the Brood's upkeep and Bloom payments
// take whole tonnes, a save holding fractions is tidied into the outer drift, and the ledger stays exact.
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_wholeunits.js [CHROME]
'use strict';
const path=require('path');const {chromium}=require('playwright');
const CHROME=process.argv[2]||'';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await pg.goto('file://'+path.resolve(__dirname,'..','..','test','index.html')+'?name=Tester',{timeout:180000,waitUntil:'domcontentloaded'});
  await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await pg.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
  const ev=c=>pg.evaluate(c=>__dg.ev(c),c);
  const LED=`(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.join(' ')||'exact'})()`;
  const FR=`(()=>{const fr=v=>typeof v==='number'&&Math.abs(v-Math.round(v))>1e-9;let n=0;const t=o=>{for(const k in o||{})if(RAWS.includes(k)&&fr(o[k]))n++};
    for(const id in S.stations){const R=S.stations[id];t(R.store);t(R.stock)}for(const k in S.econ.stock)t(S.econ.stock[k]);t(S.player.cargo);t(S.player.vault);for(const x of S.traders||[])t(x.load);
    for(const id in S.sectors){const s=S.sectors[id];t(s.debris);t(s.rsd);t(s.din);for(const a of s.ast)t(a.ore)}return n})()`;
  await ev("coDefault(S.player);1");
  const sid=await ev(`(()=>{const P=S.player,sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id])[0];undock();exitSector();P.sector=sid;P.docked=null;enterSector(sid);devLedger(()=>{P.cargo={kit_depot:1}});depFresh(P);return sid})()`);
  ok(!!sid&&await ev(`!!S.stations['${sid}']`),'a company depot to look at: '+sid);
  // three hours off screen: before the fix the Brood's upkeep left fractions in its stores within twenty minutes, and they spread
  await ev(`(()=>{exitSector();W=null;for(let i=0;i<1080;i++){S.T+=10;strategicTick();updateEvents()}return 1})()`);
  ok(await ev(FR)===0,'after 3 h no store, hold, debris pool or rock holds a fraction of a tonne');
  ok(await ev(LED)==='exact','ledger exact after 3 h');
  // an old save: fractions in your depot store, your hold, a power's warehouse and a rock (moved there from the drift, so the ledger holds)
  const r=JSON.parse(await ev(`(()=>{const R=S.stations['${sid}'],D=S.drift,P=S.player;const put=(o,k,v)=>{D[k]=(D[k]||0)-v;o[k]=(o[k]||0)+v};
    put(R.stock,'fe',76.34104038971746);put(R.stock,'cu',78.4813243022476);put(P.cargo,'ir',3.5);put(S.econ.stock.varkesh,'fe',0.25);
    const a=Object.values(S.sectors).flatMap(s=>s.ast).find(a=>!a.comet&&a.ore&&a.ore.fe);put(a.ore,'fe',0.6);const dirty=${FR};S.wuT=0;strategicTick();
    return JSON.stringify({dirty,clean:${FR},fe:R.stock.fe,cu:R.stock.cu,ir:P.cargo.ir})})()`));
  ok(r.dirty>=5&&r.clean===0,'a save holding fractions is tidied on the next tick '+JSON.stringify(r));
  ok(Number.isInteger(r.fe)&&Number.isInteger(r.cu)&&Number.isInteger(r.ir),'the depot store and the hold keep the whole tonnes');
  ok(await ev(LED)==='exact','ledger exact after the tidy (the fractions went to the outer drift)');
  // the Brood's upkeep: whole tonnes taken, the remainder carried, never a starve for a carried fraction
  const u=JSON.parse(await ev(`(()=>{const h=S.econ.stock.brood;h.fe=(h.fe||0)+0;const d0={...S.drift};S.drift.fe-=50;h.fe+=50;S.bioOwe=0;const m0=oreMass(h);const p1=bioSpend(0.6),p2=bioSpend(0.6);const m1=oreMass(h);return JSON.stringify({p1,p2,took:m0-m1,owe:S.bioOwe,whole:Number.isInteger(m1)})})()`));
  ok(Math.abs(u.p1-.6)<1e-9&&Math.abs(u.p2-.6)<1e-9&&u.took===1&&Math.abs(u.owe-.2)<1e-9&&u.whole,'Brood upkeep of 0.6 t twice: 1 t taken, 0.2 t carried, both cycles paid '+JSON.stringify(u));
  ok(await ev(LED)==='exact','ledger exact after the upkeep');
  ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));
  await b.close();console.log(fails?`${fails} FAILED`:'ALL OK');process.exit(fails?1:0)})();
