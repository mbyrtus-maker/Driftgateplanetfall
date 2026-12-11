const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const GAME='file://'+path.resolve(process.argv[2]),OUT=process.argv[3];fs.mkdirSync(OUT,{recursive:true});
const VIEWS=process.argv[4]?JSON.parse(process.argv[4]):[[2.6,0,0.0,'front'],[1.6,1.2,0.25,'quarter'],[1.1,-.4,0.1,'close']];
const PRE=process.argv[5]||'';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1300,height:760}});const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
await pg.goto(GAME+'?name=Tester',{waitUntil:'domcontentloaded'});await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
await pg.waitForFunction('window.__dg&&__dg.ev("!!(S&&S.player)")',null,{timeout:30000});const ev=c=>pg.evaluate(c=>__dg.ev(c),c);
if(PRE)await ev(PRE);
await ev("(()=>{htLock=function(){};dockTab='home';if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await pg.waitForTimeout(3000);
console.log(await ev("JSON.stringify({props:LR.Pl.props.filter(p=>p.k==='gearshop').map(p=>[p.x,p.z,p.y,p.yaw]),style:LR.Pl.S&&LR.Pl.S.key,rk:(LR.Pl._vdRk||[]).length})"));
for(const [d,lx,pt,name] of VIEWS){await ev(`(()=>{const p=LR.Pl.props.find(p=>p.k==='gearshop');const c=Math.cos(p.yaw),s=Math.sin(p.yaw),lz=${d},lx=${lx};LR.x=p.x+lx*c+lz*s;LR.z=p.z-lx*s+lz*c;LR.y=p.y||0;{const f=lrFloorAt(LR.Pl,LR.x,LR.z,LR.y);if(f)LR.room=f.room}
 const tx=p.x+(-1.5)*s,tz=p.z+(-1.5)*c;LR.yaw=Math.atan2((tx-LR.x),(tz-LR.z));LR.pitch=${pt};return 1})()`);await pg.waitForTimeout(1500);await pg.screenshot({path:path.join(OUT,name+'.png')})}
console.log('errs',errs.slice(0,5));await b.close()})();
