# Planetfall: a Brood gate doesn't scan, it launches a swarm at anyone approaching; gate fighters (Brood, or a power's after a bad
# scan) follow you through the ring into the planet's space.
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp');SID='os'
APP="""(()=>{const g=pfGeo(W.sid),n=g.n,e=W.player;if(pfIn(e))pfToSpace(e);e.x=g.ring.x-n.x*2000;e.y=g.ring.y-n.y*2000;e.z=g.ring.z-n.z*2000;e.vx=e.vy=e.vz=0;qLook(n.x,n.y,n.z,0,1,0,e.q);cam.snap=true;W.pfScan=null;return 1})()"""
FL="""JSON.stringify({feed:FEED.slice(-3).map(x=>x.msg.slice(0,110)),fighters:W.ents.filter(e=>e.pfGate&&e.alive).map(e=>e.side+':'+e.cls+(pfIn(e)?'@surface':'@space'))})"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev(f"(()=>{{undock();const P=S.player;exitSector();P.sector='{SID}';P.docked=null;enterSector('{SID}');W.ents=W.ents.filter(e=>e.isPlayer);W.player.hull=W.player.st.hull*50;return 1}})()")
    print('brood holds the planet',await ev(f"(()=>{{const w=pwOf('{SID}');w.creep=.5;w.cs=crpSeed('{SID}');return JSON.stringify({{gate:pfBroodGate('{SID}'),scan:pfGateScan(S.player).kind}})}})()"))
    await ev(APP);await pg.wait_for_timeout(4000);print('  approach',await ev(FL));await pg.screenshot(path=OUT+'/gf_brood_swarm.png')
    await ev("(()=>{const g=pfGeo(W.sid),n=g.n,e=W.player;e.x=g.ring.x-n.x*200;e.y=g.ring.y-n.y*200;e.z=g.ring.z-n.z*200;e.vx=n.x*120;e.vy=n.y*120;e.vz=n.z*120;qLook(n.x,n.y,n.z,0,1,0,e.q);return 1})()")
    for i in range(25):
      await pg.wait_for_timeout(1000)
      if await ev("pfIn(W.player)"):break
    await ev("(()=>{W.player.vx=W.player.vy=W.player.vz=0;return 1})()")
    print("  player through:",await ev("pfIn(W.player)"),await ev("JSON.stringify({q:(W.pfQ||[]).length,hunt:W.ents.filter(e=>e.pfGate).map(e=>[!!(e.ai&&(e.ai.hunt===W.player||e.ai.tgt===W.player)),Math.round(d3(e,W.player._pfLp||W.player))])})"))
    await pg.wait_for_timeout(14000);print("  through the ring",await ev(FL));await pg.screenshot(path=OUT+'/gf_brood_followed.png')
    # the swarm goes for any ship at either ring: a power's freighter at the space ring, a ship climbing to the exit ring, and you leaving
    print('other ships',await ev("""(()=>{W.ents=W.ents.filter(e=>e.isPlayer);const g=pfGeo(W.sid),n=g.n,A=g.sax;const a=makeNPC('patrol','varkesh','striker',1,{},'x');a.x=g.ring.x-n.x*1500;a.y=g.ring.y-n.y*1500;a.z=g.ring.z-n.z*1500;W.ents.push(a);
      const b=makeNPC('patrol','halcyon','striker',1,{},'x');b.x=g.sring.x-A.x*900;b.y=g.sring.y-A.y*900;b.z=g.sring.z-A.z*900;b._pfZ=1;W.ents.push(b);window._ta=a;window._tb=b;return 1})()"""))
    await pg.wait_for_timeout(3000)
    print("  debug",await ev("JSON.stringify({err:(window.__dgErr||[]).slice(-2),a:[_ta.type,_ta.alive,W.ents.includes(_ta),_ta._brSw,pfIn(_ta),Math.round(d3(_ta,pfGeo(W.sid).ring))],b:[_tb.type,_tb.alive,W.ents.includes(_tb),_tb._brSw,pfIn(_tb)],brood:pfBroodGate(W.sid)})"))
    print("  swarms",await ev("JSON.stringify({onFreighter:W.ents.filter(e=>e.pfGate&&e.ai&&e.ai.hunt===_ta).length,onSurfaceShip:W.ents.filter(e=>e.pfGate&&e.ai&&e.ai.hunt===_tb).map(e=>pfIn(e)?'surface':'space'),onYou:W.ents.filter(e=>e.pfGate&&e.ai&&e.ai.hunt===W.player).length})"))
    print('  you climb to the exit ring',await ev("""(()=>{W.ents=W.ents.filter(e=>e.isPlayer);W.player._brSw=0;W.pfScan=null;const g=pfGeo(W.sid),A=g.sax,e=W.player;e.x=g.sring.x-A.x*900;e.y=g.sring.y-A.y*900;e.z=g.sring.z-A.z*900;e.vx=e.vy=e.vz=0;qLook(A.x,A.y,A.z,0,1,0,e.q);return pfIn(e)})()"""))
    await pg.wait_for_timeout(3000);print('  ',await ev(FL))
    await ev("(()=>{const g=pfGeo(W.sid),A=g.sax,e=W.player;e.x=g.sring.x-A.x*150;e.y=g.sring.y-A.y*150;e.z=g.sring.z-A.z*150;e.vx=A.x*120;e.vy=A.y*120;e.vz=A.z*120;qLook(A.x,A.y,A.z,0,1,0,e.q);return 1})()")
    for i in range(20):
      await pg.wait_for_timeout(1000)
      if not await ev("pfIn(W.player)"):break
    await ev("(()=>{W.player.vx=W.player.vy=W.player.vz=0;return 1})()");await pg.wait_for_timeout(9000);print('  back in space',await ev("pfIn(W.player)"),await ev(FL))
    # a power's gate: a bad scan (contraband), fighters launch and follow
    print('normal gate',await ev(f"(()=>{{const w=pwOf('{SID}');w.creep=0;W.ents=W.ents.filter(e=>e.isPlayer);const f=pfGateOwner('{SID}');inv.add(S.player.cargo,'hmkit',1);return f+' '+pfGateScan(S.player).kind}})()"))
    await ev(APP);await pg.wait_for_timeout(2000)
    await ev("(()=>{const g=pfGeo(W.sid),n=g.n,e=W.player;e.x=g.ring.x-n.x*900;e.y=g.ring.y-n.y*900;e.z=g.ring.z-n.z*900;return 1})()");await pg.wait_for_timeout(3000);print('  refused, close in',await ev(FL))
    await ev("(()=>{const g=pfGeo(W.sid),n=g.n,e=W.player;e.x=g.ring.x-n.x*200;e.y=g.ring.y-n.y*200;e.z=g.ring.z-n.z*200;e.vx=n.x*120;e.vy=n.y*120;e.vz=n.z*120;qLook(n.x,n.y,n.z,0,1,0,e.q);return 1})()")
    for i in range(25):
      await pg.wait_for_timeout(1000)
      if await ev("pfIn(W.player)"):break
    await ev("(()=>{W.player.vx=W.player.vy=W.player.vz=0;return 1})()")
    print("  player through:",await ev("pfIn(W.player)"),await ev("JSON.stringify({q:(W.pfQ||[]).length,hunt:W.ents.filter(e=>e.pfGate).map(e=>[!!(e.ai&&(e.ai.hunt===W.player||e.ai.tgt===W.player)),Math.round(d3(e,W.player._pfLp||W.player))])})"))
    await pg.wait_for_timeout(14000);print("  through the ring",await ev(FL))
    print('errors',len(errs),errs[:3]);await b.close()
asyncio.run(main())
