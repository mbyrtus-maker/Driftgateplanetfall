# A guest through the real galaxy server (pkit.py): the AI appointments hold their picks, and the Company screen has an AI section
# (Matt, 13 Dec 2026: "needs to be somewhere in the company screen as well... I can't update the traits to what I want with a new
# AI. It keeps resetting."; src/persist/1502_aipanel.js).
#  - the guest heads a declared faction with a Depot: the stand-in leader (auto-appointed Cautious, Industrious) and the overseer
#  - on the dock's Allegiance tab, picking new traits and leaving them through several server records and dock rebuilds keeps them
#  - Update the appointment saves them on the server, and the panel shows them after the server's record comes back
#  - the Company screen has an AI section with both panels; picks there hold too and save through the server
#  - the AI bar's "Set up the AI" opens that section
#   python3 tools/tests/persist_aipanel.py      (build test/index.html first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
HP="S.pilots.clipid1"
OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def GJ(js):return json.loads(await G(js))
  async def HJ(js):return json.loads(await Hh(js))
  async def shot(sel,name):
    if not OUT:return
    await G("(()=>{for(const e of document.querySelectorAll('#lvlUp,.lvlup,#plvUp,.toast'))e.remove();return 1})()");await K.wait(300)
    el=await K.C.query_selector(sel);await el.screenshot(path=os.path.join(OUT,name))
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  # a pilot clicks the dropdown (it takes the focus), then chooses
  async def pick(sel,v):
    await K.C.focus(sel);await K.C.select_option(sel,v)
  if await Hh("%s.docked"%HP)!='station':await K.dock()
  r=await Hh("""(()=>{const P=%s;declTick=function(){};let sid;runAs('clipid1',()=>{coDefault(P);devLedger(()=>{P.co.fund=1;S.econ.treasury[P.co.w]=50000});
      sid=SECTOR_DEFS.map(d=>d.id).filter(id=>depCan(id)&&!OUT_BY_SECTOR[id]&&!DEF[id].home)[0];const fort={};devLedger(()=>inv.addAll(fort,DEP.cost));depMake(P,sid,stationSite(sid),fort,{});
      P.sworn=null;P.decl={name:'Test Free Company',T:S.T};P.props=[];ovFill(P)});S.ledger0=ledger();
    return JSON.stringify({sid,deps:myDepots(P).length,can:ovCan(P),rg:rgOn(P)})})()"""%HP)
  print('setup',r,flush=True)
  await K.wait(6000)
  s=await HJ("JSON.stringify({rg:%s.regent,ovs:%s.ovs})"%(HP,HP))
  chk('the server appointed a stand-in and an overseer',s['rg'] and s['rg'].get('auto') and s['ovs'],s)
  t0=s['rg']['traits']
  chk('the stand-in starts Cautious, Industrious',t0==['Cautious','Industrious'],t0)
  # the dock's Allegiance tab: pick Ruthless and Mercantile, as a pilot does (focus, change, then leave the box)
  await G("(()=>{dockClick('tab','allegiance');return 1})()");await K.wait(800)
  chk('the stand-in panel is on the Allegiance tab',await G("!!$('rgBox')&&!!$('ovBox')"),await G("JSON.stringify({tab:dockTab,decl:S.player.decl,rg:S.player.regent,co:ovCan(S.player),on:rgOn(S.player),tabs:[...document.querySelectorAll('#dTabs .mtab')].map(b=>b.dataset.arg),b:($('dBody')||{}).textContent.slice(0,300)})"))
  await pick('#rgT1','Ruthless');await pick('#rgT2','Mercantile');await pick('#ovT','Premium')
  await G("(()=>{document.activeElement&&document.activeElement.blur();return 1})()")
  prs0=await G("MP.nst?JSON.stringify(MP.nst):''")
  # several server records and dock rebuilds
  for i in range(6):
    await Hh("(()=>{%s.credits+=0.001;return 1})()"%HP);await K.wait(900);await G("(()=>{renderDock();return 1})()")
  v=await GJ("JSON.stringify({a:$('rgT1').value,b:$('rgT2').value,o:$('ovT').value,tx:$('rgTx').textContent,rg:S.player.regent.traits})")
  chk('unsaved picks hold through server records and dock rebuilds',v['a']=='Ruthless' and v['b']=='Mercantile' and v['o']=='Premium',v)
  chk('the description follows the picks','Ruthless' in v['tx'] and 'Mercantile' in v['tx'],v['tx'])
  await shot('#dock','1_allegiance_picks_held.png')
  await G("(()=>{document.querySelector('#rgBox [data-rg=set]').click();return 1})()");await K.wait(4000)
  s=await HJ("JSON.stringify(%s.regent)"%HP)
  chk('Update the appointment saves them on the server',s['traits']==['Ruthless','Mercantile'] and not s.get('auto'),s)
  await G("(()=>{renderDock();return 1})()");await K.wait(400)
  v=await GJ("JSON.stringify({a:$('rgT1').value,b:$('rgT2').value,o:$('ovT').value,btn:document.querySelector('#rgBox [data-rg=\"set\"]').textContent})")
  chk('the panel shows the saved stand-in after the server record',v['a']=='Ruthless' and v['b']=='Mercantile',v)
  chk('the overseer pick (not yet saved) still shows',v['o']=='Premium',v)
  await G("(()=>{document.querySelector('#ovBox [data-ov=set]').click();return 1})()");await K.wait(4000)
  chk('the overseer saves as Premium',await Hh("%s.ovs.trait"%HP)=='Premium',await Hh("JSON.stringify(%s.ovs)"%HP))
  # leaving the panel without saving drops the unsaved pick
  await pick('#rgT1','Cautious');await G("(()=>{document.activeElement&&document.activeElement.blur();dockClick('tab','home');return 1})()");await K.wait(500)
  hb=await G("!document.querySelector('#dBody [data-aiopen]')&&!document.querySelector('#dBody #aiBar')")
  chk('the Overview has no AI bar (24 Dec 2026)',hb,'')
  await G("(()=>{dockClick('tab','allegiance');return 1})()");await K.wait(500)
  chk('an unsaved pick is dropped once you leave the panel',await G("$('rgT1').value")=='Ruthless',await G("$('rgT1').value"))
  # the Company screen: Set up the AI opens its AI section
  await G("(()=>{dockClick('tab','home');coSec='overview';$('company').hidden=false;renderCompany();return 1})()");await K.wait(400)
  await G("(()=>{document.querySelector('#coBody [data-aiopen]').click();return 1})()");await K.wait(800)
  c=await GJ("JSON.stringify({open:!$('company').hidden,sec:coSec,tab:!!document.querySelector('#coTabs button[data-arg=\"ai\"]'),rg:!!$('rgBox'),ov:!!$('ovBox'),bar:!!$('aiBar'),t:($('coBody')||{}).textContent.slice(0,200)})")
  chk('Set up the AI opens the Company screen at its AI section',c['open'] and c['sec']=='ai' and c['tab'],c)
  chk('the AI section has the stand-in, the overseer and the AI bar',c['rg'] and c['ov'] and c['bar'],c)
  await pick('#rgT1','Vengeful')
  await G("(()=>{document.activeElement&&document.activeElement.blur();return 1})()")
  for i in range(4):
    await Hh("(()=>{%s.credits+=0.001;return 1})()"%HP);await K.wait(900);await G("(()=>{renderCompany();return 1})()")
  chk('a pick on the Company screen holds through rebuilds',await G("$('rgT1').value")=='Vengeful',await G("$('rgT1').value"))
  await shot('#company','2_company_ai_section.png')
  await G("(()=>{document.querySelector('#rgBox [data-rg=set]').click();return 1})()");await K.wait(4000)
  chk('and saves through the server',await HJ("JSON.stringify(%s.regent.traits)"%HP)==['Vengeful','Mercantile'],await Hh("JSON.stringify(%s.regent)"%HP))
  await G("(()=>{renderCompany();return 1})()");await K.wait(300)
  chk('the Company screen shows it after the server record',await G("$('rgT1').value")=='Vengeful','')
  # same trait twice is refused and the panel goes back to the saved picks
  await pick('#rgT1','Mercantile');await G("(()=>{document.querySelector('#rgBox [data-rg=set]').click();return 1})()");await K.wait(4000);await G("(()=>{renderCompany();return 1})()");await K.wait(300)
  e=await GJ("JSON.stringify({err:$('coErr').textContent,a:$('rgT1').value,srv:%s?1:0})"%'1')
  chk('a refusal shows and the panel returns to the saved picks',e['a']=='Vengeful' and 'different' in e['err'],e)
  chk('ledger exact',await Hh("(()=>{const l=ledger();return RAWS.every(e=>Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6)})()"),'')
pkit_run(body)
