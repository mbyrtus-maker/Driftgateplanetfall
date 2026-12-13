// World roles in a running persistent galaxy (1544_colroles.js, 13 Dec 2026): plays galaxies of test/index.html strategic-only, as
// persist_sim.js does, and every game hour books each colony's tax paid (credits, coMint) and what its role made, by role and stage.
// usage: NODE_PATH=<playwright's node_modules> node tools/colrole_sim.js GAMES HOURS [WORKERS=2] [OUT.json] [CHROME]
'use strict';
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const [GAMES,HOURS,WORKERS,OUT,CHROME]=[+process.argv[2]||2,+process.argv[3]||12,+process.argv[4]||2,process.argv[5]||'',process.argv[6]||''];
const FILE='file://'+path.resolve(__dirname,'..','test','index.html');
const SETUP=`(()=>{window._cr={};const mk=()=>({});
  // what the roles make: refinery cells, a Forge's extra output, a Farm's extra food, a Haven's extra tax, Bazaar dues
  {const o=craftAbstract;craftAbstract=function(st,k,n){const c=_cr.cur;if(c&&roleHas(c,'refinery')&&['fcell','pcell','catal'].includes(k)){const b=(st[k]||0),r=o.apply(this,arguments);_cr.add(c,'refined',(st[k]||0)-b);return r}return o.apply(this,arguments)}}
  {const o=coTick;coTick=function(c){_cr.cur=c;const f0=c.acc?c.acc.farmX:0;try{return o.apply(this,arguments)}finally{_cr.cur=null}}}
  {const o=coMint;coMint=function(c,n){const r=o.apply(this,arguments);if(c)_cr.add(c,'tax',r||0);return r}}
  window._crStart=function(){FEED.length=0;for(const k of Object.keys(WORLDS))delete WORLDS[k];W=null;newGame('halcyon',launchCls(),'Tester','mw');S.player.name='Tester';startWith(S);running=false;exitSector();W=null;
    _cr.t={};_cr.add=(c,k,v)=>{if(!v)return;const key=(c.role?c.role:'none')+(c.role2?'+'+c.role2:'')+'|'+(c.stage>=3?'Metropolis':c.stage>=2?'City':'Town')+'|'+PLANETS[c.sid].type;const o=_cr.t[key]=_cr.t[key]||{h:0};o[k]=(o[k]||0)+v};return 1};
  window._crChunk=function(maxT,n){for(let i=0;i<n&&S.T<maxT;i++){S.T+=10;strategicTick();updateEvents();
      if(S.T%3600===0)for(const c of S.cols||[]){_cr.add(c,'h',1);_cr.add(c,'pop',c.pop)}}
    return S.T>=maxT?JSON.stringify({t:_cr.t,cols:(S.cols||[]).map(c=>[c.owner,PLANETS[c.sid].type,c.stage,c.role||null,c.role2||null,Math.round(c.pop)])}):''};return 1})()`;
(async()=>{const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  const res=[];let next=0;
  async function worker(w){const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
    await pg.goto(FILE+'?name=Tester',{timeout:180000,waitUntil:'domcontentloaded'});await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
    await pg.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");await pg.waitForTimeout(800);
    await pg.evaluate(c=>__dg.ev(c),"LEADT.mode='neutral';1");if(process.env.TUNE)await pg.evaluate(c=>__dg.ev(c),fs.readFileSync(process.env.TUNE,'utf8')+';1');await pg.evaluate(c=>__dg.ev(c),SETUP);
    while(next<GAMES){const g=next++;const t0=Date.now();await pg.evaluate(c=>__dg.ev(c),'_crStart()');let out='';
      while(!out)out=await pg.evaluate(c=>__dg.ev(c),`_crChunk(${HOURS*3600},360)`);
      const r=JSON.parse(out);r.errs=errs.splice(0);res.push(r);console.log(w,res.length,`${((Date.now()-t0)/60000).toFixed(1)} min`,JSON.stringify(r.cols),r.errs.slice(0,2));
      if(OUT)fs.writeFileSync(OUT,JSON.stringify(res))}}
  await Promise.all([...Array(WORKERS)].map((_,i)=>worker(i)));await b.close();
  const T={};for(const r of res)for(const k in r.t){const o=T[k]=T[k]||{};for(const x in r.t[k])o[x]=(o[x]||0)+r.t[k][x]}
  console.log('role | stage | world: colony-hours, mean pop, tax cr per colony-hour, refined cells per colony-hour');
  for(const k of Object.keys(T).sort()){const o=T[k];console.log(k.padEnd(34),String(o.h).padStart(5),(o.pop/o.h).toFixed(1).padStart(6),((o.tax||0)/o.h).toFixed(1).padStart(8),((o.refined||0)/o.h).toFixed(2).padStart(7))}})();
