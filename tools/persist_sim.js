// The persistent test copy's long run (PLANETFALL_DESIGN.md, "How to check it" and the first-ascendancy test): plays galaxies of
// test/index.html strategic-only (as fastsim.py does, leaders neutral, the player an idle contractor at Mirrorwater) for HOURS of
// game time each, with the persistent rules on (Ascendancy instead of a win, the clocks). Records every Ascendancy and Devouring,
// each side's systems every hour, and the save's size.
// usage: [TUNE=tune.js] NODE_PATH=<playwright's node_modules> node tools/persist_sim.js GAMES HOURS [WORKERS=2] [OUT.json] [CHROME]
// TUNE: code run in the game's scope before the first galaxy (e.g. OVR.brSteep=.4)
'use strict';
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const [GAMES,HOURS,WORKERS,OUT,CHROME]=[+process.argv[2]||4,+process.argv[3]||48,+process.argv[4]||2,process.argv[5]||'',process.argv[6]||''];
const FILE='file://'+path.resolve(__dirname,'..','test','index.html');
const SETUP=`(()=>{window._ps={};window._psStart=function(){FEED.length=0;for(const k of Object.keys(WORLDS))delete WORLDS[k];W=null;
  newGame('halcyon',launchCls(),'Tester','mw');S.player.name='Tester';startWith(S);running=false;exitSector();W=null;_ps={hours:[],sizes:[]};return S.glen};
 window._psChunk=function(maxT,n){for(let i=0;i<n&&S.T<maxT;i++){S.T+=10;strategicTick();updateEvents();
    if(S.T%3600===0){_ps.hours.push(controlCounts());if(S.T%(6*3600)===0)_ps.sizes.push([S.T/3600,JSON.stringify(S).length])}}
  return S.T>=maxT?JSON.stringify({asc:S.asc||[],hours:_ps.hours,sizes:_ps.sizes,glen:S.glen,reb:S.rebN||0,rebLog:S.rebLog||[],ovr:S.ovr||null,bioWithered:S.bioWithered||0,rebels:Object.values(S.stations).filter(R=>R.rebel).length,devLog:S.devLog||[],sld:S.surgeLdLog||[],dev:S.dev?S.dev.st:null,cols:(S.cols||[]).length}):''};return 1})()`;
(async()=>{const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  const res=[];let next=0;
  async function worker(w){const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
    await pg.goto(FILE+'?name=Tester',{timeout:180000,waitUntil:'domcontentloaded'});await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
    await pg.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");await pg.waitForTimeout(800);
    await pg.evaluate(c=>__dg.ev(c),"LEADT.mode='neutral';1");if(process.env.TUNE)await pg.evaluate(c=>__dg.ev(c),fs.readFileSync(process.env.TUNE,'utf8')+';1');await pg.evaluate(c=>__dg.ev(c),SETUP);
    while(next<GAMES){const g=next++;const t0=Date.now();await pg.evaluate(c=>__dg.ev(c),'_psStart()');let out='';
      while(!out)out=await pg.evaluate(c=>__dg.ev(c),`_psChunk(${HOURS*3600},360)`);
      const r=JSON.parse(out);r.errs=errs.splice(0);res.push(r);
      console.log(w,res.length,`${((Date.now()-t0)/60000).toFixed(1)} min`,JSON.stringify(r.asc.map(a=>[a.kind[0],a.side,+(a.T/3600).toFixed(1)])),"rebellions",r.reb,"withered",r.bioWithered,r.errs.slice(0,2));
      if(OUT)fs.writeFileSync(OUT,JSON.stringify(res))}}
  await Promise.all([...Array(WORKERS)].map((_,i)=>worker(i)));await b.close();
  // summary: who reaches the first Ascendancy and how often, and where second place stood at that moment
  const first={},second={},none=[];for(const r of res){const a=r.asc.find(x=>x.kind==='ascendancy');if(!a){none.push(r);continue}
    first[a.side]=(first[a.side]||0)+1;const s=Object.entries(a.n).filter(([k])=>k!==a.side).sort((x,y)=>y[1]-x[1])[0];if(s)(second[s[0]]=second[s[0]]||[]).push(s[1])}
  console.log('first Ascendancy:',Object.entries(first).map(([k,v])=>`${k} ${Math.round(100*v/res.length)}%`).join(', '),`· none ${Math.round(100*none.length/res.length)}%`);
  console.log('second place at that moment:',Object.entries(second).map(([k,v])=>`${k} ${v.length}x (median ${v.sort((a,b)=>a-b)[v.length>>1]} systems)`).join(', '))})();
