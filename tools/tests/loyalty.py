# colony loyalty: states, strikes, riots, breakaway to the Compact, courting back by a pilot and by a power's convoys, capture at 35
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
CO="""(c=>JSON.stringify({n:c.name,o:c.owner,loy:+(+c.loy).toFixed(1),st:loyName(c),pop:+c.pop.toFixed(2),stage:coStage(c),tax:c.paid||0,fav:c.fav,low:c.lowLoyT}))"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1300,'height':820});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(undock(),1)")
    print('start',await ev(f"S.cols.map(c=>{CO}(c)).join(' ')"))
    run=lambda n:ev(f"(()=>{{for(let i=0;i<{n};i++){{S.T+=10;strategicTick()}}return 1}})()")
    await run(360);print('1h',await ev(f"{CO}(S.cols[0])"))
    # starve the first colony and its owner's stock: loyalty falls through the states
    print('starve',await ev("""(()=>{const c=S.cols[0],f=c.owner,st=S.econ.stock[f];window._c=c;devLedger(()=>{for(const k of coNeeds(c))c.store[k]=0;for(const k of ['food','plate','med'])st[k]=0});return 1})()"""))
    for h in range(8):
      await ev("""(()=>{const c=_c,st=S.econ.stock[c.owner]||{};devLedger(()=>{for(const k of coNeeds(c))c.store[k]=0;if(FAC_IDS.includes(c.owner))for(const k of ['food','plate','med'])st[k]=0});return 1})()""")
      await run(360);print(f' +{h+1}h',await ev(f"{CO}(_c)"))
    print('ledger',await ev(LED))
    await ev("(()=>{_c.loy=9;_c._uSet=_c.unrest=.91;return 1})()")
    for m in range(4):
      await ev("""(()=>{const c=_c,st=S.econ.stock[c.owner]||{};devLedger(()=>{for(const k of coNeeds(c))c.store[k]=0;if(FAC_IDS.includes(c.owner))for(const k of ['food','plate','med'])st[k]=0});return 1})()""")
      await run(60);print(f' +{(m+1)*10}min',await ev(f"{CO}(_c)"))
    # courting: a sworn-less contractor declares a faction stand-in, sells needs to the Compact world
    print('court',await ev("""(()=>{const c=_c,P=S.player;if(c.owner!=='neutral')return 'not neutral: '+c.owner;P.decl={name:'Tester Co',T:S.T};P.colId=c.id;let msgs=[];
      for(let i=0;i<20&&c.owner==='neutral';i++){devLedger(()=>{inv.add(P.cargo,'food',40)});coAct('sell:food');msgs.push(dockErr.slice(-60))}
      return msgs.slice(-2).join(' || ')+' -> owner '+c.owner+' loy '+c.loy})()"""))
    print('ledger',await ev(LED))
    # capture rule: owner flips under a power
    print('capture',await ev(f"""(()=>{{const c=S.cols.find(c=>c!==_c);c.owner=FAC_IDS.find(f=>f!==c.owner);S.T+=10;strategicTick();return {CO}(c)}})()"""))
    # html
    print('card',await ev("""(()=>{const h=coHtml(_c,S.player);const m=h.match(/Loyalty[^.]*\\./);return m?m[0].replace(/<[^>]+>/g,''):'no loyalty text'})()"""))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
