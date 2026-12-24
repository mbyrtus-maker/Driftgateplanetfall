// Dev menu hulls come Standard on the galaxy server (Matt, 23 Dec 2026: "why do I still have unbranded grade 5s?"; src/persist/1781_devstd.js):
// a developer pilot's Fly it and corvette button give Standard parts; new modules on the corvette you fly keep its own parts;
// Reload it still gives the top grade; the once-only reset turns the menu's old grade 5 parts Standard and keeps a record.
// usage (from the repo root, after `python3 tools/build.py --persist`): NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_devstd.js [CHROME_PATH]
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),CHROME=process.argv[2]||'',SIG=9431,CODE='pftest'+Date.now().toString(36);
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
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const A=await guest('Stdpilot','guest0001');ok(await waitFor(/Pilots online: .*Stdpilot/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  const LED="(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()";
  console.log('  server setup:',await sev(`(()=>{const P=S.pilots.guest0001;devLedger(()=>{P.credits+=500000});P.rp=1e8;S.ledger0=(()=>{const l=ledger();return{tot:l.tot,credits:l.credits}})();return P.cls+' '+P.docked+' '+P.sector})()`));


  const st=async()=>JSON.parse(await sev(`(()=>{const P=S.pilots.guest0001,F=fitOf(P);return JSON.stringify({cls:P.cls,g:F.g.join(''),ug:F.ug.join(''),t:Object.values(P.tiers).join(''),m:P.sysm||{},cvm:(P.cvm||[]).join(),dr:(P.bay||{}).drone||0,cap:P.cls==='corvette'?cvDroneCap(P):CLASSES[P.cls].drones||0,led:${LED}})})()`));
  const mine=()=>sev("(()=>{const P=S.pilots.guest0001;devLedger(()=>{for(const k in P.tiers)P.tiers[k]=1;P.tiers.power=5;P.tiers.armor=2;P.tiers.cargo=5;P.sysm={power:'ad',armor:'hf',cargo:'hf'}});return 'ok'})()");
  const go=async(m)=>{await gev(A,'(netSend('+m+'),1)');await sleep(2000);const r=await st();console.log('  '+m,JSON.stringify(r));return r};
  const std=r=>/^1+$/.test(r.g+r.ug+r.t)&&!Object.values(r.m).some(Boolean),CV="{t:'dev',k:'cvMe',fac:'freehold',fit:['weapons','hangar','tender']}";
  await sleep(2500);await sev("(()=>{delete S.dvg5;return 1})()");
  admin('dev Stdpilot');await waitFor(/can now use the developer/,15000);await sleep(2500);
  let r;
  r=await go("{t:'dev',k:'hull',cls:'heavy',fac:'halcyon'}");ok(r.cls==='heavy'&&std(r)&&r.led==='exact','Fly it: a heavy fighter comes Standard',r);
  await mine();r=await go("{t:'dev',k:'hull',cls:'heavy',fac:'halcyon'}");ok(r.t==='15112151'&&r.m.power==='ad'&&/^1+$/.test(r.g+r.ug),'Fly it on the hull you already fly keeps its own systems',r);
  r=await go(CV);ok(r.cls==='corvette'&&std(r)&&r.cvm==='weapons,hangar,tender'&&r.dr===r.cap&&r.led==='exact','the corvette button: Standard parts, the modules picked, drones full',r);
  await mine();r=await go("{t:'dev',k:'cvMe',fac:'freehold',fit:['weapons','mining','tender']}");ok(r.t==='15112151'&&r.m.power==='ad'&&/^1+$/.test(r.g+r.ug)&&r.cvm==='weapons,mining,tender'&&r.dr===r.cap&&r.led==='exact','new modules on the corvette you fly keep its own parts',r);
  r=await go("{t:'dev',k:'load'}");ok(/^5+$/.test(r.g)&&r.t==='55555555'&&r.led==='exact','Reload it still gives the top grade',r);
  // Matt's save of 23 Dec 2026: that corvette, and a stored fighter with three grade 5 lasers
  await sev("(()=>{const P=S.pilots.guest0001;devLedger(()=>{P.ships=[{cls:'interceptor',tiers:baseTiers(),tune:{},bay:{},rack:0,swarm:0,hullInv:{},stored:0,at:'x',fit:{cls:'interceptor',d:'freehold',w:['laser','laser','laser'],u:['land'],g:[5,5,5],ug:[1],wi:[null,null,null],ui:[null]}}]});delete S.dvg5;return 1})()");
  ok(await until(async()=>(await sev("!!(S.dvg5&&S.dvg5.guest0001)"))==='true',20000),'the once-only reset runs');
  r=await st();const x=JSON.parse(await sev("JSON.stringify({b:S.pilots.guest0001.ships[0].fit.g.join(''),was:S.dvg5.guest0001.map(w=>[w.cls,w.fit.g.join(''),w.tiers.armor])})"));console.log('  after the reset',JSON.stringify(r),JSON.stringify(x));
  ok(/^1+$/.test(r.g+r.ug)&&r.t==='15112151'&&r.m.power==='ad'&&r.m.armor==='hf'&&r.m.cargo==='hf'&&r.led==='exact','unbranded grade 5 gone; Granite reactor and Foundry hold stay 5, Foundry armour back to 2; ledger exact',r);
  ok(x.b==='111'&&JSON.stringify(x.was)==='[["corvette","55555",5],["interceptor","555",1]]','the stored fighter is reset too, and what was fitted is on record',x);
  ok(await until(()=>gev(A,"fitOf(S.player).g.every(g=>g===1)&&S.player.tiers.engine===1"),10000),'the guest sees it');
  r=await go("{t:'dev',k:'load'}");await sleep(3000);r=await st();ok(/^5+$/.test(r.g),'the reset runs once: Reload it afterwards stays',r);
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,300));try{await stopServer()}catch(x){}process.exit(1)});
