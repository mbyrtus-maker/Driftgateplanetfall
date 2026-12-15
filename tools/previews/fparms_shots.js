// First-person arms preview shots (1718_fparms.js), on the persistent test copy: starts a sabotage run with ?playtest=1 and
// screenshots the view-gun for each weapon, armour and state. Build first (python3 tools/build.py --persist).
//   NODE_PATH=$(npm root -g) DG_OUT=/tmp/fp W="carbine~rifle|ghost~carbine||window.__hold={swap:.5}|reload" node tools/previews/fparms_shots.js
// W: items split by ~, each weapon|armour|extra JS|label (armour light, ghost, gateweave). window.__hold keeps a state every
// frame: {swap:0..1, kick:0..1, cook:s, swing:0..1, lad:0..1, emp:{}, hol:0..1}. VIEWS: name:dx,dy,dz,yaw,pitch,roll moves and
// turns the gun for a look at the grips from another side (fp: the real view). DSF=2 for 2x. PRE: JS run once first.
const OUT=process.env.DG_OUT||'/tmp';
// W=wpn:arm:extraJS ; VIEWS=name:dx,dy,dz,yaw,pitch,roll;...
const body=async(pg,ev,shot,errs)=>{
 await ev("ptJump('sab_run')");await pg.waitForTimeout(2500);
 await pg.evaluate("for(const e of document.body.querySelectorAll('*'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden'");
 await pg.evaluate("(()=>{for(const c of document.querySelectorAll('canvas')){if(c.id!=='gl')c.style.visibility='hidden'}})()");
 await ev("(()=>{const H=LR;H.site.def.tick=null;for(const f of H.bd.foes)f.off=true;H.bd.drone=null;H.pitch=0;window.__v=[0,0,0,0,0,0];window.__hold=null;const lp=()=>{try{const h=window.__hold,B=LR&&LR.bd;if(h&&B){if(h.swap!=null){B.swapT0=BRD.swapT;B.swap=BRD.swapT*(1-h.swap)}if(h.kick!=null)B.kick=h.kick;if(h.cook!=null)B.cook=h.cook;if(h.swing!=null)B.swing=W.t-h.swing*.34;if(h.lad!=null)LR.lad={x:LR.x,z0:LR.z,z1:LR.z,y0:LR.y,y1:LR.y,t0:W.t-h.lad*2,dur:2,up:1};if(h.emp)LR.manEmp=h.emp;if(h.hol!=null)B.holA=h.hol}}catch(e){}requestAnimationFrame(lp)};lp();const o=bdViewGun;bdViewGun=function(H,B,t,at,gx,gy,gz,VS,sw){const v=window.__v;if(v[3])qMul(_bgq2,qAxis(0,1,0,v[3],{x:0,y:0,z:0,w:1}),_bgq2);if(v[4])qMul(_bgq2,qAxis(1,0,0,v[4],{x:0,y:0,z:0,w:1}),_bgq2);if(v[5])qMul(_bgq2,qAxis(0,0,1,v[5],{x:0,y:0,z:0,w:1}),_bgq2);return o.call(this,H,B,window.__t!=null?window.__t:t,at,gx+v[0],gy+v[1],gz+v[2],VS,window.__sw!=null?window.__sw:sw)};return 1})()");
 if(process.env.PRE)await ev(process.env.PRE);
 const list=(process.env.W||'carbine').split('~');const views=(process.env.VIEWS||'fp:0,0,0,0,0,0').split(';');
 for(const w of list){const [wp,arm,extra,lab]=w.split('|');
  for(const vw of views){const [vn,vv]=vw.split(':');
  await ev(`(()=>{const B=LR.bd;B.wpn=${JSON.stringify(wp)};B.arm=${JSON.stringify(arm||'light')};B.kick=0;B.holA=0;B.swap=0;B.cook=-1;window.__v=[${vv}];window.__sw=null;window.__hold=null;LR.lad=null;LR.manEmp=null;${extra||''};return 1})()`);
  await pg.waitForTimeout(+(process.env.WAIT||600));
  const st=await ev("JSON.stringify({on:FPR.on,err:FPR.err&&String(FPR.err.stack||FPR.err).slice(0,300),thr:FPR._thr&&+FPR._thr.toFixed(2),thl:FPR._thl&&+FPR._thl.toFixed(2)})");if(!/"err":null/.test(st)||process.env.ST)console.log(w,vn,st);
  const f=`${OUT}/${process.env.TAG||'b'}_${wp}_${lab||arm||'light'}_${vn}.png`;
  await shot(f,vn==='fp'||process.env.FULLV?{x:+(process.env.CX||440),y:+(process.env.CY||330),width:+(process.env.CW||840),height:+(process.env.CH||430)}:{x:240,y:130,width:800,height:500});}
 }
};
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const dsf=+(process.env.DSF||1);const ctx=await b.newContext({viewport:{width:1280,height:760},deviceScaleFactor:dsf});const pg=await ctx.newPage();const errs=[];
pg.on('pageerror',e=>errs.push('PAGEERR '+String(e).slice(0,400)));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push('console: '+m.text().slice(0,400))});
const GAME='file://'+path.resolve(__dirname,'..','..','test','index.html');
await pg.goto(GAME+'?name=Tester&playtest=1'+(process.env.Q||''),{waitUntil:'domcontentloaded'});await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
await pg.waitForFunction('window.__dg&&__dg.ev("!!(S&&S.player)")',null,{timeout:30000});
const ev=c=>pg.evaluate(c=>__dg.ev(c),c);
await ev("(()=>{htLock=function(){};PLT.noDoor=1;return 1})()");
const shot=async(name,clip)=>{await pg.screenshot({path:name,clip})};
try{await body(pg,ev,shot,errs)}catch(e){console.log('SCRIPT ERR',e)}
console.log('errors:',JSON.stringify([...new Set(errs)].slice(0,12),null,1));await b.close()})();
