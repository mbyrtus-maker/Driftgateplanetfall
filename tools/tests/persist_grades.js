// Persistent galaxy step 6 (grades) in the test copy: slot points and the hull's grade cap, a range of grades kept on sale and
// built, and a fallen capital resetting its makers. usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_grades.js [CHROME]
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
  // 1. slot points: an interceptor (light, 3 weapon points, its gun, laser and missile launcher at grade 1 use all 3)
  await ev("S.player.cls='interceptor';1");
  const pts=await ev(`(()=>{const P=S.player,F=fitOf(P);return JSON.stringify({w:F.w,g:F.g,bud:grdBudget(P,'w'),used:grdUsed(F,'w',-1)})})()`);console.log('  fit',pts);
  const LZ=g=>`Object.keys(ITEMS).find(k=>ITEMS[k].grade===${g}&&ITEMS[k].part&&!ITEMS[k].sys&&ITEMS[ITEMS[k].base]&&/laser/i.test(ITEMS[k].name)&&!/mining/i.test(ITEMS[k].name))`;
  console.log('  laser lines',await ev(LZ(3)),await ev(LZ(4)));
  const r3=await ev(`fitDo({},S.player,'w:1:'+${LZ(3)})`);
  ok(/slot points/.test(r3),'a grade III laser in place of a grade I one is refused for slot points: '+String(r3).slice(0,90));
  const r4=await ev(`fitDo({},S.player,'w:1:'+${LZ(4)})`);
  ok(/takes parts up to grade 3/.test(r4),'a grade IV part is refused on a light hull: '+String(r4).slice(0,80));
  await ev("S.player.cls='heavy';1");
  const r5=await ev(`fitDo({},S.player,'w:2:'+${LZ(5)})`);
  ok(!/up to grade/.test(String(r5)),'a heavy hull takes grade V: '+String(r5).slice(0,80));
  const s4=await ev(`(()=>{S.player.cls='interceptor';return rdSysFit('engine:'+rdGid('sy_engine',4))})()`);
  ok(/systems up to grade 3/.test(s4),'a grade IV system is refused on a light hull');
  // 2. a range of grades: run 14 h strategic-only, then look at the makers' shelves
  await ev("running=false;exitSector();W=null;LEADT.mode='neutral';1");
  await ev(`(()=>{while(S.T<14*3600){S.T+=10;strategicTick();updateEvents()}return 1})()`);
  const rg=JSON.parse(await ev(`(()=>{let multi=0,lines=0,top=0;for(const m in MAKERS){const R=mkAtHome(m),c=ceOf(m);if(!R||!c)continue;const st=mkStock(R);for(const id of MK_LINE[m]){const t=rdLineG(m,id);if(t<2)continue;top++;let n=0;for(let g=1;g<=t;g++)if(st[rdGid(id,g)]>0)n++;if(n>1)multi++;lines++}}return JSON.stringify({multi,lines,top})})()`));
  console.log('  lines above grade I',rg.top,'with more than one grade on the shelf',rg.multi);
  ok(rg.top===0||rg.multi>0,'makers keep lower grades on sale beside the top grade');
  // 3. a fallen capital resets its makers
  const pre=await ev(`JSON.stringify(CORP_HOME.halcyon.map(m=>[MAKERS[m].name,ceAlive(m)]))`);
  const preG=await ev(`CORP_HOME.halcyon.reduce((a,m)=>a+Object.values(ceOf(m).g||{}).filter(x=>x>1).length,0)`);
  await ev(`(()=>{const sid=FAC_HOME('halcyon');S.coreDark=S.coreDark||{};S.coreDark[sid]=S.T+600;S.T+=10;strategicTick();return 1})()`);
  const post=JSON.parse(await ev(`JSON.stringify(CORP_HOME.halcyon.map(m=>ceAlive(m)))`));
  ok(post.every(x=>!x),'Halcyon\'s capital going dark collapses its makers '+pre);
  await ev(`(()=>{const sid=FAC_HOME('halcyon');S.coreDark[sid]=0;for(let i=0;i<500;i++){S.T+=10;strategicTick()}return 1})()`);
  const reb=JSON.parse(await ev(`JSON.stringify(CORP_HOME.halcyon.map(m=>({alive:ceAlive(m),g:Object.values(ceOf(m).g||{}).filter(x=>x>1).length})))`));
  const gen=JSON.parse(await ev(`JSON.stringify(CORP_HOME.halcyon.map(m=>ceOf(m).gen||1))`));
  ok(reb.some(x=>x.alive)&&gen.every(x=>x>1)&&reb.reduce((a,x)=>a+x.g,0)<Math.max(2,preG),'new companies take over and start their lines again ('+preG+' lines above grade I before, now '+JSON.stringify(reb)+')');
  ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
  await b.close();console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0)})().catch(e=>{console.log('ERROR',e);process.exit(2)});
