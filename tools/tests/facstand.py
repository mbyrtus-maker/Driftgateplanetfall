# a declared faction's own standing: seeded from the founder's at declaring; the founder's changes move it in full and their
# personal record quietly; a member's at FST.memK; standOf answers it for the founder; proposals and audiences read it; drift
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1300,'height':820});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player&&W&&W.player)")',timeout=90000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('seed',await ev("""(()=>{const P=S.player;P.stand.halcyon=30;P.stand.varkesh=-15;P.decl={name:'Test Free Company',T:S.T};P.props=[];return JSON.stringify(fsInit(P))})()"""))
    print('founder hit',await ev("""(()=>{const P=S.player;standAdd('varkesh',-10,'test',P);return JSON.stringify({fac:facStand(P,'varkesh'),mine:P.stand.varkesh,read:standOf('varkesh',P)})})()"""))
    print('member',await ev("""(()=>{const P=S.player,M={name:'Mate',stand:{halcyon:0,varkesh:0,ostrova:0,neutral:0},fmem:pkeyOf(P)};S.pilots=S.pilots||{};S.pilots.m1=M;
      standAdd('halcyon',-20,'shot a freighter',M);return JSON.stringify({memberOwn:M.stand.halcyon,fac:facStand(P,'halcyon')})})()"""))
    print('proposal',await ev("""(()=>{const P=S.player;P.decl.stand.ostrova=50;S.propT={};window._ms=myStations;myStations=()=>[{sid:'x'}];declTick();myStations=window._ms;return JSON.stringify((P.props||[]).map(x=>x.f+':'+x.k))})()"""))
    print('drift',await ev("""(()=>{const P=S.player,a=facStand(P,'ostrova');standDrift(100);return a+' -> '+facStand(P,'ostrova')})()"""))
    print('tab',await ev("allegianceHtml(S.player).includes('standing with the powers')"))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
