# usage: DG_OUT=<folder> python3 tools/tests/helmets.py   (DG_GAME=<file>, DG_CHROME=<chrome binary>, HL_STYLES=a,b optional)
# The helmets pass (9 Dec 2026, 904_helmets.js): every helmet wearer (crew, helmeted pilots, guards in their four
# variants) in each style, close up, before (HELM off) and after, side by side; and a three-quarter view. Prints page errors.
import asyncio,json,os
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
def side(a,b,out,vert=False):
  A=Image.open(a).convert('RGB');B=Image.open(b).convert('RGB');w,h=A.size
  C=Image.new('RGB',(w,h*2+6) if vert else (w*2+6,h));C.paste(A,(0,0));C.paste(B,(0,h+6) if vert else (w+6,0));d=ImageDraw.Draw(C)
  d.text((6,4),'BEFORE',fill=(255,255,255));d.text((6,h+10) if vert else (w+12,4),'AFTER',fill=(255,255,255));C.save(out)
LINE="""(()=>{const H=LR,st=%s,yaw=%s,cl=%s,W=cl?[['crew',0],['pilot',0],['guard',0],['guard',2]]:[['crew',0],['crew',1],['pilot',0],['pilot',2],['guard',0],['guard',1],['guard',2],['guard',3]];
  const D=cl?(window.__HD||1.25):3.0;if(!H._c0)H._c0=[H.x,H.z];const px=H._c0[0],pz=H._c0[1]+D;H.x=px;H.z=pz-D;H.yaw=0;
  H.Pl.npc=W.map(([role,vi],i)=>({x:px-(i-(W.length-1)/2)*(cl?.42:.66),z:pz,y:H.y,yaw:Math.PI+yaw,room:H.room,sp:1,ph:i,fig:{L:iwLivery(st,role,vi,H.Pl.S.acc),act:'still',sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:i*1.7,sit:false}}));
  H.guests=[];H.pitch=-.02;if(H.rm)H.rm.n=0;IW_PPL.tfix=3.1;for(const n of H.Pl.npc)n.fig.an=null;return 1})()"""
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
    await pg.evaluate("for(const e of document.body.querySelectorAll('*'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden'")
    await ev("(()=>{const H=LR;H.yaw=0;H.site&&H.site.def&&(H.site.def.tick=null);LR.bots=[];if(LR.rm){LR.rm.n0=LR.rm.n;LR.rm.n=0}return 1})()")
    CL={t:{'x':0,'y':0,'width':1280,'height':760} for t in('front','quarter','close','closeq')}
    await ev('(window.__HD=%s,1)'%os.environ.get('HL_D','0'))
    for st in os.environ.get('HL_STYLES','company,halcyon,varkesh,ostrova,unbound,freeport').split(','):
      for yaw,tag,cl in((0,'front',0),(.9,'quarter',0),(0,'close',1),(1.1,'closeq',1)):
        for on in(False,True):
          await ev("helmSet(%s)"%('true' if on else 'false'));await ev(LINE%(json.dumps(st),yaw,cl));await pg.wait_for_timeout(600);await ev('(()=>{if(LR.rm)LR.rm.n=0;return 1})()');await pg.wait_for_timeout(250)
          await pg.screenshot(path=os.path.join(OUT,'_%s_%s_%d.png'%(st,tag,on)),clip=CL[tag])
        side(os.path.join(OUT,'_%s_%s_0.png'%(st,tag)),os.path.join(OUT,'_%s_%s_1.png'%(st,tag)),os.path.join(OUT,'helmets_%s_%s.png'%(st,tag)),True)
    await ev("helmSet(true)");print('errors',errs[:6]);await b.close()
asyncio.run(main())
