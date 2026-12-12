// Powers hunt the Brood Queen while their Ascendancy is on hold (src/persist/1322_queenhunt.js; Matt, 12 Dec 2026: "While an empire's
// ascendency is on hold and the brood queen lives, they should target the brood queen for death asap"), through the real galaxy server.
// usage (from the repo root, after `python3 tools/build.py --persist`):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_queenhunt.js [CHROME_PATH]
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
  const A=await guest('Hunter','guest0001');GA=A;ok(await waitFor(/Pilots online: .*Hunter/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&W&&W.player)'),60000),'the guest is in the galaxy');
  const fed=re=>gev(A,`FEED.some(f=>${re}.test(f.msg))`);
  const PIN=`(()=>{if(!window.__ccw){window.__ccw=1;const o=controlCounts;controlCounts=function(){const n=o.apply(this,arguments);return window.__cc?Object.assign({},window.__cc):n}}window.__cc={ostrova:25.5,varkesh:8.5,halcyon:1.5,brood:4};ASC.first=0;return 1})()`;
  await gev(A,PIN);
  // the server: Ostrova at 25.5, four Ostrova carriers and a Varkesh one far from the hive, then a Devouring
  let r=await sev(`(()=>{${PIN};lenApply();S.q21={ostrova:true,varkesh:false,halcyon:false};S.victory=null;S.ascTold={};const hive=dvqHive();
    const far=f=>Object.values(S.stations).filter(R=>R&&R.owner===f&&HOP[hive][R.sid]>=2).sort((a,b)=>HOP[hive][b.sid]-HOP[hive][a.sid])[0];
    const so=far('ostrova')||far('halcyon'),sv=far('varkesh')||so;const os=[0,1,2,3].map(()=>makeCarrier('ostrova',so.sid,{})),c=makeCarrier('varkesh',sv.sid,{});
    window.__ids=[...os.map(t=>t.id),c.id];for(const t of [...os,c])t.dest=t.sector;dvqStart();return JSON.stringify({hive,so:so.sid,dev:S.dev&&S.dev.st,ids:window.__ids})})()`);
  console.log('  server:',r);ok(r&&/"dev":"chrysalis"/.test(r),'the server starts a Devouring with Ostrova at 25.5 systems');
  const st=()=>sev(`JSON.stringify(window.__ids.map(id=>{const t=S.frigates.find(x=>x.id===id);return t?{side:t.side,dest:t.dest,qh:!!t.qh,at:t.sector}:null}).concat([S.dev&&S.dev.sid]))`);
  const OS=a=>a.slice(0,4),VK=a=>a[4],HER=a=>a[5];
  ok(await until(async()=>{const s=JSON.parse(await st());return OS(s).filter(t=>t.qh&&t.dest===HER(s)).length===2},30000),'half of Ostrova\'s 4 capitals (2) are ordered to the chrysalis at once');
  r=await st();console.log('  server:',r);const s=JSON.parse(r);await sev(`(()=>{window.__hunt=window.__ids.slice(0,4).filter(id=>{const t=S.frigates.find(x=>x.id===id);return t&&t.qh});return 1})()`);
  ok(OS(s).filter(t=>!t.qh&&t.dest!==HER(s)).length===2,'the other 2 keep their own orders at home');
  ok(!VK(s).qh&&VK(s).dest!==HER(s),'Varkesh, not held back, keeps its own orders');
  ok(await until(()=>fed('/Ostrova turns on the Brood chrysalis: with its Ascendancy on hold until she is dead, it sends 2 of its 4 capital ships at her .* keeps the rest at home/'),30000),'every pilot hears Ostrova turn on her');
  ok(await until(()=>gev(A,`/2 capital ships are hunting her/.test(ascpCard())`),20000),'the Overview card says Ostrova\'s capitals are hunting her');
  // they move toward her
  await sev(`(()=>{for(let i=0;i<200;i++){S.T+=10;strategicTick()}return 1})()`);
  r=await st();console.log('  server after 2000 s:',r,await sev(`JSON.stringify({dev:S.dev&&S.dev.st,hp:S.dev&&S.dev.hp,cc:controlCounts().ostrova,crt:window.__ids.map(id=>{const t=S.frigates.find(x=>x.id===id);return t&&[t.crt,t.hull,t.call]})})`));const s2=JSON.parse(r);
    const hops=await sev(`JSON.stringify(window.__hunt.map(id=>{const t=S.frigates.find(x=>x.id===id);return t?HOP[S.dev.sid][t.sector]:null}))`);
  const h0=await sev(`JSON.stringify(HOP[S.dev.sid]['${OS(s)[0].at}'])`);console.log('  hops to her: start',h0,'now',hops);
  ok(JSON.parse(hops).some(h=>h!=null&&h<JSON.parse(h0)),'they close on her (a carrier lost on the way is the war)');
  // not held back any more: released
  await sev(`(()=>{window.__cc.ostrova=20;return 1})()`);
  ok(await until(async()=>{const s=JSON.parse(await st());return OS(s).every(t=>!t||!t.qh)},30000),'below 24 systems, Ostrova\'s capitals go back to their own orders');
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,300));try{await stopServer()}catch(x){}process.exit(1)});
