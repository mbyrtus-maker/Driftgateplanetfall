// Persistent galaxy step 5b (the chrysalis and the Queen in view) in the test copy: they appear in their system as live capital
// ships, take damage the Devouring's way (bladders first), launch broodlings from her store, leave and die cleanly, and the ledger
// stays exact through every step. usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_queenfly.js [CHROME] [SHOTDIR]
'use strict';
const path=require('path');const {chromium}=require('playwright');
const CHROME=process.argv[2]||'',SHOT=process.argv[3]||'';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  const pg=await b.newPage({viewport:{width:1280,height:800}});const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await pg.goto('file://'+path.resolve(__dirname,'..','..','test','index.html')+'?name=Tester',{timeout:180000,waitUntil:'domcontentloaded'});
  await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await pg.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
  const ev=c=>pg.evaluate(c=>__dg.ev(c),c);
  await pg.waitForFunction('window.__dg&&__dg.ev("typeof QMDL!==\'undefined\'&&(QMDL.ready||!!QMDL.err)")',null,{timeout:60000});
  // a ledger check around a step, with the world held still (no live mining in between)
  await ev(`window.__qlg=(fn)=>{const a=ledger();fn();const b=ledger();let d=0;for(const e of RAWS)d+=Math.abs(a.tot[e]-b.tot[e]);return d};1`);
  // the Devouring starts; the pilot flies to the hive
  const st=JSON.parse(await ev(`(()=>{running=false;ascend('brood','hold');const D=S.dev,sid=D.sid,P=S.player;exitSector();P.sector=sid;P.docked=null;enterSector(sid);
    const d=__qlg(()=>qvSync());const e=W.ents.find(x=>x.alive&&x.tok&&x.tok.chrys),SE=W.stationEnt;return JSON.stringify({sid,st:D.st,d,e:!!e,hull:e&&e.hull,hp:D.hp,fac:e&&meshFac(e),dy:e&&SE?Math.round(e.y-SE.y):null})})()`));
  ok(st.st==='chrysalis'&&st.e,'the chrysalis is a ship in its system: '+JSON.stringify(st));
  ok(st.d<1e-6,'the ledger is exact as it appears');
  ok(st.fac==='qv:b_chrysalis','it wears its own model');
  // hit it: its hull is the Devouring's
  const c=JSON.parse(await ev(`(()=>{const e=W.ents.find(x=>x.alive&&x.tok&&x.tok.chrys),h0=S.dev.hp;damageShip(e,2000,'halcyon',e,'torpedo');qvSync();return JSON.stringify({h0,h1:S.dev.hp,x:e.vx})})()`));
  ok(c.h1<c.h0,'a torpedo on it wears down the chrysalis ('+Math.round(c.h0)+' to '+Math.round(c.h1)+')');
  // it hatches in place
  const h=JSON.parse(await ev(`(()=>{const D=S.dev;D.until=S.T;D.min=-1;dvqTick();const d=__qlg(()=>qvSync());const q=W.ents.find(x=>x.alive&&x.tok&&x.tok.queen),c=W.ents.find(x=>x.alive&&x.tok&&x.tok.chrys);
    return JSON.stringify({st:D.st,q:!!q,c:!!c,d,hull:q&&q.hull,dh:D.hull,r:q&&q.st.radius,tur:q&&q.turrets.length,fac:q&&meshFac(q),maw:q&&mgSpec(q).dmg})})()`));
  ok(h.st==='queen'&&h.q&&!h.c,'the chrysalis hatches and the Queen is in the system');
  ok(h.d<1e-6,'the ledger is exact as she hatches');
  ok(Math.abs(h.hull-h.dh*8)<1,'her hull in view is the Devouring\'s ('+h.hull+')');
  ok(h.tur===12&&h.r===260&&h.fac==='qv:b_queen'&&h.maw===9000,'twelve spitters, her size, her model and the Great Maw: '+JSON.stringify(h));
  // bladders first
  const bl=JSON.parse(await ev(`(()=>{const q=W.ents.find(x=>x.alive&&x.tok&&x.tok.queen),D=S.dev,b0=D.blad.slice(),h0=q.hull,p=qvBladPts(q)[0];
    damageShip(q,1500,'halcyon',{x:p.x,y:p.y,z:p.z,kind:'torpedo'},'torpedo');const b1=D.blad.slice(),h1=q.hull;
    const p1=qvBladPts(q)[1];damageShip(q,1500,'halcyon',{x:p1.x,y:p1.y,z:p1.z},'kinetic');const b2=D.blad.slice();return JSON.stringify({b0,b1,b2,h0,h1})})()`));
  ok(bl.b1[0]<bl.b0[0]&&bl.h1===bl.h0,'a torpedo cracks the nearest bladder and her hull is untouched: '+JSON.stringify(bl.b1));
  ok(bl.b2[1]<bl.b1[1]&&bl.b0[0]-bl.b1[0]>(bl.b1[1]-bl.b2[1])*1.5,'light guns crack a bladder more slowly: '+JSON.stringify(bl.b2));
  const tn=JSON.parse(await ev(`(()=>{const q=W.ents.find(x=>x.alive&&x.tok&&x.tok.queen),D=S.dev,h0=q.hull;for(let k=0;k<40&&!D.blad.every(v=>v<=0);k++)for(const p of qvBladPts(q))if(!D.blad.every(v=>v<=0))damageShip(q,4000,'halcyon',{x:p.x,y:p.y,z:p.z,kind:'torpedo'},'torpedo');
    const h1=q.hull;damageShip(q,1000,'halcyon',{x:q.x,y:q.y,z:q.z,kind:'torpedo'},'torpedo');return JSON.stringify({torn:qvTorn(),fac:meshFac(q),h0,h1,h2:q.hull,desp:qvDesperate(),maw:mgSpec(q).charge})})()`));
  ok(tn.torn===4&&tn.fac==='qv:b_queen_t4','all four bladders torn, and the model shows it');
  ok(tn.h1===tn.h0&&tn.h2<tn.h1,'only then does her hull take damage');
  ok(tn.desp&&tn.maw<8,'she is desperate: a faster Great Maw');
  // broodlings from her own store
  const br=JSON.parse(await ev(`(()=>{const q=W.ents.find(x=>x.alive&&x.tok&&x.tok.queen),s0=invMass(S.dev.store);let n0=(q.flights||[]).length;const d=__qlg(()=>{for(let i=0;i<4;i++){q.qb.t=0;qvBrood(q,.1)}});
    return JSON.stringify({s0,s1:invMass(S.dev.store),n0,n1:q.flights.length,d,cls:q.flights.map(p=>p.cls)})})()`));
  ok(br.n1>br.n0&&br.s1<br.s0,'she grows broodlings from her own store: '+JSON.stringify(br));
  ok(br.d<1e-6,'the ledger is exact as they launch');
  if(SHOT){await ev(`(()=>{try{S.player.docked='station';undock()}catch(e){}const q=W.ents.find(x=>x.alive&&x.tok&&x.tok.queen),p=W.player;q.hull=q.st.hull;S.dev.blad=[0,0,200,200];for(const x of W.ents)if(x!==q&&x!==p&&x.type==='ship'&&x.side==='brood')x.alive=false;W.ents=W.ents.filter(x=>x.alive||x.type!=='ship');p.ghost=true;p.x=q.x+700;p.y=q.y+150;p.z=q.z+1250;faceInstant(p,q.x-p.x,q.y-p.y,q.z-p.z);q.vx=q.vy=q.vz=0;faceInstant(q,p.x-q.x,0,p.z-q.z);cam.snap=true;running=true;return 1})()`);
    await pg.waitForTimeout(1200);await pg.screenshot({path:path.join(SHOT,'queen_fly.png')});await ev('running=false;W.player.ghost=false;1')}
  // she leaves view: the token goes, her broodlings' goods go home to her store, the ledger stays exact
  const lv=JSON.parse(await ev(`(()=>{const D=S.dev;const d=__qlg(()=>{exitSector();W=null;qvClean()});return JSON.stringify({d,tok:!!qvTok('queen'),st:D.st,hull:D.hull})})()`));
  ok(lv.d<1e-6&&!lv.tok&&lv.st==='queen','leaving her system takes her out of view intact, ledger exact: '+JSON.stringify(lv));
  // back again, and kill her
  const kd=JSON.parse(await ev(`(()=>{const P=S.player;P.sector=S.dev.sid;enterSector(P.sector);qvSync();const q=W.ents.find(x=>x.alive&&x.tok&&x.tok.queen);if(!q)return JSON.stringify({q:0});
    const hull=q.hull,store=invMass(S.dev.store);const d=__qlg(()=>{for(let i=0;i<200&&q.alive;i++)damageShip(q,8000,'halcyon',{x:q.x,y:q.y,z:q.z,kind:'torpedo'},'torpedo')});
    return JSON.stringify({q:1,hull,store,d,st:S.dev&&S.dev.st,tok:!!qvTok('queen'),inW:W.ents.includes(q),left:invMass(S.dev.store)})})()`));
  ok(kd.q===1&&Math.abs(kd.hull-Math.round(kd.hull))<1e9,'she is back when the pilot returns');
  ok(kd.st==='dead'&&!kd.tok&&!kd.inW,'killed in view, the Devouring records her death: '+JSON.stringify(kd));
  ok(kd.d<1e-6&&kd.left===0,'her biomass falls as wreckage and the ledger is exact');
  ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
  await b.close();console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0)})().catch(e=>{console.log('ERROR',e);process.exit(2)});
