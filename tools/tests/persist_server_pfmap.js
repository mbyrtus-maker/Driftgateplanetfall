// The galaxy map rings a declared faction's Depot and Station systems in its colour, as it does a power's (src/persist/1559_pfmap.js;
// Matt, 14 Dec 2026: "Can you color the circles on the map where I have depots like you do for the AI?"), through the galaxy server.
// usage (from the repo root, after `python3 tools/build.py --persist`):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_pfmap.js [CHROME_PATH]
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
  const A=await guest('Founder','guest0001');GA=A;ok(await waitFor(/Pilots online: .*Founder/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&W&&W.player)'),60000),'the guest is in the galaxy');
  await until(()=>gev(A,'(()=>{if(S.player.docked)undock();return !S.player.docked})()'),30000);
  // the guest builds two Depots and a Station in three free systems become the guest's: two Depots and a Station
  let r=await sev(`(()=>{const P=S.pilots.guest0001,ids=SECTOR_DEFS.map(d=>d.id).filter(id=>depCan(id)&&!OUT_BY_SECTOR[id]&&!DEF[id].home).slice(0,3);devLedger(()=>runAs('guest0001',()=>ids.forEach((id,i)=>{const R=depMake(P,id,stationSite(id),{},{});if(i===2)R.pst=1})));sectorOwnerReset();return JSON.stringify(ids)})()`);
  console.log('  server:',r);const ids=JSON.parse(r||'[]');ok(ids.length===3,'the guest holds two Depots and a Station');
  ok(await until(()=>gev(A,`${JSON.stringify(ids)}.every(id=>S.stations[id]&&S.stations[id].owner==='player')`),30000),'the guest sees its bases');
  // the ring colour drawn on the guest's map at one system (the vertex at 30 degrees, distance r: on the ring for circles and hexagons)
  const ring=id=>gev(A,`(()=>{const d=DEF['${id}'],w=mcv.clientWidth,h=mcv.clientHeight,[x,y]=mapXY(d,w,h),r=Math.round((d.kind==='core'?22:d.kind==='void'?13:18)*mapK(w,h)),a=Math.PI/6;
    const D=mctx.getImageData(0,0,mcv.width,mcv.height).data,best={d:1e9,c:null},exp=hexRGB(window.__exp||'#000000').map(v=>Math.round(v*255));
    for(let k=-3;k<=3;k++){const px=Math.round((x+Math.cos(a)*(r+k*.5))*DPR),py=Math.round((y+Math.sin(a)*(r+k*.5))*DPR),i=(py*mcv.width+px)*4,c=[D[i],D[i+1],D[i+2]],e=Math.abs(c[0]-exp[0])+Math.abs(c[1]-exp[1])+Math.abs(c[2]-exp[2]);if(e<best.d){best.d=e;best.c=c}}
    return JSON.stringify(best)})()`);
  const colOf=k=>gev(A,`(()=>{const v=${k};return typeof v==='string'&&v.startsWith('co:')?v.slice(3):v})()`);
  await gev(A,`(()=>{mapSel='${ids[0]}';toggleMap();return 1})()`);await sleep(1500);
  // before declaring: the company colour, as a Station's ring already had
  let exp=await colOf(`coColAt('${ids[0]}')`);await gev(A,`(()=>{window.__exp='${exp}';drawMap();return 1})()`);
  for(const id of ids){const q=JSON.parse(await ring(id));ok(q.d<40,`before declaring, ${id}'s ring is the company colour ${exp} (${q.c}, off ${q.d})`)}
  // declare: the rings take the faction's colour (the colour of its Ascendancy row)
  await sev(`(()=>{const P=S.pilots.guest0001;P.decl={name:'Test Free Company',T:S.T};return 1})()`);
  ok(await until(()=>gev(A,`!!ascpPfOf('guest0001')`),30000),'the guest sees its faction declared');
  exp=await gev(A,`ascpCol('pf:guest0001')`);console.log('  faction colour:',exp);await gev(A,`(()=>{window.__exp='${exp}';drawMap();return 1})()`);await sleep(300);
  for(const id of ids){const q=JSON.parse(await ring(id));ok(q.d<40,`declared, ${id}'s ring is the faction colour (${q.c}, off ${q.d})`)}
  // outside the map, sectorOwner is unchanged (a Depot still holds nothing)
  r=await gev(A,`JSON.stringify(['${ids[0]}','${ids[2]}'].map(id=>sectorOwner(id)))`);console.log('  sectorOwner off the map:',r);ok(r&&!/co:/.test(r)&&/"player"\]$/.test(r),'off the map a Depot still gives no hold, a Station still reads as the player');
  try{await gev(A,`(()=>{const e=document.getElementById('pxCele');if(e)e.remove();mapSel='${ids[0]}';drawMap();renderMapSide();return 1})()`);await sleep(300);fs.mkdirSync('/tmp/pfmap',{recursive:true});await A.screenshot({path:'/tmp/pfmap/map_faction_rings.png'})}catch(e){}
  await stopServer();await b.close();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(async e=>{console.error(String(e).slice(0,300));try{await stopServer()}catch(x){}process.exit(1)});
