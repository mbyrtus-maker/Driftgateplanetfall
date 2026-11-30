# corvette Black-market contracts (29 Nov 2026): offered at freeports, two or three smuggling legs; a leg loads at its freeport
# as a black-market run (P.run, so customs can scan it), delivered and paid at its station; a seized leg is lost with the bonus;
# all delivered pays the bonus; ledger exact
import asyncio,os
from playwright.async_api import async_playwright
G='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="(()=>{const L=ledger();for(const e of RAWS)if(Math.abs(L.tot[e]-S.ledger0.tot[e])>1e-6)return 'DRIFT '+e;return Math.abs(L.credits-S.ledger0.credits)<1e-6?'exact':'credits '+(L.credits-S.ledger0.credits)})()"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("undock()");await pg.wait_for_timeout(300)
    await ev("devCvMe('freehold',['cargo','smuggling','booster'])")
    fp=await ev("Object.keys(S.stations).find(s=>S.stations[s].owner==='neutral'&&S.stations[s].kind==='free')")
    await ev(f"(()=>{{exitSector();S.player.sector='{fp}';enterSector('{fp}');S.player.docked='station';devLedger(()=>{{S.econ.treasury.neutral=Math.max(S.econ.treasury.neutral,1e6)}});openDock('jobs')}})()")
    print('board',await ev("jobsList(dockCtx(),S.player,[]).filter(j=>j.ty==='corv').map(j=>String(j.title).replace(/<[^>]+>/g,'')+' | '+j.pay+' | '+String(j.sub).replace(/<[^>]+>/g,'')).join('\\n  ')"))
    print('take',await ev("(()=>{const j=jobsList(dockCtx(),S.player,[]).find(j=>j.ty==='corv'&&/Black-market/.test(j.title));if(!j)return'none';dockAction(j.btn[0],j.btn[1]);const J=S.player.cvj;return J.steps.map(s=>s.k+' '+s.item+' '+s.from+'→'+s.to+' '+s.rating+' '+s.pay+(s.loaded?' loaded '+s.n:'')).join(' | ')+' || run '+JSON.stringify(S.player.run)})()"),await ev(LED))
    print('deliver leg 1',await ev("(()=>{const R=S.player.run;if(!R)return'no run';const c0=S.player.credits;exitSector();S.player.sector=R.to;enterSector(R.to);S.player.docked='station';openDock('home');return 'paid '+(S.player.credits-c0)+' · run '+!!S.player.run})()"),await ev(LED))
    print('leg 2 seized',await ev("(()=>{const J=S.player.cvj;const s=J.steps.find(x=>!x.done);exitSector();S.player.sector=s.from;enterSector(s.from);S.player.docked='station';openDock('home');const ld=s.loaded;S.player.run=null;S.player.cargo={};cvJobTick();return 'loaded '+ld+' → lost '+s.lost+' · bonus now '+cvJobBonus(J)})()"))
    await ev("openDock('jobs');renderDock()");await pg.wait_for_timeout(300)
    await ev("(()=>{const b=[...document.querySelectorAll('#dock .jbar [data-arg=corv]')][0];if(b)b.click()})()");await pg.wait_for_timeout(300)
    await ev("(()=>{const J=S.player.cvj;if(!J)return;const b=document.querySelector(`#dock [data-act=jsel][data-arg='${J.id}']`);if(b)b.click()})()");await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/cvsmug.png')
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
