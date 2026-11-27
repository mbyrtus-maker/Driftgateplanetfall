# leaving a power (sworn pilot) and dissolving a declared faction from the Allegiance tab
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1200,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&sworn=halcyon',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('start',await ev("S.player.sworn+' home '+S.player.home+' docked '+S.player.docked+' at '+S.player.sector+' stand '+JSON.stringify(S.player.stand)+' L0 '+ledger()"))
    await ev("(openDock('allegiance'),dockTab='allegiance',renderDock(),1)")
    print('btn',await ev("!!document.querySelector('#dock [data-act=leavefac]')"))
    await ev("(document.querySelector('#dock [data-act=leavefac][data-arg=ask]').click(),1)")
    print('confirm shown',await ev("!!document.querySelector('#dock [data-act=leavefac][data-arg=yes]')"))
    await ev("(document.querySelector('#dock [data-act=leavefac][data-arg=yes]').click(),1)")
    print('after',await ev("S.player.sworn+' home '+S.player.home+' ('+DEF[S.player.home].name+') stand '+JSON.stringify(S.player.stand)+' | '+dockErr"))
    print('rating shown',await ev("$('dock').innerHTML.includes('Contractor Rating')"),'declOK',await ev("declOK(S.player)"))
    await ev("(undock(),1)");await pg.wait_for_timeout(8000)
    print('flying ok',await ev("W.player.alive+' '+S.player.sector"))
    # dissolve
    print('dissolve',await ev("(()=>{S.player.decl={name:'Tester Free Company',T:S.T};lvAsk=null;dockAction('dissolve','yes');return dockErr+' | decl '+S.player.decl})()"))
    print('ledger',await ev("JSON.stringify(ledger()).slice(0,200)"))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
