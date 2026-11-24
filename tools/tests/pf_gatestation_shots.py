import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath('index.html')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{undock();const P=S.player;exitSector();P.sector='os';P.docked=null;enterSector('os');for(let i=0;i<200;i++){if(pfDay('os').k>.95)break;S.T+=15}return 1})()")
    for name,back,side,up in [('axis',2600,0,0),('oblique',2000,1300,900)]:
      await ev(f"(()=>{{const g=pfGeo(W.sid),n=g.n,e=W.player,ux=-n.z,uz=n.x;e.x=g.ring.x-n.x*{back}+ux*{side};e.y=g.ring.y-n.y*{back}+{up};e.z=g.ring.z-n.z*{back}+uz*{side};e.vx=e.vy=e.vz=0;qLook(g.ring.x-e.x,g.ring.y-e.y,g.ring.z-e.z,0,1,0,e.q);cam.snap=true;cam.mode='cockpit';return 1}})()")
      await pg.wait_for_timeout(1500);await pg.screenshot(path=f'/tmp/pf/gs_{name}.png')
    print(errs[:3]);await b.close()
asyncio.run(main())
