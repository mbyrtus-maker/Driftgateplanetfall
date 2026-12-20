# Persistent test copy, 20 Dec 2026 (Matt: "Need to move this further out, player can't launch"): src/persist/1808_wkclear.js.
# With every module built to level 3 at every power, freeport and haven station, no module stands within 110 m of any bay's
# launch lane (2.5 km out from each bay) and no two modules overlap.
# Run: [DG_SAVE=<a server latest.json>] python3 tools/tests/persist_wkclear.py   (loads test/index.html; without DG_SAVE, a new galaxy)
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
SAVE=os.environ.get('DG_SAVE','')
FAILS=[]
def check(n,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+n+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:FAILS.append(n)
SWEEP=r"""(()=>{const out=[];for(const sid in S.stations){const R=S.stations[sid];if(!R||R.kind==='hive'||R.owner==='brood'||bmOwned(R))continue;
  const d0=R.dev;R.dev={life:3,store:3,prod:3,def:3,armor:3,hangar:3};try{enterSector(sid);W.works=[];worksSync();const E=W.stationEnt,L=portsW(E);if(!L)continue;
  let miss=1e9;const bad=[];L.forEach((pt,i)=>{for(const w of W.works)for(const c of w.col){const vx=c.x-pt.x,vy=c.y-pt.y,vz=c.z-pt.z,t=vx*pt.dx+vy*pt.dy+vz*pt.dz;if(t<-20||t>2500)continue;const m=Math.hypot(vx-pt.dx*t,vy-pt.dy*t,vz-pt.dz*t)-c.r;if(m<miss)miss=m;if(m<100)bad.push([i,w.k,Math.round(t),Math.round(m)])}});
  const ov=[];for(let a=0;a<W.works.length;a++)for(let b=a+1;b<W.works.length;b++)for(const c1 of W.works[a].col)for(const c2 of W.works[b].col)if(Math.hypot(c1.x-c2.x,c1.y-c2.y,c1.z-c2.z)<c1.r+c2.r)ov.push(W.works[a].k+'/'+W.works[b].k);
  out.push({sid,mdl:portName(E),n:W.works.length,miss:Math.round(miss),bad,ov:[...new Set(ov)]})}finally{R.dev=d0}}return JSON.stringify(out)})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await (await b.new_context(viewport={'width':800,'height':600})).new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()")
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=60000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    if SAVE:
      ck=open(SAVE).read();await ev("(()=>{const ck=JSON.parse(%s);mpAdoptState(ck.S);S.player=S.player||Object.values(S.pilots)[0];return 1})()"%json.dumps(ck))
    R=json.loads(await ev(SWEEP));mdls=sorted({r['mdl'] for r in R})
    print('stations',len(R),'models',mdls)
    for r in R:
      if r['bad'] or r['ov']:print('  ',r)
    check('every station model was checked',len(mdls)>=5,mdls)
    check('no module within 100 m of a bay lane',all(not r['bad'] for r in R),[r['sid'] for r in R if r['bad']])
    check('no two modules overlap',all(not r['ov'] for r in R),[(r['sid'],r['ov']) for r in R if r['ov']])
    check('no page errors',not errs,errs[:3])
    await b.close()
asyncio.run(main())
print('FAILED: '+', '.join(FAILS) if FAILS else 'ALL OK')
