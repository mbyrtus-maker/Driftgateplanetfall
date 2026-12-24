# The dock's Overview, tidied (Matt, 24 Dec 2026; src/persist/2084_overview2.js), through the real galaxy server.
#   python3 tools/tests/persist_overview2.py     (build the persistent copy first; DG_OUT=<folder> keeps pictures)
import asyncio,json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT');HP='S.pilots.clipid1'
V="""JSON.stringify({t:$('dBody').innerText,h3:[...document.querySelectorAll('#dBody .dhome>div')].map(d=>[...d.querySelectorAll('.h3')].map(e=>e.textContent)),st:document.querySelectorAll('#dBody .ov2st').length,
  ai:!!document.querySelector('#dBody #aiBar'),story:!!document.querySelector('#dBody .trs-card'),foot:[...document.querySelectorAll('#dock .c-foot>button')].filter(b=>!b.hidden).map(b=>b.textContent.trim()),
  sp:[...document.querySelectorAll('#dBody .ov2sp button')].map(b=>[b.dataset.act,b.dataset.arg,b.disabled]),wide:$('dBody').scrollWidth>$('dBody').clientWidth+1,err:dockErr})"""
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def view(tab='home'):
    await G("(()=>{dockErr='';dockClick('tab','%s');return 1})()"%tab);await K.wait(500);return json.loads(await G(V))
  async def shot(n):
    if OUT:os.makedirs(OUT,exist_ok=True);await K.C.locator('#dock').screenshot(path=os.path.join(OUT,n+'.png'))
  async def until(js,on=None,n=40):
    for _ in range(n):
      if await (on or G)(js):return True
      await K.wait(400)
    return False
  await K.C.set_viewport_size({'width':1400,'height':1000})
  if await Hh(HP+'.docked')!='station':await K.dock()
  # a company with a base (its AI could run it), a lead for the journal, standing both ways, goods in the hold, credits
  await Hh("""(()=>{const P=%s;runAs('clipid1',()=>{coDefault(P);devLedger(()=>{P.co.fund=1;S.econ.treasury[P.co.w]=50000;P.credits+=300000;P.cargo.plate=1;P.cargo.coil=1});
    const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>depCan(id)&&!OUT_BY_SECTOR[id]&&!DEF[id].home)[0],fort={};devLedger(()=>inv.addAll(fort,DEP.cost));depMake(P,sid,stationSite(sid),fort,{});});
    P.stand.halcyon=42;P.stand.varkesh=-63;P.stand.ostrova=0;P.stand.neutral=8;P.rp=1e6;P.leads=[{id:1,txt:'A test lead',T:S.T,rel:0,src:'bar',sid:P.sector}];S.ledger0=ledger();return 1})()"""%HP)
  chk('set up on the guest',await until("S.player.stand.halcyon>40&&!!S.player.cargo.coil&&ovCan(S.player)&&(S.player.leads||[]).length===1"),'')
  await G("(()=>{const s=document.createElement('style');s.textContent='#pxCele{display:none!important}';document.head.appendChild(s);return 1})()")
  v=await view();await shot('1_overview');t=v['t'].lower();print(json.dumps(v['h3']),v['foot'],v['sp'],flush=True)
  chk('no story, journal, AI bar, Upgrades list or on-foot card',not v['story'] and not v['ai'] and 'journal' not in t and 'a test lead' not in t and '· on foot' not in t and 'no new grade yet' not in t,v['t'][:800])
  L,R=v['h3']
  chk('under the Ascendancy bars, one line',await G("(()=>{const n=document.querySelectorAll('#dBody .dhome>div:last-child>.rcard')[1].querySelectorAll('.note');return n.length===1&&n[0].textContent==='No power has ascended yet.'})()"),'')
  chk('left: ready now, hold, goods',L[0]=='Ready now' and any(x.startswith('Your hold') for x in L) and L[-1]=='Your goods',L)
  chk('right: standing, Ascendancy, between the powers',R[0]=='Your standing' and R[1].startswith('Ascendancy') and R[2]=='Between the powers',R)
  b=json.loads(await G("JSON.stringify([...document.querySelectorAll('#dBody .ov2st')].map(e=>{const T=e.children[1].getBoundingClientRect(),i=e.children[1].children[0].getBoundingClientRect(),f=x=>Math.round((x-T.left)/T.width*100);return[f(i.left),f(i.right),e.innerText.replace(/\\s+/g,' ')]}))"))
  chk('four bars, from the middle: +42 right, -63 left, 0 empty',len(b)==4 and b[0][:2]==[50,71] and abs(b[1][0]-18.5)<=1 and b[1][1]==50 and b[2][0]==b[2][1] and '+42' in b[0][2] and '63' in b[1][2],b)
  chk('the foot: Walk around and Launch, no invite link, no Save & quit',[f.split(' ')[0].lower() for f in v['foot'] if 'epair' not in f]==['walk','launch'],v['foot'])
  chk('no sideways scroll',not v['wide'],'')
  # where each of them still is
  p=await view('pilot');chk('the Pilot tab has the story','story' in p['t'].lower(),p['t'][:200])
  p=await view('journal');chk('the journal is a tab under Pilot','datapad' in p['t'].lower() and 'leads' in p['t'].lower(),p['t'][:300])
  await G("(()=>{$('company').hidden=false;uxGo('ai');renderCompany();return 1})()");chk('the AI is on Company, AI',await G("!!$('coBody').querySelector('#aiBar')"),'');await G("(()=>{$('company').hidden=true;return 1})()")
  # the hold: Storage has it, the Hangar page not
  await view('storage');chk('Storage opens with Your hold',await G("dockTab==='storage'&&$('dBody').firstElementChild.id==='hcHold'&&/Flux Coil/.test($('hcHold').textContent)"),'');await shot('2_storage')
  await view('upg');chk('the Hangar page has no hold list',await G("dockTab==='upg'&&!$('hcHold')"),'')
  # special upgrades: a freeport's own refit, bought through the server
  v=await view();fp=await G("!!fpOf(S.player.sector)");rf=[x for x in v['sp'] if x[0]=='refit'];chk('a freeport shows the refits only it sells',fp and len(rf)>0,[fp,v['sp']])
  if rf:
    k=rf[0][1];cr=await Hh(HP+'.credits');cost=await G("REFITS['%s'].cr"%k)
    await G("(()=>{document.querySelector('#dBody .ov2sp button[data-arg=\"%s\"]').click();return 1})()"%k)
    chk('Fit buys it on the server',await until("!!refitsOf(%s)['%s']"%(HP,k),Hh) and abs(cr-cost-await Hh(HP+'.credits'))<1,[k,cr,cost])
    chk('and it leaves the card',await until("!document.querySelector('#dBody .ov2sp button[data-arg=\"%s\"]')"%k),'')
  # a maker's better system on this shelf
  g=await Hh("""(()=>{const P=%s,R=S.stations[P.sector],id=ITEM_ORDER.find(i=>ITEMS[i].sys==='power'&&ITEMS[i].maker&&(ITEMS[i].grade||1)===2);devLedger(()=>inv.add(mkStock(R),id,2));S.ledger0=ledger();return id})()"""%HP)
  ok=await until("(renderDock(),!!document.querySelector('#dBody .ov2sp button[data-act=\"ldbuy\"][data-arg$=\"%s\"]'))"%g)
  chk('a maker\'s better system on the shelf shows',ok,[g,json.loads(await G(V))['sp']]);await shot('3_special')
  if ok:
    await G("(()=>{document.querySelector('#dBody .ov2sp button[data-arg$=\"%s\"]').click();return 1})()"%g);chk('Buy and fit works from the Overview',await until("(%s.tiers||{}).power===2"%HP,Hh),await G('dockErr'))
  # nothing special: no card
  chk('no card when the dock sells nothing special',await G("ov2Special({market:null,refit:false,storage:S.player.vault},S.player)===''"),'')
  # Walk around, from another tab, and back
  await view('market');await K.C.click('#dWalk');chk('Walk around puts you on your feet',await until("!!LR&&$('dock').hidden"),await G('dockErr'));await K.wait(1500)
  await G("(()=>{lrDock('jobs');return 1})()");await K.wait(300);chk('no Walk around while on foot',await G("$('dWalk').hidden"),'')
  await G("(()=>{lrPanel(null);lrMenu();return 1})()");await K.wait(600);chk('back at the dock it is there again',await G("!LR&&!$('dock').hidden&&!$('dWalk').hidden"),'')
  # no Save & quit: the page is simply closed while docked; the server keeps the pilot, and the same pilot comes back to it
  s0=json.loads(await Hh("JSON.stringify([%s.credits,%s.docked,Object.keys(refitsOf(%s))])"%(HP,HP,HP)));url=K.C.url;x=K.C.context;await K.C.close();await asyncio.sleep(8)
  chk('closing the page keeps the pilot on the server',s0==json.loads(await Hh("JSON.stringify([%s.credits,%s.docked,Object.keys(refitsOf(%s))])"%(HP,HP,HP))),s0)
  pg=await x.new_page();await pg.goto(url,wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=400000);K.C=pg
  await pg.evaluate("c=>__dg.ev(c)","(()=>{mpJoin();return 1})()");ok=await until("!!(running&&S&&S.player&&NET.cl&&S.player.pid==='clipid1')",n=150)
  chk('rejoining: docked where you were, with it all',ok and s0==json.loads(await G("JSON.stringify([S.player.credits,S.player.docked,Object.keys(refitsOf(S.player))])")),s0)
pkit_run(body)
