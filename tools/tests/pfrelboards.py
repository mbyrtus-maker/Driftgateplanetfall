# A declared player faction shows on every board of relations between the powers in the persistent test copy (Matt, 11 Dec 2026):
# tab, the dock's Home (overview) card, the Company screen's Allegiance -> Between the powers, and each power's Relations list.
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
async def main():
  fails=0
  def ok(c,m):
    nonlocal fails
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: fails+=1
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=60000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{relInit();S.player.decl={name:'Tester Combine',t:S.T};fsInit(S.player);S.player.decl.stand.halcyon=70;S.player.decl.stand.varkesh=-80;S.player.decl.stand.ostrova=0;S.player.allied={halcyon:1};return 1})()")
    ok(await ev("relSides().length===FAC_IDS.length+1"),'the faction is a side on the boards')
    a=await ev("allegianceHtml(S.player)")
    ok('Tester Combine' in a,'dock Allegiance tab lists it')
    k=await ev("(()=>{const c=dockCtx?dockCtx():null;return c?homeHtml(c,S.player,[],W&&W.player):''})()") if await ev("typeof dockCtx==='function'") else ''
    if k: ok('Tester Combine' in k,'dock Home card lists it')
    else: print('SKIP dock Home card (no dock context helper)')
    c=await ev("(()=>{coV.allegiance='rel';return alHtml(S.player)})()")
    ok('Tester Combine' in c,'Company screen, Between the powers, lists it')
    bands=await ev("JSON.stringify(FAC_IDS.map(f=>REL_BANDS[relBandX(f,'pf:'+pkeyOf(S.player))][0]))")
    print('  bands with halcyon, varkesh, ostrova',bands)
    ok(bands=='["Allied","War","Neutral"]','allied reads Allied, a power it fights reads War, neutral standing reads Neutral')
    d=await ev("(()=>{coV.allegiance='standing';coPk.allegiance='varkesh';return alHtml(S.player)})()")
    ok('Tester Combine' in d,"a power's Relations list includes it")
    ok(not errs,'no page errors '+' | '.join(errs[:2]))
    await b.close()
  print(f'{fails} FAILED' if fails else 'all passed')
asyncio.run(main())
