# usage: python3 tools/tests/wpntype.py   (DG_OUT=<folder> keeps screenshots; DG_GAME=<file> tests another build)
# Tests the persistent test copy, test/index.html (src/persist/1058_wpntype.js; build with tools/build.py --persist).
# Trade → Market → Parts → Weapons has a weapon-type filter (Matt, 12 Dec 2026): a type row shows the types on sale, no All button,
# a click shows only that type, a second click turns it off, another category clears it; the window keeps its height; ledger exact.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
ST="""(()=>{const B=document.getElementById('dBody'),q=s=>[...B.querySelectorAll(s)];const d=document.querySelector('#dock>.console');
  return JSON.stringify({types:q('.wptrow .obox').map(b=>[b.dataset.arg,b.classList.contains('on')]),tiles:q('.mkt').map(b=>b.dataset.arg),
    wt:q('.mkt').map(b=>wptOf(b.dataset.arg)||'other'),all:q('.wptrow .obox').some(b=>/^All/i.test(b.textContent)),h:d?Math.round(d.getBoundingClientRect().height):0,sel:mkSel,f:mkFilter})})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(name):
      if OUT:await pg.wait_for_timeout(600);await pg.screenshot(path=os.path.join(OUT,name))
    # the starting dock (a freeport, whose market stocks most weapon types)
    await ev("(()=>{mkView='tiles';dockTab='market';renderDock();return 1})()")
    await pg.wait_for_timeout(800)
    await ev("(()=>{mkView='tiles';dockClick('mkf','parts');dockClick('mkf','p_wpn');return 1})()");await pg.wait_for_timeout(400)
    s0=json.loads(await ev(ST));print('  all:',s0['types'],len(s0['tiles']),'tiles, height',s0['h'],flush=True)
    chk('a type row under Weapons, nothing picked, no All button',len(s0['types'])>1 and not any(o for _,o in s0['types']) and not s0['all'],s0['types'])
    chk('nothing picked shows every weapon part',set(s0['wt'])=={t for t,_ in s0['types']})
    await shot('wpntype_all.png')
    # each type in turn
    for t,_ in s0['types']:
      await ev("(()=>{dockClick('mkwt',%s);return 1})()"%json.dumps(t));await pg.wait_for_timeout(250)
      s=json.loads(await ev(ST))
      chk('type %s: only its parts, picked, the tile picked is one of them, window height kept'%t,s['wt'] and set(s['wt'])=={t} and [x for x,o in s['types'] if o]==[t] and (s['sel'] in s['tiles']) and abs(s['h']-s0['h'])<=2,{'wt':sorted(set(s['wt'])),'sel':s['sel'],'h':s['h']})
      if t=='laser':await shot('wpntype_lasers.png')
    # a second click turns it off (the game runs: stock can change, so every type on show is checked against the row)
    last=s0['types'][-1][0]
    await ev("(()=>{dockClick('mkwt',%s);return 1})()"%json.dumps(last));await pg.wait_for_timeout(250);s=json.loads(await ev(ST))
    chk('clicking the picked type again shows every weapon part',set(s['wt'])=={t for t,_ in s['types']} and not any(o for _,o in s['types']),s)
    # another category clears it
    await ev("(()=>{dockClick('mkwt',%s);dockClick('mkf','p_shield');dockClick('mkf','p_wpn');return 1})()"%json.dumps(s0['types'][0][0]));await pg.wait_for_timeout(250);s=json.loads(await ev(ST))
    chk('another category clears the type',set(s['wt'])=={t for t,_ in s['types']} and not any(o for _,o in s['types']))
    # the window keeps its height on another, shorter category
    await ev("(()=>{dockClick('mkf','ore');return 1})()");await pg.wait_for_timeout(250);s=json.loads(await ev(ST))
    chk('the market window keeps its height on another category',abs(s['h']-s0['h'])<=2,(s['h'],s0['h']))
    # buying through the filter still works and the ledger stays exact
    await ev("(()=>{dockClick('mkf','p_wpn');dockClick('mkwt',%s);S.player.credits+=0;return 1})()"%json.dumps(s0['types'][0][0]))
    r=await ev("(()=>{const P=S.player,k=mkSel,n0=P.cargo[k]||0;P.credits=Math.max(P.credits,0);dockAction('buy',k+':1');return (P.cargo[k]||0)-n0})()")
    chk('buying a filtered part works',r==1,r)
    chk('ledger exact',(await ev(LED))=='exact')
    chk('no page errors',not errs,errs[:3])
    await b.close()
  print('PASS' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
