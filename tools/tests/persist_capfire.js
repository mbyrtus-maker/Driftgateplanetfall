// A badly damaged big ship burns at spots on its hull (2036_capfire.js, 23 Dec 2026), on a guest's screen on the galaxy server.
// The guest flies beside its own Destroyer at 23% and 8% hull, on High. Checked: every fire card is small and on the hull (the old
// single flame was 137 m across and out at the bounding sphere), more fires at 8%, none on a healthy ship, a fighter burns as before.
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_capfire.js [CHROME]   (shots to $DG_OUT, default /tmp)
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
  p.stdout.on('data',d=>{out+=d;for(const l of String(d).split('\n'))if(l.trim()&&!/page error/.test(l)&&!/^EVAL/.test(l))console.log('  srv| '+l.slice(0,300))});p.stderr.on('data',d=>out+=d);return p}
async function stopServer(){srv.kill('SIGINT');await new Promise(r=>srv.on('exit',r))}
const admin=line=>srv.stdin.write(line+'\n');
async function waitFor(re,ms){const t=Date.now();while(Date.now()-t<ms){if(re.test(out))return true;await sleep(500)}return false}
async function until(fn,ms){const t=Date.now();while(Date.now()-t<ms){try{if(await fn())return true}catch(e){}await sleep(500)}return false}
let b,port;
const FAC=process.env.DG_FAC||'halcyon';
async function guest(name,pid,opt={}){const ctx=opt.ctx||await b.newContext();const g=await ctx.newPage();
  await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=${name}&pid=${pid}&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
  await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await g.evaluate(`selFac='${FAC}';document.getElementById('bLaunch').click()`);return g}
const gev=(g,c)=>g.evaluate(c=>__dg.ev(c),c);
async function sev(code){const n0=out.length;admin('eval '+code.replace(/\n/g,' '));const t=Date.now();while(Date.now()-t<20000){const m=/EVAL ([^\n]*)/.exec(out.slice(n0));if(m)return m[1];await sleep(300)}return null}
const PID='guest0001',RP=`MP.rp.${PID}`;
// the guest's camera, held (test only): on its station, or on the row of ships
const CAM=`(()=>{if(!window.__camW){window.__camW=1;const o=updateCamera;updateCamera=function(dt){o.apply(this,arguments);const f=window.__camFix;if(!f||!W)return;const t=f();if(!t)return;cam.x=t[0];cam.y=t[1];cam.z=t[2];qLook(t[3]-t[0],t[4]-t[1],t[5]-t[2],0,1,0,cam.q);cam.fov=cam.fovBase||62}}return 1})()`;
const CLEAN='(()=>{let s=document.getElementById("__clean");if(!s){s=document.createElement("style");s.id="__clean";document.head.appendChild(s)}s.textContent="*{visibility:hidden!important} #gl{visibility:visible!important}";return 1})()';
(async()=>{
  const OUTD=process.env.DG_OUT||'/tmp';
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const ctx=await b.newContext({viewport:{width:1280,height:760},deviceScaleFactor:1});
  const A=await guest('Glowpilot',PID,{ctx});ok(await waitFor(/Pilots online: .*Glowpilot/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  await gev(A,'(()=>{undock();return 1})()');await sleep(4000);
  ok(await until(async()=>(await sev(`!!${RP}&&!S.pilots.${PID}.docked`))==='true',20000),'the guest is in flight on the server');

  const cap=JSON.parse(await sev(`(()=>{const e=${RP};return inW(worldOf(e),()=>{const t=makeDestroyer('player',W.sid,{},'${PID}');window.__c=W.ents.find(x=>x.tok===t);return JSON.stringify({H:window.__c.st.hull,r:window.__c.st.radius})})})()`));console.log('  destroyer:',cap);
  // the Destroyer held off the guest's side, at a share of its hull
  const hold=k=>sev(`(()=>{const e=${RP},n=window.__c;n.x=e.x+30;n.y=e.y;n.z=e.z+260;n.vx=n.vy=n.vz=0;qLook(1,0,.25,0,1,0,n.q);n.hull=n.st.hull*${k};n.target=null;return n.alive})()`);
  await gev(A,CAM);await gev(A,CLEAN);
  // the cards rfx2Fires draws, measured from the ship: how large, and how far from its centre
  await gev(A,`(()=>{rgxSetQ('high');window.__camFix=()=>{const c=W.ents.find(x=>x.cls==='frigate');return c?[c.x-40,c.y+20,c.z-270,c.x,c.y+10,c.z]:null};
    const q=rfxCard;let on=null;rfxCard=function(x,y,z,s){if(on)on.push([x,y,z,s]);return q.apply(this,arguments)};const f=rfx2Fires;rfx2Fires=function(){const c=W.ents.find(x=>x.cls==='frigate');on=[];try{return f.apply(this,arguments)}finally{const L=on;on=null;
      window.__m=c?{n:L.length/2,s:Math.max(0,...L.map(p=>p[3])),d:Math.max(0,...L.map(p=>Math.hypot(p[0]-c.x,p[1]-c.y,p[2]-c.z))),h:c.hull/c.st.hull,R:c.st.radius*1.25,cards:L.length}:null}};
    const o=draw3D;draw3D=function(){const r=o.apply(this,arguments);if(window.__grab){window.__grab=0;window.__shot=glc.toDataURL('image/png')}return r};return 1})()`);
  const at=async(k,tag)=>{for(let i=0;i<6;i++){await hold(k);await sleep(350)}await gev(A,'(()=>{window.__shot=null;window.__grab=1;return 1})()');await until(()=>gev(A,'!!window.__shot'),15000);
    fs.writeFileSync(path.join(OUTD,`capfire_${tag}.png`),Buffer.from((await gev(A,'window.__shot')).split(',')[1],'base64'));const m=JSON.parse(await gev(A,'JSON.stringify(window.__m)'));console.log('  ',tag,JSON.stringify(m));return m};
  const h=await at(.9,'90'),m=await at(.233,'23'),l=await at(.08,'8');
  ok(h&&h.cards===0,'a ship at 90% hull does not burn');
  ok(m&&m.n===5&&m.s<25,'at 23% it burns at 5 spots, none over 50 m across');
  ok(m&&m.d<m.R*1.05,'and they are on the ship');
  ok(l&&l.n===12,'at 8% it burns at 12');
  const small=await gev(A,`(()=>{const w=W.ents,p=makeNPC('patrol','halcyon','striker',2,{},'capfire');p.x=cam.x+cZ.x*80;p.y=cam.y+cZ.y*80;p.z=cam.z+cZ.z*80;p.hull=p.st.hull*.2;const n0=RFX2.cnt.fi,c0=CFR.cnt;W.ents=[p];try{_rfxN=0;rfxCells();rfx2Fires(RFX.cell,W.t)}finally{W.ents=w}return JSON.stringify([RFX2.cnt.fi-n0,CFR.cnt-c0])})()`);
  console.log('   fighter:',small);ok(!JSON.parse(small)[1],'a fighter is left to the old fire');
  ok(await gev(A,'!CFR.err&&!RFX.err&&!RFX.err2&&G.getError()===0'),'no draw errors');
  await b.close();await stopServer();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0)})().catch(async e=>{console.error(e);try{await stopServer()}catch(_){}process.exit(2)});
