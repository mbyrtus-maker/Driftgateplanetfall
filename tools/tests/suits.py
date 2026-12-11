# usage: DG_OUT=<folder> python3 tools/tests/suits.py   (DG_GAME=<file>, DG_CHROME=<chrome binary> optional)
# Suits that match their helmets, and the box carry (11 Dec 2026, 940_suits.js). A line of helmeted people on a deck (crew in
# their trades, pilots, guards of each power, the Unbound) and two crew carrying crates, before (SUITS.on false, WKP.carry2 off)
# and after, from the front (and, since 11 Dec, bare-headed pilots in flight suits without helmets: SUITS.bare), a quarter, the side and the back, and the carriers close. Prints page errors.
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
LINE_UP=[['halcyon','crew',0,'idle','hangar'],['varkesh','crew',1,'idle','eng'],['company','crew',3,'idle','store'],['freeport','crew',2,'idle','drill'],['ostrova','crew',0,'idle','yard'],
  ['halcyon','pilot',0,'idle','hall'],['varkesh','pilot',2,'idle','hall'],['halcyon','guard',0,'idle','defence'],['varkesh','guard',2,'idle','defence'],['ostrova','guard',1,'idle','defence'],['unbound','crew',0,'idle','yard'],['unbound','guard',1,'idle','defence']]
# bare-headed pilots (odd vi) of each power, the companies and the freeports, a bare-headed Unbound, and a helmeted pilot beside them
BARE=[['halcyon','pilot',1,'idle','hall'],['halcyon','pilot',3,'idle','hall'],['halcyon','pilot',0,'idle','hall'],['varkesh','pilot',1,'idle','hall'],['varkesh','pilot',3,'idle','hall'],['ostrova','pilot',1,'idle','hall'],['ostrova','pilot',3,'idle','hall'],['company','pilot',1,'idle','hall'],['freeport','pilot',3,'idle','hall'],['unbound','pilot',2,'idle','hall']]
CARRY=[['company','crew',0,'carry','hangar'],['halcyon','crew',1,'carry','store'],['varkesh','crew',3,'carry','hangar']]
LINE="""(()=>{const H=LR,yaw=%s,D=%s,sp=%s,W0=%s,pit=%s;
  if(!H._c0)H._c0=[H.x,H.z];const px=H._c0[0],pz=H._c0[1]+D;H.x=px+(window.__ox||0);H.z=pz-D;H.yaw=0;
  H.Pl.npc=W0.map(([st,role,vi,act,room],i)=>{const L=iwLivery(st,role,vi,[.3,.7,1]);if(typeof suTrade==='function')L.trade=suTrade(role,room,vi);
    return{x:px-(i-(W0.length-1)/2)*sp,z:pz,y:H.y,yaw:Math.PI+yaw,room:H.room,sp:1,ph:i,fig:{L,act,sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:i*1.7,sit:false}}});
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
    async def setOn(on,bare=False):
      if bare:await ev("(()=>{SUITS.on=true;SUITS.bare=%s;return 1})()"%on);return
      await ev("(()=>{if(typeof SUITS==='object'){SUITS.on=%s;SUITS.bare=%s}if(WKP.carry2)WKP.carry2.on=%s;return 1})()"%(on,on,on))
    sets=[('front',0,4.6,.62,LINE_UP,-.05,3.1,(0,170,1280,760)),('quarter',-.7,4.6,.62,LINE_UP,-.05,3.1,(0,170,1280,760)),('back',3.14,4.6,.62,LINE_UP,-.05,3.1,(0,170,1280,760)),
      ('carry_quarter',-.7,2.4,1.1,CARRY,-.15,1.3,(140,120,1140,760)),('carry_side',1.45,2.4,1.1,CARRY,-.15,1.3,(140,120,1140,760)),('carry_front',0,2.4,1.1,CARRY,-.15,.4,(140,120,1140,760)),
      ('bare_front',0,3.8,.72,BARE,-.05,3.1,(0,140,1280,760)),('bare_quarter',-.7,3.8,.72,BARE,-.05,3.1,(0,140,1280,760)),('bare_back',3.14,3.8,.72,BARE,-.05,3.1,(0,140,1280,760))]
    only=os.environ.get('ONLY')
    for tag,yaw,D,sp,W0,pit,tf,crop in sets:
      if only and only not in tag:continue
      for on in(['false','true'] if not os.environ.get('AFTER_ONLY') else ['true']):
        await setOn(on,tag.startswith('bare'));await shot(os.path.join(OUT,'_su_%s_%s.png'%(tag,on)),(yaw,D,sp,json.dumps(W0),pit,tf))
      if os.environ.get('AFTER_ONLY'):os.replace(os.path.join(OUT,'_su_%s_true.png'%tag),os.path.join(OUT,'suits_%s.png'%tag));continue
      side([(os.path.join(OUT,'_su_%s_false.png'%tag),'BEFORE'),(os.path.join(OUT,'_su_%s_true.png'%tag),'AFTER')],os.path.join(OUT,'suits_%s.png'%tag),crop)
    for f in os.listdir(OUT):
      if f.startswith('_su_'):os.remove(os.path.join(OUT,f))
    print('errors',errs[:6]);print('ALL OK' if not errs else 'FAILED');await b.close()
asyncio.run(main())
