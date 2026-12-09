// The Brood Queen boarded by a guest through the real galaxy server (PLANETFALL_DESIGN.md, "Boarding the Brood Queen"): the guest asks,
// the server takes their companies, the guest fights her in their own game and reports the end, and the server settles her death.
// usage (from the repo root, after `python3 tools/build.py --persist`):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_queen.js [CHROME_PATH]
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
  const A=await guest('Slayer','guest0001');GA=A;ok(await waitFor(/Pilots online: .*Slayer/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&W&&W.player)'),60000),'the guest is in the galaxy');
  ok(await until(async()=>{await gev(A,'(()=>{if(S.player.docked)undock();return 1})()');await sleep(1500);return gev(A,'!S.player.docked')},60000),'the guest undocks');
  // the server: the Devouring, the Queen hatched in the guest's own system far out of the freeport's guns (held there, her other
  // bladders made unbreakable so the fight in space cannot kill her first), one bladder torn; the guest has companies
  const r=await sev(`(()=>{const P=S.pilots.guest0001;ascend('brood','hold');const D=S.dev;D.sid=P.sector;D.until=S.T;D.min=-1;dvqTick();qvSync();D.blad=[0,1e9,1e9,1e9];P.troops=4;const q=inW(WORLDS[D.sid],()=>W.ents.find(e=>e.alive&&qvIs(e,'queen')));if(q){q.x+=30000;q.z+=30000;q.st={...q.st,speed:0}}return JSON.stringify({st:D.st,sid:D.sid,sec:P.sector})})()`);
  console.log('  server:',r);ok(r&&/"st":"queen"/.test(r),'the server hatches the Queen in the guest\'s system');
  ok(await until(()=>gev(A,'!!W.ents.find(e=>e.alive&&qvIs(e,"queen"))'),60000),'the guest sees her');
  ok(await until(()=>gev(A,'S.player.troops>0'),30000),'the guest carries companies');
  // the guest asks to board: the server answers and the guest goes aboard in their own game
  await gev(A,'(()=>{const e=W.ents.find(e=>e.alive&&qvIs(e,"queen"));const p=W.player;p.x=e.x+e.st.radius+30;p.y=e.y;p.z=e.z;qbGo(e);return 1})()');
  ok(await until(()=>gev(A,'!!(LR&&LR.mis&&LR.mis.queen)'),30000),'the server lets the guest aboard her');
  const on=await sev(`JSON.stringify({qbOn:S.pilots.guest0001.qbOn,troops:S.pilots.guest0001.troops})`);ok(on&&/"n":4/.test(on)&&/"troops":0/.test(on),'the server took their four companies aboard: '+on);
  // (diagnostics) what takes the guest out of the boarding, if anything does
  await gev(A,"(()=>{window.__lg=[];return 1})()");
  for(const k of ['lrLeave','mpClientStart','startWith','exitSector','enterSector','undock','playerDeath'])await gev(A,"(()=>{const o="+k+";"+k+"=function(){window.__lg.push('"+k+" '+W.t+' LR '+!!LR+' dk '+S.player.docked+' on '+!!W.bdOn+' ealive '+(W.bdOn&&W.bdOn.e.alive)+' q '+!!qbQueenEnt()+' '+String(new Error().stack).split('\\n').slice(2,6).join('|'));return o.apply(this,arguments)};return 1})()");
  ok(await until(()=>gev(A,'!!(LR&&LR.bd&&LR.bd.qb)'),30000),'the fight is set up in the guest\'s game');
  // the guest fights through (forced here): the membranes open, the way cleared, the throne's phases, her heart
  await gev(A,`(()=>{const H=LR,B=H.bd;for(const id in H.gates)if(!H.gates[id].open)bdGateOpen(H,id,'test');for(const f of B.foes)if(f.bk&&f.room!=='throne')f.dead=true;const R=H.Pl.rooms.throne;H.x=(R.x0+R.x1)/2;H.z=R.z1-3;B.hp=1e4;return 1})()`);
  ok(await until(()=>gev(A,'LR.bd.qb.ph===1'),30000),'phase 1 in the guest\'s game');
  await gev(A,`(()=>{for(const f of LR.bd.foes)if(f.bk==='sac')bdHurtFoe(LR,f,9999);return 1})()`);
  ok(await until(()=>gev(A,'LR.bd.qb.ph===2'),30000),'phase 2');
  if(!(await gev(A,'!!LR')))console.log('  guest left:',await gev(A,'JSON.stringify({last:BD_LAST,on:!!W.bdOn,feed:FEED.slice(-4).map(f=>JSON.stringify(f).slice(0,160)),e:W.ents.filter(e=>qvIs(e,"queen")).map(e=>e.alive)})'));
  await gev(A,`(()=>{for(const f of LR.bd.foes)if(f.bk==='guard')bdHurtFoe(LR,f,99999);return 1})()`);
  if(!(await gev(A,'!!LR')))console.log('  guest left:',await gev(A,'JSON.stringify({last:BD_LAST,on:!!W.bdOn,dk:S.player.docked,dead:W.dead,lv:window.__lv,lg:window.__lg,feed:FEED.slice(-5).map(f=>JSON.stringify(f).slice(0,160)),e:W.ents.filter(e=>qvIs(e,"queen")).map(e=>e.alive)})'));
  await until(()=>gev(A,'!LR||LR.bd.qb.ph===3'),30000);
  if(!(await gev(A,'!!LR')))console.log('  guest left2:',await gev(A,'JSON.stringify({last:BD_LAST,on:!!W.bdOn,dk:S.player.docked||0,dead:W.dead||0,lv:window.__lv,lg:window.__lg,feed:FEED.slice(-5).map(f=>JSON.stringify(f).slice(0,160))})'));
  ok(await until(()=>gev(A,'LR.bd.qb.ph===3'),30000),'phase 3');
  await gev(A,`(()=>{LR.bd.hp=1e4;bdHurtFoe(LR,LR.bd.qb.heart,99999);return 1})()`);
  ok(await until(()=>gev(A,'!LR'),60000),'her heart dies and the guest comes out');
  ok(await until(async()=>/"dev":false/.test(await sev('JSON.stringify({dev:!!S.dev})')||''),30000),'the server settles it: the Queen is dead and the Devouring over');
  const w=await sev(`(()=>{const r=PERSIST.srv.rec.guest0001,P=S.pilots.guest0001;return JSON.stringify({dorm:!!S.brDorm,leg:r&&r.leg.pts,ach:!!(P.px&&P.px.ach&&P.px.ach.queenslayer),qbOn:!!P.qbOn,troops:P.troops,nodes:bloomNodes().length,why:S.devLog.slice(-1)[0].why})})()`);
  console.log('  server:',w);ok(w&&/"dorm":true/.test(w)&&/"leg":3/.test(w)&&/"qbOn":false/.test(w)&&/Slayer/.test(w),'the hive sleeps; the guest gets 3 Legend points; the kill is in their name');
  ok(w&&/"ach":true/.test(w),'the guest earns Queenslayer');
  ok(await until(()=>gev(A,'FEED.some(f=>/Legend points for the Queen/.test(JSON.stringify(f)))'),30000),'the guest is told of their Legend points');
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,300));try{console.log('  guest log:',await gev(GA,'JSON.stringify({lg:window.__lg,last:BD_LAST,feed:FEED.slice(-6).map(f=>f.msg)})'))}catch(x){}process.exit(1)});
