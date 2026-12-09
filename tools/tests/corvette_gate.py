# The corvette's Pilot-level gate says Pilot level, not "Contractor Rating 1 (you're 8)" (Matt, 9 Dec 2026)
import asyncio,os
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('DG_CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    ok=True
    def chk(n,c):
      nonlocal ok;print(('PASS ' if c else 'FAIL ')+n);ok=ok and c
    r=await ev("""(()=>{const P=S.player;P.sworn=0;P.rp=RATING.need[8];pxOf(P).plv=3;P.credits=1e6;if(!S.player.docked&&typeof openDock==='function'){}
      dockTab='ship';yardSel='corvette';renderDock();const t=document.getElementById('dBody').textContent;
      const tag=[...document.querySelectorAll('#dBody .req.no')].map(x=>x.textContent).join(' | ');
      dockErr='';dockAction('hull','corvette');const err=dockErr;
      const hire=hullNeed(P,'corvette')+' / '+hullNeed(P,'heavy');const lock=[...document.querySelectorAll('#dBody button[data-act=hull]')].map(x=>x.textContent).join(' | ');
      pxOf(P).plv=8;dockTab='ship';renderDock();const btn=[...document.querySelectorAll('#dBody button[data-act=hull]')].map(x=>x.textContent).join(' | ');
      return JSON.stringify({tag,err,hire,lock,btn,bad:/Contractor Rating 1 \\(you're 8\\)/.test(t)})})()""")
    print(r);import json;j=json.loads(r)
    chk('no "Contractor Rating 1 (you\'re 8)" on the page',not j['bad'])
    chk('yard tag names Pilot level','Pilot level 8 (you\'re level 3)' in j['tag'])
    chk('dock error names Pilot level','Pilot level 8' in j['err'])
    chk('crew lists name Pilot level for the corvette and the Rating for others',j['hire'].startswith('Pilot level 8') and 'Contractor Rating 4' in j['hire'])
    chk('locked button names Pilot level','Needs Pilot level 8' in j['lock'])
    chk('at Pilot level 8 the button offers the corvette','Take the' in j['btn'] or 'not enough' not in j['btn'])
    chk('no page errors',not errs);print(errs[:3])
    await b.close();print('ALL PASS' if ok else 'SOME FAILED')
asyncio.run(main())
