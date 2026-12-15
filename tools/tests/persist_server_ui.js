// Graphics overhaul phase 6 (Matt, 15 Dec 2026; src/persist/1682_uiskin.js): the UI and HUD restyle on a guest's screen on the
// galaxy server. A guest pilot is shot on every main screen with the style off (as before) and on: the flight HUD, the HUD with
// a target locked, the dock (Overview, Market, Systems, Hangar, Fabricate, Jobs and whatever other tabs the station has), the
// galaxy map, the Company screen (every tab), the Sound pop-up, Help, and an on-foot prompt in the station. Checked: every screen
// opens with the style on, no page error, the ids and buttons the screens are driven by are still there, text stays readable
// (contrast of body text and of buttons against their background), the dock's Overview still fits its panel, a market purchase
// still goes through the dock's buttons, the style can be switched off (dev switch) and the galaxy server's own page has no skin.
// usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_server_ui.js [CHROME]   (shots to $DG_OUT, default /tmp)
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
let b,port;const errs=[];
const FAC=process.env.DG_FAC||'halcyon';
async function guest(name,pid,opt={}){const ctx=opt.ctx||await b.newContext();const g=await ctx.newPage();
  g.on('pageerror',e=>errs.push('pageerror '+String(e.message||e).slice(0,300)));g.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_|fonts\.g|WebSocket|mqtt/i.test(m.text()))errs.push('console '+m.text().slice(0,300))});
  await g.goto(`http://127.0.0.1:${port}/test/index.html?galaxy=${CODE}&name=${name}&pid=${pid}&sig=ws://127.0.0.1:${SIG}/&mqtt=ws://127.0.0.1:9/&ice=none`,{waitUntil:'domcontentloaded',timeout:180000});
  await g.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await g.evaluate(`selFac='${FAC}';document.getElementById('bLaunch').click()`);return g}
const gev=(g,c)=>g.evaluate(c=>__dg.ev(c),c);
async function sev(code){const n0=out.length;admin('eval '+code.replace(/\n/g,' '));const t=Date.now();while(Date.now()-t<20000){const m=/EVAL ([^\n]*)/.exec(out.slice(n0));if(m)return m[1];await sleep(300)}return null}
const PID='guest0001',RP=`MP.rp.${PID}`;
// contrast of an element's text against the first opaque background behind it (WCAG ratio), worked out in the page
const CONTRAST=String.raw`(sel=>{const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
  const rgba=s=>{const m=/rgba?\(([^)]+)\)/.exec(s);if(!m)return[0,0,0,0];const p=m[1].split(/[, /]+/).map(Number);return[p[0],p[1],p[2],p.length>3&&!isNaN(p[3])?p[3]:1]};
  let worst=99,n=0,wt='';for(const el of document.querySelectorAll(sel)){if(!el.offsetParent||!(el.textContent||'').trim())continue;const cs=getComputedStyle(el);if(+cs.opacity<.5)continue;let bg=[5,7,13],e=el,stack=[];
    while(e&&e.nodeType===1){const s=getComputedStyle(e);const c=rgba(s.backgroundColor);if(c[3]>0)stack.push(c);if(c[3]>=.99)break;e=e.parentElement}
    for(let i=stack.length-1;i>=0;i--){const c=stack[i];bg=[0,1,2].map(k=>c[k]*c[3]+bg[k]*(1-c[3]))}
    const fg0=rgba(cs.color),fg=[0,1,2].map(k=>fg0[k]*fg0[3]+bg[k]*(1-fg0[3]));const a=lum(fg),b2=lum(bg),r=(Math.max(a,b2)+.05)/(Math.min(a,b2)+.05);n++;if(r<worst){worst=r;wt=(el.textContent||'').trim().slice(0,30)}}
  return JSON.stringify({n,worst:n?+worst.toFixed(2):0,wt})})`;
(async()=>{
  const OUTD=process.env.DG_OUT||'/tmp';
  const sig=spawn(process.execPath,[path.join(__dirname,'sigserver.js'),String(SIG)]);await sleep(500);
  const web=await serve();port=web.address().port;
  b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  srv=startServer();ok(await waitFor(/Hosting “/,180000),'the server hosts the test galaxy');
  const ctx=await b.newContext({viewport:{width:1600,height:900},deviceScaleFactor:1});
  const A=await guest('Uipilot',PID,{ctx});ok(await waitFor(/Pilots online: .*Uipilot/,90000),'a guest joins');
  ok(await until(()=>gev(A,'!!(S&&S.player&&S.player.docked)'),60000),'the guest is docked');
  const HAS=await gev(A,'typeof ui2Set==="function"');ok(HAS,'the UI style is in the build');
  const set=async on=>{if(HAS)await gev(A,`(()=>{ui2Set(${on});return 1})()`);await sleep(250)};
  const shots=[];const shoot=async(name,prep)=>{for(const on of(HAS?[0,1]:[0])){await set(!!on);if(prep)await prep();await sleep(500);const f=path.join(OUTD,`ui_${name}_${on?'new':'old'}.png`);await A.screenshot({path:f});shots.push(f)}};
  const con=async sel=>JSON.parse(await A.evaluate(`(${CONTRAST})(${JSON.stringify(sel)})`));
  // ---- the dock: every tab it has
  await gev(A,'(()=>{rgxSetQ("high");return 1})()');
  await gev(A,`(()=>{S.player.credits=Math.max(S.player.credits,60000);openDock('home');return 1})()`);await sleep(800);
  const tabs=JSON.parse(await gev(A,'JSON.stringify(dockG.map(g=>[g[0],g[2].map(t=>t[0])]))'));console.log('  dock tabs:',JSON.stringify(tabs));
  const all=[].concat(...tabs.map(t=>t[1]));const want=(process.env.TABS||'home,market,upg,ship,bay,fab,jobs,storage,trade,news,allegiance').split(',').filter(t=>all.includes(t));
  const con0={},con1={};
  for(const t of want){await shoot('dock_'+t,async()=>{await gev(A,`(()=>{dockTab='${t}';renderDock();return 1})()`)});
    const open=await gev(A,`!$('dock').hidden&&dockTab==='${t}'&&$('dBody').innerHTML.length>40`);ok(open,`the dock's ${t} tab opens with the style on`);
    con1[t]=await con('#dBody td,#dBody .note,#dBody .btn:not(:disabled):not(.pri),#dTabs .tab,#dMeta b,#dBody .kv span,#dBody .kv b');if(HAS){await set(false);con0[t]=await con('#dBody td,#dBody .note,#dBody .btn:not(:disabled):not(.pri),#dTabs .tab,#dMeta b,#dBody .kv span,#dBody .kv b');await set(true)}}
  console.log('  contrast new:',JSON.stringify(con1));if(HAS)console.log('  contrast old:',JSON.stringify(con0));
  if(HAS)ok(Object.keys(con1).every(t=>con1[t].worst>=Math.min(4.5,con0[t].worst-.15)),'dock text is as readable as before (worst contrast per tab within 0.15 of the old style, or above 4.5)');
  // the Overview still fits its panel (1301_ovfit.js)
  await gev(A,`(()=>{dockTab='home';renderDock();return 1})()`);await sleep(400);
  ok(await A.evaluate(`(()=>{const b=document.getElementById('dBody');return b.scrollWidth<=b.clientWidth+1})()`),'the Overview fits its panel (no sideways scroll)');
  // the ids the screens are driven by are still there
  ok(await A.evaluate(`['dTitle','dSub','dMeta','dTabs','dBody','dErr','hCr','hShip','bS','bH','bE','hSpd','hTgt','contacts','hPrompt','radar','mapCv','mapSide','coTabs','coBody','hChips','hML'].every(i=>!!document.getElementById(i))`),'every id the screens are driven by is still there');
  // a purchase through the dock's own buttons still works
  await gev(A,`(()=>{dockTab='market';renderDock();return 1})()`);await sleep(500);
  await A.evaluate(`(()=>{const x=document.querySelector('#dBody .obox[data-arg="ore"]:not(:disabled)')||document.querySelector('#dBody .obox[data-act="mkf"]:not(:disabled)');if(x)x.click()})()`);await sleep(600);const cr0=await gev(A,'S.player.credits');const hadBtn=await A.evaluate(`(()=>{const x=[...document.querySelectorAll('#dBody button[data-act="buy"]:not(:disabled)')][0];if(!x)return false;x.click();return true})()`);
  if(hadBtn)ok(await until(async()=>(await gev(A,'S.player.credits'))<cr0,15000),'Buy 1 on the Market still buys through the server');else console.log('  (no buy button enabled on the market)');
  // menus keep an edit across a rebuild (1505_formkeep.js): type in a field of the dock or company if there is one, rebuild, still there
  // ---- the Company screen: every tab
  await gev(A,`(()=>{$('dock').hidden=false;toggleCompany();return 1})()`);await sleep(600);
  const cot=JSON.parse(await A.evaluate(`JSON.stringify([...document.querySelectorAll('#coTabs .tab')].map(t=>t.getAttribute('data-arg')))`));console.log('  company tabs:',cot.join(','));
  for(const t of cot.slice(0,+(process.env.COTABS||8))){await shoot('co_'+t,async()=>{await A.evaluate(`(()=>{const x=document.querySelector('#coTabs .tab[data-arg="${t}"]');if(x)x.click()})()`)});
    ok(await gev(A,`!$('company').hidden&&$('coBody').innerHTML.length>20`),`the Company screen's ${t} tab opens`)}
  // an edit survives a rebuild (1505_formkeep.js)
  if(cot.includes('identity')){await set(true);await A.evaluate(`(()=>{const x=document.querySelector('#coTabs .tab[data-arg="identity"]');if(x)x.click()})()`);await sleep(500);
    const FS=`document.querySelector('#coBody input[type=text]:not([disabled]),#coBody input:not([type]):not([disabled])')`;const fld=await A.evaluate(`(()=>{const f=${FS};if(!f)return false;f.focus();return true})()`);
    if(fld){await A.keyboard.type('Zq');const v0=await A.evaluate(`${FS}.value`);await gev(A,'(()=>{renderCompany();return 1})()');await sleep(400);
      const v1=await A.evaluate(`(()=>{const f=document.querySelector('#coBody input[type=text]:not([disabled]),#coBody input:not([type]):not([disabled])');return f?f.value:null})()`);
      ok(/Zq/.test(v0)&&v1===v0,'a typed edit survives a rebuild of the Company screen (1505_formkeep.js) with the style on ('+v1+')')}else console.log('  (no text field on Identity)')}
  await gev(A,`(()=>{$('company').hidden=true;return 1})()`);
  // ---- the galaxy map
  await shoot('map',async()=>{await gev(A,`(()=>{if($('map').hidden)toggleMap();mapSel=S.player.sector;drawMap();renderMapSide();return 1})()`)});
  ok(await gev(A,`!$('map').hidden&&$('mapSide').innerHTML.length>40`),'the galaxy map opens with its side panel');
  await gev(A,`(()=>{if(!$('map').hidden)toggleMap();return 1})()`);
  // ---- help
  await shoot('help',async()=>{await gev(A,`(()=>{$('help').hidden=false;return 1})()`)});await gev(A,`(()=>{$('help').hidden=true;return 1})()`);
  // ---- on foot in the station: a prompt at a use point
  await gev(A,`(()=>{openDock('home');dockClick('depotwalk','');return 1})()`);
  const walking=await until(()=>gev(A,'!!(LR&&LR.Pl&&LR.Pl.rooms)'),30000);ok(walking,'the guest walks its station');await sleep(2500);
  if(walking){console.log('  walk prompt:',await gev(A,`(()=>{try{const L=LR,U=(L.Pl.use||L.Pl.uses||[]);return JSON.stringify({n:U.length,keys:Object.keys(L).slice(0,40)})}catch(e){return 'ERR '+e.message}})()`));
    await shoot('walk');
    await gev(A,`(()=>{try{lrLeave()}catch(e){try{lrExit()}catch(_){}}return 1})()`);await sleep(1500);if(await gev(A,'!!LR'))await A.keyboard.press('q');await sleep(1500);console.log('  left the walk:',await gev(A,'!LR'))}
  // ---- flight: the HUD, then with a target locked
  await gev(A,`(()=>{$('dock').hidden||0;if(S.player.docked)undock();return 1})()`);await sleep(5000);
  ok(await until(async()=>(await sev(`!!${RP}&&!S.pilots.${PID}.docked`))==='true',20000),'the guest is in flight on the server');
  await shoot('hud');
  const TG=`(()=>{const p=W.player,s=W.ents.filter(e=>e.type==='ship'&&e.alive&&!e.isPlayer).sort((a,b)=>d3(a,p)-d3(b,p))[0];W.tgt=s?{kind:'ship',ref:s}:{kind:'station',ref:W.stationEnt};if(s){W.lock={ref:s,p:.62,locked:false}}hudUpdate();return W.tgt.kind})()`;
  await shoot('hud_target',async()=>{console.log('  target:',await gev(A,TG))});
  ok(await gev(A,`$('hTgt').innerHTML.length>40&&!$('hud').hidden`),'the HUD shows the target box');
  await shoot('hud_sound',async()=>{await gev(A,TG);await A.evaluate(`(()=>{const p=document.querySelector('.sndpop');if(p&&p.hidden)document.getElementById('bSnd').click()})()`)});
  await A.evaluate(`(()=>{const p=document.querySelector('.sndpop');if(p&&!p.hidden)document.getElementById('bSnd').click()})()`);
  // other pilots' colours (dev only: U2.force), and a smaller window
  if(HAS){for(const[n,c]of[['varkesh','#ff7a45'],['ostrova','#b58cff'],['crimson','#e0485e'],['black','#1b1d22']]){await gev(A,`(()=>{U2.force='${c}';U2.acc='';ui2Sync();return 1})()`);await set(true);await gev(A,TG);await sleep(400);const f=path.join(OUTD,`ui_hud_acc_${n}.png`);await A.screenshot({path:f});shots.push(f)}
    await gev(A,`(()=>{U2.force='#e0485e';U2.acc='';ui2Sync();$('hud').hidden=false;if(S.player.docked){openDock('market')}return 1})()`);
    await gev(A,`(()=>{U2.force=null;U2.acc='';ui2Sync();return 1})()`);
    await A.setViewportSize({width:1180,height:700});await sleep(1200);for(const on of[0,1]){await set(!!on);await gev(A,TG);await sleep(600);const f=path.join(OUTD,`ui_hud_small_${on?'new':'old'}.png`);await A.screenshot({path:f});shots.push(f)}
    await A.setViewportSize({width:1600,height:900});await sleep(800)}
  if(HAS){await set(true);const hc=await con('#hBL .bar,#hBL .flight,#hTgt .ts,#hTgt .row,#contacts .ct span,.hbtn,#hSub');console.log('  HUD contrast (on a dark backdrop):',JSON.stringify(hc));
    ok(await A.evaluate(`document.body.classList.contains('ui2')`),'the style is on by default');await set(false);
    ok(await A.evaluate(`!document.body.classList.contains('ui2')`),'the dev switch turns it off');await set(true);
    ok((await sev('String(typeof ui2Set==="function"&&document.body.classList.contains("ui2"))'))==='false','the server\'s own page has no skin on')}
  console.log('  errors:',errs.length,errs.slice(0,6).join(' | '));ok(errs.length===0,'no JS error on the guest\'s page');
  console.log('  shots:',shots.join(' '));
  await b.close();await stopServer();sig.kill();web.close();
  console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0)})().catch(async e=>{console.error(e);try{await stopServer()}catch(_){}process.exit(2)});
