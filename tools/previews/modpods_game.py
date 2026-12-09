# Driftgate Planetfall: the Corvette's module pods restyled to match the Armour Bay (9 Dec 2026), as the game draws them:
# four corvettes with mixed fits, each from both flanks and from above, in the built game. The camera rig is carriers_game.py's.
# Usage: flock /tmp/dgplanetfall-browser.lock python3 tools/previews/modpods_game.py [OUTDIR]
import asyncio,os,re,sys
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(HERE,'..','..','index.html')))
OUT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'modpods'))
SETUP=re.search(r'SETUP=r"""(.*?)"""',open(os.path.join(HERE,'carriers_game.py')).read(),re.S).group(1)
V=((.98,.42,2.6,0),(2.2,.42,2.6,0),(1.5708,1.35,2.6,0))
SHOTS=[('varkesh',['weapons','payload','hangar'],'mastiff_weapons_payload_hangar',V),('halcyon',['intel','tender','booster'],'egret_intel_tender_booster',V),
       ('ostrova',['stealth','troops','smuggling'],'chancel_stealth_troops_smuggling',V),('halcyon',['mining','cargo','prospector'],'egret_mining_cargo_prospector',V),
       ('varkesh',['armour','troops','weapons'],'mastiff_armour_troops_weapons',V)]
async def main():
  from playwright.async_api import async_playwright
  os.makedirs(OUT,exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':960,'height':600},device_scale_factor=1);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(3500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.add_style_tag(content='body *{visibility:hidden !important} #gl{visibility:visible !important}')
    await ev(SETUP);print('pod models:',await ev("Object.keys(MDL.i).filter(k=>k.startsWith('cvp_')).length"))
    for fac,fit,name,views in SHOTS:
      r=await ev("(()=>{__clear();const n0=W.ents.length;devCorvettes('%s',1,%s,false);const e=W.ents.slice(n0).find(x=>x.cls==='corvette');__E=e;return e?e.cvm.join(','):'none'})()"%(fac,str(fit)))
      fs=[]
      for i,(a,e,d,o) in enumerate(views):
        await ev(f"__C.bay=null;__C.a={a};__C.e={e};__C.d={d};__C.o={o};__C.fov=30;1");await pg.wait_for_timeout(700)
        f=os.path.join(OUT,f'_{name}_{i}.png');await pg.locator('#gl').screenshot(path=f);fs.append(f)
      im=Image.new('RGB',(960*len(fs),600))
      for i,f in enumerate(fs):im.paste(Image.open(f),(960*i,0));os.remove(f)
      f=os.path.join(OUT,'game_'+name+'.png');im.save(f);print(fac,r,'->',f)
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
