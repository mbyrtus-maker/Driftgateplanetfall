# the planetary gate stands clear: in every system with a planet, no rock in the ring's sphere or approach lane and no depot
# or station (bar the systems' own hearts) within 3 km, after the once-per-system fix-up; the ledger stays exact
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);return b.length?'DRIFT '+b:'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1200,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    cnt="""(()=>{let rocks=0,sts=[],n=0;for(const sid in PLANETS){if(!S.sectors[sid])continue;n++;const g=pfGeo(sid);for(const a of S.sectors[sid].ast)if(rcBad(sid,a,0))rocks++;const R=S.stations[sid];if(R&&(R.x||R.y||R.z)&&d3(R,g.ring)<RC.st)sts.push(sid+':'+Math.round(d3(R,g.ring)))}return JSON.stringify({systems:n,rocks,sts})})()"""
    print('before',await ev(cnt))
    print('shoal',await ev("JSON.stringify({ring:pfGeo('sh').ring,bad:S.sectors.sh.ast.filter(a=>rcBad('sh',a,0)).length})"))
    await ev("(()=>{for(const sid in PLANETS)if(S.sectors[sid])rcFix(sid);return 1})()")
    print('after',await ev(cnt),await ev(LED))
    print('heart stations to ring (m)',await ev("JSON.stringify(Object.keys(PLANETS).filter(s=>S.stations[s]&&!(S.stations[s].x||S.stations[s].z)).slice(0,5).map(s=>s+':'+Math.round(d3(S.stations[s],pfGeo(s).ring))))"))
    print('go to shoal',await ev("(()=>{const P=S.player;undock();exitSector();P.sector='sh';P.docked=null;enterSector('sh');const g=pfGeo('sh'),p=W.player;p.x=g.ring.x-g.n.x*1500;p.y=g.ring.y-g.n.y*1500;p.z=g.ring.z-g.n.z*1500;faceInstant(p,g.n.x,g.n.y,g.n.z);p.vx=p.vy=p.vz=0;return W.ents.filter(e=>e.type==='ast'||e.ore).filter(a=>d3(a,g.ring)<1800).length})()"))
    await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/shoal_ring.png')
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
