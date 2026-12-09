# Wanted in space (9 Dec 2026): Hot heat gets you stopped by a power's patrols with no contraband aboard (pay a fine, bribe or
# run), Burning heat makes its ships hostile on sight, and heat cools at half speed while you fly. Ledger checked throughout.
import asyncio,json
from playwright.async_api import async_playwright
import os
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('warm, clean: scan clear',await ev("""(()=>{undock();const P=S.player;P.cargo={};P.heat={varkesh:20};P.caught=null;scanResolve(P,'varkesh','me');return JSON.stringify({caught:!!P.caught})})()"""))
    print('hot, clean: stopped',await ev("""(()=>{const P=S.player;devLedger(()=>{P.credits=Math.max(P.credits,5000)});P.heat={varkesh:45};P.wntT={};P.caught=null;scanResolve(P,'varkesh','me');const C=P.caught;scanBox();const box=document.getElementById('scanBox');return JSON.stringify({wanted:C&&C.wanted,fine:C&&C.fine,bribe:C&&C.bribe,box:box&&box.innerText.replace(/\\n/g,' | ')})})()"""))
    print('pay',await ev("""(()=>{const P=S.player,c0=P.credits,t0=S.econ.treasury.varkesh;const m=scanChoice('surrender');return JSON.stringify({msg:m,paid:c0-P.credits,toTreasury:S.econ.treasury.varkesh-t0,heat:Math.round(heatOf('varkesh')),caught:!!P.caught})})()"""))
    print('ledger',await ev(LED))
    print('bribe',await ev("""(()=>{const P=S.player;P.heat={halcyon:60};P.wntT={};P.stand.halcyon=90;let r;for(let i=0;i<20;i++){P.heat.halcyon=60;P.caught=null;scanResolve(P,'halcyon','me');const c0=P.credits,b=P.caught.bribe;scanChoice('bribe');if(!P.caught){r={paid:c0-P.credits,bribe:b,heat:Math.round(heatOf('halcyon'))};break}P.caught=null}P.stand.halcyon=0;return JSON.stringify(r||'never accepted')})()"""))
    print('ledger',await ev(LED))
    print('run',await ev("""(()=>{const P=S.player;P.heat={ostrova:40};P.wntT={};P.aggro={};P.caught=null;scanResolve(P,'ostrova','me');scanChoice('run');return JSON.stringify({heat:Math.round(heatOf('ostrova')),hostile:pilotHostile(P,'ostrova')})})()"""))
    print('burning, never ran: hostile',await ev("""(()=>{const P=S.player;P.ranF={};P.aggro={};P.heat={varkesh:75};const a=pilotHostile(P,'varkesh');P.heat={varkesh:60};const b=pilotHostile(P,'varkesh');P.heat={};return JSON.stringify({at75:a,at60:b})})()"""))
    print('cooling, flying vs docked',await ev("""(()=>{const P=S.player;P.docked=null;P.heat={varkesh:50};scanStep(100);const fly=50-heatOf('varkesh');P.docked='station';P.heat={varkesh:50};scanStep(100);const dock=50-heatOf('varkesh');P.docked=null;P.heat={};return JSON.stringify({fly:+fly.toFixed(2),dock:+dock.toFixed(2)})})()"""))
    print('patrol stops a hot pilot',await ev("""(()=>{const P=S.player;for(const id in S.sectors){const f=FAC_IDS.find(f=>inSpaceOf(id,f));if(!f)continue;exitSector();P.sector=id;P.docked=null;enterSector(id);
      const pat=W.ents.find(x=>x.npc&&x.alive&&x.type==='ship'&&x.side===f&&['patrol','escort','flight','frigate'].includes(x.role));if(!pat)continue;const e=W.player;
      e.x=pat.x+200;e.y=pat.y;e.z=pat.z;P.sworn=null;P.scan=null;P.caught=null;P.wntT={};P.heat={[f]:50};wntTick();const s=P.scan;P.scan=null;wntTick();const again=!!P.scan;P.scan=null;P.heat={};return JSON.stringify({sid:id,f,scan:s&&{f:s.f,t:s.t,wanted:s.wanted},stoppedAgainAtOnce:again})}return 'no patrol found'})()"""))
    print('ledger',await ev(LED))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
