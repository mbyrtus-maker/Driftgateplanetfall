// Gas fields in flight (src/persist/1496_gfart.js): preview shots of stubbed fields on the persistent copy, and the cost.
// Run: flock /tmp/dgplanetfall-browser.lock node tools/previews/gasfields_shots.js [name filter...]
// DG_OUT is the folder for the PNGs (default /tmp); DG_GAME the page (default test/index.html).
const {chromium}=require('playwright'),path=require('path');
const GAME='file://'+path.resolve(process.env.DG_GAME||path.join(__dirname,'..','..','test','index.html')),OUT=process.env.DG_OUT||'/tmp';
// the camera is taken over (window._CAM) so a shot never depends on the chase camera
const HOOK="(()=>{if(window._gfHook)return 1;window._gfHook=1;const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);const C=window._CAM;if(C){cam.x=C.x;cam.y=C.y;cam.z=C.z;qLook(C.lx-C.x,C.ly-C.y,C.lz-C.z,0,1,0,cam.q);qRot(cam.q,1,0,0,cX);qRot(cam.q,0,1,0,cY);qRot(cam.q,0,0,1,cZ)}return r};return 1})()";
// A: the field (f: m, m0, id, r), camera and look offsets from its centre (none: the game's own camera), where the player's ship is parked, on: siphoning
const SHOT="((A)=>{const f=Object.assign({id:1,sid:W.sid,x:1800,y:150,z:-900,r:650},A.f);S.gf={[W.sid]:[f].concat(A.more||[])};\n  const C=A.cam?{x:f.x+A.cam[0],y:f.y+A.cam[1],z:f.z+A.cam[2],lx:f.x+A.look[0],ly:f.y+A.look[1],lz:f.z+A.look[2]}:null;window._CAM=C;\n  const sp=[f.x+A.ship[0],f.y+A.ship[1],f.z+A.ship[2]];clearInterval(window._PI);\n  const hold=()=>{const e=W.player;if(!e)return;e.x=sp[0];e.y=sp[1];e.z=sp[2];e.vx=e.vy=e.vz=0;e.hull=e.st.hull;e.shield=e.st.sCap;e.gfOn=A.on?1:0;if(A.face)faceInstant(e,A.face[0],A.face[1],A.face[2])};hold();window._PI=setInterval(hold,16);\n  for(const e of document.body.querySelectorAll('*')){if(e!==G.canvas&&!e.contains(G.canvas))e.style.visibility=A.hud?'':'hidden'}\n  return JSON.stringify({sid:W.sid,full:gfaFull(f)})})";
const COST="(()=>{const F=S.gf[W.sid],t=W.t,N=12;const run=(on)=>{const keep=S.gf;if(!on)S.gf={};const px=new Uint8Array(4);let t0=performance.now();for(let i=0;i<N;i++){draw3D();G.readPixels(0,0,1,1,G.RGBA,G.UNSIGNED_BYTE,px)}const ms=(performance.now()-t0)/N;S.gf=keep;return ms};\n  run(1);const off=run(0),on=run(1),off2=run(0),on2=run(1);let t0=performance.now();for(let i=0;i<2000;i++){gfaDraw(t+i*.016);BBn=0}const js=(performance.now()-t0)/2000;\n  gfaDraw(t);const quads=BBn/6;BBn=0;return JSON.stringify({frame_off_ms:[+off.toFixed(2),+off2.toFixed(2)],frame_on_ms:[+on.toFixed(2),+on2.toFixed(2)],js_only_ms:+js.toFixed(3),quads})})()";
const SHOTS=[
 {"name": "1_far_4km","f": { "m": {  "hy": 3000,  "nt": 1800 }, "m0": {  "hy": 3000,  "nt": 1800 }},"cam": [ 2600, 700, 3000],"look": [ 0, 0, 0],"ship": [ 2640, 690, 2940],"face": [ -1, -0.1, -1]},
 {"name": "2_edge","f": { "m": {  "hy": 3000,  "nt": 1800 }, "m0": {  "hy": 3000,  "nt": 1800 }},"cam": [ 560, 120, 560],"look": [ 0, 0, 0],"ship": [ 500, 95, 470],"face": [ -1, -0.1, -1]},
 {"name": "3_inside_siphon","f": { "m": {  "hy": 3000,  "nt": 1800 }, "m0": {  "hy": 3000,  "nt": 1800 }},"cam": [ 150, 40, 210],"look": [ 80, 10, 120],"ship": [ 95, 14, 140],"face": [ -0.3, 0, -1],"on": 1},
 {"name": "4_inside_hud","f": { "m": {  "hy": 3000,  "nt": 1800 }, "m0": {  "hy": 3000,  "nt": 1800 }},"cam": null,"ship": [ 120, 20, 180],"face": [ -0.5, 0, -1],"on": 1,"hud": 1},
 {"name": "5_half_empty","f": { "m": {  "hy": 900,  "nt": 1260 }, "m0": {  "hy": 3000,  "nt": 1800 }},"cam": [ 1000, 300, 1300],"look": [ 0, 0, 0],"ship": [ 1040, 300, 1250],"face": [ -1, -0.1, -1]},
 {"name": "6_full_same_view","f": { "m": {  "hy": 3000,  "nt": 1800 }, "m0": {  "hy": 3000,  "nt": 1800 }},"cam": [ 1000, 300, 1300],"look": [ 0, 0, 0],"ship": [ 1040, 300, 1250],"face": [ -1, -0.1, -1]},
 {"name": "7_worked_out_10pct","f": { "m": {  "hy": 300,  "nt": 180 }, "m0": {  "hy": 3000,  "nt": 1800 }},"cam": [ 1000, 300, 1300],"look": [ 0, 0, 0],"ship": [ 1040, 300, 1250],"face": [ -1, -0.1, -1]},
 {"name": "8_three_gases","f": { "id": 7, "r": 740, "m": {  "hy": 2400,  "nt": 1500,  "kr": 600 }, "m0": {  "hy": 2400,  "nt": 1500,  "kr": 600 }},"cam": [ 1300, 500, 1500],"look": [ 0, 0, 0],"ship": [ 1340, 500, 1450],"face": [ -1, -0.1, -1]},
 {"name": "9_kryon_rich","f": { "id": 12, "r": 560, "m": {  "kr": 2000,  "nt": 900 }, "m0": {  "kr": 2000,  "nt": 900 }},"cam": [ 900, -250, 1200],"look": [ 0, 0, 0],"ship": [ 940, -250, 1150],"face": [ -1, 0.1, -1]}
];
(async()=>{const only=process.argv.slice(2),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1400,height:860},deviceScaleFactor:2}),errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto(GAME+'?name=Tester',{waitUntil:'domcontentloaded'});await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:90000});
  await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
  const ev=c=>pg.evaluate(c=>__dg.ev(c),c);
  await ev("(()=>{undock();W.player.hull=W.player.st.hull;return 1})()");await ev(HOOK);
  for(const A of SHOTS){if(only.length&&!only.some(o=>A.name.includes(o)))continue;
    const info=await ev(SHOT+'('+JSON.stringify(A)+')');await pg.waitForTimeout(2500);const f=OUT+'/gasfield_'+A.name+'.png';await pg.screenshot({path:f});console.log(A.name,info,f);
    if(['1_far_4km','2_edge','3_inside_siphon'].includes(A.name)&&process.env.DG_COST)console.log('  cost',await ev(COST))}
  console.log('frame errors',await ev("JSON.stringify((window.__dgErr||[]).filter(e=>e.where==='gfart'))"),'page errors',errs.slice(0,5));
  await b.close()})();
