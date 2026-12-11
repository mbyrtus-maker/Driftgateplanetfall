# Legend points from achievements, Victories on their own, the Wraith at Legend level 10 and the developer award (Matt, 11 Dec 2026)
import asyncio,os,json
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('DG_CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("localStorage.removeItem(document.title.includes('persistent')?'dgpftest.legend':'dgplanetfall.legend')")
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    ok=True
    def chk(n,c):
      nonlocal ok;print(('PASS ' if c else 'FAIL ')+n);ok=ok and c
    r=json.loads(await ev("""(()=>{const P=S.player,o={};P.credits=1e6;P.rp=RATING.need[8];
      o.max=legAchMax();o.p0=legAchPts(P.px);
      // a deed no longer pays points: the first Depot's legbAward is a no-op
      const d0=(legPeek(P.name)||{}).bp||0;legbAward(P,'depot','test');o.deed=((legPeek(P.name)||{}).bp||0)-d0;
      // one Silver achievement = 2 points; Victor = 0
      pxEarn(P,'anom');o.silver=legAchPts(P.px)-o.p0;const v0=legAchPts(P.px);pxEarn(P,'victor');o.victor=legAchPts(P.px)-v0;
      dockTab='ship';renderDock();o.yard0=!!document.querySelector('#dBody option[value=wraith]');
      dockErr='';dockAction('hull','wraith');o.take0=P.cls;o.need=hullNeed(P,'wraith');
      o.msgs=[];for(let i=0;i<12&&legLvOf(P)<10;i++)o.msgs.push(legDevAch(P,'next',''));o.lv=legLvOf(P);o.pts=legAchPts(P.px);
      dockTab='ship';renderDock();o.yard1=!!document.querySelector('#dBody option[value=wraith]');
      dockErr='';dockAction('hull','wraith');o.take1=P.cls;o.err=dockErr;
      pxPersist(true);o.rec=(legPeek(P.name)||{}).bp;o.unb=unbLegendOK(P.name);
      // a galaxy won for your faction: a Victory, no points
      legGrant(P.name,'halcyon',true,P.cls,null);const R=legPeek(P.name);o.vic=R.vic;o.ptsAfterWin=R.bp;
      o.board=legHtml();o.pilot=pxHtml(P);
      return JSON.stringify(o)})()"""))
    print({k:v for k,v in r.items() if k not in('board','pilot')})
    chk('achievements are worth points (max > 40)',r['max']>40)
    chk('a deed no longer gives Legend points',r['deed']==0)
    chk('a Silver achievement gives 2 points',r['silver']==2)
    chk('Victor gives no points',r['victor']==0)
    chk('no Wraith in the yard below level 10',not r['yard0'] and r['take0']!='wraith')
    chk('the lock names Legend level 10','Legend level 10' in r['need'])
    chk('the cheat reaches Legend level 10',r['lv']==10)
    chk('the Wraith is in the yard at level 10',r['yard1'])
    chk('taking the Wraith works at level 10',r['take1']=='wraith')
    chk('the device record holds the points',r['rec']==r['pts'])
    chk('the Unbound unlock',r['unb'])
    chk('a win is a Victory and adds no points',r['vic']==1 and r['ptsAfterWin']==r['pts'])
    chk('the leaderboard shows Victories','<th>Victories</th>' in r['board'])
    chk('the Pilot page shows Legend level and Victories','Legend level' in r['pilot'] and 'Victories' in r['pilot'])
    await pg.wait_for_timeout(2500)
    w=json.loads(await ev("JSON.stringify({on:!!$('lgWraith')&&!$('lgWraith').hidden,txt:$('lgWraith')?$('lgWraith').textContent:'',seen:!!legPeek(S.player.name).wraithSeen})"))
    chk('the Wraith unlock screen shows once level 10 is reached',w['on'] and 'The Wraith is yours' in w['txt'] and w['seen'])
    if os.environ.get('SHOT'):await pg.screenshot(path=os.environ['SHOT'])
    await pg.keyboard.press('Enter');await pg.wait_for_timeout(1200)
    chk('Enter closes it, and it stays closed',await ev("!$('lgWraith')||$('lgWraith').hidden"))
    await pg.wait_for_timeout(1500);chk('it does not come back',await ev("$('lgWraith').hidden"))
    chk('no page errors',not errs);print(errs[:3])
    await b.close();print('ALL PASS' if ok else 'SOME FAILED')
asyncio.run(main())
