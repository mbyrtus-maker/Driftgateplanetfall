# usage: python3 tools/tests/hairlineup.py OUTDIR [style,style,...]   (DG_GAME=<file, default test/index.html>; VIEWS, D, SP, PIT, CROP, NAME, BODY optional)
# Hairstyles (11 Dec 2026, src/persist/1008_hair.js): a line-up of bare-headed people, one style each (a seed found per style
# for the body each slot gets), from the front, a quarter, the back and the side. Prints page errors.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
STY=(sys.argv[2] if len(sys.argv)>2 else 'buzz,crew,part,quiff,spiky,mohawk,under').split(',')
BODY=os.environ.get('BODY','')
VIEWS=os.environ.get('VIEWS','front,quarter,front,back,side').split(',')
LINE="""(()=>{const H=LR,yaw=%s,D=%s,sp=%s,W0=%s,pit=%s,hy=%s;
  if(!H._c0)H._c0=[H.x,H.z];const px=H._c0[0],pz=H._c0[1]+D;H.x=px;H.z=pz-D;H.yaw=0;H.y0=H.y0||H.y;
  H.Pl.npc=W0.map((w,i)=>{const L=iwLivery(w.style||'company','civ',w.vi||0,[.3,.7,1]);L.hs=w.seed;
    return{x:px-(i-(W0.length-1)/2)*sp,z:pz,y:H.y,yaw:Math.PI+yaw,room:H.room,sp:1,ph:i,fig:{L,act:w.act||'idle',sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:i*1.7,sit:false}}});
  H.guests=[];H.pitch=pit;if(H.rm)H.rm.n=0;IW_PPL.tfix=1.3;return 1})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':700});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type in('error','warning') and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    sid=await ev("(()=>{for(const s in S.stations){const R=S.stations[s];if(R&&R.owner==='neutral'&&R.hull>0)return s}return ''})()")
    await ev("(()=>{htLock=function(){};const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');dockClick('depotwalk','');return 1})()"%(json.dumps(sid),json.dumps(sid)));await pg.wait_for_timeout(2500)
    await pg.evaluate("for(const e of document.body.querySelectorAll('*'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden'")
    await ev("(()=>{const H=LR;H.yaw=0;H.site&&H.site.def&&(H.site.def.tick=null);LR.bots=[];if(LR.rm){LR.rm.n0=LR.rm.n;LR.rm.n=0}return 1})()")
    await pg.wait_for_function('__dg.ev("WKP.ready")',timeout=60000)
    # seeds: for person i, the body the line gives them, then a seed whose style is the one wanted
    W0=json.loads(await ev("(()=>{const S=%s,BO=%s,o=[];WKP.gl||wpInit();for(let i=0;i<S.length;i++){const bk=BO!==''?+BO:(prHash('wpb'+''+i+(i*1.7))&1);let seed=0;for(let s=1+i*977;s<4e6;s++){if(hrSpec(s,bk,{style:'company'}).st===S[i]){seed=s;break}}o.push({seed,bk})}return JSON.stringify(o)})()"%(json.dumps(STY),json.dumps(BODY))))
    print('bodies',[w['bk'] for w in W0])
    D=float(os.environ.get('D','2.3'));SP=float(os.environ.get('SP','.6'));PIT=float(os.environ.get('PIT','-.05'))
    sets={k:(v,D,SP,PIT,1.6) for k,v in {'front':0,'quarter':-.75,'back':3.1416,'side':1.5708,'quarterback':2.4}.items()}
    await ev(LINE%(0,D,SP,json.dumps(W0),PIT,1.6));await pg.wait_for_timeout(1500)
    shots=[]
    for v in VIEWS:
      a=sets[v];await ev(LINE%(a[0],a[1],a[2],json.dumps(W0),a[3],a[4]));await pg.wait_for_timeout(900);await ev(LINE%(a[0],a[1],a[2],json.dumps(W0),a[3],a[4]));await pg.wait_for_timeout(500)
      await pg.evaluate("for(const e of document.body.querySelectorAll('*'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden'");f=os.path.join(OUT,'_%s.png'%v);await pg.screenshot(path=f);shots.append((f,v))
    shots=shots[1:]
    I=[Image.open(f).convert('RGB').crop(tuple(int(x) for x in os.environ.get('CROP','0,100,1400,420').split(','))) for f,_ in shots];w,h=I[0].size;C=Image.new('RGB',(w,h*len(I)));d=ImageDraw.Draw(C)
    for i,im in enumerate(I):C.paste(im,(0,i*h));d.text((8,i*h+4),shots[i][1],fill=(255,255,255))
    C.save(os.path.join(OUT,os.environ.get('NAME','lineup_'+'_'.join(STY[:2]))+'.png'))
    print('errors',errs[:6]);await b.close()
asyncio.run(main())
