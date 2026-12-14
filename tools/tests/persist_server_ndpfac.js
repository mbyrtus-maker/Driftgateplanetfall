// Protection covers a new faction's first 48 hours, its first 3 bases 12 hours each, and ends when it strikes first
// (src/persist/1631_ndpfac.js; Matt, 14 Dec 2026), through the real galaxy server.
// usage (from the repo root, after `python3 tools/build.py --persist`):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_ndpfac.js [CHROME_PATH]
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
  const H=3600,near=(a,b)=>Math.abs(a-b)<5;
  // pick 8 free sites for Depots
  let r=await sev(`(()=>{const P=S.pilots.guest0001;const ids=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&depCan(id)&&!DEF[id].home).slice(0,8);
    globalThis.__nd={ids,mk:i=>{const R=depMake(P,ids[i],{x:0,y:0,z:0},{},{});return R}};return JSON.stringify(ids)})()`);
  console.log('  server: sites',r);ok(r&&JSON.parse(r).length>=8,'eight free sites for Depots');
  // 1. the faction's first base opens its 48-hour window; its second and third share it
  r=await sev(`(()=>{const a=__nd.mk(0),b=__nd.mk(1);return JSON.stringify({a:a.ndp-S.T,b:b.ndp-S.T,g:a.grace-S.T,F:S.ndpF.guest0001,p:ndpProt(a)})})()`);
  console.log('  server:',r);let o=r&&JSON.parse(r);
  ok(o&&near(o.a,48*H)&&near(o.b,48*H)&&near(o.g,48*H)&&o.p,'the first bases are protected for the faction\'s first 48 hours');
  // 2. 47 hours on: the third base still gets 12 hours of its own; the fourth only the window's last hour
  r=await sev(`(()=>{S.ndpF.guest0001.t0-=47*3600;const c=__nd.mk(2),d=__nd.mk(3);return JSON.stringify({c:c.ndp-S.T,d:d.ndp-S.T,line:ndpfLine()})})()`);
  console.log('  server:',r);o=r&&JSON.parse(r);
  ok(o&&near(o.c,12*H),'the third base gets 12 hours of its own past the window');ok(o&&near(o.d,1*H),'the fourth base is protected only to the window\'s end');
  // 3. past the window a new base has no protection, and the message says so
  r=await sev(`(()=>{S.ndpF.guest0001.t0-=2*3600;const e=__nd.mk(4);return JSON.stringify({ndp:e.ndp,p:ndpProt(e),g:(e.grace||0)>S.T,line:ndpfLine()})})()`);
  console.log('  server:',r);o=r&&JSON.parse(r);
  ok(o&&!o.p&&!o.g,'a base built after the window has no protection');ok(o&&/no protection/.test(o.line),'and its message says so');
  // 4. striking first: firing back does not end it; a counted hit in an exchange the pilot started does
  r=await sev(`(()=>{const P=S.pilots.guest0001;S.ndpF.guest0001={t0:S.T,n:0};const f=__nd.mk(5);delete P.aggro;
    S.atkX=S.atkX||{};S.atkX['guest0001|halcyon']={T:S.T,last:S.T,n:1,first:'them'};standHit(P,'halcyon',5,'ship');const back=ndpProt(f);
    delete P.aggro;S.atkX['guest0001|halcyon']={T:S.T,last:S.T,n:1,first:'you'};standHit(P,'halcyon',5,'ship');
    const g=__nd.mk(6);return JSON.stringify({back,after:ndpProt(f),off:!!S.ndpF.guest0001.off,g:ndpProt(g)})})()`);
  console.log('  server:',r);o=r&&JSON.parse(r);
  ok(o&&o.back,'firing back at a power keeps the protection');ok(o&&!o.after&&o.off,'a counted hit the faction started ends its protection');
  ok(o&&!o.g,'and a base built after that has none, even among its first three');
  ok(await until(()=>gev(A,`FEED.some(f=>/no longer protected/.test(f.msg))`),20000),'the pilot is told');
  // 5. a save from before: windows restored from each base's build time
  r=await sev(`(()=>{const L=Object.values(S.stations).filter(R=>R.owner==='player'&&R.pid==='guest0001');const at=[-60,-8,-4,-2];
    L.forEach((R,i)=>{const t=at[i];if(t==null){R.pid='other1';R.ndp=0;return}R.ndp=S.T+t*3600+NDP.t;R.grace=R.ndp});delete S.ndpF;delete S.ndpFv;ndpfMigrate();
    return JSON.stringify({h:L.slice(0,4).map(R=>Math.round(((R.ndp||0)-S.T)/360)/10),F:S.ndpF,v:S.ndpFv,k:L.slice(0,4).map(R=>R.pid+':'+R.sid)})})()`);
  console.log('  server: migrated',r);o=r&&JSON.parse(r);
  o=o&&o.h;ok(o&&o[0]<=0&&o[1]===4&&o[2]===8&&o[3]<=0,'old saves: the faction\'s first 3 keep 12 hours each from their build, later ones lose it');
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,300));try{await stopServer()}catch(x){}process.exit(1)});
