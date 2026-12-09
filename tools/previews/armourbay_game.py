# Driftgate Planetfall: the Corvette's Armour Bay pod as the game draws it (9 Dec 2026): a Mastiff with three and an Egret
# with an Armour Bay, a Troop Bay and a Cargo Bay, in the built game. The camera rig is carriers_game.py's.
# Usage: flock /tmp/dgplanetfall-browser.lock python3 tools/previews/armourbay_game.py [OUTDIR]
import asyncio,os,re,sys
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(HERE,'..','..','index.html')))
OUT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'armourbay'))
SETUP=re.search(r'SETUP=r"""(.*?)"""',open(os.path.join(HERE,'carriers_game.py')).read(),re.S).group(1)
SHOTS=[('varkesh',['armour','armour','armour'],'mastiff_3armour',((.98,.42,2.6,0),(1.5708,1.35,2.6,0))),
       ('halcyon',['armour','troops','cargo'],'egret_armour_troops_cargo',((.98,.42,2.6,0),(2.2,.42,2.6,0)))]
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
    await ev(SETUP);print('own pod model:',await ev("mdlHas('cvp_armour')&&MDL.i.cvp_armour!==MDL.i.cvp_troops"))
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
