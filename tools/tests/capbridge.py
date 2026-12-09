# the capitals' bridges, one interior per line and class (capBrMesh): every mesh builds, stays under 15.5k triangles (15k until the crew seats at Engineering and Comms, 9 Dec 2026) and is cached
# under its own key; the plan the game walks (BRIDGE.cons, BR_SOLID, reach, the chair) is the same aboard all of them; screenshots
import asyncio,os
from playwright.async_api import async_playwright
G='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("undock()");await pg.wait_for_timeout(2000)
    print('meshes',await ev("""(()=>{const P=S.player,out=[],keys=new Set();W.capE={};for(const ln of['halcyon','varkesh','ostrova','freehold','pirate'])for(const cl of['carrier','frigate','escort']){
      if(ln==='freehold'){P.devFh=1;P.faction='freehold'}else if(ln!=='pirate'){P.devFh=0;P.faction=ln}
      const t={carrier:makeCarrier,escort:makeEscort,frigate:makeDestroyer}[cl]('player',W.sid,{});let e=W.ents.find(x=>x.tok===t)||spawnFrigate(t,true);if(ln==='pirate')e.fac='pirate';e.x+=4000*(Object.keys(W.capE).length+1);W.capE[ln+cl]=e;
      const n0=Object.keys(MESH).length,m=bridgeMesh(e.fac,e),n=m.n/3;if(capBrLine(e)!==ln||capBrCls(e)!==cl)out.push('LINE '+ln+cl);if(n>15500||n<6000)out.push('TRIS '+ln+cl+' '+n);if(bridgeMesh(e.fac,e)!==m)out.push('CACHE '+ln+cl);
      keys.add(Object.keys(MESH).find(k=>MESH[k]===m))}return(out.length?'BAD '+out:'ok')+' keys '+keys.size})()"""))
    print('walk',await ev("""(()=>{const e=W.capE.varkeshfrigate;enterBridge(e);const B=W.bridge,r=[];for(const c of BRIDGE.cons){B.x=c.x;B.z=c.id==='hatch'?c.z-3:c.z+(c.face?-3:0);if(c.id==='strat'){B.x=0;B.z=7}if(c.id==='cmd'){B.x=0;B.z=-3.6}if(c.id==='comms'){B.x=13;B.z=-.5}if(c.id==='eng'){B.x=-12.2;B.z=-6.5}const n=bridgeNear();r.push(c.id+(n&&n.id===c.id?'':'!'+(n&&n.id)))}
      B.x=.5;B.z=2;B.vx=B.vz=0;bridgeUpdate(.016);const d=Math.hypot(B.x,B.z-2);sitChair();const s=B.seat;closeConsole();return r.join(' ')+' table '+(d>=4.59)+' seat '+s+' stood '+!B.seat})()"""))
    await pg.add_style_tag(content='#hud,#feed,#cmd,#contacts,#fcon{display:none!important}');await pg.wait_for_timeout(2500)
    for k in ['halcyoncarrier','varkeshfrigate','ostrovaescort','freeholdcarrier','piratefrigate']:
      await ev("(()=>{const B=W.bridge;B.f=W.capE.%s;B.x=17;B.z=-9;B.yaw=-1;B.pitch=0;B.seat=false;B.panel=null})()"%k);await pg.wait_for_timeout(500);await pg.screenshot(path='/tmp/capbridge_%s.png'%k)
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
