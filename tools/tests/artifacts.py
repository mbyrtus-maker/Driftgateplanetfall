# precursor artifacts: every site holds them, they weigh a little and sell for 4k-8k from the buyer's treasury (price falls as a
# market fills), relics sell in the same band, blueprints don't sell, the ledger and credits stay exact
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1300,'height':820});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('sites',await ev("""(()=>{const n={};for(const s of ruL()){const a=Object.keys(s.loot).filter(k=>k.startsWith('a_'));n[s.sz]=(n[s.sz]||[]).concat([a.map(k=>k.slice(2)+'x'+s.loot[k]).join('+')])}return JSON.stringify(n)})()"""))
    print('ledger',await ev(LED))
    print('values',await ev("Object.keys(ART).map(k=>k+' '+baseValue('a_'+k)+'cr '+mass('a_'+k)+'t').join(', ')+' | relic '+baseValue('v_rshrike')+' cr '+mass('v_rshrike')+' t'"))
    print('docked',await ev("S.player.docked+' '+S.player.sector+' wallet '+dockCtx().wallet+' treasury '+Math.round(S.econ.treasury[dockCtx().wallet])"))
    print('sell',await ev("""(()=>{const P=S.player,c=dockCtx();devLedger(()=>{inv.add(P.cargo,'a_orb',3);inv.add(P.cargo,'v_raegis',1);inv.add(P.cargo,'bp_rwake',1)});const L=holdSellable(c,P);const pr=[];for(let i=0;i<3;i++){const cr=P.credits;dockAction('sell','a_orb:1');pr.push(P.credits-cr)}const cr=P.credits;dockAction('sell','v_raegis:1');return 'sellable '+L.filter(k=>/^(a_|v_|bp)/.test(k)).join(',')+' | orb sold for '+pr.join(', ')+' | relic '+(P.credits-cr)+' | buy back orb at '+mBuy(c,'a_orb')})()"""))
    print('ledger',await ev(LED))
    await ev("(()=>{openDock('market');dockTab='market';renderDock();return 1})()")
    print('market shows',await ev("$('dock').innerText.includes('Resonant orb')"))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
