# developer panel: add a chosen good and quantity to the hold (flying) or this dock's storage (docked); too big errors
import asyncio
from playwright.async_api import async_playwright
import os
G='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b:'exact'})()"""
SHOT=os.environ.get('DG_SHOT','/tmp/devgoods.png')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{undock();devToggle();return 1})()");await pg.wait_for_timeout(300)
    print('options',await ev("$('devGood').options.length"),'btn',await ev("$('devGoodBtn').textContent"))
    await pg.fill('#devGoodQ','plate');print('filtered',await ev("[...$('devGood').options].map(o=>o.value).join(',')"))
    async def add(k,n):
      return await ev(f"(()=>{{$('devGood').innerHTML='<option value=\"{k}\">x</option>';$('devGoodN').value={n};devDo('gd:add');return $('devMsg').textContent+' | hold '+(S.player.cargo['{k}']||0)}})()")
    print('fly ok',await add('plate',2),await ev(LED))
    print('fly big',await add('plate',99999),await ev(LED))
    print('fly bad n',await add('plate',0))
    await ev("(()=>{const sid=S.player.sector;dock&&0;return 1})()")
    print('dock',await ev("(()=>{try{const e=W.ents.find(x=>x.type==='station');if(e){W.player.x=e.x;W.player.z=e.z;}dockAt?dockAt():null}catch(x){}return S.player.docked||'none'})()"))
    if not await ev("S.player.docked"):
      await ev("(()=>{S.player.docked='station';return 1})()")
    print('btn',await ev("(devGoodBtnLabel(),$('devGoodBtn').textContent)"))
    print('dock ok',await ev("(()=>{$('devGood').innerHTML='<option value=\"fe\">x</option>';$('devGoodN').value=5000;const c=dockCtx(),b0=c.storage.fe||0;devDo('gd:add');return $('devMsg').textContent+' | +'+((dockCtx().storage.fe||0)-b0)})()"),await ev(LED))
    await pg.screenshot(path=SHOT)
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
