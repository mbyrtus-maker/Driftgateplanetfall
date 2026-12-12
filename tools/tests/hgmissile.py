# Players make Seeker Missiles for their depot's fighter hangar (Matt, 12 Dec 2026).
# Persistent test copy: python3 tools/tests/hgmissile.py [test/index.html]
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
    sid=await ev("(()=>{const R=Object.values(S.stations).find(R=>R.kind==='depot')||Object.values(S.stations)[0];R.kind='depot';R.owner='player';R.dev=R.dev||{};R.dev.hangar=1;R.stock={plate:2,wire:2,coil:2,ir:3,fe:50};R.hg=[];R.starve=0;R.hgT=0;hgPick=()=>'interceptor';return R.sid})()")
    # only the kit's own 2 Conduit: the depot keeps them and says how to get missiles
    await ev("(()=>{hgTick();return 1})()")
    h=await ev(f"hgHtml(S.stations['{sid}'])")
    chk('keeps the kit Conduit',await ev(f"S.stations['{sid}'].stock.missile||0")==0 and await ev(f"S.stations['{sid}'].stock.wire")==2)
    chk('says how to get missiles','1 Conduit and 1 Iridium' in h and 'Fabricator' in h,h[-260:])
    # a spare Conduit: the depot makes one missile and builds the Light Fighter
    await ev(f"(()=>{{const R=S.stations['{sid}'];R.stock.wire=3;R.hgT=0;const a=JSON.stringify(ledger().tot);hgTick();window.__lg=a===JSON.stringify(ledger().tot);return 1}})()")
    st=await ev(f"(()=>{{const R=S.stations['{sid}'],s=R.stock;return [R.hg.length,s.plate||0,s.wire||0,s.coil||0,s.missile||0,s.ir||0].join(',')}})()")
    chk('depot makes a missile and builds',st=='1,0,0,0,0,2',st)
    chk('ledger exact',await ev("window.__lg"))
    # the Fabricator at your own depot lists Seeker Missile and puts it in the depot store
    await ev(f"(()=>{{const P=S.player,R=S.stations['{sid}'];R.hg=[];R.dev.hangar=0;R.pid=pkeyOf(P);P.sector='{sid}';P.docked='station';R.stock.wire=4;return 1}})()")
    c=await ev("(()=>{const c=dockCtx();return c.storageName+'|'+(c.storage===S.stations[S.player.sector].stock)})()")
    chk('docked at own depot',c=='Depot store|true',c)
    await ev("(()=>{try{dockTab='fab';fabKind='comp';renderDock()}catch(e){return String(e)}return 1})()")
    body=await ev("document.getElementById('dBody').innerHTML")
    chk('Fabricator lists Seeker Missile','Seeker Missile' in body and 'data-arg="missile:1"' in body)
    chk('munitions set restored',await ev("MUNITIONS.has('missile')"))
    await ev("(()=>{const a=JSON.stringify(ledger().tot);dockAction('make','missile:max');window.__lg=a===JSON.stringify(ledger().tot);return 1})()")
    st=await ev(f"(()=>{{const s=S.stations['{sid}'].stock;return [s.missile||0,s.wire||0,s.ir||0].join(',')}})()")
    chk('made into the depot store',st=='2,2,0',st+' '+str(await ev('dockErr')))
    chk('ledger exact after fabricating',await ev("window.__lg"))
    # elsewhere the Fabricator still leaves missiles out
    await ev(f"(()=>{{S.stations['{sid}'].owner='neutral';return 1}})()")
    await ev("(()=>{try{renderDock()}catch(e){}dockAction('make','missile:1');return 1})()")
    body=await ev("document.getElementById('dBody').innerHTML")
    chk('not at other stations','data-arg="missile:1"' not in body)
    chk('no page errors',not errs,errs[:2])
    await b.close();print('all passed' if not fails else '%d FAILED'%len(fails));sys.exit(1 if fails else 0)
asyncio.run(main())
