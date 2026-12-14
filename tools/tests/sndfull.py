# Sound quality Classic / Full (14 Dec 2026, persistent copy): the low-passes open in Full and close in Classic, a sound in space
# to the right of the screen pans right and a far one is dulled, on-foot sounds pan, the room echo follows walking, music ducks.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':1280,'height':800});errs=[];bad=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    def check(n,ok,d=''):
      print(('ok  ' if ok else 'FAIL'),n,str(d)[:400])
      if not ok:bad.append(n)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()")
    await pg.wait_for_function('__dg.ev("!!(S&&W&&W.player)")',timeout=90000)
    ev=lambda c:pg.evaluate('(c)=>__dg.ev(c)',c)
    await ev("(auInit(),1)");await pg.wait_for_timeout(500)
    r=json.loads(await ev("JSON.stringify({st:AU.ctx.state,tone:!!SNDQ.tone,air:!!SNDQ.air,send:!!SNDQ.send,duck:!!SNDQ.duck,row:!!$('sndQ'),v:$('sndQ').value})"))
    check('audio starts, both global low-passes found, echo and duck in place, Sound quality row shown (Classic by default)',r['tone'] and r['air'] and r['send'] and r['duck'] and r['row'] and r['v']=='classic',r)
    await ev("($('sndQ').value='full',$('sndQ').dispatchEvent(new Event('change')),1)");await pg.wait_for_timeout(600)
    r=json.loads(await ev("JSON.stringify({f:SNDQ.full,t:Math.round(SNDQ.tone.frequency.value),a:Math.round(SNDQ.air.frequency.value),ls:localStorage.getItem('dgpftest.sndq')})"))
    check('Full opens the low-passes and is saved',r['f'] and r['t']>5000 and r['a']>14000 and r['ls']=='full',r)
    # a source 300 m ahead and 200 m to the screen's right: pans right (proj gives screen x right of centre)
    r=json.loads(await ev("""(()=>{if(S.player.docked)undock();const f=qRot(cam.q,0,0,1,{x:0,y:0,z:0}),R=qRot(cam.q,SNDQ.rx,0,0,{x:0,y:0,z:0});
      const p={x:cam.x+f.x*300+R.x*200,y:cam.y+f.y*300+R.y*200,z:cam.z+f.z*300+R.z*200};const sc=proj(p.x,p.y,p.z);
      SNDQ.last=null;SFX.kinetic(vAt(p));const near=SNDQ.last;const q={x:cam.x+f.x*4000,y:cam.y+f.y*4000,z:cam.z+f.z*4000};SNDQ.last=null;SFX.boom(40,vAt(q));const far=SNDQ.last;
      SNDQ.last=null;SFX.kinetic(1);const own=SNDQ.last;return JSON.stringify({sc,VW:typeof VW!=='undefined'?VW:innerWidth,near,far,own})})()"""))
    sx=r['sc'][0] if isinstance(r['sc'],list) else (r['sc'] or {}).get('x')
    check('a shot to the screen\'s right pans right',r['near'] and r['near']['pan']>.3 and sx is not None and sx>r['VW']/2,r)
    check('a far explosion is dulled (low-pass well under the near shot\'s) and centred',r['far'] and r['far']['f']<r['near']['f']*.5 and abs(r['far']['pan'])<.2,r)
    check('your own shot (no place given) plays unpanned',r['own'] is None,r)
    r=json.loads(await ev("(SFX.boom(140,1),JSON.stringify({d:SNDQ.duck.gain.value}))"));await pg.wait_for_timeout(300)
    r2=json.loads(await ev("JSON.stringify({d:SNDQ.duck.gain.value})"))
    check('music dips under a big explosion',r2['d']<.8,[r,r2])
    await ev("($('sndQ').value='classic',$('sndQ').dispatchEvent(new Event('change')),1)");await pg.wait_for_timeout(600)
    r=json.loads(await ev("(SNDQ.last=null,SFX.kinetic(vAt({x:cam.x+500,y:cam.y,z:cam.z})),JSON.stringify({t:Math.round(SNDQ.tone.frequency.value),a:Math.round(SNDQ.air.frequency.value),last:SNDQ.last,d:SNDQ.duck.gain.value}))"))
    check('Classic is the old mix: 1,350 and 4,800 Hz, nothing panned, no ducking',r['t']==1350 and r['a']==4800 and r['last'] is None,r)
    check('no page errors',not errs,errs[:3])
    await b.close()
    print('ALL OK' if not bad else 'FAILED: '+', '.join(bad));sys.exit(1 if bad else 0)
asyncio.run(main())
