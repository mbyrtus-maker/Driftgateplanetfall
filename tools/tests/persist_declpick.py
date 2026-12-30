# A guest declares its faction from the Company screen, through the real galaxy server (Matt, 30 Dec 2026: "I can't declare as a
# faction because I'm supposed to choose a strength and weakness but no where to do so"). src/persist/2123_declpick.js
#  - the Overview's Declare buttons open Identity -> Allegiance, where the strength and weakness are picked by clicking
#  - Declare stays off until both are picked; the same stat can't be both; the server declares with the picked trait
#  - the dock's Allegiance tab picks and declares too (part dock)
#   python3 tools/tests/persist_declpick.py [company|dock]     (build test/index.html first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
PART=sys.argv[1] if len(sys.argv)>1 else 'company'
CLEAN="(()=>{for(const e of document.querySelectorAll('#lvlUp,.lvlup,#plvUp,.toast'))e.remove();return 1})()"
async def body(K):
  Hh,chk=K.Hh,K.check
  async def ev(pg,js):return await pg.evaluate("c=>__dg.ev(c)",js)
  async def until(pg,js,s=20):
    for i in range(s*2):
      if await ev(pg,js):return True
      await K.wait(500)
    return False
  async def shot(pg,sel,name):
    if OUT:await ev(pg,CLEAN);await(await pg.query_selector(sel)).screenshot(path=os.path.join(OUT,name))
  async def station(pg,pid):
    if not await ev(pg,"!!S.player.docked"):
      await ev(pg,"(()=>{const p=W.player,E=W.stationEnt;p.x=E.x+(E.st&&E.st.radius||200)+150;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;return 1})()");await K.wait(1500)
      await ev(pg,"(()=>{S.player.docked='station';netSend({t:'dock',d:'station'});openDock('home');return 1})()")
    await Hh("""(()=>{const P=S.pilots.%s;if(!coReady(P))coDefault(P);const s=SECTOR_DEFS.map(d=>d.id).find(s=>s!==P.sector&&depCan(s)&&!(S.sectors[s]&&S.sectors[s].brood));
      runAs('%s',()=>{depMake(P,s,stationSite(s),{},{});S.stations[s].pst=1});return s})()"""%(pid,pid))
    chk(pid+' owns a Station and may declare',await until(pg,"declOK(S.player)"))
  if PART=='company':
    C=K.C;await station(C,'clipid1');await ev(C,CLEAN)
    await ev(C,"(()=>{$('company').hidden=false;coClick('uxgo','overview:summary');return 1})()");await K.wait(500)
    n=await C.locator('#coBody [data-co="declare"]').count();chk('the Overview offers Declare',n>=1,n)
    await C.click('#coBody [data-co="declare"]',timeout=25000);await K.wait(500)
    chk('its button opens Identity, Allegiance, with the picker',await ev(C,"coSec==='identity'&&coSub.identity==='allegiance'&&document.querySelectorAll('#coBody [data-co=fhpick]').length===12"))
    D='#coBody [data-co="declare"]'
    chk('Declare is off until both are picked',await C.locator(D).count()==1 and await C.locator(D).is_disabled())
    await shot(C,'#company','1_company_picker.png')
    await C.click('#coBody [data-arg="up:shield"]',timeout=25000);await K.wait(300)
    chk('the strength can\'t be the weakness too, and Declare is still off',await C.locator('#coBody [data-arg="down:shield"]').is_disabled() and await C.locator(D).is_disabled())
    await C.click('#coBody [data-arg="down:speed"]',timeout=25000);await K.wait(300)
    await K.wait(4000)   # the picks outlast the server's updates
    chk('both picked: Declare is on',await C.locator(D).is_enabled())
    await shot(C,'#company','2_company_picked.png')
    await C.click(D,timeout=25000)
    ok=await until(C,"!!(S.player.decl&&S.player.decl.trait)")
    s=await Hh("JSON.stringify([S.pilots.clipid1.decl&&S.pilots.clipid1.decl.trait,S.pilots.clipid1.faction])")
    chk('the server declares the faction with that trait',ok and json.loads(s)==[{'up':'shield','down':'speed','set':1},'freehold'],[ok,s,await ev(C,"$('coErr').textContent")])
    chk('no picker left',await until(C,"!document.querySelector('#coBody [data-co=fhpick]')"));await shot(C,'#company','3_company_declared.png')
    await Hh("(()=>{delete S.pilots.clipid1.decl.trait;return 1})()")
    T='#coBody [data-co="fhtrait"]'
    chk('a faction with no trait gets the picker',await until(C,"!!document.querySelector('#coBody [data-co=fhtrait]')"))
    await C.click(T,timeout=25000);chk('and sets it',await until(C,"!!(S.player.decl&&S.player.decl.trait)") and await Hh("S.pilots.clipid1.decl.trait.up==='shield'"))
  else:
    # the dock's Allegiance tab
    C=K.C;await station(C,'clipid1');await K.wait(1500);await ev(C,CLEAN);await ev(C,"(()=>{$('company').hidden=true;dockClick('tab','allegiance');return 1})()");await K.wait(600)
    for a in('up:hull','down:turn'):await C.click('#dBody [data-arg="%s"]'%a,timeout=25000);await K.wait(400)
    await shot(C,'#dock','4_dock_picked.png')
    await C.click('#dBody [data-co="declare"]',timeout=25000)
    ok=await until(C,"!!(S.player.decl&&S.player.decl.trait)")
    s=await Hh("JSON.stringify(S.pilots.clipid1.decl&&S.pilots.clipid1.decl.trait)")
    chk('the dock\'s Allegiance tab declares too',ok and json.loads(s)=={'up':'hull','down':'turn','set':1},s)
pkit_run(body)
