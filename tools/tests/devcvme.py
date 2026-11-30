# dev panel: Fly one with these (devCvMe) puts you in a corvette of the Spawn faction with the picked modules, loaded; the ledger stays exact
import asyncio,os
from playwright.async_api import async_playwright
G='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b:'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("undock()");await pg.wait_for_timeout(800)
    await pg.keyboard.press('Control+Alt+KeyD');await pg.wait_for_timeout(400)
    keys=await ev("CV_KEYS.join(',')");ks=keys.split(',')
    await ev("(()=>{$('devFac').value='varkesh';const s=[...document.querySelectorAll('#devCvm select')];s[0].value='%s';s[1].value='%s';s[2].value='%s'})()"%(ks[0],ks[1],ks[2]))
    await pg.click('[data-dev=cvMe]');await pg.wait_for_timeout(600)
    print('fly',await ev("$('devMsg').textContent"),'|',await ev("S.player.faction+'/'+S.player.cls+' '+S.player.cvm.join(',')+' ent '+(W.player.cvm||[]).join(',')"),'| want',ks[:3],'|',await ev(LED))
    await ev("(()=>{const s=[...document.querySelectorAll('#devCvm select')];s[0].value='';s[1].value='%s';s[2].value=''})()"%ks[3])
    await pg.click('[data-dev=cvMe]');await pg.wait_for_timeout(600)
    print('refit',await ev("S.player.faction+'/'+S.player.cls+' '+S.player.cvm.join(',')"),'|',await ev(LED))
    await pg.screenshot(path='/tmp/devcvme.png')
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
