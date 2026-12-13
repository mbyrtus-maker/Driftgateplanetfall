// Guard drones: four on every drone-bay hull, Medium and Heavy drones stronger (src/persist/1424_drone4.js; Matt, 13 Dec 2026:
// "Each craft gets 4. Light to Heavy. Just increase their effectiveness at medium and heavy from light."): a guest's ship
// launches 4 drones on the galaxy server at every size, scaled x1, x1.25, x1.5; the AI's miners and haulers do the same.
// usage (from the repo root, after `python3 tools/build.py --persist`):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_drone4.js [CHROME_PATH]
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
  const A=await guest('Dronie','guest0001');ok(await waitFor(/Pilots online: .*Dronie/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&W&&W.player)'),60000),'the guest is in the galaxy');
  const SZ={skiff:1,courier:1,prospector:1.25,freighter:1.25,gannet:1.25,dredger:1.5,bulker:1.5,bombard:1.5};
  const cl=await gev(A,`JSON.stringify(Object.fromEntries(Object.keys(CLASSES).filter(k=>CLASSES[k].drones).map(k=>[k,[CLASSES[k].drones,CLASSES[k].dsz]])))`);console.log('  guest classes:',cl);
  const C=JSON.parse(cl);ok(Object.values(C).every(v=>v[0]===4),'every drone-bay hull carries 4 guard drones (guest page)');
  ok(Object.keys(SZ).every(k=>C[k]&&C[k][1]===SZ[k]),'Light x1, Medium x1.25, Heavy x1.5, signature hulls by their base hull');
  console.log('  descs:',await gev(A,'CLASSES.skiff.desc+" | "+CLASSES.dredger.desc'));
  ok(await gev(A,`/4 guard drones \\(\\+50% tougher/.test(CLASSES.dredger.desc)&&/4 guard drones \\(with/.test(CLASSES.skiff.desc)`),'the hull descriptions say so');
  await until(()=>gev(A,'(()=>{if(S.player.docked)undock();return !S.player.docked})()'),30000);await sleep(3000);
  // the server: the guest's ship as each hull, its drone controller fitted, bay full; respawn it and read its drones
  for(const cls of Object.keys(SZ)){
    const r=await sev(`(()=>{try{const pid='guest0001',P=S.pilots[pid];P.cls='${cls}';const F=fitOf(P);if(!F.u.includes('dronec')){F.u[0]='dronec';F.ug[0]=1}despawnRP(pid);P.bay={drone:4};spawnRP(pid);const e=MP.rp[pid],b=shipStats(P.faction,'drone',P.tiers.weapon),L=e.drones.filter(d=>d.alive),C=drnCtl(P),g=(1+DRN.hullG*(C.g-1))*(1+C.dh),gd=(1+DRN.dmgG*(C.g-1))*(1+C.dd);return JSON.stringify({n:L.length,h:+(L[0].st.hull/b.hull/g).toFixed(3),s:+(L[0].st.sCap/b.sCap).toFixed(3),d:+(L[0].st.dmg/b.dmg/gd).toFixed(3),hp:+(L[0].hull/L[0].st.hull).toFixed(2)})}catch(err){return 'ERR '+err.message}})()`);
    console.log('  server '+cls+':',r);const o=r&&r[0]==='{'?JSON.parse(r):{};
    ok(o.n===4&&Math.abs(o.h-SZ[cls])<.01&&Math.abs(o.s-SZ[cls])<.01&&Math.abs(o.d-SZ[cls])<.01&&o.hp===1,`a guest's ${cls} launches 4 drones at x${SZ[cls]} hull, shields and damage, at full health`)}
  // the AI: a power's miners and haulers carry 4 and scale the same
  for(const [role,cls] of [['miner','skiff'],['miner','prospector'],['miner','dredger'],['hauler','courier'],['hauler','bulker']]){
    const r=await sev(`(()=>{try{const id=FAC_IDS.find(f=>Object.values(S.stations).some(R=>R.owner===f)),R=Object.values(S.stations).find(R=>R.owner===id),ld=loadout('${role}',1,'${cls}'),kit=ld.drone,e=makeNPC('${role}',id,'${cls}',1,ld,R.id);W.ents.push(e);deployDrones(e);const b=shipStats(e.fac||id,'drone',1),L=e.drones;const out={kit,n:L.length,h:+(L[0].st.hull/L[0]._h0).toFixed(3)};for(const d of L)despawn(d);despawn(e);return JSON.stringify(out)}catch(err){return 'ERR '+err.message}})()`.replace('L[0]._h0','makeNPC(\'drone\',id,\'drone\',1,{drone:1},R.id).st.hull'));
    console.log('  server AI '+cls+':',r);const o=r&&r[0]==='{'?JSON.parse(r):{};
    ok(o.kit===4&&o.n===4&&Math.abs(o.h-SZ[cls])<.01,`an AI ${cls}'s kit holds 4 drones and they fly at x${SZ[cls]}`)}
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,300));try{await stopServer()}catch(x){}process.exit(1)});
