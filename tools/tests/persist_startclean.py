# The shorter start screen on the galaxy server (Matt, 24 Dec 2026; src/persist/2084_startclean.js): what is gone and what is
# there, each design's bonuses on its card, Join Galaxy joining the server with the freeport and role picked, the same button
# bringing a returning pilot back to the same pilot whatever is picked, and the keys the controls list names doing what it says.
#   CHROME=... python3 tools/tests/persist_startclean.py     (build the persistent copy first; DG_OUT=<folder> saves pictures)
import json,os,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
VIS="(q=>{const e=document.querySelector(q);return!!(e&&e.getClientRects().length)})"
async def body(K):
  check=K.check;url=K.C.url
  ctx=await K.C.context.browser.new_context(viewport={'width':1093,'height':800});pg=await ctx.new_page()
  pg.on('pageerror',lambda e:K.errs.append('start: '+str(e.stack)[:400]))
  G=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
  async def load():
    await pg.goto(re.sub('clipid1','clipid9',url.replace('name=Clie','name=')),timeout=400000,wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=400000);await K.wait(1500)
  async def shot(n):
    if OUT:await pg.screenshot(path=os.path.join(OUT,n+'.png'))
  async def joined():
    for _ in range(240):
      if await G("!!(running&&S&&S.player&&NET.cl&&S.player.pid==='clipid9')"):return True
      await K.wait(500)
    return False
  await load();await shot('start')
  check('Continue, Leaderboard, Playtest and step 5 are gone',not any([await pg.evaluate(VIS+f"('{q}')") for q in('#bContinue','#bLegend','#bPlaytest','.st2h[data-st="ship"]','.shippick','[data-st2="board"]')]))
  t=await pg.evaluate("document.getElementById('start').innerText")
  check('the opening line, no invitation and no old controls line',t.count('Three powers, one alien, a closed economy')==1 and 'been invited' not in t and 'Mouse steers' not in t and 'deep space' not in t,t.replace(chr(10),' ')[:300])
  check('the button says Join Galaxy',await pg.evaluate("document.getElementById('bLaunch').textContent")=='Join Galaxy')
  c=json.loads(await pg.evaluate("JSON.stringify([...document.querySelectorAll('#facs .fac')].map(e=>e.innerText.replace(/\\s+/g,' ')))"))
  check('each card shows its own bonuses',len(c)==3 and len(set(c))==3 and all('%' in x and '▲' in x for x in c) and 'Shields +18%' in c[0],c)
  await pg.click('#stLeg, .st2h[data-st="legend"]');await K.wait(300);check('Legend opens without the leaderboard link','Leaderboard' not in await pg.evaluate("document.getElementById('start').innerText"));await pg.click('.st2h[data-st="legend"]')
  await pg.click('#bLaunch');check('no callsign: it asks for one','callsign' in await pg.evaluate("document.getElementById('ssum').textContent"))
  for w,h in((1366,768),(1920,1080),(800,900),(390,800)):
    await pg.set_viewport_size({'width':w,'height':h});await K.wait(500);await shot(f'start_{w}')
    r=json.loads(await pg.evaluate("(()=>{const b=document.getElementById('bLaunch').getBoundingClientRect(),s=document.querySelector('#start .sbody');return JSON.stringify([b.left,b.right,b.top,b.bottom,innerWidth,innerHeight,s.scrollHeight-s.clientHeight,s.scrollWidth-s.clientWidth])})()"))
    check(f'{w}x{h}: the button is on screen, nothing runs off the side',r[0]>=0 and r[1]<=r[4] and r[3]<=r[5] and r[7]<=1,r)
  await pg.set_viewport_size({'width':1366,'height':768})
  # ---- a new pilot: the ship follows from the freeport and the role
  await pg.fill('#mpName','Nine');await pg.click('[data-port="ew"]');await pg.click('[data-role="hauling"]');await K.wait(300)
  await pg.click('#bLaunch');ok=await joined();a=json.loads(await G("JSON.stringify([S.player.sector,S.player.cls,S.player.faction,S.player.credits])")) if ok else None
  check('Join Galaxy starts a new pilot at the freeport and in the hull picked',a and a[:3]==['ew','courier','varkesh'],a)
  # ---- the controls list is true: Shift, left click, middle click, C, M, F, H
  await G("(undock(),1)");await K.wait(7000);await pg.mouse.move(683,384)
  await G("(window.__f=0,(o=>{fireMissile=function(){window.__f++}})(fireMissile),1)")
  await pg.mouse.click(683,384,button='middle');await K.wait(200);m=await pg.evaluate('window.__f');await pg.keyboard.press('c');await K.wait(200);n=await pg.evaluate('window.__f')
  check('middle click and C each fire the missile weapon',m==1 and n==2,[m,n])
  await pg.mouse.down();await K.wait(150);g=await G('mouse.l');await pg.mouse.up();check('left click holds the guns',g is True)
  await pg.keyboard.down('w');await pg.keyboard.down('Shift');await K.wait(700);b=await G('[!!W.player.thrusting,!!W.player.boosting]');await pg.keyboard.up('Shift');await pg.keyboard.up('w');check('W flies and Shift adds the afterburner',b==[True,True],b)
  for k,i in(('m','map'),('h','help')):
    await pg.keyboard.press(k);await K.wait(400);a1=await pg.evaluate(VIS+f"('#{i}')");await pg.keyboard.press(k);await K.wait(400);check(f'{k.upper()} opens and closes the {i}',a1 and not await pg.evaluate(VIS+f"('#{i}')"))
  await G("(window.__a=0,actPress=function(){window.__a++},1)");await pg.keyboard.press('f');await K.wait(200);check('F interacts',await pg.evaluate('window.__a')==1)
  # ---- the same pilot comes back, whatever is picked
  await K.Hh("(()=>{S.pilots.clipid9.mark9=77;return 1})()");await G("(quitGame(),1)");await K.wait(2500);await load();await pg.fill('#mpName','Nine');await K.wait(300)
  s=await pg.evaluate("document.getElementById('ssum').textContent");check('a returning pilot is told Join Galaxy takes them back','back to your pilot' in s and not await pg.evaluate("document.getElementById('bTrain').classList.contains('fresh')"),s);await shot('start_back')
  await pg.click('[data-port="cw"]');await pg.click('[data-role="mining"]');await pg.click('#bLaunch');ok=await joined()
  r=json.loads(await K.Hh("JSON.stringify([S.pilots.clipid9.mark9,S.pilots.clipid9.cls,Object.values(S.pilots).filter(p=>p.name==='Nine').length])"));check('Join Galaxy brings back the same pilot',ok and r==[77,'courier',1],r)
  await ctx.close()
pkit_run(body)
