// Longer lasers and machine guns on the galaxy server (Matt, 22 Dec 2026; src/persist/CONST.txt, 1964_gunrange.js). A guest fires
// at a still target dead ahead at set distances: the laser hits at 960 m and not past 1,000 m; machine gun rounds hit at 1,150 m and
// not past 1,200 m. Then the same guest in a corvette: the AI gunners' cannon opens fire inside 1,200 m, the laser inside 1,000 m,
// point defence still only inside 600 m.
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_gunrange.js [CHROME_PATH]
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),CHROME=process.argv[2]||'',SIG=9427,CODE='pftest'+Date.now().toString(36);
const DATA=fs.mkdtempSync('/tmp/pfsrv-');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
function serve(){return new Promise(res=>{const s=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);const f=path.join(ROOT,path.normalize(p));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});fs.createReadStream(f).pipe(r)});
  s.listen(0,'127.0.0.1',()=>res(s))})}
let out='',srv=null;
function startServer(){const a=['server.js','--galaxy',CODE,'--game','test-local','--data',DATA,'--sig',`ws://127.0.0.1:${SIG}/`,'--mqtt','ws://127.0.0.1:9/','--ice','none'];
  if(CHROME)a.push('--chrome',CHROME);const p=spawn(process.execPath,a,{cwd:path.join(ROOT,'server'),env:Object.assign({},process.env,{DG_ADMIN_STDIN:'1',DG_TEST_EVAL:'1'})});
  p.stdout.on('data',d=>{out+=d});p.stderr.on('data',d=>out+=d);return p}
async function waitFor(re,ms){const t=Date.now();while(Date.now()-t<ms){if(re.test(out))return true;await sleep(500)}return false}
async function until(fn,ms){const t=Date.now();while(Date.now()-t<ms){try{if(await fn())return true}catch(e){}await sleep(500)}return false}
const gev=(g,c)=>g.evaluate(c=>__dg.ev(c),c);
async function sev(code){const n0=out.length;srv.stdin.write('eval '+code.replace(/\n/g,' ')+'\n');const t=Date.now();while(Date.now()-t<20000){const m=/EVAL ([^\n]*)/.exec(out.slice(n0));if(m)return m[1];await sleep(200)}return null}
const PID='guest0001',RP=`MP.rp.${PID}`;
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve(),port=web.address().port;
  const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const g=await(await b.newContext({viewport:{width:900,height:560}})).newPage();
  await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=Ranger&pid=${PID}&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
  await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await g.evaluate("selFac='ostrova';document.getElementById('bLaunch').click()");
  ok(await until(()=>gev(g,'!!(NET.cl&&S&&S.player&&S.player.docked)'),90000),'a guest joins, docked');
  // count what the guest's fire does to the target on the server
  await sev(`(()=>{window.__hit={};const o=damageShip;damageShip=function(t,d,side,src,kind){if(t&&t.home==='rng'){__hit[kind]=(__hit[kind]||0)+1;return}return o.apply(this,arguments)};
    window.__put=(D)=>{const e=${RP};return inW(worldOf(e),()=>{W.ents=W.ents.filter(n=>n.home!=='rng'&&!(n.npc&&n.home!=='rng'));W.shots=[];if(!D)return 0;const q=__dir||(qRot(e.q,0,0,1,_f),{x:_f.x,y:_f.y,z:_f.z});
      const n=makeNPC('raider','brood','mite',1,{},'rng');n.x=e.x+q.x*D;n.y=e.y+q.y*D;n.z=e.z+q.z*D;n.st=Object.assign({},n.st,{maxSpd:0,thrust:0,dmg:0,turn:0});n.train=1;W.ents.push(n);window.__n=n;__hit={};return Math.round(d3(n,e))})};
    window.__dir=null;
    setInterval(()=>{const e=${RP};if(e&&window.__n){const n=__n,D=__D,q=__dir||(qRot(e.q,0,0,1,_f),_f);n.x=e.x+q.x*D;n.y=e.y+q.y*D;n.z=e.z+q.z*D;n.vx=e.vx;n.vy=e.vy;n.vz=e.vz;n.hull=n.st.hull}},4);window.__D=0;return 1})()`);
  await sev(`(()=>{runAs('${PID}',()=>{S.player.fit&&(S.player.fit.w[0]='gun',S.player.fit.w[1]='laser');S.player.ammo=500});return 1})()`);await sleep(2500);
  console.log('  ship',await gev(g,'S.player.cls+" "+JSON.stringify(S.player.fit&&S.player.fit.w)+" gun reach "+(SHOT_SPD*SHOT_TTL)+", laser "+LASER_RANGE'));
  await gev(g,'(()=>{undock();return 1})()');await sleep(6000);
  // out in the open, still
  await gev(g,`(()=>{apOn=false;window.__fly=setInterval(()=>{const p=W.player;p.x=3500;p.y=900;p.z=3500;p.vx=p.vy=p.vz=0;p.energy=p.st.eCap;qLook(1,0,0,0,1,0,p.q)},4);return 1})()`);await sleep(3000);
  const trial=async(wpn,D)=>{await sev(`(()=>{window.__D=${D};return __put(${D})})()`);await gev(g,`(()=>{S.player.wpn='${wpn}';S.player.ammo=400;return 1})()`);await sev(`(()=>{S.pilots.${PID}.wpn='${wpn}';S.pilots.${PID}.ammo=400;return 1})()`);await sleep(600);
    await sev('(()=>{__hit={};return 1})()');await gev(g,'(()=>{keys.Space=true;return 1})()');await sleep(3500);await gev(g,'(()=>{keys.Space=false;return 1})()');await sleep(1300);
    const h=JSON.parse(await sev('JSON.stringify(__hit)')),d=await sev(`Math.round(d3(__n,${RP}))+' m'`);console.log('  ',wpn,D,'m:',JSON.stringify(h),'server distance',d);return h};
  ok((await trial('laser',600)).laser>0,'laser hits at 600 m');
  ok((await trial('laser',960)).laser>0,'laser hits at 960 m (out of reach before)');
  ok(!(await trial('laser',1090)).laser,'laser does not reach a ship 1,090 m out');
  ok((await trial('kinetic',800)).kinetic>0,'machine gun hits at 800 m');
  ok((await trial('kinetic',1150)).kinetic>0,'machine gun hits at 1,150 m (out of reach before)');
  ok(!(await trial('kinetic',1290)).kinetic,'machine gun does not reach a ship 1,290 m out');
  // the corvette's AI gunners
  console.log('  fit',await sev(`(()=>{const P=S.pilots.${PID};let r;__put(0);window.__n=null;const e=${RP};e.alive=e.alive;P.cvo=['cannon','laser','pdg'];runAs('${PID}',()=>{r=cvStats?1:0});return r})()`));
  const cv=JSON.parse(await sev(`(()=>{const e=${RP};return inW(worldOf(e),()=>{const c=makeNPC('patrol','ostrova','corvette',1,{},null);c.x=-3500;c.y=1200;c.z=3500;c.cvm=['weapons','weapons','weapons'];const res={};
    const T=makeNPC('raider','brood','mite',1,{},'rng');for(const k of['cannon','laser','pdg','pdl']){res[k]=[];for(const D of[550,650,950,1050,1150,1250]){const S0=cvSock(c,0);T.x=S0.x+S0.nx*D;T.y=S0.y+S0.ny*D;T.z=S0.z+S0.nz*D;T.vx=T.vy=T.vz=0;c.vx=c.vy=c.vz=0;
      const E0=W.ents;W.ents=[c,T];c.cvo=[k,k,k];c.cvo2=null;const s0=W.shots.length,b0=(W.beams||[]).length,h0=JSON.stringify(__hit);cvGun(c,0,S0,{cd:0,pk:k,pkT:W.t},.01);const sh=W.shots.length>s0;
      if(sh&&(k==='pdg'||k==='cannon'))res[k+'Reach']=Math.round(W.shots[W.shots.length-1].ttl*Math.hypot(W.shots[W.shots.length-1].vx,W.shots[W.shots.length-1].vy,W.shots[W.shots.length-1].vz));
      if(sh||JSON.stringify(__hit)!==h0)res[k].push(D);if(sh&&D===(k==='cannon'?1150:550)){const all=W.shots;W.shots=[W.shots[W.shots.length-1]];__hit={};for(let q=0;q<45;q++)shotsUpdate(1/30);res[k+'Hit']=__hit.kinetic||0;W.shots=all}W.shots.length=s0;W.ents=E0}}return JSON.stringify(res)})})()`));
  console.log('  corvette AI gunners fire at:',JSON.stringify(cv));
  ok(cv.cannon.includes(1150)&&!cv.cannon.includes(1250),'the Weapons Bay cannon opens fire inside 1,200 m');
  ok(cv.laser.includes(950)&&!cv.laser.includes(1050),'the Weapons Bay laser opens fire inside 1,000 m');
  ok(cv.pdg.join()==='550'&&cv.pdl.join()==='550','point defence still engages inside 600 m only');
  ok(cv.cannonHit===1&&cv.pdgHit===1,'an AI gunner\'s cannon round hits a still ship at 1,150 m, and a point defence round one at 550 m');
  ok(cv.cannonReach>=1190&&cv.cannonReach<=1210,'cannon rounds fly 1,200 m');ok(cv.pdgReach>=825&&cv.pdgReach<=840,'point defence rounds fly as far as before');
  // station guns: 165 m farther, and a freeport's round lives long enough to get there
  const st=JSON.parse(await sev(`(()=>{const res={};for(const [kind,ds] of [['core',[1600,1700,1850]],['free',[2100,2200,2350]]]){const sid=Object.keys(S.stations).find(k=>S.stations[k].kind===kind);const w=WORLDS[sid]||openWorld(sid);
    inW(w,()=>{const SE=W.stationEnt,fc=SE.fac,E0=W.ents,S0=W.shots,OE=W.outpostEnt,TU=TUR.ship,q0=SE.q;const T=makeNPC('raider','brood','mite',1,{},'rng');T.vx=T.vy=T.vz=0;res[kind]={range:SE.range,fire:[],hit:[]};
      W.outpostEnt=null;SE.offline=0;TUR.ship=[0,0,0];SE.q={x:0,y:0,z:0,w:1};try{for(const D of ds){T.x=SE.x+D;T.y=SE.y;T.z=SE.z;T.hull=T.st.hull;W.ents=[T];W.shots=[];__hit={};for(const t of SE.turrets)t.cool=0;
        structUpdate(1/30);if(W.shots.length)res[kind].fire.push(D);for(let i=0;i<75;i++)shotsUpdate(1/30);if(Object.keys(__hit).length)res[kind].hit.push(D)}}finally{W.ents=E0;W.shots=S0;W.outpostEnt=OE;TUR.ship=TU;SE.q=q0}})}return JSON.stringify(res)})()`));
  console.log('  station guns:',JSON.stringify(st));
  ok(st.core.range===1665&&st.core.fire.join()==='1600,1700'&&st.core.hit.join()==='1600,1700','a capital station fires and hits out to about 1,665 m from its turrets, not at 1,850 m');
  ok(st.free.range===2165&&st.free.fire.join()==='2100,2200'&&st.free.hit.join()==='2100,2200','a freeport fires and hits out to about 2,165 m from its turrets, not at 2,350 m');
  srv.kill('SIGINT');await new Promise(r=>srv.on('exit',r));await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.error(String(e).slice(0,600),out.slice(-600));if(srv)srv.kill();process.exit(1)});
