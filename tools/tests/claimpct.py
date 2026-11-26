# the centre prompt at a claimable outpost shows the claim's % when a marker that claims it is fitted, and the marker message only without one
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1200,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('cls',await ev("S.player.cls+' beaconCls '+beaconCls(S.player.cls)"))
    print('none',await ev("opClaimPrompt(S.player,{name:'Test Forge',owner:null,cap:{p:0,side:null}})"))
    print('in hold',await ev("(()=>{devLedger(()=>inv.add(S.player.cargo,'bc_varkesh',1));return opClaimPrompt(S.player,{name:'Test Forge',owner:null,cap:{p:0,side:null}})})()"))
    print('fit',await ev("(()=>{$('dock').hidden=false;dockAction('fit','u:0:bc_varkesh');return dockErr.slice(0,50)+' | fitted '+cbFitted(S.player).map(x=>x.f)})()"))
    print('fitted 0',await ev("opClaimPrompt(S.player,{name:'Test Forge',owner:null,cap:{p:0,side:null}})"))
    print('fitted 37',await ev("opClaimPrompt(S.player,{name:'Test Forge',owner:null,cap:{p:.376,side:'varkesh'}})"))
    print('contested',await ev("opClaimPrompt(S.player,{name:'Test Forge',owner:null,cap:{p:.2,side:'halcyon'}})"))
    print('own already',await ev("opClaimPrompt(S.player,{name:'Test Forge',owner:'varkesh',breached:1,cap:{p:0,side:null}})"))
    # live: undock, fly into an unclaimed outpost's ring
    r=await ev("""(()=>{const o=Object.values(S.outposts).find(o=>!o.owner&&!outLock(o.sector));if(!o)return 'none';undock();enterSector(o.sector);return o.sector+' '+o.name})()""")
    print('go',r);await pg.wait_for_timeout(2500)
    print('there',await ev("(()=>{const OE=W.outpostEnt;if(!OE)return 'no OE in '+W.sid;const p=W.player;p.x=OE.x+150;p.y=OE.y;p.z=OE.z;p.vx=p.vy=p.vz=0;return 'ok '+W.sid})()"))
    for i in range(3):
      await pg.wait_for_timeout(2500)
      print(' prompt',await ev("$('hPrompt').textContent+' | cap '+JSON.stringify(W.outpostEnt&&W.outpostEnt.o.cap)+' owner '+(W.outpostEnt&&W.outpostEnt.o.owner)"))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
