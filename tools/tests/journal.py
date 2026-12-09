# usage: python3 tools/tests/journal.py   (DG_OUT=<folder> keeps screenshots)
# The journal, redesigned (the user, 9 Dec 2026): one sci-fi datapad on foot (J), in flight (J or the top bar's
# Journal button), the autopilot moved to Shift+F (Matt, 9 Dec 2026) and on the dock's Overview; five tabs (Active, Leads, Clues, Story, Log) picked
# with 1 to 5; leads one line each, the words in Clues; marking a lead works from the flight sheet; Esc closes it.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
SETUP="""(()=>{const P=S.player;htLock=function(){};if(typeof WKG==='object')WKG.on=false;ptJump('case_scene');const H=LR,pl=vdPlace(H);let n=0;
  for(let i=0;i<30&&n<4;i++){S.T+=WK.per;const c=wkRumour(P,pl,'bar',2);if(!c)continue;wkLeadAdd(P,c,'bar',pl,false);n++}S.ledger0=ledger();return JSON.stringify({leads:(P.leads||[]).length,cases:mysCases(P).length})})()"""
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(n,w=600):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    r=json.loads(await ev(SETUP));await pg.wait_for_timeout(1500)
    chk('set up: a case and some leads',r['leads']>=3 and r['cases']==1,r)
    # ---- on foot: J, the tabs by number, the datapad's frame
    await ev("(()=>{lrPanel(null);JRN.tab='now';return 1})()");await pg.keyboard.press('KeyJ');await pg.wait_for_timeout(400)
    tabs={}
    for k in ['1','2','3','4','5']:
      await pg.keyboard.press('Digit'+k);await pg.wait_for_timeout(250)
      tabs[k]=json.loads(await ev("JSON.stringify({tab:JRN.tab,panel:LR&&LR.panel,jr:!!document.querySelector('#lrMenu .jr.jr-foot'),h:document.getElementById('lrMenu').innerHTML})"))
    chk('on foot J opens the datapad; 1 to 5 pick Active, Leads, Clues, Story, Log',[tabs[k]['tab'] for k in '12345']==['now','leads','clues','story','log'] and all(tabs[k]['jr'] and tabs[k]['panel']=='journal' for k in '12345'),[tabs[k]['tab'] for k in '12345'])
    h1,h2,h3=tabs['1']['h'],tabs['2']['h'],tabs['3']['h']
    chk('Active: the case as one line under Assignments, and where to go',('Assignments' in h1) and ('of 6 clues' in h1 or ' clues · ' in h1),'')
    chk('Leads: one row per lead with Mark and Drop, no quoted words; Clues: the case board and every lead word for word',h2.count('|drop"')==r['leads'] and '“' not in h2 and 'Case board' in h3 and h3.count('class="jr-q"')==r['leads'],{'drops':h2.count('|drop"'),'q':h3.count('class="jr-q"')})
    await pg.keyboard.press('KeyJ');await pg.wait_for_timeout(300)
    chk('J closes it',json.loads(await ev("JSON.stringify(LR&&LR.panel||null)")) is None)
    # ---- in flight: J (not the autopilot), the tabs, a click, Esc
    await ev("(()=>{lrPanel(null);lrLeave(true);if(!$('dock').hidden)undock();JRN.tab='now';return 1})()");await pg.wait_for_timeout(3500)
    await pg.keyboard.press('KeyJ');await pg.wait_for_timeout(500)
    r=json.loads(await ev("JSON.stringify({open:jrOpen(),ap:apOn,flight:!!document.querySelector('#jrSheet .jr.jr-flight'),docked:S.player.docked})"))
    chk('in flight J opens the journal sheet and leaves the autopilot alone',r['open'] and r['flight'] and not r['ap'] and not r['docked'],r)
    await shot('jr_flight.png')
    await pg.keyboard.press('Digit2');await pg.wait_for_timeout(300)
    r=json.loads(await ev("""(()=>{const P=S.player,L=P.leads[0],m0=L.mark,w0=S.player.weapon;document.querySelector('#jrSheet [data-act=wklead][data-arg="'+L.id+'|mark"]').click();const m1=L.mark;const n0=P.leads.length,D=P.leads[P.leads.length-1];document.querySelector('#jrSheet [data-act=wklead][data-arg="'+D.id+'|drop"]').click();return JSON.stringify({tab:JRN.tab,m0,m1,dropped:!P.leads.includes(D),n:P.leads.length,n0})})()"""))
    chk('2 picks Leads in flight (not a weapon); Mark and Drop work from the sheet',r['tab']=='leads' and r['m0']==0 and r['m1']==1 and r['dropped'],r)
    await pg.keyboard.press('Digit5');await pg.wait_for_timeout(300)
    r=json.loads(await ev("JSON.stringify({tab:JRN.tab,log:document.querySelector('#jrSheet').innerHTML.includes('Galaxy news and ship log'),rows:document.querySelectorAll('#jrSheet .jr-lg').length})"))
    chk('Log: the galaxy news and the ship\'s feed',r['tab']=='log' and r['log'] and r['rows']>0,r)
    await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
    r=json.loads(await ev("JSON.stringify({open:jrOpen(),free:mouse.free})"))
    chk('Esc closes it (and does not free the mouse)',not r['open'] and not r['free'],r)
    await ev("document.getElementById('bJr').click()");await pg.wait_for_timeout(300)
    r=json.loads(await ev("(()=>{const o=jrOpen();document.getElementById('bJr').click();return JSON.stringify({o,c:jrOpen()})})()"))
    chk('the top bar\'s Journal button opens and closes it',r['o'] and not r['c'],r)
    await pg.keyboard.press('Tab');await pg.wait_for_timeout(200)
    await pg.keyboard.press('Shift+KeyF');await pg.wait_for_timeout(300)
    r=json.loads(await ev("JSON.stringify({ap:apOn,open:jrOpen(),kb:kb('autopilot'),kj:kb('journal')})"))
    chk('Shift+F is the autopilot now (and opens no journal); the key names say Shift+F and J',r['ap'] and not r['open'] and r['kb']=='Shift+F' and r['kj']=='J',r)
    await ev("(()=>{if(apOn)toggleAutopilot();return 1})()")
    # ---- docked: the Overview carries it; its tabs switch
    r=json.loads(await ev("""(()=>{const P=S.player;exitSector();P.docked=null;enterSector(P.sector);const E=W.stationEnt,p=W.player;if(E){p.x=E.x;p.y=E.y;p.z=E.z}P.docked='station';openDock('home');dockTab='home';JRN.tab='now';renderDock();const a=!!document.querySelector('#dBody .jr.jr-dock');dockClick('jrtab','clues');const b=document.getElementById('dBody').innerHTML.includes('What you heard');return JSON.stringify({a,b})})()"""))
    chk('docked, the Overview shows the datapad and its tabs switch',r['a'] and r['b'],r)
    r=json.loads(await ev("(()=>{dockTab='pilot';renderDock();const subs=[...document.querySelectorAll('#dTabs .tab:not(.mtab)')].map(b=>b.dataset.arg);document.querySelector('#dTabs [data-arg=journal]').click();const t=dockTab,j=!!document.querySelector('#dBody .jr.jr-dock');dockClick('jrtab','story');const st=JRN.tab==='story'&&dockTab==='journal';JRN.tab='now';dockTab='home';renderDock();return JSON.stringify({subs,t,j,st})})()"))
    chk('docked, the Pilot tab reads Pilot, Loadout, Journal; Journal shows the datapad and its tabs switch',r['subs']==['pilot','loadout','journal'] and r['t']=='journal' and r['j'] and r['st'],r)
    await shot('jr_dock.png')
    # ---- a stealth run: J is the journal there too; the right mouse button is the sword or the knockout (Matt, 9 Dec 2026)
    await ev("(()=>{dockTab='home';ptJump('s_ex');return 1})()");await pg.wait_for_timeout(2500)
    r=json.loads(await ev("""(()=>{const H=LR;if(!H||!H.bd)return JSON.stringify({none:1});let n=0;const o=bdSword;bdSword=function(){n++;return o.apply(this,arguments)};try{H.site.def.onMouse(H,2,true)}finally{bdSword=o}
      H.site.def.onKey(H,'KeyJ');const p=H.panel;lrPanel(null);const hint=JSON.stringify(H.mis||{}).includes('J knock');return JSON.stringify({n,p,stun:!!H.bd})})()"""))
    chk('on a stealth run J opens the journal; the right mouse button is the sword or the knockout',r.get('n')==1 and r.get('p')=='journal',r)
    led=await ev(LED);chk('ledger exact',led=='exact',led)
    print('errors',errs[:6])
    print('ALL OK' if not fails and not errs else 'FAILED: '+', '.join(fails))
    await b.close()
asyncio.run(main())
