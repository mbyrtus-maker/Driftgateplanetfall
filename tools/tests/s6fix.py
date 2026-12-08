# usage: python3 tools/tests/s6fix.py
# Step 6 fixes (8 Dec 2026): a stealth run meets only the share of the garrison on watch (S6F.watch); released from a cell you walk
# out with nothing: no run without a weapon of your own (a boarding exercise is not blocked), no armour if you own none.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:500] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};PLT.noDoor=1;return 1})()")
    r=json.loads(await ev("(()=>{ptJump('sab_run');const H=LR;if(!H.bd)H.site.def.tick(H);const n=H.bd.foes.filter(f=>f.k!=='robot').length,G=H.mis.G,full=Math.round(G*BRD.co.size);bdEnd(H,'retreat');return JSON.stringify({n,full})})()"))
    chk('a stealth run meets the guards on watch, a share of the garrison',0<r['n']<=round(r['full']*0.34)+2 and r['n']<r['full'],r)
    r=json.loads(await ev("(()=>{ptCell();const F=bdFoot();const armed=s6Armed();cellRansom(S.player);const R=ptSabPlace();S.player.accIn={sid:R.sid,until:S.T+1800,how:'stand'};const m=sabEnter(R,'relay');const ex=bdExercise('escort');const inEx=!!(LR&&LR.mis&&LR.mis.ex);if(LR)bdEnd(LR,'retreat');return JSON.stringify({armed,m,inEx,w:Object.keys(F.own.w).filter(k=>F.own.w[k])})})()"))
    chk('released with nothing: no weapon, so no run until you buy one; the exercise still runs',not r['armed'] and 'no weapon' in r['m'] and r['inEx'] and r['w']==[],r)
    r=json.loads(await ev("(()=>{const F=bdFoot();F.own.w.pistols=1;F.wpn='pistols';for(const k in F.own.a)delete F.own.a[k];const R=ptSabPlace();ptWalk(R.sid);S.player.cell=null;S.player.accIn={sid:R.sid,until:S.T+1800,how:'stand'};const m=sabEnter(R,'relay');const H=LR;if(H&&!H.bd)H.site.def.tick(H);const a=H&&H.bd?[H.bd.armor,H.bd.armorMax]:null;if(H&&H.bd)bdEnd(H,'retreat');return JSON.stringify({m,a})})()"))
    chk('with a weapon bought again you go in; with no armour of your own you wear none',r['m']=='' and r['a']==[0,0],r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
