# Driftgate Planetfall: the hangar bay on each maker's R&D station, as the game draws it (9 Dec 2026). For each style
# (Halcyon, Varkesh, Ostrova, the freeports): the bay close, and the tower wide; and the security wing just after a launch.
# Works on an older build too (the camera is set from the tower's own bay point), for before/after sheets.
# Usage: flock /tmp/dgplanetfall-browser.lock python3 tools/previews/rdsbay_game.py [OUTDIR]   (DG_GAME=path to another build)
import asyncio,json,os,sys
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__))
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(HERE,'..','..','index.html')))
OUT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'rdsbay'))
VW,VH=960,600
SETUP=r"""(()=>{const P=S.player;if(P.docked)undock();window.__C={x:0,y:0,z:0,cx:0,cy:0,cz:400,fov:40};
 const wu=worldUpdate;worldUpdate=function(){if(window.__run)return wu.apply(this,arguments)};cam.mode='cockpit';
 updateCamera=function(){const C=__C,p=W.player;if(!window.__run){p.x=C.x+9000;p.y=C.y-9000;p.z=C.z+9000;p.vx=p.vy=p.vz=0}
   cam.x=C.cx;cam.y=C.cy;cam.z=C.cz;qLook(C.x-C.cx,C.y-C.cy,C.z-C.cz,0,1,0,cam.q);cam.fov=C.fov};
 window.__clear=function(){for(const e of W.ents)if(e!==W.player&&e.type==='ship')e.alive=false;W.ents=W.ents.filter(e=>e===W.player||e.type!=='ship');W.fx=[];W.shots=[];W.missiles=[];W.bayFx=[]};
 window.__go=function(st){const m=Object.keys(MAKERS).filter(x=>RDS_STYLE(x)===st&&S.rds&&S.rds[x]).sort()[0],D=S.rds[m];exitSector();W=null;P.sector=D.sid;enterSector(D.sid);__clear();rdsSync();window.__E=W.ents.find(e=>e.type==='rds'&&e.m===m);return{m,sid:D.sid,bays:typeof bayDescs==='function'&&bayDescs(__E)?bayDescs(__E).length:0}};
 // look at the bay from dist away, swung side and up; host>0 looks toward the tower instead
 window.__look=function(dist,side,up,fov,host){const E=__E,P=rdsPoints(E.m),b=rdsAt(E,P.bay),o={x:0,y:0,z:0};qRot(E.q,P.bayDir[0],P.bayDir[1],P.bayDir[2],o);const n=[o.x,o.y,o.z],rx=n[2],rz=-n[0];
   let dx=n[0]+rx*side,dy=n[1]+up,dz=n[2]+rz*side;const l=Math.hypot(dx,dy,dz);const C=__C;C.x=b.x*(1-host)+E.x*host;C.y=b.y*(1-host)+E.y*host;C.z=b.z*(1-host)+E.z*host;C.cx=b.x+dx/l*dist;C.cy=b.y+dy/l*dist;C.cz=b.z+dz/l*dist;C.fov=fov;return 1};
 return 1})()"""
async def main():
  os.makedirs(OUT,exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':VW,'height':VH},device_scale_factor=1);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(3500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{for(let i=0;i<3;i++){S.T+=10;strategicTick()}return 1})()")
    await pg.add_style_tag(content='body *{visibility:hidden !important} #gl{visibility:visible !important}')
    await ev(SETUP)
    async def shot(name,dist,side,up,fov=40,host=0):
      await ev(f"__look({dist},{side},{up},{fov},{host})");await pg.wait_for_timeout(400)
      await pg.locator('#gl').screenshot(path=os.path.join(OUT,name+'.png'));print(name,flush=True)
    for st in (sys.argv[2].split(',') if len(sys.argv)>2 else ['halcyon','varkesh','ostrova','free']):
      print(st,await ev(f"JSON.stringify(__go('{st}'))"),flush=True)
      await shot(f'{st}_close',45,.35,.15,42)
      await shot(f'{st}_wide',230,.9,.35,40,.7)
      if False:
        await ev("(()=>{window.__run=1;rdsSecurity(__E,rdsHostSide(__E.m));worldUpdate(.25);worldUpdate(.25);window.__run=0;return 1})()")
        await shot(f'{st}_launch',140,.8,.3,42)
    print('errors',errs[:5])
asyncio.run(main())
