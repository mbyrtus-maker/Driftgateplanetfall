# Planetfall: VTOL hover in atmosphere: X toggles hover, W climbs, S descends, nothing held holds height, nose down moves forward,
# A/D slide, an easy descent lands, W lifts off into hover; X back to wing flight.
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    ST="JSON.stringify((()=>{const e=W.player;return{hover:!!e.pfHover,landed:!!e.landed,alive:e.alive,agl:Math.round(pfAgl(e)),vy:Math.round(e.vy),h:Math.round(hyp(e.vx,e.vz))}})())"
    await ev("(()=>{undock();const P=S.player;exitSector();P.sector='hu';P.docked=null;enterSector('hu');const e=W.player;pfToSurf(e);W.ents=W.ents.filter(x=>x.isPlayer);e.x=2000;e.z=-3000;e.y=PF.Y+pfH(W.sid,2000,-3000)+400;qLook(1,0,0,0,1,0,e.q);return 1})()")
    await pg.wait_for_timeout(1500)
    key=lambda k,down:pg.keyboard.down(k) if down else pg.keyboard.up(k)
    await pg.mouse.move(700,430);await pg.keyboard.press('x');await pg.wait_for_timeout(3000);print('X: hover, hands off 3 s',await ev(ST))
    await key('w',1);await pg.wait_for_timeout(3000);await key('w',0);print('W 3 s',await ev(ST))
    await pg.wait_for_timeout(2000);print('let go: holds',await ev(ST))
    await ev("(()=>{const e=W.player;qRot(e.q,0,0,1,_f);qLook(_f.x,-.45,_f.z,0,1,0,e.q);return 1})()");await pg.wait_for_timeout(3000);print('nose down: forward',await ev(ST))
    await ev("(()=>{const e=W.player;qRot(e.q,0,0,1,_f);qLook(_f.x,0,_f.z,0,1,0,e.q);return 1})()");await pg.wait_for_timeout(2500)
    await key('d',1);await pg.wait_for_timeout(2000);await key('d',0);print('D: slide',await ev(ST))
    await key('s',1)
    for i in range(40):
      await pg.wait_for_timeout(1000)
      if await ev("!!W.player.landed||!W.player.alive"):break
    await key('s',0);print('S down to the ground',await ev(ST))
    await pg.screenshot(path=os.environ.get('DG_OUT','/tmp')+'/hover_landed.png')
    await key('w',1);await pg.wait_for_timeout(2500);await key('w',0);print('W: lift off',await ev(ST),await ev('JSON.stringify({t:W.t,lt:W.player.landed&&W.player.landed.t,kw:keys.KeyW})'))
    await pg.screenshot(path=os.environ.get('DG_OUT','/tmp')+'/hover_up.png')
    await pg.keyboard.press('x');await pg.wait_for_timeout(1500);print('X: wing flight',await ev(ST))
    print('errors',len(errs),errs[:3]);await b.close()
asyncio.run(main())
