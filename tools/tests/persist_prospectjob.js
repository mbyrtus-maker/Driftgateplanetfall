// Post a job: Prospect, from a base and a colony, for a guest on the real galaxy server (src/persist/2133_prospectjob.js; Matt, 30 Dec 2026):
// posted through the screen, taken by an independent in a real Scout, flown out of sight and in view, paid from the treasury; ledger exact.
//   NODE_PATH=<playwright's node_modules> node tools/tests/persist_prospectjob.js     (build first: python3 tools/build.py --persist; SHOTS=dir saves pictures)
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),SIG=9451,CODE='pfprs'+Date.now().toString(36),DATA=fs.mkdtempSync('/tmp/pfprs-');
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
    // ---- the panel, through its own buttons
    await G(`(()=>{const el=document.getElementById('company');el.hidden=false;uxGo('holdings:D:${st.sid}:post');renderCompany();return 1})()`);
    const press=async s=>{const x=await g.evaluate(s=>{const b=document.querySelector('#company '+s);if(!b||b.disabled)return false;b.click();return true},s);await sleep(300);return x};
    ok(await press('[data-arg^="kgrp:Scouting"]')&&await press('[data-arg="kind:prospect"]'),'Post a job has a Prospect button');
    const pan=()=>g.evaluate(()=>{const q=s=>[...document.querySelectorAll('#company '+s)];const b=q('[data-act="pjpost"],[data-co="pjpost"]')[0];return{w:q('[data-arg^="w:"]').map(b=>b.dataset.arg.slice(2)),n:q('[data-arg^="wn:"]').length,item:q('[data-arg^="item:"]').length,am:q('[data-arg^="n:"]').length,post:b&&b.dataset.arg,off:b&&b.disabled,txt:b&&b.textContent}});
    let p=await pan();ok(p.w.length>1&&p.n>=1&&!p.item&&!p.am&&p.post&&!p.off,'it offers worlds and a number to find, no goods',p);
    const solid=await G(`${JSON.stringify(p.w)}.find(s=>pfSolid(s)&&prsFree(s)>2)`);ok(await press(`[data-arg="w:${solid}"]`)&&await press('[data-arg="wn:2"]'),'picks a world and two deposits');
    if(process.env.SHOTS){fs.mkdirSync(process.env.SHOTS,{recursive:true});await g.screenshot({path:process.env.SHOTS+'/post_prospect.png'})}
    p=await pan();ok(new RegExp(`:prospect:${solid}:2:`).test(p.post),'the button posts just that',p);
    await press('[data-arg="'+p.post+'"]');
    ok(await until(()=>H(`pjList().some(j=>j.kind==='prospect'&&j.item==='${solid}'&&j.n===2&&j.pid==='owner001')`),20000),'the server has the job');
    const show=async f=>G(`(()=>{coPk.crews='${f}';return 1})()`);await show('post');
    ok(await until(()=>G(`pjList().some(j=>j.kind==='prospect')&&/Find 2 deposits on /.test(document.getElementById('company').textContent)`),20000),'and it shows on the pilot\'s screen');
    ok(await G(`(()=>{coPk.crews='post';pjForm.kind='prospect';pjForm.sid='${st.sid}';const h=jbDetail(S.player,myDepots(S.player),[],[]);return /data-arg="w:/.test(h)&&/pjpost" data-arg="${st.sid}:prospect:/.test(h)&&!/n:10"/.test(h)})()`),'Company → Jobs has the same panel');
    // ---- out of sight: a real independent Scout, step by step as the server runs it
    const RUN=(id,stop,max)=>`(()=>{const o=[];for(let i=0;i<${max};i++){const j0=pjList().find(j=>j.id===${id});for(const k in WORLDS){const w=WORLDS[k];if(j0&&j0.run&&(pjRunOf(j0.run)||{}).sector===k||!w.ents.some(e=>e.indId&&e.alive))continue;inW(w,()=>{const T=S.T;for(let k=0;k<50;k++)worldUpdate(.2);S.T=T})}S.T+=10.02;strategicTick();const j=pjList().find(j=>j.id===${id}),r=pjRunOf(j.run);if(r&&!o.length){const I=r.ind!=null?indById(r.ind):null;o.push({cls:r.cls,role:I&&I.role,mat:I&&Object.keys(I.hullMat||{}).length,to:r.path[r.path.length-1]})}if(${stop})break}const j=pjList().find(j=>j.id===${id}),r=pjRunOf(j.run);return JSON.stringify({o,j,r})})()`;
    const id=await H(`pjList().find(j=>j.kind==='prospect').id`);
    const b0=await J(H,`JSON.stringify({left:prsLeft('${solid}').length,tr:S.econ.treasury[${P}.co.w],svd:(${P}.svd||[]).length})`);
    // the guest's own system is open: keep the scout's worlds closed for this one unless it is that system
    let r=await J(H,RUN(id,"j.state==='done'",1200));
    ok(r.o[0]&&r.o[0].cls==='scout'&&r.o[0].role==='scout'&&r.o[0].mat>0&&r.o[0].to===solid,'an independent in a yard-built Scout takes it and heads for the world',r);
    ok(r.j.state==='done'&&/2|,/.test(r.j.msg)&&/found on/.test(r.j.msg),'the job is done',r.j);
    let a=await J(H,`JSON.stringify({left:prsLeft('${solid}').length,tr:S.econ.treasury[${P}.co.w],svd:(${P}.svd||[]).length,rig:prSites('${solid}').filter(s=>rgdFound(s)&&s.kn.player).length})`);
    ok(b0.left-a.left===2&&a.rig>=2,'two more deposits are found, ready for a Rig Kit',{b0,a});ok(a.svd===b0.svd,'not as the pilot\'s own survey data');ok(r.j.paid===r.j.bid,'the whole fee is paid',r.j);
    ok(await until(()=>G(`prSites('${solid}').filter(s=>s.rev).length>=2`),40000),'the pilot\'s own map knows them');
    // ---- a colony posts one too, for gas, through its own panel
    const gas=await G(`(()=>{pjForm.kind='prospect';const c=uxCols(S.player)[0],h=ccPostHtml(S.player,c);const w=[...h.matchAll(/data-arg="w:(\\w+)"/g)].map(m=>m[1]);const g=w.find(pfGas)||w[0];pjForm.w=g;pjForm.wn=1;const h2=ccPostHtml(S.player,c),m=h2.match(/pjpost" data-arg="([^"]+)"( disabled)?/);window._cp=m;window._ch=h2;return JSON.stringify({g,arg:m&&m[1],off:m&&m[2],on:(h2.match(/class="on"[^>]*data-arg="kind:\\w+"/g)||[]).length})})()`);
    const cg=JSON.parse(gas);ok(cg.arg===`${st.col}:prospect:${cg.g}:1:${cg.arg&&cg.arg.split(':')[4]}`&&!cg.off&&cg.on===1,'the colony panel has Prospect',cg);
    await G(`coClick('pjpost','${cg.arg}');1`);ok(await until(()=>H(`pjList().some(j=>j.kind==='prospect'&&j.sid==='${st.col}')`),20000),'the server has the colony\'s job');
    const id2=await H(`pjList().find(j=>j.sid==='${st.col}').id`);
    // ---- in view: its system is open when the scout gets there, and the ship flies down and finds it
    r=await J(H,RUN(id2,`r&&(r.sector==='${cg.g}'||j.state==='done')`,1200));ok(r.r&&r.r.sector===cg.g,'its scout reaches the system',r);
    const lv=await J(H,`(()=>{const g='${cg.g}',w=WORLDS[g]||openWorld(g);let down=0,min=1e9,k=0;const j=pjList().find(j=>j.id===${id2});inW(w,()=>{for(;k<9000&&j.state!=='done';k++){S.T+=.1;worldUpdate(.1);if(k%100===99){const q=pjRunOf(j.run);if(q){prsTick()}}const e=w.ents.find(e=>e.pjRun===j.run);if(e&&pfIn(e)){down=1;min=Math.min(min,pfAgl(e))}}});return JSON.stringify({k,down,min,j,seen:w.ents.filter(e=>e.cls==='scout').length,r:pjRunOf(j.run)})})()`);
    ok(lv.down===1&&lv.j.state==='done'&&/found on/.test(lv.j.msg),'the ship itself goes down through the gate and finds it',lv);
    // ---- refusals
    const ref=async a=>H(`(()=>{const P=${P};return runAs('owner001',()=>pjPost(P,'${st.sid}:prospect:${'${a}'}'))})()`.replace('${a}',a));
    ok(/Pick a world/.test(await ref('plate:1:medium')),'a world is needed');
    await H(`(()=>{for(const s of prSites('${solid}'))s.rev=1;return 1})()`);ok(/Nothing is left/.test(await ref(solid+':1:medium')),'a world with nothing left is refused');
    // ---- shot down on the way: no fee, nothing found
    const w3=await H(`prsWorlds(S.stations['${st.sid}'])[0].sid`);ok(/^✓/.test(await ref(w3+':1:fast')),'one more');const id3=await H('pjList()[pjList().length-1].id');
    r=await J(H,RUN(id3,'r',600));const kd=await J(H,`(()=>{const j=pjList().find(j=>j.id===${id3}),q=pjRunOf(j.run),n=prsLeft('${w3}').length,w=WORLDS[q.sector]||openWorld(q.sector);inW(w,()=>{prsTick();const e=w.ents.find(e=>e.pjRun===q.id);if(e)killShip(e);for(let k=0;k<100;k++){S.T+=.1;worldUpdate(.1)}});return JSON.stringify({j,same:n===prsLeft('${w3}').length})})()`);
    ok(kd.j.state==='done'&&/shot down/.test(kd.j.msg)&&!kd.j.paid&&kd.same,'shot down: failed, unpaid, nothing found',kd);
    const L=await J(H,`(()=>{const l=ledger(),d={};for(const k in l.tot)if(Math.abs(l.tot[k]-(S.ledger0.tot[k]||0))>1e-6)d[k]=l.tot[k]-(S.ledger0.tot[k]||0);return JSON.stringify({d,cr:l.credits-S.ledger0.credits})})()`);
    ok(!Object.keys(L.d).length&&Math.abs(L.cr)<.01,'the ledger is exact',L);
    if(process.env.SHOTS){await G(`(()=>{pjForm.kind='prospect';uxGo('holdings:C:${st.cid}:post');renderCompany();return 1})()`);await sleep(800);await g.screenshot({path:process.env.SHOTS+'/post_prospect_colony.png'})}
    ok(!errs.length,'no page errors',errs.slice(0,2));
  }catch(e){console.log('FAIL',e.stack,out.slice(-800));fails++}
  try{b&&await b.close()}catch(e){}srv.kill();sig.kill();web.close();fs.rmSync(DATA,{recursive:true,force:true});console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0)})();
