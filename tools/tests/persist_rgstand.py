# Persistent test copy, 12 Dec 2026 (Matt: "Why am I hostile..."): src/persist/1250_rgstand.js and 1253_influence.js. Agreements
# are paid in Influence, not standing, and the boards of relations show a declared faction's real band, its agreements and why.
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
      r=await ev("(()=>{const ck=JSON.parse(%s);mpAdoptState(ck.S);const P=Object.values(S.pilots).find(Q=>Q&&Q.decl);window._P=P;return P?P.decl.name:'none'})()"%json.dumps(ck))
    else:
      r=await ev("(()=>{const P=S.player;P.decl={name:'Test Free Company',T:S.T};fsInit(P);P.decl.stand.halcyon=-10.5;P.deals=[{f:'halcyon',k:'tpact',x:null,until:S.T+900}];window._P=P;return P.decl.name})()")
    print('faction',r)
    # an older save: Influence starts at 25 and the standing agreements in force had cost comes back, up to 0
    o=json.loads(await ev("""(()=>{const P=_P,h0=standOf('halcyon',P),v0=standOf('varkesh',P);const i=infOf(P);return JSON.stringify({h0,v0,i,h:standOf('halcyon',P),v:standOf('varkesh',P),line:infLine(P)})})()"""))
    print(o)
    check('Influence starts at 25',abs(o['i']-25)<1e-9,o['i'])
    check('standing the trade pacts cost is given back, up to 0, then +5 for each pact',abs(o['h']-5)<1e-6 and abs(o['v']-5)<1e-6,o)
    # the board: the real band, the pact as a tag, the reason on hover (Halcyon put back below -10 for the check)
    t=json.loads(await ev("""(()=>{const P=_P,g='pf:'+pkeyOf(P);P.decl.stand.halcyon=-10.5;const tb=relTbl(relSides(),'<span class="mass">'),gr=relGrid(relSides()),al=alDetail(P,'halcyon');
      return JSON.stringify({tb,gr,al,c:rgsCell(g,'halcyon')})})()"""))
    c=t['c'];print('cell',c['lab'],'|',c['tags']);print(c['tip'])
    check('the board names the real band, not Hostile',c['lab'].startswith('Unwelcome') and 'Hostile' not in c['lab'],c['lab'])
    check('the trade pact shows as a tag',c['tags']=='trade pact',c['tags'])
    check('the tooltip says what Unwelcome costs and what moved it','no jobs' in c['tip'] and 'Influence now' in c['tip'],c['tip'][:300])
    check('Home/Allegiance table carries the cell and tooltip',c['lab'] in t['tb'] and 'title="' in t['tb'])
    check('Company grid carries the cell and tooltip',c['lab'] in t['gr'] and 'title="' in t['gr'])
    check("a power's Relations list carries it",c['lab'] in t['al'])
    # an audience: a granted trade pact costs 15 Influence and no standing
    OPEN="""const P=_P,f='ostrova';P.deals=(P.deals||[]).filter(d=>d.f!==f);P.aud=P.aud||{};P.aud[f]={stage:'here',sid:P.sector,cd:{},T:S.T,until:S.T+60};P.docked='station';P.decl.stand[f]=20;const lo=leaderOf(f),tr=lo.traits;lo.traits=['Industrious'];const r0=Math.random;Math.random=()=>0;"""
    a=json.loads(await ev("(()=>{"+OPEN+"""P.decl.inf=40;let m;try{m=audAsk(P,f,'tpact')}finally{Math.random=r0;lo.traits=tr}const h=audHtml(dockCtx?{}:{},P);return JSON.stringify({m,st:standOf(f,P),inf:P.decl.inf,deal:!!audDeal(P,f,'tpact')})})()"""))
    print(a)
    check('a granted trade pact costs 15 Influence',a['m'].startswith('✓') and abs(a['inf']-25)<1e-9 and a['deal'] and '−15 Influence, +5 standing with Ostrova.' in a['m'],a)
    check('and raises standing by 5',abs(a['st']-25)<1e-9,a['st'])
    a=json.loads(await ev("(()=>{"+OPEN+"""P.decl.inf=10;let m;try{m=audAsk(P,f,'tpact')}finally{Math.random=r0;lo.traits=tr}return JSON.stringify({m,inf:P.decl.inf,deal:!!audDeal(P,f,'tpact')})})()"""))
    check('not enough Influence: refused, nothing spent',not a['deal'] and a['inf']==10 and 'takes 15 Influence' in a['m'],a)
    # the audience screen: costs in Influence, unaffordable requests greyed out
    h=await ev("""(()=>{const P=_P,f='ostrova',s0=P.sector,d0=P.docked;P.sector=Object.values(S.stations).find(R=>R&&R.owner===f).sid;P.docked='station';P.aud[f]={stage:'here',sid:P.sector,cd:{},T:S.T,until:S.T+60};P.decl.inf=12;try{return audHtml({},P)}catch(e){return 'ERR '+e.message}finally{P.sector=s0;P.docked=d0}})()""")
    check('audience screen shows Influence costs and what you hold','−15 Influence' in h and 'Influence <b' in h and 'standing ·' not in h,h[:400])
    check('a request you cannot afford is greyed out','disabled data-act="audask" data-arg="ostrova:tpact' in h,'')
    # regeneration from Stations, colonies and money
    r=json.loads(await ev("""(()=>{const P=_P;P.decl.inf=0;const R=infRate(P);standDrift(60);return JSON.stringify({rate:R.rate,parts:R.parts,inf:P.decl.inf,cap:infCap(P)})})()"""))
    print(r)
    check('Influence regenerates at its rate (Station, colony, money)',r['rate']>0.25 and abs(r['inf']-r['rate'])<1e-6,r)
    # the stand-in keeps 20 spare
    s2=json.loads(await ev("(()=>{"+OPEN+"""P.regent=P.regent||{name:'Sela Wyn',traits:['Industrious'],reserve:.5,auto:1};P.asleep=P.asleep||{by:'fly',T0:S.T,log:[],ask:{},hurt:{},next:{d:0,e:0}};P.asleep.ask={};P.rgCd={};delete P.aud[f];
      P.decl.inf=30;let m1,m2;try{m1=rgAsk(P,f,'tpact');P.asleep.ask={};P.decl.inf=40;m2=rgAsk(P,f,'tpact')}finally{Math.random=r0;lo.traits=tr}return JSON.stringify({m1,m2,inf:P.decl.inf,st:standOf(f,P),why:(P.decl.why||{})[f]})})()"""))
    print(s2)
    check('the stand-in keeps 20 Influence spare (no pact at 30)',s2['m1']=='',s2)
    check('at 40 it buys one, paying Influence and gaining standing',s2['m2'].startswith('✓') and abs(s2['inf']-25)<1e-9 and abs(s2['st']-25)<1e-9 and s2['why'][-1]['who']=='Sela Wyn',s2)
    al=await ev("(()=>{const s0=S.player;S.player=_P;try{return allegianceHtml(_P)}catch(e){return 'ERR '+e.message}finally{S.player=s0}})()")
    check('the Allegiance tab shows Influence and how it is earned','Influence <b' in al and 'paid in Influence' in al,al[:200] if 'ERR' in al else '')
    check('no page errors',not errs,errs[:3])
    await b.close()
  print('FAILED: '+', '.join(FAILS) if FAILS else 'ALL PASSED')
asyncio.run(main())
