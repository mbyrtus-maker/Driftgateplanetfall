// Progress toward Ascendancy through the real galaxy server (src/persist/1286_ascprog.js; Matt, 12 Dec 2026: "Ostrava is at 27
// systems but I don't see any indication of when they hit ascendancy"): a guest sees a power held back by the Devouring and why,
// hears its clock start, the one-hour warning and the Ascendancy, and the Containment Accord holds through the Devouring.
// usage (from the repo root, after `python3 tools/build.py --persist`):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_ascprog.js [CHROME_PATH]
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),CHROME=process.argv[2]||'',SIG=9417,CODE='pftest'+Date.now().toString(36);
const DATA=fs.mkdtempSync('/tmp/pfsrv-');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
function serve(){return new Promise(res=>{const s=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);const f=path.join(ROOT,path.normalize(p));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});fs.createReadStream(f).pipe(r)});
  s.listen(0,'127.0.0.1',()=>res(s))})}
let out='',srv=null;
function startServer(){out='';const a=['server.js','--galaxy',CODE,'--game','test-local','--data',DATA,'--sig',`ws://127.0.0.1:${SIG}/`,'--mqtt','ws://127.0.0.1:9/','--ice','none'];
  if(CHROME)a.push('--chrome',CHROME);const p=spawn(process.execPath,a,{cwd:path.join(ROOT,'server'),env:Object.assign({},process.env,{DG_ADMIN_STDIN:'1',DG_TEST_EVAL:'1'})});
  p.stdout.on('data',d=>{out+=d;for(const l of String(d).split('\n'))if(l.trim()&&!/page error/.test(l))console.log('  srv| '+l)});p.stderr.on('data',d=>out+=d);return p}
async function stopServer(){srv.kill('SIGINT');await new Promise(r=>srv.on('exit',r))}
const admin=line=>srv.stdin.write(line+'\n');
async function waitFor(re,ms){const t=Date.now();while(Date.now()-t<ms){if(re.test(out))return true;await sleep(500)}return false}
async function until(fn,ms){const t=Date.now();while(Date.now()-t<ms){try{if(await fn())return true}catch(e){}await sleep(500)}return false}
let b,port,GA;
async function guest(name,pid,opt={}){const ctx=opt.ctx||await b.newContext();const g=await ctx.newPage();
  await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=${name}&pid=${pid}&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
  await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  if(opt.before)await g.evaluate(c=>__dg.ev(c),opt.before);
  await g.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");return g}
const gev=(g,c)=>g.evaluate(c=>__dg.ev(c),c);

// run code in the server's galaxy page: the server prints "EVAL <result>"
async function sev(code){const n0=out.length;admin('eval '+code.replace(/\n/g,' '));const t=Date.now();while(Date.now()-t<20000){const m=/EVAL ([^\n]*)/.exec(out.slice(n0));if(m)return m[1];await sleep(300)}return null}
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const A=await guest('Watcher','guest0001');GA=A;ok(await waitFor(/Pilots online: .*Watcher/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&W&&W.player)'),60000),'the guest is in the galaxy');
  const fed=re=>gev(A,`FEED.some(f=>${re}.test(f.msg))`);
  // the server: Ostrova holds 25.5 systems (counts pinned for the test), past the first day, no Queen roll; then a Devouring starts
  let r=await sev(`(()=>{const o=controlCounts;controlCounts=function(){const n=o.apply(this,arguments);return window.__cc?Object.assign({},window.__cc):n};window.__cc={ostrova:25.5,varkesh:8.5,halcyon:1.5,brood:4};ASC.first=0;lenApply();S.q21={ostrova:true,varkesh:false,halcyon:false};S.victory=null;S.ascTold={};dvqStart();S.ascpAt=null;return JSON.stringify({dev:S.dev&&S.dev.st,coal:S.coal&&S.coal.lead})})()`);
  console.log('  server:',r);ok(r&&/"dev":"chrysalis"/.test(r),'the server starts a Devouring');
  // the guest works the counts out from the synced systems; pin them the same way there
  await gev(A,`(()=>{const o=controlCounts;controlCounts=function(){const n=o.apply(this,arguments);return window.__cc?Object.assign({},window.__cc):n};window.__cc={ostrova:25.5,varkesh:8.5,halcyon:1.5,brood:4};return 1})()`);
  await until(()=>gev(A,'(()=>{if(S.player.docked)undock();return !S.player.docked})()'),30000);
  ok(await until(()=>fed('/Ostrova holds 25.5 systems, past the 24 for Ascendancy, but its clock is on hold: the Devouring is on/'),30000),'the guest is told Ostrova\'s clock is on hold, and why');
  ok(await until(()=>gev(A,`[...document.querySelectorAll('#hChips .chip')].some(s=>/Ostrova 25\\.5\\/24 · Ascendancy on hold: the Devouring/.test(s.textContent))`),20000),'the guest\'s HUD chip shows Ostrova on hold for the Devouring');
  await sleep(6000);r=await sev(`JSON.stringify({coal:S.coal&&S.coal.lead,v:S.victory})`);console.log('  server:',r);
  ok(r&&/"coal":"brood"/.test(r)&&/"v":null/.test(r),'the Containment Accord holds through the Devouring and no clock runs');
  // the dock's Overview card and the map panel on the guest
  const home=await gev(A,`(()=>{const c=dockCtx(),P=S.player;return homeHtml(c,P,[],W.player)})()`);
  ok(/Ascendancy · hold 24 systems for 4 hours/.test(home)&&/held back: the Devouring is on/.test(home)&&!/The war · 24 systems wins/.test(home),'the dock Overview shows the Ascendancy card with why Ostrova is held back');
  const map=await gev(A,`(()=>{mapSel=S.player.sector;renderMapSide();return $('mapSide').innerText})()`);
  ok(/Ascendancy · hold 24 of \d+ systems for 4 hours/.test(map)&&/on hold: the Devouring/.test(map),'the map panel says the same');
  // the Devouring ends: the clock starts and every pilot hears it
  r=await sev(`(()=>{dvqEnd('a test');return JSON.stringify({dev:!!S.dev})})()`);
  ok(await until(()=>fed('/Ostrova holds 25.5 of 24 systems: its Ascendancy clock is running/'),40000),'the guest hears that Ostrova\'s Ascendancy clock is running');
  ok(await until(()=>gev(A,`[...document.querySelectorAll('#hChips .chip')].some(s=>/Ostrova 25\\.5\\/24 · Ascendancy in 3 h 5\\d min/.test(s.textContent))`),20000),'the guest\'s chip counts down to Ascendancy');
  ok(await gev(A,`![...document.querySelectorAll('#hChips .chip')].some(s=>/galaxy falls in/.test(s.textContent))`),'the old "galaxy falls in" chip is gone');
  try{fs.mkdirSync('/tmp/ascprog',{recursive:true});await A.screenshot({path:'/tmp/ascprog/hud_clock.png'})}catch(e){}
  // an hour left, then the Ascendancy
  await sev(`(()=>{S.victory.since=S.T-ASC.hold+3000;return 1})()`);
  ok(await until(()=>fed('/One hour: Ostrova holds 25.5 systems and becomes the Hegemon in an hour/'),30000),'the guest hears the one-hour warning');
  await sev(`(()=>{S.victory.since=S.T-ASC.hold-5;return 1})()`);
  ok(await until(()=>fed('/Ascendancy: Ostrova Collective has held|Ascendancy: .*Ostrova.* is now the Hegemon/'),30000),'the guest hears Ostrova ascend');
  r=await sev(`JSON.stringify({heg:S.hegemon,asc:S.asc.length,told:S.ascTold})`);console.log('  server:',r);ok(r&&/"heg":"ostrova"/.test(r),'Ostrova is the Hegemon');
  ok(!(await fed('/Ostrova.*clock is on hold: it ascended already/')),'no extra "on hold" message right after the Ascendancy');
  ok(await until(()=>gev(A,`/Hegemon: <b>Ostrova/.test(homeHtml(dockCtx(),S.player,[],W.player))`),20000),'the Overview card names the Hegemon');
  try{await gev(A,`(()=>{if(!S.player.docked)return 0;dockTab='home';renderDock();return 1})()`);await sleep(500);await A.screenshot({path:'/tmp/ascprog/dock_overview.png'})}catch(e){}
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,300));try{await stopServer()}catch(x){}process.exit(1)});
