import asyncio,os,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1000,'height':640});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file://'+os.path.abspath('index.html')+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{undock();document.getElementById('hud').style.visibility='hidden';document.getElementById('ov').style.visibility='hidden';return 1})()")
    out=[]
    for f in ['halcyon','varkesh','ostrova','pirate']:
      L=json.loads(await ev(f"JSON.stringify(devHullsOf('{f}'))"))
      for k in L:
        r=await ev(f"""(()=>{{const m=devHullAs('{f}','{k}');const p=W.player;if(!p)return'noship';p.x=0;p.y=9000;p.z=0;p.vx=p.vy=p.vz=0;faceInstant(p,0,0,1);p.thrusting=true;cam.mode='chase';cam.snap=true;for(const e of W.ents)if(e!==p&&e.npc)e.alive=false;return devHullName('{f}','{k}')}})()""")
        await pg.wait_for_timeout(700)
        fn=f'/tmp/backs/{f}_{k}.png';await pg.screenshot(path=fn,clip={'x':250,'y':150,'width':500,'height':380});out.append([f,k,r,fn])
    open('/tmp/backs/index.json','w').write(json.dumps(out));print(len(out),errs[:3]);await b.close()
asyncio.run(main())
