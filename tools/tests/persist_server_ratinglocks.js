// The Contractor Rating's grade locks, shown where you fit and buy (Matt, 14 Dec 2026), for a guest on the galaxy server: a pilot at
// Rating 5 sees the strip (grades 1 to 3 ticked, 4 and 5 locked with their Ratings), locked Fit and Install rows, and the Market's
// locks. Screenshots go to $DG_OUT (default /tmp). usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_ratinglocks.js [CHROME_PATH]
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
async function sev(code){const n0=out.length;admin('eval '+code.replace(/\n/g,' '));const t=Date.now();while(Date.now()-t<20000){const m=/EVAL ([^\n]*)/.exec(out.slice(n0));if(m)return m[1];await sleep(300)}return null}
(async()=>{
  const OUTD=process.env.DG_OUT||'/tmp';
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const ctx=await b.newContext({viewport:{width:1500,height:900}});
  const A=await guest('Ratepilot','guest0001',{ctx});ok(await waitFor(/Pilots online: .*Ratepilot/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  // Rating 5; a grade 4 maker laser and a grade 5 reactor in the vault; both on this market's shelf too
  console.log('  server setup:',await sev(`(()=>{const P=S.pilots.guest0001;P.rp=RATING.need[5]+10;const lz=Object.keys(ITEMS).find(k=>ITEMS[k].grade===4&&ITEMS[k].part==='laser'&&ITEMS[k].maker),rc='sy_power_g5';let c;runAs('guest0001',()=>{c=dockCtx()});devLedger(()=>{inv.add(c.storage,lz,1);inv.add(c.storage,rc,1);inv.add(c.storage,'mq_bl_laser',1);if(c.market){inv.add(c.market,lz,1);inv.add(c.market,rc,1)}});return lz+' '+ratingOf(P)+' cap '+gradeCap(P)})()`));
  ok(await until(()=>gev(A,'ratingOf(S.player)===5'),20000),'the guest is at Contractor Rating 5');
  await sleep(2500);
  // the Loadout: a laser slot's Fit instead list
  const lo=await gev(A,`(()=>{const F=fitOf(S.player),i=F.w.indexOf('laser');dockTab='upg';ldSel='w:'+i;renderDock();const B=$('dBody'),s=B.querySelector('.rlstrip'),L=[...B.querySelectorAll('.ldopt')].find(r=>/G4/.test(r.textContent));return JSON.stringify({strip:s?s.innerText.replace(/\\s+/g,' '):'',row:L?L.innerText.replace(/\\s+/g,' '):'',dis:L?L.querySelector('button').disabled:null})})()`);
  console.log('  loadout:',lo);const L1=JSON.parse(lo);
  ok(/^Grades you qualify for \(raise rating to get more access\)/i.test(L1.strip)&&/✓ G3/.test(L1.strip)&&!/Contractor|fits parts/i.test(L1.strip)&&/G4 · Rating 6/.test(L1.strip)&&/G5 · Rating 8/.test(L1.strip),'the Loadout strip says which grades you qualify for, ticks grade 3, and shows grades 4 and 5 locked at Ratings 6 and 8');
  ok(/needs Contractor Rating 6 \(you're 5\)/.test(L1.row)&&L1.dis===true,'the grade 4 laser row is locked with the Rating it needs, Fit disabled');
  await A.screenshot({path:path.join(OUTD,'ratinglocks_loadout.png')});
  const sy=await gev(A,`(()=>{dockTab='upg';ldSel='sys:power';renderDock();const B=$('dBody'),R=[...B.querySelectorAll('.ldopt')].find(r=>/G5/.test(r.textContent));return JSON.stringify({row:R?R.innerText.replace(/\\s+/g,' '):'',dis:R?R.querySelector('button').disabled:null})})()`);
  console.log('  systems:',sy);const S1=JSON.parse(sy);
  ok(/needs Contractor Rating 8 \(you're 5\)/.test(S1.row)&&S1.dis===true,'the grade 5 reactor row is locked with Rating 8, Install disabled');
  await A.screenshot({path:path.join(OUTD,'ratinglocks_system.png')});
  // the Market
  const mk=await gev(A,`(()=>{dockTab='market';renderDock();dockClick('mkf','parts');dockClick('mkf','p_wpn');const B=$('dBody'),rows=[...B.querySelectorAll('.mkt[data-act="mksel"]')],lk=rows.filter(x=>x.querySelector('.rltag')).map(x=>x.dataset.arg);const g4=rows.find(x=>ITEMS[x.dataset.arg]&&ITEMS[x.dataset.arg].grade===4&&ITEMS[x.dataset.arg].part==='laser');if(g4)dockClick('mksel',g4.dataset.arg);const D=$('dBody').querySelector('.mkdet');return JSON.stringify({strip:!!$('dBody').querySelector('.rlstrip'),lk,det:D?D.innerText.replace(/\\s+/g,' ').slice(0,300):''})})()`);
  console.log('  market:',mk);const M1=JSON.parse(mk);
  ok(M1.strip&&M1.lk.length>=1,'the Market shows the strip and locks rows above grade 3');
  ok(/needs Contractor Rating 6/.test(M1.det)&&/can buy, keep or sell it, but you can't fit it/.test(M1.det),'the Market detail says the grade 4 part can be bought but not fitted until Rating 6');
  await A.screenshot({path:path.join(OUTD,'ratinglocks_market.png')});
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,300));try{await stopServer()}catch(x){}process.exit(1)});
