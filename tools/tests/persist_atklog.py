# Persistent test copy, 13 Dec 2026 (Matt: "Varkesh moved in and destroyed it and opened fire on my station. Can you tell me why or
# point me to where I can see a log that shows why?"): src/persist/1340_atklog.js. Who fired first between a pilot's things and a
# power is written to the feed, the news (declared factions), the stand-in's report and the Allegiance tab, with why; the standing
# hover names the ships; the stand-in no longer presses claims.
# Run: python3 tools/tests/persist_atklog.py   (loads test/index.html; DG_CHROME for a Chromium path)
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
    r=json.loads(await ev("""(()=>{const P=S.player;undock&&P.docked&&undock();P.decl={name:'Test Free Company',T:S.T};fsInit(P);P.decl.stand.varkesh=-3;P.decl.stand.halcyon=0;
      const me=W.player,v=makeNPC('patrol','varkesh','striker',1,{},null);v.x=me.x+300;v.y=me.y;v.z=me.z;W.ents.push(v);const h=makeNPC('patrol','halcyon','striker',1,{},null);h.x=me.x-300;h.y=me.y;h.z=me.z;W.ents.push(h);window._v=v;window._h=h;
      const n0=(S.newsLog||[]).length;
      damageShip(v,4,'player',{src:me,kind:'gun'});damageShip(v,4,'player',{src:me,kind:'gun'});
      damageShip(me,3,'halcyon',{src:h,kind:'gun'});
      const L=P.atkLog||[];return JSON.stringify({L,news:(S.newsLog||[]).slice(n0).map(x=>x.who+': '+x.msg),feed:FEED.slice(-6).map(x=>x.msg),why:(P.decl.why||{}).varkesh||[]})})()"""))
    for x in r['L']:print('  log:',x)
    for x in r['news']:print('  news:',x)
    L=r['L']
    check('you fired first on Varkesh: one entry for the exchange',len([x for x in L if x['f']=='varkesh'])==1 and L[0]['first']=='you' and 'Medium Fighter' in L[0]['on'] and L[0]['st']==-3,L[:1])
    check('Halcyon fired first on you: entry says why (no standing reason: crossfire)',any(x['f']=='halcyon' and x['first']=='them' and 'nothing in your standing' in x['why'] for x in L),L)
    check('the news carries both, naming the faction',len(r['news'])==2 and all('Test Free Company' in x for x in r['news']),r['news'])
    check('the ship log carries it',any('fired first' in m for m in r['feed']),r['feed'][-3:])
    # a hostile standing gives that as the reason
    r2=json.loads(await ev("""(()=>{const P=S.player;P.decl.stand.ostrova=-70;const me=W.player,o=makeNPC('patrol','ostrova','striker',1,{},null);o.x=me.x;o.y=me.y+300;o.z=me.z;W.ents.push(o);damageShip(me,3,'ostrova',{src:o,kind:'gun'});return JSON.stringify(P.atkLog.slice(-1)[0])})()"""))
    check('Hostile standing is named as the reason',r2['first']=='them' and 'Hostile' in r2['why'],r2)
    # standing hover names the ships (third hit after the forgiven two)
    r3=json.loads(await ev("""(()=>{const P=S.player,me=W.player;W.t+=2;S.T+=2;damageShip(_v,30,'player',{src:me,kind:'gun'});W.t+=2;S.T+=2;damageShip(_v,30,'player',{src:me,kind:'gun'});W.t+=2;S.T+=2;damageShip(_v,30,'player',{src:me,kind:'gun'});return JSON.stringify((P.decl.why||{}).varkesh||[])})()"""))
    check('the standing hover names which ship hit which',any('you attacked its ship:' in x['why'] and 'Medium Fighter' in x['why'] for x in r3),r3[-2:])
    al=await ev("allegianceHtml(S.player)")
    check('Allegiance tab lists the exchanges','Fire exchanged with the powers' in al and 'They fired first' in al and 'You fired first' in al)
    # the stand-in no longer presses claims
    r4=json.loads(await ev("""(()=>{const P=S.player;P.decl.stand.varkesh=-3;P.asleep={by:'fly',T0:S.T-99999,log:[],ask:{},hurt:{},next:{d:0,e:0},rival:'varkesh'};P.aggro={};const s0=standOf('varkesh',P),r=rgPress(P);return JSON.stringify({r,s0,s1:standOf('varkesh',P)})})()"""))
    check('the stand-in does not press claims (no standing change, no target)',r4['r'] is None and r4['s0']==r4['s1'],r4)
    check('no page errors',not errs,errs[:3])
    await b.close()
  print('FAILED: '+', '.join(FAILS) if FAILS else 'ALL PASSED')
asyncio.run(main())
