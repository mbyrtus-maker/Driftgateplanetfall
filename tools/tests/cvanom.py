# A corvette with an Intel Suite sees and scans unknown signals like a scout (Matt, 9 Dec 2026); without the suite it doesn't.
import asyncio,os
from playwright.async_api import async_playwright
G='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);return b.length?'DRIFT '+b:'exact'})()"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c);fails=[]
    def chk(n,ok,i=''):
      print(('ok   ' if ok else 'FAIL ')+n,i);ok or fails.append(n)
    await ev("devCvMe('ostrova',['weapons','troops','payload'])")
    v=await ev("anomSects()[0]")
    await ev(f"(()=>{{undock();exitSector();S.player.sector='{v}';enterSector('{v}');S.anoms={{}};anomSpawn('{v}');return 1}})()");await pg.wait_for_timeout(800)
    await ev("devLedger(()=>{const F=fitOf(S.player);F.u=F.u.map(x=>x==='scanner'?null:x)})")
    print('state',await ev("S.player.cls+' '+JSON.stringify(S.player.cvm)+' scout='+isScoutCls(S.player.cls)+' scan='+(loadOn()&&fitHas(S.player,'scanner'))"))
    chk('no suite: no signals',not await ev("scoutSees(S.player)||targetables().some(t=>t.kind==='anom')"))
    await ev("devCvMe('ostrova',['weapons','intel','payload'])")
    await ev("devLedger(()=>{const F=fitOf(S.player);F.u=F.u.map(x=>x==='scanner'?null:x)})")
    print('state2',await ev("JSON.stringify(S.player.cvm)+' scan='+fitHas(S.player,'scanner')"))
    chk('suite: signal targetable',await ev("targetables().some(t=>t.kind==='anom')"))
    cr0=await ev("S.player.credits")
    await ev("(()=>{const A=anomsIn(W.sid)[0],p=W.player;p.x=A.x+100;p.y=A.y;p.z=A.z;p.vx=p.vy=p.vz=0;return 1})()")
    for i in range(10):
      await ev("(()=>{const A=anomsIn(W.sid)[0],p=W.player;if(A){p.x=A.x+100;p.y=A.y;p.z=A.z;p.vx=p.vy=p.vz=0}for(let k=0;k<10;k++)anomWorld(.1);return 1})()")
    left=await ev("anomsIn(W.sid).length")
    chk('scanned',left==0,'left %s, credits %s -> %s'%(left,cr0,await ev("S.player.credits")))
    print('feed',await ev("FEED.slice(-2).map(f=>f.msg.slice(0,90)).join(' | ')"))
    l=await ev(LED);chk('ledger exact',l=='exact',l);chk('no errors',not errs,errs[:3])
    print('FAILED: '+', '.join(fails) if fails else 'ALL OK');await b.close()
asyncio.run(main())
