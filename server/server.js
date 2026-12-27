#!/usr/bin/env node
// Driftgate Planetfall dedicated galaxy server.
// Runs the game in a headless browser that hosts one galaxy code around the clock, so outside pilots can join it with the
// normal invite link at any hour. The galaxy keeps running with nobody online, and it is backed up to disk.
// See README.md in this folder. Usage:
//   node server.js --galaxy my-galaxy-code [--name Server] [--game published|local|<url or path>] [--data ./data]
//                  [--update-mins 1] [--backup-mins 1] [--log news|all] [--on-win new|stop] [--sig wss://host:port/path] [--mqtt url,url] [--ice none] [--pick ask|no]
'use strict';
const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),{fork}=require('child_process');
let chromium;try{({chromium}=require('playwright'))}catch(e){console.error('Playwright is not installed. In this folder run:  npm install  then  npx playwright install chromium');process.exit(1)}

// ---------------------------------------------------------------- settings (config.json, then the command line)
const PUBLISHED='https://mbyrtus-maker.github.io/Driftgateplanetfall/';
const DEF={galaxy:'',name:'Server',game:'published',data:path.join(__dirname,'data'),backupMins:1,log:'news',hourlyKeep:48,onWin:'new',sig:'',mqtt:'',ice:'',port:0,faction:'halcyon',freeport:'mw',chrome:'',updateMins:1,pick:'ask'};
const cfg=Object.assign({},DEF);
try{const f=path.join(__dirname,'config.json');if(fs.existsSync(f))Object.assign(cfg,JSON.parse(fs.readFileSync(f,'utf8')))}catch(e){console.error('config.json could not be read:',e.message);process.exit(1)}
{const a=process.argv.slice(2);for(let i=0;i<a.length;i++){const k=a[i].replace(/^--/,'').replace(/-([a-z])/g,(_,c)=>c.toUpperCase());if(!(k in DEF)){console.error('Unknown option '+a[i]);process.exit(1)}const v=a[i+1];i++;cfg[k]=typeof DEF[k]==='number'?Number(v):v}}
const slug=String(cfg.galaxy||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,24);
if(!slug){console.error('Give the galaxy a code:  node server.js --galaxy my-galaxy-code   (letters and numbers; pick something hard to guess)');process.exit(1)}
// the persistent test copy (game test or test-local) keeps its galaxies apart from the live game's
if(/^test/.test(cfg.game)&&cfg.data===DEF.data)cfg.data=path.join(__dirname,'data-test');
const DATA=path.resolve(cfg.data,slug),HOURLY=path.join(DATA,'hourly'),ARCH=path.join(DATA,'finished');
for(const d of[DATA,HOURLY,ARCH])fs.mkdirSync(d,{recursive:true});
const LATEST=path.join(DATA,'latest.json'),PILOTS=path.join(DATA,'pilots.json');
const PID_FILE=path.join(DATA,'server-pid.txt');
// named galaxies (Matt, 14 Dec 2026: "We will need to be able to name them. And load them"): every galaxy kept on this code has a
// name and a file in galaxies/; the running one's name is in galaxy-name.txt (none until it is named), and latest.json is its live save
const GAL=path.join(DATA,'galaxies'),NAME_FILE=path.join(DATA,'galaxy-name.txt');fs.mkdirSync(GAL,{recursive:true});
const curName=()=>{try{return fs.readFileSync(NAME_FILE,'utf8').trim()}catch(e){return''}};
const setName=n=>{if(n)fs.writeFileSync(NAME_FILE,n);else if(fs.existsSync(NAME_FILE))fs.unlinkSync(NAME_FILE)};
const cleanName=x=>String(x||'').trim().replace(/\.json$/i,'').replace(/\s+/g,'-').replace(/[^A-Za-z0-9_-]/g,'').slice(0,40);
const galFile=n=>path.join(GAL,n+'.json');
const dayStamp=()=>new Date().toISOString().slice(0,16).replace(/[:T]/g,'-');
function ckInfo(f){try{const t=fs.readFileSync(f,'utf8'),ck=JSON.parse(t);return{gid:ck.gid,T:ck.T||0,mb:t.length/1048576,at:fs.statSync(f).mtime}}catch(e){return null}}
// a save to load by name: a named galaxy first, else an archived one in finished/ (a reset or a won galaxy)
function findSave(n){const a=galFile(cleanName(n));if(fs.existsSync(a))return a;
  const b=path.join(ARCH,path.basename(n.endsWith('.json')?n:n+'.json'));return fs.existsSync(b)?b:null}
// keeps the running galaxy's save (latest.json) in galaxies/ under its name (unnamed-<date> if it has none); returns the name used
function keepRunning(){if(!fs.existsSync(LATEST))return'';let cur=curName()||('unnamed-'+dayStamp());
  const was=fs.existsSync(galFile(cur))&&ckInfo(galFile(cur)),now=ckInfo(LATEST);if(was&&now&&was.gid!==now.gid)cur+='-'+dayStamp();
  fs.copyFileSync(LATEST,galFile(cur));return cur}
let PID=fs.existsSync(PID_FILE)?fs.readFileSync(PID_FILE,'utf8').trim():'';
if(!PID){PID='srv'+Math.random().toString(36).slice(2,11);fs.writeFileSync(PID_FILE,PID)}
const stamp=()=>new Date().toISOString().replace('T',' ').slice(0,19);
const log=(...a)=>console.log(`[${stamp()}]`,...a);

// ---------------------------------------------------------------- the game page: the published copy, or a local file served on this PC only
let gameURL=cfg.game,local=null;
function startLocal(file,top){return new Promise(res=>{const root=top||path.dirname(file),index=path.relative(root,file).split(path.sep).join('/');
  const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mp3':'audio/mpeg','.png':'image/png','.gif':'image/gif','.json':'application/json','.css':'text/css'};
  const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/'+index;const f=path.join(root,path.normalize(p));
    if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
    r.writeHead(200,{'Content-Type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
  srv.listen(cfg.port||0,'127.0.0.1',()=>res({srv,url:`http://127.0.0.1:${srv.address().port}/${index}`}))})}

// ---------------------------------------------------------------- backups
function writeAtomic(f,text){const t=f+'.tmp';fs.writeFileSync(t,text);fs.renameSync(t,f)}
let lastHourly=0;
async function backup(page,why){try{
  // the galaxy is going down (shutting down, a restart, a reset): end every on-foot run the server is running for a pilot first, as
  // a walk out does (finds go home by freighter, companies come home), so nothing is left inside a run that the save cannot hold
  if(why&&why!=='started')try{await page.evaluate(()=>window.__dg.ev('typeof srvEndAll==="function"?srvEndAll():0'))}catch(e){}
  const text=await page.evaluate(()=>{const ck=window.__dg.hostSave();return ck?JSON.stringify(ck):null});
  if(!text)return false;writeAtomic(LATEST,text);
  try{const pr=await page.evaluate(()=>window.__dg.ev('typeof PERSIST!=="undefined"?JSON.stringify(PERSIST.srv):""'));if(pr)writeAtomic(PILOTS,pr)}catch(e){}
  const now=Date.now();if(now-lastHourly>=3600e3){lastHourly=now;writeAtomic(path.join(HOURLY,new Date().toISOString().replace(/[:T]/g,'-').slice(0,16)+'.json'),text);
    const old=fs.readdirSync(HOURLY).filter(x=>x.endsWith('.json')).sort();while(old.length>cfg.hourlyKeep)fs.unlinkSync(path.join(HOURLY,old.shift()))}
  if(why)log(`Saved the galaxy (${why}, ${(text.length/1048576).toFixed(1)} MB).`);return true}catch(e){log('Backup failed:',e.message);return false}}

// ---------------------------------------------------------------- what the server adds to its own copy of the page (not to the game)
//  - its feed goes to this window's log;
//  - it never takes a checkpoint from a different galaxy (a guest's save of an old galaxy can't replace the running one);
//  - a status line for the watch loop.
const INJECT=`(()=>{MP.server=true;
  {const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='hello'&&m.ck&&(!S||m.ck.gid!==S.gid))m=Object.assign({},m,{ck:null});return o.call(this,L,m)}}
  {const o=feed;feed=function(msg,kind){if(!CTX)try{console.log('[feed:'+(kind||'info')+'] '+String(msg).replace(/<[^>]+>/g,''))}catch(e){}return o.apply(this,arguments)}}
  window.srvStatus=function(){if(!S)return JSON.stringify({up:false,st:MP.st,host:!!NET.host,cl:!!NET.cl,pilots:[],counts:{}});
    const on=readyCl().map(c=>(S.pilots[c.pid]||{}).name||c.name);
    return JSON.stringify({up:!!running,st:MP.st,host:!!NET.host,cl:!!NET.cl,gid:S.gid,T:Math.round(S.T),won:S.won||null,pilots:on,known:Object.keys(S.pilots||{}).length,counts:controlCounts()})};
  return 1})()`;

// ---------------------------------------------------------------- one run of the host page
// live: this page is running the galaxy that latest.json belongs to, so there is something to save. False while a page loads, and from
// the moment latest.json is archived or replaced (a reset, a switch, a restore, a won galaxy)
let browser=null,helper=null,page=null,live=false,stopping=false,isPersist=false,restoreReq=null,resetReq=false,switchReq=null;
const ev=(code)=>page.evaluate(c=>window.__dg.ev(c),code);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// a new published build: the page's text, fetched fresh past every cache; null when it can't be read
async function pageHash(){try{const r=await fetch(gameURL+(gameURL.includes('?')?'&':'?')+'_='+Date.now(),{cache:'no-store',headers:{'Cache-Control':'no-cache'}});
  if(!r.ok)return null;return crypto.createHash('sha1').update(await r.text()).digest('hex').slice(0,10)}catch(e){return null}}
let loadedHash=null;
async function runHost(){
  const q=new URLSearchParams({server:'1',galaxy:cfg.galaxy,name:cfg.name,pid:PID});for(const k of['sig','mqtt','ice'])if(cfg[k])q.set(k,cfg[k]);
  const ctx=await browser.newContext({viewport:{width:800,height:600}});page=await ctx.newPage();
  page.on('console',m=>{const t=m.text();const f=/^\[feed:([a-z]*)\] ([\s\S]*)$/.exec(t);if(f){if(cfg.log==='all'||f[1]!=='info')log(f[2])}else if(m.type()==='error'&&!/favicon|fonts|TUNNEL/.test(t))log('page error:',t.slice(0,300))});
  page.on('pageerror',e=>log('page error:',String(e).slice(0,300)));
  page.on('crash',()=>log('The game page crashed.'));
  log('Loading the game from',gameURL);
  loadedHash=cfg.updateMins>0?await pageHash():null;q.set('v',loadedHash||String(Date.now()));
  await page.goto(gameURL+(gameURL.includes('?')?'&':'?')+q.toString(),{timeout:300000,waitUntil:'domcontentloaded'});
  await page.waitForFunction('window.__dg&&__dg.ev("typeof MDL!==\'undefined\'&&MDL.ready")',null,{timeout:300000});
  // the server's additions live only in this page, never in the game's files (the user, 7 Dec 2026: don't change the game)
  await ev(INJECT);
  // the persistent test copy: the server's pilot records (tokens, Legend, bans) from disk
  if(await ev('typeof PERSIST!=="undefined"')){let pr={};try{if(fs.existsSync(PILOTS))pr=JSON.parse(fs.readFileSync(PILOTS,'utf8'))}catch(e){log('pilots.json could not be read:',e.message)}
    await ev(`(()=>{const R=${JSON.stringify(pr)};for(const k of['tok','rec','ban','dev'])PERSIST.srv[k]=R[k]||{};return 1})()`);isPersist=true;log(`Persistent test copy (build ${await ev('PERSIST.build')}): ${Object.keys(pr.rec||{}).length} pilot records.`)}
  // the galaxy from disk: the newest backup is put where the game keeps its own copy, so it continues from there
  if(fs.existsSync(LATEST)){const text=fs.readFileSync(LATEST,'utf8');await page.evaluate(([k,t])=>{localStorage.setItem(k,t)},[(await ev("SAVE_KEY.split('.')[0]"))+'.mp.'+slug,text]);
    try{const ck=JSON.parse(text);log(`Continuing galaxy ${ck.gid} from the backup (game time ${(ck.T/3600).toFixed(1)} h).`)}catch(e){}}
  else log('No backup for this code yet: starting a brand-new galaxy.');
  log('Contacting the matchmaking server…');
  await ev('mpJoin()');
  for(let i=0;i<60;i++){const s=JSON.parse(await ev('srvStatus()'));if(s.host||s.cl||s.st==='off')break;await sleep(500)}
  let s=JSON.parse(await ev('srvStatus()'));
  if(s.cl)throw Object.assign(new Error(`Someone else is already hosting “${cfg.galaxy}” (a browser that opened this code while the server was down). The server will try again in a minute; that pilot can leave the galaxy to hand it back.`),{retry:60});
  if(!s.host)throw Object.assign(new Error('Could not register with the matchmaking server: '+(await ev('$("mpStat").textContent'))),{retry:30});
  // the server's own pilot: an idle contractor docked at a freeport
  if(!(await ev('!!(S&&S.player&&running)'))){await ev(`(()=>{selFac=${JSON.stringify(cfg.faction)};mpLaunch(${JSON.stringify(cfg.faction)},launchCls(),${JSON.stringify(cfg.freeport)});return 1})()`)}
  for(let i=0;i<40&&!(await ev('!!(S&&S.player&&running)'));i++)await sleep(250);
  if(!(await ev('!!(S&&S.player&&running)')))throw Object.assign(new Error('The galaxy did not start.'),{retry:30});
    // background mode: stop drawing; the game's background timer steps the galaxy about 30 times a second
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});window.requestAnimationFrame=()=>0});
  s=JSON.parse(await ev('srvStatus()'));
  log(`Hosting “${cfg.galaxy}” (galaxy ${s.gid}). Invite link: ${PUBLISHED}${/^test/.test(cfg.game)?"test/":""}?galaxy=${encodeURIComponent(cfg.galaxy)}`);
  live=true;await backup(page,'started');
  // the watch loop: status, backups, a finished galaxy, a dead page
  let lastB=Date.now(),lastLog=0,lastT=-1,stuck=0,known='',lastU=Date.now(),newSeen=null;
  while(!stopping){await sleep(5000);if(stopping)break;
    if(resetReq){resetReq=false;await backup(page,'before reset');let gid='galaxy';try{gid=JSON.parse(await ev('srvStatus()')).gid}catch(e){}
      if(stopping)break;live=false;
      const f=path.join(ARCH,`${gid}-reset-${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.json`);if(fs.existsSync(LATEST))fs.renameSync(LATEST,f);
      const nm=curName();if(nm&&fs.existsSync(f)){fs.copyFileSync(f,galFile(nm));log(`It is also kept as “${nm}” (type load ${nm} confirm to go back to it).`)}setName('');
      log(`The galaxy is archived in ${f}. Starting a brand-new galaxy on the same code…`);
      try{await ev('(()=>{for(const c of readyCl())send(c.L,{t:"hostquit"});return 1})()');await sleep(800)}catch(e){}
      try{await page.evaluate(()=>{for(const k of Object.keys(localStorage))if(/\.mp\./.test(k))localStorage.removeItem(k)})}catch(e){}
      throw Object.assign(new Error('reset'),{retry:1,fresh:true})}
    // a switch to another named galaxy, or a brand-new named one: the running galaxy is saved and kept under its name first
    if(switchReq){const q=switchReq;switchReq=null;await backup(page,'before switching galaxy');if(stopping)break;live=false;
      {const cur=keepRunning();if(cur)log(`The running galaxy is kept as “${cur}”.`)}
      try{await ev('(()=>{for(const c of readyCl())send(c.L,{t:"hostquit"});return 1})()');await sleep(800)}catch(e){}
      try{await page.evaluate(()=>{for(const k of Object.keys(localStorage))if(/\.mp\./.test(k))localStorage.removeItem(k)})}catch(e){}
      if(q.file){fs.copyFileSync(q.file,LATEST);log(`Loading galaxy “${q.name}”…`)}else{if(fs.existsSync(LATEST))fs.unlinkSync(LATEST);log(`Starting a brand-new galaxy called “${q.name}”…`)}
      setName(q.name);throw Object.assign(new Error('switch'),{retry:1,fresh:true})}
    if(restoreReq){const f=restoreReq;restoreReq=null;live=false;{const a=ckInfo(f),b=ckInfo(LATEST);if(a&&b&&a.gid!==b.gid){setName('');log('That hourly save is from another galaxy: the running galaxy has no name now (type name <name>).')}}fs.copyFileSync(f,LATEST);log('Restoring the galaxy from '+path.basename(f)+'…');throw Object.assign(new Error('restore'),{retry:1,fresh:true})}
    // a developer pilot's "Reset galaxy" in the developer panel (942_devadmin.js) asks for the same reset as the command
    if(isPersist){try{if(await ev('(()=>{const r=PERSIST.req;PERSIST.req=null;return r==="resetgalaxy"})()')){log('Reset galaxy, asked from the developer panel.');resetReq=true;continue}}catch(e){}}
    try{s=JSON.parse(await ev('srvStatus()'))}catch(e){throw Object.assign(new Error('Lost the game page: '+e.message),{retry:5})}
    const who=s.pilots.join(', ');if(who!==known){known=who;log(`Pilots online: ${s.pilots.length?who:'none'}`);await backup(page);lastB=Date.now()}
    if(Date.now()-lastLog>=600e3){lastLog=Date.now();log(`Game time ${(s.T/3600).toFixed(2)} h · systems ${Object.entries(s.counts).map(([k,v])=>k+' '+v).join(', ')||'none held'} · pilots ${s.pilots.length} online, ${s.known} known`)}
    if(s.T===lastT){if(++stuck>=12)throw Object.assign(new Error('The galaxy clock has stopped for a minute.'),{retry:5})}else{stuck=0;lastT=s.T}
    if(Date.now()-lastB>=cfg.backupMins*60e3){lastB=Date.now();await backup(page)}
    // a new build published (the user, 9 Dec 2026): seen on two checks in a row, warn the pilots, save, and restart on it
    if(cfg.updateMins>0&&loadedHash&&Date.now()-lastU>=cfg.updateMins*60e3){lastU=Date.now();const h=await pageHash();
      if(!h||h===loadedHash)newSeen=null;else if(newSeen!==h)newSeen=h;
      else{const on=s.pilots.length;log(`A new build of the game is published: restarting on it${on?' in 60 s':' now (nobody online)'}.`);
        if(on){try{await ev(`(()=>{allFeed(${JSON.stringify('The galaxy server restarts on a new build of the game in one minute. When it asks, reload your page and rejoin.')},'warn');return 1})()`)}catch(e){}
          for(let i=0;i<12&&!stopping;i++)await sleep(5000);if(stopping)break}
        throw Object.assign(new Error('Restarting on the new build of the game.'),{retry:1})}}
    if(s.won&&!stopping){live=false;const f=path.join(ARCH,`${s.gid}-won-by-${s.won}-${new Date().toISOString().slice(0,10)}.json`);
      if(fs.existsSync(LATEST))fs.renameSync(LATEST,f);log(`The galaxy was won by ${s.won}. Its last save is kept in ${f}.`);
      {const nm=curName();if(nm&&fs.existsSync(f))fs.copyFileSync(f,galFile(nm));setName('')}
      if(cfg.onWin==='stop'){stopping=true;break}
      log('Starting a new galaxy on the same code in 60 seconds.');await sleep(60e3);throw Object.assign(new Error('new galaxy'),{retry:0,fresh:true})}}}

// ---------------------------------------------------------------- the galaxy picker at start-up (Matt, 14 Dec 2026: "when I start the
// server I choose a galaxy to load or name a new one. And then tell it to go."): shown in a console window, skipped with --pick no
async function pickGalaxy(){if(cfg.pick==='no'||!process.stdin.isTTY)return;
  const rl=require('readline').createInterface({input:process.stdin,output:process.stdout});
  const ask=q=>new Promise(r=>rl.question(q,a=>r(a.trim())));
  const desc=i=>i?`game time ${(i.T/3600).toFixed(1)} h · last saved ${i.at.toISOString().slice(0,16).replace('T',' ')}`:'could not be read';
  try{for(;;){const cur=curName(),li=ckInfo(LATEST),opts=[];
    if(li)opts.push({k:'cont',label:`${cur?'“'+cur+'”':'The current galaxy (no name yet)'} · ${desc(li)} · where you left off`});
    for(const x of fs.readdirSync(GAL).filter(x=>x.endsWith('.json')).sort()){const n=x.slice(0,-5);if(n===cur)continue;opts.push({k:'load',n,f:path.join(GAL,x),label:`“${n}” · ${desc(ckInfo(path.join(GAL,x)))}`})}
    for(const x of fs.readdirSync(ARCH).filter(x=>x.endsWith('.json')).sort())opts.push({k:'load',n:cleanName(x),f:path.join(ARCH,x),label:`archived ${x.slice(0,-5)} · ${desc(ckInfo(path.join(ARCH,x)))}`});
    opts.push({k:'new',label:'Start a brand-new galaxy'});
    console.log('\n=== Driftgate galaxy server: choose a galaxy ===');opts.forEach((o,i)=>console.log(`  ${i+1}. ${o.label}`));
    const a=await ask(`Type a number${li?' (Enter = 1)':''}: `);const o=opts[(a===''&&li?1:Number(a))-1];if(!o){console.log('Pick one of the numbers.');continue}
    let name='';
    if(o.k==='new'){for(;;){name=cleanName(await ask('Name the new galaxy (letters, numbers, - and _): '));if(!name){console.log('It needs a name.');continue}
        if(name===cur||fs.existsSync(galFile(name))){console.log(`There is already a galaxy called “${name}”.`);continue}break}}
    else if(o.k==='cont'&&!cur){name=cleanName(await ask('Give this galaxy a name (Enter to skip): '))}
    else name=o.n||cur;
    const what=o.k==='new'?`start a brand-new galaxy called “${name}”`:o.k==='load'?`load “${name}”`:`continue ${name?'“'+name+'”':'the current galaxy'}`;
    const keep=o.k!=='cont'&&li?` The current galaxy is kept as “${cur||'unnamed-…'}”.`:'';
    const g=(await ask(`Ready to ${what}.${keep} Press Enter to go (or type back): `)).toLowerCase();if(g==='back'||g==='b')continue;
    if(o.k==='cont'){if(name)setName(name)}
    else{const k=keepRunning();if(k)console.log(`Kept the current galaxy as “${k}”.`);
      if(o.k==='load'){const f=o.f.startsWith(GAL)?o.f:galFile(name);if(f!==o.f)fs.copyFileSync(o.f,f);fs.copyFileSync(f,LATEST)}else if(fs.existsSync(LATEST))fs.unlinkSync(LATEST);
      setName(name)}
    return}}finally{rl.close()}}

async function closePage(){live=false;if(!page)return;try{await page.context().close()}catch(e){}page=null}
// the hidden browser, on a console of its own so that Ctrl+C in the server window reaches only the server (see browser.js)
const BROWSER={headless:true,...(cfg.chrome?{executablePath:cfg.chrome}:{}),handleSIGINT:false,handleSIGTERM:false,handleSIGHUP:false,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--autoplay-policy=no-user-gesture-required','--mute-audio']};
async function startBrowser(){
  const h=helper=fork(path.join(__dirname,'browser.js'),[],{stdio:['ignore','ignore','ignore','ipc'],windowsHide:true,detached:process.platform!=='win32'});
  const ws=await new Promise((res,rej)=>{h.once('message',m=>m.ws?res(m.ws):rej(new Error(m.error)));h.once('error',rej);h.once('exit',c=>rej(new Error('The hidden browser did not start (code '+c+').')));h.send(BROWSER)});
  browser=await chromium.connect(ws)}
async function stopBrowser(){const h=helper;helper=null;try{if(browser)await browser.close()}catch(e){}
  if(h&&h.exitCode===null&&h.signalCode===null){const done=new Promise(r=>h.once('exit',r));if(h.connected)h.disconnect();await Promise.race([done,sleep(5000)])}}
async function main(){
  await pickGalaxy();adminConsole();
  if(cfg.game==='published')gameURL=PUBLISHED;
  else if(cfg.game==='test')gameURL=PUBLISHED+'test/';
  else if(cfg.game==='test-local'){const f=path.join(__dirname,'..','test','index.html');
    if(!fs.existsSync(f)){console.error('No test build at '+f+' (run: python3 tools/build.py --persist)');process.exit(1)}local=await startLocal(f,path.join(__dirname,'..'));gameURL=local.url}
  else if(cfg.game==='local'||!/^https?:/.test(cfg.game)){const f=path.resolve(cfg.game==='local'?path.join(__dirname,'..','index.html'):cfg.game);
    if(!fs.existsSync(f)){console.error('No game file at '+f);process.exit(1)}local=await startLocal(f);gameURL=local.url}
  await startBrowser();
  log(`Driftgate galaxy server · code “${cfg.galaxy}” · saves in ${DATA}`);
  while(!stopping){try{if(!browser.isConnected()){log('The hidden browser closed. Starting it again.');await stopBrowser();await startBrowser()}await runHost()}catch(e){if(stopping)break;
      if(!e.fresh){if(page)await backup(page,'before restart');log(e.message)}
      if(stopping)break;await closePage();const w=e.retry==null?30:e.retry;if(w)log(`Restarting in ${w} s…`);await sleep(w*1000)}}
  await shutdown()}
let downDone=false;
async function shutdown(){if(downDone)return;downDone=true;stopping=true;
  const saved=!!(page&&live)&&await backup(page,'shutting down');
  // never leave it unclear what is on disk
  if(!saved){let at='There is no earlier save.';try{const n=Math.max(0,Math.round((Date.now()-fs.statSync(LATEST).mtimeMs)/1000));at=`The last save, from ${n<120?n+' s':Math.round(n/60)+' min'} ago, is kept.`}catch(e){}
    log(live?'THE FINAL SAVE DID NOT WORK. '+at:'The galaxy was not running just now, so there is nothing new to save. '+at)}
  if(page){try{await ev('(()=>{const ck=hostSave();for(const c of readyCl()){if(ck)send(c.L,{t:"ckpt",ck});send(c.L,{t:"hostquit"})}return 1})()');await sleep(800)}catch(e){}}
  await closePage();await stopBrowser();if(local)local.srv.close();log('Server stopped.');process.exit(0)}
// ---------------------------------------------------------------- admin console (type in the server window)
const HELP='Commands: who · logins [days | all] (who logged in, when and for how long; 7 days if you give none) · say <message> · kick <callsign> · ban <callsign> · unban <callsign> · release <callsign> (let the pilot join from a new device) · resetpilot <callsign> · resetpilots confirm · dev <callsign> (let a pilot use the developer tools, Ctrl+Alt+D) · undev <callsign> · dev (list them) · saves · restore <hourly save name> · resetgalaxy confirm (a brand-new galaxy on the same code; the old one is archived) · galaxies (the saved galaxies) · name <name> (name the running galaxy) · newgalaxy <name> confirm (keep the running galaxy under its name and start a brand-new one) · load <name> confirm (keep the running galaxy under its name and switch to a saved one) · help';
function adminConsole(){if(process.stdin.isTTY||process.env.DG_ADMIN_STDIN){const rl=require('readline').createInterface({input:process.stdin});
  rl.on('line',async line=>{const m=/^\s*(\S+)\s*(.*)$/.exec(line);if(!m)return;const cmd=m[1].toLowerCase(),arg=m[2].trim();
    try{if(cmd==='help'){log(HELP);return}
      if(cmd==='saves'){log('Hourly saves: '+(fs.readdirSync(HOURLY).filter(x=>x.endsWith('.json')).sort().slice(-12).join(', ')||'none yet'));return}
      if(cmd==='restore'){const f=path.join(HOURLY,path.basename(arg.endsWith('.json')?arg:arg+'.json'));if(!fs.existsSync(f)){log('No hourly save called '+arg+' (type saves to list them).');return}restoreReq=f;log('Restoring within 5 s…');return}
      // a brand-new galaxy on the same code (the user, 9 Dec 2026): the current one is saved and archived, then the server restarts fresh.
      // Pilot records (logins, Legend, bans) are kept: pilots start new pilots in the new galaxy.
      if(cmd==='galaxies'){const cur=curName(),li=ckInfo(LATEST),rows=[];
        rows.push(`  running: ${cur?'“'+cur+'”':'(no name yet: type name <name>)'}${li?` · galaxy ${li.gid} · game time ${(li.T/3600).toFixed(1)} h`:''}`);
        const one=(f,label)=>{const i=ckInfo(f);rows.push(`  ${label}${i?` · galaxy ${i.gid} · game time ${(i.T/3600).toFixed(1)} h · ${i.mb.toFixed(1)} MB · saved ${i.at.toISOString().slice(0,16).replace('T',' ')}`:' · could not be read'}`)};
        const named=fs.readdirSync(GAL).filter(x=>x.endsWith('.json')).sort();for(const x of named)one(path.join(GAL,x),x.slice(0,-5)+(x.slice(0,-5)===cur?' (copy from the last switch; the running galaxy is newer)':''));
        const fin=fs.readdirSync(ARCH).filter(x=>x.endsWith('.json')).sort();for(const x of fin)one(path.join(ARCH,x),'archived: '+x.slice(0,-5));
        log('Galaxies on this code:\n'+rows.join('\n')+(named.length+fin.length?'\nType load <name> confirm to switch.':''));return}
      if(cmd==='name'){const n=cleanName(arg);if(!n){log('Give a name: letters, numbers, - and _ (spaces become -). Type: name <name>');return}
        const f=galFile(n),i=fs.existsSync(f)&&ckInfo(f),li=ckInfo(LATEST);if(i&&li&&i.gid!==li.gid){log(`“${n}” is already another saved galaxy. Pick another name.`);return}
        const old=curName();setName(n);if(old&&old!==n&&fs.existsSync(galFile(old))){const oi=ckInfo(galFile(old));if(oi&&li&&oi.gid===li.gid)fs.renameSync(galFile(old),f)}
        log(`The running galaxy is now called “${n}”.`);return}
      if(cmd==='newgalaxy'||cmd==='load'){const w=arg.split(/\s+/),ok=w[w.length-1]==='confirm',raw=(ok?w.slice(0,-1):w).join(' '),n=cleanName(raw);
        if(!n){log(cmd==='load'?'Type: load <name> confirm (type galaxies to list them).':'Type: newgalaxy <name> confirm');return}
        if(switchReq||resetReq||restoreReq){log('A switch is already on its way.');return}
        const cur=curName()||'(unnamed)';
        if(cmd==='newgalaxy'){if(fs.existsSync(galFile(n))||n===curName()){log(`There is already a galaxy called “${n}”. Pick another name.`);return}
          if(!ok){log(`${curName()?'':'The running galaxy has no name yet: type name <name> first to choose one. '}This keeps the running galaxy as “${cur}” and starts a brand-new galaxy called “${n}” on the same code. Pilots online are sent back to the menu and rejoin. Type: newgalaxy ${n} confirm`);return}
          switchReq={name:n,file:null};log('Switching within 5 s…');return}
        if(n===curName()){log(`“${n}” is the galaxy that is running now.`);return}
        const f=findSave(raw);if(!f){log(`No saved galaxy called “${raw}” (type galaxies to list them).`);return}
        const nn=f.startsWith(GAL)?n:cleanName(path.basename(f)).slice(0,40);
        if(!ok){log(`This keeps the running galaxy as “${cur}” and loads “${nn}”. Pilots online are sent back to the menu and rejoin. Type: load ${raw} confirm`);return}
        if(!f.startsWith(GAL)){fs.copyFileSync(f,galFile(nn))}
        switchReq={name:nn,file:galFile(nn)};log('Switching within 5 s…');return}
      if(cmd==='resetgalaxy'){if(arg!=='confirm'){log('This archives the galaxy and starts a brand-new one on the same code. Type: resetgalaxy confirm');return}resetReq=true;log('Resetting the galaxy within 5 s…');return}
      if(!page){log('The galaxy is not running yet.');return}
      // tests only (DG_TEST_EVAL): run code inside the host page and print the answer, so a test can check what the server's galaxy holds
      if(cmd==='__ev'&&process.env.DG_TEST_EVAL){const sp=arg.indexOf(' '),id=arg.slice(0,sp);let o;
        try{o={r:await page.evaluate(c=>window.__dg.ev(c),Buffer.from(arg.slice(sp+1),'base64').toString('utf8'))}}catch(e){o={e:String(e.message||e).slice(0,600)}}
        process.stdout.write('__evr '+id+' '+Buffer.from(JSON.stringify(o)).toString('base64')+'\n');return}
      // tests only (DG_TEST_EVAL set by tools/tests): run code in the galaxy's page and print the result
      if(cmd==='eval'&&process.env.DG_TEST_EVAL){log('EVAL '+String(await ev(arg)));return}
      if(!isPersist&&cmd!=='who'){log('Admin commands other than who, saves and restore need the persistent test copy (game test or test-local).');return}
      if(cmd==='who'&&!isPersist){log('Online: '+(JSON.parse(await ev('srvStatus()')).pilots.join(', ')||'nobody'));return}
      if(['say','who','logins','kick','ban','unban','release','resetpilot','resetpilots','dev','undev'].includes(cmd)){log(await ev(`pstAdmin(${JSON.stringify(cmd)},${JSON.stringify(arg)})`));if(cmd!=='say'&&cmd!=='who'&&cmd!=='logins'&&!(cmd==='dev'&&!arg))await backup(page);return}
      log('Unknown command. '+HELP)}catch(e){log('Command failed:',e.message)}})}}
process.on('SIGINT',()=>{log(downDone?'Still stopping: wait for “Server stopped.”':'Stopping (saving first)…');shutdown()});process.on('SIGTERM',()=>shutdown());process.on('SIGHUP',()=>shutdown());
main().catch(e=>{console.error(e);process.exit(1)});
