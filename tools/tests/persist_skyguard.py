# The painted sky never turns white (1757_skyguard.js, 15 Dec 2026): the sky picture each system paints on Medium and High is
# checked; near-white texels make it paint again, and a picture that stays white falls back to the game's own sky.
# usage (repo root, after `python3 tools/build.py --persist`): python3 tools/tests/persist_skyguard.py
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html'))
async def main():
  fails=0
  def ok(c,m):
    nonlocal fails;print(('PASS ' if c else 'FAIL ')+m);fails+=0 if c else 1
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1000,'height':600});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    # a solo game, which the test page refuses without a galaxy code since 1820_nosolo.js
    await pg.evaluate("__dg.ev('nsBlock=function(){return false}')")
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{rgxSetQ('medium');SKG.watch();undock();return 1})()");await pg.wait_for_timeout(2500)
    # the real sky, in several systems and both sizes: no near-white texels
    real=json.loads(await ev("""(()=>{const out=[];const sid0=SCN.sid;for(const q of['medium','high'])for(const s of Object.keys(PLANETS).slice(0,6)){RGX.q=q;SCN.sid=s;RSK.key=null;rskyEnsure();out.push([s,q,skgCount()])}SCN.sid=sid0;RGX.q='medium';RSK.key=null;rskyEnsure();return JSON.stringify(out)})()"""))
    print('  white texels per real sky',real)
    ok(all(r[2]==0 for r in real),'no real sky has near-white texels')
    ok((await ev("SKG.white"))==0,'no false alarm')
    # a sky picture gone white (as on Matt's card): painted again
    await ev("(()=>{G.bindFramebuffer(G.FRAMEBUFFER,RSK.fbo.f);G.viewport(0,0,RSK.fbo.w,RSK.fbo.h);G.clearColor(1,1,1,1);G.clear(G.COLOR_BUFFER_BIT);G.clearColor(0,0,0,1);G.bindFramebuffer(G.FRAMEBUFFER,null);G.viewport(0,0,glc.width,glc.height);SKG.last=-99;return 1})()")
    await pg.wait_for_timeout(1500)
    s=json.loads(await ev("JSON.stringify({white:SKG.white,redraws:SKG.redraws,now:skgCount(),key:RSK.key,log:SKG.log})"));print('  after',s)
    ok(s['white']>=1 and s['redraws']>=1,'the white sky was found and painted again')
    ok(s['now']==0 and s['key'],'the sky is clean again')
    # a sky that stays white: the plain sky in that system
    await ev("(()=>{const o=rgxPass;rgxPass=function(P,dst){if(dst===RSK.fbo){G.bindFramebuffer(G.FRAMEBUFFER,dst.f);G.viewport(0,0,dst.w,dst.h);G.clearColor(1,1,1,1);G.clear(G.COLOR_BUFFER_BIT);G.clearColor(0,0,0,1);return}return o.apply(this,arguments)};SKG.last=-99;RSK.key=null;return 1})()")
    await pg.wait_for_timeout(4000)
    s=json.loads(await ev("JSON.stringify({off:SKG.off,redraws:SKG.redraws,skyOff:RPL.skyOff||0})"));print('  stuck',s)
    ok(len(s['off'])==1,'a sky that stays white is replaced by the plain sky in that system')
    ok(not errs,'no page errors '+str(errs[:2]))
    await b.close()
  print('FAILURES',fails) if fails else print('all passed')
asyncio.run(main())
