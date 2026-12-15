// The support hand's review sheets (1718_fparms.js, 1724_ozguns.js), on the persistent test copy: every gun in first person in
// standard armour, the support hand from the side and from under, the cell swap, recoil and the cooking grenade, with the Ozea
// guns and with the Kenney guns (?ozguns=0). Build first (python3 tools/build.py --persist).
//   NODE_PATH=$(npm root -g) DG_OUT=/tmp/lh node tools/previews/lefthand_sheet.js
// Writes lefthand_front.png, lefthand_side.png and lefthand_swap.png to DG_OUT (deviceScaleFactor 2). A tile's view may move and
// turn the gun (dx,dy,dz,yaw,pitch,roll) to show a grip from another side; the upper arms then stretch, since the shoulders stay put.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{execSync}=require('child_process');
const OUT=process.env.DG_OUT||'/tmp',TMP=path.join(OUT,'lefthand_tiles');fs.mkdirSync(TMP,{recursive:true});
const FP='0,0,0,0,0,0',LEFT='.2,.22,.1,-1.25,0,0',RIGHT='.05,.2,.15,1.2,0,0',UNDER='.1,.3,.1,.3,-1.1,0',UP='0,.3,0,0,0,0';
const cF={x:560,y:310,width:720,height:450},cL={x:530,y:230,width:560,height:350},cR={x:290,y:225,width:560,height:350},cU={x:400,y:0,width:560,height:350},cW={x:160,y:160,width:960,height:600};
// sheet, label, weapon, view, crop, extra JS, ozguns (1 on, 0 off)
const T=[];
for(const [w,n] of[['carbine','CARBINE'],['rifle','RIFLE'],['shotgun','SHOTGUN']]){
  T.push(['front',n,w,FP,cF,'',1]);
  T.push(['side',n+': near side',w,LEFT,cL,'',1],['side',n+': far side',w,RIGHT,cR,'',1],['side',n+': from under',w,UNDER,cU,'',1])}
T.push(['front','PISTOLS','pistols',FP,cW,'',1],['front','PISTOL + SWORD','psword',FP,cW,'',1],['front','PISTOL + SWORD: swing','psword',FP,cW,'window.__hold={swing:.3}',1],
  ['front','GATE LANCE','gatelance',FP,cF,'',1],['front','SEAM CUTTER','carbine',FP,cF,'B.sc=1',1],['front','SWORD HILT (raised)','psword','0,.22,0,0,0,0',{x:160,y:300,width:720,height:450},'',1]);
for(const [w,n] of[['carbine','CARBINE'],['rifle','RIFLE'],['shotgun','SHOTGUN']]){T.push(['front',n+' (Kenney, ?ozguns=0)',w,FP,cF,'',0],['side',n+' (Kenney): far side',w,RIGHT,cR,'',0])}
T.push(['side','SEAM CUTTER: far side','carbine',RIGHT,{x:380,y:200,width:560,height:350},'B.sc=1',1],['side','GATE LANCE: far side','gatelance',RIGHT,cR,'',1],['side','GATE LANCE: near side','gatelance',LEFT,cL,'',1]);
for(const s of[.08,.25,.5,.8,.95])T.push(['swap','RIFLE cell swap '+s+' (raised into view)','rifle',UP,cW,`window.__hold={swap:${s}}`,1]);
T.push(['swap','CARBINE cell swap .5 (raised)','carbine',UP,cW,'window.__hold={swap:.5}',1],['swap','SHOTGUN cell swap .5 (raised)','shotgun',UP,cW,'window.__hold={swap:.5}',1],
  ['swap','RIFLE recoil','rifle',FP,cF,'window.__hold={kick:1};B.heat=BRD.heatMax*.8',1],['swap','SHOTGUN recoil','shotgun',FP,cF,'window.__hold={kick:1}',1],
  ['swap','RIFLE: grenade cooking','rifle',FP,cW,'window.__hold={cook:.6}',1],['swap','PISTOLS: grenade cooking','pistols',FP,cW,'window.__hold={cook:.6}',1],['swap','RIFLE (Kenney) cell swap .5 (raised)','rifle',UP,cW,'window.__hold={swap:.5}',0]);
const errs=[];
async function run(oz,list){const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const ctx=await b.newContext({viewport:{width:1280,height:760},deviceScaleFactor:2}),pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push('PAGEERR '+String(e).slice(0,400)));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|Fetch API cannot load/.test(m.text()))errs.push('console: '+m.text().slice(0,400))});
  await pg.goto('file://'+path.resolve(__dirname,'..','..','test','index.html')+'?name=Tester&playtest=1'+(oz?'':'&ozguns=0'),{waitUntil:'domcontentloaded'});await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:120000});
  await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.waitForTimeout(1500);
  await pg.waitForFunction('window.__dg&&__dg.ev("!!(S&&S.player)")',null,{timeout:30000});
  const ev=c=>pg.evaluate(c=>__dg.ev(c),c);
  await ev("(()=>{htLock=function(){};PLT.noDoor=1;return 1})()");await ev("ptJump('sab_run')");await pg.waitForTimeout(2500);
  await pg.evaluate("for(const e of document.body.querySelectorAll('*'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden'");
  await pg.evaluate("(()=>{for(const c of document.querySelectorAll('canvas')){if(c.id!=='gl')c.style.visibility='hidden'}})()");
  await ev("(()=>{const H=LR;H.site.def.tick=null;for(const f of H.bd.foes)f.off=true;H.bd.drone=null;H.pitch=0;window.__v=[0,0,0,0,0,0];window.__hold=null;const lp=()=>{try{const h=window.__hold,B=LR&&LR.bd;if(h&&B){if(h.swap!=null){B.swapT0=BRD.swapT;B.swap=BRD.swapT*(1-h.swap)}if(h.kick!=null)B.kick=h.kick;if(h.cook!=null)B.cook=h.cook;if(h.swing!=null)B.swing=W.t-h.swing*.34}}catch(e){}requestAnimationFrame(lp)};lp();const o=bdViewGun;bdViewGun=function(H,B,t,at,gx,gy,gz,VS,sw){const v=window.__v;if(v[3])qMul(_bgq2,qAxis(0,1,0,v[3],{x:0,y:0,z:0,w:1}),_bgq2);if(v[4])qMul(_bgq2,qAxis(1,0,0,v[4],{x:0,y:0,z:0,w:1}),_bgq2);if(v[5])qMul(_bgq2,qAxis(0,0,1,v[5],{x:0,y:0,z:0,w:1}),_bgq2);return o.call(this,H,B,t,at,gx+v[0],gy+v[1],gz+v[2],VS,sw)};return 1})()");
  for(const t of list){await ev(`(()=>{const B=LR.bd;B.wpn=${JSON.stringify(t[2])};B.arm='light';B.kick=0;B.heat=0;B.holA=0;B.swap=0;B.cook=-1;B.sc=0;window.__v=[${t[3]}];window.__hold=null;${t[5]};return 1})()`);await pg.waitForTimeout(500);
    await pg.screenshot({path:t[7],clip:t[4]})}
  const st=await ev("JSON.stringify({fpr:FPR.on,fprErr:FPR.err&&String(FPR.err.stack||FPR.err).slice(0,300),ozg:OZG.on,ozgErr:OZG.err&&String(OZG.err)})");console.log('ozguns',oz,st);await b.close()}
(async()=>{T.forEach((t,i)=>t[7]=path.join(TMP,'t'+i+'.png'));
  for(const oz of[1,0])await run(oz,T.filter(t=>t[6]===oz));
  for(const sh of['front','side','swap']){const L=T.filter(t=>t[0]===sh);fs.writeFileSync(path.join(TMP,sh+'.json'),JSON.stringify(L.map(t=>[t[1],t[7]])));
    execSync(`python3 - <<'PY'
import json
from PIL import Image,ImageDraw,ImageFont
L=json.load(open(${JSON.stringify(path.join(TMP,sh+'.json'))}))
try:F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30)
except Exception:F=ImageFont.load_default()
W,H,C=1120,700,3
S=Image.new('RGB',(W*C+8*(C-1),(H+8)*((len(L)+C-1)//C)-8),(0,0,0))
for i,(n,f) in enumerate(L):
    im=Image.open(f).convert('RGB');k=max(W/im.width,H/im.height);im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS).crop((0,0,W,H))
    d=ImageDraw.Draw(im);w=d.textlength(n,font=F);d.rectangle((0,0,w+24,46),fill=(0,0,0));d.text((12,6),n,font=F,fill=(255,255,255))
    S.paste(im,((i%C)*(W+8),(i//C)*(H+8)))
S.save(${JSON.stringify(path.join(OUT,'lefthand_'+sh+'.png'))})
PY`,{shell:'/bin/bash'})}
  console.log('errors:',JSON.stringify([...new Set(errs)]))})();
