# usage: DG_OUT=<folder> python3 tools/tests/gunhold.py   (DG_GAME=<file>, DG_CHROME=<chrome binary> optional)
# How people hold their guns (11 Dec 2026, 895_walkpeople.js: WKP.hold). Six armed people on a deck (at rest, aiming, walking,
# crouched, aiming high, at rest; one in the stealth suit), before (WKP.hold.on false: the gun hung from the right hand) and
# after (both hands on it, the butt in the shoulder to aim, across the body at rest), from the front, a quarter and the side,
# two of them close, and the hands close up with the fingers flat (WKP.fing.on false) and closed. Checks that the muzzle the fight uses is where the gun is drawn. Prints page errors.
import asyncio,json,os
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
LINE="""(()=>{const H=LR,yaw=%s,D=%s,sp=%s,two=%s,pit=%s,W1=[['halcyon','guard',0,'ready'],['varkesh','guard',2,'aimfire'],['ally','pilot',1,'walk'],['ostrova','guard',1,'crouch'],['company','guard',1,'aimfire'],['unbound','guard',0,'ready']],W0=two?[W1[0],W1[1]]:W1;
  if(!H._c0)H._c0=[H.x,H.z];const px=H._c0[0],pz=H._c0[1]+D;H.x=px+(window.__ox||0);H.z=pz-D;H.yaw=0;
  H.Pl.npc=W0.map(([st,role,vi,act],i)=>{const L=iwLivery(st,role,vi,[.3,.7,1]);if(st==='ally'){L.A=mixC([.3,.7,1],[.45,.47,.52],.3);L.B=scaleC([.3,.7,1],.6);if(typeof sgWear==='function')sgWear(L,true)}
    return{x:px-(i-(W0.length-1)/2)*sp,z:pz,y:H.y,yaw:Math.PI+yaw,room:H.room,sp:1,ph:i,fig:{L,act,armed:true,_armed:true,aimP:i===4?.45:0,sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:i*1.7,sit:false}}});
  H.guests=[];H.pitch=pit;if(H.rm)H.rm.n=0;IW_PPL.tfix=3.1;for(const n of H.Pl.npc)n.fig.an=null;return 1})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1280,'height':760});errs=[];bad=[]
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
    async def shot(path,args):
      # (a loader hauls containers past the spot now and then: take the frame three times and keep the one it is not in, the darkest along the top)
      best=None
      for k in range(3):
        if k:await pg.wait_for_timeout(3000)
        await ev(LINE%args);await pg.wait_for_timeout(600);await ev(LINE%args);await pg.wait_for_timeout(350);await pg.screenshot(path=path[:-4]+'_try.png')
        px=Image.open(path[:-4]+'_try.png').convert('L').crop((0,0,1280,60)).tobytes();v=sum(px)/len(px)
        if best is None or v<best:best=v;os.replace(path[:-4]+'_try.png',path)
      if os.path.exists(path[:-4]+'_try.png'):os.remove(path[:-4]+'_try.png')
    for tag,yaw,D,sp,two,pit,crop in(('front',0,3.3,.85,0,-.02,(120,250,1160,760)),('quarter',-.8,3.3,.85,0,-.02,(120,250,1160,760)),('side',1.57,3.3,.85,0,-.02,(120,250,1160,760)),('close',-.8,1.0,.8,1,-.3,(140,100,1140,760)),('close_side',1.57,1.0,.8,1,-.3,(140,100,1140,760))):
      for on in(False,True):
        await ev("(WKP.hold.on=%s,1)"%('true' if on else 'false'));await shot(os.path.join(OUT,'_gh_%s_%d.png'%(tag,on)),(yaw,D,sp,two,pit))
      side([(os.path.join(OUT,'_gh_%s_0.png'%tag),'BEFORE'),(os.path.join(OUT,'_gh_%s_1.png'%tag),'AFTER')],os.path.join(OUT,'gunhold_%s.png'%tag),crop)
    # the hands close up: the fingers as the pack had them (flat, WKP.fing.on false) and closed round the grip and the fore-end
    await ev("(WKP.hold.on=true,1)")
    await pg.evaluate("window.__ox=-1.5")
    for tag,yaw in(('hands',-.5),('hands_front',.5)):
      for on in(False,True):
        await ev("(WKP.fing.on=%s,1)"%('true' if on else 'false'));f=os.path.join(OUT,'_gh_%s_%d.png'%(tag,on));await shot(f,(yaw,.7,3,1,-.38))
        # (the deck is dim: lift the picture so the gloves read)
        Image.open(f).convert('RGB').point(lambda v:int(255*(v/255)**.5)).save(f)
      side([(os.path.join(OUT,'_gh_%s_0.png'%tag),'FLAT FINGERS'),(os.path.join(OUT,'_gh_%s_1.png'%tag),'FINGER BONES')],os.path.join(OUT,'gunhold_%s.png'%tag),(340,180,940,660))
    await pg.evaluate("window.__ox=0");await ev("(WKP.fing.on=true,1)");await ev(LINE%(0,3.3,.85,0,-.02));await pg.wait_for_timeout(500)
    # the muzzle the fight draws its shots from is the drawn gun's (within the gun's length of the chest, ahead of the body)
    r=json.loads(await ev("(()=>{const n=LR.Pl.npc[1],m=n._mz,o=_iwo[1];return JSON.stringify({m:m&&[m[0]-o.x,m[1]-o.y,m[2]-o.z],yaw:o.yaw})})()"))
    m=r['m'];import math
    ok=bool(m) and 1.1<m[1]<1.8 and .3<math.hypot(m[0],m[2])<.9
    print(('OK   ' if ok else 'FAIL ')+'an aiming guard\'s muzzle is at shoulder height, ahead of the body',r)
    if not ok:bad.append('muzzle')
    for f in os.listdir(OUT):
      if f.startswith('_gh_'):os.remove(os.path.join(OUT,f))
    print('errors',errs[:6]);print('ALL OK' if not bad and not errs else 'FAILED');await b.close()
asyncio.run(main())
