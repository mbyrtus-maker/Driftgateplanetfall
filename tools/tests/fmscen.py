# the free Light Miners launch in every way a depot comes about: built in flight, upgraded from a Lair, an older depot that
# lost its roster (backfilled), docked at it then undocked, and after a save and reload; the ledger stays exact
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b:'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':900,'height':600});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("coDefault(S.player)")
    live=lambda sid:ev(f"JSON.stringify({{roster:(S.mrs['S.{sid}']||{{m:[]}}).m.map(m=>m.c+(m.live?'@':'')),inSpace:W.sid==='{sid}'?W.ents.filter(e=>e.mrKey==='S.{sid}').length:'n/a'}})")
    ids=json.loads(await ev("JSON.stringify(SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]))"))
    go=lambda sid:ev(f"(()=>{{const P=S.player;if(P.docked)undock();exitSector();P.sector='{sid}';P.docked=null;enterSector('{sid}');return 1}})()")
    # 1 built in flight
    await go(ids[0]);print('built',await ev("(()=>{devLedger(()=>{S.player.cargo={kit_depot:1}});return depFresh(S.player).slice(0,40)})()"));await pg.wait_for_timeout(1500);print('  ',await live(ids[0]),await ev(LED))
    # 2 from a Lair
    await go(ids[1]);print('lair',await ev(f"""(()=>{{const P=S.player;S.lairs=S.lairs||[];const L={{id:S.nextId++,pid:pkeyOf(P),sid:'{ids[1]}',x:2000,y:0,z:2000,hull:LAIR_B.hull,lvl:1,stash:{{}},seen:{{}}}};S.lairs.push(L);devLedger(()=>{{P.cargo={{kit_depot:1}}}});return depFromLair(P,L).slice(0,60)}})()"""));await pg.wait_for_timeout(1500);print('  ',await live(ids[1]),await ev(LED))
    # 3 an older depot that lost its roster: store empty, no flag
    print('old depot',await ev(f"""(()=>{{const R=S.stations['{ids[0]}'];devLedger(()=>{{delete S.mrs['S.{ids[0]}'];R.stock={{}};for(const e of W.ents)if(e.mrKey==='S.{ids[0]}')e.alive=false}});W.ents=W.ents.filter(e=>e.alive!==false);delete R.fm;strategicTick();return 1}})()"""))
    await go(ids[0]);await pg.wait_for_timeout(2500);print('  ',await live(ids[0]),await ev(LED))
    # 4 dock at it, then undock
    print('dock',await ev(f"(()=>{{S.player.docked='station';return 1}})()"));await pg.wait_for_timeout(1500);await ev("(()=>{undock();return 1})()");await pg.wait_for_timeout(2500);print('  after undock',await live(ids[0]))
    # 5 save and reload
    await ev("(()=>{save();return 1})()");print('reload',await ev("(()=>{const d=serialize();startWith(JSON.parse(JSON.stringify(d)));return 1})()"));await pg.wait_for_timeout(4000);print('  ',await ev("S.player.sector"),await live(ids[0]))  # (startWith(serialize()) is not the real load path: its ledger is not checked here)
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
