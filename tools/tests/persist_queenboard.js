// Persistent galaxy step 5c (boarding the Brood Queen on foot) in the test copy: the way in only through a torn bladder, her insides
// (membranes only the torch or a charge opens, no hacking), her defenders, the three boss phases, and her death: the Brood wither,
// the Devouring ends, the hive sleeps, the pilot earns Queenslayer and Legend, and the ledger stays exact. Also a guest's asks and
// ends through the host's handlers. usage: NODE_PATH=<playwright's node_modules> node tools/tests/persist_queenboard.js [CHROME]
'use strict';
const path=require('path');const {chromium}=require('playwright');
const CHROME=process.argv[2]||'';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},CHROME?{executablePath:CHROME}:{}));
  const pg=await b.newPage({viewport:{width:1280,height:800}});const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await pg.goto('file://'+path.resolve(__dirname,'..','..','test','index.html')+'?name=Tester',{timeout:180000,waitUntil:'domcontentloaded'});
  await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await pg.evaluate("selFac='halcyon';document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
  const ev=c=>pg.evaluate(c=>__dg.ev(c),c),J=async c=>JSON.parse(await ev(c));
  // the Devouring, hatched, the pilot at her hull
  const a=await J(`(()=>{ascend('brood','hold');const D=S.dev,sid=D.sid,P=S.player;exitSector();P.sector=sid;P.docked=null;enterSector(sid);D.until=S.T;D.min=-1;dvqTick();qvSync();
    const q=W.ents.find(x=>x.alive&&qvIs(x,'queen')),p=W.player;P.troops=6;p.x=q.x+q.st.radius+30;p.y=q.y;p.z=q.z;p.vx=q.vx||0;p.vy=q.vy||0;p.vz=q.vz||0;
    return JSON.stringify({st:D.st,tg:asbTargets().some(t=>t.queen),walk:bdCanWalk({k:'frigate',e:q}),why:qbWhyNot(P),cv:cvBoardable(p,q)})})()`);
  ok(a.st==='queen'&&!a.tg&&!a.walk&&/tear one of her bladders/.test(a.why),'no way in while her bladders hold: '+JSON.stringify(a));
  ok(a.cv===false,'a troop bay cannot land companies on her');
  const g=await J(`(()=>{S.dev.blad[0]=0;const q=W.ents.find(x=>x.alive&&qvIs(x,'queen'));const n=asbNear(),k=asbKey(),A=W.bdAsk;bdAskPick('send');const sent=!!LR;bdAskPick('go');const H=LR;
    return JSON.stringify({tg:!!(n&&n.t.queen),k,ask:!!(A&&A.queen),sent,LR:!!H,kind:H&&H.mis.kind,qbOn:S.player.qbOn,troops:S.player.troops})})()`);
  ok(g.tg&&g.k&&g.ask,'a torn bladder lets her be boarded: '+JSON.stringify(g));
  ok(!g.sent,'companies cannot be sent in alone');
  ok(g.LR&&g.kind==='queen'&&g.qbOn&&g.qbOn.n===6&&g.troops===0,'aboard her with six companies');
  await pg.waitForTimeout(2500);
  const i=await J(`(()=>{const H=LR,B=H.bd,by={};for(const f of B.foes)by[f.bk||f.k]=(by[f.bk||f.k]||0)+1;const s=H.st.find(q=>q.gate==='g0');BD_SHIP.def.use(H,s);
    return JSON.stringify({rooms:H.Pl.ord,kinds:Object.values(H.Pl.gk),bay:!!H.Pl.rooms.bay,by,msg:B.msg,hack:!!H.hack,hk:bdHas(B,'hackkit'),kr:bdHas(B,'keyring'),dis:bdHas(B,'disguise'),ob:bdObjective(H),ribs:(H.Pl.qbRibs||[]).length,G0:B.G0})})()`);
  ok(i.rooms.join()==='breach,gut,nursery,spine,cells,throne'&&!i.bay,'her insides: torn bladder, acid gut, nursery, spinal passage, guard cells, throne chamber: '+i.rooms);
  ok(i.kinds.filter(k=>k==='membrane').length===4,'four membranes on the way');
  ok(!i.hack&&/torch/.test(i.msg),'a membrane cannot be hacked: '+i.msg);
  ok(!i.hk&&!i.kr&&!i.dis,'the hack kit, key ring and disguise are no use in her');
  ok(i.by.mite>0&&i.by.spitter>0&&i.by.warrior>0&&i.by.sac===4&&i.by.heart===1,'her defenders: '+JSON.stringify(i.by));
  ok(/membrane/.test(i.ob)&&i.ribs===2,'the objective: '+i.ob);
  // the throne chamber: phase 1
  await ev(`(()=>{const H=LR,B=H.bd;for(const id in H.gates)if(!H.gates[id].open)bdGateOpen(H,id,'test');const R=H.Pl.rooms.throne;for(const f of B.foes)if(f.bk&&!QB.k[f.bk].fixed&&f.room!=='throne')f.dead=true;
    H.x=(R.x0+R.x1)/2;H.z=R.z1-3;for(const a of B.allies){a.x=H.x+1;a.z=H.z+1}return 1})()`);
  await pg.waitForFunction('__dg.ev("LR&&LR.bd.qb&&LR.bd.qb.ph===1")',null,{timeout:30000}).catch(()=>{});
  const p1=await J(`(()=>{const H=LR,B=H.bd,X=B.qb;return JSON.stringify({ph:X.ph,ob:bdObjective(H),sacs:B.foes.filter(f=>f.bk==='sac'&&!f.off).length,heartOff:X.heart.off})})()`);
  const los=await J(`(()=>{const H=LR,B=H.bd,R=H.Pl.rooms.throne,X=B.qb,b=H.Pl.qbRibs[0],c=f=>[f.x,f.y+f.h/2,f.z];const fl=[X.cx,1.5,R.z0+24],rib=[b.x,1.6+1.5,(b.z0+b.z1)/2];
    const org=B.foes.filter(f=>f.bk==='sac'||f.bk==='heart');return JSON.stringify({y:org.map(f=>f.y),floor:org.map(f=>bdLOS(H,fl,c(f))),rib:org.map(f=>bdLOS(H,rib,c(f)))})})()`);
  ok(los.y.every(y=>y>4)&&los.floor.every(Boolean)&&los.rib.filter(Boolean).length>=3,'her sacs and heart hang high in her and can be shot from the floor and a rib: '+JSON.stringify(los));
  ok(p1.ph===1&&p1.sacs===4&&p1.heartOff,'phase 1: her crown sacs open to fire, her heart sealed: '+p1.ob);
  // her Maw's acid and the spitters hurt
  const ac=await J(`(()=>{const H=LR,B=H.bd,X=B.qb;B.shield=0;B.hp=100;B.armor=40;X.pools.push({x:H.x,z:H.z,r:3,at:W.t,until:W.t+60});window.__a0={hp:B.hp,ar:B.armor};return 1})()`);
  await pg.waitForFunction('__dg.ev("LR.bd.hp<100")',null,{timeout:30000}).catch(()=>{});
  const ac2=await J(`JSON.stringify({hp:LR.bd.hp,ar:LR.bd.armor})`);ok(ac2.hp<100&&ac2.ar<40,'acid underfoot eats health and armour: '+JSON.stringify(ac2));
  await ev(`(()=>{const H=LR,B=H.bd,X=B.qb;X.pools=[];X.acidT=1e9;B.hp=100;B.down=false;for(const f of B.foes)if(f.bk==='sac')bdHurtFoe(H,f,999);return 1})()`);
  await pg.waitForFunction('__dg.ev("LR.bd.qb.ph===2")',null,{timeout:30000}).catch(()=>{});
  const p2=await J(`JSON.stringify({ph:LR.bd.qb.ph,guards:LR.bd.foes.filter(f=>f.bk==='guard'&&!f.dead).length,ob:bdObjective(LR)})`);
  ok(p2.ph===2&&p2.guards===6,'phase 2: the Royal Guard step out of the walls: '+p2.ob);
  // a guard that is badly hurt falls back; a blast does less to them
  const gb=await J(`(()=>{const H=LR,f=LR.bd.foes.find(f=>f.bk==='guard'&&!f.dead);const a0=f.armor+f.hp;BD_HIT={cause:'blast'};bdHurtFoe(H,f,100);BD_HIT=null;const a1=f.armor+f.hp;return JSON.stringify({lost:a0-a1})})()`);
  ok(gb.lost>0&&gb.lost<=50+1e-6,'a blast does half to a Royal Guard: '+gb.lost);
  await ev(`(()=>{const H=LR,B=H.bd;B.hp=100;B.down=false;for(const f of B.foes)if(f.bk==='guard')bdHurtFoe(H,f,9999);return 1})()`);
  await pg.waitForFunction('__dg.ev("LR.bd.qb.ph===3&&LR.bd.qb.flood>.6")',null,{timeout:60000}).catch(()=>{});
  const p3=await J(`(()=>{const H=LR,B=H.bd,X=B.qb;for(const f of B.foes)if(f.bk==='mite'||f.bk==='spitter')f.dead=true;B.shield=0;B.hp=100;B.armor=0;H.y=0;return JSON.stringify({ph:X.ph,heartOff:X.heart.off,ob:bdObjective(H)})})()`);
  ok(p3.ph===3&&!p3.heartOff,'phase 3: the flood, and her heart bare: '+p3.ob);
  await pg.waitForFunction('__dg.ev("LR.bd.hp<100")',null,{timeout:30000}).catch(()=>{});
  const fl=await J(`(()=>{const H=LR,B=H.bd,h=B.hp,b=H.Pl.qbRibs[0];B.hp=100;H.x=b.x;H.z=(b.z0+b.z1)/2;H.y=1.6;window.__t=W.t;return JSON.stringify({h,fl:lrFloorAt(H.Pl,H.x,H.z,1.6)})})()`);
  ok(fl.h<100,'the flood hurts on the chamber floor ('+fl.h+')');ok(fl.fl&&fl.fl.y>1.5,'her ribs stand clear of it: '+JSON.stringify(fl.fl));
  await pg.waitForFunction('__dg.ev("W.t>__t+2")',null,{timeout:30000}).catch(()=>{});
  const rb=await J(`JSON.stringify({hp:LR.bd.hp,y:LR.y})`);ok(rb.hp===100,'up on a rib the flood does not reach you: '+JSON.stringify(rb));
  // a Bloom Node, a Brood capital away from here and the Brood's stores, so the withering has something to take
  const pre=await J(`(()=>{const R=Object.values(S.stations).find(r=>r.kind==='depot'&&r.owner!=='brood'&&r.owner!=='player'&&r.sid!==S.dev.sid);R.owner='brood';const far=Object.keys(S.sectors).find(s=>s!==S.dev.sid&&!WORLDS[s]);
    S.frigates.push({id:S.nextId++,side:'brood',sector:far,dest:null,cls:'frigate',hull:500,shield:0,load:{fe:40},name:'Test hulk',hold:0,aload:0});window.__L0=ledger().tot;
    bdHurtFoe(LR,LR.bd.qb.heart,99999);return JSON.stringify({nodes:bloomNodes().length,bf:S.frigates.filter(t=>t.side==='brood').length,stock:invMass(S.econ.stock.brood)})})()`);
  await pg.waitForFunction('!__dg.ev("LR")',null,{timeout:60000}).catch(()=>{});
  const w=await J(`(()=>{const L1=ledger().tot;let d=0;for(const e of RAWS)d+=Math.abs(__L0[e]-L1[e]);const P=S.player;return JSON.stringify({LR:!!LR,dev:!!S.dev,why:S.devLog&&S.devLog.slice(-1)[0].why,dorm:S.brDorm,d,qbOn:!!P.qbOn,ach:!!pxOf(P).ach.queenslayer,leg:PERSIST.srv.rec[pkeyOf(P)]&&PERSIST.srv.rec[pkeyOf(P)].leg.pts,
    nodes:bloomNodes().length,bf:S.frigates.filter(t=>t.side==='brood').length,gar:Object.values(S.gar).filter(r=>r.f==='brood').reduce((a,r)=>a+r.m.length,0),mrs:Object.values(S.mrs).filter(r=>r.f==='brood').reduce((a,r)=>a+r.m.length,0),stock:invMass(S.econ.stock.brood)+invMass(S.econ.fleet.brood),inview:W.ents.filter(e=>e.alive&&e.side==='brood').length,feed:FEED.slice(-6).map(f=>f.msg.slice(0,100))})})()`);
  ok(!w.LR&&!w.dev&&/killed on foot/.test(w.why||''),'her heart dies: she is dead and the Devouring is over');
  ok(w.d<1e-6,'the ledger is exact through her death and the withering ('+w.d+')');
  ok(pre.nodes>0&&pre.bf>1&&w.nodes===0&&w.bf===0&&w.gar===0&&w.mrs===0&&w.inview===0,'the Brood wither galaxy-wide: '+JSON.stringify({pre,nodes:w.nodes,bf:w.bf,gar:w.gar,mrs:w.mrs,inview:w.inview}));
  ok(pre.stock>0&&w.stock===0,'the Brood\'s stores fall as wreckage');
  ok(w.dorm&&w.dorm.until-w.dorm.T0>=259200&&w.dorm.until-w.dorm.T0<=604800,'the hive goes dormant for 3 to 7 days: '+JSON.stringify(w.dorm));
  ok(w.ach&&w.leg===3&&!w.qbOn,'Queenslayer and 3 Legend points for the pilot aboard');
  // dormant: the hive cannot be razed, nothing collects in its stores; it wakes with its grazers
  const dm=await J(`(()=>{const h=dvqHive();razeStation(h,'test');const alive=!!S.stations[h]&&S.stations[h].owner==='brood';const hs=S.sectors[h];hs.debris.fe-=5;S.econ.stock.brood.fe=5;S.brDorm.sw=0;window.__L0=ledger().tot;running=true;return JSON.stringify({alive})})()`);
  await pg.waitForFunction('__dg.ev("!(S.econ.stock.brood.fe>0)")',null,{timeout:30000}).catch(()=>{});
  const dm2=await J(`(()=>{const L1=ledger().tot;let d=0;for(const e of RAWS)d+=Math.abs(__L0[e]-L1[e]);S.brDorm.until=S.T;return JSON.stringify({fe:S.econ.stock.brood.fe||0,d})})()`);
  ok(dm.alive&&!(dm2.fe>0)&&dm2.d<1e-6,'dormant: the hive cannot be razed and its stores are swept to wreckage: '+JSON.stringify(dm2));
  await pg.waitForFunction('__dg.ev("!S.brDorm")',null,{timeout:30000}).catch(()=>{});
  const wk=await J(`(()=>{const r=S.mrs['S.'+dvqHive()];return JSON.stringify({dorm:!!S.brDorm,n:r?r.m.length:0})})()`);
  ok(!wk.dorm&&wk.n===6,'the hive wakes with six grazers: '+JSON.stringify(wk));
  // a guest: asks the host, fights locally, reports the end
  const gs=await J(`(()=>{running=false;S.dev=null;ascend('brood','hold');const D=S.dev,Pm=S.player;if(W.sid!==D.sid){exitSector();Pm.sector=D.sid;Pm.docked=null;enterSector(D.sid)}D.until=S.T;D.min=-1;dvqTick();qvSync();D.blad[0]=0;window.__out=[];
    const L={open:true,peer:'pX',r:{readyState:'open',send:s=>__out.push(JSON.parse(s))},u:{readyState:'x'}};MP.cl.pX={ready:true,pid:'gq',L};S.pilots=S.pilots||{};S.pilots.gq={name:'Guest',sector:D.sid,troops:3};
    hostRecv(L,{t:'qbask'});const ok1=__out[0];hostRecv(L,{t:'qbask'});const no=__out[1];const P=S.pilots.gq;const t0=P.troops;hostRecv(L,{t:'qbend',res:'retreat',A:2});
    return JSON.stringify({ok1,no,t0,t1:P.troops,qbOn:!!P.qbOn,st:S.dev&&S.dev.st,tok:!!qvTok('queen'),live:qvTok('queen')&&qvTok('queen').live,W:W.sid,sid:D.sid})})()`);
  ok(gs.ok1&&gs.ok1.t==='qbok'&&gs.ok1.st.n===3&&gs.t0===0,'a guest\'s ask: the host takes their three companies aboard: '+JSON.stringify(gs.ok1));
  ok(gs.no&&gs.no.t==='qbno','a second ask while aboard is refused: '+(gs.no&&gs.no.why));
  ok(!gs.qbOn&&gs.st==='queen','a guest falling back settles with the host, the Queen still alive: '+JSON.stringify(gs));
  const gw=await J(`(()=>{const L=MP.cl.pX.L;__out=[];hostRecv(L,{t:'qbask'});hostRecv(L,{t:'qbend',res:'win',A:1});const r=PERSIST.srv.rec.gq;return JSON.stringify({dev:!!S.dev,leg:r&&r.leg.pts,ask:__out[0]&&__out[0].t})})()`);
  ok(gw.ask==='qbok'&&!gw.dev&&gw.leg===3,'a guest\'s win kills her through the host: '+JSON.stringify(gw));
  ok(!errs.length,'no page errors'+(errs.length?': '+errs.join(' | '):''));
  await b.close();console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
