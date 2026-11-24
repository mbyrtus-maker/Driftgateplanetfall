# Colony landing pads (1 per stage up to 4) with their offerings, skylane traffic, and screenshots. Run under flock.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    W=lambda s:pg.wait_for_timeout(int(s*1000))
    await ev("(()=>{undock();exitSector();S.player.sector='hp';enterSector('hp');pfToSurf(W.player);const c=coOf('hp');S.player.stand[c.owner]=30;return 1})()")
    for st in range(4):
      await ev(f"(()=>{{const c=coOf('hp');c.stage={st};c.pop=[3,12,40,120][{st}];coBuild(c);return 1}})()")
      await W(1)
      print('stage',st,await ev("""(()=>{const c=coOf('hp'),P=coPads(c),S2=skyPlan(c);return JSON.stringify({pads:P.map(q=>[q.n,Math.round(q.y-PF.Y)]),lanes:S2?S2.lanes.length:0,cars:S2?S2.lanes.reduce((a,l)=>a+(l.M?l.M.n:0),0)/108|0:0,gap:S2&&Math.round(S2.gap)})})()"""))
    # dock at each pad of the Metropolis, list the tabs
    for i in range(4):
      r=await ev(f"""(()=>{{const c=coOf('hp'),q=coPads(c)[{i}],e=W.player;if(S.player.docked)undock();W.coAnim=null;e.x=q.x+120;e.y=q.y+60;e.z=q.z;e.vx=e.vy=e.vz=0;e.landed=null;const n=coNear();const ok=tryDock();if(W.coAnim){{const A=W.coAnim;A.t=A.dur;coAnimStep(A,e,.016);A.hold=W.t-1;coAnimStep(A,e,.016)}}
        const ctx=dockCtx(),tabs=[...document.querySelectorAll('#dock .tab, #dock [data-tab]')].map(t=>t.textContent.trim()).filter(Boolean);return JSON.stringify({{near:n&&n.pad.n,ok,docked:S.player.docked,pad:ctx.pad,name:ctx.name,market:!!ctx.market,fab:!!ctx.fab,hulls:!!ctx.hulls,contracts:!!ctx.contracts,tabs}})}})()""")
      print(' pad',i,r)
      for t in ['home','trade','ship','jobs','storage']:
        await ev(f"(()=>{{try{{dockTab='{t}';renderDock()}}catch(e){{console.error('tab {t}',e)}}return 1}})()")
      await ev("(()=>{dockTab='home';renderDock();return 1})()");await W(.4);await pg.screenshot(path=f'{OUT}/pads_dock{i}.png')
    print('takeoff',await ev("(()=>{undock();return JSON.stringify({anim:!!W.coAnim,pad:W.coPadI})})()"))
    for k in range(20):
      await W(1)
      if await ev("!W.coAnim"):break
    print(' after',await ev("JSON.stringify({anim:!!W.coAnim,pad:W.coPadI,agl:Math.round(pfAgl(W.player))})"))
    # skylane screenshots: a Metropolis by day, at night, and in among the lanes
    async def shot(name,dx,dy,dz,lk,night=False):
      await ev(f"""(()=>{{const c=coOf('hp');if({str(night).lower()})S.T+=1200;clearInterval(window._PI);const e=W.player;window._PI=setInterval(()=>{{e.x=c.x+{dx};e.z=c.z+{dz};e.y=PF.Y+coGround('hp',e.x,e.z)+{dy};e.vx=e.vy=e.vz=0;e.pfSpd=0;e.hull=e.st.hull;faceInstant(e,c.x+{lk[0]}-e.x,PF.Y+{lk[1]}-e.y,c.z+{lk[2]}-e.z)}},16);return 1}})()""")
      await W(2.5);await pg.screenshot(path=f'{OUT}/lanes_{name}.png');print(name)
    L=await ev("""(()=>{const c=coOf('hp'),l=skyPlan(c).lanes.find(l=>l.k==='ring');return JSON.stringify({r:l.r,y:l.y})})()""");L=json.loads(L)
    await shot('ring',L['r']*0.7,L['y']+120,L['r']*0.7,(L['r']*0.9,L['y']+coy if (coy:=0) else L['y'],-L['r']*0.1))
    await shot('high',3500,1400,3500,(0,500,0))
    await shot('night',3000,900,3000,(0,400,0),night=True)
    print('errors',len(errs));[print(' ',e) for e in errs[:10]]
    await b.close()
asyncio.run(main())
