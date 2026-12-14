// A declared player faction calls the Brood Queen as the powers do (src/persist/1550_pfqueen.js; Matt, 14 Dec 2026: "Player faction
// should have the same score and can trigger the queen"), through the real galaxy server.
// usage (from the repo root, after `python3 tools/build.py --persist`):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_pfqueen.js [CHROME_PATH]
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
  const A=await guest('Founder','guest0001');GA=A;ok(await waitFor(/Pilots online: .*Founder/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&W&&W.player)'),60000),'the guest is in the galaxy');
  await until(()=>gev(A,'(()=>{if(S.player.docked)undock();return !S.player.docked})()'),30000);
  const fed=re=>gev(A,`FEED.some(f=>${re}.test(f.msg))`);
  await gev(A,`(()=>{S.player.decl={name:'Test Free Company',T:S.T};return 1})()`);
  // the guest declares a faction; its count is pinned at 20, then 21 with a sure roll
  let r=await sev(`(()=>{const P=S.pilots.guest0001;P.decl={name:'Test Free Company',T:S.T};const ids=SECTOR_DEFS.map(d=>d.id).filter(id=>S.stations[id]&&FAC_IDS.includes(S.stations[id].owner)).slice(0,2);ids.forEach((id,i)=>{const R=S.stations[id];R.owner='player';R.pid='guest0001';R.kind='depot';if(i===0)R.pst=1;else delete R.pst});if(S.dev)dvqEnd('a test');S.q21pf={};window.__pc={'pf:guest0001':20};const o2=ascpPfCounts;ascpPfCounts=function(){return window.__pc?Object.assign({},window.__pc):o2()};window.__ch=QUEEN21.chance;return JSON.stringify({keys:ascpPfKeys(),real:o2()['pf:guest0001']||0})})()`);
  console.log('  server:',r);ok(r&&/pf:guest0001/.test(r)&&/"real":[23]/.test(r),'the declared faction is counted from its Station and its Depot, as a power is');
  await sleep(4000);r=await sev(`JSON.stringify({dev:!!S.dev,q:S.q21pf})`);console.log('  server:',r);ok(r&&/"dev":false/.test(r)&&!/"pf:guest0001":true/.test(r),'at 20 systems there is no roll');
  r=await sev(`(()=>{QUEEN21.chance=1;window.__pc={'pf:guest0001':21};return 1})()`);
  ok(await until(async()=>/"dev":true/.test(await sev(`JSON.stringify({dev:!!S.dev})`)),20000),'at 21 systems the faction rolls and the Devouring starts');
  await sev(`(()=>{QUEEN21.chance=window.__ch;return 1})()`);
  ok(await until(()=>fed('/The Brood answers Test Free Company, grown to 21 systems/'),30000),'every pilot hears that the Brood answers the faction');
  r=await sev(`JSON.stringify({why:(ascpWhy('pf:guest0001',{'pf:guest0001':24})||[])[2]})`);console.log('  server:',r);ok(r&&/"why":"dev"/.test(r),'the faction cannot ascend while the Devouring lasts');
  // no second roll on the same climb; it re-arms at 18
  r=await sev(`(()=>{dvqEnd('a test');QUEEN21.chance=1;return 1})()`);await sleep(4000);
  r=await sev(`JSON.stringify({dev:!!S.dev})`);console.log('  server:',r);ok(r&&/"dev":false/.test(r),'no second roll while it stays at 21');
  await sev(`(()=>{window.__pc={'pf:guest0001':18};return 1})()`);
  ok(await until(async()=>/"q":false/.test(await sev(`JSON.stringify({q:S.q21pf['pf:guest0001']})`)),20000),'falling to 18 re-arms the roll');
  await sev(`(()=>{window.__pc={'pf:guest0001':21.5};return 1})()`);
  ok(await until(async()=>/"dev":true/.test(await sev(`JSON.stringify({dev:!!S.dev})`)),20000),'climbing back to 21 rolls again');
  await sev(`(()=>{QUEEN21.chance=window.__ch;return 1})()`);
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,300));try{await stopServer()}catch(x){}process.exit(1)});
