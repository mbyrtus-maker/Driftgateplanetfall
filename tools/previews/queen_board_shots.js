// Boarding the Brood Queen on foot: in-game screenshots of the art (src/persist/933_queenart.js) from the persistent test copy.
// usage: NODE_PATH=<playwright's node_modules> node tools/previews/queen_board_shots.js OUTDIR [CHROME] [shot,shot,...]
// shots: bladder, gut, nursery, spine, cells, membrane, throne1, throne2, throne3 (default: all). Writes OUTDIR/board_<shot>.png.
'use strict';
const path=require('path');const {chromium}=require('playwright');
const OUT=process.argv[2]||'.',CHROME=process.argv[3]||'',ONLY=(process.argv[4]||'').split(',').filter(Boolean),SUF=process.env.SUF||'';
(async()=>{const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  const pg=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:2});pg.on('pageerror',e=>console.log('PAGE ERROR',String(e).slice(0,300)));pg.on('console',m=>{if(m.type()==='error')console.log('console:',m.text().slice(0,300))});
  await pg.goto('file://'+path.resolve(__dirname,'..','..','test','index.html')+'?name=Tester',{timeout:180000,waitUntil:'domcontentloaded'});
  await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready&&QFM.ready")',null,{timeout:120000});
  await pg.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
  const ev=c=>pg.evaluate(c=>__dg.ev(c),c),want=k=>!ONLY.length||ONLY.includes(k);
  // wait in the game's own time (a software renderer runs it slower than the clock)
  const gw=async sec=>{await ev(`window.__gw=W.t+${sec}`);await pg.waitForFunction('__dg.ev("W.t")>=window.__gw',null,{timeout:180000,polling:100})};
  const shot=async k=>{await pg.screenshot({path:path.join(OUT,'board_'+k+SUF+'.png')});console.log('wrote',path.join(OUT,'board_'+k+SUF+'.png'))};
  // the Devouring, a bladder torn, aboard her with six companies
  await ev(`(()=>{ascend('brood','hold');const D=S.dev,sid=D.sid,P=S.player;exitSector();P.sector=sid;P.docked=null;enterSector(sid);D.until=S.T;D.min=-1;dvqTick();qvSync();
    const q=W.ents.find(x=>x.alive&&qvIs(x,'queen')),p=W.player;P.troops=6;p.x=q.x+q.st.radius+30;p.y=q.y;p.z=q.z;S.dev.blad[0]=0;asbKey();bdAskPick('go');return 1})()`);
  await pg.waitForFunction('__dg.ev("!!(LR&&LR.bd&&LR.bd.foes.length)")',null,{timeout:60000});await pg.waitForTimeout(2500);
  // PIN=1: hold her crown sacs and her heart at the heights 930_queenboard.js gives them (y 7, 9.2 and 4.2). Today the decks'
  // floor snap (760_decks.js, put) drops every unit to the floor each tick, these fixed organs too; without PIN the shots show that.
  if(process.env.PIN)await ev(`(()=>{const d=BD_SHIP.def,o=d.live;d.live=function(H){try{const X=H.bd&&H.bd.qb;if(X)for(const f of H.bd.foes){if(f.bk==='sac')f.y=f.z>X.R.z0+7.5?7:9.2;if(f.bk==='heart')f.y=4.2}}catch(e){}return o.apply(this,arguments)};return 1})()`);
  // stand the pilot (and the squad behind) somewhere, looking a way; keep everyone alive for the picture
  const stand=(x,z,yaw,pitch,y)=>ev(`(()=>{const H=LR,B=H.bd;H.x=${x};H.z=${z};H.y=${y||0};H.yaw=${yaw};H.pitch=${pitch||0};B.hp=B.hpMax||100;B.shield=B.shieldMax||B.shield;B.down=false;B.msg='';B.tips=[];
    B.allies.forEach((a,i)=>{if(a.dead)return;a.hp=999;a.x=H.x+(i%2?1.6:-1.6)-Math.sin(H.yaw)*(-1.5-i*.8);a.z=H.z-Math.cos(H.yaw)*(-1.5-i*.8);a.path=null});return 1})()`);
  const wake=room=>ev(`(()=>{for(const f of LR.bd.foes)if(f.room==='${room}'){f.zz=false;f.seen=true;f.alertT=W.t}return 1})()`);
  const open=()=>ev(`(()=>{const H=LR;for(const id in H.gates)if(!H.gates[id].open)bdGateOpen(H,id,'test');return 1})()`);
  const room=id=>ev(`JSON.stringify(LR.Pl.rooms['${id}'])`).then(JSON.parse);
  if(want('bladder')){await stand(-2.5,-8.5,0.35,.05);await pg.waitForTimeout(900);await shot('bladder')}
  if(want('membrane')){await stand(1.2,-6.5,Math.PI+.25,.02);await pg.waitForTimeout(900);await shot('membrane')}
  if(want('gut')){const R=await room('gut');await ev(`bdGateOpen(LR,'g0','test')`);await wake('gut');await stand(1.5,R.z1-1.2,Math.PI-.1,.0);await pg.waitForTimeout(1500);await stand(1.5,R.z1-1.2,Math.PI-.1,0);await pg.waitForTimeout(250);await shot('gut')}
  if(want('nursery')){const R=await room('nursery');await ev(`bdGateOpen(LR,'g1','test')`);await wake('nursery');await stand(-2,R.z1-1.5,Math.PI,.06);await pg.waitForTimeout(1200);await stand(-2,R.z1-1.5,Math.PI,.06);await pg.waitForTimeout(250);await shot('nursery')}
  if(want('spine')){const R=await room('spine');await wake('spine');await stand(1,R.z1-1.5,Math.PI,.02);await pg.waitForTimeout(1200);await stand(1,R.z1-1.5,Math.PI,.02);await pg.waitForTimeout(250);await shot('spine')}
  if(want('cells')){const R=await room('cells');await ev(`bdGateOpen(LR,'g2','test')`);await wake('cells');await stand(-1.5,R.z1-1.2,Math.PI+.1,.02);await pg.waitForTimeout(1500);await stand(-1.5,R.z1-1.2,Math.PI+.1,.02);await pg.waitForTimeout(250);await shot('cells')}
  if(want('throne1')||want('throne2')||want('throne3')){const R=await room('throne'),cx=(R.x0+R.x1)/2;await open();
    await ev(`(()=>{for(const f of LR.bd.foes)if(f.bk&&!QB.k[f.bk].fixed&&f.room!=='throne')f.dead=true;return 1})()`);
    await stand(cx+1.5,R.z1-9,Math.PI,.2);await pg.waitForFunction('__dg.ev("LR.bd.qb&&LR.bd.qb.ph===1")',null,{timeout:30000});
    // phase 1: her sacs open, her Maw spraying where the squad stands
    await ev(`(()=>{const X=LR.bd.qb;X.acidT=W.t+.3;return 1})()`);await gw(1.1);await stand(cx+1.5,R.z1-9,Math.PI,.2);await gw(.2);if(want('throne1'))await shot('throne1');
    if(want('throne1')){await stand(cx-3,R.z0+19,Math.PI+.12,.42);await pg.waitForTimeout(500);await shot('throne1_close')}
    // phase 2: the sacs burst, the Royal Guard out of their cells
    await ev(`(()=>{const H=LR,B=H.bd,X=B.qb;X.pools=[];for(const f of B.foes){if(f.bk==='sac')bdHurtFoe(H,f,999);if(f.bk==='spitter')f.dead=true}return 1})()`);
    await pg.waitForFunction('__dg.ev("LR.bd.qb.ph===2")',null,{timeout:30000});await stand(cx+5,R.z0+27,Math.PI+.75,.1);await gw(3.2);await ev(`(()=>{const X=LR.bd.qb;X.acidT=W.t+.2;return 1})()`);await gw(1.0);await stand(cx+5,R.z0+27,Math.PI+.75,.1);await gw(.25);if(want('throne2'))await shot('throne2');
    // phase 3: the flood, the squad on her ribs, her heart bare
    await ev(`(()=>{const H=LR,B=H.bd;for(const f of B.foes)if(f.bk==='guard'||f.bk==='mite')bdHurtFoe(H,f,9999);return 1})()`);
    await pg.waitForFunction('__dg.ev("LR.bd.qb.ph===3")',null,{timeout:30000});
    const onRib=()=>ev(`(()=>{const H=LR,B=H.bd,X=B.qb,b=H.Pl.qbRibs[1],c=H.Pl.qbRibs[0];X.mitesT=W.t+99;for(const f of B.foes)if(f.bk==='mite')f.dead=true;H.x=b.x;H.z=b.z1-5;H.y=b.h;H.yaw=Math.atan2(X.cx-2-H.x,X.R.z0+8-H.z);H.pitch=.16;B.hp=B.hpMax||100;B.down=false;B.msg='';
      B.allies.forEach((a,i)=>{if(a.dead)return;a.hp=999;const r=i<2?c:b;a.x=r.x+(i%2?.7:-.7);a.z=i<2?r.z0+6+i*2.5:r.z0+5+(i-2)*1.6;a.y=r.h;a.path=null});return 1})()`);
    await onRib();await gw(1.5);await onRib();await gw(1.5);await onRib();await gw(1.6);await onRib();await gw(.2);if(want('throne3'))await shot('throne3')}
  await b.close()})().catch(e=>{console.error(e);process.exit(1)});
