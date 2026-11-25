# the dock's Company tab beside Allegiance: present at a freeport, sets up a company (deposit), then shows the profile;
# Allegiance no longer sets it up; number keys reach it
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('console: '+m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('docked',await ev("S.player.docked"),await ev("[...document.querySelectorAll('#dTabs .mtab')].map(b=>b.textContent).join(',')"))
    print('allegiance has no setup',await ev("(()=>{dockTab='allegiance';renderDock();return !document.querySelector('#dBody [data-act=coprof]')})()"))
    print('company tab',await ev("(()=>{const b=[...document.querySelectorAll('#dTabs .mtab')].find(x=>/Company/.test(x.textContent));b.click();return dockTab})()"))
    await pg.screenshot(path='/tmp/dcomp_setup.png')
    print('body',await ev("$('dBody').innerText.slice(0,160).replace(/\\n/g,' | ')"))
    print('funded before',await ev("coFunded(S.player)"))
    await ev("(()=>{devLedger(()=>{S.player.credits+=150000});return 1})()")
    await pg.fill('#coNm','Okafor Haulage')
    print('save',await ev("(()=>{renderDock();const b=document.querySelector('#dcoBody [data-co=cosave]');if(!b)return 'no save btn: '+[...document.querySelectorAll('#dcoBody button')].map(x=>x.dataset.co).join(',');b.click();return $('dErr').textContent})()"))
    print('funded',await ev("coFunded(S.player)"),await ev("coName(S.player)"))
    await pg.screenshot(path='/tmp/dcomp_done.png')
    print('key',await ev("(()=>{const i=DOCK_TOP.findIndex(g=>g[0]==='company');dockTab='home';renderDock();window.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit'+(i+1),key:String(i+1),bubbles:true}));return i+1+' '+dockTab})()"))
    print('open co screen',await ev("(()=>{document.querySelector('#dcoBody [data-co=uxgo]').click();return !$('company').hidden&&coSec})()"))
    print('errors',errs[:5]);await b.close()
asyncio.run(main())
