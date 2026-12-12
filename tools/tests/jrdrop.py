# Assignments can be dropped from the journal (Matt, 12 Dec 2026: "you need to be able to drop those jobs too").
# Persistent test copy: python3 tools/tests/jrdrop.py [test/index.html]
import asyncio,os,sys
from playwright.async_api import async_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
G='file://'+os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'test','index.html'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(G+'?name=Tester&playtest=1');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c);fails=[]
    def chk(n,ok,i=''):
      print(('ok   ' if ok else 'FAIL ')+n,i);ok or fails.append(n)
    # two stuck assignments: one under way whose giver is gone, one done and never paid
    await ev("(()=>{const P=S.player;P.asg=[{id:90001,gid:'gone:1',gname:'Vel Arrow',gkind:'stranger',payer:'halcyon',kind:'salvage',sid:P.sector,pay:900,txt:'Strip a wreck',at:'Nowhere',atK:'x',T:S.T,state:'open'},{id:90002,gid:'gone:2',gname:'Ivo Kade',gkind:'contact',payer:'varkesh',kind:'salvage',sid:P.sector,pay:700,txt:'Strip another',at:'Nowhere',atK:'y',T:S.T,state:'done'}];(P.wkRel=P.wkRel||{})['gone:1']={done:2};return 1})()")
    cr0=await ev("S.player.credits")
    # flight: J opens the sheet; each row has a Drop button
    await ev("(()=>{if(S.player.docked)undock();JRN.tab='now';jrToggle(true);return 1})()");await pg.wait_for_timeout(400)
    if os.environ.get('SHOT'):await pg.locator('#jrSheet').screenshot(path=os.environ['SHOT'])
    n=await pg.locator('#jrSheet button[data-act="jrdrop"]').count()
    chk('a Drop button on each live assignment (flight)',n==2,n)
    await pg.locator('#jrSheet button[data-act="jrdrop"][data-arg="90001"]').click();await pg.wait_for_timeout(200)
    t=await pg.locator('#jrSheet button[data-act="jrdrop"][data-arg="90001"]').inner_text()
    st=await ev("S.player.asg.find(a=>a.id===90001).state")
    chk('first click only arms it',st=='open' and 'DROP IT' in t.upper(),f'{st} {t!r}')
    await pg.locator('#jrSheet button[data-act="jrdrop"][data-arg="90001"]').click();await pg.wait_for_timeout(300)
    st=await ev("JSON.stringify([S.player.asg.find(a=>a.id===90001).state,S.player.wkRel['gone:1'].done])")
    chk('second click drops it (failed, a step back in trust)',st=='["failed",1]',st)
    msg=await pg.locator('#jrSheet').inner_text()
    chk('the journal says so','Dropped' in msg)
    n=await pg.locator('#jrSheet button[data-act="jrdrop"]').count()
    chk('its button is gone',n==1,n)
    # docked: Pilot > Journal drops the finished, unpaid one
    await ev("(()=>{jrToggle(false);const sid=Object.keys(S.stations).find(k=>S.stations[k].owner&&tradeOK(S.player,S.stations[k].owner));exitSector();S.player.sector=sid;enterSector(sid);S.player.docked='station';$('dock').hidden=false;dockTab='journal';JRN.tab='now';renderDock();return 1})()");await pg.wait_for_timeout(400)
    btn=pg.locator('#dBody button[data-act="jrdrop"][data-arg="90002"]')
    chk('the dock journal has the Drop button',await btn.count()==1)
    await btn.click();await pg.wait_for_timeout(200);await pg.locator('#dBody button[data-act="jrdrop"][data-arg="90002"]').click();await pg.wait_for_timeout(300)
    st=await ev("S.player.asg.find(a=>a.id===90002).state")
    chk('a done, unpaid job drops too',st=='failed',st)
    chk('no credits moved',await ev("S.player.credits")==cr0)
    # on foot: the walk's journal panel drops a case
    await ev("(()=>{$('dock').hidden=true;htLock=function(){};if(typeof WKG==='object')WKG.on=false;ptJump('case_scene');return 1})()");await pg.wait_for_timeout(1500)
    cid=await ev("(()=>{const a=mysCases(S.player)[0];S.l0=ledger();return a?a.id:null})()")
    await ev("(()=>{lrPanel(null);JRN.tab='now';return 1})()");await pg.keyboard.press('KeyJ');await pg.wait_for_timeout(400)
    sel=f'#lrMenu button[data-lr="jrdrop"][data-arg="{cid}"]'
    chk('on foot the case has a Drop button',cid is not None and await pg.locator(sel).count()==1,cid)
    await pg.locator(sel).click();await pg.wait_for_timeout(200);await pg.locator(sel).click();await pg.wait_for_timeout(300)
    st=await ev(f"(()=>{{const a=S.player.asg.find(a=>a.id=={cid});return a?a.state:'gone'}})()")
    chk('on foot it drops',st=='failed',st)
    led=await ev("(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.l0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.l0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()")
    chk('ledger exact through the drop',led=='exact',led)
    chk('no page errors',not errs,errs[:3])
    await b.close();print('FAILED',fails) if fails else print('all ok')
asyncio.run(main())
