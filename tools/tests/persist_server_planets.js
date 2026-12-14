// Graphics overhaul phase 4 (Matt, 14 Dec 2026; src/persist/1676_gfxplanets.js): planets and sky on a guest's screen on the
// galaxy server. A guest undocks; on its own screen (test only) the system's planet is stood in for by each world type in turn
// (an ocean, a jungle, an ice and a rock world, a plain and a ringed gas giant), with the sun put where the view needs it: the
// day side, the terminator, the night side with a colony's lights, the limb. Then the sky alone, two ways, and the camera is
// put over a world's ground (a rock, an ice and an ocean world, and a colony's streets). Each view is shot at Low (as before)
// and High, one at Medium. Checked: the globe's shader, the limb's glow, the new sky and the ground textures all draw on
// Medium and High with no GL error; Low draws none of them (the game's own sky texture and stars, the terrain's amount at
// zero); the server's own page never does, and compiles the terrain shader as it was.
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_planets.js [CHROME]   (shots to $DG_OUT, default /tmp)
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),CHROME=process.argv[2]||'',SIG=9421,CODE='pftest'+Date.now().toString(36);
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
async function guest(name,pid,opt={}){const ctx=opt.ctx||await b.newContext();const g=await ctx.newPage();
  await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=${name}&pid=${pid}&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
  await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await g.evaluate(`selFac='${FAC}';document.getElementById('bLaunch').click()`);return g}
const gev=(g,c)=>g.evaluate(c=>__dg.ev(c),c);
async function sev(code){const n0=out.length;admin('eval '+code.replace(/\n/g,' '));const t=Date.now();while(Date.now()-t<20000){const m=/EVAL ([^\n]*)/.exec(out.slice(n0));if(m)return m[1];await sleep(300)}return null}
const PID='guest0001',RP=`MP.rp.${PID}`;
const HOLD=`(()=>{const e=${RP};if(!e)return 0;inW(worldOf(e),()=>{e.vx=e.vy=e.vz=0});return 1})()`;
// the views, on the guest's own screen only (test only). A view is "<planet>_<kind>": the planet of that system stands in for
// this system's, and kind says where the sun and the camera are.
const SETUP=String.raw`(()=>{if(window.__plW)return 1;window.__plW=1;
  const s=document.createElement('style');s.textContent='*{visibility:hidden!important} #gl{visibility:visible!important}';document.head.appendChild(s);
  const P0=Object.assign({},PLANETS),had=!!P0[W.sid],sid0=W.sid;window.__had=had;
  // the software renderer reports 10 bits for mediump though it works in full floats: let the colony's plating draw here
  RPL.hp=true;
  const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return{x:v[0]/l,y:v[1]/l,z:v[2]/l}};
  const o0=draw3D;draw3D=function(){const V=window.__V;if(V&&V.sun&&W&&W.sid===sid0)SCN.sun=V.sun;const r=o0.apply(this,arguments);
    if(window.__grab){window.__grab=0;const w=glc.width,h=glc.height,px=new Uint8Array(w*h*4);G.readPixels(0,0,w,h,G.RGBA,G.UNSIGNED_BYTE,px);let m=0;for(let i=0;i<px.length;i+=4*97)m+=px[i]+px[i+1]+px[i+2];window.__mean=m/(px.length/(4*97))/3;window.__shot=glc.toDataURL('image/png')}return r};
  // midday on the ground, a colony on every world (a copy of one the galaxy has, or a plain town), and its lights on the globe
  {const o=pfDay;pfDay=function(){const r=o.apply(this,arguments);return window.__V?Object.assign(r,{x:.52,y:.72,z:.46,k:1}):r}}
  {const o=coOf;coOf=function(sid){const V=window.__V;if(V&&V.col&&W&&sid===W.sid){if(!window.__col){const c=(S.cols||[]).find(c=>c.stage>=1)||(S.cols||[])[0]||{owner:'halcyon',stage:1,domes:1,name:'Testtown'};window.__col=Object.assign({},c,{id:'tcol9',sid:W.sid,stage:Math.max(1,c.stage||0),x:600,z:-400})}return window.__col}return o.apply(this,arguments)}}
  {const o=coById;coById=function(id){return id==='tcol9'&&window.__col?window.__col:o.apply(this,arguments)}}
  window.__setView=function(name){const m=/^([a-z]+)_([a-z]+)$/.exec(name),pid=m[1],kind=m[2],sid=W.sid,V={kind,pid};
    if(P0[pid]){PLANETS[sid]=Object.assign({},P0[pid]);delete PLANETS[sid]._lk;delete MESH['pfpl'+sid];delete PFP[sid];delete PFG[sid];if(PFM[sid]){try{G.deleteBuffer(PFM[sid].vb);G.deleteBuffer(PFM[sid].ib)}catch(e){}delete PFM[sid]}RPL.F.sid=null;try{delete CO_URB[sid];delete CO_L.tcol9;delete CO_K.tcol9}catch(e){}}
    V.surf=kind==='ground'||kind==='low'||kind==='colony'||kind==='street';V.col=kind==='colony'||kind==='street'||kind==='night'||kind==='term';
    const g=pfGeo(sid),c=g.c,l=Math.hypot(c.x,c.y,c.z),sp=[-c.x/l,-c.y/l,-c.z/l],e=nrm([-sp[2],0,sp[0]]);
    V.sun=kind==='term'?nrm([e.x+sp[0]*.12,.25,e.z+sp[2]*.12]):kind==='night'?nrm([-sp[0]+e.x*.25,.2,-sp[2]+e.z*.25]):kind==='limb'?nrm([sp[0]*.3+e.x,.4,sp[2]*.3+e.z]):nrm([sp[0]+e.x*.5,sp[1]+.5,sp[2]+e.z*.5]);
    window.__V=V;return 1};
  const oc=updateCamera;updateCamera=function(dt){oc.apply(this,arguments);const V=window.__V;if(!V||!W||W.sid!==sid0)return;const g=pfGeo(W.sid);if(!g)return;cam.fov=cam.fovBase||62;
    if(V.surf){const k=V.kind,c=V.col?coOf(W.sid):null;let x=1200,z=-800,h=k==='low'?40:260,tx=x+900,tz=z+500,th=k==='low'?-18:-200;
      if(c&&k==='colony'){x=c.x+CO_R[c.stage]*.9;z=c.z-CO_R[c.stage]*.7;h=330;tx=c.x;tz=c.z;th=-60}if(c&&k==='street'){x=c.x+CO_R[c.stage]*.22;z=c.z-CO_R[c.stage]*.18;h=90;tx=c.x;tz=c.z;th=-40}
      cam.x=x;cam.y=PF.Y+pfH(W.sid,x,z)+h;cam.z=z;qLook(tx-x,th,tz-z,0,1,0,cam.q);return}
    const c=g.c,l=Math.hypot(c.x,c.y,c.z),sp=[-c.x/l,-c.y/l,-c.z/l];
    if(V.kind==='sky'||V.kind==='skyb'){const a=V.kind==='skyb'?2.2:0;cam.x=0;cam.y=3000;cam.z=0;qLook(-c.x*Math.cos(a)+c.z*Math.sin(a),26000,-c.z*Math.cos(a)-c.x*Math.sin(a),0,1,0,cam.q);return}
    if(V.kind==='limb'){cam.x=0;cam.y=3000;cam.z=0;qLook(c.x-sp[2]*52000,c.y+26000,c.z+sp[0]*52000,0,1,0,cam.q);return}
    cam.x=-c.x*.06;cam.y=2500;cam.z=-c.z*.06;qLook(c.x-cam.x,c.y-cam.y+9000,c.z-cam.z,0,1,0,cam.q)};
  return 1})()`;
const VIEWS=(process.env.VIEWS||'os_day,os_term,os_night,hp_day,hp_limb,hu_day,ke_day,ke_term,cv_day,bw_day,ud_term,os_sky,os_skyb,ke_ground,ke_low,hu_low,os_low,hp_colony,hp_street').split(',');
const STAT='JSON.stringify({q:RGX.q,n:RPL.n,atm:RPL.atm,sky:RPL.sky,skyN:RPL.skyN||0,gnd:RPL.gnd,col:RPL.col,deck:RPL.deckN,err:RPL.err,off:RPL.off,skyOff:RPL.skyOff,gndOff:RPL.gndOff,bloom:RGX.err,gl:G.getError()})';
(async()=>{
  const OUTD=process.env.DG_OUT||'/tmp';
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const ctx=await b.newContext({viewport:{width:1280,height:760},deviceScaleFactor:1});
  const A=await guest('Skypilot',PID,{ctx});ok(await waitFor(/Pilots online: .*Skypilot/,90000),'a guest joins');
  A.on('console',m=>{const t=m.text();if(/planet shader off|sky off|art pack unavailable/i.test(t))console.log('  page| '+t.slice(0,300))});
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  await gev(A,'(()=>{undock();return 1})()');await sleep(4000);
  ok(await until(async()=>(await sev(`!!${RP}&&!S.pilots.${PID}.docked`))==='true',20000),'the guest is in flight on the server');
  ok(await until(()=>gev(A,'RART.ok'),30000),'the art pack is in');
  ok(await gev(A,'!!(RART.info.groundA&&RART.info.groundB)'),'the pack holds the two ground textures');
  await gev(A,SETUP);console.log('  system:',await gev(A,'W.sid+" planet here: "+window.__had+" colonies: "+(S.cols||[]).map(c=>c.sid+":"+c.stage).join(",")'));
  const shots=[],d={},mean={};let diff=0,pairs=0;
  const add=(k,a,b)=>{const o=d[k]||(d[k]={n:0,atm:0,skyN:0,gnd:0,col:0,deck:0});for(const f in o)o[f]+=b[f]-a[f]};
  for(const v of VIEWS){await gev(A,`window.__setView('${v}')`);const kind=v.split('_')[1],surf=/ground|low|colony|street/.test(kind),sky=/sky/.test(kind);const last={};
    for(const q of(v==='os_day'?['low','medium','high']:['low','high'])){await gev(A,`(()=>{rgxSetQ('${q}');return 1})()`);await sev(HOLD);await sleep(1600);const s0=JSON.parse(await gev(A,STAT));for(let i=0;i<2;i++){await sev(HOLD);await sleep(900)}
      const f=path.join(OUTD,`planets_${v}_${q}.png`);await gev(A,'(()=>{window.__shot=null;window.__grab=1;return 1})()');
      await until(()=>gev(A,'!!window.__shot'),20000);const u=await gev(A,'window.__shot');fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));shots.push(f);last[q]=u;mean[v+'/'+q]=Math.round(await gev(A,'window.__mean'));
      add(q+(surf?'/surf':sky?'/sky':'/globe'),s0,JSON.parse(await gev(A,STAT)))}
    pairs++;if(last.low!==last.high)diff++}
  const st=JSON.parse(await gev(A,STAT)),pt=await gev(A,'PT?!!PT.u.uGx:null');
  console.log('  guest planets:',JSON.stringify(st),JSON.stringify(d));console.log('  mean brightness:',JSON.stringify(mean));
  const H=d['high/globe']||{},Hs=d['high/surf']||{},Hk=d['high/sky']||{},M=d['medium/globe']||{},Lg=d['low/globe']||{},Ls=d['low/surf']||{},Lk=d['low/sky']||{};
  ok(H.n>10&&H.atm>10,'High draws the globe with its own shader and the limb\'s glow ('+H.n+', '+H.atm+')');ok(M.n>0,'Medium draws it too');
  ok(st.sky>=1&&Hk.skyN>0&&H.skyN>0,'the system\'s nebula is drawn once and it and the system\'s stars are used each frame ('+st.sky+' built)');
  if(VIEWS.some(v=>/ground|low|colony|street/.test(v))){ok(pt===true,'the terrain shader has the ground lines');ok(Hs.gnd>5,'High textures the ground ('+Hs.gnd+')');
    if(VIEWS.some(v=>/colony|street/.test(v)))ok(Hs.col>0,'a colony\'s towers and roads carry the plates ('+Hs.col+', pads and bays '+Hs.deck+')');
    ok(Ls.gnd===0&&Ls.col===0&&Ls.deck===0,'Low textures none of it')}
  ok(Lg.n===0&&Lg.atm===0&&(Lg.skyN||0)===0&&(Lk.skyN||0)===0,'Low draws the globe, its rim and the sky as before');
  ok(diff===pairs,'every view differs between Low and High ('+diff+' of '+pairs+')');
  if(mean['os_night/high']!==undefined)ok(mean['os_night/high']<mean['os_night/low'],'the night side is darker than Low\'s ('+mean['os_night/high']+' < '+mean['os_night/low']+')');
  ok(!st.err&&!st.off&&!st.skyOff&&!st.gndOff&&!st.bloom,'no error in the new passes');ok(st.gl===0,'and no WebGL error');
  await gev(A,`(()=>{rgxSetQ('low');window.__setView('ke_ground');return 1})()`);await sleep(1500);
  ok(await gev(A,'PT&&PT.u.uGx?G.getUniform(PT.p,PT.u.uGx)[0]===0:true'),'on Low the terrain\'s texture amount is zero');
  ok(await gev(A,'GEN.skyTex!==RSK.tex&&GEN.stars!==RSK.stars'),'and the game\'s own sky texture and stars are in place');
  const sv=await sev('RGX.q+" "+RPL.n+" "+RPL.sky+" "+RPL.gnd+" "+(typeof PT!=="undefined"&&PT?!!PT.u.uGx:"-")');
  ok(/^low 0 0 0 (false|-)$/.test(sv||''),'the server\'s own page runs Low, draws none of it, and its terrain shader is unchanged ('+sv+')');
  console.log('  shots:',shots.join(' '));
  await b.close();await stopServer();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0)})().catch(async e=>{console.error(e);try{await stopServer()}catch(_){}process.exit(2)});
