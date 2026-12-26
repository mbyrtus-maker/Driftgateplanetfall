// Warrants, bounties, Haul and Scout jobs on a player's own base's board, for a guest on the real galaxy server
// (src/persist/986_basejobs.js; Matt, 26 Dec 2026).
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_basejobs.js     (build first: python3 tools/build.py --persist)
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),SIG=9434,CODE='pfbsj'+Date.now().toString(36),DATA=fs.mkdtempSync('/tmp/pfbsj-');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;const ok=(c,m,i)=>{console.log((c?'PASS ':'FAIL ')+m+(c||i===undefined?'':' · '+JSON.stringify(i)));if(!c)fails++};
const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){try{if(await f())return true}catch(e){}await sleep(400)}return false};
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);
  const web=http.createServer((q,r)=>{const f=path.join(ROOT,path.normalize(decodeURIComponent(new URL(q.url,'http://x').pathname)));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
    r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});fs.createReadStream(f).pipe(r)});await new Promise(r=>web.listen(0,'127.0.0.1',r));
  let out='',n=0;const wait={};
  const srv=spawn(process.execPath,['server.js','--galaxy',CODE,'--game','test-local','--data',DATA,'--sig',`ws://127.0.0.1:${SIG}/`,'--mqtt','ws://127.0.0.1:9/','--ice','none'],{cwd:path.join(ROOT,'server'),env:Object.assign({},process.env,{DG_ADMIN_STDIN:'1',DG_TEST_EVAL:'1'})});
  let buf='';srv.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i);buf=buf.slice(i+1);if(l.startsWith('__evr ')){const[,k,b]=l.split(' ');if(wait[k])wait[k](JSON.parse(Buffer.from(b,'base64').toString('utf8')))}else out+=l+'\n'}});srv.stderr.on('data',d=>out+=d);
  const H=c=>new Promise((res,rej)=>{const k=String(++n);wait[k]=o=>o.e?rej(new Error('server: '+o.e)):res(o.r);srv.stdin.write(`__ev ${k} ${Buffer.from(c).toString('base64')}\n`)});
  let b;
  try{
    b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    if(!await until(()=>/Hosting “/.test(out),180000))throw new Error('no server:\n'+out.slice(-800));
    const g=await b.newPage();const errs=[];g.on('pageerror',e=>errs.push(String(e.stack).slice(0,300)));
    await g.goto(`http://127.0.0.1:${web.address().port}/test/index.html?galaxy=${CODE}&name=Owner&pid=owner001&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
    await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
    const G=c=>g.evaluate(c=>__dg.ev(c),c);await G("selFac='halcyon';document.getElementById('bLaunch').click();1");
    ok(await until(()=>G("!!(NET.cl&&S&&S.player&&S.player.docked==='station')"),90000),'a pilot joins the server, docked');
    // the pilot's own Depot stands where they are docked; there are outlaws, a bounty and a survey job about
    const P="S.pilots.owner001",LIST="jobsList(dockCtx(),S.player,[S.player.cargo],false,false)";
    await H(`(()=>{while(olwLive().length<3)olwNew();for(let i=0;i<40&&!btyAll().length;i++){S.T+=60;btyTick()}for(let i=0;i<40&&!svjL().length;i++){S.T+=60;svjTick()}const P=${P},R=S.stations[P.sector];P.co=P.co||{};R.owner='player';R.pid='owner001';return 1})()`);
    ok(await until(()=>G("dockCtx().owner==='player'&&olwLive().length>=3"),30000),"docked at the pilot's own base");
    const L=JSON.parse(await G(`JSON.stringify({sec:S.player.sector,n:olwLive().length,rows:${LIST}.map(j=>({id:String(j.id),ty:j.ty,w:j.where,sub:j.sub,b:j.btn&&j.btn[0]}))})`)),of=p=>L.rows.filter(r=>r.id.startsWith(p+':'));
    ok(of('olw').length===L.n&&of('olw').every(r=>r.b==='olwtake'),'every open warrant is listed, to take',of('olw'));
    ok(L.rows.filter(r=>r.ty==='haul').length>0,'Haul jobs are listed');
    ok(L.rows.filter(r=>r.ty==='scout').length>0,'Scout jobs are listed');
    ok(['fr','k'].every(p=>of(p).every(r=>r.b==='croute')),'goods are never loaded or handed over here: those set a course',of('fr').concat(of('k')));
    ok(new Set(L.rows.map(r=>r.id)).size===L.rows.length,'no job is listed twice');
    ok(of('k').every(r=>!L.rows.some(x=>x.id==='r'+r.id.slice(1)||x.id==='b'+r.id.slice(1))),'nor once as a contract and once as a request');
    ok(await G("S.player.sector")===L.sec,'the pilot is still where they were');
    ok(!/data-act="olwtip"/.test(await G(`${LIST}.find(j=>jobPre(j.id)==='olw').detail()`)),'no tip is offered where nobody sells one');
    for(const[p,act,mine]of[['olw','olwtake','olwMine'],['bty','btytake','btyMine'],['svj','svjtake','svjMine']]){
      const r=of(p).find(r=>r.b===act);if(!r){console.log('note: no',p,'to take');continue}
      await G(`dockAction('${act}','${r.id.slice(p.length+1)}');1`);
      ok(await until(()=>H(`${mine}(${P}).length>0`),20000),'the server gives the pilot '+r.id);
      ok(await until(()=>G(`(()=>{const x=${LIST}.filter(j=>j.id==='${r.id}');return x.length===1&&/★/.test(x[0].title)&&!(x[0].btn&&x[0].btn[0]==='${act}')})()`),20000),'and the board shows it once, as theirs')}
    ok(!errs.length,'no page errors',errs.slice(0,2));
  }catch(e){console.log('FAIL',e.stack,out.slice(-800));fails++}
  try{b&&await b.close()}catch(e){}srv.kill();sig.kill();web.close();fs.rmSync(DATA,{recursive:true,force:true});console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0)})();
