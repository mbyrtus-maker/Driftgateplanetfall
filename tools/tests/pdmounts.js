// Driftgate Planetfall: point-defence mounts (src/js/921_pdmounts.js). Counts by level, mounts seated on every hull, the capital's
// fixed model turrets cut for the live ones, 'pdm' sub-targets on stations and outposts hit by shots and lasers, the share
// still working (pdmFrac), the firing effect (pdmFx), repair (a station's from its stores, ledger exact; an outpost's out of
// combat), and a stretch of live flight with no page errors.
// Usage: NODE_PATH=/opt/node-tools/node_modules node tools/tests/pdmounts.js [GAME index.html]
const path=require('path'),{chromium}=require('playwright');
const GAME='file://'+path.resolve(process.argv[2]||process.env.DG_GAME||path.join(__dirname,'..','..','index.html'));
const TEST=`(()=>{const out=[],ok=(c,m)=>out.push((c?'PASS ':'FAIL ')+m),P=S.player;
 const LED=()=>{const l=ledger();const d=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)d.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)d.push('cr');return d.length?'DRIFT '+d:'exact'};
 const go=sid=>{if(P.docked)undock();if(W.sid!==sid){exitSector();W=null;P.sector=sid;enterSector(sid)}};
 // a shot that has just flown in from outside onto world point s of structure E
 const shot=(E,s,dmg)=>{const dx=s.x-E.x,dy=s.y-E.y,dz=s.z-E.z,l=Math.hypot(dx,dy,dz)||1,o={x:s.x+dx/l*90,y:s.y+dy/l*90,z:s.z+dz/l*90};return subShot({x:s.x,y:s.y,z:s.z,dmg,side:'pirate',src:{side:'pirate',x:o.x,y:o.y,z:o.z}},o.x,o.y,o.z)};
 // counts
 ok([1,2,3,4,5].map(l=>pdmN({level:l,fort:{},type:'forge'})).join()==='2,2,3,3,4','outpost mounts by level 2,2,3,3,4');
 const dep=Object.values(S.stations).find(R=>R.kind==='depot'&&FAC_IDS.includes(R.owner)&&!R.fwd),core=Object.values(S.stations).find(R=>R.kind==='core'&&FAC_IDS.includes(R.owner));
 ok(dep&&pdmN(dep)===PDM.dep[depotLevel(dep)-1]+Math.min(3,devOf(dep).def||0),'depot mounts by level, plus one a Defence module: '+(dep&&pdmN(dep)));
 ok(core&&pdmN(core)===5+Math.min(3,devOf(core).def||0),'station mounts: '+(core&&pdmN(core)));
 // a station
 go(core.sid);let SE=W.stationEnt,R=SE.rec;SE.shield=0;const n=pdmN(R),L=pdmSeats(SE);ok(L.length===n,'station: '+L.length+' mounts seated of '+n);
 ok(L.every(m=>Math.abs(Math.hypot(m.n[0],m.n[1],m.n[2])-1)<1e-3),'each seat has a unit normal');
 ok(subKeys(R).includes('pdm')&&subKeys(R)[0]==='tur','station systems: '+subKeys(R).join());
 let pts=subWorldPts(SE).filter(s=>s.k==='pdm');ok(pts.length===n,'station sub-target points: '+pts.length);
 ok(pdmFrac(SE)===1,'all working: share 1');
 const far=pts.slice().sort((a,b)=>d3(b,SE)-d3(a,SE))[0];out.push('note the farthest mount is '+Math.round(d3(far,SE))+' m from the station\\'s middle');
 ok(shot(SE,far,150)&&pdmHp(R,far.i)===PDM.hp-150,'a shot lands on it: '+pdmHp(R,far.i)+'/'+PDM.hp);
 shot(SE,far,150);shot(SE,far,150);ok(pdmHp(R,far.i)===0&&pdmDead(SE,far.i),'three shots disable it');
 ok(Math.abs(pdmFrac(SE)-(n-1)/n)<1e-9,'share working '+(n-1)+'/'+n);
 ok(subPanel(SE).includes('PD '+(n-1)+'/'+n),'panel: PD '+(n-1)+'/'+n);ok(subSummary(R).includes('1/'+n+' point defence down'),'map line: '+subSummary(R));
 ok(!shot(SE,far,150),'a disabled mount takes no more shots');
 {const f=makeNPC('strike','pirate','striker',3,{},null);f.x=SE.x+700;f.y=SE.y+300;f.z=SE.z+400;let er='';try{fight(f,SE,.016)}catch(x){er=String(x)}ok(f.ai.sub&&f.ai.sub.E===SE&&f.ai.sub.k==='pdm'&&!er,'an AI fighter on the open station picks a point-defence mount first'+er);f.alive=false}
 SE.shield=500;const p2=pts.find(s=>s.i!==far.i);ok(!shot(SE,p2,150)&&pdmHp(R,p2.i)===PDM.hp,'shield up: mounts cannot be hit');SE.shield=0;
 ok(pdmFx(SE,{x:SE.x+900,y:SE.y+300,z:SE.z+200,vx:0,vy:0,vz:0})===true,'pdmFx fires a mount');
 // repair from the station's stores, ledger exact
 {const src=storeOf(R);devLedger(()=>{inv.add(src,'plate',5);inv.add(src,'wire',5)});const p0=src.plate,l0=LED();R.subHit=-999;subRepTick();ok(pdmHp(R,far.i)===PDM.hp*.1&&src.plate===p0-1,'repair: +10% for 1 Alloy Plate and 1 Conduit');ok(l0==='exact'&&LED()==='exact','ledger '+LED());
   for(let i=0;i<12;i++){R.subHit=-999;subRepTick()}ok(!R.sub,'fully repaired: state cleared');ok(LED()==='exact','ledger after repairs '+LED())}
 // a capital
 let t;devLedger(()=>{t=makeEscort('halcyon',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);mdlFrigTurrets(e);const CL=pdmSeats(e);ok(CL.length===e.turrets.length&&CL.length===6,'escort: 6 mounts on its 6 turrets');
 const cuts=Object.values(e._pdm.mesh._pdC||{}).map(c=>c.cut);ok(cuts.length===6&&cuts.every(c=>c>=60),'the hull model\\'s fixed turrets are cut for the live ones: '+cuts.join());
 subInit(t);t.sub.pd[0]=0;ok(Math.abs(pdmFrac(e)-5/6)<1e-9&&pdmDead(e,0),'a destroyed turret: share 5/6');delete t.sub;
 let td;devLedger(()=>{td=makeDestroyer('varkesh',W.sid,{})});const ed=W.ents.find(x=>x.alive&&x.tok===td);mdlFrigTurrets(ed);ok(pdmSeats(ed).length===DST.pd,'destroyer: '+pdmSeats(ed).length+' mounts');
 let tb;devLedger(()=>{tb=makeCarrier('brood',W.sid,{})});const eb=W.ents.find(x=>x.alive&&x.tok===tb);mdlFrigTurrets(eb);ok(pdmSeats(eb).length===6&&pdmMesh('brood').br===1,'Brood capital: 6 spore glands');
 for(const x of[e,ed,eb]){x.alive=false;x.tok.dummy=1}
 // an outpost
 const oid=Object.keys(S.outposts).find(k=>k!=='wrack'&&k!=='hollow'),o=S.outposts[oid];go(o.sector);const OE=W.outpostEnt;o.owner='varkesh';o.level=3;o.breached=0;o.hull=oStats(o).hMax;o.shield=0;OE._pdm=null;
 ok(subRecOf(OE)===o&&subKeys(o).join()==='pdm','outpost joins the sub-target system: '+subKeys(o).join());
 let op=subWorldPts(OE);ok(op.length===3,'level 3 outpost: '+op.length+' mounts');
 o.shield=50;ok(!subOpen(OE)&&!shot(OE,op[0],100),'shield up: closed');o.shield=0;
 const h0=o.hull;ok(shot(OE,op[0],100)&&pdmHp(o,op[0].i)===PDM.hp-100&&o.hull===h0,'a shot damages the mount, not the hull');
 // a laser from outside, straight at mount 1
 {op=subWorldPts(OE);const s=op[1],dx=s.x-OE.x,dy=s.y-OE.y,dz=s.z-OE.z,l=Math.hypot(dx,dy,dz),sh={x:s.x+dx/l*300,y:s.y+dy/l*300,z:s.z+dz/l*300,q:q0(),st:{radius:10},side:'pirate',alive:true,type:'ship'};qLook(-dx,-dy,-dz,0,1,0,sh.q);
   const r=laserRay(sh,1200);ok(r.hit&&r.hit.kind==='outpost'&&r.sub&&r.sub.i===s.i,'a laser stops on the mount');damageOutpost(OE,60);ok(pdmHp(o,s.i)===PDM.hp-60&&o.hull===h0,'the laser shot damages the mount, not the hull')}
 for(let i=0;i<4;i++)shot(OE,subWorldPts(OE)[0],100);ok(Math.abs(pdmFrac(OE)-2/3)<1e-9,'one of three down: share 2/3');ok(subPanel(OE).includes('PD 2/3'),'panel: PD 2/3');
 ok(pdmFx(OE,{x:OE.x+500,y:OE.y+400,z:OE.z,vx:0,vy:0,vz:0})===true,'pdmFx fires an outpost mount');
 o.subHit=-999;pdmOutTick();ok(pdmHp(o,0)===PDM.hp*.1,'out of combat: +10% a tick');for(let i=0;i<12;i++){o.subHit=-999;pdmOutTick()}ok(!o.sub,'fully repaired: state cleared');ok(LED()==='exact','ledger '+LED());
 o.sub={pdm:[0,0,0]};o.breached=S.T;pdmOutTick();ok(!o.sub&&!subRecOf(OE),'a breached outpost drops its mounts\\' state');o.breached=0;
 return out.join('\\n')})()`;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:900,height:600}});const errs=[];
  pg.on('pageerror',e=>errs.push(String(e).slice(0,300)));pg.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource'))errs.push('console: '+m.text().slice(0,300))});
  await pg.goto(GAME+'?name=Tester',{waitUntil:'domcontentloaded'});await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.waitForTimeout(3500);
  const ev=c=>pg.evaluate(c=>__dg.ev(c),c);let res='';try{res=await ev(TEST)}catch(e){res='FAIL test threw: '+String(e).slice(0,500)}console.log(res);
  // live: a hostile wing on a shield-down station; fighters should pick its point defence, and nothing should throw
  try{await ev(`(()=>{const R=Object.values(S.stations).find(R=>R.kind==='core'&&FAC_IDS.includes(R.owner)),P=S.player;if(P.docked)undock();if(W.sid!==R.sid){exitSector();W=null;P.sector=R.sid;enterSector(R.sid)}const SE=W.stationEnt;window.__SE=SE;
      for(let i=0;i<4;i++){const f=makeNPC('strike','pirate','striker',3,{},null);f.x=SE.x+600+i*60;f.y=SE.y+200;f.z=SE.z+500;f.ai.siege=true}window.__hold=setInterval(()=>{SE.shield=0;SE.shReboot=W.t+20},200);return 1})()`);
    await pg.waitForTimeout(25000);
    const r=await ev(`(()=>{clearInterval(window.__hold);const SE=window.__SE,F=W.ents.filter(e=>e.alive&&e.side==='pirate'&&e.ai&&e.ai.sub&&e.ai.sub.E===SE);return 'live: pirates alive '+W.ents.filter(e=>e.alive&&e.side==='pirate').length+', on a system '+F.length+' ('+F.map(e=>e.ai.sub.k).join()+'), PD down '+pdmDown(SE.rec)+'/'+pdmN(SE.rec)+', turrets down '+subTurDown(SE.rec)})()`);console.log(r)}catch(e){console.log('live check threw: '+String(e).slice(0,300))}
  console.log(errs.length?'FAIL page errors: '+errs.slice(0,5).join(' | '):'PASS no page errors');await b.close();process.exit(/FAIL/.test(res)||errs.length?1:0)})();
