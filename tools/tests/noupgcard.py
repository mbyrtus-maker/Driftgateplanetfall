# usage: python3 tools/tests/noupgcard.py   (DG_GAME=<file> tests another build)
# Tests the persistent test copy, test/index.html (src/persist/1026_noupgcard.js). With 4 Alloy Plate aboard at a friendly station
# the dock home shows no "Upgrade ready" card and no Fit Grade button, the Ship tab has no "upgrade you can fit" dot, the red
# "Upgrades in place are gone" line is not up, and the old card still shows when companies are off (upgReady itself untouched).
# gradeCap is lifted to 5 so the old check would fire (Matt was level 10).
import asyncio,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('DG_CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('glen',await ev("S.glen"),'rdOn',await ev("rdOn()"))
    chk('a persistent galaxy has companies on',await ev("rdOn()"))
    # the raw check (Driftgate 1's) would offer armour grade 2 for these plates
    await ev("(()=>{gradeCap=()=>5;const P=S.player;P.cargo.plate=(P.cargo.plate||0)+24;P.credits+=5000;openDock('home');dockTab='home';renderDock();return 1})()")
    await pg.wait_for_timeout(400)
    html=await ev("document.getElementById('dock').innerHTML")
    chk('no "Upgrade ready" card','Upgrade ready' not in html)
    chk('no Fit Grade button','data-act="upg"' not in html)
    chk('no red "Upgrades in place are gone" line','Upgrades in place are gone' not in html)
    chk('no "upgrade you can fit" dot',await ev("!dockDots(dockCtx(),S.player,[S.player.cargo,dockCtx().storage]).ship"))
    chk('the makers\' Upgrades card is still there','<span>Upgrades</span>' in html)
    off=await ev("(()=>{const c=S.corp;S.corp=null;try{const srcs=[S.player.cargo,dockCtx().storage];return !!upgReady(dockCtx(),S.player,srcs)}finally{S.corp=c}})()")
    chk('with companies off the old check still offers it',off)
    chk('no page errors',not errs,errs[:3])
    await b.close()
  print('PASS' if not fails else 'FAIL: '+', '.join(fails));sys.exit(1 if fails else 0)
asyncio.run(main())
