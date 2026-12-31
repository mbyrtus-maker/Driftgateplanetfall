// A posted job finds a taker when the freeports are bare, its finds are listed by band, and a rig extracts the gas chosen, for a guest on the real galaxy server
// (src/persist/2150_takers.js, 2153_rigpick.js; Matt, 30 Dec 2026).
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_takers.js     (build first: python3 tools/build.py --persist; SHOTS=dir saves pictures)
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),SIG=9457,CODE='pftkr'+Date.now().toString(36),DATA=fs.mkdtempSync('/tmp/pftkr-');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;const ok=(c,m,i)=>{console.log((c?'PASS ':'FAIL ')+m+(c||i===undefined?'':' · '+JSON.stringify(i)));if(!c)fails++};
const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){try{if(await f())return true}catch(e){}await sleep(400)}return false};
const GASES=['hy','nt','kr','sv','hl'];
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
    const press=async s=>{const x=await g.evaluate(s=>{const b=document.querySelector('#company '+s);if(!b||b.disabled)return false;b.click();return true},s);await sleep(300);return x};
    const txt=()=>g.evaluate(()=>document.getElementById('company').textContent),shot=async n=>{if(process.env.SHOTS){fs.mkdirSync(process.env.SHOTS,{recursive:true});await g.screenshot({path:process.env.SHOTS+'/'+n+'.png'})}};
    // no yard anywhere has Conduit: no hull can be built
    await H(`(()=>{window._pw={};for(const F of FREEPORTS)delete dStore(S.stations[F.sid]).wire;for(const f of FAC_IDS){_pw[f]=S.econ.stock[f].wire;delete S.econ.stock[f].wire}for(const I of indAll())if(I.role==='scout')I.role='fighter';S.ledger0=ledger();return 1})()`);
    // ---- which gas, by the buttons
    await G(`(()=>{const el=document.getElementById('company');el.hidden=false;uxGo('holdings:C:${st.cid}:post');renderCompany();return 1})()`);
    ok(await press('[data-arg^="kgrp:Scouting"]')&&await press('[data-arg="kind:prospect"]'),'Post a job → Scouting → Prospect at a colony');
    const w=await G(`prsWorlds(prsBase('${st.col}')).map(o=>o.sid).find(s=>pfGas(s)&&prsFree(s)>2)`);ok(w&&await press(`[data-arg="w:${w}"]`),'a gas giant is picked');
    ok(await g.evaluate(()=>!document.querySelector('#company [data-arg^="wg:"]')),'with no gas to pick: it finds whatever is there');await press('[data-arg="wn:3"]');
    ok(await press('[data-co="pjpost"]'),'posted');const J1=`pjList().find(j=>j.kind==='prospect'&&j.sid==='${st.col}')`;
    ok(await until(()=>H(`!!${J1}`),20000),'the server has the job');const id=await H(J1+'.id'),job=`pjList().find(j=>j.id===${id})`;
    // ---- nobody can take it: it says so, and does not count down again
    await H(`(()=>{const j=${job};j.claimAt=S.T;pjTick();return 1})()`);ok(await H(`${job}.state==='open'&&${job}.late===1`),'no yard can build a Scout: it waits');
    await G(`(()=>{uxGo('jobs:posted');renderCompany();return 1})()`);
    ok(await until(async()=>/looking for a free pilot/.test(await txt()),20000),'its line says it is looking for a pilot',(await txt()).slice(0,600));ok(!/NaN/.test(await txt()),'no broken time');await shot('late');
    // ---- a power's stores have the parts again: the newcomer buys the ship there
    const r=await J(H,`(()=>{const f=FAC_IDS.find(f=>tkrYards(${job}&&coById(${st.cid}).sid).some(R=>R.owner===f));S.econ.stock[f].wire=_pw[f]||40;const a=ledger(),t0=S.econ.treasury[f];${job}.claimAt=S.T;pjTick();const j=${job},I=indById(j.indPick),b=ledger(),d={};for(const k in b.tot)if(Math.abs(b.tot[k]-a.tot[k])>1e-6)d[k]=b.tot[k]-a.tot[k];
      return JSON.stringify({f,j,cls:I&&I.cls,port:I&&isFreeF(S.stations[I.port]),mat:I&&I.hullMat,wire:S.econ.stock[f].wire,paid:S.econ.treasury[f]-t0,d,cr:b.credits-a.credits})})()`);
    ok(r.j.state==='taken'&&r.cls==='scout'&&r.port&&r.mat.wire>0&&r.paid>0,'a new pilot buys a Scout from the power and takes the job',r);ok(!Object.keys(r.d).length&&Math.abs(r.cr)<.01,'the ledger is exact',r);
    // ---- out of sight, to the end
    const e=await J(H,`(()=>{const L0=prsLeft('${w}').map(s=>s.i);for(let i=0;i<1200&&${job}.state!=='done';i++){for(const k in WORLDS)if((pjRunOf(${job}.run)||{}).sector===k)WORLDS[k].ents.length;S.T+=10.02;strategicTick()}return JSON.stringify({j:${job},n:prSites('${w}').filter(s=>L0.includes(s.i)&&s.rev).length})})()`);
    ok(e.j.state==='done'&&e.n===3&&e.j.paid===e.j.bid,'three wells are found, and it is paid',e);
    // ---- everything found, by band, on the job's own page and in the Prospect panel
    await G(`(()=>{coPk.crews='p:${id}';renderCompany();return 1})()`);
    const bands=JSON.parse(await H(`JSON.stringify(rgpFound('${w}').map(s=>({i:s.i,b:PR.bandN[s.b],g:rgpGases(s)})))`));
    const listed=()=>g.evaluate(()=>{const f=document.querySelector('#company .rgpf');return f?{t:f.textContent,n:f.querySelectorAll('.rgpw').length,x:f.querySelectorAll('[data-co="rigx"]').length}:null});
    ok(await until(async()=>{const l=await listed();return l&&l.n===bands.length&&bands.every(b=>l.t.includes(b.b+' band'))},45000),'the job\'s page lists every well under its band',{l:await listed(),bands});await shot('found');
    // ---- a rig of the pilot's on one of them, told which gas to extract from the Company screen
    const site=bands.find(b=>b.g.length>1),pk=site.g[site.g.length-1],oth=site.g.find(k=>k!==pk);
    const rid=await H(`(()=>{let R;devLedger(()=>{R=prMakeRig('player','${w}',prSites('${w}')[${site.i}]);R.pid='owner001';inv.add(R.silo,'plate',20)});return R.id})()`);
    await until(async()=>(await listed()).x>1,45000);await shot('rig_pick');
    ok(await g.evaluate(a=>{const b=document.querySelector(`#company [data-co="rigx"][data-arg="${a}"]`);b&&b.click();return!!b},`${rid}:${pk}`),'its rig has Extract buttons');
    ok(await until(()=>H(`prRig(${rid}).xg==='${pk}'`),20000),'the server has the choice');
    ok(await until(()=>g.evaluate(a=>{const b=document.querySelector(`#company [data-co="rigx"][data-arg="${a}"]`);return!!b&&/ on/.test(b.className)},`${rid}:${pk}`),20000),'and the screen shows it');
    const pump=k=>J(H,`(()=>{const R=prRig(${rid}),s=prSiteOf(R),a=ledger(),q={...R.silo},m={...s.m};for(let i=0;i<100;i++)prRigWork(R);const b=ledger(),d={},u={};for(const k in b.tot)if(Math.abs(b.tot[k]-a.tot[k])>1e-6)d[k]=b.tot[k]-a.tot[k];for(const k of GASES)u[k]=(R.silo[k]||0)-(q[k]||0);return JSON.stringify({d,u,st:R.st,xg:R.xg,m:[m,s.m]})})()`);
    let u=await pump();ok(u.u[pk]>=48&&GASES.every(k=>k===pk||!u.u[k]),`100 ticks bring up only ${pk}, at the full rate`,u);ok(!Object.keys(u.d).length,'the ledger is exact',u.d);
    await H(`(()=>{const R=prRig(${rid}),s=prSiteOf(R);devLedger(()=>{s.m['${pk}']=5;R.silo={plate:20}});return 1})()`);u=await pump();ok(u.u[pk]<=5&&u.u[oth]>30&&!u.xg&&!Object.keys(u.d).length,'when that gas runs out it goes back to every gas',u);
    // ---- somebody else can't, and a gas the well lacks is refused
    const act=(k,a)=>H(`runAs('${'${k}'}',()=>{dockErr='';dockAction('rigx','${'${a}'}');return dockErr})`.replace('${k}',k).replace('${a}',a));
    const no=GASES.find(k=>!site.g.includes(k));ok(/has no/.test(await act('owner001',rid+':'+no)),'a gas the well lacks is refused');ok(/yours/.test(await H(`(()=>{const P=S.player;dockErr='';dockAction('rigx','${rid}:${oth}');return dockErr})()`)),'and another pilot');
    // ---- the rig's own dock, and a Build a rig job
    ok(await H(`(()=>{const R=prRig(${rid});devLedger(()=>{prSiteOf(R).m['${pk}']=500});return runAs('owner001',()=>/data-arg="${rid}:${oth}"/.test(prRigHtml({rig:R,rigMine:true},S.player)))})()`),'the rig\'s own screen has them too');
    await H(`(()=>{devLedger(()=>{const c=coById(${st.cid});inv.add(c.store,'rigkit',1)});return 1})()`);
    await G(`(()=>{uxGo('holdings:C:${st.cid}:post');renderCompany();return 1})()`);await until(()=>G(`(coById(${st.cid}).store.rigkit||0)>0`),30000);await press('[data-arg^="kgrp:Industry"]');await press('[data-arg="kind:rig"]');
    
    // (a power may have set up a rig of its own on one of them by now)
    const rg=JSON.parse(await H(`JSON.stringify(prSites('${w}').map(s=>{const R=s.rig&&prRig(s.rig);return s.rig?(R?R.owner:String(s.rig)):0}))`));if(rg.some(x=>x&&x!=='player'))console.log('  (others hold: '+rg.join(',')+')');const free=bands.filter(b=>!rg[b.i]);ok(await g.evaluate(([w,L])=>L.every(i=>document.querySelector(`#company [data-arg="pt:${w}~${i}"]`)),[w,free.map(b=>b.i)]),'Build a rig offers every well found, not one a world',await g.evaluate(()=>document.querySelector('#company').textContent.slice(-900)));
    const f0=free[0];await press(`[data-arg="pt:${w}~${f0.i}"]`);ok(await press(`[data-arg="px:${f0.g[0]}"]`),'and which gas to extract');await shot('build_rig');await press('[data-co="pjpost"]');
    ok(await until(()=>H(`pjList().some(j=>j.kind==='rig'&&j.item==='${w}~${f0.i}'&&j.xg==='${f0.g[0]}')`),20000),'the job carries the gas');
    // ---- one job for one deposit, and an idle pilot changes trade in a full galaxy (2165_jobtwice.js, 2150_takers.js)
    ok(await until(()=>g.evaluate(a=>!document.querySelector(`#company [data-arg="pt:${a}"]`),`${w}~${f0.i}`),20000),'the same well is not offered twice');
    const tw=await J(H,`(()=>{const P=${P},c=coById(${st.cid}),k='${st.col}',out={};out.again=ccWith(()=>coRun(()=>pjPost(P,[k,'rig','${w}~${f0.i}',1,'medium','',''].join(':'))));
      const j=pjList().find(j=>j.kind==='rig'&&j.item==='${w}~${f0.i}'&&j.state!=='done'),j2={...j,id:S.nextId++,state:'open',indPick:null,by:null,who:null,claimAt:S.T+500};pjList().push(j2);const c0=P.credits;pjTick();out.dup=j2.state+' '+j2.msg;out.fee=c0-P.credits;out.first=j.state;
      devLedger(()=>{for(const I of indAll().filter(I=>I.role!=='fighter'&&I.st==='dock'))indRetire(I);while(indAll().filter(indAlive).length<IND.max){for(const F of FREEPORTS)for(const k of ['plate','wire','coil'])dStore(S.stations[F.sid])[k]=60;S.econ.treasury.neutral+=9000;if(!indNew(FREEPORTS.find(F=>isFreeF(S.stations[F.sid])).sid,'fighter'))break}for(const F of FREEPORTS)delete dStore(S.stations[F.sid]).wire});for(const I of indAll())if(I.st==='dock')I.idleT=S.T-9000;
      out.full=indAll().filter(indAlive).length>=IND.max;out.miners=indAll().filter(I=>I.role==='miner'&&I.st==='dock').length;const a=ledger();out.post=ccWith(()=>coRun(()=>pjPost(P,'${st.sid}:mine:fe:20:medium')));const m=pjList().filter(j=>j.kind==='mine').pop();m.claimAt=S.T;pjTick();const b=ledger(),d={},I=indById(m.indPick);for(const k in b.tot)if(Math.abs(b.tot[k]-a.tot[k])>1e-6)d[k]=b.tot[k]-a.tot[k];
      out.mine=[m.state,I&&I.role,I&&I.cls,I&&I.hullMat];out.n=indAll().filter(indAlive).length;out.d=d;out.cr=b.credits-a.credits;return JSON.stringify(out)})()`);
    ok(!/^✓/.test(tw.again),'nor accepted twice',tw);ok(/^done withdrawn/.test(tw.dup)&&!tw.fee&&tw.first!=='done','a second job already posted for it is withdrawn, no fee',tw);
    ok(tw.full&&!tw.miners&&tw.mine[0]==='taken'&&tw.mine[1]==='miner'&&tw.mine[2]==='skiff','with every place taken, an idle fighter changes trade and takes a mining job',tw);ok(!Object.keys(tw.d).length&&Math.abs(tw.cr)<.01,'the ledger is exact',tw);
    ok(!errs.length,'no page errors',errs.slice(0,2));
  }catch(e){console.log('FAIL',e.stack,out.slice(-800));fails++}
  try{b&&await b.close()}catch(e){}srv.kill();sig.kill();web.close();fs.rmSync(DATA,{recursive:true,force:true});console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0)})();
