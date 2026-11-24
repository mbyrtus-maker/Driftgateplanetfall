# Colony art: each stage on a rock world, an ocean and a gas giant colony, day and night; landing and take-off frames; tower
# collision. Screenshots to /tmp/coart_*.png. Run under flock /tmp/dgbeyond-browser.lock.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
GO="""((sid)=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=sid;P.docked=null;enterSector(sid);pfToSurf(W.player);return sid})"""
async def main():
  only=sys.argv[1:]
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    W=lambda s:pg.wait_for_timeout(int(s*1000))
    await ev("(()=>{undock();W.player.hull=W.player.st.hull;return 1})()")
    # pin the ship in place for the shot: put it at x,y,z looking at a point
    async def shot(name,sid,stage,dx,dy,dz,night=False,look=(0,0,0)):
      if only and not any(o in name for o in only):return
      await ev(GO+f"('{sid}')")
      info=await ev(f"""(()=>{{let c=coOf('{sid}');if(!c)c=coMake('halcyon','{sid}',2,0,{{}});c.stage={stage};c.pop=[3,12,40,120][{stage}];const t0=performance.now();coUrbSync(W.sid);const M=coBuild(c);const ms=performance.now()-t0;
        const D=pfDay?1:0;S.T+={'1800' if night else '0'};const q=coPos(c),e=W.player;window._PIN={{x:c.x+{dx},y:PF.Y+{dy},z:c.z+{dz},lx:c.x+{look[0]},ly:PF.Y+{look[1]},lz:c.z+{look[2]}}};
        clearInterval(window._PI);window._PI=setInterval(()=>{{const e=W.player,P=window._PIN;e.x=P.x;e.y=P.y;e.z=P.z;e.vx=e.vy=e.vz=0;e.pfSpd=0;e.hull=e.st.hull;faceInstant(e,P.lx-P.x,P.ly-P.y,P.lz-P.z)}},16);
        return JSON.stringify({{name:c.name,stage:coStage(c),verts:M.n,lots:CO_L[c.id].B.length,ms:Math.round(ms),night:pfNight?pfNight(W.sid):null}})}})()""")
      await W(2.5);f=f"{OUT}/coart_{name}.png";await pg.screenshot(path=f);print(name,info,f)
    for st,(dx,dy,dz) in enumerate([(1800,900,1800),(4500,2200,4500),(7500,3500,7500),(9000,4500,9000)]):
      await shot(f'rock_s{st}','hp',st,dx,dy,dz)
    await shot('rock_s3_street','hp',3,600,350,900,look=(0,250,0))
    await shot('rock_s2_night','hp',2,4000,1500,4000,night=True)
    await shot('ocean_s1','os',1,3000,1200,3000)
    await shot('ocean_s3','os',3,7000,3000,7000)
    await shot('gas_s2','cv',2,5000,1800,5000)
    await ev("clearInterval(window._PI);1")
    if not only or 'land' in only:
      # landing and take-off on a Town
      print('land',await ev(GO+"('hp')"),await ev("""(()=>{const c=coOf('hp');c.stage=1;c.pop=12;const q=coPos(c),e=W.player;e.x=q.x+1800;e.y=q.y+500;e.z=q.z+900;faceInstant(e,-1,-.2,-.5);e.vx=-150;e.vy=-20;e.vz=-70;e.pfSpd=170;S.player.stand[c.owner]=20;const ok=tryDock();return JSON.stringify({ok,anim:W.coAnim&&W.coAnim.dur})})()"""))
      await W(1.2);await pg.screenshot(path=OUT+'/coart_land_a.png')
      await W(2.5);await pg.screenshot(path=OUT+'/coart_land_b.png')
      for i in range(40):
        await W(1)
        if await ev("S.player.docked==='col'"):break
      print('  docked',await ev("JSON.stringify({docked:S.player.docked,anim:!!W.coAnim})"))
      await ev("(()=>{undock();return 1})()");await W(1.5);await pg.screenshot(path=OUT+'/coart_takeoff_a.png')
      for i in range(30):
        await W(1)
        if await ev("!W.coAnim"):break
      print('  after takeoff',await ev("JSON.stringify({anim:!!W.coAnim,agl:Math.round(pfAgl(W.player)),spd:Math.round(W.player.pfSpd||0)})"))
      await pg.screenshot(path=OUT+'/coart_takeoff_b.png')
      # fly into a tower
      print('collide',await ev("""(()=>{const c=coOf('hp');c.stage=3;c.pop=120;coBuild(c);const L=CO_L[c.id];let best=null;for(const a of L.grid.values())for(const b of a)if(!best||b.y1>best.y1)best=b;const e=W.player;
        e.x=(best.x0+best.x1)/2;e.z=(best.z0+best.z1)/2;e.y=PF.Y+best.y1*.5;coCollide(e);return JSON.stringify({top:Math.round(best.y1),out:[Math.round(e.x-(best.x0+best.x1)/2),Math.round(e.y-PF.Y),Math.round(e.z-(best.z0+best.z1)/2)]})})()"""))
    print('errors',len(errs));[print(' ',e) for e in errs[:10]]
    await b.close()
asyncio.run(main())
