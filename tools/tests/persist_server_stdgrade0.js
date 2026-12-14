// Standard parts are grade 0 (Matt, 13 Dec 2026) on the galaxy server: a guest buys hulls and each comes with Standard (grade 0) in every slot,
// the ledger stays exact, and the guest's Loadout says "Standard · grade 0".
// usage (from the repo root, after `python3 tools/build.py --persist`): NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_stdgrade0.js [CHROME_PATH]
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
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const A=await guest('Stdpilot','guest0001');ok(await waitFor(/Pilots online: .*Stdpilot/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  const LED="(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()";
  console.log('  server setup:',await sev(`(()=>{const P=S.pilots.guest0001;devLedger(()=>{P.credits+=500000});P.rp=1e8;S.ledger0=(()=>{const l=ledger();return{tot:l.tot,credits:l.credits}})();return P.cls+' '+P.docked+' '+P.sector})()`));
  ok(await gev(A,"sgStd('pt_gun')&&/Standard, grade 0/.test(ITEMS.mq_bl_laser.trTxt)"),'the guest sees standard parts as grade 0');
  for(const h of ['striker','freighter','heavy']){
    await until(()=>gev(A,'S.player.credits>100000'),20000);
    await gev(A,`(dockClick('hull','${h}'),1)`);
    const got=await until(()=>gev(A,`S.player.cls==='${h}'`),30000);
    const r=await sev(`(()=>{const P=S.pilots.guest0001,F=fitOf(P),D=slotsOf(P.cls,designOf(P.faction,P.cls)?P.faction:null);const good=['w','u'].every(g=>(D[g]||[]).every((k,i)=>!k||(g==='w'?F.w:F.u)[i]===k&&!((g==='w'?F.wi:F.ui)||[])[i]&&(((g==='w'?F.g:F.ug)[i])||1)===1));return JSON.stringify({cls:P.cls,good,w:F.w,u:F.u,led:${LED}})})()`);
    console.log('  server after '+h+':',r);const o=r&&r[0]==='{'?JSON.parse(r):{};
    ok(got&&o.cls===h&&o.good,`the guest buys a ${h}: Standard in every slot on the server`);
    ok(o.led==='exact','ledger exact after the guest buys a '+h+' '+o.led);
    await sleep(2500);
    const gm=await gev(A,"String(dockErr||'')");console.log('  guest message:',gm.slice(-160));
    const ld=await gev(A,"(()=>{dockTab='upg';ldSel='w:0';renderDock();return $('dBody').innerText.replace(/\\s+/g,' ')})()");
    ok(/Standard · grade 0/.test(ld),'the guest\'s Loadout shows Standard · grade 0 on the '+h)}
  // a plain part and system above grade 0 (old brand parts after 1151_nobrand.js) read Unbranded, not Standard
  console.log('  server old brand gear:',await sev(`(()=>{const P=S.pilots.guest0001,F=fitOf(P),i=F.w.indexOf('missile');devLedger(()=>{F.g[i]=5;F.wi[i]=null;P.tiers.power=5;if(P.sysm)delete P.sysm.power});return i+' '+F.w[i]})()`));
  ok(await until(()=>gev(A,"(()=>{const F=fitOf(S.player);return F.g[F.w.indexOf('missile')]===5&&S.player.tiers.power===5})()"),20000),'the guest gets the grade 5 plain missile launcher and reactor');
  await sleep(1500);
  const ub=await gev(A,"(()=>{const F=fitOf(S.player),i=F.w.indexOf('missile');dockTab='upg';ldSel='w:'+i;renderDock();return $('dBody').innerText.replace(/\\s+/g,' ')})()");
  console.log('  guest loadout:',(ub.match(/.{0,80}Unbranded.{0,120}/)||[''])[0]);
  ok(/Unbranded missile launcher G5/.test(ub)&&/Unbranded, grade 5/.test(ub)&&!/Standard, grade 0[^.]*\. A hull/.test(ub.slice(ub.indexOf('Unbranded missile launcher G5')))&&/Unbranded G5/.test(ub),'the guest\'s Loadout calls grade 5 plain gear Unbranded G5, not Standard');
  // taking systems out (Matt, 14 Dec 2026: "I also can't remove my reactor" / "Or cargo hold or payload bay")
  console.log('  server systems:',await sev(`(()=>{const P=S.pilots.guest0001;devLedger(()=>{P.tiers.cargo=5;P.tiers.payload=5;P.sysm=P.sysm||{};delete P.sysm.cargo;delete P.sysm.payload});S.ledger0=(()=>{const l=ledger();return{tot:l.tot,credits:l.credits}})();return JSON.stringify(P.tiers)})()`));
  await sleep(1500);
  const ui=await gev(A,"(()=>{dockTab='upg';ldSel='sys:power';renderDock();return !!$('dBody').querySelector('[data-act=\"sysout\"]')})()");
  ok(ui,'the guest\'s Loadout offers Take out on the grade 5 reactor');
  console.log('  guest rating:',await gev(A,'ratingOf(S.player)+" cap "+gradeCap(S.player)'),' server:',await sev(`ratingOf(S.pilots.guest0001)+' cap '+gradeCap(S.pilots.guest0001)`));
  for(const sl of ['power','cargo','payload']){
    await gev(A,`(dockClick('sysout','${sl}'),1)`);
    const done=await until(()=>gev(A,`(S.player.tiers.${sl}||1)===1`),20000);
    const r=await sev(`(()=>{const P=S.pilots.guest0001,c=(()=>{let x;runAs('guest0001',()=>{x=dockCtx()});return x})(),st=c.storage;return JSON.stringify({t:P.tiers.${sl},m:(P.sysm||{}).${sl}||null,out:st['sy_${sl}_g5']||0,led:${LED}})})()`);
    console.log('  server after taking out '+sl+':',r,' guest:',(await gev(A,"String(dockErr||'')")).slice(0,160));const o=r&&r[0]==='{'?JSON.parse(r):{};
    ok(done&&o.t===1&&o.out>=1,`the guest takes out the grade 5 ${sl}: Standard grade 1 in, the grade 5 in the store`);
    ok(o.led==='exact','ledger exact after taking out the '+sl+' '+o.led)}
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,300));try{await stopServer()}catch(x){}process.exit(1)});
