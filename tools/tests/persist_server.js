// The persistent test copy end to end (PLANETFALL_DESIGN.md, "Building the persistent galaxy: the test copy"):
// a local matchmaking server, the galaxy server on test/index.html, a guest joining it, a restart from disk.
// usage (from the repo root, after `python3 tools/build.py --persist`):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_server.js [CHROME_PATH]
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
let out='';
function startServer(){const a=['server.js','--galaxy',CODE,'--game','test-local','--data',DATA,'--sig',`ws://127.0.0.1:${SIG}/`,'--mqtt','ws://127.0.0.1:9/','--ice','none'];
  if(CHROME)a.push('--chrome',CHROME);const p=spawn(process.execPath,a,{cwd:path.join(ROOT,'server'),env:process.env});
  p.stdout.on('data',d=>{out+=d;process.stdout.write('  srv| '+String(d).split('\n').filter(l=>!/page error/.test(l)).join('\n  srv| ').replace(/\s+\| ?$/,'')+'\n')});p.stderr.on('data',d=>out+=d);return p}
async function waitFor(re,ms){const t=Date.now();while(Date.now()-t<ms){if(re.test(out))return true;await sleep(500)}return false}
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();const port=web.address().port;
  let srv=startServer();
  ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  ok(/test\/\?galaxy=/.test(out),'the invite link points at the test page');
  const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  const g=await b.newPage();
  await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=Guesty&pid=guest0001&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
  await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await g.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");
  ok(await waitFor(/Pilots online: .*Guesty/,90000),'a guest joins the server');
  ok(await g.evaluate(()=>__dg.ev('!!NET.cl&&SAVE_KEY==="dgpftest.save.v1"')),'the guest is a client on the test identity');
  await b.close();
  ok(await waitFor(/Pilots online: (none|Server)\s*\n/,60000),'the guest leaves');
  srv.kill('SIGINT');await new Promise(r=>srv.on('exit',r));out='';
  srv=startServer();
  ok(await waitFor(/Continuing galaxy/,120000),'a restart continues the galaxy from disk');
  ok(await waitFor(/Hosting “/,120000),'and hosts it again');
  const ck=JSON.parse(fs.readFileSync(path.join(DATA,CODE,'latest.json'),'utf8'));
  const P=(ck.S||ck).pilots;ok(P&&Object.values(P).some(p=>p.name==='Guesty'),"the guest's pilot is kept in the save");
  srv.kill('SIGINT');await new Promise(r=>srv.on('exit',r));sig.kill();web.close();
  console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0)})().catch(e=>{console.log('ERROR',e);process.exit(2)});
