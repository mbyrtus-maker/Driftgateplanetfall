// The AI pilot flies your corvette and your capitals on the galaxy server (Matt, 16 Dec 2026; src/persist/1805_aihelm.js):
// "when I'm walking around my corvette, unless I have autopilot on, the AI doesn't actually fly the corvette" / "Build all
// three please" / "This will apply to all Capital ships btw". A guest flies a corvette on the test galaxy server and walks its
// bridge: the AI pilot takes the helm (holds course in motion), flies a map point, follows and orbits a ship, fights Brood
// that come for it (and calls the pilot back), goes back to its order when they are gone, and docks. Then the guest boards a
// Destroyer of its own: standing up from the chair with the throttle open hands the helm to an AI helmsman who cruises; Helm-tab
// orders reach the server; an attacker is fought and the commander warned.
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_aihelm.js [CHROME_PATH]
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
const ONLY=process.env.ONLY||'';const on=k=>!ONLY||ONLY.split(',').includes(k);
const PID='guest0001',RP=`MP.rp.${PID}`;
const ST='JSON.stringify((()=>{const p=W.player,A=W.aip,f={x:0,y:0,z:1};qRot(p.q,0,0,1,f);return{m:A&&A.m,fight:!!(A&&A.fight),br:!!W.cvBr,ap:apOn,x:Math.round(p.x),y:Math.round(p.y),z:Math.round(p.z),v:Math.round(Math.hypot(p.vx,p.vy,p.vz)),f:[+f.x.toFixed(3),+f.y.toFixed(3),+f.z.toFixed(3)],tgt:W.tgt&&W.tgt.ref&&W.tgt.ref.side,hull:Math.round(p.hull),sh:Math.round(p.shield),err:AIPL.err,docked:S.player.docked,t:+W.t.toFixed(2)}})())';
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const ctx=await b.newContext({viewport:{width:800,height:500}});
  const A=await guest('Walker',PID,{ctx});ok(await waitFor(/Pilots online: .*Walker/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  console.log('  fit:',await sev(`(()=>{let r;runAs('${PID}',()=>{r=devCvMe('ostrova',['weapons','weapons','mining'])});return String(r).slice(0,80)+' '+S.pilots.${PID}.cls})()`));
  ok(await until(()=>gev(A,"S.player.cls==='corvette'"),20000),'the guest flies a corvette');
  await gev(A,'(()=>{undock();return 1})()');await sleep(5000);
  ok(await until(async()=>(await sev(`!!${RP}&&!S.pilots.${PID}.docked`))==='true',20000),'the guest is in flight on the server');
  // move clear of the station, out in open space
  await gev(A,'(()=>{const p=W.player;p.x=-1500;p.y=200;p.z=1500;p.vx=p.vy=p.vz=0;return 1})()');await sleep(2500);
  if(on('walk')){
  // ---- 1. hand-off: in motion, the pilot holds the course and the ship keeps flying (and turns where it must)
  await gev(A,'(()=>{const p=W.player,f={x:0,y:0,z:1};qRot(p.q,0,0,1,f);p.vx=f.x*150;p.vy=f.y*150;p.vz=f.z*150;return cvBrEnter()})()');await sleep(800);
  let s0=JSON.parse(await gev(A,ST));console.log('  walk:',JSON.stringify(s0));
  ok(s0.br&&s0.m==='cruise','leaving the helm in motion, the AI pilot holds course ('+s0.m+')');
  await gwait(A,3);let s1=JSON.parse(await gev(A,ST));const mv=Math.hypot(s1.x-s0.x,s1.y-s0.y,s1.z-s0.z);console.log('  after 3 s:',JSON.stringify(s1),'moved',Math.round(mv));
  const gt=s1.t-s0.t;console.log('  game time',gt.toFixed(2),'s');ok(mv>100*gt&&s1.v>100,'the ship keeps flying its course while you walk');
  const sp=JSON.parse(await sev(`JSON.stringify({x:Math.round(${RP}.x),z:Math.round(${RP}.z)})`));ok(Math.hypot(sp.x-s1.x,sp.z-s1.z)<400,'the server sees the ship where the guest flies it ('+JSON.stringify(sp)+')');
  }else await gev(A,'(()=>{cvBrEnter();return 1})()');
  if(on('orders')){
  // ---- 2. orders from the bridge table: a map point (to the side, so the ship must turn)
  await gev(A,`(()=>{cvtbShow(true);const p=W.player,r={x:0,y:0,z:0};qRot(p.q,1,0,0,r);aiplPt(p.x+r.x*2000,p.z+r.z*2000);cvtbSide(true);return 1})()`);await sleep(600);
  const tbl=await gev(A,"(()=>{const e=document.getElementById('cvtbO');return e?e.textContent.replace(/\\s+/g,' ').slice(0,200):'none'})()");console.log('  table:',tbl);
  ok(/Hold position/.test(tbl)&&/Follow target/.test(tbl)&&/marked point/.test(tbl),'the bridge table shows the AI pilot\'s orders and what it is doing');
  const g0=JSON.parse(await gev(A,`JSON.stringify((()=>{const A=W.aip;return{m:A.m,d:Math.round(Math.hypot(A.pt.x-W.player.x,A.pt.z-W.player.z))}})())`));
  await gwait(A,12);const g1=JSON.parse(await gev(A,`JSON.stringify((()=>{const A=W.aip;return{m:A.m,d:A.pt?Math.round(Math.hypot(A.pt.x-W.player.x,A.pt.z-W.player.z)):-1}})())`));console.log('  go to point:',JSON.stringify(g0),'->',JSON.stringify(g1));
  ok(g1.d<g0.d-600||g1.m==='hold','the AI pilot flies to a point clicked on the map');
  await gev(A,'(()=>{cvtbShow(false);return 1})()');
  // follow and orbit a friendly (Ostrova) hauler the server puts beside the guest
  const fid=await sev(`(()=>{const g=${RP};return inW(worldOf(g),()=>{const n=makeNPC('patrol','ostrova','interceptor',1,{},'hg:'+W.sid);n.aihT=1;n.st=Object.assign({},n.st,{maxSpd:60});n.x=g.x+600;n.y=g.y;n.z=g.z+300;n.vx=0;n.vy=0;n.vz=60;W.ents.push(n);n.st=Object.assign({},n.st,{hull:9e6});n.hull=9e6;return n.id})})()`);
  await sleep(2500);console.log('  spawned:',fid,await sev(`(()=>{const g=${RP};const n=worldOf(g).ents.find(x=>x.aihT);return n?[n.alive,n.role,n.side,Math.round(d3(n,g))].join(' '):'gone'})()`));
  const fo=await gev(A,`(()=>{const p=W.player;let e=null,bd=3000;for(const x of W.ents)if(x.type==='ship'&&x.alive&&x!==p&&x.side==='ostrova'&&!x.rp){const d=d3(x,p);if(d<bd){bd=d;e=x}}if(!e)return 'not seen';W.tgt={kind:'ship',ref:e};return aiplOrder('follow')})()`);console.log('  follow:',fo);
  await gwait(A,15);const fd=JSON.parse(await gev(A,`JSON.stringify((()=>{const e=W.aip&&W.aip.ref;return{m:W.aip&&W.aip.m,d:e?Math.round(d3(e,W.player)):-1}})())`));console.log('  following:',JSON.stringify(fd));
  ok(fd.m==='follow'&&fd.d>0&&fd.d<1100,'the AI pilot follows a friendly ship');
  await gev(A,`aiplOrder('orbit')`);const o0=JSON.parse(await gev(A,ST));await gwait(A,10);const o1=JSON.parse(await gev(A,ST));
  const turned=Math.acos(Math.max(-1,Math.min(1,o0.f[0]*o1.f[0]+o0.f[1]*o1.f[1]+o0.f[2]*o1.f[2])))*180/Math.PI;console.log('  orbit: turned',Math.round(turned),'deg',JSON.stringify(o1));
  ok(o1.m==='orbit'&&turned>15,'the AI pilot orbits the target, turning as it circles');
  }
  if(on('fight')){
  // ---- 3. combat: Brood fighters come for the guest; the pilot fights, takes one as the target, warns; then goes back to its order
  await gev(A,`(()=>{window.__fl=[];const o=flash;flash=function(m){__fl.push(String(m));return o.apply(this,arguments)};aiplOrder('hold');return 1})()`);
  await sev(`(()=>{const g=${RP};return inW(worldOf(g),()=>{for(let k=0;k<3;k++){const n=makeNPC('raider','brood','mite',1,{},'aihbrood');n.x=g.x+500+k*90;n.y=g.y+80;n.z=g.z-300;n.st=Object.assign({},n.st,{hull:9e6});n.hull=9e6;W.ents.push(n);n.ai=n.ai||{};n.ai.tgt=g}return 3})})()`);
  const fought=await until(async()=>JSON.parse(await gev(A,ST)).fight,40000);const s2=JSON.parse(await gev(A,ST));console.log('  under attack:',JSON.stringify(s2));
  ok(fought,'Brood that come for the corvette are fought by the AI pilot');
  ok(s2.tgt==='brood','the attacker is taken as the target, so the gunners take it first');
  const fl=JSON.parse(await gev(A,'JSON.stringify(__fl.filter(m=>/Under attack/.test(m)))'));console.log('  alert:',fl[0]);ok(fl.length>0,'the pilot is called back to the helm');
  await gwait(A,4);const s3=JSON.parse(await gev(A,ST));ok(s3.fight&&s3.v>30,'the corvette manoeuvres in the fight ('+s3.v+' m/s)');
  await sev(`(()=>{for(const w of Object.values(WORLDS))for(const n of w.ents)if(n.home==='aihbrood')n.alive=false;return 1})()`);
  ok(await until(async()=>{const s=JSON.parse(await gev(A,ST));return!s.fight&&s.m==='hold'},30000),'with the contacts gone the pilot goes back to its order');
  }
  if(on('dock')){
  // ---- 4. dock: near the station the pilot flies in and docks
  await gev(A,`(()=>{const p=W.player,E=W.stationEnt;p.x=E.x+900;p.y=E.y+100;p.z=E.z+300;p.vx=p.vy=p.vz=0;if(W.cvBr){W.cvBr.vx=W.cvBr.vy=W.cvBr.vz=0}return 1})()`);await sleep(1500);
  console.log('  dock order:',await gev(A,`aiplOrder('dock')`));
  for(let i=0;i<8&&!(await gev(A,'!!S.player.docked'));i++){await gwait(A,4,60000);console.log('   ',await gev(A,`JSON.stringify((()=>{const p=W.player,E=W.stationEnt,c=dockChoice();return{m:W.aip&&W.aip.m,ap:apOn,d:Math.round(d3(p,E)),r:E.r,v:Math.round(Math.hypot(p.vx,p.vy,p.vz)),ch:c&&c.k,che:c&&c.e===E,dk:!!W.docking,tg:W.tgt&&W.tgt.kind,tries:W.aip&&W.aip.tries}})())`))}
  ok(await until(()=>gev(A,'!!S.player.docked'),400000),'ordered to dock, the AI pilot brings the corvette in and docks');
  }
  const e1=await gev(A,'AIPL.err');ok(e1===0,'no errors in the AI pilot on the guest ('+e1+')');
  if(on('cap')){
  // ---- 5. capitals: a Destroyer of the guest's own; the AI helm
  await gev(A,'(()=>{if(S.player.docked){dockTab="home";undock()}return 1})()');await sleep(4000);
  await gev(A,'(()=>{const p=W.player;p.x=1500;p.y=200;p.z=-1500;p.vx=p.vy=p.vz=0;return 1})()');await sleep(2000);
  const did=await sev(`(pid=>{let id=0;const P=S.pilots[pid];devLedger(()=>{id=makeDestroyer('ostrova',P.sector,{},pid).id});S.ledger0=ledger();return id})('${PID}')`);await sleep(3000);
  await sev(`(()=>{const g=${RP};inW(worldOf(g),()=>{const e=W.ents.find(x=>x.alive&&x.tok&&x.tok.id===${did});if(e){e.x=g.x+e.st.radius+260;e.y=g.y;e.z=g.z;e.vx=e.vy=e.vz=0}});return 1})()`);await sleep(3000);
  const br=await gev(A,`(()=>{const F=W.ents.find(e=>e.alive&&e.tok&&e.tok.id===${did});if(!F)return 'no ship';const p=W.player;p.x=F.x-F.st.radius-260;p.y=F.y;p.z=F.z;p.vx=F.vx;p.vy=F.vy;p.vz=F.vz;enterBridge(F);return W.bridge?'ok':'no bridge'})()`);await sleep(3000);
  ok(br==='ok','the guest stands on its Destroyer\'s bridge ('+br+')');
  const CS=`JSON.stringify((()=>{const t=S.frigates.find(x=>x.id===${did}),C=fctl(t),e=frigEnt(t);return{helm:C.helm||null,aip:C.aip||null,thr:C.throttle,v:e?Math.round(Math.hypot(e.vx,e.vy,e.vz)):-1,x:e?Math.round(e.x):0,z:e?Math.round(e.z):0,warn:e&&e.caphWarn||0}})())`;
  // in the chair with the helm in hand and the throttle open, then standing up
  await gev(A,`(()=>{const t=W.bridge.f.tok;sitChair();fconSend(t,'helm:manual',null);fconSend(t,'thrset:0.8',null);return 1})()`);await sleep(2500);
  await gev(A,`(()=>{standChair();return 1})()`);await sleep(4000);
  const c1=JSON.parse(await sev(CS));console.log('  stood up:',JSON.stringify(c1));
  ok(!c1.helm&&c1.aip&&c1.aip.m==='cruise','standing up from the chair with the throttle open hands the helm to the AI, cruising');
  ok(c1.v>20,'the Destroyer keeps flying under the AI helm ('+c1.v+' m/s)');
  // the Helm tab's orders
  await gev(A,`(()=>{openConsole('nav');return 1})()`);await sleep(1500);
  const nav=await gev(A,"(()=>{const e=document.getElementById('caphBox');return e?e.textContent.replace(/\\s+/g,' ').slice(0,220):'none'})()");console.log('  helm tab:',nav);ok(/AI helm/.test(nav)&&/Cruise ahead/.test(nav),'the Helm tab shows the AI helm and its orders');
  await gev(A,`(()=>{consoleAct('aip:hold');return 1})()`);await sleep(5000);const c2=JSON.parse(await sev(CS));console.log('  hold:',JSON.stringify(c2));ok(c2.aip&&c2.aip.m==='hold'&&c2.v<c1.v,'Hold position reaches the server and she slows');
  // an attacker: a Brood fighter goes for her
  await sev(`(()=>{const t=S.frigates.find(x=>x.id===${did}),e=frigEnt(t);return inW(worldOf(e)||WORLDS[t.sector],()=>{const n=makeNPC('raider','brood','mite',1,{},'aihbrood2');n.x=e.x+900;n.y=e.y;n.z=e.z+400;n.st=Object.assign({},n.st,{hull:9e6});n.hull=9e6;W.ents.push(n);n.ai=n.ai||{};n.ai.tgt=e;return 1})})()`);
  const warned=await until(async()=>JSON.parse(await sev(CS)).warn>0,25000);ok(warned,'a ship going for the Destroyer is fought by the AI helm and the commander warned');
  }
  const se=await sev('CAPH.err+"/"+AIPL.err');ok(se==='0/0','no errors in the AI helm on the server ('+se+')');
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,400));try{await stopServer()}catch(x){}process.exit(1)});
