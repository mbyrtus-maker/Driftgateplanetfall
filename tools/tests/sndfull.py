# Sound quality Classic / Full (14 Dec 2026, persistent copy): the low-passes open in Full and close in Classic, a sound in space
# to the right of the screen pans right and a far one is dulled, on-foot sounds pan, the room echo follows walking, music ducks.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
# served over http (the clips in music/sfx2/ are fetched): python3 -m http.server 8765 from the repository root
GAME=os.environ.get('DG_URL','http://127.0.0.1:8765/test/index.html')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':1280,'height':800});errs=[];bad=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    def check(n,ok,d=''):
      print(('ok  ' if ok else 'FAIL'),n,str(d)[:400])
      if not ok:bad.append(n)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("c=>__dg.ev(c)","(nsBlock=function(){return false},1)")  # a solo page for the check (1820_nosolo.js)
    await pg.evaluate("document.getElementById('bLaunch').click()")
    await pg.wait_for_function('__dg.ev("!!(S&&W&&W.player)")',timeout=90000)
    ev=lambda c:pg.evaluate('(c)=>__dg.ev(c)',c)
    await ev("(auInit(),1)");await pg.wait_for_timeout(500)
    r=json.loads(await ev("JSON.stringify({st:AU.ctx.state,tone:!!SNDQ.tone,air:!!SNDQ.air,send:!!SNDQ.send,duck:!!SNDQ.duck,row:!!$('sndQ'),v:$('sndQ').value})"))
    check('audio starts, both global low-passes found, echo and duck in place, Sound quality row shown (Full by default)',r['tone'] and r['air'] and r['send'] and r['duck'] and r['row'] and r['v']=='full',r)
    await ev("($('sndQ').value='full',$('sndQ').dispatchEvent(new Event('change')),1)");await pg.wait_for_timeout(600)
    r=json.loads(await ev("JSON.stringify({f:SNDQ.full,t:Math.round(SNDQ.tone.frequency.value),a:Math.round(SNDQ.air.frequency.value),ls:localStorage.getItem('dgpftest.sndq')})"))
    r2=json.loads(await ev("JSON.stringify((SNDQ.comps||[]).filter(n=>n.ratio.value>=10).map(n=>[+n.attack.value.toFixed(3),+n.knee.value.toFixed(1)]))"))
    check('Full softens the brick-wall limiters (no grit on loud low sounds, Matt: "a little grainy")',len(r2)>=2 and all(a>=.01 and k>=6 for a,k in r2),r2)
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
    await pg.wait_for_function('__dg.ev("SFX2.st===2")',timeout=30000)
    r=json.loads(await ev("JSON.stringify({n:Object.keys(SFX2.b).length,keys:SFX2.keys.length,d:SFX2.b.boomA.duration})"))
    check('the Full clips stream from music/sfx2/ and decode (all of them)',r['n']==r['keys'] and r['d']>1.5,r)
    r=json.loads(await ev("""(()=>{const L=[];const o=sx2;sx2=function(n){const ok=o.apply(this,arguments);L.push([Array.isArray(n)?n[0]:n,ok]);return ok};
      SFX2.last={};SFX.boom(140,1);SFX.hull();SFX.crack(1);CVGN.snd.mbc=-9;cvgnSnd('mbc',1);sx2=o;return JSON.stringify(L)})()"""))
    names=[x[0] for x in r]
    check('a big kill plays a cinematic boom and debris, a hull hit a heavy impact, a station crack thunder, the corvette main battery a crack and boom',
      'boomA' in names and 'deb' in names and 'impH' in names and 'thun' in names and 'crk1' in names and all(x[1] for x in r),r)
    r=json.loads(await ev("""(()=>{const L=[];const o=sx2;sx2=function(n){const ok=o.apply(this,arguments);L.push([Array.isArray(n)?n[0]:n,ok]);return ok};
      SFX2.last={};SFX.kinetic(1);sx2=o;return JSON.stringify(L)})()"""))
    check('your cannon is the built shot, not the old zap (Matt: "pop guns")',r and r[0][0]=='gunP1' and r[0][1],r)
    r=json.loads(await ev("""(()=>{const L=[];const o=sx2;sx2=function(n){const ok=o.apply(this,arguments);L.push([Array.isArray(n)?n[0]:n,ok]);return ok};
      SFX2.last={};SFX.laserNpc(1);SFX.turret(1);SFX.pd(1);CVGN.snd={};cvgnSnd('cannon',1);cvgnSnd('laser',1);sx2=o;return JSON.stringify(L)})()"""))
    nm=[x[0] for x in r]
    check('every gun has a deep clip: AI lasers the deep bolt, turrets and the corvette cannon the heavy cannon, point defence light shots (Matt: "deeper sounds")',
      nm[:1]==['lasD1'] and 'gunH1' in nm and nm.count('gunP1')>=3 and all(x[1] for x in r),r)
    await ev("(W.player.energy=100,keys.ShiftLeft=true,keys.KeyW=true,1)");await pg.wait_for_timeout(700)
    r=json.loads(await ev("JSON.stringify({ab:!!SFX2.ab,body:SFX2.bd?SFX2.bd.g.gain.value:0,g:AU.eng.g.gain.value,ng:AU.eng.ng.gain.value,nf:AU.eng.nf.frequency.value,b:W.player.boosting,d:S.player.docked})"))
    await ev("(keys.ShiftLeft=false,keys.KeyW=false,1)");await pg.wait_for_timeout(900)
    r2=json.loads(await ev("JSON.stringify({ab:!!SFX2.ab})"))
    check('the afterburner is the engine turned up, its wash not opened to a hiss, with a roar heard over the sub, and ends with the burn (Matt: "the normal engine thrusters amped up", "no sound effect", "not thrusting")',
      r['ab'] and r['g']>.085 and r['ng']>.085 and r['nf']<420 and r['body']>.1 and not r2['ab'],[r,r2])
    # a short drop in boosting (energy, a server update) keeps the same burn going, and a quick re-light skips the start-up drop
    await ev("(W.player.energy=100,keys.ShiftLeft=true,keys.KeyW=true,1)");await pg.wait_for_timeout(700)
    r=json.loads(await ev("""(()=>{const a=SFX2.ab;keys.ShiftLeft=false;return JSON.stringify({a:!!a})})()"""))
    await pg.wait_for_timeout(200)
    r2=json.loads(await ev("""(()=>{const L=[];const o=sx2;sx2=function(n){L.push(n);return o.apply(this,arguments)};const a=SFX2.ab;keys.ShiftLeft=true;
      return new Promise(res=>setTimeout(()=>{sx2=o;res(JSON.stringify({same:!!a&&!!SFX2.ab,L}))},300))})()"""))
    await ev("(keys.ShiftLeft=false,1)");await pg.wait_for_timeout(1000)
    r3=json.loads(await ev("""(()=>{const L=[];const o=sx2;sx2=function(n){L.push(n);return o.apply(this,arguments)};keys.ShiftLeft=true;
      return new Promise(res=>setTimeout(()=>{sx2=o;keys.ShiftLeft=false;keys.KeyW=false;res(JSON.stringify({ab:!!SFX2.ab,L}))},300))})()"""))
    check('the afterburner is one steady burn: a short drop keeps it up, a quick re-light skips the start-up (Matt: "less starting and then starting again")',
      r['a'] and r2['same'] and 'sub2' not in r2['L'] and r3['ab'] and 'sub2' not in r3['L'],[r,r2,r3])
    r=json.loads(await ev("(SFX.boom(140,1),JSON.stringify({d:SNDQ.duck.gain.value}))"));await pg.wait_for_timeout(300)
    r2=json.loads(await ev("JSON.stringify({d:SNDQ.duck.gain.value})"))
    check('music dips under a big explosion',r2['d']<.8,[r,r2])
    await ev("($('sndQ').value='classic',$('sndQ').dispatchEvent(new Event('change')),1)");await pg.wait_for_timeout(600)
    r=json.loads(await ev("(SNDQ.last=null,SFX.kinetic(vAt({x:cam.x+500,y:cam.y,z:cam.z})),JSON.stringify({t:Math.round(SNDQ.tone.frequency.value),a:Math.round(SNDQ.air.frequency.value),last:SNDQ.last,d:SNDQ.duck.gain.value}))"))
    r2=json.loads(await ev("(()=>{let n=0;const o=sx2;sx2=function(){n++;return o.apply(this,arguments)};SFX2.last={};SFX.boom(140,1);SFX.hull();sx2=o;return JSON.stringify({n,on:sx2On()})})()"))
    check('on Classic the new clips are silent',r2['on'] is False,r2)
    check('Classic is the old mix: 1,350 and 4,800 Hz, nothing panned, no ducking',r['t']==1350 and r['a']==4800 and r['last'] is None,r)
    check('no page errors',not errs,errs[:3])
    await b.close()
    print('ALL OK' if not bad else 'FAILED: '+', '.join(bad));sys.exit(1 if bad else 0)
asyncio.run(main())
