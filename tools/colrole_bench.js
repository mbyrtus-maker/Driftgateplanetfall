// World roles like for like (1544_colroles.js, 13 Dec 2026): one colony of each world type, held at a City's (50k) and a
// Metropolis's (150k) people, stores full of what it needs (20 of each cell, under a Refinery's caps) and 30 t of each rare good, run for one game hour under each role it
// can take. Prints what the hour paid its owner (tax and luxury trade, cr) and made (goods, at base value), by role.
// (the role slots are held with a stand-in so the AI's own pick doesn't fill them)
// usage: NODE_PATH=<playwright's node_modules> node tools/colrole_bench.js
'use strict';
const path=require('path');const {chromium}=require('playwright');
const CODE=`(()=>{newGame('halcyon',launchCls(),'Tester','mw');startWith(S);running=false;exitSector();W=null;const out=[];
  const CELLS=['fcell','pcell','catal'];const val=o=>Object.keys(o).reduce((a,k)=>a+(o[k]>0?o[k]*baseValue(k):0),0);
  for(const ty of['ice','rock','jungle','ocean','gas']){const sid=Object.keys(PLANETS).find(s=>PLANETS[s].type===ty);
    for(const[stage,pop]of[[2,50],[3,150]])for(const role of[null,...ROLE_IDS.filter(r=>ROLE[r].w.includes(ty))]){
      let c=coOf(sid);devLedger(()=>{if(!c)c=coMake('halcyon',sid,pop,stage,{})});c.owner='halcyon';c.stage=stage;c.pop=pop;c.unrest=0;c.sabDark=0;c.role=role||'none';c.role2='none';c.roleOff=0;c.acc={};c.tax=0;c.taxX=0;c.luxX=0;
      devLedger(()=>{for(const k in c.store)delete c.store[k];for(const k of coNeeds(c))inv.add(c.store,k,CELLS.includes(k)?20:5000);for(const k of XS.rare)inv.add(c.store,k,30)});
      if(S.bio&&S.bio[sid])S.bio[sid].amt=1e6;const s0={...c.store},T0=S.econ.treasury.halcyon||0,sites0=prSites(sid).reduce((a,s)=>a+prAmt(s),0);
      for(let i=0;i<360;i++){S.T+=10;c.pop=pop;c.stage=stage;c.unrest=0;coTick(c)}
      const d={};for(const k in c.store){const x=(c.store[k]||0)-(s0[k]||0);if(Math.abs(x)>=1)d[k]=Math.round(x)}const made={};for(const k in d)if(d[k]>0&&(!coNeeds(c).includes(k)||CELLS.includes(k)))made[k]=d[k];if(d.food>-1e9&&role==='farm')made.food=(made.food||0);
      out.push({ty,stage:stage===3?'Metropolis':'City',role:role||'(none)',cr:Math.round((S.econ.treasury.halcyon||0)-T0),made,madeV:Math.round(val(made)),rare:XS.rare.map(k=>d[k]||0),food:d.food||0,dug:Math.round(sites0-prSites(sid).reduce((a,s)=>a+prAmt(s),0))})}}
  return JSON.stringify(out)})()`;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage();
  await pg.goto('file://'+path.resolve(__dirname,'..','test','index.html')+'?name=Tester',{waitUntil:'domcontentloaded',timeout:180000});await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await pg.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");await pg.waitForTimeout(800);
  const r=JSON.parse(await pg.evaluate(c=>__dg.ev(c),CODE));await b.close();
  console.log('world  stage       role              paid cr/h  made value  made                                 rare au/hl/kr  food  dug');
  for(const x of r)console.log(x.ty.padEnd(7),x.stage.padEnd(11),x.role.padEnd(17),String(x.cr).padStart(9),String(x.madeV).padStart(8),' ',JSON.stringify(x.made).padEnd(36),x.rare.join('/').padEnd(12),String(x.food).padStart(5),x.dug)})();
