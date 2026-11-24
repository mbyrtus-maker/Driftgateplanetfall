# Planetfall: flying into the ground or a building at speed destroys the ship; a slow touch only bumps.
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    GO="(()=>{undock();const P=S.player;exitSector();P.sector='vb';P.docked=null;enterSector('vb');pfToSurf(W.player);W.ents=W.ents.filter(e=>e.isPlayer);return 1})()"
    await ev(GO);await pg.wait_for_timeout(3000)
    print('slow touch (20 m/s)',await ev("(()=>{const e=W.player,x=3000,z=3000;e.x=x;e.z=z;e.y=PF.Y+pfH(W.sid,x,z)+e.st.radius*.8-1;e.vx=0;e.vy=-20;e.vz=0;pfPhys(e,.016);return JSON.stringify({alive:e.alive,hull:Math.round(e.hull)})})()"))
    print('dive into the ground (150 m/s)',await ev("(()=>{const e=W.player,x=3200,z=3000;e.x=x;e.z=z;e.y=PF.Y+pfH(W.sid,x,z)+e.st.radius*.8-1;e.vx=100;e.vy=-110;e.vz=0;pfPhys(e,.016);return JSON.stringify({alive:e.alive,dead:!!W.dead,feed:FEED.slice(-1)[0].msg})})()"))
    await ev(GO);await pg.wait_for_timeout(3000)
    print('into a building (120 m/s)',await ev("(()=>{const c=coOf('vb'),L=CO_L[c.id];let bx=null;for(const[k,a]of L.grid)for(const q of a)if(q.y1-q.y0>40&&!bx)bx=q;const e=W.player;W.dead=false;e.alive=true;e.hull=e.st.hull;e.x=bx.x0-2;e.z=(bx.z0+bx.z1)/2;e.y=PF.Y+(bx.y0+bx.y1)/2;e.vx=120;e.vy=0;e.vz=0;coCollide(e);return JSON.stringify({alive:e.alive,feed:FEED.slice(-1)[0].msg})})()"))
    await pg.wait_for_timeout(1500);await pg.screenshot(path=os.environ.get('DG_OUT','/tmp')+'/crash.png')
    print('errors',len(errs),errs[:3]);await b.close()
asyncio.run(main())
