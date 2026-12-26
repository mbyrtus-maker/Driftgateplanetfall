# A guest through the real galaxy server (pkit.py): the dock's Company tab (Matt, 12 Dec 2026: "Company tab should open the
# company screen once its been created. The current profile page should be moved to identity once its been made and the initial
# treasury installed.") src/persist/1307_cotabopen.js
#  - no company yet: the tab is the setup page, as before
#  - Save and open the treasury (through the server): the dock leaves the setup page and the Company screen opens at Identity →
#    Profile, with the Rename button (PR 174) and the treasury's deposit and withdraw
#  - from then on the tab (click or number key) opens the Company screen, Overview the first time, with the company treasury tile
#    (PR 171); the dock's own tab stays underneath
#  - the Overview has the treasury's Deposit and Withdraw buttons too, run by the server
#  - Rename on Identity → Profile still works through the server; ledger exact
#   python3 tools/tests/persist_cotabopen.py     (build test/index.html first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
ST="""JSON.stringify({tab:dockTab,co:!$('company').hidden,sec:coSec,sub:coSec?coSub[coSec]:null,dock:!$('dock').hidden,
  body:($('dBody')||{}).textContent.slice(0,400),cbody:($('coBody')||{}).textContent.slice(0,3000),
  rename:!!document.querySelector('#coBody button[data-co="corename"]'),dep:!!document.querySelector('#coBody button[data-co="cotr"]'),
  sel:([...document.querySelectorAll('#dTabs .mtab')].find(b=>b.getAttribute('aria-selected')==='true')||{}).textContent||''})"""
CLEAN="(()=>{for(const e of document.querySelectorAll('#lvlUp,.lvlup,#plvUp,.toast'))e.remove();return 1})()"
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def GJ(js):return json.loads(await G(js))
  async def shot(sel,name):
    if not OUT:return
    await G(CLEAN);await K.wait(300);el=await K.C.query_selector(sel);await el.screenshot(path=os.path.join(OUT,name))
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  if not await G("!!S.player.docked"):await K.dock()
  await Hh("(()=>{runAs('clipid1',()=>{devLedger(()=>{S.player.credits+=160000})});S.ledger0=ledger();return 1})()");await K.wait(4000)
  chk('docked, no company yet',await G("S.player.docked&&!coFunded(S.player)"),await G("JSON.stringify(S.player.co||null)"))
  await G("(()=>{dockClick('tab','dcomp');return 1})()");await K.wait(500)
  s=await GJ(ST)
  chk('no company: the Company tab is the setup page',s['tab']=='dcomp' and not s['co'] and 'Set up your company' in s['body'],s)
  await shot('#dock','1_setup_before_treasury.png')
  # Save and open the treasury, clicked as a pilot does
  await G("(()=>{const n=$('coNm');n.value='Clie Haulage';n.dispatchEvent(new Event('input'));return 1})()")
  # nothing is picked for you (2102_onecolour.js): a colour and a symbol first
  await K.C.click('#dBody [data-arg="hue:222"]');await K.wait(600);await K.C.click('#dBody [data-arg="logo:4"]');await K.wait(600)
  await K.C.click('#dBody button[data-co="cosave"]');await K.wait(7000)
  s=await GJ(ST)
  chk('the server opened the treasury',await Hh("coFunded(S.pilots.clipid1)"),await Hh("JSON.stringify(S.pilots.clipid1.co)"))
  chk('once funded the dock leaves the setup page for its Overview',s['tab']=='home',s['tab'])
  chk('and the Company screen opens at Identity → Profile with Rename and the treasury buttons',s['co'] and s['sec']=='identity' and s['sub']=='profile' and s['rename'] and s['dep'] and 'Treasury' in s['cbody'],s)
  await shot('#company','2_identity_profile_after_setup.png')
  # close it; the Company tab now opens the Company screen (where it was left)
  await G("(()=>{$('company').hidden=true;uxGo('overview:summary');return 1})()");await K.wait(300)
  await G("(()=>{dockClick('tab','home');return 1})()");await K.wait(300)
  await K.C.click('#dTabs .mtab[data-arg="dcomp"]');await K.wait(800)
  s=await GJ(ST)
  chk('clicking the Company tab opens the Company screen at Overview',s['co'] and s['sec']=='overview' and s['tab']=='home',s)
  chk('the Overview shows the company treasury tile',"Treasury" in s['cbody'],s['cbody'][:300])
  await shot('#company','3_company_tab_opens_overview.png')
  # the treasury buttons on the Overview too, run by the server
  nb=await G("document.querySelectorAll('#coBody button[data-co=\"cotr\"]').length")
  chk('the Overview has the treasury buttons (2 deposit, 3 withdraw)',nb==5,nb)
  t0=await Hh("Math.floor(S.econ.treasury.co_clipid1)")
  await K.C.click('#coBody button[data-co="cotr"][data-arg="in:10000"]');await K.wait(5000)
  t1=await Hh("Math.floor(S.econ.treasury.co_clipid1)")
  chk('Deposit 10,000 on the Overview goes into the treasury on the server',t1-t0==10000,[t0,t1])
  await K.C.click('#coBody button[data-co="cotr"][data-arg="out:50000"]');await K.wait(5000)
  t2=await Hh("Math.floor(S.econ.treasury.co_clipid1)")
  chk('Withdraw 50,000 on the Overview comes out of it',t1-t2==50000,[t1,t2])
  s=await GJ(ST)
  chk('the Overview tile shows the new treasury',f"{t2:,} cr" in s['cbody'],s['cbody'][:200])
  await shot('#company','4_overview_treasury_buttons.png')
  await G("(()=>{$('company').hidden=true;return 1})()");await K.wait(300)
  await G("(()=>{dockTop(DOCK_TOP.findIndex(g=>g[0]==='company'));return 1})()");await K.wait(500)
  s=await GJ(ST)
  chk('its number key does the same',s['co'] and s['tab']=='home',s)
  # Identity → Profile: Rename still works through the server
  await G("(()=>{coClick('sec','identity');coClick('ssub','profile');const n=$('coNm');n.value='Clie Freight';n.dispatchEvent(new Event('input'));return 1})()")
  await K.C.click('#coBody button[data-co="corename"]');await K.wait(5000)
  nm=await Hh("coName(S.pilots.clipid1)")
  chk('Rename on Identity → Profile renames the company on the server',nm=='Clie Freight',nm)
  led=await Hh("JSON.stringify(ledger().tot)");l0=await Hh("JSON.stringify(S.ledger0.tot)")
  chk('ledger exact',led==l0,[l0,led])
pkit_run(body)
