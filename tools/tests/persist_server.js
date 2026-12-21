// The persistent test copy end to end (PLANETFALL_DESIGN.md, "Building the persistent galaxy: the test copy", steps 1 and 2):
// a local matchmaking server, the galaxy server on test/index.html, guests joining it, the server as the only host, pilot tokens,
// the build check, admin commands and restarts from disk.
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
let out='',srv=null;
function startServer(){out='';const a=['server.js','--galaxy',CODE,'--game','test-local','--data',DATA,'--sig',`ws://127.0.0.1:${SIG}/`,'--mqtt','ws://127.0.0.1:9/','--ice','none'];
  if(CHROME)a.push('--chrome',CHROME);const p=spawn(process.execPath,a,{cwd:path.join(ROOT,'server'),env:Object.assign({},process.env,{DG_ADMIN_STDIN:'1'})});
  p.stdout.on('data',d=>{out+=d;for(const l of String(d).split('\n'))if(l.trim()&&!/page error/.test(l))console.log('  srv| '+l)});p.stderr.on('data',d=>out+=d);return p}
async function stopServer(){srv.kill('SIGINT');await new Promise(r=>srv.on('exit',r))}
const admin=line=>srv.stdin.write(line+'\n');
async function waitFor(re,ms){const t=Date.now();while(Date.now()-t<ms){if(re.test(out))return true;await sleep(500)}return false}
async function until(fn,ms){const t=Date.now();while(Date.now()-t<ms){try{if(await fn())return true}catch(e){}await sleep(500)}return false}
let b,port;
async function guest(name,pid,opt={}){const ctx=opt.ctx||await b.newContext();const g=await ctx.newPage();
  await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=${name}&pid=${pid}&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
  await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  if(opt.before)await g.evaluate(c=>__dg.ev(c),opt.before);
  await g.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");return g}
const gev=(g,c)=>g.evaluate(c=>__dg.ev(c),c);
const stat=g=>g.evaluate(()=>document.getElementById('mpStat').textContent);
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  // 1. no server yet: a pilot's browser waits instead of hosting
  const ctxA=await b.newContext();
  const A=await guest('Guesty','guest0001',{ctx:ctxA});
  ok(await until(async()=>/offline/.test(await stat(A)),30000),'with the server down, a pilot is told it is offline');
  ok(await gev(A,'!NET.host'),'and does not host the galaxy');
  // 2. the server comes up; the waiting pilot joins on the next check
  srv=startServer();
  ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  ok(/test\/\?galaxy=/.test(out),'the invite link points at the test page');
  ok(await waitFor(/Pilots online: .*Guesty/,60000),'the waiting pilot joins once the server is up');
  ok(await until(()=>gev(A,`!!localStorage.getItem('dgpftest.tok.${CODE}')`),10000),'the server issues the pilot a token');
  // 3. the same pilot id from another device (no token) is refused; a browser on another build is refused
  const C=await guest('Guesty','guest0001');
  ok(await until(async()=>/another device/.test(await C.evaluate(()=>document.body.innerText)),40000),'the same pilot from a device without its token is refused');
  await C.context().close();
  const D=await guest('Oldbuild','guest0003',{before:"PERSIST.build='old';1"});
  // (9 Dec 2026) refused, a stale page reloads itself once at a fresh address carrying the server's build (past Pages' cache)
  const sb=fs.readFileSync(path.join(ROOT,'test','index.html'),'utf8').match(/build:'([0-9a-f]+)'/)[1];
  ok(await until(async()=>D.url().includes('v='+sb),40000),'a browser on another build is refused and reloads itself at a fresh address',D.url());
  ok(await until(async()=>D.url().includes('galaxy=')&&await D.evaluate(()=>window.__dg&&__dg.ev('PERSIST.build'))===sb,40000),'keeping the invite, on the server\'s build');
  await D.context().close();
  // 4. the server goes down mid-flight: the pilot waits, then reconnects when it is back
  await stopServer();
  ok(await until(()=>gev(A,"!$('netBanner').hidden&&/server is offline/.test($('netBanner').textContent)"),60000),'when the server stops, the pilot sees it is offline');
  ok(await gev(A,'!NET.host'),'and does not take over hosting');
  srv=startServer();
  ok(await waitFor(/Continuing galaxy/,120000),'a restart continues the galaxy from disk');
  ok(await waitFor(/pilot records/,60000)&&/1 pilot records/.test(out),"and loads the server's pilot records");
  ok(await waitFor(/Pilots online: .*Guesty/,90000),'the pilot reconnects to the restarted server');
  // 4b. reset one pilot: it is refused once, its device forgets its pilot id, and the old pilot is kept retired in the galaxy
  const ctxB=await b.newContext();const Bp=await guest('Resetty','guest0002',{ctx:ctxB});
  ok(await waitFor(/Pilots online: .*Resetty/,90000),'a second pilot joins');
  admin('resetpilot Resetty');
  ok(await waitFor(/Reset Resetty/,15000),'the admin resets the pilot');
  ok(await until(async()=>/reset your pilot/.test(await Bp.evaluate(()=>document.body.innerText)),30000),'the pilot is told its pilot was reset');
  ok(await until(()=>gev(Bp,"localStorage.getItem('dgpftest.pid')!=='guest0002'&&!localStorage.getItem('dgpftest.tok.'+MP.code)"),10000),'its device forgets its pilot id and token');
  await ctxB.close();
  // the same callsign joins again as a new pilot (Matt, 20 Dec 2026: refused as "already taken" by the retired pilot)
  const ctxB2=await b.newContext();const Bn=await guest('Resetty','guest0003',{ctx:ctxB2});
  ok(await until(()=>(out.match(/Resetty joined/g)||[]).length>=2,90000)&&!/already taken/.test(await Bn.evaluate(()=>document.body.innerText)),'a new pilot joins under the reset callsign');
  await sleep(3000);admin('resetpilot Resetty');
  ok(await until(async()=>/reset your pilot/.test(await Bn.evaluate(()=>document.body.innerText)),30000),'resetting that callsign again resets the new pilot, not the old record');
  await ctxB2.close();
  admin('resetpilots');
  ok(await waitFor(/resetpilots confirm/,15000),'resetting every pilot asks for confirm');
  // 5. admin: say, kick, ban
  admin('say Hello pilots');
  ok(await until(()=>gev(A,"FEED.some(f=>/Hello pilots/.test(JSON.stringify(f)))"),15000),'an admin message reaches the pilot');
  admin('ban Guesty');
  ok(await waitFor(/Banned Guesty/,15000),'the admin bans the pilot');
  ok(await waitFor(/Pilots online: (none|Server)?\s*\n/,30000),'the banned pilot is removed');
  await ctxA.close();
  const E=await guest('Guesty','guest0001',{ctx:await b.newContext()});
  ok(await until(async()=>/banned/.test(await E.evaluate(()=>document.body.innerText)),40000),'a banned pilot cannot rejoin');
  await E.context().close();
  await stopServer();
  const pr=JSON.parse(fs.readFileSync(path.join(DATA,CODE,'pilots.json'),'utf8'));
  ok(pr.ban&&pr.ban.guest0001&&pr.tok.guest0001,'tokens and bans are saved in pilots.json');
  const ck=JSON.parse(fs.readFileSync(path.join(DATA,CODE,'latest.json'),'utf8'));
  ok(Object.values((ck.S||ck).pilots||{}).some(p=>p.name==='Guesty'),"the pilot is kept in the galaxy save");
  const ret=Object.values((ck.S||ck).pilots||{}).filter(p=>/^Resetty/.test(p.name));
  ok(ret.length===2&&ret.every(p=>p.retired)&&ret.some(p=>/\(reset\)/.test(p.name)),'both reset pilots are kept in the galaxy, retired, the older one renamed ('+ret.map(p=>p.name).join(', ')+')');
  // 6. reset the galaxy: archived, and a brand-new one on the same code
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server is back');const gid0=ck.gid;
  admin('resetgalaxy');ok(await waitFor(/resetgalaxy confirm/,15000),'resetting the galaxy asks for confirm');
  admin('resetgalaxy confirm');
  ok(await waitFor(/brand-new galaxy/,60000)&&await waitFor(/No backup for this code yet[\s\S]*Hosting “[^\n]*\n[\s\S]*Hosting “|starting a brand-new galaxy\.[\s\S]*Hosting “/,180000),'the galaxy is reset and a new one is hosted');
  const fin=fs.readdirSync(path.join(DATA,CODE,'finished')).filter(f=>/-reset-/.test(f));
  ok(fin.length===1,'the old galaxy is archived ('+fin.join(', ')+')');
  await sleep(3000);await stopServer();
  const ck2=JSON.parse(fs.readFileSync(path.join(DATA,CODE,'latest.json'),'utf8'));
  ok(ck2.gid&&ck2.gid!==gid0,'the new galaxy is a different one ('+gid0+' to '+ck2.gid+')');
  const pr2=JSON.parse(fs.readFileSync(path.join(DATA,CODE,'pilots.json'),'utf8'));
  ok(pr2.ban&&pr2.ban.guest0001,'pilot records (bans, logins) carry over');
  await b.close();sig.kill();web.close();
  console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0)})().catch(async e=>{console.log('ERROR',e);try{srv&&srv.kill('SIGINT')}catch(_){}process.exit(2)});
