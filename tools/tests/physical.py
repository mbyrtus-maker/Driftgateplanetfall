# Planetfall: goods move by ship. Plays a fresh galaxy for HOURS (default 3) of strategic ticks with no live system, every store
# tagged with its system (physical_trace.js), and reports any call path that took goods out of a store in one system and put them
# into a store in another with no ship in between. Same-system moves are allowed. Also checks the ledger stays exact.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
H=float(sys.argv[1]) if len(sys.argv)>1 else 3
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
TR=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'physical_trace.js')).read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{undock();for(const k of Object.keys(WORLDS))delete WORLDS[k];W=null;const l=ledger();S.ledger0={tot:l.tot,credits:l.credits};return 1})()");await ev(TR)
    for h in range(int(H*6)):await ev("(()=>{for(let i=0;i<60;i++){__AUD.wrapAll();S.T+=10;strategicTick();updateEvents();__AUD.flush()}return 1})()")
    rep=json.loads(await ev("JSON.stringify(__AUD.report())"))
    bad=[l for l in rep if '(nothing)' not in l and 'ship/fleet' not in l and l.split(' | ')[-1].split(' eg ')[-1].split(' -> ')[0].split('@')[-1]!=l.split(' | ')[-1].split(' eg ')[-1].split(' -> ')[1].split('@')[-1]]
    print('call paths that moved goods',len(rep))
    for l in bad:print('  CROSS-SYSTEM',l[:300])
    print('ledger',await ev("""(()=>{__AUD.on=false;const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));return b.length?'DRIFT '+b.join(' '):'exact'})()"""))
    print('miner rosters',await ev("Object.values(S.mrs).length+' sites, '+Object.values(S.mrs).reduce((a,r)=>a+r.m.length,0)+' miners'"))
    print('Unbound freighters flown',await ev("(S.traders||[]).filter(t=>t.side==='pirate').length+' in flight'"))
    print('errors',len(errs)+len(bad),errs[:3])
    await b.close()
asyncio.run(main())
