// Graphics overhaul phase 5 (Matt, 14 Dec 2026; src/persist/1679_gfxrooms.js): interiors and on foot, on a guest's screen on
// the galaxy server. A guest docked at its home station walks its rooms (tavern, concourse, hangar and more), then a corvette's
// bridge, a wreck walk and a colony street where they can be reached. Each view is shot at Low (as before) and High, one at
// Medium. Checked: the room materials and lights draw on Medium and High with no GL error; Low draws none of them; the
// server's own page never does.
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_rooms.js [CHROME]   (shots to $DG_OUT, default /tmp)
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),CHROME=process.argv[2]||'',SIG=9427,CODE='pftest'+Date.now().toString(36);
const DATA=fs.mkdtempSync('/tmp/pfsrv-');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
function serve(){return new Promise(res=>{const s=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);const f=path.join(ROOT,path.normalize(p));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});fs.createReadStream(f).pipe(r)});
  s.listen(0,'127.0.0.1',()=>res(s))})}
let out='',srv=null;
function startServer(){out='';const a=['server.js','--galaxy',CODE,'--game','test-local','--data',DATA,'--sig',`ws://127.0.0.1:${SIG}/`,'--mqtt','ws://127.0.0.1:9/','--ice','none'];
  if(CHROME)a.push('--chrome',CHROME);const p=spawn(process.execPath,a,{cwd:path.join(ROOT,'server'),env:Object.assign({},process.env,{DG_ADMIN_STDIN:'1',DG_TEST_EVAL:'1'})});
  p.stdout.on('data',d=>{out+=d;for(const l of String(d).split('\n'))if(l.trim()&&!/page error/.test(l)&&!/^EVAL/.test(l))console.log('  srv| '+l.slice(0,300))});p.stderr.on('data',d=>out+=d);return p}
async function stopServer(){srv.kill('SIGINT');await new Promise(r=>srv.on('exit',r))}
const admin=line=>srv.stdin.write(line+'\n');
async function waitFor(re,ms){const t=Date.now();while(Date.now()-t<ms){if(re.test(out))return true;await sleep(500)}return false}
async function until(fn,ms){const t=Date.now();while(Date.now()-t<ms){try{if(await fn())return true}catch(e){}await sleep(500)}return false}
let b,port;
const FAC=process.env.DG_FAC||'halcyon';
async function guest(name,pid,opt={}){const ctx=opt.ctx||await b.newContext();const g=await ctx.newPage();g.on('pageerror',e=>console.log('  guest page error: '+String(e).slice(0,300)));
  g.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){const t=m.text();if(!/Failed to load resource|GPU stall|WebSocket|ERR_CONNECTION/.test(t))console.log('  guest '+m.type()+': '+t.slice(0,400))}});
  await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=${name}&pid=${pid}&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
  await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  if(opt.port)await g.evaluate(c=>__dg.ev(c),`(()=>{selFac='${FAC}';auInit();auApply();MP.autoLaunch={fac:'${FAC}',cls:'interceptor',port:'${opt.port}'};mpJoin();return 1})()`);
  else await g.evaluate(`selFac='${FAC}';document.getElementById('bLaunch').click()`);return g}
const gev=(g,c)=>g.evaluate(c=>__dg.ev(c),c);
async function sev(code){const n0=out.length;admin('eval '+code.replace(/\n/g,' '));const t=Date.now();while(Date.now()-t<20000){const m=/EVAL ([^\n]*)/.exec(out.slice(n0));if(m)return m[1];await sleep(300)}return null}
const PID='guest0001';
const SETUP=String.raw`(()=>{if(window.__luW)return 1;window.__luW=1;
  const s=document.createElement('style');s.textContent='*{visibility:hidden!important} #gl{visibility:visible!important}';document.head.appendChild(s);
  const o=draw3D;draw3D=function(){const r=o.apply(this,arguments);window.__fr=(window.__fr||0)+1;if(window.__grab){window.__grab=0;window.__shot=glc.toDataURL('image/png')}return r};
  try{htLock=function(){}}catch(e){}
  return 1})()`;
// a place to stand in a room: [room, fx, fz, yaw, pitch] with fx, fz fractions of the room's box
const at=(room,fx,fz,yaw,pitch)=>`(()=>{const H=LR;if(!H||!H.Pl||!H.Pl.rooms)return 0;const R=H.Pl.rooms['${room}'];if(!R)return 0;H.x=R.x0+(R.x1-R.x0)*${fx};H.z=R.z0+(R.z1-R.z0)*${fz};H.y=R.y||0;H.yaw=${yaw};H.pitch=${pitch||0};H.room='${room}';H.vx=H.vz=0;IW_PPL.tfix=2.2;return 1})()`;
let A;const shots=[];const OUTD=process.env.DG_OUT||'/tmp';
async function shoot(name,qs){for(const q of qs||['low','high']){await gev(A,`(()=>{rgxSetQ('${q}');window.__fr0=window.__fr||0;return 1})()`);await sleep(1200);
  // the room is rebuilt on a change between Low and the others: wait for the new mesh, then three more frames
  await until(()=>gev(A,`(!LR||!!(LR.rm&&(!!LR.rm._rr)===${q!=='low'}))&&(window.__fr||0)>=window.__fr0+2`),30000);await gev(A,'(()=>{window.__fr0=window.__fr||0;return 1})()');await until(()=>gev(A,'(window.__fr||0)>=window.__fr0+3'),30000);
  const f=path.join(OUTD,`rooms_${name}_${q}.png`);await gev(A,'(()=>{window.__shot=null;window.__grab=1;return 1})()');
  await until(()=>gev(A,'!!window.__shot'),10000);const d=await gev(A,'window.__shot');fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));shots.push(f)}}
const ONLY=(process.env.VIEWS||'').split(',').filter(Boolean),want=v=>!ONLY.length||ONLY.includes(v);
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const ctx=await b.newContext({viewport:{width:1280,height:760},deviceScaleFactor:1});
  A=await guest('Roompilot',PID,{ctx});ok(await waitFor(/Pilots online: .*Roompilot/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  ok(await until(()=>gev(A,'RART.ok'),30000),'the art pack is in');
  await gev(A,SETUP);
  // ---- the station on foot
  await gev(A,`(()=>{openDock('home');dockClick('depotwalk','');return 1})()`);
  ok(await until(()=>gev(A,'!!(LR&&LR.Pl&&LR.Pl.rooms)'),30000),'the guest walks its station');await sleep(2500);
  console.log('  rooms:',await gev(A,`Object.keys(LR.Pl.rooms).map(k=>{const R=LR.Pl.rooms[k];return k+'['+[R.x0,R.x1,R.z0,R.z1,R.y||0,R.h].map(v=>Math.round(v*10)/10).join(',')+(R.sky?',sky':'')+']'}).join(' ')+' | site '+(LR.site&&LR.site.def&&LR.site.def.id)+' | style '+JSON.stringify(LR.Pl.S&&{n:LR.Pl.S.name||LR.Pl.S.id,wall:LR.Pl.S.wall,l:LR.Pl.S.lightC})`));
  if(process.env.EXPLORE){for(const r of(await gev(A,'Object.keys(LR.Pl.rooms).join(",")')).split(',')){await gev(A,at(r,.82,.82,3.55,-.08));await shoot('x_'+r,['high'])}}
  else{
    if(want('tavern')){ok(await gev(A,at('tavern',.85,.85,3.55,-.1)),'tavern');await shoot('tavern',['low','medium','high'])}
    if(want('conc')){await gev(A,at('conc',.2,.8,2.75,-.03));await shoot('conc')}
    for(const[r,fx,fz,yaw,pt]of[['market',.85,.85,3.55,-.08],['office',.85,.85,3.55,-.08],['bed',.85,.85,3.55,-.08],['cc',.85,.85,3.55,-.08],['spine',.9,.5,-1.57,0],['craft',.85,.85,3.55,-.08]])if(want(r)&&await gev(A,at(r,fx,fz,yaw,pt)))await shoot(r);
    if(want('hangar')){await gev(A,`(()=>{const H=LR;H.x=6;H.z=-14;H.y=0;H.yaw=Math.PI+.4;H.pitch=0;H.room='hangar';return 1})()`);await shoot('hangar')}
  }
  const look=async tag=>{const r=JSON.parse(await gev(A,'JSON.stringify({q:RGX.q,err:RRM.err,cnt:RRM.cnt,th:RRM.th,gl:G.getError(),wkp:{ready:WKP.ready,err:WKP.err,gl:!!WKP.gl},rr:LR&&LR.rm&&LR.rm._rr?{glow:LR.rm._rr.glow.length,tags:LR.rm._rr.tags}:null,u:!!PM.u.uRx})'));console.log('  '+tag+':',JSON.stringify(r));return r};
  const st=await look('station');
  if(!ONLY.length||ONLY.includes('tavern')){
    ok(st.u&&st.cnt.mat>10&&st.rr&&st.rr.tags,'the station\'s rooms draw with the room materials on Medium and High (floors, walls and ceilings marked as the room is built)');
    ok(st.cnt.lit>10&&st.rr.glow>20,'the room\'s lamps light it per pixel ('+st.rr.glow+' lamps in the plan)');
    ok(st.wkp.ready&&st.wkp.gl&&st.wkp.err===0&&st.cnt.ppl>10,'the walk\'s people draw as skinned bodies again, lit by the same lamps');
    ok(!st.err&&st.gl===0,'no error in the new pass, no WebGL error');
    await gev(A,`(()=>{rgxSetQ('low');return 1})()`);await sleep(2500);const n0=await gev(A,'RRM.cnt.mat+RRM.cnt.lit+RRM.cnt.ppl+RRM.cnt.br+RRM.cnt.ht');await sleep(2500);
    ok(await gev(A,'RRM.cnt.mat+RRM.cnt.lit+RRM.cnt.ppl+RRM.cnt.br+RRM.cnt.ht')===n0&&await gev(A,'!!(LR&&LR.rm&&!LR.rm._rr)'),'Low draws none of it, and the room is rebuilt as it was (no marks, the full bake)');
    ok((await gev(A,'WKLOOK.tx[0]'))===1,'the walk look\'s own plates are back on Low');
    await gev(A,`(()=>{rgxSetQ('high');return 1})()`);await sleep(1500);
    ok((await sev('RGX.q+" "+RRM.cnt.mat+" "+RRM.cnt.lit+" "+!!PM.u.uRx'))==='low 0 0 false','the server\'s own page runs Low, with the mesh shader as it was')}
  await gev(A,`(()=>{try{lrLeave(true)}catch(e){}return 1})()`);await sleep(800);
  // ---- a corvette's bridge, in flight
  if(want('bridge')){
    console.log('  corvette:',await sev(`(()=>{let r;runAs('${PID}',()=>{r=devCvMe('halcyon',['weapons','cargo','hangar'])});return String(r).slice(0,60)+' '+S.pilots.${PID}.cls})()`));
    ok(await until(()=>gev(A,"S.player.cls==='corvette'"),20000),'the guest flies a corvette');
    await gev(A,'(()=>{dockTab="home";undock();return 1})()');await sleep(4000);
    console.log('  bridge:',await gev(A,`(()=>{const m=cvBrEnter();return JSON.stringify({m,br:!!W.cvBr})})()`));await sleep(1500);
    if(await gev(A,'!!W.cvBr')){await gev(A,`(()=>{const B=W.cvBr;B.x=0;B.z=-1.5;B.yaw=0;B.pitch=-.12;return 1})()`);await shoot('bridge');
      await gev(A,`(()=>{const B=W.cvBr;B.x=0;B.z=3;B.yaw=Math.PI;B.pitch=-.1;return 1})()`);await shoot('bridge_aft');
      // since the bridges' own pass (1697_gfxbridges.js) the corvette's rooms are drawn by it, with phase 5's plates on the shell
      ok((await gev(A,'RRM.cnt.br+(typeof BGX!=="undefined"?BGX.cnt.cv:0)'))>0,'the corvette\'s bridge draws with the ship\'s deck and bulkheads on High');
      await gev(A,`(()=>{try{cvBrLeave()}catch(e){W.cvBr=null}return 1})()`)}
    else ok(false,'the guest stands on its bridge')}
  // ---- a wreck, on foot
  if(want('wreck')){
    await gev(A,'(()=>{if(S.player.docked){dockTab="home";undock()}return 1})()');await sleep(3000);
    let w=null;for(let k=0;k<4&&!w;k++){const r=await sev(`(pid=>{let w=null,why='';try{runAs(pid,()=>{let t,e;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{});e=W.ents.find(x=>x.alive&&x.tok===t);if(e){e.load=e.load||{};e.load.fe=(e.load.fe||0)+80}});if(!e){why='no live destroyer in '+W.sid;S.frigates=S.frigates.filter(x=>x!==t);return}w=makeWreck(e);if(!w)why='no wreck made';e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)})}catch(e){why=String(e.message)}S.ledger0=ledger();return JSON.stringify(w?{id:w.id,x:w.x,y:w.y,z:w.z,R:w.R}:{why,docked:S.pilots[pid].docked||0})})('${PID}')`);
      try{w=JSON.parse(r)}catch(e){w=null}if(w&&w.id===undefined){console.log('  wreck not made:',JSON.stringify(w));w=null;await sleep(4000)}}
    ok(!!w,'a destroyer\'s wreck beside the guest');if(!w){console.log('  shots:',shots.join(' '));await b.close();await stopServer();sig.kill();web.close();process.exit(1)}
    console.log('  wreck:',JSON.stringify(w));await sleep(3000);
    await gev(A,`(()=>{const p=W.player;p.x=${w.x}+${w.R}+60;p.y=${w.y};p.z=${w.z};p.vx=p.vy=p.vz=0;return 1})()`);await sleep(1500);
    await gev(A,'(()=>{asbKey();return 1})()');
    ok(await until(()=>gev(A,'!!(LR&&LR.Pl&&LR.Pl.rl&&LR.Pl.rl.length)'),30000),'the guest goes aboard the wreck on foot');await sleep(2500);
    console.log('  wreck rooms:',await gev(A,`LR.Pl.rl.map(R=>R.id+'['+[R.x0,R.x1,R.z0,R.z1,R.y||0,R.h].map(v=>Math.round(v*10)/10).join(',')+']').join(' ')+' ruin '+(LR.Pl.wk&&LR.Pl.wk.ruin)+' style '+LR.Pl.S.key`));
    const ids=(await gev(A,'LR.Pl.rl.map(R=>R.id).join(",")')).split(',');
    for(const[i,r]of ids.slice(0,3).entries()){await gev(A,at(r,.8,.8,3.55,-.08));await shoot('wreck'+i)}
    const wr=await look('wreck');ok(wr.th==='wreck'&&!wr.err&&wr.gl===0,'the wreck takes the scorched plating, no error');
    await gev(A,`(()=>{try{lrLeave(true)}catch(e){}return 1})()`);await sleep(1500)}
  // ---- a colony: the hotel room, then the street
  if(want('colony')){
    // a second guest, whose home port has a colony in its system
    const PID2='guest0002';A=await guest('Streetpilot',PID2,{ctx:await b.newContext({viewport:{width:1280,height:760},deviceScaleFactor:1}),port:'hp'});ok(await waitFor(/Pilots online: .*Streetpilot/,90000),'a second guest joins at Hollow Point');
    ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)&&RART.ok'),60000),'docked, the art pack in');await gev(A,SETUP);
    const c=JSON.parse(await sev(`(()=>{const P=S.pilots.${PID2};let c=(S.cols||[]).find(c=>c.sid===P.sector)||(S.cols||[])[0];if(!c)return JSON.stringify({none:1});P.docked='col';P.colId=c.id;return JSON.stringify({col:c.id,sid:c.sid,psec:P.sector,stage:c.stage})})()`));
    console.log('  colony:',JSON.stringify(c));await sleep(2500);
    if(c.col!==undefined){await gev(A,`(()=>{S.player.docked='col';S.player.colId=${JSON.stringify(c.col)};return 1})()`);
      console.log('  hotel:',await gev(A,`(()=>{let m='';try{m=htEnter()}catch(e){m='ERR '+e.message}return JSON.stringify({m,ht:!!HT})})()`));await sleep(2500);
      if(await gev(A,'!!HT')){await shoot('hotel');const hr=JSON.parse(await gev(A,'JSON.stringify({ht:RRM.cnt.ht,err:RRM.err,gl:G.getError(),tags:HT.rm&&HT.rm._rr&&HT.rm._rr.tags})'));console.log('  hotel look:',JSON.stringify(hr));ok(hr.ht>0&&!hr.err&&hr.gl===0,'the hotel room draws with the warm materials on High');
        await gev(A,`(()=>{const st=htPlan(HT.li).st,d=st.find(s=>s.id==='door');HT.x=d.x;HT.z=d.z;window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF',bubbles:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyF',bubbles:true}));return 1})()`);await sleep(3500)}
      if(!(await gev(A,'!!LR')))console.log('  colwalk:',await gev(A,`(()=>{try{dockClick('colwalk','')}catch(e){return 'ERR '+e.message}return String(!!LR)})()`));await sleep(3000);
      if(await gev(A,'!!(LR&&LR.Pl&&LR.Pl.rooms)')){console.log('  street rooms:',await gev(A,`Object.keys(LR.Pl.rooms).map(k=>{const R=LR.Pl.rooms[k];return k+'['+[R.x0,R.x1,R.z0,R.z1,R.y||0,R.h].map(v=>Math.round(v*10)/10).join(',')+(R.sky?',sky':'')+']'}).join(' ')`));
        await gev(A,`(()=>{const H=LR,R=H.Pl.rooms.street||Object.values(H.Pl.rooms).find(R=>R.sky);if(!R)return 0;H.x=(R.x0+R.x1)/2+1.5;H.z=R.z0+20;H.y=R.y||0;H.yaw=.05;H.pitch=.03;H.room=R.id;return 1})()`);await shoot('street');
        const sr=await look('street');ok(sr.th==='street'&&!sr.err&&sr.gl===0,'the colony street takes the paving, no error')}
      else ok(false,'the guest walks the colony\'s street')}}
  if(process.env.DBG)console.log('  dbg:',await gev(A,process.env.DBG));
  console.log('  shots:',shots.join(' '));
  await b.close();await stopServer();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0)})().catch(async e=>{console.error(e);try{await stopServer()}catch(_){}process.exit(2)});
