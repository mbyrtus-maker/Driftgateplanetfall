# usage: DG_OUT=<folder> python3 tools/tests/cupgrip.py   (DG_GAME=<file>, DG_CHROME=<chrome binary> optional)
# A drinker's cup in the hand (11 Dec 2026, 895_walkpeople.js, WKP.cup): seated drinkers of several styles and builds, the
# cup before (WKP.cup.on false: at the wrist) and after (in the closed fingers); on the persistent test copy
# (DG_GAME=test/index.html) before is PCUP.on false (an upright box) and after the round cup turned with the fist (1035_cupgrip.js), from the front, a quarter and the side.
# CUP_PALM=<m> tries another palm offset. Prints page errors.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
def side(parts,out,crop=None):
  I=[Image.open(a).convert('RGB') for a,_ in parts]
  if crop:I=[i.crop(crop) for i in I]
  w,h=I[0].size;n=len(I);C=Image.new('RGB',(w,h*n+6*(n-1)));d=ImageDraw.Draw(C)
  for i,(im,(_,lab)) in enumerate(zip(I,parts)):
    y=i*(h+6);C.paste(im,(0,y));d.rectangle((4,y+2,12+7*len(lab),y+18),fill=(0,0,0));d.text((8,y+4),lab,fill=(255,255,255))
  C.save(out)
# [style, role, vi, act, room]
DRINK=[['civ','civ',0,'drink','bar'],['halcyon','pilot',1,'drink','bar'],['varkesh','crew',2,'drink','bar'],['unbound','guard',3,'drink','bar']]
LINE="""(()=>{const H=LR,yaw=%s,D=%s,sp=%s,W0=%s,pit=%s;
  if(!H._c0)H._c0=[H.x,H.z];const px=H._c0[0],pz=H._c0[1]+D;H.x=px+(window.__ox||0);H.z=pz-D;H.yaw=0;
  H.Pl.npc=W0.map(([st,role,vi,act,room],i)=>{const L=iwLivery(st,role,vi,[.3,.7,1]);if(typeof suTrade==='function')L.trade=suTrade(role,room,vi);
    return{x:px-(i-(W0.length-1)/2)*sp,z:pz,y:H.y,yaw:Math.PI+yaw,room:H.room,sp:1,ph:i,fig:{L,act,sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:i*1.7,sit:act==='drink'}}});
  H.guests=[];H.pitch=pit;if(H.rm)H.rm.n=0;IW_PPL.tfix=%s;for(const n of H.Pl.npc)n.fig.an=null;return 1})()"""
async def main():
  probe=len(sys.argv)>1 and sys.argv[1]=='probe'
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
    if probe:
      await pg.wait_for_function('__dg.ev("WKP.ready")',timeout=60000)
      print(await ev("JSON.stringify(WKP.H.bodies.map(b=>b.W))"));print(errs[:5]);await b.close();return
    async def shot(path,args):
      best=None
      for k in range(3):
        if k:await pg.wait_for_timeout(3000)
        await ev(LINE%args);await pg.wait_for_timeout(600);await ev(LINE%args);await pg.wait_for_timeout(350);await pg.screenshot(path=path[:-4]+'_try.png')
        px=Image.open(path[:-4]+'_try.png').convert('L').crop((0,0,1280,60)).tobytes();v=sum(px)/len(px)
        if best is None or v<best:best=v;os.replace(path[:-4]+'_try.png',path)
      if os.path.exists(path[:-4]+'_try.png'):os.remove(path[:-4]+'_try.png')
    async def setOn(on):await ev("(()=>{if(typeof PCUP==='object')PCUP.on=%s;else WKP.cup.on=%s;if(%s)WKP.cup.palm=%s;return 1})()"%(on,on,json.dumps(bool(os.environ.get('CUP_PALM'))).lower(),os.environ.get('CUP_PALM','0')))
    sets=[('front',0,2.2,.9,DRINK,-.25,1.3,(140,160,1140,760)),('quarter',-.8,2.2,.9,DRINK,-.25,1.3,(140,160,1140,760)),('side',1.4,2.2,.9,DRINK,-.25,1.3,(140,160,1140,760)),('sip',-.8,2.2,.9,DRINK,-.25,2.6,(140,160,1140,760)),
      ('close_rest',-.5,1.1,.9,DRINK[1:2],-.6,5,(390,200,890,600)),('close_sip',-.4,1.2,.9,DRINK[1:2],-.45,1.3,(390,60,890,540)),('close_sip_side',1.3,1.2,.9,DRINK[1:2],-.45,1.3,(390,60,890,540)),('close_sip_level',0,1.2,.9,DRINK[1:2],-.5,1.3,(390,60,890,540)),('close_rest_side',1.2,1.1,.9,DRINK[1:2],-.6,5,(390,200,890,600))]
    only=os.environ.get('ONLY')
    for tag,yaw,D,sp,W0,pit,tf,crop in sets:
      if only and only not in tag:continue
      for on in(['false','true'] if not os.environ.get('AFTER_ONLY') else ['true']):
        await setOn(on);await shot(os.path.join(OUT,'_cg_%s_%s.png'%(tag,on)),(yaw,D,sp,json.dumps(W0),pit,tf))
      if os.environ.get('AFTER_ONLY'):os.replace(os.path.join(OUT,'_cg_%s_true.png'%tag),os.path.join(OUT,'cupgrip_%s.png'%tag));continue
      side([(os.path.join(OUT,'_cg_%s_false.png'%tag),'BEFORE'),(os.path.join(OUT,'_cg_%s_true.png'%tag),'AFTER')],os.path.join(OUT,'cupgrip_%s.png'%tag),crop)
    for f in os.listdir(OUT):
      if f.startswith('_cg_'):os.remove(os.path.join(OUT,f))
    print('errors',errs[:6]);print('ALL OK' if not errs else 'FAILED');await b.close()
asyncio.run(main())
