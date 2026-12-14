// Graphics overhaul phase 2 (Matt, 14 Dec 2026; src/persist/1661_gfxfx.js): textured effects on a guest's screen on the galaxy
// server. A guest undocks; on its own screen a row of hulls is drawn far from the station and effects are set off among them
// (blasts, a flak burst, sparks, a missile's smoke trail, muzzle flashes, a shield hit). Each view is shot at Low (as before)
// and High. Checked: the effects pass draws on High with no GL error, Low draws the old dots, and colours are put back.
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_fx.js [CHROME]   (shots to $DG_OUT, default /tmp)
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
  wide:`window.__camFix=()=>{const c=window.__lu;return c?[c.x-150,c.y+95,c.z-260,c.x+10,c.y,c.z+30]:null};1`,
  close:`window.__camFix=()=>{const c=window.__lu;return c?[c.x-70,c.y+45,c.z-120,c.x+10,c.y+10,c.z+40]:null};1`,
  guns:`window.__camFix=()=>{const c=window.__lu;return c?[c.x+260,c.y+150,c.z-120,c.x+10,c.y-5,c.z+70]:null};1`,
  fire:`window.__camFix=()=>{const e=window.__L&&window.__L[5];return e?[e.x-55,e.y+30,e.z-45,e.x,e.y,e.z]:null};1`,
  late:`window.__camFix=()=>{const c=window.__lu;return c?[c.x-70,c.y+45,c.z-120,c.x+10,c.y+10,c.z+40]:null};1`};
// the effects, set off on the guest's own screen: a flak burst and a missile trail first (their smoke needs a moment), then
// sparks, muzzle flashes and blasts, and a shield hit on the second ship of the row
const FX1=`(()=>{const c=window.__lu;fxFlak({x:c.x+70,y:c.y+55,z:c.z+120},'xx');for(let i=0;i<40;i++){const k=i/40;W.fx.push({x:c.x-120+k*150,y:c.y+70-k*30,z:c.z+60,vx:rnd(-8,8),vy:rnd(-8,8),vz:rnd(-8,8),life:.9+k*.6,max:1.6,c:[.4,.4,.44],sz:rnd(4,7)})}return 1})()`;
const FX2=`(()=>{const c=window.__lu;fxBoom({x:c.x+40,y:c.y+10,z:c.z+60},40,"#ff9a4a");fxBoom({x:c.x-80,y:c.y+30,z:c.z+20},18,"#7ad0ff");fxSpark({x:c.x-20,y:c.y-10,z:c.z},'#ffd080',14);
  for(let i=0;i<3;i++)W.fx.push({x:c.x-40+i*25,y:c.y-40,z:c.z+10,vx:0,vy:0,vz:0,life:.3,max:.3,c:[1,.85,.55],sz:22,flash:true});window.__hit=W.t;return 1})()`;
// muzzle flashes, beams, spores and fire (1670_gfxfx2.js): the first striker fires its gun, the third holds a laser on a point,
// the Brood striker spits spores; the second heavy is down to 18% hull and burns
const FX3=`(()=>{let nx=0;window.__fire=L=>{const t=W.t;if(t<nx)return;nx=t+.12;const g=L[0],o=L[2],b=L[7];
  W.shots.push({x:g.x+0,y:g.y,z:g.z+14,vx:0,vy:0,vz:900,dmg:0,side:g.side,src:g,ttl:.5,col:'#ffcf70',sty:'pulse'});
  if(!W.beams.some(x=>x.src===o))W.beams.push({src:o,x:o.x+40,y:o.y+20,z:o.z+170,ttl:3,col:'#ff5a4a'});
  W.shots.push({x:b.x,y:b.y,z:b.z+10,vx:rnd(-30,30),vy:rnd(-20,20),vz:260,dmg:0,side:b.side,src:b,ttl:.8,col:'#9dff5a',sty:'spore'})};return 1})()`;
// a lineup of every side's hulls, drawn on the guest's own screen only (test only; the server's ships wander off), far from the
// station so the sky is clear. They are added to the guest's ships for each frame and taken away again, so the game's own
// ship drawing (hulls, drive flares, plumes) draws them
const LINEUP=`(()=>{if(window.__luW)return 1;window.__luW=1;const L=[['halcyon','striker'],['varkesh','striker'],['ostrova','striker'],['pirate','striker'],['halcyon','heavy'],['varkesh','heavy'],['ostrova','frigate'],['brood','striker']].map(([s,c],k)=>{const n=makeNPC('patrol',s,c,2,{},'lineup');n.thrusting=true;n.k=k;return n});window.__L=L;
  const o0=draw3D,o=function(){const r=o0.apply(this,arguments);if(window.__grab){window.__grab=0;window.__shot=glc.toDataURL('image/png')}return r};draw3D=function(){if(!W||!window.__lu)return o.apply(this,arguments);const E=W.stationEnt,c=window.__lu;c.x=E.x+2600;c.y=E.y+500;c.z=E.z;
    for(const n of L){const k=n.k,row=k<4?0:1,i=k%4;n.x=c.x+(i-1.5)*(row?95:60)+(row?0:0);n.y=c.y+(row?-45:30);n.z=c.z+(row?90:0);n.q=q0();n.vx=n.vy=n.vz=0;n.alive=true;n.lastHit=-9;if(n.k===5)n.hull=n.st.hull*.18;if(window.__hit&&n.k===1){n.hitPt={x:-n.st.radius*.9,y:n.st.radius*.3,z:-n.st.radius*.9};n.shHitT=window.__hit}}
    if(window.__fire)window.__fire(L);const sv=W.ents;W.ents=sv.concat(L);try{return o.apply(this,arguments)}finally{W.ents=sv}};window.__lu={x:0,y:0,z:0};return 1})()`;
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
      await gev(A,FX3);if(v==='guns'||v==='fire')await sleep(1200);else{await gev(A,FX1);await sleep(700);await gev(A,FX2);await sleep(v==='late'?750:250)}
      const f=path.join(OUTD,`fx_${v}_${q}.png`);await gev(A,'(()=>{window.__shot=null;window.__grab=1;return 1})()');
      // the drawing buffer itself, read in the frame that drew it (a page screenshot of a fast-changing frame can catch tiles
      // of the one before under the software renderer)
      await until(()=>gev(A,'!!window.__shot'),10000);const d=await gev(A,'window.__shot');fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));shots.push(f)}}
  const st=JSON.parse(await gev(A,'JSON.stringify({q:RGX.q,n:RFX.n,err:RFX.err,gl:G.getError(),art:RART.ok,cells:Object.keys(RFX.cell).length,black:W.fx.filter(f=>f.c===FLAK_FX.blk&&!f.sm&&!f.lc).length,left:W.fx.filter(f=>f._rc).length,bex:BEX.n,berr:BEX.err,c2:RFX2.cnt,e2:RFX.err2})'));console.log('  guest fx:',JSON.stringify(st));console.log('  burning:',await gev(A,'(()=>{const e=window.__L[5];return JSON.stringify({h:e.hull,H:e.st.hull,r:e.st.radius,t:e.type,al:e.alive,iv:inView(e.x,e.y,e.z,e.st.radius*2),fi:RFX2.cnt.fi})})()'));
  ok(st.art&&st.cells>=11,'the art pack and its effects atlas are in');
  ok(st.n>5&&!st.err,'the effects pass draws on the guest\'s screen on High');
  ok(st.bex>3&&!st.berr,'blasts draw Binbun\'s core and smoke balls');
  ok(st.c2.mz>0&&st.c2.bm>0&&st.c2.sp>0&&st.c2.fi>0&&!st.e2,'muzzle flashes, beams, spores and fire draw');
  ok(st.gl===0,'and leaves no WebGL error');
  ok(st.black===0&&st.left===0,'every particle gets its own colour back after the frame');
  await gev(A,`(()=>{rgxSetQ('low');return 1})()`);const n0=await gev(A,'RFX.n');await sleep(1500);
  ok(await gev(A,'RFX.n')===n0,'Low draws the old particles, not the effects pass');
  console.log('  shots:',shots.join(' '));
  await b.close();await stopServer();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0)})().catch(async e=>{console.error(e);try{await stopServer()}catch(_){}process.exit(2)});
