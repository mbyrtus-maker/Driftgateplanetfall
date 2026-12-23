# A white-out finds its own cause and turns it off (1811_whiteguard.js, 20 Dec 2026): a layer that paints a fifth or more of
# the frame pure white is found by turning the layers off one at a time, and stays off; normal flight never trips it.
# usage (repo root, after `python3 tools/build.py --persist`): python3 tools/tests/persist_whiteguard.py
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html'))
async def main():
  fails=0
  def ok(c,m):
    nonlocal fails;print(('PASS ' if c else 'FAIL ')+m);fails+=0 if c else 1
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':900,'height':540});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("__dg.ev('nsBlock=function(){return false}')");await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{WGD.clear();WGD.watch();rgxSetQ('medium');undock();WGD.every=1;return 1})()");await pg.wait_for_timeout(9000)
    s=json.loads(await ev("JSON.stringify({checks:WGD.checks,f:WGD.f,off:WGD.off,state:WGD.state,err:WGD.err||null})"));print('  normal',s)
    ok(s['checks']>=2 and s['f']<.05 and not s['off'],'normal flight: checked, no white, nothing turned off')
    # the painted sky goes white on this "card", past the sky guard (as on Matt's)
    await ev("(()=>{skgCheck=function(){};const o=rgxPass;rgxPass=function(P,dst){if(dst===RSK.fbo){G.bindFramebuffer(G.FRAMEBUFFER,dst.f);G.viewport(0,0,dst.w,dst.h);G.clearColor(1,1,1,1);G.clear(G.COLOR_BUFFER_BIT);G.clearColor(0,0,0,1);return}return o.apply(this,arguments)};RSK.key=null;return 1})()")
    await pg.wait_for_timeout(2500)
    w=await ev("JSON.stringify(WGD.log)");print('  log',w)
    ok('pure white' in w,'the white sky is seen in the frame')
    await pg.wait_for_timeout(12000)
    s=json.loads(await ev("JSON.stringify({f:WGD.f,off:WGD.off,log:WGD.log,stored:localStorage.getItem('dgpftest.wguard')})"));print('  after',s)
    ok(s['off']=={'sky':1},'the painted sky is found and turned off, and only it')
    ok(s['f']<.05,'the view is clear again')
    ok(s['stored'] and 'sky' in s['stored'],'remembered on this computer')
    ok(not errs,'no page errors '+str(errs[:2]))
    await b.close()
  print('FAILURES',fails) if fails else print('all passed')
asyncio.run(main())
