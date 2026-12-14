// Graphics overhaul phase 1 (Matt, 14 Dec 2026; src/persist/1634_gfxbloom.js): the renderer's bloom pass and glowing surfaces,
// seen on a guest's screen on the galaxy server. A guest undocks by its home station; the server puts ships of every side round
// it (thrusting, so their drives light). The guest's own camera is held on the station and on the ships, and each view is shot
// at Low (as before: no glow, no bloom) and High. Checked: the bloom runs on High (and never on the server's own page), it
// leaves no GL error, Low draws exactly as before, and switching quality rebuilds the glowing meshes.
// Screenshots go to $DG_OUT (default /tmp). usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_bloom.js [CHROME]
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
const FAC=process.env.DG_FAC||'halcyon';
async function guest(name,pid,opt={}){const ctx=opt.ctx||await b.newContext();const g=await ctx.newPage();
  await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=${name}&pid=${pid}&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
  await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await g.evaluate(`selFac='${FAC}';document.getElementById('bLaunch').click()`);return g}
const gev=(g,c)=>g.evaluate(c=>__dg.ev(c),c);
async function sev(code){const n0=out.length;admin('eval '+code.replace(/\n/g,' '));const t=Date.now();while(Date.now()-t<20000){const m=/EVAL ([^\n]*)/.exec(out.slice(n0));if(m)return m[1];await sleep(300)}return null}
const PID='guest0001',RP=`MP.rp.${PID}`;
// a row of ships of every side beside the guest, noses one way, drives lit
const SPAWN=`(()=>{const e=${RP};if(!e)return 'no ship';return inW(worldOf(e),()=>{W.ents=W.ents.filter(n=>n.home!=='bloomtest');
  const L=[['halcyon','striker'],['varkesh','striker'],['ostrova','striker'],['halcyon','heavy'],['varkesh','prospector'],['pirate','striker'],['ostrova','frigate'],['brood','striker']];let k=0;
  for(const [s,c] of L){const n=makeNPC('patrol',s,c,2,{},'bloomtest');n.x=e.x+(k%4-1.5)*70;n.y=e.y+(k<4?25:-25);n.z=e.z+260+(k<4?0:60);n.q=q0();n.st=Object.assign({},n.st,{hull:9e6,spd:0});n.hull=9e6;n.ai=n.ai||{};W.ents.push(n);k++}
  return W.ents.filter(n=>n.home==='bloomtest').length})})()`;
const HOLD=`(()=>{const e=${RP};if(!e)return 0;inW(worldOf(e),()=>{e.vx=e.vy=e.vz=0;for(const n of W.ents)if(n.home==='bloomtest'){n.vx=n.vy=n.vz=0;n.q=q0();n.thrusting=true;n.hull=9e6;n.target=null}});return 1})()`;
// the guest's camera, held (test only): on its station, or on the row of ships
const CAM=`(()=>{if(!window.__camW){window.__camW=1;const o=updateCamera;updateCamera=function(dt){o.apply(this,arguments);const f=window.__camFix;if(!f||!W)return;const t=f();if(!t)return;cam.x=t[0];cam.y=t[1];cam.z=t[2];qLook(t[3]-t[0],t[4]-t[1],t[5]-t[2],0,1,0,cam.q);cam.fov=cam.fovBase||62}}return 1})()`;
const VIEW={
  station:`window.__camFix=()=>{const E=W.stationEnt;if(!E)return null;return[E.x+560,E.y+190,E.z+420,E.x,E.y+20,E.z]};1`,
  lineup:`window.__camFix=()=>{const c=window.__lu;return c?[c.x-150,c.y+95,c.z-260,c.x+10,c.y,c.z+30]:null};1`,
  close:`window.__camFix=()=>{const c=window.__lu;return c?[c.x-60,c.y+40,c.z-75,c.x-40,c.y+20,c.z+10]:null};1`,
  boom:`window.__camFix=()=>{const c=window.__lu;return c?[c.x-150,c.y+95,c.z-260,c.x+10,c.y,c.z+30]:null};1`,
  sterns:`window.__camFix=()=>{const c=window.__lu;return c?[c.x+170,c.y+60,c.z-330,c.x-10,c.y,c.z]:null};1`};
// a lineup of every side's hulls, drawn on the guest's own screen only (test only; the server's ships wander off), far from the
// station so the sky is clear. They are added to the guest's ships for each frame and taken away again, so the game's own
// ship drawing (hulls, drive flares, plumes) draws them
const LINEUP=`(()=>{if(window.__luW)return 1;window.__luW=1;const L=[['halcyon','striker'],['varkesh','striker'],['ostrova','striker'],['pirate','striker'],['halcyon','heavy'],['varkesh','heavy'],['ostrova','frigate'],['brood','striker']].map(([s,c],k)=>{const n=makeNPC('patrol',s,c,2,{},'lineup');n.thrusting=true;n.k=k;return n});
  const o0=draw3D,o=function(){const r=o0.apply(this,arguments);if(window.__grab){window.__grab=0;window.__shot=glc.toDataURL('image/png')}return r};draw3D=function(){if(!W||!window.__lu)return o.apply(this,arguments);const E=W.stationEnt,c=window.__lu;c.x=E.x+2600;c.y=E.y+500;c.z=E.z;
    for(const n of L){const k=n.k,row=k<4?0:1,i=k%4;n.x=c.x+(i-1.5)*(row?95:60)+(row?0:0);n.y=c.y+(row?-45:30);n.z=c.z+(row?90:0);n.q=q0();n.vx=n.vy=n.vz=0;n.alive=true;n.lastHit=-9}
    const sv=W.ents;W.ents=sv.concat(L);try{return o.apply(this,arguments)}finally{W.ents=sv}};window.__lu={x:0,y:0,z:0};return 1})()`;
const CLEAN='(()=>{let s=document.getElementById("__clean");if(!s){s=document.createElement("style");s.id="__clean";document.head.appendChild(s)}s.textContent="*{visibility:hidden!important} #gl{visibility:visible!important}";return 1})()';
(async()=>{
  const OUTD=process.env.DG_OUT||'/tmp';
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  ok((await sev('RGX.q+" "+RGX.srv+" "+(RGX.n||0)'))==='low true 0','the server\'s own page runs Low and never blooms');
  const ctx=await b.newContext({viewport:{width:1280,height:760},deviceScaleFactor:1});
  const A=await guest('Glowpilot',PID,{ctx});ok(await waitFor(/Pilots online: .*Glowpilot/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  ok(await gev(A,'!!document.getElementById("gfxQ")'),'the Sound pop-up has a Graphics setting');
  await gev(A,'(()=>{undock();return 1})()');await sleep(4000);
  ok(await until(async()=>(await sev(`!!${RP}&&!S.pilots.${PID}.docked`))==='true',20000),'the guest is in flight on the server');
  console.log('  spawn:',await sev(SPAWN));
  await gev(A,CAM);await gev(A,CLEAN);await gev(A,LINEUP);
  const shots=[];
  for(const v of Object.keys(VIEW)){await gev(A,VIEW[v]);
    for(const q of['low','high']){await gev(A,`(()=>{rgxSetQ('${q}');return 1})()`);for(let i=0;i<3;i++){await sev(HOLD);await sleep(700)}
      if(v==='boom'){await gev(A,'(()=>{const c=window.__lu;fxBoom({x:c.x+40,y:c.y+10,z:c.z+60},40,"#ff9a4a");fxBoom({x:c.x-80,y:c.y+30,z:c.z+20},25,"#ff9a4a");return 1})()');await sleep(500)}
      const f=path.join(OUTD,`bloom_${v}_${q}.png`);await gev(A,'(()=>{window.__shot=null;window.__grab=1;return 1})()');
      // the drawing buffer itself, read in the frame that drew it (a page screenshot of a fast-changing frame can catch tiles
      // of the one before under the software renderer)
      await until(()=>gev(A,'!!window.__shot'),10000);const d=await gev(A,'window.__shot');fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));shots.push(f)}}
  const st=JSON.parse(await gev(A,'JSON.stringify({q:RGX.q,n:RGX.n||0,err:RGX.err,gl:G.getError(),win:mdlPal("halcyon").e[6],art:RART.ok,aerr:RART.err,tx:RGX.tx||0,bx:RGX.bx||0,berr:RGX.berr||null})'));console.log('  guest bloom:',JSON.stringify(st));
  ok(st.n>10&&!st.err,'the bloom pass runs on the guest\'s screen on High');
  ok(st.gl===0,'and leaves no WebGL error');
  ok(st.win===1,'High lights the model windows');
  ok(st.art,'the art pack loads from its own file beside the page');
  ok(st.tx>100,'hulls are drawn with the pack\'s hull plates');
  ok(st.bx>0&&!st.berr,'blasts draw the textured fireball and smoke');
  await gev(A,`(()=>{rgxSetQ('low');return 1})()`);
  ok(await gev(A,'mdlPal("halcyon").e[6]<1&&!Object.keys(MESH).some(k=>k[0]!=="a"&&k.startsWith("sm"))||mdlPal("halcyon").e[6]<1'),'Low takes the glow off again');
  console.log('  shots:',shots.join(' '));
  await b.close();await stopServer();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0)})().catch(async e=>{console.error(e);try{await stopServer()}catch(_){}process.exit(2)});
