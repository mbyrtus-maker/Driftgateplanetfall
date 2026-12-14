// A declared player faction that leads is treated as a leading power (src/persist/1557_pflead.js; Matt, 14 Dec 2026: "Are the ai
// powers even attempting to worsen relations with me or take any of my systems?" / "Also am I hit with strain?"), through the
// real galaxy server: the truce at 20 systems, war, strikes at its bases, garrison pay, and the truce's end.
// usage (from the repo root, after `python3 tools/build.py --persist`):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_pflead.js [CHROME_PATH]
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
  await gev(A,`(()=>{S.player.decl={name:'Test Free Company',T:S.T};return 1})()`);
  await until(()=>gev(A,'(()=>{if(S.player.docked)undock();return !S.player.docked})()'),30000);
  const fed=re=>gev(A,`FEED.some(f=>${re}.test(f.msg))`);
  // the guest's faction takes over 21 of the powers' depots (no protection), more than any power holds
  let r=await sev(`(()=>{if(S.dev)dvqEnd('a test');QUEEN21.chance=0;const P=S.pilots.guest0001;P.decl={name:'Test Free Company',T:S.T};P.credits=200000;
    const ids=SECTOR_DEFS.map(d=>d.id).filter(id=>{const R=S.stations[id];return(R?FAC_IDS.includes(R.owner)&&R.kind==='depot':depCan(id))&&!DEF[id].home}).slice(0,21);
    ids.forEach((id,i)=>{let R=S.stations[id];if(!R)R=depMake(P,id,{x:0,y:0,z:0},{},{});R.owner='player';R.pid='guest0001';R.kind='depot';if(i===0)R.pst=1;else delete R.pst;delete R.grace;delete R.ndp});sectorOwnerReset();
    const cc=controlCounts();return JSON.stringify({n:ids.length,pc:ascpPfCounts()['pf:guest0001'],mx:Math.max(...FAC_IDS.map(f=>cc[f]||0))})})()`);
  console.log('  server:',r);ok(r&&/"pc":2[01]/.test(r),'the faction holds 20 or more systems, more than any power');
  // 1. the truce
  ok(await until(async()=>/"k":"pf:guest0001"/.test(await sev(`JSON.stringify(S.pfCoal||{})`)),20000),'the powers call a truce against the faction');
  ok(await until(()=>fed('/A truce against Test Free Company/'),30000),'every pilot hears of the truce');
  r=await sev(`JSON.stringify(FAC_IDS.map(f=>pilotHostile(S.pilots.guest0001,f)))`);ok(r==='[true,true,true]','the faction is at war with all three powers');
  ok(await until(()=>gev(A,`FAC_IDS.every(f=>relBandX('pf:'+pkeyOf(S.player),f)===0)`),20000),"the guest's boards read War with every power");
  // 2. a power's war targets include the faction's bases, and its sieges go ahead
  r=await sev(`(()=>{const mine=Object.keys(S.stations).filter(s=>S.stations[s].owner==='player'&&S.stations[s].pid==='guest0001');
    for(const f of FAC_IDS){const I=intelOf(f);for(const s of mine)I[s]={T:S.T,own:intelOwner(s)}}
    const n0=S.events.length;for(const f of FAC_IDS){for(let i=0;i<8;i++){S.ai[f].next=0;planOffensive(f)}}
    const ev=S.events.slice(n0).filter(e=>e.type==='offensive');const at=ev.filter(e=>e.st&&mine.includes(e.st));
    return JSON.stringify({n:ev.length,at:at.length,grace:mine.filter(s=>S.stations[s].grace>S.T).length,sid:at[0]&&at[0].st})})()`);
  console.log('  server:',r);ok(r&&/"at":[1-9]/.test(r)&&/"grace":0/.test(r),"the powers send strike groups at the faction's bases (and leave no grace behind)");
  const sid=(/"sid":"(\w+)"/.exec(r)||[])[1];
  r=await sev(`(()=>{let a,b;PFL_SID='${sid}';a=fightsAt('varkesh','player');PFL_SID=null;b=fightsAt('varkesh','player');return JSON.stringify({a,b})})()`);
  ok(r==='{"a":true,"b":false}','a siege on the faction\'s base checks that base\'s owner, not the server\'s pilot');
  // 3. strain: garrison pay from the owner's credits to the Compact, the ledger exact
  r=await sev(`(()=>{const P=S.pilots.guest0001,c0=P.credits,n0=S.econ.treasury.neutral||0;let ok;try{ok=devLedger(()=>ovrHour(1))}catch(e){ok='ERR '+e}
    return JSON.stringify({paid:c0-S.pilots.guest0001.credits,got:(S.econ.treasury.neutral||0)-n0,ovr:S.ovr['pf:guest0001'],ok})})()`);
  console.log('  server:',r);const m=/"paid":(\d+),"got":(\d+)/.exec(r||'');
  ok(m&&+m[1]>0&&m[1]===m[2],'the faction pays garrison pay, all of it to the Compact');ok(r&&!/ERR|"ok":false/.test(r),'the ledger stays exact');
  // the truce ends when the faction falls to 18
  r=await sev(`(()=>{const mine=Object.keys(S.stations).filter(s=>S.stations[s].owner==='player'&&S.stations[s].pid==='guest0001');for(const s of mine.filter(x=>!S.stations[x].pst).slice(0,5)){S.stations[s].owner='varkesh';delete S.stations[s].pid}sectorOwnerReset();return ascpPfCounts()['pf:guest0001']})()`);
  console.log('  server: faction now',r);
  ok(await until(async()=>/^null$/.test(await sev(`JSON.stringify(S.pfCoal||null)`)),20000),'the truce collapses once the faction falls to 18');
  ok(await until(()=>fed('/The truce against Test Free Company has collapsed/'),30000),'and every pilot hears it');
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,300));try{await stopServer()}catch(x){}process.exit(1)});
