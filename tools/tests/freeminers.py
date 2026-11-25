# a new base's three free Light Miners: your Depot (from a Depot Kit, and from frames), a power's new depot, a Station
# upgrade; they launch and mine; the ledger stays exact; Allegiance has no company setup any more
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b:'exact'})()"""
RO="(k=>{const r=S.mrs&&S.mrs[k];return r?JSON.stringify({f:r.f,m:r.m.map(m=>m.c+(m.free?'*':'')+(m.live?'@':''))}):'none'})"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('console: '+m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.evaluate("__dg.ev('coDefault(S.player)')")
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('allegiance has setup',await ev("(()=>{dockTab='allegiance';renderDock();return /Your company|Set up my company/.test($('dBody').innerText)})()"))
    ids=json.loads(await ev("JSON.stringify(SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]))"))
    a,c=ids[0],ids[1]
    print('depot (kit)',await ev(f"""(()=>{{const P=S.player;undock();exitSector();P.sector='{a}';P.docked=null;enterSector('{a}');devLedger(()=>{{P.cargo={{kit_depot:1}}}});return depFresh(P)}})()"""),await ev(RO+f"('S.{a}')"),await ev(LED))
    print('depot (frames)',await ev(f"""(()=>{{const P=S.player;exitSector();P.sector='{c}';P.docked=null;enterSector('{c}');devLedger(()=>{{P.cargo={{frame:2,plate:8,wire:6}}}});return depFresh(P)}})()"""),await ev(RO+f"('S.{c}')"),await ev(LED))
    t0=await ev("S.T");await pg.wait_for_timeout(25000);print('  game seconds',round(await ev("S.T")-t0),'npcs',await ev("W.ents.filter(e=>e.npc&&e.role!=='drone').length"),'cap',await ev("popCap()"),'sid',await ev("W.sid"),f'{c}')
    await ev(f"(()=>{{for(const m of S.mrs['S.{c}'].m)m.next=0;mrLive(false);return 1}})()");await pg.wait_for_timeout(3000)
    print('live after 25 s',await ev(RO+f"('S.{c}')"),await ev("W.ents.filter(e=>e.mrKey).map(e=>e.cls+':'+(e.ai||e.st&&'')).join(',')"))
    print('station up',await ev(f"""(()=>{{const R=S.stations['{a}'],P=S.player;devLedger(()=>{{(S.mrs['S.{a}']||{{}}).m=[];inv.addAll(R.stock,{{keel:1,frame:4,seal:1,plate:10,wire:10}})}});return dockAction('staup','{a}'),dockErr}})()"""),await ev(RO+f"('S.{a}')"),await ev(LED))
    print('power depot',await ev("""(()=>{const f='varkesh',sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&!OUT_BY_SECTOR[id]&&DEF[id].kind!=='hive'&&!DEF[id].home);const src=S.econ.stock[f];devLedger(()=>{inv.addAll(src,FWD_COST);inv.addAll(src,{plate:10,wire:10})});const ev={att:f,sector:sid,site:stationSite(sid),type:'build'};completeBuild(ev,src);window._PS=sid;return sid+' '+(S.stations[sid]&&S.stations[sid].owner)})()"""),await ev(RO+"('S.'+_PS)"),await ev(LED))
    print('ui',await ev(f"""(()=>{{const P=S.player;exitSector();P.sector='{c}';enterSector('{c}');P.docked='station';$('dock').hidden=false;dockTab='manage';coHSub='crews';renderDock();return $('dBody').innerText.slice(0,400).replace(/\\n/g,' | ')}})()"""))
    await pg.screenshot(path='/tmp/freeminers.png')
    print('errors',errs[:5]);await b.close()
asyncio.run(main())
