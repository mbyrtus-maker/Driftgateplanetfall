# usage: python3 tools/tests/mismusic.py
# Mission music (Matt, 9 Dec 2026): each kind of mission on foot has its own track from music/ (vault hunts, heists, colony wars,
# other stealth runs); it takes over from the space music while you are on the mission and hands back when you leave; the
# boarding clip stays quiet under it; the tracks exist and load.
import asyncio,json,os
from playwright.async_api import async_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(ROOT,'index.html')))
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:600] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  for k in ['vault','heist','colony','stealth']:
    f=os.path.join(ROOT,'music',k+'.mp3');chk(f'music/{k}.mp3 is there',os.path.exists(f) and os.path.getsize(f)>500000)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':1000,'height':700});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};relInit();PLT.noDoor=1;AU.on.music=true;return 1})()")
    r=json.loads(await ev("(()=>{const k0=musKey(),f=M=>{const o=LR;LR={mis:M};const r=musKey();LR=o;return r};return JSON.stringify({k0,hunt:f({hunt:'x',wreck:1}),hs:f({stealth:1,hs:{what:'x'}}),cw:f({cw:{}}),sab:f({stealth:1,sab:{}}),as:f({stealth:1,as:{}}),wreck:f({wreck:1,tgt:{wr:1}})})})()"))
    chk('the track by mission: a hunt ship the vault track, a heist the heist track, a colony war the colony track, sabotage and assassination the stealth track; an ordinary wreck walk keeps the space music',
      r['hunt']=='vault' and r['hs']=='heist' and r['cw']=='colony' and r['sab']=='stealth' and r['as']=='stealth' and r['wreck']==r['k0'] and r['k0'] not in('vault','heist','colony','stealth'),r)
    # aboard a real hunt ship: the vault track is wanted, loads and plays; the boarding clip stays quiet
    r=json.loads(await ev("(()=>{const m=ptJump('hu_vault');return JSON.stringify({m,LR:!!LR,k:musKey()})})()"))
    chk('aboard a hunt ship the vault track is the one wanted',r['LR'] and r['k']=='vault',r)
    await pg.wait_for_timeout(6000)
    r=json.loads(await ev("(()=>{const a=MZ.el.vault;return JSON.stringify({el:!!a,bad:!!MZ.bad.vault,src:a&&a.src.split('/').pop(),dur:a&&a.duration,playing:a&&!a.paused,v:a&&a._v,bd:!!AU.bdMus})})()"))
    chk('it loads and fades in (not the boarding clip)',r['el'] and not r['bad'] and r['src']=='vault.mp3' and (r['dur'] or 0)>60 and r['v']>0 and not r['bd'],r)
    r=json.loads(await ev("(()=>{if(LR)lrUseS(LR.st.find(s=>s.retreat));return JSON.stringify({LR:!!LR,k:musKey()})})()"))
    await pg.wait_for_timeout(5000)
    r2=json.loads(await ev("(()=>{const a=MZ.el.vault;return JSON.stringify({v:a._v,paused:a.paused})})()"))
    chk('out of the ship the space music is wanted again and the vault track fades out',not r['LR'] and r['k']!='vault' and r2['v']<.05,[r,r2])
    # the other three load too
    await ev("(()=>{for(const k of['heist','colony','stealth'])musEl(k);return 1})()")
    await pg.wait_for_timeout(4000)
    r=json.loads(await ev("(()=>JSON.stringify(['heist','colony','stealth'].map(k=>[k,!MZ.bad[k],MZ.el[k].duration])))()"))
    chk('the heist, colony and stealth tracks load',all(x[1] and (x[2] or 0)>60 for x in r),r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
