// Overreach strain shows in the company's books (src/persist/1667_strainbook.js; Matt, 14 Dec 2026: "Somewhere in the income,
// strain needs to be identified and shown"), through the real galaxy server: garrison pay is booked on the bases that paid it,
// and the guest's Company screen shows it in Overview → Income and Summary.
// usage (from the repo root, after `python3 tools/build.py --persist`):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_strainbook.js [CHROME_PATH]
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
  const A=await guest('Founder','guest0001');ok(await waitFor(/Pilots online: .*Founder/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&W&&W.player)'),60000),'the guest is in the galaxy');
  // the guest's faction holds 10 bases (4 over the strain line), its first a Station
  let r=await sev(`(()=>{if(S.dev)dvqEnd('a test');QUEEN21.chance=0;const P=S.pilots.guest0001;P.decl={name:'Test Free Company',T:S.T};P.credits=200000;
    const ids=SECTOR_DEFS.map(d=>d.id).filter(id=>{const R=S.stations[id];return(R?FAC_IDS.includes(R.owner)&&R.kind==='depot':depCan(id))&&!DEF[id].home}).slice(0,10);
    ids.forEach((id,i)=>{let R=S.stations[id];if(!R)R=depMake(P,id,{x:0,y:0,z:0},{},{});R.owner='player';R.pid='guest0001';R.kind='depot';R.name=DEF[id].name+(i?' Depot':' Station');if(i===0)R.pst=1;else delete R.pst;delete R.grace;delete R.ndp});sectorOwnerReset();
    return JSON.stringify({n:ids.length,pc:ascpPfCounts()['pf:guest0001']})})()`);
  console.log('  server:',r);ok(r&&/"pc":10/.test(r),'the faction holds 10 systems');
  r=await sev(`(()=>{const P=S.pilots.guest0001,c0=P.credits;let ok;try{ok=devLedger(()=>{ovrHour(1/60);S.T+=60;ovrHour(1/60)})}catch(e){ok='ERR '+e}
    const mine=Object.values(S.stations).filter(R=>R.owner==='player'&&R.pid==='guest0001');let bk=0,n=0;for(const R of mine)for(const e of R.eco||[])if(e.k==='overreach strain'){bk-=e.n;n++}
    return JSON.stringify({paid:c0-P.credits,bk,n,ok,info:(()=>{const I=sbInfo(P);return I&&{over:I.over,rate:Math.round(I.rate)}})()})})()`);
  console.log('  server:',r);const m=/"paid":(\d+),"bk":(\d+),"n":(\d+)/.exec(r||'');
  ok(m&&+m[1]>0&&Math.abs(m[1]-m[2])<=+m[3],'every credit of garrison pay is booked on the base that paid it');
  ok(m&&+m[3]<=9,'one entry per base per five minutes (two charges merged)');ok(r&&!/ERR|"ok":false/.test(r),'the ledger stays exact');
  // the guest's Company screen
  ok(await until(()=>gev(A,`Object.values(S.stations).some(R=>R.owner==='player'&&(R.eco||[]).some(e=>e.k==='overreach strain'))`),30000),'the guest sees the booked strain');
  const html=async(sub)=>gev(A,`(()=>{coSec='overview';coSub.overview='${sub}';coPk.economy='co';coTab=uxTabFor('overview');coUxTab=coTab;const el=$('company');el.hidden=false;renderCompany();return el.innerHTML})()`);
  let h=await html('income');ok(/overreach strain/.test(h),'Income lists "overreach strain" among where the money went');
  ok(/Overreach strain · −[\d,]+ cr\/h/.test(h),'Income explains the strain with its hourly rate');
  await A.screenshot({path:'/tmp/strain_income.png'});
  h=await html('summary');ok(/strain −[\d,]+/.test(h),'Summary\'s Last hour tile names the strain');
  ok(/Overreach strain: Test Free Company holds 10 systems, 4 over 6/.test(h),'Needs you carries the strain and its rate');
  await A.screenshot({path:'/tmp/strain_summary.png'});
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,300));try{await stopServer()}catch(x){}process.exit(1)});
