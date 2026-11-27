# weather and terrain: storms come and go with warnings, each kind's effect on the player, radar shadow low over the ground,
# canyons in rock and ice worlds, cyclone closes the pads; screenshots of a dust storm and a canyon
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
OUT=os.environ.get('DG_OUT','/tmp')
GO="""((sid,cls)=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=sid;P.docked=null;enterSector(sid);if(cls&&P.cls!==cls){devHull(cls);W.player.cls=P.cls}const e=W.player;pfToSurf(e);return P.cls})"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1200,'height':760});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(undock(),1)")
    print('3h of weather',await ev("""(()=>{const n={};const seen={};for(let i=0;i<1080;i++){S.T+=10;strategicTick();for(const sid in S.wx){const c=S.wx[sid].cur;if(c&&!seen[sid+c.t0]){seen[sid+c.t0]=1;n[c.kind]=(n[c.kind]||0)+1}}}return JSON.stringify(n)})()"""))
    # canyon on Calder (rock)
    print('canyon',await ev("""(()=>{const g=pfGrid('hp');const C=g.cy;if(!C||!C.length)return 'none';const q=C[0][4];const h=pfH('hp',q[0],q[1]),h2=pfH('hp',q[0]+600,q[1]+600);return C.length+' canyons; floor '+h.toFixed(0)+' vs 600 m off '+h2.toFixed(0)})()"""))
    print('go',await ev(GO+"('hp','striker')"))
    # dust storm on the player
    print('dust',await ev("""(()=>{const w=wxOf('hp'),e=W.player;w.cur={kind:'dust',x:e.x,z:e.z,r:5000,t0:S.T,until:S.T+300,band:-1};const g=pfH('hp',e.x,e.z);e.y=PF.Y+g+300;e.vx=200;e.vy=e.vz=0;const h0=e.hull;for(let i=0;i<20;i++)wxPlayer(.1);return 'in '+(wxOn(e)||{}).kind+' hull '+h0.toFixed(1)+' -> '+e.hull.toFixed(1)})()"""))
    await ev("(()=>{const e=W.player;e.vx=0;faceInstant&&faceInstant(e,1,-.2,0);return 1})()")
    await pg.wait_for_timeout(2500);await pg.screenshot(path=f'{OUT}/wx_dust.png')
    print('sight in dust',await ev("""(()=>{const e=W.player;const T={type:'ship',x:e.x+900,y:e.y,z:e.z,vx:0,vy:0,vz:0,id:9e9,npc:1};return 'hidden at 900 m: '+mHid(e,T)+' at 400 m: '+mHid(e,Object.assign({},T,{x:e.x+400,id:9e9+1}))})()"""))
    # radar shadow: no storm, low and far
    print('low',await ev("""(()=>{S.wx.hp.cur=null;const e=W.player,g=pfH('hp',e.x,e.z);e.y=PF.Y+g+40;const T={type:'ship',x:e.x+2000,y:PF.Y+pfH('hp',e.x+2000,e.z)+600,z:e.z,id:9e9+2,npc:1};const a=mHid(e,T);e.y=PF.Y+g+300;const b2=mHid(e,Object.assign({},T,{id:9e9+3}));return 'low at 40 m hidden from 2 km: '+a+'; at 300 m: '+b2})()"""))
    # canyon screenshot
    await ev("""(()=>{const C=pfGrid('hp').cy[0],q=C[3],q2=C[5],e=W.player;e.x=q[0];e.z=q[1];e.y=PF.Y+pfH('hp',q[0],q[1])+120;e.vx=e.vy=e.vz=0;faceInstant(e,q2[0]-q[0],-60,q2[1]-q[1]);return 1})()""")
    await pg.wait_for_timeout(2500);await pg.screenshot(path=f'{OUT}/wx_canyon.png')
    # cyclone: pads closed
    print('cyclone',await ev("""(()=>{const e=W.player;wxOf('hp').cur={kind:'cyclone',x:e.x,z:e.z,r:5000,t0:S.T,until:S.T+300,band:-1};const v0=e.vx;for(let i=0;i<10;i++)wxPlayer(.1);const r=tryDock();return 'dock '+r+' drift '+(e.vx-v0).toFixed(1)})()"""))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
