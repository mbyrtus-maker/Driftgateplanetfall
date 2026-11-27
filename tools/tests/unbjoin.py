# joining the Unbound: favour and jobs counted at The Wrack, declaring after 3 (standing cost), docking and friendliness,
# Infamy and Deeds, Legend at the galaxy's end, leaving, and colonies buying stolen goods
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
    # fly to the Wrack and dock at the haven
    print('to wrack',await ev("""(()=>{const P=S.player;undock();exitSector();P.sector='wr';P.docked=null;enterSector('wr');P.docked='station';openDock('home');dockTab='home';renderDock();return 'trade '+tradeOK(P,'pirate')+' card '+$('dock').innerHTML.includes('Jobs done for the Unbound')})()"""))
    # three Tankard runs done (simulate delivery)
    print('runs',await ev("""(()=>{const P=S.player,L=[];for(let i=0;i<3;i++){const to=Object.keys(S.stations).find(s=>S.stations[s].owner==='halcyon'&&S.stations[s].kind==='core');devLedger(()=>{inv.add(P.cargo,'plate',2);S.econ.treasury.pirate+=0});P.run={id:9,item:'plate',n:2,f:'halcyon',to,rating:'Severe',pay:400,payer:'pirate'};const s0=P.sector;P.sector=to;P.docked='station';openDock();P.sector=s0;L.push(P.unbN+'/'+P.unbFav)}return L.join(' ')+' deeds '+JSON.stringify(P.deeds)+' inf '+Math.round(P.inf)})()"""))
    print('ledger',await ev(LED))
    print('declare',await ev("""(()=>{const P=S.player;P.sector='wr';P.docked='station';const s0=JSON.stringify(P.stand);dockAction('ujdecl');return dockErr+' | sworn '+P.sworn+' home '+pilotHome(P)+' stand '+JSON.stringify(P.stand)+' (was '+s0+')'})()"""))
    print('jobs at the haven',await ev("""(()=>{const P=S.player;P.sector='wr';P.docked='station';openDock('jobs');const L=jobsList(dockCtx(),P,[P.cargo]);const t=L.filter(j=>/Rusty Tankard/.test(j.title));const take=t.find(j=>j.btn&&j.btn[0]==='bmtake');if(take)dockAction('bmtake',take.btn[1]);return t.length+' Tankard jobs, first in list: '+/Rusty Tankard/.test(L[0].title)+' | take: '+dockErr.slice(0,80)+' run '+!!P.run})()"""))
    print('friendly',await ev("""(()=>{const P=S.player;return 'pirate hostile '+pilotHostile(P,'pirate')+' halcyon hostile '+pilotHostile(P,'halcyon')+' dock haven '+tradeOK(P,'pirate')+' freeport '+tradeOK(P,'neutral')})()"""))
    await ev("(()=>{openDock('allegiance');dockTab='allegiance';renderDock();return 1})()")
    print('card',await ev("""(()=>{const t=$('dock').innerText;const i=t.indexOf('The Unbound');return t.slice(i,i+160).replace(/\\n/g,' ')})()"""))
    print('legend',await ev("""(()=>{const P=S.player;P.inf=250;const r0=(legRec(P.name,legLoad())||{}).pts||0;legAward('halcyon');const r1=(legRec(P.name,legLoad())||{}).pts||0;return r0+' -> '+r1})()"""))
    # colonies buy stolen goods when rioting
    print('fence',await ev("""(()=>{const P=S.player,c=S.cols[0];c.loy=15;c._uSet=c.unrest=.85;devLedger(()=>inv.add(P.cargo,'plate',10));stolAdd(P,'plate','varkesh',10);P.colId=c.id;const d0=P.docked;P.docked='col';const h=coHtml(c,P).includes('cofence');dockAction('cofence');const r=h+' | '+dockErr;P.docked=d0;return r})()"""))
    print('ledger',await ev(LED))
    print('leave',await ev("""(()=>{const P=S.player;P.docked='station';P.sector='wr';lvAsk=null;dockAction('leavefac','yes');return dockErr+' | sworn '+P.sworn})()"""))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
