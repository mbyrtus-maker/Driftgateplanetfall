// Standard parts are grade 0 (Matt, 13 Dec 2026), on the persistent test copy: a bought hull comes with Standard in every slot
// (ledger exact, old parts to the vault), the Loadout says "Standard · grade 0", nothing named standard is above grade 0, and
// every tweakable line (standard lines included) takes two tweaks before each R&D project: standard lines go grade 0 → 1.
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_stdgrade0.js [CHROME]
'use strict';
const path=require('path');const {chromium}=require('playwright');
const CHROME=process.argv[2]||'';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const LED="(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()";
(async()=>{const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await pg.goto('file://'+path.resolve(__dirname,'..','..','test','index.html')+'?name=Tester',{timeout:180000,waitUntil:'domcontentloaded'});
  await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await pg.evaluate("localStorage.clear();document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
  const ev=c=>pg.evaluate(c=>__dg.ev(c),c);
  ok(await ev("S.glen==='persist'"),'a new galaxy in the test copy is persistent');
  // 1. names at the start: standard lines are grade 0, workshop parts are Standard
  ok(await ev("rdLineG('bl','mq_bl_laser')===0&&sgStd('mq_bl_laser')&&sgStd('pt_gun')&&!sgStd('mp_bl_laser')"),'standard lines and workshop parts are grade 0');
  ok(await ev("/Standard, grade 0/.test(ITEMS.mq_bl_laser.trTxt)&&/Standard, grade 0/.test(ITEMS.pt_gun.trTxt)"),'their descriptions say Standard, grade 0');
  // 2. buying hulls: Standard in every slot, the ledger exact
  await ev("(()=>{const P=S.player;devLedger(()=>{P.credits+=900000});P.rp=1e8;S.ledger0=(()=>{const l=ledger();return{tot:l.tot,credits:l.credits}})();return 1})()");
  for(const h of ['striker','heavy','prospector','freighter','scout2','gunboat']){
    const s=JSON.parse(await ev(`(()=>{const P=S.player;dockAction('hull','${h}');const F=fitOf(P),D=slotsOf(P.cls,designOf(P.faction,P.cls)?P.faction:null);
      const good=['w','u'].every(g=>(D[g]||[]).every((k,i)=>!k||(g==='w'?F.w:F.u)[i]===k&&!((g==='w'?F.wi:F.ui)||[])[i]&&(((g==='w'?F.g:F.ug)[i])||1)===1));
      return JSON.stringify({cls:P.cls,good,msg:String(dockErr),led:${LED}})})()`));
    ok(s.cls===h&&s.good,`bought ${h}: Standard in every slot · `+s.msg.slice(-120));
    ok(s.led==='exact','ledger exact after buying '+h+' '+s.led)}
  // 3. the Loadout calls it Standard, grade 0
  const ld=await ev("(()=>{dockTab='upg';ldSel='w:0';renderDock();return $('dBody').innerText.replace(/\\s+/g,' ')})()");
  ok(/Standard · grade 0/.test(ld),'Loadout shows Standard · grade 0: '+(ld.match(/.{0,60}grade 0.{0,40}/)||[''])[0]);
  // 4. the ladder: watch every R&D start for 10 hours of strategy
  await ev(`(()=>{window.__rd=[];const o=rdStart;rdStart=function(m,id,why){const c=ceOf(m),tw=(c.ln[id]||{tw:0}).tw||0,g=rdLineG(m,id)+1,r=o.apply(this,arguments);if(r)__rd.push({m,id,g,tw,ready:sgReady(m,id),tk:sgTweakable(id),why});return r};return 1})()`);
  await ev("running=false;exitSector();W=null;LEADT.mode='neutral';1");
  await ev(`(()=>{while(S.T<10*3600){S.T+=10;strategicTick();updateEvents()}return 1})()`);
  const rd=JSON.parse(await ev('JSON.stringify(__rd)'));
  const tk=rd.filter(x=>x.tk),bad=tk.filter(x=>x.tw<2&&!x.ready);
  console.log('  R&D projects',rd.length,'on tweakable lines',tk.length,'standard lines to grade 1',rd.filter(x=>x.g===1).length);
  ok(rd.length>0,'makers still run R&D');
  ok(!bad.length,'no tweakable line goes to R&D before its two tweaks '+JSON.stringify(bad.slice(0,3)));
  ok(rd.filter(x=>x.g===1).every(x=>/^mq_/.test(x.id)),'only standard lines have grade 1 projects');
  const up=JSON.parse(await ev("JSON.stringify(Object.keys(MAKERS).flatMap(m=>(MK_LINE[m]||[]).filter(id=>sgMq(id)&&sgUp(m,id)).map(id=>[id,ITEMS[id].name,rdLineG(m,id)])))"));
  console.log('  standard lines upgraded',JSON.stringify(up).slice(0,300));
  ok(up.every(x=>/S-series/.test(x[1])&&!/standard/i.test(x[1])&&x[2]>=1),'an upgraded standard line is its maker\'s S-series, grade 1 or more');
  const std=JSON.parse(await ev("JSON.stringify(Object.keys(ITEMS).filter(k=>/ standard /i.test(ITEMS[k].name)&&(ITEMS[k].part||(ITEMS[k].maker&&!ITEMS[k].sys))&&(ITEMS[k].grade>1||(sgMq(k)&&sgUp(ITEMS[k].maker,k)))))"));
  ok(!std.length,'no part named standard is above grade 0 '+std.slice(0,4).join(','));
  // an item named standard on any market shelf is grade 0
  const shelf=JSON.parse(await ev("JSON.stringify(Object.values(S.stations).flatMap(R=>{let st;try{st=mkStock(R)}catch(e){return[]}return Object.keys(st||{}).filter(k=>st[k]>0&&ITEMS[k]&&ITEMS[k].part&&/standard/i.test(ITEMS[k].name)&&!sgStd(k))}))"));
  ok(!shelf.length,'every part on sale named standard is grade 0 '+shelf.slice(0,4).join(','));
  ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
  await b.close();console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0)})().catch(e=>{console.log('ERROR',e);process.exit(2)});
