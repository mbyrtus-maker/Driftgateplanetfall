// Developer tools on the galaxy server (PLANETFALL_DESIGN.md, "Developer tools on the galaxy server"): a guest's Ctrl+Alt+D requests
// are refused until the admin types `dev <callsign>`, then run; `undev` takes it back; the list is kept in pilots.json.
// usage (from the repo root, after `python3 tools/build.py --persist`):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_dev.js [CHROME_PATH]
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),CHROME=process.argv[2]||'',SIG=9419,CODE='pfdev'+Date.now().toString(36);
const DATA=fs.mkdtempSync('/tmp/pfdev-');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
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
  const srv=spawn(process.execPath,a,{cwd:path.join(ROOT,'server'),env:Object.assign({},process.env,{DG_ADMIN_STDIN:'1'})});
  srv.stdout.on('data',d=>{out+=d;for(const l of String(d).split('\n'))if(l.trim()&&!/page error/.test(l))console.log('  srv| '+l)});srv.stderr.on('data',d=>out+=d);
  const admin=line=>srv.stdin.write(line+'\n');
  ok(await waitFor(/Hosting/,240000),'the server hosts the galaxy');
  const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  async function guest(name,pid){const g=await (await b.newContext()).newPage();
    await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=${name}&pid=${pid}&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
    await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
    await g.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");return g}
  const g=await guest('Devvy','devvy001');
  const gev=c=>g.evaluate(c=>__dg.ev(c),c);
  const panel=async(k,cs)=>{await gev(`(()=>{$('pstCs').value=${JSON.stringify(cs||'')};devDo('pst:${k}');return $('devMsg').textContent})()`);return gev(`(()=>{devDo('pst:${k}');return $('devMsg').textContent})()`)};
  ok(await until(()=>gev('!!(NET.cl&&S&&S.player&&running)'),120000),'the guest joins');
  await gev("(()=>{window.__fl=[];const o=flash;flash=function(m){window.__fl.push(String(m));return o.apply(this,arguments)};return 1})()");
  const cr=()=>gev('S.player.credits');let c0=await cr();
  await gev("(()=>{devToggle();devCredits();return 1})()");await sleep(4000);
  ok(await cr()===c0,'without the admin\'s say-so, the credits request is refused',{c0,c1:await cr()});
  ok(await gev("window.__fl.some(m=>/Developer tools are off on this galaxy server/.test(m))"),'and the guest is told why',await gev('window.__fl'));
  ok(await gev("!!$('pstCs')&&!!document.querySelector('[data-dev=\"pst:resetgalaxy\"]')"),'the panel has the Galaxy server section');
  const o=await guest('Other','other001');const oev=c=>o.evaluate(c=>__dg.ev(c),c);
  ok(await until(()=>oev('!!(NET.cl&&S&&S.player&&running)'),120000),'a second pilot joins');
  ok(/Click again/.test(await gev("(()=>{$('pstCs').value='Other';devDo('pst:resetpilot');return $('devMsg').textContent})()")),'Reset pilot asks for a second click');
  await gev("(()=>{devDo('pst:resetpilot');return 1})()");await sleep(4000);
  ok(await oev('!!(NET.cl&&running)')&&await gev("window.__fl.some(m=>/Only the galaxy server's developer pilots/.test(m))"),'without dev, the reset is refused and the pilot stays');
  admin('dev Devvy');ok(await waitFor(/Devvy can now use the developer tools/,15000),'the admin turns them on with dev <callsign>');
  c0=await cr();await gev("(()=>{devCredits();return 1})()");
  ok(await until(async()=>await cr()>=c0+25000,15000),'now the request runs: +25,000 credits',{c0,c1:await cr()});
  ok(await until(()=>{try{return !!JSON.parse(fs.readFileSync(path.join(DATA,CODE,'pilots.json'),'utf8')).dev.devvy001}catch(e){return false}},15000)||
     await until(()=>fs.readdirSync(DATA,{recursive:true}).some(f=>/pilots\.json$/.test(f)&&/"dev":\{"devvy001"/.test(fs.readFileSync(path.join(DATA,f),'utf8'))),5000),'the developer list is saved in pilots.json');
  admin('dev');ok(await waitFor(/Developer pilots: Devvy/,10000),'dev alone lists them');
  {const l0=await oev('pxOf(S.player).plv');
   await gev("(()=>{$('pstCs').value='Other';devDo('pst:plv5');return 1})()");
   ok(await until(async()=>(await oev('pxOf(S.player).plv'))>=l0+5,20000),'Pilot level +5 from the panel raises the named pilot five levels',{l0,l1:await oev('pxOf(S.player).plv')});
   ok(await until(()=>gev("window.__fl.some(m=>/Other: Pilot level/.test(m))"),10000),'and the developer is told the new level',await gev('window.__fl.slice(-2)'))}
  await panel('resetpilot','Other');
  ok(await until(()=>oev("/reset your pilot/.test($('mpStat').textContent)"),20000),'with dev, Reset pilot from the panel resets the other pilot',await oev("$('mpStat').textContent"));
  ok(await gev('!!(NET.cl&&running)'),'the developer stays in the galaxy');
  admin('undev Devvy');ok(await waitFor(/Devvy can no longer use/,10000),'undev takes it back');
  c0=await cr();await gev("(()=>{devCredits();return 1})()");await sleep(4000);
  ok(await cr()===c0,'and the request is refused again');
  ok(await gev("$('dev').hidden===false"),'(the guest\'s own panel stays open throughout)');
  admin('dev Devvy');await waitFor(/Devvy can now use the developer tools[\s\S]*Devvy can now use the developer tools/,10000);
  await gev("(()=>{$('pstCs').value='Devvy';devDo('pst:plv5');return 1})()");
  ok(await until(async()=>(await gev('pxOf(S.player).plv'))>=6,20000),'the developer raises their own Pilot level');
  // (11 Dec 2026) Legend points come from achievements: the panel's "Next Legend level" awards them on the server, up to level 10 and the Wraith
  for(let i=0;i<12&&(await gev('legLvOf(S.player)'))<10;i++){const l=await gev('legLvOf(S.player)');await gev("(()=>{devDo('lach:next');return 1})()");await until(async()=>(await gev('legLvOf(S.player)'))>l,15000)}
  ok(await gev('legLvOf(S.player)')===10&&await gev('wraithOK(S.player)'),'Next Legend level from the panel reaches Legend level 10, and the Wraith',await gev('[legLvOf(S.player),legAchPts(S.player.px)]'));
  ok(await until(()=>gev("window.__fl.some(m=>/Legend level 10 · the Wraith is unlocked/.test(m))"),10000),'and the developer is told',await gev('window.__fl.slice(-2)'));
  await sleep(8000);const lv=await gev('pxOf(S.player).plv'),xp=await gev('pxOf(S.player).xp');
  const gid0=(/galaxy (\w+)\)\. Invite/.exec(out)||[])[1];
  await panel('resetgalaxy');
  ok(await waitFor(/Reset galaxy, asked from the developer panel/,20000),'Reset galaxy from the panel reaches the server');
  ok(await waitFor(/archived/,20000),'the galaxy is archived');
  ok(await until(()=>{const m=[...out.matchAll(/galaxy (\w+)\)\. Invite/g)];return m.length>=2&&m[m.length-1][1]!==gid0},120000),'and a brand-new galaxy is hosted');
  // (9 Dec 2026, the user: "When a galaxy is reset, it should not reset pilot records") the pilot keeps their Pilot level and XP
  await g.goto(g.url(),{waitUntil:'domcontentloaded'});await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await g.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");
  ok(await until(()=>gev('!!(NET.cl&&S&&S.player&&running)'),120000),'the pilot rejoins the new galaxy');
  ok(await until(async()=>(await gev('pxOf(S.player).plv'))===lv&&(await gev('pxOf(S.player).xp'))===xp,30000),'keeping their Pilot level and XP',{lv,xp,now:[await gev('pxOf(S.player).plv'),await gev('pxOf(S.player).xp')]});
  ok(await until(()=>gev('legLvOf(S.player)===10&&wraithOK(S.player)'),30000),'keeping Legend level 10 and the Wraith',await gev('[legLvOf(S.player),legAchPts(S.player.px)]'));
  ok(await until(()=>{try{const f=fs.readdirSync(DATA,{recursive:true}).find(f=>/pilots\.json$/.test(f));const R=JSON.parse(fs.readFileSync(path.join(DATA,f),'utf8'));return R.rec.devvy001.leg&&R.rec.devvy001.leg.lvl===10}catch(e){return false}},20000),'the server record\'s Legend is worked out from the achievements (level 10)');
  ok(await until(()=>{try{const f=fs.readdirSync(DATA,{recursive:true}).find(f=>/pilots\.json$/.test(f));const R=JSON.parse(fs.readFileSync(path.join(DATA,f),'utf8'));return !!R.dev.devvy001&&R.rec.devvy001&&R.rec.devvy001.px&&R.rec.devvy001.px.plv===lv}catch(e){return false}},20000),'and their record (developer flag, Pilot level) stays in pilots.json');
  await b.close();srv.kill('SIGINT');await new Promise(r=>srv.on('exit',r));sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
