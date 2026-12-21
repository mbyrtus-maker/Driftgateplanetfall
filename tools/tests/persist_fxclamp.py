# The white blob was a muzzle flash carried across a jump (1853_fxclamp.js, 21 Dec 2026). On Medium with the art pack in:
#  1. a round fired in the last moments before a jump (old clock 1,500 s on) leaves no flash in the new system, and the view
#     from where it was fired is not white;
#  2. a flash whose life runs past its length (any effect with a runaway brightness) is held to a sane brightness.
# usage (repo root, after `python3 tools/build.py --persist`): python3 tools/tests/persist_fxclamp.py
import asyncio,os,json,mimetypes
from playwright.async_api import async_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
# share of pure-white pixels in the 3D view, from a screenshot (the canvas is cleared after each frame, so it is not read back)
async def white(pg):
  from PIL import Image;import io
  im=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((225,135));px=list(im.get_flattened_data()) if hasattr(im,'get_flattened_data') else list(im.getdata())
  return sum(1 for r,g,b in px if r>=250 and g>=250 and b>=250)/len(px)
async def main():
  fails=0
  def ok(c,m):
    nonlocal fails;print(('PASS ' if c else 'FAIL ')+m);fails+=0 if c else 1
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':900,'height':540});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    async def rt(route):
      u=route.request.url.split('dg.local/')[1].split('?')[0];fp=os.path.join(ROOT,u)
      if os.path.isfile(fp): await route.fulfill(path=fp,content_type=mimetypes.guess_type(fp)[0] or 'application/octet-stream')
      else: await route.fulfill(status=404,body='')
    # served over http so the art pack loads (it does not under file://)
    await pg.route('http://dg.local/**',rt)
    await pg.goto('http://dg.local/test/index.html',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("nsBlock=function(){return false}")
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2000)
    await ev("(()=>{WGD.every=1e9;rgxSetQ('medium');undock();return 1})()");await pg.wait_for_timeout(4000)
    ok(await ev("!!(RART.ok&&RFX.cell&&rfxReady())"),'the effects atlas is in use')
    # 1. a round fired just before a jump, late in the old system's clock
    s=json.loads(await ev("""(()=>{W.t+=1500;rfxCells();rfx2Muzzles(RFX.cell,W.t);const p=W.player,f={x:0,y:0,z:0};qRot(p.q,0,0,1,f);
      W.shots.push({x:p.x+f.x*40,y:p.y+f.y*40,z:p.z+f.z*40,vx:f.x*900,vy:f.y*900,vz:f.z*900,src:p,sty:'pulse',col:'#ffd080',life:2});rfx2Muzzles(RFX.cell,W.t);
      const m=RFX2.mz[RFX2.mz.length-1];window.__mz={x:m.x,y:m.y,z:m.z};enterSector((GATES[W.sid]||[])[0].to);return JSON.stringify({n:RFX2.mz.length,t:W.t})})()"""))
    ok(s['n']>=1,'a muzzle flash is live at the jump '+str(s))
    await pg.wait_for_timeout(1200)
    await ev("(()=>{const m=window.__mz,p=W.player;p.x=m.x-200;p.y=m.y+60;p.z=m.z-300;p.vx=p.vy=p.vz=0;return 1})()");await pg.wait_for_timeout(800)
    n=await ev("RFX2.mz.filter(m=>!(W.t>=m.t0)).length");ok(n==0,'no flash from the old clock is kept in the new system')
    w=await white(pg);ok(w<.05,'the view where it was fired is not white (%.3f)'%w)
    # 2. any runaway card is held to a sane brightness
    await ev("(()=>{const p=W.player,f={x:0,y:0,z:0};qRot(p.q,0,0,1,f);W.fx.push({x:p.x+f.x*300,y:p.y+f.y*300,z:p.z+f.z*300,vx:0,vy:0,vz:0,life:30,max:.01,sz:6,c:[1,.7,.35],flash:true});return 1})()")
    await pg.wait_for_timeout(150)
    w=await white(pg);c=await ev("typeof FXC!=\"undefined\"?FXC.cut:-1");ok(w<.05,'a flash past its length does not white out the view (%.3f, cards left out %d)'%(w,c))
    ok(not errs,'no page errors '+str(errs[:2]))
    await b.close()
  print('FAILURES',fails) if fails else print('all passed')
asyncio.run(main())
