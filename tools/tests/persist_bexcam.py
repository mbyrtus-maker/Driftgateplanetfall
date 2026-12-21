# A blast never fills the screen (1751_bexcam.js, 15 Dec 2026): Binbun's explosion spheres are drawn smaller round their own
# centre when the camera is close enough for them to fill the view, and unchanged from a normal distance.
# usage (repo root, after `python3 tools/build.py --persist`): python3 tools/tests/persist_bexcam.py
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html'))
async def main():
  fails=0
  def ok(c,m):
    nonlocal fails;print(('PASS ' if c else 'FAIL ')+m);fails+=0 if c else 1
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1200,'height':700});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("__dg.ev('nsBlock=function(){return false}')");await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{rgxSetQ('high');undock();return 1})()");await pg.wait_for_timeout(1500)
    # a capital ship's blast (r 390) at 180 m, 1 km and 4 km from the camera
    r=await ev("""(()=>{const out={};for(const d of[180,1000,4000]){BEX.L=[];bexAdd({x:cam.x+d,y:cam.y,z:cam.z},390,'#ffa911');out[d]=+bxcScale(BEX.L[0]).toFixed(3)}return JSON.stringify(out)})()""")
    import json;s=json.loads(r);print('  scale by distance',s)
    ok(s['180']<.25,'a blast round the camera is drawn small, not round it')
    ok(s['1000']<1,'a big blast 1 km off is drawn a little smaller')
    ok(s['4000']==1,'a blast 4 km off is drawn as before')
    ok((await ev("(()=>{BEX.L=[];bexAdd({x:cam.x+600,y:cam.y,z:cam.z},40,'#ffa911');return bxcScale(BEX.L[0])})()"))==1,'a small blast 600 m off is drawn as before')
    await ev("(()=>{BEX.L=[];fxBoom({x:cam.x+150,y:cam.y,z:cam.z},390,'#ffa911');return 1})()");await pg.wait_for_timeout(400)
    ok((await ev("BXCM.shrunk"))>0 and (await ev("BEX.n"))>0,'the blast is drawn, smaller')
    ok(not errs,'no page errors '+str(errs[:2]))
    await b.close()
  print('FAILURES',fails) if fails else print('all passed')
asyncio.run(main())
