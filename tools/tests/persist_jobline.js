// Each posted job shows its own progress, with several under way at once, for a guest on the real galaxy server (src/persist/1043_pjlive.js;
// Matt, 30 Dec 2026: "confusing and conflicting text").
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_jobline.js     (build first: python3 tools/build.py --persist; SHOTS=dir saves pictures)
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),SIG=9463,CODE='pfjln'+Date.now().toString(36),DATA=fs.mkdtempSync('/tmp/pfjln-');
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
    const P="S.pilots.owner001",J=async(f,c)=>JSON.parse(await f(c));
    // the pilot's company (treasury open) owns the base it is docked at, and a colony
    const st=await J(H,`(()=>{const P=${P},R=S.stations[P.sector];coDefault(P);devLedger(()=>{P.credits+=200000;P.co.fund=1;S.econ.treasury[P.co.w]=100000});R.kind='depot';R.owner='player';R.pid='owner001';R.name='Test Base';
      const c=(S.cols||[]).find(c=>c.sid!==P.sector&&!broodHeld(c.sid));if(c){c.owner='player';c.pid='owner001'}S.ledger0=ledger();
      return JSON.stringify({sid:R.sid,col:c&&ccKey(c),cid:c&&c.id,funded:coFunded(P)})})()`);
    ok(await until(()=>G(`S.stations['${st.sid}'].owner==='player'&&uxCols(S.player).length>0`),40000),'the pilot has a base and a colony',st);
    // ---- several jobs of different kinds, all under way at once
    const ids=await J(H,`(()=>{const P=${P};devLedger(()=>{for(const f of FREEPORTS){const s=dStore(S.stations[f.sid]);for(const k of['plate','wire','coil','frame'])s[k]=(s[k]||0)+300}});
      const w=prsWorlds(S.stations['${st.sid}'])[0].sid,rc=PAK.recon.opts(S.stations['${st.sid}'],P)[0].t,n0=S.nextId;
      const say=['${st.sid}:prospect:'+w+':2:fast','${st.sid}:supply:plate:5:fast','${st.sid}:guard:x:1:fast','${st.sid}:mine:ore:20:fast','${st.sid}:recon:'+rc+':1:fast'].map(a=>runAs('owner001',()=>pjPost(P,a)));
      for(let i=0;i<60&&pjList().some(j=>j.state==='open');i++){S.T+=10.02;strategicTick()}return JSON.stringify({say,L:pjList().filter(j=>j.pid==='owner001').map(j=>[j.id,j.kind,j.state,j.who])})})()`);
    const up=ids.L.filter(x=>x[2]==='taken');ok(up.length>=4,'four or more jobs are under way at once',ids);
    ok(up.every(x=>/, an independent$/.test(x[3]))&&new Set(up.map(x=>x[3])).size===up.length,'each by an independent of its own',ids);
    await G(`(()=>{const el=document.getElementById('company');el.hidden=false;uxGo('jobs:posted');renderCompany();return 1})()`);
    ok(await until(()=>G(`pjList().filter(j=>j.state==='taken').length>=${up.length}`),30000),'they reach the pilot\'s screen');
    const pages=JSON.parse(await G(`(()=>{const o=[];for(const j of pjList().filter(j=>j.pid==='owner001'&&j.state==='taken')){coPk.crews='p:'+j.id;renderCompany();const el=document.getElementById('company'),row=el.querySelector('[data-arg="crews:p:'+j.id+'"]');o.push({id:j.id,k:j.kind,who:j.who,line:pjRunLine(j)||j.line||'under way',title:pjTitle(j),page:el.querySelector('.codet').textContent,row:row&&row.textContent,due:j.due})}return JSON.stringify(o)})()`));
    ok(new Set(pages.map(x=>x.line)).size>=3,'their progress lines differ',pages.map(x=>[x.k,x.line]));
    for(const x of pages){const others=pages.filter(y=>y.line!==x.line&&!x.line.includes(y.line)).map(y=>y.line);
      ok(x.page.includes(x.title)&&x.page.includes(`${x.who} on it · ${x.line}`)&&!others.some(l=>x.page.includes(l)),`${x.k}: its page has its own title, taker and progress`,x);
      ok(x.row&&x.row.includes(x.title)&&x.row.includes(x.line),`${x.k}: so does its row in the list`,x)}
    ok(pages.every(x=>x.due>=1e11),'the jobs themselves are untouched');
    if(process.env.SHOTS){fs.mkdirSync(process.env.SHOTS,{recursive:true});await g.screenshot({path:process.env.SHOTS+'/joblines.png'})}
    ok(!errs.length,'no page errors',errs.slice(0,2));
  }catch(e){console.log('FAIL',e.stack,out.slice(-800));fails++}
  try{b&&await b.close()}catch(e){}srv.kill();sig.kill();web.close();fs.rmSync(DATA,{recursive:true,force:true});console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0)})();
