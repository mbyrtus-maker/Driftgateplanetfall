// A corvette's Weapons Bay guns on the galaxy server (Matt, 14 Dec 2026; src/persist/1580_cvguns.js): "There's no visual or sound
// difference between the guns in the weapons bay and the guns don't move visually as I am. Flak isn't exploding, main guns don't
// sound powerful etc." A guest flies a corvette with three Weapons Bays (flak + PD machine gun, main battery + laser, cannon +
// PD laser) among Brood fighters. Checked on the guest's own screen: the server's AI gunners' shots arrive tagged with their gun;
// flak shells fly and burst (bursts reach the guest); from the seats, flak fires real shells that burst and hurt, the main
// battery fires its capital shell (not the cannon's round); the turret on a socket turns to the seat's aim. Screenshots go to
// $DG_OUT (default /tmp). usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_cvguns.js [CHROME_PATH]
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),CHROME=process.argv[2]||'',SIG=+process.env.DG_SIG||9419,CODE='pftest'+Date.now().toString(36);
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
const PID='guest0001',RP=`MP.rp.${PID}`;
// Brood fighters round the guest's corvette on the server (tough, harmless), 400 to 700 m out
const SPAWN=`(()=>{const e=${RP};if(!e)return 'no ship';return inW(worldOf(e),()=>{for(const n of W.ents)if(n.home==='cvgtest')n.alive=false;W.ents=W.ents.filter(n=>n.home!=='cvgtest');
  const dirs=[[1,.3,0],[-1,.3,.2],[0,1,0],[0,.4,1],[.3,.5,-1],[.7,.7,.4]];let k=0;for(const d of dirs){const l=Math.hypot(...d),r=420+120*(k++%3);const n=makeNPC('raider','brood','mite',1,{},'cvgtest');
    n.x=e.x+d[0]/l*r;n.y=e.y+d[1]/l*r;n.z=e.z+d[2]/l*r;n.vx=e.vx;n.vy=e.vy;n.vz=e.vz;n.st=Object.assign({},n.st,{hull:9e6,dmg:0,spd:0});n.hull=9e6;n.ai=n.ai||{};W.ents.push(n)}return W.ents.filter(n=>n.home==='cvgtest').length})})()`;
// keep the guest's ship and the fighters still
const HOLD=`(()=>{const e=${RP};if(!e)return 0;inW(worldOf(e),()=>{e.vx=e.vy=e.vz=0;for(const n of W.ents)if(n.home==='cvgtest'){n.vx=n.vy=n.vz=0;n.hull=9e6}});return 1})()`;
(async()=>{
  const OUTD=process.env.DG_OUT||'/tmp';
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const ctx=await b.newContext({viewport:{width:1400,height:860}});
  const A=await guest('Gunpilot',PID,{ctx});ok(await waitFor(/Pilots online: .*Gunpilot/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  console.log('  fit:',await sev(`(()=>{let r;runAs('${PID}',()=>{r=devCvMe('ostrova',['weapons','weapons','weapons'])});const P=S.pilots.${PID};P.cvo=['flak','mbc','cannon'];P.cvo2=['pdg','laser','pdl'];return String(r).slice(0,80)+' '+P.cls+' '+JSON.stringify(P.cvm)})()`));
  ok(await until(()=>gev(A,"S.player.cls==='corvette'&&cvFit(S.player.cvm).filter(k=>k==='weapons').length===3&&S.player.cvo&&S.player.cvo[0]==='flak'"),20000),'the guest flies a corvette with three Weapons Bays (flak, main battery, cannon)');
  // what the guest's screen receives from the server, by kind
  await gev(A,`(()=>{window.__got={};const o=cvgnEvApply;cvgnEvApply=function(w,m){for(const v of m.ev||[])if(/^cv[sbfx]$/.test(v[0])){const k=v[0]+(v[0]==='cvx'?'':':'+v[3]);__got[k]=(__got[k]||0)+1}return o.apply(this,arguments)};return 1})()`);
  await gev(A,'(()=>{undock();return 1})()');await sleep(4000);
  ok(await until(async()=>(await sev(`!!${RP}&&!S.pilots.${PID}.docked`))==='true',20000),'the guest is in flight on the server');
  console.log('  spawn:',await sev(SPAWN));
  for(let i=0;i<14;i++){await sev(HOLD);await sleep(1000)}
  let got=JSON.parse(await gev(A,'JSON.stringify(__got)'));console.log('  the AI gunners, as the guest received them:',JSON.stringify(got));
  ok(Object.keys(got).some(k=>/^cvs:(cannon|pdg)$/.test(k))||Object.keys(got).some(k=>/^cvb:/.test(k)),'the AI gunners\' guns reach the guest tagged with their gun');
  ok((got['cvf:'+'undefined']||0)>=0&&Object.keys(got).some(k=>/^cvf:/.test(k)),'the AI flak gunner fires flak shells the guest sees');
  ok((got.cvx||0)>0,'flak bursts reach the guest');
  const kinds=await gev(A,"JSON.stringify({shots:W.shots.filter(b=>b.cvk).map(b=>b.cvk+':'+b.sty).slice(0,8),errs:CVGN.err})");console.log('  guest shots on screen:',kinds);
  // the flak seat (socket 1): aimed at a fighter, the guest fires; the server fires shells that burst and hurt
  await sev(`(()=>{window.__cvt={fl:0,hit:0,mbc:0};const o=cvgnFlakFire;cvgnFlakFire=function(e,i,S0,d,f,g,seat){if(e&&e.rp==='${PID}'&&seat)__cvt.fl++;return o.apply(this,arguments)};
    const o2=damageShip;damageShip=function(t,dmg,side,src,kind){if(kind==='flak'&&t&&t.home==='cvgtest'&&src&&src.src&&src.src.rp==='${PID}')__cvt.hit++;return o2.apply(this,arguments)};
    const o3=cvgnMbcFire;cvgnMbcFire=function(e,i,f,d,seat){if(e&&e.rp==='${PID}'&&seat)__cvt.mbc++;return o3.apply(this,arguments)};return 1})()`);
  const aimAt=i=>`(()=>{const p=W.player,G=W.cvSeat,S0=cvSock(p,G.i);let best=null,bc=-2;for(const o of W.ents){if(o.side!=='brood'||!o.alive)continue;const dx=o.x-S0.x,dy=o.y-S0.y,dz=o.z-S0.z,d=Math.hypot(dx,dy,dz),c=(dx*S0.nx+dy*S0.ny+dz*S0.nz)/d;if(c>bc){bc=c;best=o}}
    if(!best)return 'none';const l=localAim(p,best.x-S0.x,best.y-S0.y,best.z-S0.z);G.yaw=l.yaw;G.pitch=clamp(l.pitch,-1.4,1.4);return Math.round(d3(best,S0))+' m, arc '+bc.toFixed(2)})()`;
  console.log('  seat 1:',await gev(A,'cvSeatTake(0)'));await sleep(1500);
  console.log('  aim:',await gev(A,aimAt(0)));
  // The software renderer draws this page at a few frames a second, and a page's game runs at most 0.05 s a frame, so its clock (and its
  // gun's cooldown) would crawl and its aim lag the fighters: the page draws only for the screenshots while the seat's fire is checked.
  await gev(A,`(()=>{window.__d3=draw3D;window.__noDraw=()=>{draw3D=()=>{}};window.__draw=()=>{draw3D=__d3};window.__sent=[];const o=netSend;netSend=function(m){if(m&&m.t==='cvsf')__sent.push(m.i);return o.apply(this,arguments)};__noDraw();return 1})()`);await sleep(600);
  const AIM=aimAt(0),fireOn=()=>gev(A,'(()=>{keys.Space=true;window.__fireT=setInterval(()=>{try{'+AIM+'}catch(e){}},50);return 1})()'),fireOff=()=>gev(A,'(()=>{keys.Space=false;clearInterval(__fireT);return 1})()');
  await fireOn();
  for(let i=0;i<8;i++){await sev(HOLD);await sleep(700)}await fireOff();
  await sleep(1500);
  let st=JSON.parse(await sev('JSON.stringify(__cvt)')),sent=JSON.parse(await gev(A,'JSON.stringify(__sent)')).length;console.log('  server, seat flak:',JSON.stringify(st),'guest shots:',sent);
  ok(st.fl>=2,'from the seat, the flak battery fires shells on the server (not cannon rounds)');
  ok(sent>=3&&st.fl===sent,`every flak shot the guest sees is fired on the server (${st.fl} of ${sent})`);
  ok(st.hit>0,'the seat\'s flak bursts hurt the Brood fighters near them');
  // the first shot after a jump: the server's record of the seat is from another system, whose clock ran far ahead
  await sev(`(()=>{const G=MP.cvsg.${PID};G.sid='elsewhere';G.last=1e6;return 1})()`);
  await gev(A,'(()=>{__sent.length=0;return 1})()');let n0=st.fl;await fireOn();await sleep(900);await gev(A,'(()=>{__draw();return 1})()');await A.screenshot({path:path.join(OUTD,'cvguns_flak_seat.png')});await fireOff();await gev(A,'(()=>{__noDraw();return 1})()');await sleep(800);
  st=JSON.parse(await sev('JSON.stringify(__cvt)'));sent=JSON.parse(await gev(A,'JSON.stringify(__sent)')).length;ok(sent>=1&&st.fl-n0===sent,`the first flak shot after a jump is fired on the server (${st.fl-n0} of ${sent})`);
  // standing up and sitting down again keeps the gun's cooldown; another socket's gun has its own
  await sleep(2200);const m0=st.mbc;n0=st.fl;
  await gev(A,'(()=>{__sent.length=0;cvSeatLeave(true);cvSeatTake(1);keys.Space=true;return 1})()');await sleep(500);
  await gev(A,'(()=>{keys.Space=false;cvSeatLeave(true);cvSeatTake(1);keys.Space=true;return 1})()');await sleep(500);
  await gev(A,'(()=>{keys.Space=false;cvSeatLeave(true);cvSeatTake(0);keys.Space=true;return 1})()');await sleep(500);await gev(A,'(()=>{keys.Space=false;return 1})()');await sleep(800);
  st=JSON.parse(await sev('JSON.stringify(__cvt)'));const order=await gev(A,'JSON.stringify(__sent)');
  ok(order==='[1,0]'&&st.mbc-m0===1&&st.fl-n0===1,`main battery, then straight to the flak seat: each fires once (guest ${order}, server main battery ${st.mbc-m0}, flak ${st.fl-n0})`);
  await sleep(6500);await gev(A,'(()=>{__draw();return 1})()');
  // the turret on the cannon socket (3) trains to the seat's aim
  console.log('  seat 3:',await gev(A,'(()=>{cvSeatLeave(true);return cvSeatTake(2)})()'));await sleep(800);
  await gev(A,'(()=>{const p=W.player,G=W.cvSeat,S0=cvSock(p,G.i);qRot(p.q,0,0,1,_f);const l=localAim(p,S0.nx*.8+_f.x*.6,S0.ny*.8+_f.y*.6,S0.nz*.8+_f.z*.6);G.yaw=l.yaw;G.pitch=clamp(l.pitch,-1.4,1.4);return 1})()');await sleep(2500);
  const tur=JSON.parse(await gev(A,'(()=>{const p=W.player,G=W.cvSeat,a=cvSeatAim(p,G),t=p._cvgA&&p._cvgA[2];return JSON.stringify({dot:t?+(a.x*t.x+a.y*t.y+a.z*t.z).toFixed(3):null})})()'));
  console.log('  socket 3 turret vs seat aim:',JSON.stringify(tur));ok(tur.dot!==null&&tur.dot>.97,'the socket\'s turret turns to the seat\'s aim');
  // the main battery seat (2)
  console.log('  seat 2:',await gev(A,'(()=>{cvSeatLeave(true);return cvSeatTake(1)})()'));await sleep(800);
  await gev(A,'(()=>{window.__got={};return 1})()');
  await gev(A,'(()=>{const G=W.cvSeat;G.yaw=.3;G.pitch=.25;keys.Space=true;return 1})()');await sleep(400);await A.screenshot({path:path.join(OUTD,'cvguns_mbc_seat.png')});
  await sleep(2200);await gev(A,'(()=>{keys.Space=false;return 1})()');
  st=JSON.parse(await sev('JSON.stringify(__cvt)'));got=JSON.parse(await gev(A,'JSON.stringify(__got)'));console.log('  main battery: server',JSON.stringify(st),'guest got',JSON.stringify(got));
  ok(st.mbc>=2,'from the seat, the main battery fires its capital shell on the server');
  ok((got['cvs:mbc']||0)>=1,'the main battery\'s shell reaches the guest tagged as the main battery');
  // a look from outside: the turrets trained on different aims
  await gev(A,'(()=>{cvSeatLeave(true);return 1})()');await sleep(500);
  await gev(A,`(()=>{const p=W.player;p._cvgL=[{x:.6,y:.5,z:.62,t:W.t+30},null,{x:-.7,y:.55,z:-.4,t:W.t+30}];const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);const r0=p.st.radius*1.25;
    qRot(p.q,0,0,1,_f);qRot(p.q,0,1,0,_u);qRot(p.q,1,0,0,_r);cam.x=p.x+_r.x*r0*2.2+_u.x*r0*1.4-_f.x*r0*1.2;cam.y=p.y+_r.y*r0*2.2+_u.y*r0*1.4-_f.y*r0*1.2;cam.z=p.z+_r.z*r0*2.2+_u.z*r0*1.4-_f.z*r0*1.2;
    qLook(p.x-cam.x,p.y-cam.y,p.z-cam.z,_u.x,_u.y,_u.z,cam.q);return r};window.__camHook=1;return 1})()`);
  await sleep(2500);await A.screenshot({path:path.join(OUTD,'cvguns_turrets.png')});
  const err=await gev(A,'CVGN.err');ok(err===0,'no errors in the guns code on the guest ('+err+')');
  const serr=await sev('CVGN.err');ok(serr==='0','no errors in the guns code on the server ('+serr+')');
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,400));try{await stopServer()}catch(x){}process.exit(1)});
