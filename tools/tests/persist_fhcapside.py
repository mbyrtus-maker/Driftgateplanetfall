# Persistent test copy, 13 Dec 2026 (Matt: "Varkesh is attacking my capital ships"): src/persist/1343_fhcapside.js.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
FAILS=[]
def check(n,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+n+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:FAILS.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await (await b.new_context(viewport={'width':1400,'height':860})).new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()")
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player&&W&&W.player)")',timeout=60000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    r=json.loads(await ev("""(()=>{const was=hostile('varkesh','freehold');const sid=W.sid;
      const a=makeEscort('freehold',sid,{},'pidx'),b=makeDestroyer('freehold',sid,{},'pidx');
      const old={id:S.nextId++,side:'freehold',sector:sid,dest:null,cls:'escort',hull:ESC_HULL,shield:1800,load:{},name:'Old',hold:0,aload:0,owner:'pidx'};S.frigates.push(old);const n=fcsFix();
      const th=FAC_IDS.map(f=>capThreats(f).map(x=>x.t.id)).flat();
      return JSON.stringify({was,a:a.side,b:b.side,old:old.side,n,hv:hostile('varkesh',a.side),th:[a.id,b.id,old.id].filter(i=>th.includes(i)),ents:W.ents.filter(e=>e.tok&&[a,b,old].includes(e.tok)).map(e=>e.side)})})()"""))
    print(r)
    check('before: Freehold was an enemy side to every power',r['was']==True)
    check('new escort and destroyer launch on the company side',r['a']=='player' and r['b']=='player',r)
    check('a capital saved on freehold moves to the company side',r['old']=='player' and r['n']==1,r)
    check('Varkesh does not treat them as hostile at standing 0',r['hv']==False and r['th']==[],r)
    check('their ships in the world are on the company side',all(x=='player' for x in r['ents']),r)
    check('no page errors',not errs,errs)
    await b.close()
  print('ALL PASSED' if not FAILS else 'FAILED: '+'; '.join(FAILS))
  raise SystemExit(1 if FAILS else 0)
asyncio.run(main())
