// Swarm pods are heard on the galaxy server (Matt, 21 Dec 2026; src/persist/1877_swarmsnd.js): "Swarm missiles have no sound
// effect". Two guests in Heavy Fighters among Brood fighters. Checked on the guests' screens: the pilot who fires hears the swarm
// at once (once, not again when the server's tag comes back); the other guest hears it from the server's tag; an AI ship's swarm
// launched on the server reaches both. usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_swarmsnd.js [CHROME_PATH]
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),CHROME=process.argv[2]||'',SIG=9419,CODE='pftest'+Date.now().toString(36);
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
async function guest(name,pid,opt={}){const ctx=opt.ctx||await b.newContext();const g=await ctx.newPage();
  await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=${name}&pid=${pid}&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
  await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await g.evaluate("selFac='ostrova';document.getElementById('bLaunch').click()");return g}
const gev=(g,c)=>g.evaluate(c=>__dg.ev(c),c);
async function sev(code){const n0=out.length;admin('eval '+code.replace(/\n/g,' '));const t=Date.now();while(Date.now()-t<20000){const m=/EVAL ([^\n]*)/.exec(out.slice(n0));if(m)return m[1];await sleep(300)}return null}
const PA='guest0001',PB='guest0002';
const SPAWN=`(()=>{const e=MP.rp.${PA};if(!e)return 'no ship';return inW(worldOf(e),()=>{const L=[];for(let k=0;k<3;k++){const n=makeNPC('raider','brood','mite',1,{},'swstest');
  n.x=e.x+300+k*60;n.y=e.y+40;n.z=e.z-600;n.vx=n.vy=n.vz=0;n.st=Object.assign({},n.st,{hull:9e6,dmg:0,spd:0});n.hull=9e6;W.ents.push(n);L.push(n.id)}return L.join(',')})})()`;
const HOLD=`(()=>{for(const pid of ['${PA}','${PB}']){const e=MP.rp[pid];if(!e)continue;inW(worldOf(e),()=>{e.vx=e.vy=e.vz=0;for(const n of W.ents)if(n.home==='swstest'){n.vx=n.vy=n.vz=0;n.hull=9e6}})}return 1})()`;
const COUNT=`(()=>{window.__sws={n:0,v:[]};const o=swsSnd;swsSnd=function(v){__sws.n++;__sws.v.push(+(+v).toFixed(2));return o.apply(this,arguments)};return 1})()`;
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const A=await guest('Swarmer',PA);ok(await waitFor(/Pilots online: .*Swarmer/,90000),'guest A joins');
  const B=await guest('Listener',PB);ok(await waitFor(/Pilots online: .*Listener/,90000),'guest B joins');
  for(const g of [A,B])ok(await until(()=>gev(g,'!!(S&&S.player&&S.player.docked)'),60000),'a guest is docked');
  console.log('  hulls:',await sev(`(()=>{for(const pid of ['${PA}','${PB}']){const P=S.pilots[pid];P.cls='heavy';P.swarm=2;P.swT=0}return S.pilots.${PA}.sector+' '+S.pilots.${PB}.sector})()`));
  ok(await until(()=>gev(A,"S.player.cls==='heavy'&&S.player.swarm===2"),20000),'guest A flies a Heavy Fighter with two swarm pods');
  for(const g of [A,B])await gev(g,'(()=>{auInit&&auInit();MUTE=false;undock();return 1})()');await sleep(4000);
  ok(await until(async()=>(await sev(`!!MP.rp.${PA}&&!!MP.rp.${PB}&&!S.pilots.${PA}.docked`))==='true',20000),'both guests are in flight on the server');
  console.log('  spawn:',await sev(SPAWN));await sev(HOLD);await sleep(2500);
  for(const g of [A,B])await gev(g,COUNT);
  // guest A: target a fighter, face it, fire the swarm
  const fire=await gev(A,`(()=>{const T=W.ents.find(o=>o.side==='brood'&&o.alive&&d3(o,W.player)<1500)||Object.values(LW.pup||{}).find(o=>o.side==='brood'&&o.alive);if(!T)return 'no target';
    W.tgt={kind:'ship',ref:T};const p=W.player;qLook(T.x-p.x,T.y-p.y,T.z-p.z,0,1,0,p.q);S.player.msel='swarm';W.swCd=0;const n0=S.player.swarm;fireSwarm();return n0+'->'+S.player.swarm+' at '+Math.round(d3(T,p))+' m'})()`);
  console.log('  guest A fires:',fire);
  for(let i=0;i<4;i++){await sev(HOLD);await sleep(1000)}
  let a=JSON.parse(await gev(A,'JSON.stringify(__sws)')),bb=JSON.parse(await gev(B,'JSON.stringify(__sws)'));console.log('  heard: A',JSON.stringify(a),'B',JSON.stringify(bb));
  ok(a.n===1&&a.v[0]===1,'guest A hears their own swarm once, at full volume');
  ok(bb.n>=1,'guest B hears guest A\'s swarm from the server');
  // an AI fighter's swarm on the server
  for(const g of [A,B])await gev(g,'(()=>{__sws.n=0;__sws.v=[];return 1})()');
  console.log('  AI swarm:',await sev(`(()=>{const e=MP.rp.${PA};return inW(worldOf(e),()=>{const n=W.ents.find(o=>o.home==='swstest'&&o.alive);launchSwarm(n,e,1);return n.id})})()`));
  for(let i=0;i<3;i++){await sev(HOLD);await sleep(1000)}
  a=JSON.parse(await gev(A,'JSON.stringify(__sws)'));bb=JSON.parse(await gev(B,'JSON.stringify(__sws)'));console.log('  heard: A',JSON.stringify(a),'B',JSON.stringify(bb));
  ok(a.n>=1&&bb.n>=1,'both guests hear an AI ship\'s swarm launched on the server');
  ok(await gev(A,'SWS.err')===0&&await gev(B,'SWS.err')===0,'no errors in the swarm sound code on the guests');
  ok(await sev('SWS.err')==='0','no errors in the swarm sound code on the server');
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,400));try{await stopServer()}catch(x){}process.exit(1)});
