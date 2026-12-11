// usage: NODE_PATH=<playwright node_modules> node tools/tests/broodclear.js   (DG_GAME=test/index.html for the persistent copy)
// Brood systems hold no outlaws (Matt, 11 Dec 2026; 937_broodclear.js): an outlaw whose lair's system turns Brood rehomes outside
// Brood space (the old hulk left as a wreck with its stash), not while someone walks the hulk; an Unbound forward lair the Brood
// overruns spills its fort as debris; new outlaw lairs, Unbound lairs, hidden-market jobs avoid Brood
// systems. The ledger stays exact.
'use strict';
const {chromium}=require('playwright'),path=require('path');
const GAME='file://'+path.resolve(process.env.DG_GAME||path.join(__dirname,'..','..','index.html'));
const LED=`(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()`;
// a quiet system turned Brood: a Bloom Node rooted from the Brood's own stores (as broodTakeover does)
const ROOT=`function root(sid){const st=S.econ.stock.brood;for(const k in DEPOT_COST)st[k]=Math.max(st[k]||0,0);const c={};for(const k in DEPOT_COST){const n=Math.min(st[k]||0,DEPOT_COST[k]);if(n>0){inv.take(st,k,n);c[k]=n}}makeStation(sid,'brood','depot',stationSite(sid),c);try{sectorOwnerReset()}catch(e){}}`;
const STEPS=[
  ["an hour in: outlaws with lairs, none in a Brood system", `(()=>{running=false;exitSector();W=null;for(let i=0;i<360;i++){S.T+=10;strategicTick();updateEvents()}
    const L=olwLive().filter(C=>C.lair);return JSON.stringify({lairs:L.length,inBrood:L.filter(C=>brSys(C.lair.sid)).length})})()`, "r.lairs>=1&&r.inBrood===0"],
  ["the Brood roots in an outlaw's lair system: while someone walks the hulk it waits; then the gang moves out of Brood space, the old hulk left as a wreck with its stash; ledger exact",
   `(()=>{${ROOT};const C=olwLive().find(C=>C.lair);const L=C.lair,old=L.sid,ps=S.econ.stock.pirate,k=RAWS.find(e=>(ps[e]||0)>=5)||'fe';if((ps[k]||0)<5)ps[k]=(ps[k]||0);
    const n=Math.min(5,ps[k]||0);if(n>0){inv.take(ps,k,n);inv.add(olwStash(C),k,n)}root(old);S.ledger0=ledger();const out={old,brood:brSys(old),n};
    const lr0=LR;LR={mis:{tgt:{wr:L.id,sid:old}}};S.brcT=0;try{brClearTick()}finally{LR=lr0}out.waited=C.lair===L;
    S.brcT=0;brClearTick();out.moved=C.lair!==L;out.now=C.lair&&C.lair.sid;out.nowBrood=brSys(out.now);out.home=olwHome(C);
    out.wreck=(S.sectors[old].wrecks||[]).some(w=>w===L&&/abandoned/.test(w.name));out.outl=L.outl;out.led=${LED};return JSON.stringify(out)})()`,
   "r.brood&&r.waited&&r.moved&&r.now&&r.now!==r.old&&!r.nowBrood&&r.home===r.now&&(r.n===0||r.wreck)&&r.outl===undefined&&r.led==='exact'"],
  ["an Unbound forward lair the Brood overruns: gone, its fort spilled as debris; ledger exact",
   `(()=>{${ROOT};const srcs=Object.values(S.econ.stock).filter(Boolean);
    const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!DEF[id].home&&LAIR.kinds.includes(DEF[id].kind)&&!S.stations[id]&&!brSys(id)&&!unbLairs().some(x=>x.sid===id));
    const fort={};for(const k in LAIR.cost){let need=LAIR.cost[k];for(const x of srcs){const n=Math.min(need,x[k]||0);if(n>0){inv.take(x,k,n);inv.add(fort,k,n);need-=n}}}if(!invMass(fort))return JSON.stringify({poor:1});const x={id:S.nextId++,sid,fort,T0:S.T};unbLairs().push(x);S.ledger0=ledger();
    const d0=Object.assign({},S.sectors[sid].debris);root(sid);S.brcT=0;brClearTick();const s=S.sectors[sid];let spilled=0;for(const e of RAWS)spilled+=s.debris[e]-(d0[e]||0);
    return JSON.stringify({sid,gone:!unbLairs().includes(x),spilled,led:${LED}})})()`, "r.gone&&r.spilled>0&&r.led==='exact'"],
  ["new sites avoid Brood space: outlaw lairs, Unbound lairs, the hidden-market job",
   `(()=>{${ROOT};let n=0;for(const d of SECTOR_DEFS){const id=d.id;if(n<2&&!d.home&&LAIR.kinds.includes(d.kind)&&!S.stations[id]&&!brSys(id)){root(id);n++}}
    let ol=0,ul=0,tries=0;for(let i=0;i<300;i++){const a=olwLairSpot();if(a&&brSys(a))ol++;const b=unbLairSpot();if(b&&brSys(b))ul++;if(a||b)tries++}
    const hm=hmJobPlanet(S.player),hmBad=!!(hm&&brSys(hm.sid));const free=SECTOR_DEFS.filter(d=>!d.home&&LAIR.kinds.includes(d.kind)&&!S.stations[d.id]&&!brSys(d.id)).length;return JSON.stringify({rooted:n,ol,ul,tries,free,hmBad})})()`, "r.rooted>=1&&(r.tries>0||r.free===0)&&r.ol===0&&r.ul===0&&!r.hmBad"],
];
let fails=[];const chk=(n,c,x)=>{console.log((c?'ok   ':'FAIL ')+n+(x!==undefined?' · '+JSON.stringify(x).slice(0,900):''));if(!c)fails.push(n)};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1280,height:760}});const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push('console: '+m.text().slice(0,300))});
  await pg.goto(GAME+'?name=Tester',{waitUntil:'domcontentloaded'});await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
  await pg.waitForFunction('window.__dg&&__dg.ev("!!(S&&S.player)")',null,{timeout:30000});const ev=c=>pg.evaluate(c=>__dg.ev(c),c);
  await ev("(()=>{htLock=function(){};return 1})()");
  for(const[name,code,cond]of STEPS){let r;try{r=JSON.parse(await ev(code))}catch(e){r={err:String(e)}}let c=false;try{c=!!(new Function('r','return '+cond))(r)}catch(e){}chk(name,c,r)}
  chk('no page errors',!errs.length,errs.slice(0,6));await b.close();console.log(fails.length?'FAILED: '+fails.join('; '):'ALL OK');process.exit(fails.length?1:0)})();
