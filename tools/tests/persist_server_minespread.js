// Miners spread across the rocks (src/persist/1562_minespread.js; Matt, 14 Dec 2026: "And why is every miner mining the same rock"),
// through the real galaxy server: ten powers' miners launched together, a base's crews, independents, and a crowded rock in a running galaxy.
// usage (from the repo root, after `python3 tools/build.py --persist`):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_minespread.js [CHROME_PATH]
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
  const A=await guest('Miner','guest0001');ok(await waitFor(/Pilots online: .*Miner/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&W&&W.player)'),60000),'the guest is in the galaxy');
  await until(()=>gev(A,'(()=>{if(S.player.docked)undock();return !S.player.docked})()'),30000);
  // the guest's system on the server: its rocks and its station
  let r=await sev(`(()=>{const P=S.pilots.guest0001,w=WORLDS[P.sector],s=S.sectors[P.sector];return JSON.stringify({sid:P.sector,rocks:s.ast.filter(x=>!x.comet&&oreTotal(x)>0).length,st:!!(w&&w.stationEnt),side:w&&w.stationEnt&&w.stationEnt.fac})})()`);
  console.log('  server:',r);const I=JSON.parse(r||'{}');ok(I.rocks>=6&&I.st,'the guest\'s system has a station and rocks');
  // a claim count over one world's ships
  const CNT=`const cnt=(w,L)=>{const m=new Map();for(const x of L){if(!x.ai.ast)continue;m.set(x.ai.ast,(m.get(x.ai.ast)||0)+1)}return {n:m.size,max:Math.max(0,...m.values())}};`;
  // 1. a base's crews: the old crewRock gave every crew the one rock nearest the base
  r=await sev(`(()=>{${CNT}const P=S.pilots.guest0001,w=WORLDS[P.sector];return inW(w,()=>{const b=W.stationEnt,F=[];for(let i=0;i<8;i++){const f={ai:{},x:b.x,y:b.y,z:b.z};W.ents.push(f);F.push(f);f.ai.ast=crewRock(f,b)}const c=cnt(w,F);for(const f of F)W.ents.splice(W.ents.indexOf(f),1);return JSON.stringify(c)})})()`);
  console.log('  crews:',r);ok(r&&JSON.parse(r).max<=2&&JSON.parse(r).n>=4,'eight crews of one base spread over four or more rocks, two at most on each');
  // 2. independents (no wanted ore, no trait)
  r=await sev(`(()=>{${CNT}const P=S.pilots.guest0001,w=WORLDS[P.sector];return inW(w,()=>{const b=W.stationEnt,s=S.sectors[W.sid],F=[];for(let i=0;i<8;i++){const f={ai:{},x:b.x,y:b.y,z:b.z};W.ents.push(f);F.push(f);f.ai.ast=indRock(f,s,{run:{}})}const c=cnt(w,F);for(const f of F)W.ents.splice(W.ents.indexOf(f),1);return JSON.stringify(c)})})()`);
  console.log('  independents:',r);ok(r&&JSON.parse(r).max<=2&&JSON.parse(r).n>=4,'eight independents launched together spread out too');
  // 3. ten of a power's miners launched together from the station, flying for real on the server
  r=await sev(`(()=>{const P=S.pilots.guest0001,w=WORLDS[P.sector];return inW(w,()=>{const b=W.stationEnt;window.__mt=[];for(let i=0;i<10;i++){const e=spawnNPC('miner',FAC_IDS.includes(b.fac)?b.fac:'halcyon');if(!e)continue;e.x=b.x+rnd(-80,80);e.y=b.y;e.z=b.z+rnd(-80,80);e.ai.ast=null;e.ai.state=null;e.gfId=null;window.__mt.push(e)}return window.__mt.length})})()`);
  console.log('  spawned:',r);ok(+r>=8,'ten miners launch from the station');
  await sleep(6000);
  r=await sev(`(()=>{${CNT}const L=window.__mt.filter(e=>e.ai.ast);return JSON.stringify(cnt(null,L))})()`);
  console.log('  powers\' miners:',r);ok(r&&JSON.parse(r).max<=2&&JSON.parse(r).n>=4,'they spread over four or more rocks, two at most on each');
  // 4. a crowded rock in a running galaxy (as in a saved game): the extra miners move on within a few seconds
  r=await sev(`(()=>{const a=window.__mt[0].ai.ast;for(const e of window.__mt){e.ai.ast=a;e.ai.mspT=0}return 1})()`);
  await sleep(9000);
  r=await sev(`(()=>{${CNT}const L=window.__mt.filter(e=>e.ai.ast&&e.ai.state!=='return');return JSON.stringify(cnt(null,L))})()`);
  console.log('  after crowding:',r);ok(r&&JSON.parse(r).max<=3&&JSON.parse(r).n>=4,'ten miners put on one rock spread out again');
  r=await sev(`(()=>{for(const e of window.__mt)if(e.alive)inW(worldOf(e),()=>despawn(e));return 1})()`);
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,300));try{await stopServer()}catch(x){}process.exit(1)});
