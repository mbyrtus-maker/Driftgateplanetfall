# usage: python3 tools/tests/walkmenu.py   (DG_OUT=<folder> keeps screenshots)
# The dock menu and the walk (5 Dec 2026): "Walk around" on the Overview minimises the dock to a small panel top left; Q (the
# real key) brings the full dock menu back; "Walk around" again puts you where you stood; a terminal's screen closed while
# walking leaves you walking; the quick list is on the on-screen button and the kiosks. At a freeport and at a colony.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(n,w=1500):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    await ev("(()=>{htLock=function(){};return 1})()")
    sid=await ev("(()=>{for(const s in S.stations){const R=S.stations[s];if(R&&R.owner==='neutral'&&R.hull>0)return s}return ''})()")
    await ev("(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');return 1})()"%(json.dumps(sid),json.dumps(sid)));await pg.wait_for_timeout(1500)
    await ev("(()=>{dockTab='home';renderDock();return 1})()");await pg.wait_for_timeout(500)
    n=await pg.locator('#dock [data-act="depotwalk"]').count();t=await pg.locator('#dock [data-act="depotwalk"]').first.inner_text() if n else ''
    chk('the dock menu has a "Walk around" button',n==1 and t.strip().lower()=='walk around',t);await shot('1_dock_menu_with_walk_around.png',600)
    await pg.locator('#dock [data-act="depotwalk"]').first.click();await pg.wait_for_timeout(2500)
    r=json.loads(await ev("(()=>{const m=document.getElementById('lrMini');return JSON.stringify({in:!!LR,dock:!$('dock').hidden,mini:!!m&&!m.hidden,txt:m?m.textContent:'',left:m?m.getBoundingClientRect().left:-1,top:m?m.getBoundingClientRect().top:-1})})()"))
    chk('walking: the dock is minimised to a small panel top left with the place\'s name and "Q menu"',r['in'] and not r['dock'] and r['mini'] and 'Q' in r['txt'] and 'menu' in r['txt'] and r['left']<40 and r['top']<40,r);await shot('2_walking_minimised_panel.png',2000)
    await ev("(()=>{const H=LR,R=H.Pl.rooms.tavern;H.x=R.x1-4;H.z=R.z1-4;H.y=0;H.yaw=3.3;H.room='tavern';return 1})()");await pg.wait_for_timeout(400)
    # the holster key: in a public place you start holstered; Y draws (security warns), Y again puts it away
    r0=await ev("JSON.stringify({b:!!LR.pubB})");await pg.keyboard.press('y')
    # (the game runs slowly in a headless browser: wait on the holster's own state, up to a minute, rather than a fixed second and a half)
    for i in range(240):
      if await ev("!!(LR.pubB&&LR.pubB.hol===false&&LR.pubB.holA<.7)"):break
      await pg.wait_for_timeout(250)
    r1=json.loads(await ev("JSON.stringify({hol:LR.pubB&&LR.pubB.hol,a:LR.pubB&&LR.pubB.holA,warn:typeof flashMsg==='object'&&flashMsg?flashMsg.m:''})"));await shot('2b_weapon_drawn_in_public.png',300)
    await pg.keyboard.press('y')
    for i in range(240):
      if await ev("!!(LR.pubB&&LR.pubB.hol===true&&LR.pubB.holA>%s)"%r1['a']):break
      await pg.wait_for_timeout(250)
    r2=json.loads(await ev("JSON.stringify({hol:LR.pubB.hol,a:LR.pubB.holA})"))
    chk('Y draws your weapon in a public place (security warns you); Y again holsters it',r1['hol'] is False and r1['a']<.7 and 'ecurity' in r1['warn'] and r2['hol'] is True and r2['a']>r1['a'],{'start':r0,'drawn':r1,'away':r2})
    pos=await ev("JSON.stringify([LR.x,LR.z,LR.room])")
    await pg.keyboard.press('q');await pg.wait_for_timeout(1200)
    r=json.loads(await ev("(()=>{const m=document.getElementById('lrMini');return JSON.stringify({in:!!LR,dock:!$('dock').hidden,mini:!!m&&!m.hidden,walk:$('dock').innerHTML.includes('data-act=\"depotwalk\"'),docked:S.player.docked})})()"))
    chk('Q brings the full dock menu straight back (no quick list), with Walk around on it',not r['in'] and r['dock'] and not r['mini'] and r['walk'] and r['docked']=='station',r);await shot('3_q_restores_the_dock_menu.png',600)
    await pg.locator('#dock [data-act="depotwalk"]').first.click();await pg.wait_for_timeout(2000)
    chk('Walk around again puts you where you stood',await ev("JSON.stringify([LR.x,LR.z,LR.room])")==pos,pos)
    # a terminal: its screen (the dock tab over the room) closed with Esc leaves you walking
    await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='jobs');H.x=s.x;H.z=s.z;H.y=s.y;H.room=s.room;return 1})()");await pg.keyboard.press('f');await pg.wait_for_timeout(800)
    a=json.loads(await ev("JSON.stringify({panel:LR&&LR.panel,dock:!$('dock').hidden})"));await shot('4_terminal_screen_open.png',400)
    await pg.keyboard.press('Escape');await pg.wait_for_timeout(800)
    r=json.loads(await ev("(()=>{const m=document.getElementById('lrMini');return JSON.stringify({in:!!LR,panel:LR&&LR.panel,dock:!$('dock').hidden,mini:!!m&&!m.hidden})})()"))
    chk('closing a terminal\'s screen returns you to walking, not the full menu',a['panel']=='dock' and a['dock'] and r['in'] and r['panel'] is None and not r['dock'] and r['mini'],{'open':a,'closed':r})
    # the quick list: the on-screen button and a kiosk
    await pg.locator('#lrFastBtn').click();await pg.wait_for_timeout(500)
    r=json.loads(await ev("JSON.stringify({panel:LR.panel,fk:LR.fastK})"));chk('the on-screen button opens the quick list',r['panel']=='fast' and not r['fk'],r);await shot('5_quick_list_from_the_button.png',400)
    await pg.keyboard.press('Escape');await pg.wait_for_timeout(400)
    r=json.loads(await ev("(()=>{const H=LR,k=H.st.find(s=>s.kiosk&&s.room==='tavern');H.x=k.x;H.z=k.z;H.y=k.y;H.room='tavern';lrUse();const o={panel:H.panel,fk:H.fastK};lrPanel(null);return JSON.stringify(o)})()"))
    chk('a kiosk opens the quick list',r['panel']=='fast' and r['fk'],r)
    await pg.locator('#lrMini').click();await pg.wait_for_timeout(1000)
    chk('a click on the small panel brings the dock menu back too',await ev("!LR&&!$('dock').hidden"))
    # a colony, and its hotel
    await ev("(()=>{const P=S.player;undock();exitSector();P.sector='hp';P.docked=null;enterSector('hp');pfToSurf(W.player);const c=coOf('hp');c.stage=2;c.pop=40;P.stand=P.stand||{};P.stand[c.owner]=30;P.credits+=0;delete CO_L[c.id];delete CO_K[c.id];coUrbSync(W.sid);coBuild(c);coDockNow(c);dockTab='home';renderDock();return 1})()");await pg.wait_for_timeout(1500)
    t=await pg.locator('#dock [data-act="colwalk"]').first.inner_text();await pg.locator('#dock [data-act="colwalk"]').first.click();await pg.wait_for_timeout(2500)
    await ev("(()=>{const H=LR,s=H.st.find(s=>s.tram==='exchange');lrUseS(s);return 1})()");await pg.wait_for_timeout(2500);await shot('6_colony_walking_minimised_panel.png',1500)
    await pg.keyboard.press('q');await pg.wait_for_timeout(1200);a=await ev("!LR&&!$('dock').hidden&&S.player.docked==='col'")
    await pg.locator('#dock [data-act="colwalk"]').first.click();await pg.wait_for_timeout(2500)
    r=json.loads(await ev("JSON.stringify({in:!!LR,dist:LR&&LR.dist})"))
    chk('a colony: Walk around, Q back to the dock menu, Walk around again returns you to the district you were in',t.strip().lower()=='walk around' and a and r['in'] and r['dist']=='exchange',r)
    await pg.keyboard.press('q');await pg.wait_for_timeout(1000)
    r=json.loads(await ev("(()=>{const P=S.player;P.credits=Math.max(P.credits,500);const m=htEnter()||'in';return JSON.stringify({m,ht:!!HT})})()"));await pg.wait_for_timeout(1500)
    mini=await ev("(()=>{const m=document.getElementById('lrMini');return !!m&&!m.hidden&&m.textContent})()");await shot('7_hotel_minimised_panel.png',1500)
    await pg.keyboard.press('q');await pg.wait_for_timeout(1000)
    chk('the hotel room: the small panel, and Q brings the dock menu back',r['ht'] and bool(mini) and 'hotel' in str(mini) and await ev("!HT&&!$('dock').hidden"),mini)
    r=json.loads(await ev("(()=>{const P=S.player;dockTab='home';renderDock();const b=document.querySelector('#dock [data-act=\"hotel\"]'),c0=P.credits,m=htEnter()||'in',c1=P.credits;htLeave(true);undock();return JSON.stringify({btn:b?b.textContent:'',m,free:c0===c1,stay:P.htStay==null})})()"))
    chk('the hotel: "Walk around" on its button, coming back during the same stay is free, lifting off ends the stay',r['btn'].lower().startswith('walk around')and 'paid' in r['btn'] and r['m']=='in' and r['free'] and r['stay'],r)
    led=await ev("(()=>{const l=ledger();return Math.abs(l.credits-S.ledger0.credits)<1e-6?'exact':'DRIFT '+(l.credits-S.ledger0.credits)})()");chk('ledger exact (credits)',led=='exact',led)
    chk('no errors',not errs,errs[:5]);await b.close()
  print('FAILED: '+', '.join(fails) if fails else 'ALL OK',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
