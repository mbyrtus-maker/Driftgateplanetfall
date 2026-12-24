// Corvette jobs on a player's own base's board, for a guest on the real galaxy server (src/persist/2093_basecvj.js; Matt, 24 Dec 2026).
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_basecvj.js     (build first: python3 tools/build.py --persist)
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),SIG=9433,CODE='pfbcj'+Date.now().toString(36),DATA=fs.mkdtempSync('/tmp/pfbcj-');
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
    // the pilot's own Depot stands where they are docked, and they fly a corvette
    const P="S.pilots.owner001";
    console.log('corvette:',await H("runAs('owner001',()=>devCvMe('halcyon',['weapons','intel','mining']))"));
    await H(`(()=>{const P=${P},R=S.stations[P.sector];P.rating=9;P.co=P.co||{};window._own=[P.sector,R.owner];R.owner='player';R.pid='owner001';return 1})()`);
    ok(await until(()=>G("S.player.cls==='corvette'&&dockCtx().owner==='player'"),30000),"docked at the pilot's own base in a corvette");
    const L=JSON.parse(await G("(()=>{const c=dockCtx(),P=S.player;return JSON.stringify({sec:P.sector,rows:jobsList(c,P,[P.cargo],false,false).filter(j=>j.ty==='corv'&&String(j.id).startsWith('cvj:')).map(j=>({id:j.id,by:j.by,t:j.title,b:j.btn&&j.btn[0],w:j.where}))})})()"));
    console.log(L.rows.map(r=>`${r.by} ${r.t} ${r.w}`).join('\n'));
    ok(L.rows.length>=4&&L.rows.every(r=>r.b==='cvjtake'),'its board lists corvette jobs to take',L.rows);
    ok(new Set(L.rows.map(r=>r.by)).size>=3,'from several issuers',L.rows.map(r=>r.by));
    // the same jobs as on the issuing station's own board, and no Troop landing
    const same=JSON.parse(await G("(()=>{const P=S.player,h=P.sector,A=cvJobOffers(dockCtx(),P),bad=[];for(const J of A){const sid=J.id.split(':')[2];P.sector=sid;const B=cvJobOffers({kind:'station',owner:J.f},P);P.sector=h;const K=B.find(x=>x.id===J.id);if(!K||JSON.stringify(K)!==JSON.stringify(J))bad.push(J.id)}return JSON.stringify({bad,sec:P.sector===h,troop:A.some(J=>J.steps.some(s=>s.k==='troop'))})})()"));
    ok(!same.bad.length&&same.sec&&!same.troop,"they are the issuing stations' own jobs",same);
    // on the screen: the Corvette tab, and the button
    await G("dockTab='jobs';jobFilter='corv';jobSel=null;renderDock();1");await sleep(500);
    ok(await G("/Corvette [1-9]/.test($('dBody').textContent)"),'the Corvette type counts them on screen');
    if(process.env.DG_OUT)await g.screenshot({path:path.join(process.env.DG_OUT,'base_corvette_jobs.png')});
    // the server takes one (it has not drawn this board itself), keeps it through a turn of the board, and drops it
    const id=L.rows.find(r=>r.by!=='neutral').id;await G(`netSend({t:'act',act:'cvjtake',arg:${JSON.stringify(id)}});1`);
    ok(await until(async()=>await H(`${P}.cvj&&${P}.cvj.id`)===id&&await G("S.player.cvj&&S.player.cvj.id")===id,15000),'the server gives the pilot the job',[await H(`JSON.stringify(${P}.cvj||null)`),await G('dockErr')]);
    const mine=JSON.parse(await G(`(()=>{const P=S.player,T=S.T;S.T=T+CVJ.slot*2;try{const R=jobsList(dockCtx(),P,[P.cargo],false,false).filter(j=>j.btn&&j.btn[0]==='cvjdrop');return JSON.stringify(R.map(j=>j.id))}finally{S.T=T}})()`));
    ok(mine.length===1&&mine[0]===id,'the job stays on the board, to drop, after the board turns over',mine);
    await G("netSend({t:'act',act:'cvjdrop',arg:''});1");ok(await until(()=>H(`!${P}.cvj`),15000),'and can be dropped there');
    // in another hull they are listed, not taken
    const oth=JSON.parse(await G("(()=>{const P=S.player,c=P.cls;P.cls='interceptor';try{return JSON.stringify(jobsList(dockCtx(),P,[P.cargo],false,false).filter(j=>j.ty==='corv').map(j=>[!!j.btn,!!j.need]))}finally{P.cls=c}})()"));
    ok(oth.length>0&&oth.every(x=>!x[0]&&x[1]),'in another hull they show as needing a corvette',oth);
    ok(!errs.length,'no page errors',errs);
  }catch(e){ok(false,String(e.stack||e))}
  finally{if(b)await b.close();srv.kill('SIGINT');await Promise.race([new Promise(r=>srv.on('exit',r)),sleep(30000)]);sig.kill();web.close();fs.rmSync(DATA,{recursive:true,force:true})}
  console.log(fails?`${fails} FAILED`:'all passed');process.exit(fails?1:0)})();
