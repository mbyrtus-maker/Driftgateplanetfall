// The galaxy server restarts itself on a new published build (PLANETFALL_DESIGN.md, "The server follows new builds"):
// a copy of test/index.html stands in for the published page; changing it must make the server warn, save and restart on it,
// continuing the same galaxy; an unchanged page must not.
// usage (from the repo root, after `python3 tools/build.py --persist`):
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_update.js [CHROME_PATH]
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..','..'),CHROME=process.argv[2]||'',SIG=9418,CODE='pfupd'+Date.now().toString(36);
const DATA=fs.mkdtempSync('/tmp/pfupd-'),WEB=fs.mkdtempSync('/tmp/pfupdweb-'),PAGE=path.join(WEB,'index.html');
fs.copyFileSync(path.join(ROOT,'test','index.html'),PAGE);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
let out='';const count=re=>(out.match(new RegExp(re.source,'g'))||[]).length;
async function waitFor(fn,ms){const t=Date.now();while(Date.now()-t<ms){if(fn())return true;await sleep(500)}return false}
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const a=['server.js','--galaxy',CODE,'--game',PAGE,'--data',DATA,'--sig',`ws://127.0.0.1:${SIG}/`,'--mqtt','ws://127.0.0.1:9/','--ice','none','--update-mins','0.05'];
  if(CHROME)a.push('--chrome',CHROME);
  const srv=spawn(process.execPath,a,{cwd:path.join(ROOT,'server')});
  srv.stdout.on('data',d=>{out+=d;for(const l of String(d).split('\n'))if(l.trim()&&!/page error/.test(l))console.log('  srv| '+l)});srv.stderr.on('data',d=>out+=d);
  ok(await waitFor(()=>/Hosting/.test(out),240000),'the server hosts the galaxy');
  await sleep(25000);
  ok(!/new build/.test(out)&&count(/Hosting/)===1,'an unchanged page does not restart it');
  fs.appendFileSync(PAGE,'\n<!-- a new build -->\n');
  ok(await waitFor(()=>/A new build of the game is published/.test(out),60000),'a changed page is noticed');
  ok(/restarting on it now \(nobody online\)/.test(out),'with nobody online it restarts at once, with no warning minute');
  ok(await waitFor(()=>count(/Hosting/)>=2,300000),'the server restarts on the new build');
  ok(/Saved the galaxy \(before restart/.test(out),'it saved before restarting');
  ok(count(/Continuing galaxy/)>=1,'it continues the same galaxy from the backup');
  await sleep(25000);
  ok(count(/A new build of the game is published/)===1,'and does not restart again on the same build');
  srv.kill('SIGINT');await new Promise(r=>srv.on('exit',r));sig.kill();
  console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
