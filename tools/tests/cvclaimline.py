# an unclaimed outpost tells a corvette pilot to fit an Intel Suite (cvClaimWhy): the prompt, the reminder and the dock refusal
import asyncio,os
from playwright.async_api import async_playwright
G='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("undock()");await pg.wait_for_timeout(800)
    o="({id:'t',name:'Test Post',owner:null,cap:{}})"
    print('fighter',await ev("opClaimPrompt(S.player,%s)"%o))
    await ev("devCvMe('varkesh',['weapons','troops','payload'])")
    print('no intel',await ev("opClaimPrompt(S.player,%s)"%o))
    print('why',await ev("cbWhy(S.player,%s)"%o))
    await ev("devCvMe('varkesh',['weapons','intel','payload'])")
    print('intel, unsworn',await ev("opClaimPrompt(S.player,%s)"%o))
    await ev("S.player.sworn='varkesh'")
    print('intel, sworn',await ev("opClaimPrompt(S.player,%s)"%o))
    print('claiming',await ev("opClaimPrompt(S.player,{id:'t',name:'Test Post',owner:null,cap:{side:'varkesh',p:.4}})"))
    await ev("S.player.cvCl=S.T+30");print('cooldown',await ev("opClaimPrompt(S.player,%s)"%o))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
