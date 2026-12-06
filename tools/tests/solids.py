# usage: python3 tools/tests/solids.py
# (user, 5 Dec 2026) "Don't put objects you can walk through in the space. Either it's there or it isn't."
# In every kind of place on foot the player is walked at every prop standing on the deck, from the nearest free spot beside
# it; the test fails if any prop's middle can be reached. Painted and flat things (floor outlines, rugs, grass, bay markings,
# wall boards and screens) are not objects. Every station must still be reachable afterwards.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
AUD="(()=>{const H=LR;if(!H)return JSON.stringify({no:1});const a=iwSolidAudit(H);let reach=null;try{const r=iwReach(H);reach=(r.cut||r.unreached||[]).length}catch(e){}a.reach=reach;lrLeave(true);return JSON.stringify(a)})()"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1200,'height':760});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};dockTab='home';if($('dock').hidden)openDock('home');renderDock();return 1})()")
    for name,go in [('a freeport station',"dockClick('depotwalk','')"),('the boarded escort',"dockClick('bdex','')"),('the drill room',"dockClick('bddrill','')")]:
      await ev("(()=>{if($('dock').hidden)openDock('home');%s;return 1})()"%go);await pg.wait_for_timeout(2500)
      r=json.loads(await ev(AUD));chk(name+': no prop can be walked through',not r.get('no') and not r['bad'],r)
    # every style of station (the powers', the company's, a freeport, the Unbound)
    await ev("(()=>{if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await pg.wait_for_timeout(2000);res={}
    for k in json.loads(await ev("JSON.stringify(Object.keys(IW_SETS))")):
      await ev("(()=>{IW_FORCE=%s;return 1})()"%json.dumps(k));await pg.wait_for_timeout(1800);res[k]=json.loads(await ev("JSON.stringify(LR?iwSolidAudit(LR).bad:{gone:1})"))
    await ev("(()=>{IW_FORCE=null;if(LR)lrLeave(true);return 1})()");chk('the same in every style of station',all(not v for v in res.values()),res)
    chk('no errors',not errs,errs[:4]);await b.close()
  print('FAILED: '+', '.join(fails) if fails else 'ALL OK',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
