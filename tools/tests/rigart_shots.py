# Screenshots of the rigs' meshes (ground and gas), day and night: /tmp/rigart_*.png. Run under flock /tmp/dgplanetfall-browser.lock.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',''+os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')+''))
OUT=os.environ.get('DG_OUT','/tmp')
ONLY=sys.argv[1:]
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
GO="""((sid,cls)=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=sid;P.docked=null;enterSector(sid);if(cls&&P.cls!==cls){devHull(cls);W.player.cls=P.cls}const e=W.player;pfToSurf(e);return P.cls})"""
# (name, owner, planet, [(tag, dx, dy, dz)]) : the ship's offset from the rig's base
RIGS=[('ground_player','player','hu',[('far',760,260,420),('near',330,150,240),('low',300,40,-260)]),
      ('ground_ai','halcyon','vb',[('near',-340,170,300)]),
      ('ocean_ai','ostrova','os',[('near',380,130,-300)]),
      ('gas_ai','varkesh','cv',[('far',820,300,520),('near',420,170,300),('below',380,-260,330)])]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=180000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{undock();return 1})()")
    for name,owner,sid,views in RIGS:
      if ONLY and not any(o in name for o in ONLY):continue
      print(name,await ev(GO+f"('{sid}','scout')"),await ev(f"""(()=>{{devLedger(()=>{{window._R=prMakeRig('{owner}','{sid}',prSites('{sid}')[0])}});const m=prRigMesh(pfGas('{sid}'),'{owner}');return JSON.stringify({{type:PLANETS['{sid}'].type,tris:m.n/3}})}})()"""))
      for night in (0,1):
        # midday or midnight on this world
        await ev(f"""(()=>{{const want={.75 if night else .22},ph=((S.T+(hashStr('{sid}day')%PF.DAY))/PF.DAY)%1;S.T+=((want-ph+1)%1)*PF.DAY;return pfDay('{sid}').k}})()""")
        for tag,dx,dy,dz in views:
          place=f"""(()=>{{const e=W.player,q=prRigPos(_R);e.landed=null;e.x=q.x+({dx});e.z=q.z+({dz});e.y=Math.max(q.y+({dy}),{'-1e9' if dy<0 else "PF.Y+pfH('"+sid+"',q.x+("+str(dx)+"),q.z+("+str(dz)+"))+90"});faceInstant(e,q.x-e.x,q.y+{-60 if 'gas' in name else 75}-e.y,q.z-e.z);e.vx=e.vy=e.vz=0;e.pfSpd=0;e.hull=e.st.hull;return 1}})()"""
          await pg.evaluate('c=>{clearInterval(window._pi);window._pi=setInterval(()=>__dg.ev(c),25)}',place);await pg.wait_for_timeout(1800)
          f=f"{OUT}/rigart_{name}_{tag}_{'night' if night else 'day'}.png";await pg.screenshot(path=f);print('  ',f)
    await pg.evaluate('clearInterval(window._pi)')
    print('ledger',await ev(LED));print('errors',len(errs));[print(' ',e) for e in errs[:12]]
    await b.close()
asyncio.run(main())
