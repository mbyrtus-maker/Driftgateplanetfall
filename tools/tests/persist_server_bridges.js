// Graphics polish: capital bridges and the corvette interior (Matt, 15 Dec 2026; src/persist/1697_gfxbridges.js), and the
// station lamp flash (src/persist/1700_lampflash.js), on a guest's screen on the galaxy server.
// A guest docked at its home station walks the concourse and the market on High while the brightest pixels of ~100 frames are
// counted (the flash was a few frames of a large white bloom every few seconds; shown once more with the fix off). Then it
// flies a corvette and walks its bridge, gunner seats, spine, ladder, bunk room and captain's quarters, in every line's
// interior (the line is set on the guest's own screen); then it goes aboard an Escort, a Destroyer and a Carrier of its own
// side (real hulls outside the windows), and every other line's bridge is put in their place on its own screen. Each main
// view is shot as phase 5 drew it ("old", High), on Low and on High.
// Checked: the new passes run on High (materials with lamps, the screens' cards, the crew's lamps, the accents) with no
// WebGL or page error; nothing of the plan moved (consoles, seats, solids, stations, the room's place on the hull: 1351, 1352,
// 1445); the crew's hands are still placed; no face of the new cards or accents lies in one plane with a face of the room it
// overlaps (1628's own search), and two frames in a row differ no more than they did; Low and the server's own page draw
// none of it.
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_bridges.js [CHROME]   (shots to $DG_OUT, default /tmp)
//   VIEWS=lamp,cv,cap,wreck picks parts; LINES=halcyon,varkesh picks lines
//   LAMP_OLD=1 also counts with the lamp fix off; LAMP_DUMP=1 keeps the brightest and dimmest frame of each count (lampdump_*.png)
// sheets: python3 tools/previews/gfxbridges_sheet.py SHOTS OUT
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),CHROME=process.argv[2]||'',SIG=9433,CODE='pftest'+Date.now().toString(36);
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
async function until(fn,ms){const t=Date.now();while(Date.now()-t<ms){try{if(await fn())return true}catch(e){}await sleep(400)}return false}
let b,port;
const FAC=process.env.DG_FAC||'halcyon';
async function guest(name,pid,opt={}){const ctx=opt.ctx||await b.newContext();const g=await ctx.newPage();g.on('pageerror',e=>console.log('  guest page error: '+String(e).slice(0,300)));
  g.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){const t=m.text();if(!/Failed to load resource|GPU stall|WebSocket|ERR_CONNECTION/.test(t))console.log('  guest '+m.type()+': '+t.slice(0,400))}});
  await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=${name}&pid=${pid}&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
  await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await g.evaluate(`selFac='${FAC}';document.getElementById('bLaunch').click()`);return g}
const gev=(g,c)=>g.evaluate(c=>__dg.ev(c),c);
async function sev(code){const n0=out.length;admin('eval '+code.replace(/\n/g,' '));const t=Date.now();while(Date.now()-t<20000){const m=/EVAL ([^\n]*)/.exec(out.slice(n0));if(m)return m[1];await sleep(300)}return null}
const PID='guest0001';
// the page shows only the 3D view; each frame can be kept (a shot), or measured (bright pixels; pixels that changed since the last frame)
const SETUP=String.raw`(()=>{if(window.__luW)return 1;window.__luW=1;
  const s=document.createElement('style');s.textContent='*{visibility:hidden!important} #gl{visibility:visible!important}';document.head.appendChild(s);
  const o=draw3D;draw3D=function(){const r=o.apply(this,arguments);window.__fr=(window.__fr||0)+1;
    if(window.__samp||window.__fl){const w=G.drawingBufferWidth,h=G.drawingBufferHeight;if(!window.__px||window.__px.length!==w*h*4){window.__px=new Uint8Array(w*h*4);window.__pp=new Uint8Array(w*h*4)}
      const p=window.__px;G.readPixels(0,0,w,h,G.RGBA,G.UNSIGNED_BYTE,p);
      if(window.__samp){let n=0;for(let i=0;i<p.length;i+=16)if(Math.min(p[i],p[i+1],p[i+2])>235)n++;window.__samp.push(n);if(window.__keep){const K=window.__keep;if(!K.mx||n>K.nx){K.nx=n;K.mx=new Uint8Array(p)}if(!K.mn||n<K.nn){K.nn=n;K.mn=new Uint8Array(p)}}}
      if(window.__fl){const q=window.__pp;if(window.__fl.have){let n=0;for(let i=0;i<p.length;i+=4)if(Math.abs(p[i]-q[i])+Math.abs(p[i+1]-q[i+1])+Math.abs(p[i+2]-q[i+2])>90)n++;window.__fl.d.push(n)}q.set(p);window.__fl.have=1}}
    if(window.__grab){window.__grab=0;window.__shot=glc.toDataURL('image/png')}return r};
  try{htLock=function(){}}catch(e){}
  return 1})()`;
const at=(room,fx,fz,yaw,pitch)=>`(()=>{const H=LR;if(!H||!H.Pl||!H.Pl.rooms)return 0;const R=H.Pl.rooms['${room}'];if(!R)return 0;H.x=R.x0+(R.x1-R.x0)*${fx};H.z=R.z0+(R.z1-R.z0)*${fz};H.y=R.y||0;H.yaw=${yaw};H.pitch=${pitch||0};H.room='${room}';H.vx=H.vz=0;IW_PPL.tfix=2.2;return 1})()`;
let A;const shots=[];const OUTD=process.env.DG_OUT||'/tmp';
// one view in up to three looks: as phase 5 drew it (the polish off, High), Low, High
async function shoot(name,qs){for(const q of qs||['old','low','high']){const on=q!=='old',gq=q==='old'?'high':q;
  await gev(A,`(()=>{if(BGX.on!==${on})bgxSet(${on});rgxSetQ('${gq}');window.__fr0=window.__fr||0;return 1})()`);
  await until(()=>gev(A,'(window.__fr||0)>=window.__fr0+3'),40000);
  const f=path.join(OUTD,`bridges_${name}_${q}.png`);await gev(A,'(()=>{window.__shot=null;window.__grab=1;return 1})()');
  await until(()=>gev(A,'!!window.__shot'),15000);const d=await gev(A,'window.__shot');fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));shots.push(f)}
  await gev(A,`(()=>{if(!BGX.on)bgxSet(true);rgxSetQ('high');return 1})()`)}
const frames=async n=>{await gev(A,'(()=>{window.__fr0=window.__fr||0;return 1})()');await until(()=>gev(A,`(window.__fr||0)>=window.__fr0+${n}`),60000)};
// pixels that change between frames in a row (the worst of n pairs), the screens' clock held
async function flick(n){await gev(A,'(()=>{BGX.tfix=7.3;window.__fl={d:[],have:0};return 1})()');await until(()=>gev(A,`window.__fl.d.length>=${n}`),90000);
  if(process.env.FLDUMP){for(const q of[1,2]){await gev(A,'(()=>{window.__shot=null;window.__grab=1;return 1})()');await until(()=>gev(A,'!!window.__shot'),15000);const u=await gev(A,'window.__shot');fs.writeFileSync(path.join(OUTD,'fl_'+(flN)+'_'+q+'.png'),Buffer.from(u.split(',')[1],'base64'))}flN++}
  const d=JSON.parse(await gev(A,'(()=>{const d=window.__fl.d;window.__fl=null;BGX.tfix=null;return JSON.stringify(d)})()'));return Math.max(...d)}
let flN=0;
// 1628's own search over the room with the new parts laid in: pairs of faces in one plane that overlap and differ in colour,
// counting only pairs between a new part and the room or another new part
const ZF=String.raw`(m=>{const X=m&&m._brx;if(!X)return JSON.stringify({none:1});const P=[],pid=[];const add=(d,st,id)=>{for(let i=0;i+st*3<=d.length;i+=st*3){for(let j=0;j<3;j++){const o=i+j*st;P.push(d[o],d[o+1],d[o+2],0,0,0,id===1?.5:id===2?.9:.1,id===1?.5:.2,id===1?.5:id===2?.1:.9,0)}pid.push(id)}};
  add(m.data,10,1);if(X.deco)add(X.deco.data,10,2);const C=X.cards;if(C&&C.data)add(C.data,11,3);
  const r=cvZfFix(P,pid,new Map());return JSON.stringify({pairs:r.pairs,room:m.data.length/30,deco:X.deco?X.deco.data.length/30:0,cards:C?C.data.length/33:0})})`;
const ONLY=(process.env.VIEWS||'').split(',').filter(Boolean),want=v=>!ONLY.length||ONLY.includes(v);
const LINES=(process.env.LINES||'halcyon,varkesh,ostrova,freehold,pirate').split(',');
const stat=async tag=>{const r=JSON.parse(await gev(A,'JSON.stringify({q:RGX.q,on:BGX.on,cnt:BGX.cnt,err:BGX.err,rerr:RRM.err,gl:G.getError(),prog:BGX.prog===null?null:!!BGX.prog,lfx:LFX.cut})'));console.log('  '+tag+':',JSON.stringify(r));return r};
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const ctx=await b.newContext({viewport:{width:1280,height:760},deviceScaleFactor:1});let perr=0;
  A=await guest('Bridgepilot',PID,{ctx});A.on('pageerror',()=>perr++);ok(await waitFor(/Pilots online: .*Bridgepilot/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  ok(await until(()=>gev(A,'RART.ok'),30000),'the art pack is in');
  await gev(A,SETUP);await gev(A,`(()=>{rgxSetQ('high');return 1})()`);
  ok(await gev(A,'!!PM.u.uBq&&!!PM.u.uRx'),'the mesh shader compiles with the roll-off line (and phase 5\'s)');
  // ---- the station's lamps: no flash
  if(want('lamp')){
    await gev(A,`(()=>{openDock('home');dockClick('depotwalk','');return 1})()`);
    ok(await until(()=>gev(A,'!!(LR&&LR.Pl&&LR.Pl.rooms)&&WKP.ready'),30000),'the guest walks its station');await sleep(2500);
    const N=+(process.env.LAMP_N||110);
    const samp=async n=>{await gev(A,'(()=>{window.__samp=[];return 1})()');await until(()=>gev(A,`window.__samp.length>=${n}`),400000);const s=JSON.parse(await gev(A,'(()=>{const s=window.__samp;window.__samp=null;return JSON.stringify(s)})()'));
      const med=s.slice().sort((a,b)=>a-b)[s.length>>1];return{med,max:Math.max(...s),n:s.length,s}};
    // LAMP_DUMP: keep the brightest and the dimmest frame of a run as pictures
    const dump=async tag=>{for(const k of['mx','mn']){const u=await gev(A,`(()=>{const K=window.__keep,p=K&&K.${k};if(!p)return '';const w=G.drawingBufferWidth,h=G.drawingBufferHeight,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),I=x.createImageData(w,h);for(let y=0;y<h;y++)I.data.set(p.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);for(let i=3;i<I.data.length;i+=4)I.data[i]=255;x.putImageData(I,0,0);return c.toDataURL('image/png')})()`);if(u)fs.writeFileSync(path.join(OUTD,'lampdump_'+tag+'_'+k+'.png'),Buffer.from(u.split(',')[1],'base64'))}};
    for(const[nm,pose]of[['conc',at('conc',.2,.8,2.75,-.03)],['market',at('market',.85,.85,3.55,-.08)]]){
      ok(await gev(A,pose),'stands in the '+nm);await sleep(1500);await gev(A,'(()=>{LFX.on=true;LFX.cut=0;LFX.far=0;return 1})()');
      if(process.env.LAMP_DUMP)await gev(A,'(()=>{window.__keep={};return 1})()');const r=await samp(N);if(process.env.LAMP_DUMP){await dump(nm+'_fix');console.log('   '+r.s.join(' '))}console.log('  '+nm+': bright pixels a frame, median '+r.med+', most '+r.max+' over '+r.n+' frames; cards left out '+await gev(A,'LFX.cut'));
      ok(r.n>=N&&r.max<=r.med*1.12+60,'no lamp flashes in the '+nm+' on High: the brightest frame of '+r.n+' has '+r.max+' bright pixels, the median '+r.med);
      ok((await gev(A,'LFX.cut+LFX.far'))>0,'lights that belong to space are kept out of the '+nm+' (left out or moved behind the room: '+await gev(A,'LFX.cut+" "+LFX.far')+')');
      if(nm==='conc')await shoot('lamp_'+nm,['high']);
      if(process.env.LAMP_OLD){await gev(A,'(()=>{LFX.on=false;return 1})()');if(process.env.LAMP_DUMP)await gev(A,'(()=>{window.__keep={};return 1})()');const r0=await samp(N);if(process.env.LAMP_DUMP){await dump(nm+'_nofix');console.log('   '+r0.s.join(' '))}console.log('  '+nm+' with the fix off: median '+r0.med+', most '+r0.max);await gev(A,'(()=>{LFX.on=true;return 1})()')}}
    await gev(A,`(()=>{IW_PPL.tfix=null;try{lrLeave(true)}catch(e){}return 1})()`);await sleep(800)}
  // ---- the corvette, every line's interior
  if(want('cv')){
    await gev(A,'(()=>{if(S.player.docked){dockTab="home";undock()}return 1})()');await sleep(3000);
    console.log('  corvette:',await sev(`(()=>{let r;runAs('${PID}',()=>{r=devCvMe('${FAC}',['weapons','payload','hangar'])});return String(r).slice(0,60)+' '+S.pilots.${PID}.cls})()`));
    ok(await until(()=>gev(A,"S.player.cls==='corvette'"),20000),'the guest flies a corvette');await sleep(2000);
    console.log('  bridge:',await gev(A,`(()=>{rgxSetQ('high');const m=cvBrEnter();return JSON.stringify({br:!!W.cvBr})})()`));await sleep(1500);
    if(await gev(A,'!!W.cvBr')){
      await gev(A,`(()=>{window.__L=null;const a=cvBrLine;cvBrLine=function(f){return window.__L||a.apply(this,arguments)};return 1})()`);
      const PLAN='JSON.stringify([CVBR.solid,cvBrStations(S.player).map(s=>[s.id,s.x,s.z]),cvBrOff().map(v=>+v.toFixed(3)),CVUP.solid,[CVUP.hx,CVUP.hz,CVUP.pz]])';
      const V={helm:[0,3.2,0,-.2,0],aft:[0,3,Math.PI,-.1,0],gunner:[1.2,-1.6,Math.PI/2,-.22,0],spine:[0,-2.6,Math.PI,-.2,0],ladder:[.6,-1.9,2.3,.2,0],bunks:[0,.9,Math.PI,-.1,1],berth:[-.9,-2.9,-1.9,-.05,1],cabin:[0,2.3,0,-.1,1],desk:[.9,3.3,1.25,-.25,1],bed:[.4,4.9,-2.3,-.3,1]};
      const pose=k=>{const v=V[k];return `(()=>{const B=W.cvBr;B.lv=${v[4]};B.cy=${v[4]}?CVUP.y:0;B.x=${v[0]};B.z=${v[1]};B.yaw=${v[2]};B.pitch=${v[3]};B.climb=null;return 1})()`};
      for(const L of LINES){
        await gev(A,`(()=>{window.__L='${L}';for(const k in MESH)if(k.startsWith('cvbr'))delete MESH[k];return 1})()`);
        const main=L===FAC;
        for(const k of Object.keys(V)){await gev(A,pose(k));await shoot(`cv_${L}_${k}`,main?['old','low','high']:(k==='helm'||k==='aft'||k==='bunks'||k==='cabin')?['old','high']:['high'])}
        await frames(2);const zf=JSON.parse(await gev(A,ZF+'(cvBrMesh(S.player))'));console.log('  '+L+' corvette faces:',JSON.stringify(zf));
        ok(zf.pairs===0&&zf.cards>0,'the '+L+' corvette: no new part lies in one plane with a face it overlaps ('+zf.deco+' accent faces, '+zf.cards+' cards)');
        if(main){
          const st=await stat('corvette');
          ok(st.cnt.cv>0&&st.cnt.cards>0&&st.cnt.deco>0&&st.cnt.tag>0&&st.prog===true,'High: the corvette\'s rooms draw with their lamps, the marked shell, the live screens and the accents');
          ok(st.gl===0&&!st.err&&!st.rerr,'no WebGL error, no error from the pass');
          // nothing of the plan moved: with the polish off and on
          const p1=await gev(A,PLAN);await gev(A,'bgxSet(false)');await frames(2);const p0=await gev(A,PLAN);await gev(A,'bgxSet(true)');await frames(2);
          ok(p0===p1&&p0.length>200,'the corvette\'s furniture, stations, ladder and the room\'s place on the hull are the same with the polish off and on');
          // flicker: two frames in a row, in the bunk room and on the bridge, with the polish off and on
          for(const k of['bunks','helm']){await gev(A,pose(k));await gev(A,'bgxSet(false)');await frames(3);const f0=await flick(3);await gev(A,'bgxSet(true)');await frames(3);const f1=await flick(3);
            console.log('  flicker '+k+': '+f0+' pixels changed between frames before, '+f1+' now');ok(f1<=f0*1.5+400,'no new flicker in the corvette ('+k+'): '+f1+' pixels change between frames, '+f0+' before')}
          // Low draws none of it
          await gev(A,`(()=>{rgxSetQ('low');return 1})()`);await frames(4);const c0=await gev(A,'JSON.stringify(BGX.cnt)');await frames(4);const c1=await gev(A,'JSON.stringify(BGX.cnt)');
          ok(c0===c1&&!(await gev(A,'!!cvBrMesh(S.player)._brx'))&&(await gev(A,'G.getError()'))===0,'Low draws the corvette as before (no pass runs, the room is built unmarked)');
          await gev(A,`(()=>{rgxSetQ('high');return 1})()`);await frames(3)}}
      await gev(A,`(()=>{window.__L=null;for(const k in MESH)if(k.startsWith('cvbr'))delete MESH[k];try{cvBrLeave()}catch(e){W.cvBr=null}return 1})()`);await sleep(1200)}
    else ok(false,'the guest walks its corvette\'s bridge')}
  // ---- capital bridges: an Escort, a Destroyer and a Carrier of the guest's side, then every other line's interior
  if(want('cap')){
    await gev(A,'(()=>{if(S.player.docked){dockTab="home";undock()}return 1})()');await sleep(3500);
    const d=JSON.parse(await sev(`(pid=>{let ids=[],why='';try{const P=S.pilots[pid],sid=P.sector,f=P.faction||'${FAC}';devLedger(()=>{ids=[makeEscort(f,sid,{},pid).id,makeDestroyer(f,sid,{},pid).id,makeCarrier(f,sid,{},pid).id]})}catch(e){why=String(e.message)}S.ledger0=ledger();return JSON.stringify({ids,why})})('${PID}')`));console.log('  capitals:',JSON.stringify(d));await sleep(3500);
    await sev(`(()=>{const g=MP.rp['${PID}'],w=worldOf(g),ids=${JSON.stringify(d.ids)};inW(w,()=>{ids.forEach((id,i)=>{const e=W.ents.find(x=>x.alive&&x.tok&&x.tok.id===id);if(e){e.x=g.x+e.st.radius+700;e.y=g.y+(i-1)*2600;e.z=g.z;e.vx=e.vy=e.vz=0}})});return 1})()`);await sleep(3000);
    await gev(A,`(()=>{window.__L=null;window.__C=null;const a=capBrLine,c=capBrCls;capBrLine=function(F){return window.__L||a.apply(this,arguments)};capBrCls=function(F){return window.__C||c.apply(this,arguments)};return 1})()`);
    const PLAN='JSON.stringify([BRIDGE.cons.map(c=>[c.id,c.x,c.z]),BR_SOLID,BRCREW.seats.map(s=>[s[0],+s[1].toFixed(3),+s[2].toFixed(3),+(s.yaw||0).toFixed(3)]),BRCREW.ik,(()=>{const o=bridgeOrigin(W.bridge.f),F=W.bridge.f;return[+(o.x-F.x).toFixed(2),+(o.y-F.y).toFixed(2),+(o.z-F.z).toFixed(2)]})()])';
    const V={room:[0,-12,0,-.05],helm:[6.2,6.6,.62,-.14],weapons:[-6.2,6.6,-.62,-.14],table:[0,-3.2,0,-.2],aft:[3,8,Math.PI+.4,-.02],eng:[-9,-3,-2.35,-.1],comms:[10.5,1.6,1.95,-.12],bow:[0,9.5,0,.02]};
    const pose=k=>{const v=V[k];return `(()=>{const B=W.bridge;B.x=${v[0]};B.z=${v[1]};B.yaw=${v[2]};B.pitch=${v[3]};B.panel=null;B.seat=null;return 1})()`};
    const CLS=[['escort','escort'],['frigate','destroyer'],['carrier','carrier']];let aboard=0;
    for(let ci=0;ci<3;ci++){const[cls,cname]=CLS[ci],id=d.ids[ci];
      // the server brings this ship alongside the guest (it refuses a bridge from far off), the others stand away
      await sev(`(()=>{const g=MP.rp['${PID}'],w=worldOf(g),ids=${JSON.stringify(d.ids)};inW(w,()=>{ids.forEach((id,i)=>{const e=W.ents.find(x=>x.alive&&x.tok&&x.tok.id===id);if(e){e.x=g.x+e.st.radius+(i===${ci}?260:900);e.y=g.y+(i===${ci}?0:(i+1)*3200);e.z=g.z;e.vx=e.vy=e.vz=0}})});return 1})()`);await sleep(3500);
      const seen=await gev(A,`(()=>{const F=W.ents.find(e=>e.alive&&e.tok&&e.tok.id===${id});if(!F)return 'no';window._F=F;clearInterval(window._pin);window._pin=setInterval(()=>{const p=W.player;if(S.player.docked)return;p.x=F.x-F.st.radius-260;p.y=F.y;p.z=F.z;p.vx=F.vx;p.vy=F.vy;p.vz=F.vz},40);return 'yes'})()`);await sleep(1500);
      const br=seen!=='yes'?'no ship':await gev(A,`(()=>{clearInterval(_pin);try{enterBridge(_F)}catch(e){return 'ERR '+e.message}return W.bridge?'ok':'no bridge'})()`);console.log('  '+cname+':',br);await sleep(2500);
      if(br!=='ok'||!(await gev(A,'!!W.bridge'))){ok(false,'the guest stands on its '+cname+'\'s bridge');continue}aboard++;
      ok((await gev(A,'capBrCls(W.bridge.f)'))===cls,'the guest stands on its '+cname+'\'s bridge');
      // its own line: every view, three looks
      await gev(A,'(()=>{window.__L=null;window.__C=null;return 1})()');
      for(const k of Object.keys(V)){await gev(A,pose(k));await shoot(`cap_${FAC}_${cname}_${k}`,(k==='room'||k==='helm'||k==='table'||k==='aft')?['old','low','high']:['high'])}
      await frames(2);{const zf=JSON.parse(await gev(A,ZF+'(bridgeMesh(W.bridge.f.fac,W.bridge.f))'));console.log('  '+FAC+' '+cname+' faces:',JSON.stringify(zf));
        ok(zf.pairs===0&&zf.cards>0,'the '+FAC+' '+cname+': no new part lies in one plane with a face it overlaps ('+zf.deco+' accent faces, '+zf.cards+' cards)')}
      if(ci===0){const st=await stat('escort');
        ok(st.cnt.cap>0&&st.cnt.cards>0&&st.cnt.deco>0&&st.cnt.crew>0&&st.prog===true,'High: the bridge draws with its lamps, the live screens and the accents, and the crew take the lamps');
        ok(st.gl===0&&!st.err&&!st.rerr&&(await gev(A,'WKP.err'))===0,'no WebGL error, no error from the pass, the crew draw');
        ok(await gev(A,'BRCREW.ik&&BRHD&&BRCREW.ik===BRHD.ik'),'the bridge crew\'s hands are still placed on their consoles (1351)');
        const p1=await gev(A,PLAN);await gev(A,'bgxSet(false)');await frames(2);const p0=await gev(A,PLAN);await gev(A,'bgxSet(true)');await frames(2);
        ok(p0===p1&&p0.length>200,'consoles, solids, crew seats and the bridge\'s place on the hull (the helm view) are the same with the polish off and on');
        await gev(A,pose('room'));await gev(A,'bgxSet(false)');await frames(3);const f0=await flick(3);await gev(A,'bgxSet(true)');await frames(3);const f1=await flick(3);
        console.log('  flicker: '+f0+' pixels changed between frames before, '+f1+' now');ok(f1<=f0*1.5+400,'no new flicker on the bridge: '+f1+' pixels change between frames, '+f0+' before');
        await gev(A,`(()=>{rgxSetQ('low');return 1})()`);await frames(4);const c0=await gev(A,'JSON.stringify(BGX.cnt)');await frames(4);const c1=await gev(A,'JSON.stringify(BGX.cnt)');
        ok(c0===c1&&!(await gev(A,'!!bridgeMesh(W.bridge.f.fac,W.bridge.f)._brx'))&&(await gev(A,'G.getError()'))===0,'Low draws the bridge as before (no pass runs, the room is built unmarked)');
        await gev(A,`(()=>{rgxSetQ('high');return 1})()`);await frames(3)}
      // every other line's interior of this class, on the guest's own screen
      for(const L of LINES){if(L===FAC)continue;await gev(A,`(()=>{window.__L='${L}';window.__C='${cls}';return 1})()`);
        for(const k of['room','helm','table','aft']){await gev(A,pose(k));await shoot(`cap_${L}_${cname}_${k}`,k==='room'?['old','high']:['high'])}
        const zf=JSON.parse(await gev(A,ZF+'(bridgeMesh(W.bridge.f.fac,W.bridge.f))'));
        ok(zf.pairs===0&&zf.cards>0&&(await gev(A,'G.getError()'))===0,'the '+L+' '+cname+'\'s bridge: lit, no WebGL error, no new part in one plane with a face it overlaps ('+zf.deco+' accent faces, '+zf.cards+' cards)')}
      await gev(A,`(()=>{window.__L=null;window.__C=null;try{exitBridge()}catch(e){W.bridge=null}return 1})()`);await sleep(2500)}
    ok(aboard===3,'all three classes were boarded');
    const fs1=await stat('capitals');ok(!fs1.err&&fs1.gl===0,'no error after every line and class')}
  // ---- a wreck's security robot under the wreck's lamps
  if(want('wreck')){
    await gev(A,'(()=>{if(S.player.docked){dockTab="home";undock()}return 1})()');await sleep(3000);
    let w=null;for(let k=0;k<4&&!w;k++){const r=await sev(`(pid=>{let w=null,why='';try{runAs(pid,()=>{let t,e;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{});e=W.ents.find(x=>x.alive&&x.tok===t);if(e){e.load=e.load||{};e.load.fe=(e.load.fe||0)+80}});if(!e){why='no live destroyer in '+W.sid;S.frigates=S.frigates.filter(x=>x!==t);return}w=makeWreck(e);if(!w)why='no wreck made';e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)})}catch(e){why=String(e.message)}S.ledger0=ledger();return JSON.stringify(w?{id:w.id,x:w.x,y:w.y,z:w.z,R:w.R}:{why,docked:S.pilots[pid].docked||0})})('${PID}')`);
      try{w=JSON.parse(r)}catch(e){w=null}if(w&&w.id===undefined){console.log('  wreck not made:',JSON.stringify(w));w=null;await sleep(4000)}}
    if(w){await sleep(3000);let on=false;
      for(let k=0;k<3&&!on;k++){await gev(A,`(()=>{const p=W.player;p.x=${w.x}+${w.R}+60;p.y=${w.y};p.z=${w.z};p.vx=p.vy=p.vz=0;return 1})()`);await sleep(1500+k*1500);await gev(A,'(()=>{asbKey();return 1})()');
        on=await until(()=>gev(A,'!!(LR&&LR.Pl&&LR.Pl.rl&&LR.Pl.rl.length)'),20000)}
      if(on){await sleep(2500);
        await sev(`(()=>{clearInterval(window.__safe);window.__safe=setInterval(()=>{try{const R=SRUN['${PID}'],B=R&&R.H&&R.H.bd;if(!B)return;B.hp=BRD.hp;for(const f of B.foes){f.nextShot=1e12;f.hp=Math.max(f.hp||0,400)}}catch(e){}},100);return 1})()`);
        const rb=await gev(A,`(()=>{clearInterval(window.__fol);const f=LR&&LR.bd&&LR.bd.foes.filter(f=>f.k==='robot'&&!f.emp)[0];if(!f)return 0;window.__fol=setInterval(()=>{const H=LR;if(!H)return;const a=(f.yaw||0)+.55;H.x=f.x+Math.sin(a)*3.1;H.z=f.z+Math.cos(a)*3.1;H.y=f.y||0;H.yaw=Math.atan2(f.x-H.x,f.z-H.z);H.pitch=-.12;H.vx=H.vz=0},16);return 1})()`);
        if(rb){await sleep(800);await gev(A,'(()=>{BGX.cnt.roll=0;return 1})()');await shoot('robot',['old','high']);
          ok((await gev(A,'BGX.cnt.roll'))>0&&(await gev(A,'G.getError()'))===0,'the wreck\'s robot and props are drawn with the roll-off under its lamps, no WebGL error')}
        else console.log('  no security robot aboard this wreck (not shot)');
        await sev('(()=>{clearInterval(window.__safe);return 1})()');await gev(A,`(()=>{clearInterval(window.__fol);try{lrLeave(true)}catch(e){}return 1})()`);await sleep(1500)}
      else console.log('  the guest could not go aboard the wreck (not shot)')}
    else console.log('  no wreck made (not shot)')}
  // ---- the server's own page draws none of it
  ok((await sev('String(BGX.cnt.cap+BGX.cnt.cv+BGX.cnt.built+BGX.cnt.cards)+" "+BGX.err+" "+String(!!(PM&&PM.u.uBq))'))==='0 null false','the server\'s own page draws none of it (and its mesh shader is as it was)');
  ok(perr===0,'no page error on the guest');
  if(process.env.DBG)console.log('  dbg:',await gev(A,process.env.DBG));
  console.log('  shots:',shots.length,'in',OUTD);
  await b.close();await stopServer();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0)})().catch(async e=>{console.error(e);try{await stopServer()}catch(_){}process.exit(2)});
