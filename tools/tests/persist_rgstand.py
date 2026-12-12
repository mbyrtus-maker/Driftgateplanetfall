# Persistent test copy, 12 Dec 2026 (Matt: "Why am I hostile..."): src/persist/1181_rgstand.js. The stand-in no longer spends
# standing it doesn't have, and the boards of relations show a declared faction's real band, its agreements and why.
# Run: DG_SAVE=<a server latest.json with a declared faction> python3 tools/tests/persist_rgstand.py   (loads test/index.html)
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
SAVE=os.environ.get('DG_SAVE','')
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
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=60000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    if SAVE:
      ck=open(SAVE).read()
      r=await ev("(()=>{const ck=JSON.parse(%s);mpAdoptState(ck.S);const P=Object.values(S.pilots).find(Q=>Q&&Q.decl);S.player=P;window._P=P;return P?P.decl.name:'none'})()"%json.dumps(ck))
    else:
      r=await ev("(()=>{const P=S.player;P.decl={name:'Test Free Company',T:S.T};fsInit(P);P.decl.stand.halcyon=-10.5;P.deals=[{f:'halcyon',k:'tpact',x:null,until:S.T+900}];window._P=P;return P.decl.name})()")
    print('faction',r)
    # the board: the real band, the pact as a tag, the reason on hover (Halcyon below -10 with a trade pact)
    t=json.loads(await ev("""(()=>{const P=_P,g='pf:'+pkeyOf(P),v=standOf('halcyon',P);const tb=relTbl(relSides(),'<span class="mass">'),gr=relGrid(relSides()),al=alDetail(P,'halcyon');
      return JSON.stringify({v,tb,gr,al,c:rgsCell(g,'halcyon')})})()"""))
    c=t['c'];print('cell',c['lab'],'|',c['tags']);print(c['tip'])
    check('the board names the real band, not Hostile',c['lab'].startswith('Unwelcome') and 'Hostile' not in c['lab'],c['lab'])
    check('the trade pact shows as a tag',c['tags']=='trade pact',c['tags'])
    check('the tooltip says what Unwelcome costs and that pacts cost standing','no jobs' in c['tip'] and 'trade pact 15' in c['tip'],c['tip'][:200])
    check('Home/Allegiance table carries the cell and tooltip',c['lab'] in t['tb'] and 'title="' in t['tb'])
    check('Company grid carries the cell and tooltip',c['lab'] in t['gr'] and 'title="' in t['gr'],t['gr'][-600:])
    check('a power\'s Relations list carries it',c['lab'] in t['al'])
    # the stand-in: no trade pact below 15 standing; one above it, and the change is remembered with who did it
    s=json.loads(await ev("""(()=>{const P=_P;P.regent=P.regent||{name:'Sela Wyn',traits:['Industrious'],reserve:.5,auto:1};P.asleep=P.asleep||{by:'fly',T0:S.T,log:[],ask:{},hurt:{},next:{d:0,e:0}};P.asleep.ask={};
      P.deals=(P.deals||[]).filter(d=>d.f!=='ostrova');P.decl.stand.ostrova=10;const m1=rgAsk(P,'ostrova','tpact');const s1=standOf('ostrova',P);
      P.decl.stand.ostrova=20;P.asleep.ask={};P.rgCd={};const lo=leaderOf('ostrova');const tr=lo.traits;lo.traits=['Industrious'];const r0=Math.random;Math.random=()=>0;let m2;try{m2=rgAsk(P,'ostrova','tpact')}finally{Math.random=r0;lo.traits=tr}
      return JSON.stringify({m1,s1,m2,s2:standOf('ostrova',P),why:(P.decl.why||{}).ostrova,deal:!!audDeal(P,'ostrova','tpact'),tip:rgsWhy(P,'ostrova')})})()"""))
    print(s['tip'])
    check('at +10 the stand-in does not buy a trade pact (it would leave the faction at -5)',s['m1']=='' and abs(s['s1']-10)<1e-9,s)
    check('at +20 it does, and stays at +5',s['m2'].startswith('✓') and abs(s['s2']-5)<1e-6 and s['deal'],s)
    check('the change is remembered with the stand-in named',s['why'] and s['why'][-1]['who']=='Sela Wyn' and 'trade pact' in s['why'][-1]['why'],s['why'])
    check('no page errors',not errs,errs[:3])
    await b.close()
  print('FAILED: '+', '.join(FAILS) if FAILS else 'ALL PASSED')
asyncio.run(main())
