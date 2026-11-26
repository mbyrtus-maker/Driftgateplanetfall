# guard drones keep up with your ship under afterburner
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':900,'height':600});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print(await ev("(()=>{undock();devHull('skiff');const p=W.player;p.x=0;p.y=12000;p.z=0;faceInstant(p,1,0,0);p.vx=p.vy=p.vz=0;p.load=p.load||{};p.load.drone=3;deployDrones(p);for(const d of p.drones){d.x=p.x+rnd(-60,60);d.y=p.y+rnd(-30,30);d.z=p.z+rnd(-60,60)}return 'drones '+W.ents.filter(e=>e.role==='drone'&&e.mom===p&&e.alive).length})()"))
    d="(()=>{const p=W.player;return JSON.stringify({spd:Math.round(hyp(p.vx,p.vy,p.vz)),d:W.ents.filter(e=>e.role==='drone'&&e.mom===p&&e.alive).map(e=>Math.round(d3(e,p)))})})()"
    await pg.keyboard.down('w');await pg.keyboard.down('Shift')
    for i in range(5):
      await ev("(()=>{W.player.energy=W.player.st.eCap;return 1})()");await pg.wait_for_timeout(2500);print(await ev(d))
    await pg.keyboard.up('Shift');await pg.keyboard.up('w');print('errors',errs[:3]);await b.close()
asyncio.run(main())
