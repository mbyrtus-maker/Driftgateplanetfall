# usage: python3 tools/tests/screentiles.py   (DG_OUT=<folder> keeps screenshots; DG_GAME=<file> tests another build)
# Tests the persistent test copy, test/index.html (src/persist/1862_screentiles.js; build with tools/build.py --persist).
# Screens on the walls no longer tear (Matt, 21 Dec 2026: the Depot's company sign "causing screen tearing"). Your own Depot's
# company sign is looked at from the side, close from below and square on; on the overlay (where screens are drawn), with the tiles laid on as two exact triangles each, no tear or seam shows the wall through the
# sign's plain area, and no screen throws.
import asyncio,json,os,sys,math
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
OUT=os.environ.get('DG_OUT')
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
# the sign's empty lower right (below the writing, inside its border) must be covered: every overlay pixel there, on a fine grid
# in the sign's own frame, is checked; a tear or a gap between tiles leaves the overlay clear, so the wall shows through
STEP="""(()=>{const H=LR,s=H.Pl.screens.find(s=>s.room==='office');if(!s)return JSON.stringify({err:'no sign'});
  const cv=octx.canvas,W0=cv.width,H0=cv.height,d=octx.getImageData(0,0,W0,H0).data;let n=0,bad=0,o={};
  for(let u=.52;u<.96;u+=.003)for(let v=.66;v<.92;v+=.003){const q=lrProj(H,s.a[0]+(s.b[0]-s.a[0])*u+(s.c[0]-s.a[0])*v,s.a[1]+(s.b[1]-s.a[1])*u+(s.c[1]-s.a[1])*v,s.a[2]+(s.b[2]-s.a[2])*u+(s.c[2]-s.a[2])*v,o);
    const x=Math.round(q.x*DPR),y=Math.round(q.y*DPR);if(q.behind||x<0||y<0||x>=W0||y>=H0)continue;const i=(y*W0+x)*4;n++;if(d[i+3]<200){bad++;if(bad<6)(o.l=o.l||[]).push([+u.toFixed(3),+v.toFixed(3),d[i],d[i+1],d[i+2],d[i+3]])}}
  const A=lrProj(H,s.a[0],s.a[1],s.a[2],{}),B=lrProj(H,s.b[0],s.b[1],s.b[2],{});return JSON.stringify({n,bad,ex:o.l,w:Math.round(Math.hypot(B.x-A.x,B.y-A.y))})})()"""
async def main():
  errs=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860})
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    # graphics only, drawn the same on a guest's screen: a local game stands in for the server's (the test page's solo block off)
    await pg.evaluate("__dg.ev('nsBlock=function(){return false}')")
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000);await pg.evaluate("__dg.ev('coDefault(S.player)')")
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};return 1})()")
    print('depot',await ev("""(()=>{const P=S.player;if(P.docked)undock();P.rp=5000;const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&canBuildIn(id,'player')&&S.sectors[id].ast.filter(a=>oreTotal(a)>=60&&!a.rift).length>=3);exitSector();P.sector=sid;P.docked=null;enterSector(sid);
      const a=S.sectors[sid].ast.filter(r=>oreTotal(r)>=60&&!r.rift)[0],e=W.player;e.x=a.x+astR(a)+200;e.y=a.y;e.z=a.z;P.cls='bulker';fitOf(P);refreshPlayerStats();devLedger(()=>{P.cargo={frame:3,plate:6,fe:20}});lairBuildB();const L=lairsOf(P)[0];S.T=L.build+1;lairWorldB(.1);lairDock(L);dockAction('mv','fe:in:all');dockAction('depotup');const R=S.stations[P.sector];return JSON.stringify({sid,owner:R&&R.owner,kind:R&&R.kind})})()"""))
    await pg.wait_for_timeout(1500)
    m=await ev("(()=>{try{dockClick('depotwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await pg.wait_for_timeout(2500)
    chk('walk opens',m=='in',m)
    # stand in front of the sign: from the side (yaw off its normal) and close, from below
    for nm,off,side,up in(('side',3.2,2.2,-.4),('close_below',1.9,.9,-.9),('square',3.5,0,0)):
      await ev("""(()=>{const H=LR,s=H.Pl.screens.find(s=>s.room==='office');const cx=(s.b[0]+s.c[0])/2,cy=(s.b[1]+s.c[1])/2,cz=(s.b[2]+s.c[2])/2;
        const ux=s.b[0]-s.a[0],uy=s.b[1]-s.a[1],uz=s.b[2]-s.a[2],vx=s.c[0]-s.a[0],vy=s.c[1]-s.a[1],vz=s.c[2]-s.a[2];let nx=-(uy*vz-uz*vy),nz=-(ux*vy-uy*vx);const l=Math.hypot(nx,nz);nx/=l;nz/=l;const ul=Math.hypot(ux,uz);
        H.x=cx+nx*%f+ux/ul*%f;H.z=cz+nz*%f+uz/ul*%f;const f=lrFloorAt(H.Pl,H.x,H.z,s.c[1]-1);H.room='office';H.y=f&&f.y!=null?f.y:Math.max(0,s.c[1]-1.6);
        const e=lrEye(H,{});H.yaw=Math.atan2(cx-H.x,cz-H.z);H.pitch=Math.atan2(cy-e.y,Math.hypot(cx-H.x,cz-H.z));return JSON.stringify({x:H.x,z:H.z,y:H.y,e,s})})()"""%(off,side,off,side))
      await pg.wait_for_timeout(1500)
      r=json.loads(await ev(STEP))
      if OUT:await pg.screenshot(path=os.path.join(OUT,'sign_%s.png'%nm))
      chk('%s: the sign\'s plain area is whole: no tear or gap shows the wall'%nm,'err' not in r and r['n']>2000 and r['bad']==0,r)
    chk('no page errors',not errs,errs[:3])
    await b.close()
  print('\n%d failed'%len(fails) if fails else '\nall passed');sys.exit(1 if fails else 0)
asyncio.run(main())
