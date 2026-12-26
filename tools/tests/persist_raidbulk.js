// Convoy raids say whether a Bulk Freighter is in them, for a guest on the real galaxy server (src/persist/2099_raidbulk.js; Matt, 26 Dec 2026).
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_raidbulk.js     (build first: python3 tools/build.py --persist)
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),SIG=9437,CODE='pfrbk'+Date.now().toString(36),DATA=fs.mkdtempSync('/tmp/pfrbk-');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;const ok=(c,m,i)=>{console.log((c?'PASS ':'FAIL ')+m+(c||i===undefined?'':' · '+JSON.stringify(i)));if(!c)fails++};
const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){try{if(await f())return true}catch(e){}await sleep(400)}return false};
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);
  const web=http.createServer((q,r)=>{const f=path.join(ROOT,path.normalize(decodeURIComponent(new URL(q.url,'http://x').pathname)));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
    r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});fs.createReadStream(f).pipe(r)});await new Promise(r=>web.listen(0,'127.0.0.1',r));
  let out='',n=0;const wait={};
  const srv=spawn(process.execPath,['server.js','--galaxy',CODE,'--game','test-local','--data',DATA,'--sig',`ws://127.0.0.1:${SIG}/`,'--mqtt','ws://127.0.0.1:9/','--ice','none'],{cwd:path.join(ROOT,'server'),env:Object.assign({},process.env,{DG_ADMIN_STDIN:'1',DG_TEST_EVAL:'1'})});
  let buf='';srv.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i);buf=buf.slice(i+1);if(l.startsWith('__evr ')){const[,k,b]=l.split(' ');if(wait[k])wait[k](JSON.parse(Buffer.from(b,'base64').toString('utf8')))}else out+=l+'\n'}});srv.stderr.on('data',d=>out+=d);
  const H=c=>new Promise((res,rej)=>{const k=String(++n);wait[k]=o=>o.e?rej(new Error('server: '+o.e)):res(o.r);srv.stdin.write(`__ev ${k} ${Buffer.from(c).toString('base64')}\n`)});
  let b;
  try{
    b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    if(!await until(()=>/Hosting “/.test(out),180000))throw new Error('no server:\n'+out.slice(-800));
    const g=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:2});const errs=[];g.on('pageerror',e=>errs.push(String(e.stack).slice(0,300)));
    await g.goto(`http://127.0.0.1:${web.address().port}/test/index.html?galaxy=${CODE}&name=Owner&pid=owner001&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
    await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
    const G=c=>g.evaluate(c=>__dg.ev(c),c);await G("selFac='halcyon';document.getElementById('bLaunch').click();1");
    ok(await until(()=>G("!!(NET.cl&&S&&S.player&&S.player.docked==='station')"),90000),'a pilot joins the server, docked');
    const P="S.pilots.owner001";
    // two Varkesh supply convoys here, one in a Bulk Freighter and one in a Medium Hauler; Halcyon, whose station this is, is at war with Varkesh
    const WAR="(()=>{const h=hostile;hostile=function(a,b){if((a==='halcyon'&&b==='varkesh')||(b==='halcyon'&&a==='varkesh'))return true;return h.apply(this,arguments)};return 1})()";await H(WAR);await G(WAR);
    const ids=JSON.parse(await H(`(()=>{const P=${P},w=P.sector,L=[];for(const cls of ['bulkfr','freighter']){let t;devLedger(()=>{t={id:S.nextId++,side:'varkesh',kind:'haul',key:'t:'+cls,why:'ore',item:'fe',n:40,from:w,to:w,path:[w],leg:0,sector:w,next:S.T+9000,load:{fe:40},cls,T0:S.T};S.traders.push(t);(S.trHull=S.trHull||{})[t.id]={f:'varkesh',cls,kit:{...HULL_COST[cls]},sid:w};
      if(WORLDS[w])inW(WORLDS[w],()=>{const e=spawnTrader(t,false);e.ai.arrived=true})});L.push(t.id)}return JSON.stringify(L)})()`));
    ok(await until(()=>G(`${JSON.stringify(ids)}.every(i=>S.traders.some(t=>t.id===i))`),30000),'the convoys reach the pilot');
    const rows=async()=>JSON.parse(await G(`(()=>{const c=dockCtx(),P=S.player,x=s=>cjTxt(s);return JSON.stringify(${JSON.stringify(ids)}.map(i=>{const j=jobsList(c,P,[P.cargo],false,false).find(j=>String(j.id).startsWith('cv:'+i+':'));return j&&{id:j.id,t:x(j.title),s:x(j.sub),d:x(j.detail())}}))})()`));
    const [A,B]=await rows();console.log(A,B);
    ok(A&&/Convoy raid: Varkesh ore · Bulk Freighter$/.test(A.t)&&/^Bulk Freighter · /.test(A.s)&&/Bulk Freighter: yes.*Stronghold/.test(A.d),'the raid on a Bulk Freighter says so',A);
    ok(B&&/ · no Bulk Freighter$/.test(B.t)&&/^Medium Hauler · /.test(B.s)&&/Bulk Freighter: no.*Bulwark/.test(B.d),'the other says there is none, and what flies it',B);
    // on the screen
    await G(`dockTab='jobs';jobFilter='fight';renderDock();jobSub='raid';jobSel=${JSON.stringify(A.id)};renderDock();1`);await sleep(500);
    const txt=await G("$('dBody').textContent");ok(/Varkesh ore · Bulk Freighter/.test(txt)&&/Varkesh ore · no Bulk Freighter/.test(txt)&&/Bulk Freighter: yes/.test(txt),'the Jobs board shows both');
    if(process.env.DG_OUT)await g.screenshot({path:path.join(process.env.DG_OUT,'raid_jobs.png')});
    // the job on the HUD and Comms (jobs here)
    await G(`jobTrack(${JSON.stringify(B.id)});1`);ok(/no Bulk Freighter/.test(await G('jobHudRow()')),'the selected job on the HUD says it');
    const cm=await G("cjList().all.filter(j=>jobPre(j.id)==='cv').map(j=>cjTxt(j.title)).join('|')");ok(/ore · Bulk Freighter/.test(cm)&&/no Bulk Freighter/.test(cm),'Comms lists it',cm);
    // a sworn pilot's Missions list and map
    const sw=JSON.parse(await G(`(()=>{const P=S.player,s=P.sworn,T=S.traders;P.sworn='halcyon';S.traders=T.filter(t=>${JSON.stringify(ids)}.includes(t.id));try{return JSON.stringify({m:missionsHtml(dockCtx(),P,[P.cargo]),map:mapSectorNow(P.sector)})}finally{P.sworn=s;S.traders=T}})()`));
    const part=sw.m.slice(sw.m.indexOf('>Convoy raids<'),sw.m.indexOf('>Convoy escort<'));
    ok((part.match(/>Bulk Freighter</g)||[]).length===1&&(part.match(/>no Bulk Freighter</g)||[]).length===1&&part.indexOf('>Bulk F')<part.indexOf('>no Bulk F'),'the Missions list says it on each convoy',part.slice(0,900));
    ok(/convoy raid \(Bulk Freighter\)/.test(sw.map)&&/convoy raid \(no Bulk Freighter\)/.test(sw.map),'the map says it',sw.map);
    // the Rusty Tankard's rumours
    const rum=await G(`JSON.stringify(jobsList({kind:'station',owner:'neutral',rum:1},S.player,[S.player.cargo],false,false).filter(j=>j.by==='pirate'&&jobPre(j.id)==='cv').map(j=>cjTxt(j.title)))`);const RL=JSON.parse(rum);
    console.log('rumours:',RL.length);ok(RL.every(t=>/Bulk Freighter$/.test(t)),'each rumour says it',RL);
    ok(!errs.length,'no page errors',errs);
  }catch(e){ok(false,String(e.stack||e))}
  finally{if(b)await b.close();srv.kill('SIGINT');await Promise.race([new Promise(r=>srv.on('exit',r)),sleep(30000)]);sig.kill();web.close();fs.rmSync(DATA,{recursive:true,force:true})}
  console.log(fails?`${fails} FAILED`:'all passed');process.exit(fails?1:0)})();
