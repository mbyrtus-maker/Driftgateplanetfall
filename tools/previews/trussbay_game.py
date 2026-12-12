# Driftgate Planetfall: the Truss cluster Station's bays before/after (12 Dec 2026). Usage: python3 tools/previews/trussbay_game.py GAME.html OUTDIR
import asyncio,json,os,sys,math
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(sys.argv[1]);OUT=sys.argv[2];os.makedirs(OUT,exist_ok=True)
VIEWS=[('bare_front',"[]",'front',1100,.18,-.12),('yard_front',"['yard']",'front',1100,.18,-.12),('yard_below',"['yard']",'front',800,.1,-.35),('yard_bay',"['yard']",'bay0',650,0,-.15),('five_three',"['yard','storage','defence','hangar','market']",'front',1500,.6,.15)]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':640,'height':420},device_scale_factor=2)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(4000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.add_style_tag(content='body *{visibility:hidden !important} #gl{visibility:visible !important}')
    await ev("""(()=>{const P=S.player;if(P.docked)undock();const sid='cd' in DEF&&depCan('cd')?'cd':Object.keys(DEF).find(s=>depCan(s)&&DEF[s].kind!=='hive'&&DEF[s].kind!=='den');exitSector();W=null;P.sector=sid;enterSector(sid);
      const R=depMake(P,sid,{x:0,y:0,z:0},{},{});depEnt(R);window.__R=R;R.design=4;R.pst=1;R.bld=[];const SE=W.stationEnt;SE.q={x:0,y:0,z:0,w:1};cam.mode='cockpit';window.__C={x:0,y:0,z:0,cx:0,cy:0,cz:400,fov:40};
      for(const e of W.ents)if(e!==W.player&&e.type==='ship'){e.alive=false}
      updateCamera=function(){const E=W.stationEnt,C=__C,p=W.player;p.x=E.x+4000;p.y=E.y-3000;p.z=E.z+4000;p.vx=p.vy=p.vz=0;
        cam.x=C.cx;cam.y=C.cy;cam.z=C.cz;qLook(C.x-C.cx,C.y-C.cy,C.z-C.cz,0,1,0,cam.q);cam.fov=C.fov;E.shield=0;E.lastHit=-99};return 1})()""")
    for nm,bld,mode,dist,side,up in VIEWS:
      await ev(f"""(()=>{{const R=__R;R.bld={bld};if(R.bld.includes('yard'))S.yards[yardKeyOf(R)]={{sector:R.sid,fort:{{}},pst:R.sid}};const E=W.stationEnt;E._bayK=null;E._mt=0;mdlStationTurrets(E);
        let n,o;if('{mode}'==='bay0'){{const w=bayWorld(E,0,{{q:q0()}});n=[w.nx,w.ny,w.nz];o=[w.x,w.y,w.z]}}else{{n=[0,0,1];o=[E.x,E.y+10,E.z+120]}}
        const r=[n[2],0,-n[0]];let d=[n[0]+r[0]*{side},n[1]+{up},n[2]+r[2]*{side}];const l=Math.hypot(...d);d=d.map(v=>v/l);Object.assign(__C,{{x:o[0],y:o[1],z:o[2],cx:o[0]+d[0]*{dist},cy:o[1]+d[1]*{dist},cz:o[2]+d[2]*{dist},fov:40}});return 1}})()""")
      await pg.wait_for_timeout(700);await pg.locator('#gl').screenshot(path=os.path.join(OUT,nm+'.png'))
    await b.close()
asyncio.run(main())
