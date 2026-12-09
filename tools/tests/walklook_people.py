# usage: DG_OUT=<folder> python3 tools/tests/walklook_people.py   (DG_GAME=<file>, DG_CHROME=<chrome binary> optional)
# The walk look's people pass (9 Dec 2026, 892_walklook.js), each shot before (WKLOOK off) and after (on): lineups of
# every role in four styles, a close-up, and three animations as GIFs (a walk on a treadmill, the idle habits of a lineup
# over 16 s, a turn on the spot), each pair side by side. Prints page errors at the end.
import asyncio,json,os
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
def side(a,b,out):
  A=Image.open(a).convert('RGB');B=Image.open(b).convert('RGB');w,h=A.size;C=Image.new('RGB',(w*2+6,h));C.paste(A,(0,0));C.paste(B,(w+6,0));d=ImageDraw.Draw(C);d.text((6,4),'BEFORE',fill=(255,255,255));d.text((w+12,4),'AFTER',fill=(255,255,255));C.save(out);return C
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1280,'height':760});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    sid=await ev("(()=>{for(const s in S.stations){const R=S.stations[s];if(R&&R.owner==='neutral'&&R.hull>0)return s}return ''})()")
    await ev("(()=>{htLock=function(){};const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');dockClick('depotwalk','');return 1})()"%(json.dumps(sid),json.dumps(sid)));await pg.wait_for_timeout(2500)
    await ev("(()=>{const H=LR;H.x=0;H.z=-9.5;H.y=0;H.yaw=0;H.pitch=-.03;H.room='hangar';H.site&&H.site.def&&(H.site.def.tick=null);LR.bots=[];return 1})()")
    WL=lambda on:ev("(()=>{wlSet(%s);for(const n of LR.Pl.npc)if(n.fig)n.fig.an=null;return 1})()"%('true' if on else 'false'))
    clipL={'x':120,'y':250,'width':1040,'height':330}
    pairs=[]
    for st in('company','halcyon','varkesh','ostrova','unbound'):
      for on in(False,True):
        await WL(on);await ev("(()=>{iwLineup(LR,%s,'still');IW_PPL.tfix=3.1;return 1})()"%json.dumps(st));await pg.wait_for_timeout(900)
        await pg.screenshot(path=os.path.join(OUT,'row_%s_%s.png'%(st,'after' if on else 'before')),clip=clipL)
      side(os.path.join(OUT,'row_%s_before.png'%st),os.path.join(OUT,'row_%s_after.png'%st),os.path.join(OUT,'people_row_%s.png'%st))
    # a close-up: four faces and suits
    for on in(False,True):
      await WL(on);await ev("(()=>{const H=LR;iwLineup(H,'halcyon','still');const A=H.Pl.npc.slice(0,2);iwLineup(H,'varkesh','still');const B=[H.Pl.npc[3],H.Pl.npc[7]];iwLineup(H,'freeport','still');const C=[H.Pl.npc[4],H.Pl.npc[5]];H.Pl.npc=A.concat(B,C);H.Pl.npc.forEach((n,i)=>{n.x=H.x-(i-2.5)*.9;n.z=H.z+2.6});H.pitch=-.05;IW_PPL.tfix=3.1;return 1})()");await pg.wait_for_timeout(900)
      await pg.screenshot(path=os.path.join(OUT,'close_%s.png'%('after' if on else 'before')),clip={'x':240,'y':120,'width':800,'height':520})
    side(os.path.join(OUT,'close_before.png'),os.path.join(OUT,'close_after.png'),os.path.join(OUT,'people_closeup.png'))
    await ev("(()=>{LR.pitch=-.03;LR.x=0;LR.z=-9.5;return 1})()")
    async def gif(name,setup,step,n,dt,clip,dur):
      fr={}
      for on in(False,True):
        await WL(on);await ev("(()=>{LR.x=0;LR.z=-9.5;LR.yaw=0;%s;window.__NP=LR.Pl.npc;IW_PPL.tfix=10;return 1})()"%setup);await pg.wait_for_timeout(600);L=[]
        for i in range(n):
          await ev("(()=>{const t=10+%d*%f;IW_PPL.tfix=t;LR.Pl.npc=__NP;LR.guests=[];%s;return 1})()"%(i+1,dt,step%{'i':i+1,'dt':dt}));await pg.wait_for_timeout(110)
          f=os.path.join(OUT,'_f.png');await pg.screenshot(path=f,clip=clip);L.append(Image.open(f).convert('RGB'))
        fr[on]=L
      w,h=fr[False][0].size;out=[]
      for a,b2 in zip(fr[False],fr[True]):
        C=Image.new('RGB',(w*2+6,h));C.paste(a,(0,0));C.paste(b2,(w+6,0));d=ImageDraw.Draw(C);d.text((6,4),'BEFORE',fill=(255,255,255));d.text((w+12,4),'AFTER',fill=(255,255,255));out.append(C.quantize(colors=200))
      out[0].save(os.path.join(OUT,name),save_all=True,append_images=out[1:],duration=dur,loop=0)
    # the walk: three figures cross on a treadmill (they move, the eye moves with them)
    await gif('people_walk.gif',"iwLineup(LR,'company','walk');LR.Pl.npc=LR.Pl.npc.filter((n,i)=>i===0||i===3||i===7).map((n,i)=>{n.x=LR.x+(i-1)*1.5;n.z=LR.z+3.8;n.yaw=Math.PI/2;return n})",
      "for(const n of LR.Pl.npc)n.x+=1.5*%(dt)f;LR.x+=1.5*%(dt)f",36,1/15,{'x':300,'y':200,'width':680,'height':420},66)
    # the idle habits: a lineup over 16 seconds
    await gif('people_idle.gif',"iwLineup(LR,'freeport','idle');LR.Pl.npc.forEach((n,i)=>{n.fig.act=i===1||i===6?'talk':'idle'})","0",64,.25,clipL,125)
    # a turn on the spot
    await gif('people_turn.gif',"iwLineup(LR,'halcyon','idle');LR.Pl.npc=[LR.Pl.npc[1],LR.Pl.npc[7]];LR.Pl.npc.forEach((n,i)=>{n.x=LR.x+(i-.5)*1.6;n.z=LR.z+3.6;n.yaw=Math.PI})",
      "for(const n of LR.Pl.npc)n.yaw+=(%(i)d<16?2.2:0)*%(dt)f",30,1/15,{'x':340,'y':200,'width':600,'height':420},66)
    await ev("(()=>{IW_PPL.tfix=null;wlSet(false);return 1})()")
    print('errors',errs[:6]);await b.close()
asyncio.run(main())
