# usage: DG_OUT=<folder> python3 tools/tests/walklook_shots.py   (DG_GAME=<file> for another build)
# The walk look prototype (9 Dec 2026, 892_walklook.js): each scene twice, WKLOOK off (before) and on (after), and a
# side-by-side of the pair. Scenes: a freeport's tavern, concourse and hangar, the same station dressed as each power, and a
# colony street. Prints page errors at the end.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1280,'height':760});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};return 1})()")
    shots=[]
    async def pair(name,pose):
      for on,tag in((False,'before'),(True,'after')):
        await ev("(()=>{wlSet(%s);IW_PPL.tfix=2.2;return 1})()"%('true' if on else 'false'));await ev(pose);await pg.wait_for_timeout(1400)
        await pg.screenshot(path=os.path.join(OUT,'%s_%s.png'%(name,tag)))
      shots.append(name)
    async def station(style):
      sid=await ev("(()=>{for(const s in S.stations){const R=S.stations[s];if(R&&R.owner==='neutral'&&R.hull>0)return s}return ''})()")
      await ev("(()=>{if(LR)lrLeave(true);IW_FORCE=%s;const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');dockClick('depotwalk','');return 1})()"%(json.dumps(style),json.dumps(sid),json.dumps(sid)));await pg.wait_for_timeout(2500)
    await station(None)
    await pair('freeport_tavern',"(()=>{const H=LR,R=H.Pl.rooms.tavern;H.x=R.x1-2.5;H.z=R.z1-2.5;H.y=0;H.yaw=3.55;H.pitch=-.1;H.room='tavern';return 1})()")
    await pair('freeport_concourse',"(()=>{const H=LR,R=H.Pl.rooms.conc;H.x=R.x0+4;H.z=R.z1-4;H.y=0;H.yaw=2.75;H.pitch=-.03;H.room='conc';return 1})()")
    await pair('freeport_hangar',"(()=>{const H=LR;H.x=6;H.z=-14;H.y=0;H.yaw=Math.PI+.4;H.pitch=0;H.room='hangar';return 1})()")
    for st in('halcyon','varkesh','ostrova','unbound'):
      await station(st)
      await pair(st+'_concourse',"(()=>{const H=LR,R=H.Pl.rooms.conc;H.x=R.x0+4;H.z=R.z1-4;H.y=0;H.yaw=2.75;H.pitch=-.03;H.room='conc';return 1})()")
      if st in('varkesh','unbound'):await pair(st+'_tavern',"(()=>{const H=LR,R=H.Pl.rooms.tavern;H.x=R.x1-2.5;H.z=R.z1-2.5;H.y=0;H.yaw=3.55;H.pitch=-.1;H.room='tavern';return 1})()")
    await ev("(()=>{if(LR)lrLeave(true);IW_FORCE=null;return 1})()")
    await ev("(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector='hp';P.docked=null;enterSector('hp');pfToSurf(W.player);const c=coOf('hp');c.stage=3;c.pop=120;c.domes=2;P.stand=P.stand||{};P.stand[c.owner]=30;delete CO_L[c.id];delete CO_K[c.id];coUrbSync(W.sid);coBuild(c);coDockNow(c);dockClick('colwalk','');return 1})()");await pg.wait_for_timeout(3000)
    await pair('colony_street',"(()=>{const H=LR,R=H.Pl.rooms.street;H.x=1.5;H.z=R.z0+20;H.y=0;H.yaw=.05;H.pitch=.03;H.room='street';return 1})()")
    await ev("(()=>{wlSet(false);return 1})()")
    print('errors',errs[:6]);await b.close()
  try:
    from PIL import Image,ImageDraw
    for n in shots:
      A=Image.open(os.path.join(OUT,n+'_before.png'));B=Image.open(os.path.join(OUT,n+'_after.png'));w,h=A.size;C=Image.new('RGB',(w*2+8,h),(0,0,0));C.paste(A,(0,0));C.paste(B,(w+8,0))
      d=ImageDraw.Draw(C);d.rectangle([0,0,90,24],fill=(0,0,0));d.text((8,6),'BEFORE',fill=(255,255,255));d.rectangle([w+8,0,w+90,24],fill=(0,0,0));d.text((w+16,6),'AFTER',fill=(255,255,255));C.save(os.path.join(OUT,'compare_'+n+'.png'))
  except Exception as e:print('no side-by-sides',e)
asyncio.run(main())
