// Your course wins over a capital's standing orders on the galaxy server (Matt, 21 Dec 2026; src/persist/1913_capcourse.js):
// "My capital ship helm is fighting me they are trying to jump to a location that is not the set course, is not the manual
// course I've set and they keep resetting what I've set." A guest stands on the bridge of a Destroyer of its own that its
// overseer put on patrol elsewhere: the patrol waits while the guest is aboard; a Jump from the bridge ends the patrol and holds
// through strategic ticks; a Set course holds; the overseer gives it no new orders; a fleet group member keeps its course.
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_capcourse.js [CHROME_PATH]
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),CHROME=process.argv[2]||'',SIG=9421,CODE='pftest'+Date.now().toString(36);
const DATA=fs.mkdtempSync('/tmp/pfsrv-');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
function serve(){return new Promise(res=>{const s=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);const f=path.join(ROOT,path.normalize(p));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});fs.createReadStream(f).pipe(r)});
  s.listen(0,'127.0.0.1',()=>res(s))})}
let out='',srv=null;
function startServer(){out='';const a=['server.js','--galaxy',CODE,'--game','test-local','--data',DATA,'--sig',`ws://127.0.0.1:${SIG}/`,'--mqtt','ws://127.0.0.1:9/','--ice','none'];
  if(CHROME)a.push('--chrome',CHROME);const p=spawn(process.execPath,a,{cwd:path.join(ROOT,'server'),env:Object.assign({},process.env,{DG_ADMIN_STDIN:'1',DG_TEST_EVAL:'1'})});
  p.stdout.on('data',d=>{out+=d;for(const l of String(d).split('\n'))if(l.trim()&&!/page error/.test(l)&&!/^EVAL/.test(l))console.log('  srv| '+l.slice(0,300))});p.stderr.on('data',d=>out+=d);return p}
async function stopServer(){srv.kill('SIGINT');await new Promise(r=>srv.on('exit',r))}
const admin=line=>srv.stdin.write(line+'\n');
async function waitFor(re,ms){const t=Date.now();while(Date.now()-t<ms){if(re.test(out))return true;await sleep(500)}return false}
async function until(fn,ms){const t=Date.now();while(Date.now()-t<ms){try{if(await fn())return true}catch(e){}await sleep(500)}return false}
let b,port;
async function guest(name,pid,opt={}){const ctx=opt.ctx||await b.newContext();const g=await ctx.newPage();g.on('pageerror',e=>console.log('  guest page error:',String(e).slice(0,200)));
  await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=${name}&pid=${pid}&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
  await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await g.evaluate("selFac='ostrova';document.getElementById('bLaunch').click()");return g}
const gev=(g,c)=>g.evaluate(c=>__dg.ev(c),c);
async function sev(code){const n0=out.length;admin('eval '+code.replace(/\n/g,' '));const t=Date.now();while(Date.now()-t<20000){const m=/EVAL ([^\n]*)/.exec(out.slice(n0));if(m)return m[1];await sleep(300)}return null}
// wait for game time on the guest (a software-rendered page runs far below real time)
async function gwait(g,sec,max){const t0=+(await gev(g,'W.t'));const T=Date.now();while(Date.now()-T<(max||240000)){await sleep(700);const t=+(await gev(g,'W.t'));if(t-t0>=sec||t<t0)return}}
const PID='guest0001',RP=`MP.rp.${PID}`;
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const ctx=await b.newContext({viewport:{width:800,height:500}});
  const A=await guest('Walker',PID,{ctx});ok(await waitFor(/Pilots online: .*Walker/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  await gev(A,'(()=>{undock();return 1})()');await sleep(5000);
  ok(await until(async()=>(await sev(`!!${RP}&&!S.pilots.${PID}.docked`))==='true',20000),'the guest is in flight on the server');
  await gev(A,'(()=>{const p=W.player;p.x=1500;p.y=200;p.z=-1500;p.vx=p.vy=p.vz=0;return 1})()');await sleep(2000);
  const did=await sev(`(pid=>{let id=0;const P=S.pilots[pid];devLedger(()=>{id=makeDestroyer('ostrova',P.sector,{},pid).id});return id})('${PID}')`);await sleep(3000);
  await sev(`(()=>{const g=${RP};inW(worldOf(g),()=>{const e=W.ents.find(x=>x.alive&&x.tok&&x.tok.id===${did});if(e){e.x=g.x+e.st.radius+260;e.y=g.y;e.z=g.z;e.vx=e.vy=e.vz=0}});return 1})()`);await sleep(3000);
  // the overseer's patrol, round a system two jumps away (as ovDefend gives when a base is hit)
  const far=await sev(`(()=>{const t=S.frigates.find(x=>x.id===${did});const L=Object.keys(DEF).filter(s=>HOP[t.sector][s]===2&&!DEF[s].home);const s=L[0];runAs('${PID}',()=>zmOrder(S.pilots['${PID}'],'patrol',t.id+':'+s));return s})()`);
  const T=`JSON.stringify((()=>{const t=S.frigates.find(x=>x.id===${did});return{sec:t.sector,dest:t.dest||null,jumpTo:t.jumpTo||null,patrol:t.patrol?t.patrol.base:null,mcrs:t.mcrs!=null}})())`;
  console.log('  patrol set:',far,await sev(T));
  const br=await gev(A,`(()=>{const F=W.ents.find(e=>e.alive&&e.tok&&e.tok.id===${did});if(!F)return 'no ship';const p=W.player;p.x=F.x-F.st.radius-260;p.y=F.y;p.z=F.z;p.vx=F.vx;p.vy=F.vy;p.vz=F.vz;enterBridge(F);return W.bridge?'ok':'no bridge'})()`);await sleep(3000);
  ok(br==='ok','the guest stands on its Destroyer\'s bridge ('+br+')');
  ok(await until(async()=>(await sev(`S.pilots.${PID}.docked==='bridge'`))==='true',15000),'the server has the guest on the bridge');
  // 1. on the bridge, the patrol waits: abort, then strategic ticks
  await gev(A,`(()=>{const t=W.bridge.f.tok;sitChair();return 1})()`);await sleep(1500);
  await sev(`(()=>{const t=S.frigates.find(x=>x.id===${did});t.dest=null;t.jumpTo=null;for(let i=0;i<3;i++)zmTick();return 1})()`);
  let s=JSON.parse(await sev(T));console.log('  on the bridge, after patrol ticks:',JSON.stringify(s));
  ok(!s.dest&&!s.jumpTo&&s.patrol===far,'while you are on the bridge the patrol does not plot a course (it waits)');
  // 2. a Jump from the bridge: the patrol ends, the jump holds through ticks
  const nb=await gev(A,`NEIGH[W.sid].find(n=>HOP['${far}'][n]>=2)||NEIGH[W.sid][0]`);
  await gev(A,`(()=>{const t=W.bridge.f.tok;fconSend(t,'jump:${nb}',null);return 1})()`);await sleep(2500);
  await sev(`(()=>{for(let i=0;i<3;i++){zmTick();fgTick()}return 1})()`);
  s=JSON.parse(await sev(T));console.log('  after Jump to',nb,':',JSON.stringify(s));
  ok(s.jumpTo===nb||s.sec===nb,'the jump you set holds through the strategic ticks');ok(!s.patrol,'your jump ends the patrol');
  const fe=await gev(A,`JSON.stringify((S.feed||[]).slice(-12).map(f=>f.m||f.t||f).filter(m=>/ends its patrol/.test(String(m))))`);console.log('  feed:',fe);
  // 3. the overseer tries again (a base under attack): no new orders for a ship a pilot flies
  await sev(`(()=>{const t=S.frigates.find(x=>x.id===${did});CCRS.ov++;try{runAs('${PID}',()=>zmOrder(S.pilots['${PID}'],'patrol',t.id+':${far}'))}finally{CCRS.ov--}return 1})()`);
  s=JSON.parse(await sev(T));ok(!s.patrol&&(s.jumpTo===nb||s.sec===nb),'the overseer gives no order to a capital a pilot is flying ('+JSON.stringify(s)+')');
  // 4. a fleet group member: Set course holds over the group's system
  await sev(`(()=>{const t=S.frigates.find(x=>x.id===${did});t.jumpTo=null;t.spin=null;const L=fgOf('${PID}');L.push({id:'gT',name:'Alpha',mem:['c:'+t.id],where:'deploy',sys:'${far}',ord:'defend',gd:null});return 1})()`);
  const crs=await gev(A,`NEIGH[W.sid].map(n=>NEIGH[n]).flat().find(s=>s!==W.sid&&s!=='${far}'&&HOP[W.sid][s]===2)`);
  await gev(A,`(()=>{const t=W.bridge.f.tok;fconSend(t,'course:${crs}',null);return 1})()`);await sleep(2500);
  await sev(`(()=>{for(let i=0;i<3;i++){fgTick();zmTick()}return 1})()`);
  s=JSON.parse(await sev(T));console.log('  group member after Set course to',crs,':',JSON.stringify(s));
  ok(s.dest===crs,'a fleet group member keeps the course you set');
  // 5. off the bridge and arrived: the group takes her again
  await gev(A,`(()=>{exitBridge();return 1})()`);await sleep(1000);
  ok(await until(async()=>(await sev(`S.pilots.${PID}.docked!=='bridge'`))==='true',20000),'the guest has left the bridge');
  await sev(`(()=>{const t=S.frigates.find(x=>x.id===${did});t.dest=null;t.jumpTo=null;delete t.mcrs;fgTick();return 1})()`);
  s=JSON.parse(await sev(T));console.log('  off the bridge, course flown:',JSON.stringify(s));ok(s.dest===far,'with your course flown and you off the bridge, the fleet group orders her again');
  const se=await sev('CCRS.err');ok(se==='0','no errors in the capital course code ('+se+')');
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,400));try{await stopServer()}catch(x){}process.exit(1)});
