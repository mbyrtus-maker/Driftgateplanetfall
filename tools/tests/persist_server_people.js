// Graphics polish: people and robots (Matt, 15 Dec 2026; src/persist/1685_gfxpeople.js, 1688_gfxbots.js), on a guest's screen on
// the galaxy server. A guest docked at its home station walks its rooms (tavern and bar, the concourse's crowd and talkers, the
// market, the gun shop and the outfitter, the hangar, the back room's guard), stands beside the small machines of the place, then
// goes aboard a destroyer's bridge (its crew) and a wreck (its security robots); a second guest walks a colony's street. Each view
// is shot with the polish off (as before, on High), then on Low and on High. Checked: the people's shader takes the wardrobe, no
// GL or page error, people are dressed and move (poses change over time, each on their own clock), the machines draw with their
// turning parts, the earlier fixes hold (guest spots, the bridge crew's hands, the lamps on people), and the server's own page
// draws none of it.
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_people.js [CHROME]   (shots to $DG_OUT, default /tmp)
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
async function shoot(name,qs){for(const q of qs||['old','low','high']){const on=q!=='old',gq=q==='old'?'high':q;
  await gev(A,`(()=>{ppSet(${on});pbSet(${on});rgxSetQ('${gq}');window.__fr0=window.__fr||0;return 1})()`);await sleep(1200);
  await until(()=>gev(A,`(!LR||!!(LR.rm&&(!!LR.rm._rr)===${gq!=='low'}))&&(window.__fr||0)>=window.__fr0+2`),30000);await gev(A,'(()=>{window.__fr0=window.__fr||0;return 1})()');await until(()=>gev(A,'(window.__fr||0)>=window.__fr0+3'),30000);
  const f=path.join(OUTD,`people_${name}_${q}.png`);await gev(A,'(()=>{window.__shot=null;window.__grab=1;return 1})()');
  await until(()=>gev(A,'!!window.__shot'),10000);const d=await gev(A,'window.__shot');fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));shots.push(f)}
  await gev(A,`(()=>{ppSet(true);pbSet(true);rgxSetQ('high');return 1})()`)}
const ONLY=(process.env.VIEWS||'').split(',').filter(Boolean),want=v=>!ONLY.length||ONLY.includes(v);
// stand at a point, looking at another
const look=(x,z,tx,tz,pitch,tf)=>`(()=>{const H=LR;if(!H||!H.Pl)return 0;H.x=${x};H.z=${z};const f=lrFloorAt(H.Pl,H.x,H.z,${'H.y'});H.yaw=Math.atan2(${tx}-(${x}),${tz}-(${z}));H.pitch=${pitch||0};H.vx=H.vz=0;IW_PPL.tfix=${tf===undefined?6.4:tf};return 1})()`;
// stand d metres in front of the i-th person that matches, looking at them (their room, floor and face height)
const face=(cond,d,pitch,side,tf)=>`(()=>{const RO=n=>(n.fig&&n.fig.L&&n.fig.L.role)||n.role,AC=n=>(n.fig&&n.fig.act)||n.act;const H=LR,n=(H.Pl.npc||[]).filter(n=>${cond})[0];if(!n)return 0;const y=n.yaw||0,a=y+(${side||0});H.x=n.x+Math.sin(a)*${d};H.z=n.z+Math.cos(a)*${d};H.y=n.y||0;H.room=n.room;H.yaw=Math.atan2(n.x-H.x,n.z-H.z);H.pitch=${pitch||0};H.vx=H.vz=0;IW_PPL.tfix=${tf===undefined?6.4:tf};return 1})()`;
const stat=async tag=>{const r=JSON.parse(await gev(A,'JSON.stringify({q:RGX.q,pp:{on:PPX.on,sh:!!PPX.sh,n:PPX.n,ik:PPX.ik,err:PPX.err},pb:{on:PBX.on,n:PBX.n,parts:PBX.parts,err:PBX.err},gl:G.getError(),wkp:{ready:WKP.ready,err:WKP.err,n:WKP.n},rrm:RRM.cnt.ppl})'));console.log('  '+tag+':',JSON.stringify(r));return r};
(async()=>{
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const ctx=await b.newContext({viewport:{width:1280,height:760},deviceScaleFactor:1});let perr=0;
  A=await guest('Peoplepilot',PID,{ctx});A.on('pageerror',()=>perr++);ok(await waitFor(/Pilots online: .*Peoplepilot/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  ok(await until(()=>gev(A,'RART.ok'),30000),'the art pack is in');
  await gev(A,SETUP);
  // ---- the station on foot
  await gev(A,`(()=>{openDock('home');dockClick('depotwalk','');return 1})()`);
  ok(await until(()=>gev(A,'!!(LR&&LR.Pl&&LR.Pl.rooms)&&WKP.ready'),30000),'the guest walks its station');await sleep(2500);
  console.log('  people:',await gev(A,`(()=>{const c={};for(const n of LR.Pl.npc){const k=(n.room||'')+':'+((n.fig&&n.fig.L.role)||n.role||'?')+':'+((n.fig&&n.fig.act)||n.act||'?');c[k]=(c[k]||0)+1}return JSON.stringify(c)})()`));
  // the guest spots as the plan made them (1029_gspots.js), to compare at the end
  await gev(A,'(()=>{window.__pl0=LR.Pl;return 1})()');const gs0=await gev(A,'JSON.stringify(LR.Pl.gspots||[])'),npc0=await gev(A,'JSON.stringify(LR.Pl.npc.filter(n=>!n.path).map(n=>[+n.x.toFixed(3),+n.z.toFixed(3),n.room||"",!!n.sit]))');
  if(want('tavern')){ok(await gev(A,at('tavern',.85,.85,3.55,-.1)),'tavern');await shoot('tavern')}
  if(want('bar')){ok(await gev(A,face("n.room==='tavern'&&RO(n)==='bar'",2.6,-.04,0,22.5)),'the bar');await shoot('bar');
    await gev(A,face("n.room==='tavern'&&n.sit",2.1,-.12,.5));await shoot('patrons')}
  if(want('conc')){await gev(A,at('conc',.2,.8,2.75,-.03));await shoot('conc');
    if(await gev(A,face("n.room==='conc'&&AC(n)==='talk'",2.4,-.02,1.2)))await shoot('talkers');
    if(await gev(A,face("n.room==='conc'&&RO(n)==='bar'",2.2,-.03,0)))await shoot('kiosk')}
  if(want('market')){await gev(A,at('market',.85,.85,3.55,-.08));await shoot('market')}
  if(want('shops')){if(await gev(A,face("/^gunshop/.test(n.room)",2.3,-.03,0)))await shoot('gunsmith');if(await gev(A,face("/^kitshop$/.test(n.room)",2.3,-.03,0)))await shoot('outfitter');
    if(await gev(A,face("n.room==='backroom'&&RO(n)==='guard'",2.2,-.03,0)))await shoot('guard');if(await gev(A,face("n.room==='backroom'&&RO(n)==='bar'",2.2,-.03,0)))await shoot('dealer')}
  if(want('hangar')){if(await gev(A,face("n.room==='hangar'&&AC(n)==='work'",2.6,-.05,.6)))await shoot('mechanic');if(await gev(A,face("n.room==='hangar'&&AC(n)==='talk'",2.6,-.03,1.3)))await shoot('hangar')}
  // ---- the checks on the people
  if(!ONLY.length||want('checks')){
    await gev(A,at('conc',.5,.5,2.75,-.03));await gev(A,'(()=>{IW_PPL.tfix=null;ppSet(true);pbSet(true);rgxSetQ("high");return 1})()');await sleep(2500);
    const st=await stat('station');
    ok(st.pp.sh&&st.wkp.ready&&st.wkp.err===0&&st.pp.err===0,'the people\'s shader takes the wardrobe, the eyes and the roll-off, and compiles (the skinned people draw)');
    ok(st.pp.n>10&&st.wkp.n>10,'the people of the concourse are dressed by the new pass ('+st.pp.n+' of '+st.wkp.n+' drawn)');
    ok(st.rrm>0,'the room\'s lamps still light the people (phase 5)');
    ok(st.gl===0&&perr===0,'no WebGL error, no page error');
    // who wears what
    const w=JSON.parse(await gev(A,`(()=>{const k={},sk={};let helmV=0;for(const n of LR.Pl.npc){const F=n.fig;if(!F||!F.L)continue;const sp=ppSpec(F,n);k[sp.kind]=(k[sp.kind]||0)+1;sk[F.L.S.join(',')]=1;if(F.L.vend&&wpHelm(F.L))helmV++}return JSON.stringify({k,skins:Object.keys(sk).length,helmV,vend:LR.Pl.npc.filter(n=>n.fig&&n.fig.L.vend).length})})()`));console.log('  wardrobe:',JSON.stringify(w));
    ok(Object.keys(w.k).filter(x=>x!=='0').length>=5&&w.skins>=6,'a station\'s people wear at least five kinds of clothes besides suits, in at least six skin tones ('+Object.keys(w.k).length+' kinds, '+w.skins+' tones)');
    ok(w.vend>=1&&w.helmV===0,'shopkeepers serve bare-headed ('+w.vend+')');
    // movement: clips in use, poses changing over time, not in lockstep
    await gev(A,`(()=>{if(!window.__pw){window.__pw=1;const o=wpPose;wpPose=function(bd,s){const S=o.apply(this,arguments);if(window.__rec&&s)window.__rec.push([s.c,+S[6*16+12].toFixed(4),+S[6*16+14].toFixed(4),+S[10*16+13].toFixed(4),+(s.t%97).toFixed(3)]);return S}}window.__rec=[];return 1})()`);await sleep(600);
    const r1=JSON.parse(await gev(A,'(()=>{const r=window.__rec;window.__rec=null;return JSON.stringify(r.slice(-WKP.n))})()'));await sleep(1800);await gev(A,'(()=>{window.__rec=[];return 1})()');await sleep(600);
    const r2=JSON.parse(await gev(A,'(()=>{const r=window.__rec;window.__rec=null;return JSON.stringify(r.slice(-WKP.n))})()'));
    const clips=[...new Set(r1.concat(r2).map(x=>x[0]))],moved=r1.filter((x,i)=>r2[i]&&(Math.abs(x[1]-r2[i][1])+Math.abs(x[2]-r2[i][2])+Math.abs(x[3]-r2[i][3]))>.002).length,idle=r1.filter(x=>x[0]==='Idle_Loop'),ph=new Set(idle.map(x=>x[4])).size;
    console.log('  motion:',JSON.stringify({n:r1.length,clips,moved,idle:idle.length,phases:ph}));
    ok(r1.length>10&&moved>=r1.length*.8,'the people move: '+moved+' of '+r1.length+' poses changed in two seconds');
    ok(clips.length>=4,'they use at least four clips at once ('+clips.join(', ')+')');
    ok(idle.length<3||ph>=idle.length-1,'no two people standing idle are at the same point of the loop ('+ph+' phases among '+idle.length+')');
    ok(st.pp.ik>0,'stances and reaches are in use ('+st.pp.ik+' arms placed this frame)');
    // the machines
    ok(st.pb.n>0&&st.pb.parts>st.pb.n&&st.pb.err===0,'the small machines draw with their turning parts ('+st.pb.n+' machines, '+st.pb.parts+' parts)');
    // Low: the models and clothes stay, the roll-off is off; the server's own page draws no people
    await gev(A,`(()=>{rgxSetQ('low');return 1})()`);await sleep(2500);const lo=await stat('low');
    ok(lo.pp.n>10&&lo.pp.err===0&&lo.gl===0&&lo.pb.n>0,'Low draws the new people and machines too, with no error');
    await gev(A,`(()=>{rgxSetQ('high');return 1})()`);await sleep(1500);
    ok((await sev('String(!!(typeof WKP==="object"&&WKP.gl))+" "+PPX.err+" "+PBX.err'))==='false 0 0','the server\'s own page draws no people and reports no error');
    // nothing moved: every person where the plan put them, the guest spots as they were
    // nothing moved: with the polish on and off, the same plan's people stand where they stood (a plan the station re-made in between is tried again)
    {const SN='JSON.stringify(LR.Pl.npc.filter(n=>!n.path).map(n=>[+n.x.toFixed(3),+n.z.toFixed(3),n.room||"",!!n.sit]))';let x=[],y=[],d=99,same=false;
      for(let k=0;k<4&&!(same&&d<=2);k++){await gev(A,'(()=>{window.__pl=LR.Pl;ppSet(false);return 1})()');await sleep(1500);x=JSON.parse(await gev(A,SN));await gev(A,'(()=>{ppSet(true);return 1})()');await sleep(1500);y=JSON.parse(await gev(A,SN));
        same=await gev(A,'window.__pl===LR.Pl');d=x.filter((q,i)=>JSON.stringify(q)!==JSON.stringify(y[i])).length}
      // one or two of the tavern's people change places by the game's own rules
      ok(same&&x.length===y.length&&d<=2,'every person stands and sits where the plan put them, with the polish off and on ('+x.length+' people, '+d+' moved by the game itself)')}
    {const g1=await gev(A,'JSON.stringify(LR.Pl.gspots||[])');ok(g1.length>2&&(g1===gs0||!(await gev(A,'window.__pl0===LR.Pl'))),'the visiting pilots\' spots are as the plan made them (1029)')}}
  // ---- the small machines, close: the camera rides beside one of each kind
  if(want('bots')){await gev(A,at('conc',.5,.5,2.75,-.03));await sleep(1200);
    console.log('  machines:',await gev(A,`JSON.stringify((LR.bots||[]).map(b=>(b.kind?'rc':'dr')+b.job+'@'+b.room))`));
    for(const[k,j]of[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]]){
      // one of this type, in the concourse if there is one, else wherever it works (the guest goes to its room first)
      const rm=await gev(A,`(()=>{clearInterval(window.__fol);const L=(LR.bots||[]).filter(b=>b.kind===${k}&&(b.job%3)===${j}),b=L.find(b=>b.room==='conc')||L.find(b=>b.room==='hangar')||L[0];window.__bot=b||null;return b?b.room:''})()`);
      if(rm){await gev(A,at(rm,.5,.5,0,0));await sleep(900)}
      const has=!!rm&&await gev(A,`(()=>{const b=window.__bot,D=${k?1.5:1.3};window.__fol=setInterval(()=>{const H=LR;if(!H||b._sx===undefined)return;const a=(b._yw||0)+.7;H.x=b._sx+Math.sin(a)*D;H.z=b._sz+Math.cos(a)*D;H.yaw=Math.atan2(b._sx-H.x,b._sz-H.z);H.pitch=Math.atan2(b._sy-(H.y+1.62),D)*.9;H.vx=H.vz=0},16);return b._sx!==undefined})()`);
      if(has){await sleep(600);await shoot('bot_'+(k?'rc':'dr')+j)}}
    await gev(A,'(()=>{clearInterval(window.__fol);return 1})()')}
  await gev(A,`(()=>{IW_PPL.tfix=null;try{lrLeave(true)}catch(e){}return 1})()`);await sleep(800);
  // ---- a destroyer's bridge and its crew
  if(want('bridge')){
    await gev(A,'(()=>{if(S.player.docked){dockTab="home";undock()}return 1})()');await sleep(3500);
    const d=JSON.parse(await sev(`(pid=>{let id=null,why='';try{const P=S.pilots[pid],sid=P.sector;devLedger(()=>{const t=makeEscort(P.faction||'${FAC}',sid,{},pid);id=t.id})}catch(e){why=String(e.message)}S.ledger0=ledger();return JSON.stringify({id,why})})('${PID}')`));console.log('  escort:',JSON.stringify(d));await sleep(3000);
    await sev(`(()=>{const g=MP.rp['${PID}'],w=worldOf(g);inW(w,()=>{const e=W.ents.find(x=>x.alive&&x.tok&&x.tok.id===${d.id});if(e){e.x=g.x+e.st.radius+500;e.y=g.y;e.z=g.z;e.vx=e.vy=e.vz=0}});return 1})()`);await sleep(2500);
    const seen=await gev(A,`(()=>{const F=W.ents.find(e=>e.role==='frigate'&&e.alive&&e.tok&&e.tok.id===${d.id});if(!F)return 'no';window._F=F;window._pin=setInterval(()=>{const p=W.player;if(S.player.docked)return;p.x=F.x-F.st.radius-150;p.y=F.y;p.z=F.z;p.vx=F.vx;p.vy=F.vy;p.vz=F.vz},40);return 'yes'})()`);await sleep(1500);
    const br=seen!=='yes'?'no ship':await gev(A,`(()=>{clearInterval(_pin);try{enterBridge(_F)}catch(e){return 'ERR '+e.message}return W.bridge?'ok':'no bridge'})()`);console.log('  bridge:',br);await sleep(2500);
    if(br==='ok'&&await gev(A,'!!W.bridge')){
      console.log('  seats:',await gev(A,'JSON.stringify(BRCREW.seats.map(s=>[s[0],+s[1].toFixed(1),+s[2].toFixed(1),+(s.yaw||0).toFixed(2)]))+" k "+BRCREW.k'));
      const seat=async(i,d,side)=>gev(A,`(()=>{const s=BRCREW.seats[${i}],B=W.bridge,a=(s.yaw||0)+${side};B.x=s[1]+Math.sin(a)*${d};B.z=s[2]+Math.cos(a)*${d};B.yaw=Math.atan2(s[1]-B.x,s[2]-B.z);B.pitch=-.18;B.panel=null;return 1})()`);
      await seat(0,2.6,2.2);await shoot('bridge_helm');await seat(1,2.6,-2.2);await shoot('bridge_weapons');
      await gev(A,`(()=>{const B=W.bridge;B.x=0;B.z=-7;B.yaw=0;B.pitch=-.1;return 1})()`);await shoot('bridge');
      const bs=await stat('bridge');ok(bs.wkp.err===0&&bs.pp.err===0&&bs.gl===0,'the bridge crew draw with the new pass, no error');
      // 1351: each seated crew member's hands on the console (within reach of the desk), as before
      ok(await gev(A,'BRCREW.ik&&BRHD&&BRCREW.ik===BRHD.ik'),'the bridge crew\'s hands are still placed on their consoles (1351)');
      await gev(A,`(()=>{try{exitBridge()}catch(e){W.bridge=null}return 1})()`);await sleep(1500)}
    else ok(false,'the guest stands on its escort\'s bridge')}
  // ---- a wreck, on foot: its security robots
  if(want('wreck')){
    await gev(A,'(()=>{if(S.player.docked){dockTab="home";undock()}return 1})()');await sleep(3000);
    let w=null;for(let k=0;k<4&&!w;k++){const r=await sev(`(pid=>{let w=null,why='';try{runAs(pid,()=>{let t,e;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{});e=W.ents.find(x=>x.alive&&x.tok===t);if(e){e.load=e.load||{};e.load.fe=(e.load.fe||0)+80}});if(!e){why='no live destroyer in '+W.sid;S.frigates=S.frigates.filter(x=>x!==t);return}w=makeWreck(e);if(!w)why='no wreck made';e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)})}catch(e){why=String(e.message)}S.ledger0=ledger();return JSON.stringify(w?{id:w.id,x:w.x,y:w.y,z:w.z,R:w.R}:{why,docked:S.pilots[pid].docked||0})})('${PID}')`);
      try{w=JSON.parse(r)}catch(e){w=null}if(w&&w.id===undefined){console.log('  wreck not made:',JSON.stringify(w));w=null;await sleep(4000)}}
    ok(!!w,'a destroyer\'s wreck beside the guest');
    if(w){await sleep(3000);let on=false;
      // come alongside and go aboard (tried again if the server had not yet put the guest beside the wreck)
      for(let k=0;k<3&&!on;k++){await gev(A,`(()=>{const p=W.player;p.x=${w.x}+${w.R}+60;p.y=${w.y};p.z=${w.z};p.vx=p.vy=p.vz=0;return 1})()`);await sleep(1500+k*1500);await gev(A,'(()=>{asbKey();return 1})()');
        on=await until(()=>gev(A,'!!(LR&&LR.Pl&&LR.Pl.rl&&LR.Pl.rl.length)'),20000)}
      ok(on,'the guest goes aboard the wreck on foot');
      if(on){await sleep(2500);
      await sev(`(()=>{clearInterval(window.__safe);window.__safe=setInterval(()=>{try{const R=SRUN['${PID}'],B=R&&R.H&&R.H.bd;if(!B)return;B.hp=BRD.hp;for(const f of B.foes){f.nextShot=1e12;f.hp=Math.max(f.hp||0,400)}}catch(e){}},100);return 1})()`);
      console.log('  aboard:',await gev(A,`JSON.stringify({foes:LR&&LR.bd?LR.bd.foes.map(f=>f.k+(f.dead?':dead':'')+(f.off?':off':'')):null,drone:!!(LR&&LR.bd&&LR.bd.drone),npc:(LR.Pl.npc||[]).length})`));
      const rb=await gev(A,`(()=>{clearInterval(window.__fol);const f=LR&&LR.bd&&LR.bd.foes.filter(f=>f.k==='robot'&&!f.emp)[0];if(!f)return 0;window.__fol=setInterval(()=>{const H=LR;if(!H)return;const a=(f.yaw||0)+.55;H.x=f.x+Math.sin(a)*3.1;H.z=f.z+Math.cos(a)*3.1;H.y=f.y||0;H.yaw=Math.atan2(f.x-H.x,f.z-H.z);H.pitch=-.12;H.vx=H.vz=0},16);return 1})()`);
      if(rb){await sleep(800);await shoot('robot',['high','old']);console.log('  robot run:',await gev(A,'JSON.stringify({walk:!!(LR&&LR.bd),art:IW_ART.on,q:!!_pbRQ,foes:LR&&LR.bd?LR.bd.foes.map(f=>f.k+(f.emp?":emp":"")+(f.dead?":dead":"")):0})'));const rs=await stat('wreck');ok(rs.pb.err===0&&rs.gl===0&&await gev(A,'!!MESH.pb_robot_body&&!!MESH.pb_robot_legU'),'the security robot draws in parts (body, head, legs), no error')}
      else console.log('  no security robot aboard this wreck (not shot)');
      await sev('(()=>{clearInterval(window.__safe);return 1})()');await gev(A,`(()=>{clearInterval(window.__fol);try{lrLeave(true)}catch(e){}return 1})()`);await sleep(1500)}}}
  // ---- a colony's street
  if(want('colony')){
    const PID2='guest0002';A=await guest('Streetpilot',PID2,{ctx:await b.newContext({viewport:{width:1280,height:760},deviceScaleFactor:1}),port:'hp'});A.on('pageerror',()=>perr++);ok(await waitFor(/Pilots online: .*Streetpilot/,90000),'a second guest joins at Hollow Point');
    ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)&&RART.ok'),60000),'docked, the art pack in');await gev(A,SETUP);
    const c=JSON.parse(await sev(`(()=>{const P=S.pilots.${PID2};let c=(S.cols||[]).find(c=>c.sid===P.sector)||(S.cols||[])[0];if(!c)return JSON.stringify({none:1});P.docked='col';P.colId=c.id;return JSON.stringify({col:c.id,sid:c.sid,psec:P.sector,stage:c.stage})})()`));
    console.log('  colony:',JSON.stringify(c));await sleep(2500);
    if(c.col!==undefined){await gev(A,`(()=>{S.player.docked='col';S.player.colId=${JSON.stringify(c.col)};return 1})()`);
      console.log('  colwalk:',await gev(A,`(()=>{try{dockClick('colwalk','')}catch(e){return 'ERR '+e.message}return String(!!LR)})()`));await sleep(3500);
      if(!(await gev(A,'!!(LR&&LR.Pl&&LR.Pl.rooms)'))){await gev(A,`(()=>{try{htEnter()}catch(e){}return 1})()`);await sleep(2500);
        await gev(A,`(()=>{if(!HT)return 0;const st=htPlan(HT.li).st,d=st.find(s=>s.id==='door');HT.x=d.x;HT.z=d.z;window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF',bubbles:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyF',bubbles:true}));return 1})()`);await sleep(3500)}
      if(await gev(A,'!!(LR&&LR.Pl&&LR.Pl.rooms)&&WKP.ready')){await sleep(1500);
        console.log('  townsfolk:',await gev(A,`(()=>{const c={};for(const n of LR.Pl.npc){const k=(n.room||'')+':'+((n.fig&&n.fig.L.role)||n.role||'?')+':'+((n.fig&&n.fig.act)||n.act||'?');c[k]=(c[k]||0)+1}return JSON.stringify(c)})()`));
        await gev(A,`(()=>{const H=LR,R=H.Pl.rooms.street||Object.values(H.Pl.rooms).find(R=>R.sky);if(!R)return 0;H.x=(R.x0+R.x1)/2+1.5;H.z=R.z0+20;H.y=R.y||0;H.yaw=.05;H.pitch=.03;H.room=R.id;IW_PPL.tfix=6.4;return 1})()`);await shoot('street');
        if(await gev(A,face("!n.path&&!n.sit&&n.fig&&(n.fig.L.role==='civ'||n.fig.L.role==='bar')",2.4,-.03,.5)))await shoot('townsfolk');
        const sr=await stat('street');ok(sr.pp.err===0&&sr.gl===0&&sr.pp.n>0,'the colony\'s townsfolk draw with the new pass ('+sr.pp.n+'), no error')}
      else ok(false,'the guest walks the colony\'s street')}}
  ok(perr===0,'no page error on either guest');
  if(process.env.DBG)console.log('  dbg:',await gev(A,process.env.DBG));
  console.log('  shots:',shots.join(' '));
  await b.close();await stopServer();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0)})().catch(async e=>{console.error(e);try{await stopServer()}catch(_){}process.exit(2)});
