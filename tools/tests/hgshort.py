# The fighter hangar says what it is short of, and builds once the depot store has the kit (Matt, 12 Dec 2026).
# Persistent test copy: python3 tools/tests/hgshort.py [test/index.html]
import asyncio,os,sys
from playwright.async_api import async_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
G='file://'+os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'test','index.html'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c);fails=[]
    def chk(n,ok,i=''):
      print(('ok   ' if ok else 'FAIL ')+n,i);ok or fails.append(n)
    # a player depot like Matt's: hangar level 1, a store with ore but no components
    sid=await ev("(()=>{const R=Object.values(S.stations).find(R=>R.kind==='depot')||Object.values(S.stations)[0];R.kind='depot';R.owner='player';R.dev=R.dev||{};R.dev.hangar=1;R.stock={fe:197,cu:32,drone:6};R.hg=[];R.starve=0;R.hgT=0;return R.sid})()")
    l0=await ev("JSON.stringify(ledger())")
    await ev("(()=>{hgPick=()=>'interceptor';return 1})()")
    await ev("(()=>{hgTick();return 1})()")
    h=await ev(f"hgHtml(S.stations['{sid}'])")
    chk('says what it waits for','waiting for 2 Alloy Plate, 2 Conduit, 2 Flux Coil, 1 Seeker Missile in the depot store' in h,h[-200:])
    chk('builds nothing',await ev(f"S.stations['{sid}'].hg.length")==0)
    chk('ledger unchanged',await ev("JSON.stringify(ledger())")==l0)
    await ev(f"(()=>{{const R=S.stations['{sid}'];Object.assign(R.stock,{{plate:2,wire:2,coil:2}});R.hgT=0;hgTick();return 1}})()")
    h=await ev(f"hgHtml(S.stations['{sid}'])")
    chk('names only the missing Missile','waiting for 1 Seeker Missile' in h and 'Plate' not in h.split('waiting for')[1],h[-120:])
    await ev(f"(()=>{{const R=S.stations['{sid}'];R.stock.missile=1;R.hgT=0;hgTick();return 1}})()")
    h=await ev(f"hgHtml(S.stations['{sid}'])")
    chk('builds a Light Fighter',await ev(f"S.stations['{sid}'].hg.length")==1 and '1 Light Fighter' in h and 'waiting' not in h,h[-160:])
    st=await ev(f"(()=>{{const s=S.stations['{sid}'].stock;return [s.plate||0,s.wire||0,s.coil||0,s.missile||0,s.fe,s.drone].join(',')}})()")
    chk('kit taken from the store',st=='0,0,0,0,197,6',st)
    chk('no page errors',not errs,errs[:2])
    await b.close();print('all passed' if not fails else '%d FAILED'%len(fails));sys.exit(1 if fails else 0)
asyncio.run(main())
