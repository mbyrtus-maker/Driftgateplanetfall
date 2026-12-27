// The login report for developers (2117_loginlog.js; PLANETFALL_DESIGN.md, "The login report"), through the real galaxy server: two
// guests, one leaves; the report's lengths, who may pull it, the server window's `logins`, and a server restart.
// usage (from the repo root, after `python3 tools/build.py --persist`; SHOTS=dir saves pictures):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_loginlog.js [CHROME_PATH]
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),CHROME=process.argv[2]||'',SIG=9463,CODE='pflgn'+Date.now().toString(36);
const DATA=fs.mkdtempSync('/tmp/pflgn-');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m,x)=>{console.log((c?'PASS ':'FAIL ')+m+(c||x===undefined?'':' · '+JSON.stringify(x)));if(!c)fails++};
function serve(){return new Promise(res=>{const s=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);const f=path.join(ROOT,path.normalize(p));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});fs.createReadStream(f).pipe(r)});
  s.listen(0,'127.0.0.1',()=>res(s))})}
let out='';
async function waitFor(re,ms){const t=Date.now();while(Date.now()-t<ms){if(re.test(out))return true;await sleep(500)}return false}
async function until(fn,ms){const t=Date.now();while(Date.now()-t<ms){try{if(await fn())return true}catch(e){}await sleep(500)}return false}
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve(),port=web.address().port;
  const a=['server.js','--galaxy',CODE,'--game','test-local','--data',DATA,'--sig',`ws://127.0.0.1:${SIG}/`,'--mqtt','ws://127.0.0.1:9/','--ice','none','--update-mins','0'];
  if(CHROME)a.push('--chrome',CHROME);
  const boot=()=>{const srv=spawn(process.execPath,a,{cwd:path.join(ROOT,'server'),env:Object.assign({},process.env,{DG_ADMIN_STDIN:'1'})});
  srv.stdout.on('data',d=>{out+=d;for(const l of String(d).split('\n'))if(l.trim()&&!/page error/.test(l))console.log('  srv| '+l)});srv.stderr.on('data',d=>out+=d);return srv};let srv=boot();
  const admin=line=>srv.stdin.write(line+'\n');
  ok(await waitFor(/Hosting/,240000),'the server hosts the galaxy');
  const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  async function guest(name,pid){const g=await (await b.newContext()).newPage();
    await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=${name}&pid=${pid}&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
    await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
    await g.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");return g}
  const evg=g=>c=>g.evaluate(c=>__dg.ev(c),c),up=ev=>until(()=>ev('!!(NET.cl&&S&&S.player&&running)'),120000);
  const rec=()=>{const f=fs.readdirSync(DATA,{recursive:true}).find(f=>/pilots\.json$/.test(f));return JSON.parse(fs.readFileSync(path.join(DATA,f),'utf8')).rec};
  const g=await guest('Devvy','devvy001'),gev=evg(g);ok(await up(gev),'the developer joins');
  const o=await guest('Other','other001'),oev=evg(o),t0=Date.now();ok(await up(oev),'a second pilot joins');
  await gev("(()=>{window.__fl=[];const o=flash;flash=function(m){window.__fl.push(String(m));return o.apply(this,arguments)};devToggle();devDo('pst:logins');return 1})()");
  ok(await until(()=>gev("window.__fl.some(m=>/Only the galaxy server's developer pilots/.test(m))"),10000)&&await gev("!$('lgn')"),'without dev, the report is refused');
  admin('dev Devvy');await waitFor(/Devvy can now use/,15000);
  // the second pilot stays about a minute and a half, then closes the page
  await sleep(Math.max(0,90e3-(Date.now()-t0)));await o.context().close();const t1=Date.now();
  const seen=()=>gev("$('lgn')?$('lgn').innerText:''"),pull=()=>gev("(()=>{devDo('pst:logins');return 1})()");
  ok(await until(async()=>{await pull();await sleep(1500);return !/Other[^\n]*online now/i.test(await seen())&&/Other/.test(await seen())},90000),'the report shows the second pilot gone');
  const D=JSON.parse(await gev("(()=>{window.__D=null;const o=lgnShow;lgnShow=function(D){window.__D=D;return o.apply(this,arguments)};devDo('pst:logins');return 1})()")&&(await sleep(2000),await gev('JSON.stringify(window.__D)')));
  const R=D.rows.find(r=>r.n==='Other'),me=D.rows.find(r=>r.n==='Devvy');
  ok(R&&!R.on&&R.v.length===1&&R.v[0][2]>=60e3&&R.v[0][2]<=t1-t0+45e3,'one visit of about the right length',{v:R&&R.v,real:t1-t0});
  ok(me&&me.on===1&&me.v.length===1&&Math.abs(me.v[0][2]-(me.v[0][1]-me.v[0][0]))<5000,'the developer reads as online, with a visit so far',me);
  ok(!D.rows.some(r=>r.n==='Server'),"the server's own pilot is left out");
  if(process.env.SHOTS){await g.setViewportSize({width:1280,height:720});await g.screenshot({path:path.join(process.env.SHOTS,'login_report.png')})}
  await g.click('#lgn [data-lgn="1"]');ok(await until(async()=>/last 24 hours/i.test(await seen()),10000),'a click changes the time asked for');
  await g.keyboard.press('Escape');ok(await gev("!$('lgn')&&!$('dev').hidden"),'Esc closes the report alone');
  if(process.env.SHOTS)await g.screenshot({path:path.join(process.env.SHOTS,'panel.png')});
  admin('logins');ok(await waitFor(/Login report · the last 7 days[\s\S]*Other: 1 visit, 1 min in all/,10000),'logins in the server window prints it');
  admin('logins xyz');ok(await waitFor(/Type: logins/,10000),'a wrong argument says how to ask');
  // the server restarts: the visit survives on disk, and the developer coming back carries the same visit on, less the time away
  ok(await until(()=>{const r=rec();return r.other001.vis&&r.devvy001.vis},90000),'the visits are saved in pilots.json');
  srv.kill('SIGINT');await new Promise(r=>srv.on('exit',r));const v0=rec().devvy001.vis[0],down=Date.now();out='';srv=boot();
  ok(await waitFor(/Hosting/,240000),'the server restarts');
  ok(await until(()=>/Pilots online: .*Devvy/.test(out),120000),'the developer reconnects');const back=Date.now();await sleep(6000);
  const V=JSON.parse(await (async()=>{await pull();await sleep(2000);return gev('JSON.stringify(window.__D.rows.find(r=>r.n==="Devvy").v)')})());
  ok(V.length===1&&V[0][0]===v0[0]&&V[0][2]>=v0[2]&&V[0][2]<(V[0][1]-V[0][0])-(back-down)/2,'the same visit goes on, less the time the server was away',{v0,V,away:back-down});
  await b.close();srv.kill('SIGINT');await new Promise(r=>srv.on('exit',r));sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
