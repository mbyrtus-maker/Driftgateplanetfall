# Skylane traffic: vertex counts per colony stage, and close-up shots of a stream of air cars (80-150 m away, by day and at
# night) so the cars' detail can be judged. Screenshots to /tmp/lanes_close_*.png (DG_OUT). Run under flock.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
HOOK="""(()=>{if(window._coHook)return 1;window._coHook=1;const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);const C=window._CAM;if(C){cam.x=C.x;cam.y=C.y;cam.z=C.z;qLook(C.lx-C.x,C.ly-C.y,C.lz-C.z,0,1,0,cam.q);qRot(cam.q,1,0,0,cX);qRot(cam.q,0,1,0,cY);qRot(cam.q,0,0,1,cZ)}return r};return 1})()"""
HIDE="""(()=>{const cv=G.canvas;for(const e of document.body.querySelectorAll('*')){if(e!==cv&&!e.contains(cv))e.style.visibility='hidden'}return 1})()"""
# the camera sits beside a straight lane: A.hi picks a high run, else the topmost avenue lane; A.side m to the side, A.up m
# above the lane, A.at the fraction along it, looking A.fwd m further along the stream
SHOT="""((A)=>{const c=coOf('hp');if(window._dT){S.T-=window._dT;window._dT=0}
  let best=0,bk=A.night?9:-9;for(let d=0;d<PF.DAY;d+=40){S.T+=d;const D=pfDay('hp'),k=A.night?D.y:(D.y>.75?1-Math.abs(D.y-.8):D.y-1);S.T-=d;if(A.night?k<bk:k>bk){bk=k;best=d}}S.T+=best;window._dT=best;
  const Ls=skyPlan(c).lanes.filter(l=>l.k==='line'&&!!l.hi===!!A.hi&&l.M);let l=Ls[0];for(const q of Ls)if(A.hi?q.len>l.len:q.y>l.y||(q.y===l.y&&q.len>l.len))l=q;
  const s=l.len*A.at,px=l.ax+l.ux*s,pz=l.az+l.uz*s,C={x:px-l.uz*A.side-l.ux*(A.back||0),y:PF.Y+l.y+A.up,z:pz+l.ux*A.side-l.uz*(A.back||0),lx:px+l.ux*A.fwd,ly:PF.Y+l.y,lz:pz+l.uz*A.fwd};window._CAM=C;
  clearInterval(window._PI);window._PI=setInterval(()=>{const e=W.player;if(!e)return;e.x=C.x;e.y=C.y+900;e.z=C.z;e.vx=e.vy=e.vz=0;e.pfSpd=0;e.hull=e.st.hull;e.landed=null},16);
  return JSON.stringify({y:Math.round(l.y),len:Math.round(l.len),night:pfNight(W.sid)})})"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    W=lambda s:pg.wait_for_timeout(int(s*1000))
    await ev("(()=>{undock();exitSector();S.player.sector='hp';enterSector('hp');pfToSurf(W.player);W.player.hull=W.player.st.hull;return 1})()")
    for st in range(4):
      await ev(f"(()=>{{const c=coOf('hp');c.stage={st};c.pop=[3,12,40,120][{st}];coBuild(c);return 1}})()")
      print('stage',st,await ev("""(()=>{const c=coOf('hp'),S2=skyPlan(c),n=S2.lanes.reduce((a,l)=>a+(l.M?l.M.n:0),0);return JSON.stringify({lanes:S2.lanes.length,drawn:S2.lanes.filter(l=>l.M).length,verts:n,gap:Math.round(S2.gap),bus:skyBusMesh().n})})()"""))
    await ev(HOOK);await ev(HIDE)
    for A in [dict(name='side',side=95,up=22,at=.5,fwd=30),dict(name='near',side=42,up=10,at=.45,fwd=70),dict(name='under',side=30,up=-45,at=.5,fwd=90),dict(name='above',side=25,up=110,at=.5,fwd=60),dict(name='high',side=120,up=35,at=.5,fwd=80,hi=1),
              dict(name='side_night',side=95,up=22,at=.5,fwd=30,night=1),dict(name='near_night',side=42,up=10,at=.45,fwd=70,night=1),dict(name='above_night',side=25,up=110,at=.5,fwd=60,night=1)]:
      info=await ev(SHOT+'('+json.dumps(A)+')');await W(2.5);f=f"{OUT}/lanes_close_{A['name']}.png";await pg.screenshot(path=f);print(A['name'],info,f,flush=True)
    print('errors',len(errs));[print(' ',e) for e in errs[:10]]
    await b.close()
asyncio.run(main())
