# when an outpost changes hands while you're in its system, the old owner's patrol wing leaves through a gate
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);return b.length?'DRIFT '+b:'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':900,'height':600});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print(await ev("(()=>{const o=S.outposts[OUT_BY_SECTOR.sh];o.owner='halcyon';const P=S.player;undock();exitSector();P.sector='sh';P.docked=null;enterSector('sh');spawnWing('patrol','halcyon',3,true);return o.name})()"))
    lst="JSON.stringify(W.ents.filter(e=>e.npc&&e.alive&&e.side==='halcyon').map(e=>e.role))"
    print('before',await ev(lst),await ev(LED))
    await ev("(()=>{capture(S.outposts[OUT_BY_SECTOR.sh],'ostrova');return 1})()")
    print('after capture',await ev(lst))
    for i in range(6):
      await pg.wait_for_timeout(8000);print(' ',await ev(lst))
    print('ledger',await ev(LED),'errors',errs[:3]);await b.close()
asyncio.run(main())
