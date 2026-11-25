# your first Depot (only the first) is off every strike list for 20 minutes (planned offensives and Brood surges), then back on
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("coDefault(S.player)")
    share="""(sid=>{const r={};for(const f of ['pirate','brood']){let C=null;const o=wpickArr;wpickArr=function(c){C=c;return c[0][0]};const n0=S.events.length,nx=S.ai[f].next;try{planOffensive(f)}catch(e){}wpickArr=o;S.events.length=n0;S.ai[f].next=nx;r[f]=C?C.filter(x=>x[0].st===sid).length:'none'}return JSON.stringify(r)})"""
    sid=await ev("""(()=>{const P=S.player,sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id])[0];undock();exitSector();P.sector=sid;P.docked=null;enterSector(sid);devLedger(()=>{P.cargo={kit_depot:1}});window._m=depFresh(P);return sid})()""")
    print('built',await ev("_m"))
    print('targeted now',await ev(share+f"('{sid}')"),'grace',await ev(f"Math.round(S.stations['{sid}'].grace-S.T)"))
    await ev(f"(()=>{{S.T=S.stations['{sid}'].grace+1;return 1}})()")
    print('targeted after 20 min',await ev(share+f"('{sid}')"))
    sid2=await ev("""(()=>{const P=S.player,sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id])[0];exitSector();P.sector=sid;P.docked=null;enterSector(sid);devLedger(()=>{P.cargo={kit_depot:1}});window._m=depFresh(P);return sid})()""")
    print('second depot',await ev("_m"),'grace',await ev(f"S.stations['{sid2}'].grace||0"),'targeted',await ev(share+f"('{sid2}')"))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
