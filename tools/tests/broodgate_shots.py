# The Brood gate: screenshots of the normal planetary gate, the growth stage and the Brood's gate, from space and the surface,
# plus the triangle counts and a transit through the Brood ring. DG_GAME / DG_OUT / DG_SID as the other planet tests.
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp/brg2');SID=os.environ.get('DG_SID','os');ONLY=os.environ.get('DG_ONLY','')
# name, metres back along the axis (the approach side is positive), sideways, up
SPACE=[('axis',2600,0,0),('oblique',2000,1300,900),('far',5200,2600,1500),('near',1100,500,250),('side',150,2700,500),('back',-2400,900,500),('mouth',520,60,30),('mass',700,900,-200)]
SURF=[('below',1500,0,0),('under_side',900,1100,-200),('far',2600,1800,-900),('close',600,250,0)]
async def main():
  os.makedirs(OUT,exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev(f"(()=>{{undock();const P=S.player;exitSector();P.sector='{SID}';P.docked=null;enterSector('{SID}');for(let i=0;i<200;i++){{if(pfDay('{SID}').k>.95)break;S.T+=15}}W.ents=W.ents.filter(e=>e.isPlayer);return 1}})()")
    async def space(tag,views):
      for name,back,side,up in views:
        if ONLY and name not in ONLY.split(','):continue
        await ev(f"(()=>{{const g=pfGeo(W.sid),n=g.n,e=W.player,ux=-n.z,uz=n.x;if(pfIn(e))pfToSpace(e);e.x=g.ring.x-n.x*{back}+ux*{side};e.y=g.ring.y-n.y*{back}+{up};e.z=g.ring.z-n.z*{back}+uz*{side};e.vx=e.vy=e.vz=0;e.pfSpd=null;qLook(g.ring.x-e.x+n.x*({1 if name=='mouth' else 0}*900),g.ring.y-e.y,g.ring.z-e.z+n.z*({1 if name=='mouth' else 0}*900),0,1,0,e.q);cam.snap=true;cam.mode='cockpit';W.pfScan={{t:W.t,ok:true,res:{{kind:'free'}}}};return 1}})()")
        await pg.wait_for_timeout(2500);await pg.screenshot(path=f'{OUT}/{tag}_{name}.png')
    async def surf(tag,views):
      for name,back,side,up in views:
        if ONLY and name not in ONLY.split(','):continue
        await ev(f"(()=>{{const g=pfGeo(W.sid),A=g.sax,R=g.sring,e=W.player,l=hyp(A.z,A.x)||1,ux=-A.z/l,uz=A.x/l;if(!pfIn(e))pfToSurf(e);e.x=R.x-A.x*{back}+ux*{side};e.y=R.y-A.y*{back}+{up};e.z=R.z-A.z*{back}+uz*{side};e.vx=e.vy=e.vz=0;e.pfSpd=0;qLook(R.x-e.x,R.y-e.y,R.z-e.z,0,1,0,e.q);cam.snap=true;cam.mode='cockpit';return 1}})()")
        await pg.wait_for_timeout(1200)
        await ev(f"(()=>{{const g=pfGeo(W.sid),A=g.sax,R=g.sring,e=W.player,l=hyp(A.z,A.x)||1,ux=-A.z/l,uz=A.x/l;e.x=R.x-A.x*{back}+ux*{side};e.y=R.y-A.y*{back}+{up};e.z=R.z-A.z*{back}+uz*{side};e.vx=e.vy=e.vz=0;e.pfSpd=0;qLook(R.x-e.x,R.y-e.y,R.z-e.z,0,1,0,e.q);cam.snap=true;return 1}})()")
        await pg.wait_for_timeout(700);await pg.screenshot(path=f'{OUT}/{tag}_surf_{name}.png')
    setc=lambda c,hold:ev(f"(()=>{{const w=pwOf('{SID}');w.creep={c};w.cs=crpSeed('{SID}');const R=S.stations['{SID}'];if(R){{R._o=R._o||R.owner;R.owner={'`brood`' if hold else 'R._o'}}}return JSON.stringify({{gate:pfBroodGate('{SID}'),grow:pfBroodGrow('{SID}'),holds:crpBroodHolds('{SID}')}})}})()")
    if 'normal' in os.environ.get('DG_TAGS','normal,grow,brood'):
      print('normal',await setc(0,False));await space('normal',SPACE[:2]);await surf('normal',SURF[:1])
    if 'grow' in os.environ.get('DG_TAGS','normal,grow,brood'):
      print('growth (creep 13%)',await setc(.13,False));await space('grow',SPACE[:2]+SPACE[3:4]);await surf('grow',SURF[:1])
      print('late growth (creep 18%)',await setc(.18,False));await space('grow2',SPACE[1:2]+SPACE[3:4])
    if 'brood' not in os.environ.get('DG_TAGS','normal,grow,brood'):
      print('errors',len(errs),errs[:5]);await b.close();return
    print('brood (creep 50%)',await setc(.5,False));await space('brood',SPACE)
    print('triangles',await ev("JSON.stringify(Object.assign({station:pfGateStation('neutral').n/3,stdRing:GEN.gate.n/3,broodSpaceTotal:(BRG.tris.ring||0)+(BRG.tris.hive||0)+(BRG.tris.petal||0),broodSurfTotal:(BRG.tris.ring||0)+(BRG.tris.root||0)+(BRG.tris.petal||0)},BRG.tris))"))
    print('nearest vertex to the axis, m (transit radius 378)',await ev("JSON.stringify(BRG.minR)"))
    # fly through: from 700 m out on the axis at 100 m/s
    print('transit',await ev("(()=>{const g=pfGeo(W.sid),n=g.n,e=W.player;e.x=g.ring.x-n.x*700;e.y=g.ring.y-n.y*700;e.z=g.ring.z-n.z*700;e.vx=n.x*100;e.vy=n.y*100;e.vz=n.z*100;qLook(n.x,n.y,n.z,0,1,0,e.q);cam.snap=true;W.pfScan=null;return pfIn(e)})()"))
    await pg.wait_for_timeout(2500);await pg.screenshot(path=f'{OUT}/brood_through.png')
    for i in range(30):
      await pg.wait_for_timeout(1000)
      if await ev("pfIn(W.player)"):break
    print('  on the surface after the ring:',await ev("pfIn(W.player)"))
    await surf('brood',SURF)
    print('  held by the Brood with young creep (2%)',await setc(.02,True))
    print('frame errors',await ev("JSON.stringify((window.__dgErr||[]).slice(0,5))"))
    print('errors',len(errs),errs[:5]);await b.close()
asyncio.run(main())
