# Planetfall, the hangar bay on each maker's R&D station (9 Dec 2026, the user: "The corporate stations will need the hangar
# bay treatment instead of just the black block"): every tower style (Halcyon, Varkesh, Ostrova, the freeports) has one bay
# at its CEO's launch bay, facing out of the tower, in its own style and the size of the model's recess; the bay is drawn in
# flight (a frame with the camera on it puts it in the drawn list, no errors); offline, the bay dims (bayOff)
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1200,'height':760});errs=[];bad=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    def check(name,ok,info=''):
      print(('ok   ' if ok else 'FAIL ')+name,info)
      if not ok:bad.append(name)
    await ev("(()=>{for(let i=0;i<3;i++){S.T+=10;strategicTick()}return 1})()")
    for st in ['halcyon','varkesh','ostrova','free']:
      r=json.loads(await ev(f"""(()=>{{const P=S.player;if(P.docked)undock();const m=Object.keys(MAKERS).filter(x=>RDS_STYLE(x)==='{st}'&&S.rds[x]).sort()[0],D=S.rds[m];exitSector();W=null;P.sector=D.sid;P.docked=null;enterSector(D.sid);worldUpdate(.016);
        const E=W.ents.find(e=>e.type==='rds'&&e.m===m),B=bayDescs(E)||[],Pt=rdsPoints(m),w=B.length?bayWorld(E,0,{{q:q0()}}):null,b=rdsAt(E,Pt.bay),o={{x:0,y:0,z:0}};qRot(E.q,Pt.bayDir[0],Pt.bayDir[1],Pt.bayDir[2],o);
        const p=W.player;p.x=w.x+w.nx*90;p.y=w.y+w.ny*90+12;p.z=w.z+w.nz*90;qLook(-w.nx,-w.ny,-w.nz,0,1,0,p.q);p.vx=p.vy=p.vz=0;
        return JSON.stringify({{m,n:B.length,sty:B[0]&&B[0].sty,w:B[0]&&+(B[0].w*2).toFixed(1),host:bayHosts().includes(E),at:w?+Math.hypot(w.x-b.x,w.y-b.y,w.z-b.z).toFixed(2):-1,out:w?+(w.nx*o.x+w.ny*o.y+w.nz*o.z).toFixed(3):0}})}})()"""))
      check(f'{st}: one bay at the tower\'s launch bay (Halcyon\'s moved clear of the lens), facing out, in its style, about 6 m across',r['n']==1 and r['sty']==st and r['host'] and r['at']<2.5 and r['out']>.99 and 4<r['w']<9,r)
      await pg.wait_for_timeout(600)
      r=json.loads(await ev("JSON.stringify({drawn:BAY_L.some(B=>B.E.type==='rds')})"))
      check(f'{st}: drawn in flight',r['drawn'],r)
    r=json.loads(await ev("""(()=>{const E=W.ents.find(e=>e.type==='rds'),D=S.rds[E.m];D.off=S.T+600;worldUpdate(.016);bayHosts();const a=E.bayOff;D.off=0;worldUpdate(.016);bayHosts();return JSON.stringify({off:a,back:!E.bayOff})})()"""))
    check('offline: the bay dims, and lights again when the station is back',r['off'] and r['back'],r)
    check('no errors',not errs,errs[:5])
    print('ALL OK' if not bad else 'FAILED: '+', '.join(bad))
    await b.close()
asyncio.run(main())
