// Graphics overhaul phase 3 (Matt, 14 Dec 2026; src/persist/1673_gfxships.js): ships and stations on a guest's screen on the
// galaxy server. A guest undocks; on its own screen a lineup of every side's hulls is drawn far from the station (fighters and
// working hulls of Halcyon, Varkesh, Ostrova, the Unbound, the Freehold and the Brood, and four capital ships), drives lit, every
// second one on its afterburner. Each view (each pair of hulls from ahead, two from astern, the capitals, the station from afar
// and close, a docking bay) is shot at Low (as before) and High, and one at Medium. Checked: the new hull material, engine
// lights, heat haze, bay lights and beacons all draw on High with no GL error; Low draws none of them; the server's own page
// never does.
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_ships.js [CHROME]   (shots to $DG_OUT, default /tmp)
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
const HOLD=`(()=>{const e=${RP};if(!e)return 0;inW(worldOf(e),()=>{e.vx=e.vy=e.vz=0});return 1})()`;
// the lineup, drawn on the guest's own screen only (test only): added to the guest's ships for each frame and taken away again,
// so the game's own drawing (hulls, drive flares, plumes, bays) draws them; and the guest's camera, held on one view at a time
const SETUP=String.raw`(()=>{if(window.__luW)return 1;window.__luW=1;
  const s=document.createElement('style');s.textContent='*{visibility:hidden!important} #gl{visibility:visible!important}';document.head.appendChild(s);
  const DEF=[['halcyon','striker'],['varkesh','striker'],['ostrova','striker'],['pirate','striker'],['freehold','striker'],['brood','striker'],
    ['halcyon','heavy'],['varkesh','gunboat'],['ostrova','prospector'],['pirate','heavy'],['freehold','freighter'],['brood','heavy'],
    ['halcyon','frigate'],['varkesh','frigate'],['brood','frigate'],['freehold','frigate']];
  const L=DEF.map(([s,c],k)=>{let n;try{n=makeNPC('patrol',s,c,2,{},'lineup')}catch(e){console.warn('npc fail '+s+' '+c+' '+e);return null}n.thrusting=true;n.k=k;return n}).filter(Boolean);window.__L=L;
  window.__info=L.map(n=>n.fac+'/'+n.side+'/'+n.cls+'/'+n.role+'/'+n.st.radius);
  const o0=draw3D,o=function(){const r=o0.apply(this,arguments);if(window.__grab){window.__grab=0;window.__shot=glc.toDataURL('image/png')}return r};
  draw3D=function(){if(!W)return o.apply(this,arguments);const E=W.stationEnt,c=window.__lu={x:E.x+2600,y:E.y+500,z:E.z};
    for(const n of L){const k=n.k,row=k<6?0:k<12?1:2,i=row<2?k%6:k-12;
      if(row<2){n.x=c.x+(i-2.5)*80;n.y=c.y+(row?-24:22);n.z=c.z}else{n.x=c.x+(i-1.5)*520;n.y=c.y-420;n.z=c.z+900}
      n.q=q0();n.vx=n.vy=n.vz=0;n.alive=true;n.lastHit=-9;n.thrusting=true;n.boosting=(k%2===1)}
    const sv=W.ents;W.ents=sv.concat(L);try{return o.apply(this,arguments)}finally{W.ents=sv}};
  const col=i=>c=>[c.x+(i-2.5)*80-36,c.y+10,c.z+62,c.x+(i-2.5)*80,c.y-2,c.z];const aft=i=>c=>[c.x+(i-2.5)*80+38,c.y+12,c.z-66,c.x+(i-2.5)*80,c.y-2,c.z];
  const V={wide:c=>[c.x-190,c.y+110,c.z-330,c.x+0,c.y-5,c.z+30],c0:col(0),c1:col(1),c2:col(2),c3:col(3),c4:col(4),c5:col(5),
    k0:c=>[c.x-1.5*520-260,c.y-330,c.z+1150,c.x-1.5*520,c.y-420,c.z+900],k1:c=>[c.x-.5*520-260,c.y-330,c.z+1150,c.x-.5*520,c.y-420,c.z+900],
    k2:c=>[c.x+.5*520-260,c.y-330,c.z+1150,c.x+.5*520,c.y-420,c.z+900],k3:c=>[c.x+1.5*520-260,c.y-330,c.z+1150,c.x+1.5*520,c.y-420,c.z+900],
    k0c:c=>[c.x-1.5*520-70,c.y-385,c.z+960,c.x-1.5*520,c.y-415,c.z+900],
    a0:aft(0),a1:aft(1),a2:aft(2),a3:aft(3),a4:aft(4),a5:aft(5),
    station:()=>{const E=W.stationEnt;return[E.x+900,E.y+420,E.z-1100,E.x,E.y,E.z]},stclose:()=>{const E=W.stationEnt;return[E.x+330,E.y+120,E.z-380,E.x,E.y+10,E.z]},
    bay:()=>{const E=W.stationEnt,w=bayWorld(E,0,{q:q0()});return w?[w.x+w.nx*150+60,w.y+40,w.z+w.nz*150,w.x,w.y,w.z]:null}};
  const oc=updateCamera;updateCamera=function(dt){oc.apply(this,arguments);const f=V[window.__view];if(!f||!W||!window.__lu)return;const t=f(window.__lu);if(!t)return;cam.x=t[0];cam.y=t[1];cam.z=t[2];qLook(t[3]-t[0],t[4]-t[1],t[5]-t[2],0,1,0,cam.q);cam.fov=cam.fovBase||62};
  return 1})()`;
const VIEWS=(process.env.VIEWS||'wide,c0,c1,c2,c3,c4,c5,a1,a3,k0,k2,station,stclose,bay').split(',');
(async()=>{
  const OUTD=process.env.DG_OUT||'/tmp';
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const ctx=await b.newContext({viewport:{width:1280,height:760},deviceScaleFactor:1});
  const A=await guest('Hullpilot',PID,{ctx});ok(await waitFor(/Pilots online: .*Hullpilot/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  await gev(A,'(()=>{undock();return 1})()');await sleep(4000);
  ok(await until(async()=>(await sev(`!!${RP}&&!S.pilots.${PID}.docked`))==='true',20000),'the guest is in flight on the server');
  ok(await until(()=>gev(A,'RART.ok'),30000),'the art pack is in');
  ok(await gev(A,'!!(RART.info.hullA&&RART.info.hullB&&RART.info.hullL&&PM.u.uSx&&PM.u.uSv)'),'the pack holds the sides\' plating and the lights, and the model shader has the new lines');
  await gev(A,SETUP);console.log('  lineup:',(await gev(A,'window.__info.join(" ")')));
  const shots=[],cnt={};
  for(const v of VIEWS){await gev(A,`window.__view='${v}';1`);
    for(const q of(v==='c1'?['low','medium','high']:['low','high'])){await gev(A,`(()=>{rgxSetQ('${q}');return 1})()`);const n0=await gev(A,'RSH.n');for(let i=0;i<3;i++){await sev(HOLD);await sleep(800)}
      const f=path.join(OUTD,`ships_${v}_${q}.png`);await gev(A,'(()=>{window.__shot=null;window.__grab=1;return 1})()');
      await until(()=>gev(A,'!!window.__shot'),10000);const d=await gev(A,'window.__shot');fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));shots.push(f);cnt[q]=(cnt[q]||0)+(await gev(A,'RSH.n'))-n0}}
  const st=JSON.parse(await gev(A,'JSON.stringify({q:RGX.q,n:RSH.n,cnt:RSH.cnt,err:RSH.err,e2:RFX.err2||null,ferr:RFX.err||null,gl:G.getError(),p1:RTX.amt===RSH.amt0,mats:window.__L.map(n=>{const m=shipMesh(meshFac(n),n.cls),I=RSH.info.get(m.hull);return I?I.mat:"-"}).join(","),st:(()=>{const E=W.stationEnt,m=E&&stationMesh(E.fac,E.kind),I=m&&RSH.info.get(m.core);return I?I.mat+"/"+I.kind:"-"})()})'));
  console.log('  guest ships:',JSON.stringify(st),JSON.stringify(cnt));
  ok(cnt.high>200&&cnt.medium>20,'marked hulls are drawn with their side\'s material on Medium and High');
  ok(cnt.low===0,'Low draws no hull with it');
  ok(/hal/.test(st.mats)&&/var/.test(st.mats)&&/ost/.test(st.mats)&&/pir/.test(st.mats)&&/civ/.test(st.mats)&&/bro/.test(st.mats)&&!/-/.test(st.mats),'every side in the lineup has its own material ('+st.mats+')');
  ok(/\/st$/.test(st.st),'the station is marked as a station ('+st.st+')');
  ok(st.cnt.eng>100,'nozzle halos draw');ok(st.cnt.haze>5&&st.cnt.hz>5,'the heat haze pass draws');ok(st.cnt.bay>0,'docking-bay lights draw');ok(st.cnt.bcn>0,'station beacons draw');
  ok(!st.err&&!st.e2&&!st.ferr,'no error in the new passes');ok(st.gl===0,'and no WebGL error');
  ok(st.p1,'phase 1\'s plate setting is put back after each frame');
  await gev(A,`(()=>{rgxSetQ('low');return 1})()`);await sleep(600);const n0=await gev(A,'RSH.n+RSH.cnt.eng+RSH.cnt.haze+RSH.cnt.bay+RSH.cnt.bcn');await sleep(1500);
  ok(await gev(A,'RSH.n+RSH.cnt.eng+RSH.cnt.haze+RSH.cnt.bay+RSH.cnt.bcn')===n0,'Low draws none of the new passes');
  ok((await sev('RGX.q+" "+RSH.n+" "+RSH.cnt.eng'))==='low 0 0','the server\'s own page runs Low and draws none of it');
  console.log('  shots:',shots.join(' '));
  await b.close();await stopServer();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0)})().catch(async e=>{console.error(e);try{await stopServer()}catch(_){}process.exit(2)});
