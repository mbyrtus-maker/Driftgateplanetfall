# usage: DG_OUT=<folder> python3 tools/tests/barchat.py   (DG_GAME=<file, default test/index.html>, DG_CHROME=<chrome> optional)
# Seated people talk only to someone (11 Dec 2026, src/persist/984_barchat.js, BXC): before (BXC.off) and after, four solo
# drinkers between sips and mid-sip (helmets off to drink), and a pair facing each other (one talks, one listens) beside a
# solo drinker. Checks the pair finding (bxPairs) and prints page errors.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
def side(parts,out,crop=None):
  I=[Image.open(a).convert('RGB') for a,_ in parts]
  if crop:I=[i.crop(crop) for i in I]
  w,h=I[0].size;n=len(I);C=Image.new('RGB',(w,h*n+6*(n-1)));d=ImageDraw.Draw(C)
  for i,(im,(_,lab)) in enumerate(zip(I,parts)):
    y=i*(h+6);C.paste(im,(0,y));d.rectangle((4,y+2,12+7*len(lab),y+18),fill=(0,0,0));d.text((8,y+4),lab,fill=(255,255,255))
  C.save(out)

DRINK=[['civ','civ',0,'drink','bar'],['halcyon','pilot',0,'drink','bar'],['varkesh','crew',2,'drink','bar'],['unbound','guard',3,'drink','bar']]
LINE="""(()=>{const H=LR,W0=%s,D=%s,pit=%s;
  if(!H._c0)H._c0=[H.x,H.z];const px=H._c0[0],pz=H._c0[1]+D;H.x=px;H.z=pz-D;H.yaw=%s;
  H.Pl.npc=W0.map(([st,role,vi,act,dx,dz,yw],i)=>{const L=iwLivery(st,role,vi,[.3,.7,1]);if(typeof suTrade==='function')L.trade=suTrade(role,'bar',vi);
    return{x:px+dx,z:pz+dz,y:H.y,yaw:yw,room:H.room,sp:1,ph:0,sit:1,fig:{L,act,sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:0,sit:1}}});
  H.guests=[];H.pitch=pit;if(H.rm)H.rm.n=0;IW_PPL.tfix=%s;for(const n of H.Pl.npc)n.fig.an=null;return 1})()"""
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
    await pg.wait_for_function('__dg.ev("WKP.ready")',timeout=60000)
    PI=3.14159265
    solo=[[a[0],a[1],a[2],a[3],(1.5-i)*.9,0,PI] for i,a in enumerate(DRINK)]
    pair=[['halcyon','crew',1,'drink',-1.0,0,PI/2],['varkesh','civ',0,'drink',.9,0,-PI/2],['unbound','pilot',2,'drink',2.4,.4,PI]]
    # the pair's finding
    await ev(LINE%(json.dumps(pair),2.6,-.2,0,1))
    ok=await ev("(()=>{const M=bxPairs(LR,123),N=LR.Pl.npc;return JSON.stringify([!!M.get(N[0])&&M.get(N[0])[0]===N[1],!!M.get(N[1])&&M.get(N[1])[0]===N[0],!M.get(N[2])])})()")
    print('pairs (A with B, B with A, solo alone):',ok)
    if ok!='[true,true,true]':errs.append('pairing wrong '+ok)
    async def shot(path,args):
      best=None
      for k in range(3):
        if k:await pg.wait_for_timeout(2000)
        await ev(LINE%args);await pg.wait_for_timeout(600);await ev(LINE%args);await pg.wait_for_timeout(350);await pg.screenshot(path=path[:-4]+'_try.png')
        px=Image.open(path[:-4]+'_try.png').convert('L').crop((0,0,1280,60)).tobytes();v=sum(px)/len(px)
        if best is None or v<best:best=v;os.replace(path[:-4]+'_try.png',path)
      if os.path.exists(path[:-4]+'_try.png'):os.remove(path[:-4]+'_try.png')
    # turn 0 (t in [0, 5.2)): with ph 0 the pair's first speaker talks; t 1.3 is a sip's peak, t 4.5 between sips
    sets=[('solo_rest',solo,2.3,-.25,0,4.5),('solo_sip',solo,2.3,-.25,0,1.3),('pair',pair,2.9,-.2,0,4.5)]
    for tag,W0,D,pit,yaw,tf in sets:
      for off in('true','false'):
        await ev("(BXC.off=%s,1)"%off);await shot(os.path.join(OUT,'_bc_%s_%s.png'%(tag,off)),(json.dumps(W0),D,pit,yaw,tf))
      side([(os.path.join(OUT,'_bc_%s_true.png'%tag),'BEFORE'),(os.path.join(OUT,'_bc_%s_false.png'%tag),'AFTER')],os.path.join(OUT,'barchat_%s.png'%tag),(100,140,1180,760))
    for f in os.listdir(OUT):
      if f.startswith('_bc_'):os.remove(os.path.join(OUT,f))
    print('errors',errs[:6]);print('ALL OK' if not errs else 'FAILED');await b.close()
asyncio.run(main())
