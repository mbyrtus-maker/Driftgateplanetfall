// Driftgate Planetfall: point-defence mounts as the game draws them (10 Dec 2026), for review: capitals, a station, a depot
// and an outpost, each from a wide view and close on a mount. Rendered in the built game in Chromium.
// Usage: node tools/previews/pd_game.js [GAME index.html] [OUTDIR] [only-key ...]
const path=require('path'),fs=require('fs'),{chromium}=require('playwright');
const GAME='file://'+path.resolve(process.argv[2]||path.join(__dirname,'..','..','index.html'));
const OUT=path.resolve(process.argv[3]||path.join(__dirname,'pd'));const ONLY=process.argv.slice(4);
const CW=640,CH=400;
const CAP=(side,kind)=>`(()=>{__clear();const mk={escort:makeEscort,destroyer:makeDestroyer,carrier:makeCarrier}['${kind}'];let t;devLedger(()=>{t=mk('${side}',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);for(const k of e.flights||[])k.alive=false;return __pin(e)})()`;
const ST=(fac,kind,lv)=>`__station('${fac}','${kind}',${lv||0})`;
const OP=(id,lv)=>`__outpost('${id}',${lv||1})`;
// [key, label, setup, views:[name, azimuth, elevation, distance (x size), on a mount?, torpedoes inbound?]]
const V=[['wide',.95,.34,3.2,0,0],['mount',.8,.5,.75,1,0],['mount2',.8,.5,.75,2,0],['firing',.95,.3,3.0,0,1],['wrecked',.8,.5,.75,1,2]],VS=V;
const SUBJ=[
 ['esc_halcyon','Halcyon escort',CAP('halcyon','escort'),V],['esc_varkesh','Varkesh escort',CAP('varkesh','escort'),V],['esc_ostrova','Ostrova escort',CAP('ostrova','escort'),V],
 ['dst_varkesh','Varkesh destroyer',CAP('varkesh','destroyer'),V],['dst_halcyon','Halcyon destroyer',CAP('halcyon','destroyer'),V],
 ['car_ostrova','Ostrova carrier',CAP('ostrova','carrier'),V],['car_halcyon','Halcyon carrier',CAP('halcyon','carrier'),V],['rav_pirate','Unbound Ravager',CAP('pirate','carrier'),V],
 ['lev_brood','Brood Leviathan',CAP('brood','carrier'),V],['prw_brood','Brood Prowler',CAP('brood','escort'),V],['gul_brood','Brood Gullet',CAP('brood','destroyer'),V],
 ['st_halcyon','Halcyon station',ST('halcyon','core'),VS],['st_varkesh','Varkesh station',ST('varkesh','core'),VS],['dp_ostrova','Ostrova depot',ST('ostrova','depot'),VS],['dp_varkesh','Varkesh depot',ST('varkesh','depot'),VS],
 ['fp','Freeport',ST('neutral','free'),VS],['hv','Scrapheart Haven',ST('pirate','haven'),VS],['hive','Brood hive',ST('brood','hive'),VS],
 ['op_forge','Outpost (forge), level 1',OP('kestrel',1),VS],['op_forge5','Outpost (forge), level 5',OP('kestrel',5),VS],['op_wrack','Outpost (Wrack)',OP('wrack',3),VS]];
const SETUP=`(()=>{const P=S.player;if(P.docked)undock();cam.mode='cockpit';window.__C={a:0,e:0,d:400,o:[0,0,0]};window.__E=null;window.__X=null;window.__P0={x:9000,y:4000,z:-7000};
  window.__clear=function(){for(const e of W.ents)if(e!==W.player&&e.type==='ship'){e.alive=false;if(e.tok)e.tok.dummy=1}W.shots.length=0;W.missiles.length=0;W.beams.length=0;__E=null;__X=null};
  window.__pts=function(E){try{if(typeof pdmSeats==='function'){const L=pdmSeats(E);if(L.length)return L.map(m=>m.p)}}catch(e){}if(E.type==='ship'){const R=E.st.radius*1.1;return(E.turrets||[]).map(t=>t.p.map(v=>v*R))}return(E.turrets||[]).map(t=>t.p.slice())};
  window.__pin=function(e){__E=e;e.vx=e.vy=e.vz=0;if(typeof mdlFrigTurrets==='function')mdlFrigTurrets(e);return JSON.stringify({cls:e.cls,side:e.side,r:e.st.radius,local:__pts(e)})};
  window.__go=function(sid){if(W.sid!==sid){exitSector();W=null;P.sector=sid;enterSector(sid);cam.mode='cockpit'}__clear()};
  window.__station=function(fac,kind,lv){__clear();const sid=Object.keys(S.stations).find(s=>{const R=S.stations[s];return R&&R.kind===kind&&(fac==='neutral'||fac==='pirate'||R.owner===fac)});if(!sid)return JSON.stringify({err:'no '+fac+' '+kind});
    __go(sid);const SE=W.stationEnt;__X=SE;if(typeof mdlStationTurrets==='function')mdlStationTurrets(SE);return JSON.stringify({sid,fac:SE.fac,kind:SE.kind,r:SE.r||150,local:__pts(SE)})};
  window.__outpost=function(id,lv){__clear();const o=S.outposts[id];__go(o.sector);o.level=lv;if(!o.owner)o.owner='varkesh';o.breached=0;const E=W.outpostEnt;__X=E;E._pdm=null;return JSON.stringify({id,r:E.r,owner:o.owner,local:__pts(E)})};
  window.__torps=function(on){W.missiles.length=0;const E=__E||__X;if(!on||!E)return 0;window.__TP=1;return 1};
  updateCamera=function(){const p=W.player,C=__C;p.vx=p.vy=p.vz=0;let cx,cy,cz,R;const E=__E||__X;if(!E)return;
    if(__E){const e=__E;e.x=__P0.x;e.y=__P0.y;e.z=__P0.z;e.vx=e.vy=e.vz=0;e.q.x=e.q.y=e.q.z=0;e.q.w=1;e.lastHit=-99;if(e.ai){e.ai.tgt=null}R=e.st.radius*1.25;p.x=e.x-30000;p.y=e.y+20000;p.z=e.z-30000}
    else{R=E.type==='station'?(E.kind==='depot'?(E.r||240)*.75:(E.r||240)*1.25):(E.r||95)*.9;p.x=E.x+30000;p.y=E.y-20000;p.z=E.z+30000}
    if(C.m!=null&&typeof pdmSeats==='function'){const L=pdmSeats(E),m=L[C.m%Math.max(1,L.length)];if(m){const q=pdmQ(E,{x:0,y:0,z:0,w:1}),P={},N={};qRot(q,m.p[0],m.p[1],m.p[2],P);qRot(q,m.n[0],m.n[1],m.n[2],N);let tx=N.z,ty=0,tz=-N.x;if(Math.hypot(tx,tz)<.2){tx=1;tz=0}const l=Math.hypot(tx,ty,tz);tx/=l;tz/=l;const ux=N.y*tz-N.z*ty,uy=N.z*tx-N.x*tz,uz=N.x*ty-N.y*tx;const D=C.md*m.s,dx=N.x*.62+tx*.62+ux*.42,dy=N.y*.62+ty*.62+uy*.42,dz=N.z*.62+tz*.62+uz*.42;const px=E.x+P.x+N.x*9*m.s,py=E.y+P.y+N.y*9*m.s,pz=E.z+P.z+N.z*9*m.s;cam.x=px+dx*D;cam.y=py+dy*D;cam.z=pz+dz*D;qLook(-dx,-dy,-dz,N.x,N.y,N.z,cam.q);cam.fov=30;return}}
    cx=E.x+C.o[0];cy=E.y+C.o[1];cz=E.z+C.o[2];
    const d=C.d<0?-C.d:C.d*R,x=Math.cos(C.a)*Math.cos(C.e)*d,y=Math.sin(C.e)*d,z=Math.sin(C.a)*Math.cos(C.e)*d;cam.x=cx+x;cam.y=cy+y;cam.z=cz+z;qLook(-x,-y,-z,0,1,0,cam.q);cam.fov=30};
  return 1})()`;
// a held torpedo volley closing on the subject from the camera's side, for the firing view
const TORPS=`(()=>{const E=__E||__X;if(!E)return 0;W.missiles.length=0;const C=__C,R=(__E?E.st.radius:(E.r||120));for(let i=0;i<4;i++){const a=C.a+.5+i*.22,el=.25+i*.08,d=R*2.2+i*40;
  W.missiles.push({kind:'torpedo',x:E.x+Math.cos(a)*Math.cos(el)*d,y:E.y+Math.sin(el)*d,z:E.z+Math.sin(a)*Math.cos(el)*d,vx:0,vy:0,vz:0,tgt:E,side:'pirate'===(E.side||E.fac)?'halcyon':'pirate',hp:1e9,ttl:1e9,dmg:0,col:'#ff8a6a',smoke:0,checked:true,inv:{}})}
  const M=W.missiles.slice();clearInterval(window.__TI);window.__TI=setInterval(()=>{try{if(W.missiles.length<M.length){W.missiles.length=0;for(const m of M)W.missiles.push(m)}for(const m of M){m.vx=m.vy=m.vz=0;m.ttl=1e9;if(typeof pdmFx==='function'&&Math.random()<.5)pdmFx(E,m)}}catch(e){}},90);return W.missiles.length})()`;
(async()=>{fs.mkdirSync(OUT,{recursive:true});
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const pg=await b.newPage({viewport:{width:CW,height:CH},deviceScaleFactor:2});const errs=[];
  pg.on('pageerror',e=>errs.push(String(e).slice(0,300)));pg.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource'))errs.push('console: '+m.text().slice(0,300))});
  await pg.goto(GAME+'?name=Tester',{waitUntil:'domcontentloaded'});await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.waitForTimeout(3500);
  const ev=c=>pg.evaluate(c=>__dg.ev(c),c);
  await pg.addStyleTag({content:'body *{visibility:hidden !important} #gl{visibility:visible !important}'});
  await ev(SETUP);const info={};
  for(const[key,lab,js,views]of SUBJ){if(ONLY.length&&!ONLY.includes(key))continue;
    let I;try{I=JSON.parse(await ev(js))}catch(e){console.log(key,'setup failed',String(e).slice(0,200));continue}
    if(I.err){console.log(key,I.err);continue}info[key]=I;console.log(key,lab,JSON.stringify(I).slice(0,260));await pg.waitForTimeout(2200);
    for(const[vn,a,e,d,onM,tp]of views){if(process.env.PD_BEFORE&&(vn==='mount2'||vn==='wrecked'||vn==='firing'))continue;const L=I.local&&I.local.length?I.local:[[0,0,0]];let o=[0,0,0],el=e,az=a;
      if(onM){const cap=!!I.cls;o=L.slice().sort((p,q)=>q[1]-p[1])[0].slice(0,3);const hl=Math.hypot(o[0],o[2]);if(hl>1)az=Math.atan2(o[2],o[0])+.5}
      await ev(`(()=>{__C.a=${az};__C.e=${el};__C.d=${d};__C.o=${JSON.stringify(o)};__C.m=${onM?onM-1:'null'};__C.md=150;clearInterval(window.__TI);W.missiles.length=0;return 1})()`);
      if(tp===2){await ev(`(()=>{const E=__E||__X;try{if(E.type==='ship'){subInit(E.tok);E.tok.sub.pd[0]=0}else{const r=E.type==='station'?E.rec:E.o;pdmArr(r)[0]=0;r.subHit=S.T+600}}catch(e){return String(e)}return 1})()`);await pg.waitForTimeout(2500)}else if(tp){await ev(TORPS);await pg.waitForTimeout(1500)}else await pg.waitForTimeout(900);
      await pg.locator('#gl').screenshot({path:path.join(OUT,`${key}_${vn}.png`)})}}
  fs.writeFileSync(path.join(OUT,'info.json'),JSON.stringify(info));await b.close();console.log('errors:',errs.slice(0,6))})();
