# founding a colony: landed (you are not under its buildings and survive), and from the air without landing
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
GO="""((sid,cls)=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=sid;P.docked=null;enterSector(sid);if(cls&&P.cls!==cls){devHull(cls);W.player.cls=P.cls}const e=W.player;pfToSurf(e);return P.cls})"""
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e);return b.length?'DRIFT '+b:'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1200,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def kit():await ev("(()=>{const P=S.player;devLedger(()=>{P.cargo={};inv.add(P.cargo,'colkit',1);inv.add(P.cargo,'food',8)});return 1})()")
    st="JSON.stringify({alive:W.player.alive,dead:!!W.dead,hull:Math.round(W.player.hull),col:!!coOf(W.sid),d:coOf(W.sid)?Math.round(hyp(coPos(coOf(W.sid)).x-W.player.x,coPos(coOf(W.sid)).z-W.player.z)):null,msg:(document.getElementById('hPrompt')||{}).innerText})"
    sids=await ev("JSON.stringify(Object.keys(PLANETS).filter(s=>pfSolid(s)&&!coOf(s)&&!(S.stations[s]&&S.stations[s].owner&&S.stations[s].owner!=='neutral'&&hostile(sideNorm('player'),S.stations[s].owner))))")
    sids=json.loads(sids)
    # 1. landed
    print('go',await ev(GO+f"('{sids[0]}','bulker')"));await kit()
    print('undeclared',await ev("(()=>{delete S.player.decl;return coFoundWhy()})()"))
    await ev("(()=>{S.player.decl={name:'Tester Combine',t:S.T};return 1})()")
    print('land+found',await ev("""(()=>{const e=W.player;e.x=3000;e.z=2600;e.y=PF.Y+pfH(W.sid,e.x,e.z)+e.st.radius+15;e.vx=e.vy=e.vz=0;e.landed=null;const c=landCandidate();c&&landOn(c.a);const r=prKey();return JSON.stringify({landed:!!e.landed,r})})()"""))
    await pg.wait_for_timeout(5000);print('after 5 s',await ev(st))
    print('lift',await ev("(()=>{const e=W.player;if(e.landed)liftOff();return 1})()"));await pg.wait_for_timeout(4000);print('after lift',await ev(st))
    # 2. from the air, hovering
    print('go2',await ev(GO+f"('{sids[1]}','bulker')"));await kit()
    print('air found',await ev("""(()=>{const e=W.player;e.x=-3500;e.z=2800;e.y=PF.Y+pfH(W.sid,e.x,e.z)+700;e.vx=e.vy=e.vz=0;e.landed=null;e.pfSpd=0;S.player.decl={name:'Tester Combine',t:S.T};const r=prKey();return JSON.stringify({r,col:!!coOf(W.sid)})})()"""))
    await pg.wait_for_timeout(4000);print('after 4 s',await ev(st))
    # 3. from the build menu, flying at speed high up
    print('go3',await ev(GO+f"('{sids[2]}','bulker')"));await kit()
    print('menu found',await ev("""(()=>{const e=W.player;e.x=4000;e.z=-3000;e.y=PF.Y+pfH(W.sid,e.x,e.z)+2500;e.landed=null;S.player.decl={name:'Tester Combine',t:S.T};const why=coFoundWhy();if(!why)cmDo('ctrcol');return JSON.stringify({why,col:!!coOf(W.sid)})})()"""))
    await pg.wait_for_timeout(3000);print('after 3 s',await ev(st))
    print('ledger',await ev(LED));print('errors',errs[:5]);await b.close()
asyncio.run(main())
