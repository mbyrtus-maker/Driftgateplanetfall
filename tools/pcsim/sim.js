// Planetfall persistent-galaxy sims on your own PC (Matt, 9 Dec 2026: "I can run the simulations offline on my PC if you build it
// that way so its faster and we can look at it and the economy"). Same as tools/persist_sim.js (strategic-only galaxies of the
// persistent test copy, neutral leaders, the player an idle contractor at Mirrorwater), plus an hourly economy record and an HTML
// report. Usage (run_sims.bat passes its arguments through):
//   node sim.js [--games 100] [--hours 48] [--workers N] [--brood 1.0] [--tune file.js] [--page index.html] [--out results]
// --brood x  : the Brood produces x times faster (grazing x times, builds x times as often: BR0.brGraze, BR0.brBuild)
// --tune f   : any code run in the game's scope before the first galaxy (e.g. "CMB.grace=3600;")
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');const {chromium}=require('playwright');
const A={games:100,hours:48,workers:Math.max(1,os.cpus().length-1),brood:1,tune:'',page:'',out:'results'};
for(let i=2;i<process.argv.length;i++){const k=process.argv[i].replace(/^--/,'');if(k in A){const v=process.argv[++i];A[k]=typeof A[k]==='number'?+v:v}}
const page=A.page||[path.join(__dirname,'index.html'),path.join(__dirname,'..','..','test','index.html')].find(p=>fs.existsSync(p));
if(!page){console.log('No game page: put the persistent copy (test/index.html) beside sim.js as index.html');process.exit(1)}
const stamp=new Date().toISOString().replace(/[:T]/g,'-').slice(0,16),outDir=path.resolve(A.out,`${stamp}_g${A.games}_h${A.hours}_brood${A.brood}`);fs.mkdirSync(outDir,{recursive:true});
const SIDES=['halcyon','varkesh','ostrova','brood'];
const SETUP=`(()=>{window._ps={};window._psStart=function(){FEED.length=0;for(const k of Object.keys(WORLDS))delete WORLDS[k];W=null;
  newGame('halcyon',launchCls(),'Tester','mw');S.player.name='Tester';startWith(S);running=false;exitSector();W=null;_ps={hours:[],eco:[]};return S.glen};
 window._psEco=function(){const o={};for(const f of ${JSON.stringify(SIDES)}){const st=S.econ.stock[f]||{},fl=S.econ.fleet[f]||{};
    o[f]=[Math.round(S.econ.treasury[f]||0),Math.round(invValue(st)),Math.round(invValue(fl)),(S.frigates||[]).filter(t=>t.side===f).length,f==='brood'?0:factionTier(f),Math.round(st.wire||0),Math.round(st.coil||0),Math.round((st.fe||0)+(st.cu||0)+(st.ir||0)+(st.xc||0))]}
  o.neutral=[Math.round(S.econ.treasury.neutral||0)];return o};
 window._psChunk=function(maxT,n){for(let i=0;i<n&&S.T<maxT;i++){S.T+=10;strategicTick();updateEvents();
    if(S.T%3600===0){_ps.hours.push(controlCounts());_ps.eco.push(_psEco())}}
  return S.T>=maxT?JSON.stringify({asc:S.asc||[],hours:_ps.hours,eco:_ps.eco,reb:S.rebN||0,devLog:S.devLog||[],sld:S.surgeLdLog||[],cq:S.cqLog||[]}):''};return 1})()`;
(async()=>{console.log(`Planetfall sims: ${A.games} galaxies x ${A.hours} h, ${A.workers} workers, Brood production x${A.brood}\npage ${page}\nresults ${outDir}`);
  const b=await chromium.launch();const res=[];let next=0;const t0=Date.now();
  const tune=(A.brood!==1?`BR0.brGraze*=${A.brood};BR0.brBuild/=${A.brood};`:'')+(A.tune?fs.readFileSync(A.tune,'utf8'):'');
  async function worker(w){const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
    await pg.goto('file://'+path.resolve(page).replace(/\\/g,'/')+'?name=Tester',{timeout:180000,waitUntil:'domcontentloaded'});await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
    await pg.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");await pg.waitForTimeout(800);
    await pg.evaluate(c=>__dg.ev(c),"LEADT.mode='neutral';1");if(tune)await pg.evaluate(c=>__dg.ev(c),tune+';1');await pg.evaluate(c=>__dg.ev(c),SETUP);
    while(next<A.games){const g=next++;const t1=Date.now();await pg.evaluate(c=>__dg.ev(c),'_psStart()');let out='';
      while(!out)out=await pg.evaluate(c=>__dg.ev(c),`_psChunk(${A.hours*3600},360)`);
      const r=JSON.parse(out);r.errs=errs.splice(0);res.push(r);const a=r.asc[0];
      const left=(Date.now()-t0)/res.length*(A.games-res.length)/60000;
      console.log(`${res.length}/${A.games}  ${((Date.now()-t1)/60000).toFixed(1)} min  first: ${a?`${a.side} at ${(a.T/3600).toFixed(1)} h`:'none'}  (about ${left.toFixed(0)} min left)${r.errs.length?'  ERR '+r.errs[0]:''}`);
      fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify({args:A,games:res}))}}
  await Promise.all([...Array(A.workers)].map((_,i)=>worker(i)));await b.close();
  require('./report.js').write(outDir);console.log('Report: '+path.join(outDir,'report.html'))})();
