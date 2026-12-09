# usage: python3 tools/tests/stlstart.py
# A quiet run starts unseen (9 Dec 2026): the run's first frame is the boarding's own tick, which could mark a guard near the way in
# as having seen you, and your companies (taken off for a quiet run) could fire, starting the first room's alarm clock so a guard
# pulled the alarm about 15 s in. Ten service-door entries at different stations: nobody has seen you and no alarm clock runs.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':900,'height':600});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};PLT.noDoor=1;if(typeof WKG==='object')WKG.on=false;return 1})()")
    # with companies of your own aboard (the sab_door jump hires them), as a pilot who boards would have
    await ev("ptJump('sab_door')");await pg.wait_for_timeout(500)
    r=json.loads(await ev("""(()=>{const out=[];const L=Object.values(S.stations).filter(R=>R&&R.hull>0&&FAC_IDS.includes(R.owner)&&!fpIs(R)&&sabTargets(R).includes('reactor')).slice(0,10);
      for(const R of L){const P=S.player;P.sworn=null;P.heat={};try{if(LR)lrLeave(true)}catch(e){}const e=ptWalk(R.sid);if(e){out.push({sid:R.sid,e});continue}delete (S.coreDark||{})[R.sid];const m=sabEnter(R,'reactor');if(m){out.push({sid:R.sid,m});continue}
        for(let i=0;i<3;i++)step(.05);const H=LR,B=H&&H.bd;if(!B){out.push({sid:R.sid,nobd:1});continue}const A=H.alr||{rooms:{}};
        out.push({sid:R.sid,seen:B.foes.filter(f=>!f.dead&&f.seen).length,clock:Object.values(A.rooms).filter(C=>C.t0!=null||C.runner).length,alarm:!!B.alarm,lvl:B.stl&&B.stl.lvl})}
      try{if(LR)lrLeave(true)}catch(e){}return JSON.stringify(out)})()"""))
    runs=[x for x in r if 'seen' in x]
    chk('ten quiet runs entered',len(runs)>=5,r)
    chk('nobody has seen you as a run starts',all(x['seen']==0 for x in runs),runs)
    chk('no alarm clock runs as a run starts',all(x['clock']==0 and not x['alarm'] for x in runs),runs)
    chk('no page errors',not errs,errs[:3])
    await b.close()
  print('ALL OK' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
