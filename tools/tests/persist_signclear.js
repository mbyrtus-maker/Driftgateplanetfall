// usage: node tools/tests/persist_signclear.js   (DG_OUT=<folder> keeps before/after screenshots; DG_GAME=<file> tests another
// build; DG_V=1 lists what crossed each sign; DG_ONLY=<text> runs only the places whose name contains it: a full run is
// about 10 minutes, so run own_, neutral, pirate, halcyon, varkesh and ostrova side by side)
// Tests the persistent test copy, test/index.html (src/persist/2111_signclear.js; build with tools/build.py --persist).
// Nothing crosses a door's sign (Matt, 26 Dec 2026: "There's lines in front of the signs at stations and colonies").
// Every power's Station and Depot, the freeport, the Unbound haven, your own Depot and level 5 Station, and the colonies
// (Outpost to Metropolis, every district): each plan is built with the fix off (IW_SGC.off) and on. From places a pilot stands
// (3, 6 and 10 m out, square on and to each side) sight lines run to points across each door sign, against the room's real
// triangles; whatever stops one within 1 m of the sign is listed (further off it is furniture, a stall's canopy; a staircase's own
// rails in the stairwell don't count). With the fix on there must be none, the walk still reaches
// every station it did, and the ledger is exact.
const path=require('path'),{chromium}=require('playwright');
const GAME='file://'+path.resolve(process.env.DG_GAME||path.join(__dirname,'..','..','test','index.html')),OUT=process.env.DG_OUT,ONLY=process.env.DG_ONLY||'';
const LED=`(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()`;
const HOOK=`(()=>{const X=window.__sg={signs:[],d:null};
  {const o=iwBuild;iwBuild=function(){X.signs=[];X.d=null;return o.apply(this,arguments)}}
  {const o=iwSignOff;iwSignOff=function(D,R2,oo,hz,t,sc,bw,by){const r=o.apply(this,arguments);X.signs.push({lab:R2===D.A?D.la:D.lb,room:R2.id,hz,o:oo,sc,bw,by,p:(hz?D.z:D.x)+oo*(r+.05),x0:R2.x0,x1:R2.x1,z0:R2.z0,z1:R2.z1,y:R2.y});return r}}
  {const o=lrBake;lrBake=function(d){X.d=Float32Array.from(d);return o.apply(this,arguments)}}
  htLock=function(){};return 1})()`;
const AUD=`(()=>{const X=window.__sg,d=X.d,out=[];let rays=0;
  for(const s of X.signs){if(s.room==='stair')continue;const T=[];
    // each triangle in the sign's own frame: a along the wall, y up, q out from the sign
    const A=i=>s.hz?d[i]:d[i+2],Q=i=>((s.hz?d[i+2]:d[i])-s.p)*s.o;
    for(let i=0;i<d.length;i+=30){const q=[Q(i),Q(i+10),Q(i+20)],qm=Math.max(...q);if(qm<.03||Math.min(...q)>1)continue;const a=[A(i),A(i+10),A(i+20)];if(Math.max(...a)<s.sc-s.bw/2-4||Math.min(...a)>s.sc+s.bw/2+4)continue;const y=[d[i+1],d[i+11],d[i+21]];if(Math.max(...y)<s.by-1.7||Math.min(...y)>s.by+.4)continue;T.push([a,y,q,[d[i+6],d[i+7],d[i+8]]])}
    const lo=(s.hz?s.x0:s.z0)+.4,hi=(s.hz?s.x1:s.z1)-.4,far=(s.o>0?(s.hz?s.z1:s.x1)-s.p:s.p-(s.hz?s.z0:s.x0))-.4,hit={};let n=0,m=0;
    for(const D of[3,6,10])for(const L of[-.6,0,.6]){const ea=s.sc+L*D,ey=s.y+1.65;if(D>far||ea<lo||ea>hi)continue;
      for(let i=0;i<41;i++)for(const v of[-.12,.12]){const pa=s.sc+s.bw*.96*(i/40-.5),py=s.by+v;m++;rays++;const O=[ea,ey,D],V=[pa-ea,py-ey,-D+.02];
        for(const t of T){const e1=[t[0][1]-t[0][0],t[1][1]-t[1][0],t[2][1]-t[2][0]],e2=[t[0][2]-t[0][0],t[1][2]-t[1][0],t[2][2]-t[2][0]],P=[V[1]*e2[2]-V[2]*e2[1],V[2]*e2[0]-V[0]*e2[2],V[0]*e2[1]-V[1]*e2[0]],k=e1[0]*P[0]+e1[1]*P[1]+e1[2]*P[2];if(Math.abs(k)<1e-9)continue;
          const S=[O[0]-t[0][0],O[1]-t[1][0],O[2]-t[2][0]],u=(S[0]*P[0]+S[1]*P[1]+S[2]*P[2])/k;if(u<0||u>1)continue;const W=[S[1]*e1[2]-S[2]*e1[1],S[2]*e1[0]-S[0]*e1[2],S[0]*e1[1]-S[1]*e1[0]],w=(V[0]*W[0]+V[1]*W[1]+V[2]*W[2])/k;if(w<0||u+w>1)continue;const r=(e2[0]*W[0]+e2[1]*W[1]+e2[2]*W[2])/k;if(r<=0||r>=.985)continue;
          const q=D+V[2]*r;if(q>1)continue;const h=[(ea+V[0]*r-s.sc).toFixed(1),(ey+V[1]*r-s.y).toFixed(1),q.toFixed(1)].join(',')+' @'+D+'/'+L+' c'+t[3].map(c=>c.toFixed(2)).join('/');hit[h]=(hit[h]||0)+1;n++;break}}}
    if(n)out.push({lab:s.lab,room:s.room,n,m,hz:s.hz,o:s.o,sc:s.sc,p:s.p,y:s.y,by:s.by,at:Object.entries(hit).sort((a,b)=>b[1]-a[1]).slice(0,5)})}
  return JSON.stringify({signs:X.signs.length,rays,out})})()`;
const OWN_DEPOT=`(()=>{const P=S.player;if(P.docked)undock();P.rp=5000;const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&canBuildIn(id,'player')&&S.sectors[id].ast.filter(a=>oreTotal(a)>=60&&!a.rift).length>=3);exitSector();P.sector=sid;P.docked=null;enterSector(sid);
      const a=S.sectors[sid].ast.filter(r=>oreTotal(r)>=60&&!r.rift)[0],e=W.player;e.x=a.x+astR(a)+200;e.y=a.y;e.z=a.z;P.cls='bulker';fitOf(P);refreshPlayerStats();devLedger(()=>{P.cargo={frame:3,plate:6,fe:20}});lairBuildB();const L=lairsOf(P)[0];S.T=L.build+1;lairWorldB(.1);lairDock(L);dockAction('mv','fe:in:all');dockAction('depotup');return 1})()`;
const OWN_STATION=`(()=>{const P=S.player,R=S.stations[P.sector],d=devOf(R);devLedger(()=>{d.life=3;d.store=2;d.prod=2;d.def=3;d.armor=3;d.hangar=3;applyDev(R);inv.addAll(R.stock,STA.cost);inv.add(R.stock,'frame',6);inv.add(R.stock,'plate',120);inv.add(R.stock,'coil',30)});const H=LR,s=H.st.find(s=>s.id==='up');H.x=s.x;H.z=s.z;H.y=s.y;H.room='cc';lrUse();lrPanelKey(2);return 1})()`;
const COLONY=`(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector='hp';P.docked=null;enterSector('hp');pfToSurf(W.player);let c=coOf('hp');if(!c)c=coMake('halcyon','hp',2,0,{});P.stand=P.stand||{};P.stand.halcyon=30;return 1})()`;
const STATIONS=`(()=>{const o={};for(const sid in S.stations){const R=S.stations[sid];if(!R||!(R.hull>0))continue;const k=R.owner+(R.kind==='core'?':core':R.kind==='hive'?':hive':'');if(!o[k])o[k]=sid}return JSON.stringify(o)})()`;
const fails=[],J=JSON.stringify,chk=(name,ok,info)=>{console.log((ok?'ok   ':'FAIL ')+name+(info?' · '+(typeof info==='string'?info:J(info)):''));if(!ok)fails.push(name)};
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1280,height:760}}),errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto(GAME+'?name=Tester',{waitUntil:'domcontentloaded'});await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  // the test page refuses a solo game (1820_nosolo.js): the rooms are built by the same code on a guest's screen
  await pg.evaluate("__dg.ev('nsBlock=function(){return false};1')");await pg.evaluate("document.getElementById('mpName').value='Tester';document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
  await pg.waitForFunction('window.__dg&&__dg.ev("!!(S&&S.player)")',null,{timeout:30000});
  const ev=c=>pg.evaluate(c=>__dg.ev(c),c),evJ=async c=>JSON.parse(await ev(c)),MISS='JSON.stringify(iwReach(LR).miss)';
  await ev('coDefault(S.player)');await ev(HOOK);
  const rebuild=off=>ev(`(()=>{if(typeof IW_SGC==='object')IW_SGC.off=${off?1:0};const H=LR;H.key=null;H.rm=null;H.site.refresh(H);H.rm=H.site.build(H);return 1})()`);
  const shot=async(name,h)=>{if(!OUT)return;const s=h.sc+1.5,c=h.p+h.o*4.5,[x,z,tx,tz]=h.hz?[s,c,h.sc,h.p]:[c,s,h.p,h.sc];
    await ev(`(()=>{const H=LR;H.x=${x};H.z=${z};H.y=${h.y};H.yaw=${Math.atan2(tx-x,tz-z)};H.pitch=.3;const f=lrFloorAt(H.Pl,H.x,H.z,H.y);if(f)H.room=f.room;return 1})()`);await pg.waitForTimeout(1500);
    try{await pg.screenshot({path:path.join(OUT,name),timeout:90000})}catch(e){console.log('  (no screenshot: '+String(e).slice(0,80)+')')}};
  const place=async name=>{if(!name.includes(ONLY))return;
    await rebuild(true);const A=await evJ(AUD),m0=await evJ(MISS),h=A.out.slice().sort((p,q)=>q.n-p.n)[0];if(h)await shot(name+'_before.png',h);
    await rebuild(false);const B=await evJ(AUD),m1=await evJ(MISS);if(h)await shot(name+'_after.png',h);
    console.log(`  ${name}: ${A.signs} signs, ${A.rays} sight lines; crossed before ${J(A.out.map(q=>[q.lab,q.n]))}; after ${J(B.out.map(q=>[q.lab,q.n]))}`);
    if(process.env.DG_V)for(const q of A.out)console.log('     before',q.lab,q.room,J(q.at));
    chk(name+': nothing crosses a door sign',!B.out.length,B.out.length?B.out.map(q=>[q.lab,q.room,q.at.slice(0,3)]):'');
    chk(name+': every station reachable as before',J(m0.sort())===J(m1.sort()),J(m0)===J(m1)?'':m1)};
  const walk=async(name,act)=>{const m=await ev(`(()=>{try{dockClick('${act}','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()`);await pg.waitForTimeout(1200);if(m!=='in'){chk(name+': walk opens',false,String(m));return}await place(name)};
  const L=await evJ(STATIONS);
  for(const key of['halcyon:core','varkesh:core','ostrova:core','halcyon','varkesh','ostrova','neutral','pirate']){const sid=L[key],nm=key.replace(':','_');if(!nm.includes(ONLY))continue;if(!sid){console.log(`  (no ${key} station in this galaxy)`);continue}
    await ev(`(()=>{if(LR)lrLeave(true);const P=S.player;if(P.docked)undock();exitSector();P.sector=${J(sid)};P.docked=null;enterSector(${J(sid)});const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');return 1})()`);await pg.waitForTimeout(800);await walk(nm,'depotwalk')}
  // your own Depot, raised to a level 5 Station (as colclear.py does)
  if('own_depot own_station_L5'.includes(ONLY)){await ev('(()=>{if(LR)lrLeave(true);return 1})()');await pg.waitForTimeout(500);await ev(OWN_DEPOT);await pg.waitForTimeout(1000);await walk('own_depot','depotwalk');
    await ev(OWN_STATION);await pg.waitForTimeout(1500);await ev("(()=>{lrPanel(null);for(const k of['market','yard','storage','defence','hangar'])dockAction('stabld',S.player.sector+':'+k);return dockErr})()");await pg.waitForTimeout(1500);await place('own_station_L5');
    chk('ledger exact',await ev(LED)==='exact')}
  await ev('(()=>{if(LR)lrLeave(true);return 1})()');await pg.waitForTimeout(500);await ev(COLONY);
  for(const owner of['halcyon','varkesh','ostrova'])for(const stage of[0,1,2,3]){const nm=`colony_${owner}_${stage}`;if(ONLY&&!nm.includes(ONLY)&&!ONLY.startsWith(nm))continue;
    await ev(`(()=>{if(LR)lrLeave(true);if(HT)htLeave(true);const P=S.player;if(P.docked)undock();const c=coOf('hp');c.stage=${stage};c.pop=[3,12,40,120][${stage}];c.owner=${J(owner)};c.domes=0;delete CO_L[c.id];delete CO_K[c.id];coUrbSync(W.sid);coBuild(c);coDockNow(c);return 1})()`);await pg.waitForTimeout(800);await walk(nm,'colwalk');
    // the other districts, as the tram takes you there
    for(const d of await evJ("JSON.stringify(cwDists(coOf('hp')).filter(d=>d!=='port'))")){await ev(`(()=>{LR.dist='${d}';return 1})()`);await place(nm+'_'+d)}}
  chk('no page errors',!errs.length,errs.length?errs.slice(0,5):'');await b.close();
  console.log(fails.length?'FAILED: '+fails.join(', '):'PASS');process.exit(fails.length?1:0)})();
