# the corvette bridge sits on the hull's back (cvBrOff): your corvette is drawn round it and you see the bow from the helm;
# the comms console renders for an independent pilot (csupBridgeHtml); screenshots from the helm for every line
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
    print('comms',await ev("(()=>{const t=makeDestroyer('player',W.sid,{});const e=W.ents.find(x=>x.tok===t)||spawnFrigate(t,true);enterBridge(e);openConsole('comms');const s=$('fcon').innerText;closeConsole();exitBridge();return /GUARD OR ESCORT/i.test(s)&&/SUPPLY RUN/i.test(s)&&s.length>200?'ok '+s.length:'BLANK '+s.length})()"))
    await pg.wait_for_timeout(800)
    for fac in ['halcyon','varkesh','ostrova','freehold']:
      print(fac,await ev("(()=>{if(W.cvBr)cvBrLeave(true);devToggle();$('devFac').value='%s';devShips();$('devShip').value='corvette';devDo('hull');devToggle();if(S.player.docked)undock();return S.player.cls})()"%fac))
      await pg.wait_for_timeout(1200)
      print(' ',await ev("(()=>{cvBrEnter();const B=W.cvBr;B.x=0;B.z=4.4;B.yaw=0;B.pitch=-.3;return JSON.stringify(cvBrOff().map(x=>+x.toFixed(1)))})()"))
      await pg.wait_for_timeout(1200);await pg.screenshot(path='/tmp/cvhull_%s.png'%fac)
      await ev("(()=>{const B=W.cvBr;B.x=3.6;B.z=-5.6;B.yaw=-2.6;B.pitch=.05})()");await pg.wait_for_timeout(600);await pg.screenshot(path='/tmp/cvhullb_%s.png'%fac)
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
