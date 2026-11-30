# the galaxy map key lists every mark the map draws (mapKeyRows), opens from KEY and closes; screenshot
import asyncio,os
from playwright.async_api import async_playwright
G='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("undock()");await pg.wait_for_timeout(1000)
    await ev("toggleMap()");await pg.wait_for_timeout(800)
    box=await pg.evaluate("(()=>{const r=document.getElementById('mapCv').getBoundingClientRect();return[r.right-40,r.bottom-18]})()")
    await pg.mouse.click(*box);await pg.wait_for_timeout(500)
    print('open',await ev("(()=>{const el=document.getElementById('mapKeyPanel');return !!el&&!el.hidden&&el.querySelectorAll('.mk-r').length+' rows '+el.querySelectorAll('.mk-g').length+' groups'})()"))
    await pg.screenshot(path='/tmp/mapkey.png')
    await pg.evaluate("document.querySelector('[data-mk=close]').click()");await pg.wait_for_timeout(300)
    print('closed',await ev("document.getElementById('mapKeyPanel').hidden&&!mapKey"))
    await pg.mouse.click(*box);await pg.wait_for_timeout(300);print('reopen',await ev("!document.getElementById('mapKeyPanel').hidden"))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
